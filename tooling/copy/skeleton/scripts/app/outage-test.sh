#!/usr/bin/env bash
# Proves on the running stack that no check stays "pending" for good: first the database is killed while jobs
# run, then the worker is killed twice during one job. It takes about five minutes, adds rows to the local
# database, and stops and starts containers of this project only. Run after `docker compose up --build --wait`.
set -Eeuo pipefail

base="http://127.0.0.1:${WEB_PORT:-47810}"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}
trap 'echo "FAIL: line $LINENO: $BASH_COMMAND" >&2' ERR
sql() {
  docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "$0"' "$1"
}
quiet() {
  "$@" >/dev/null 2>&1
}
# create <label>: makes a ping and prints its ID.
create() {
  curl -fsS -m 10 -H 'content-type: application/json' --data "{\"label\":\"$1\"}" "$base/api/v1/pings" |
    sed -n 's/.*"id":"\([^"]*\)".*/\1/p'
}
# Holds a lock on the given pings, so that the job that finishes one waits in the middle of its work.
lock() {
  docker compose exec -d -T -e PGAPPNAME=outage-lock postgres sh -c \
    'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "BEGIN" -c "$0" -c "SELECT pg_sleep(900)"' \
    "SELECT 1 FROM pings WHERE id IN ($1) FOR UPDATE"
  sleep 1
}
unlock() {
  sql "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = 'outage-lock'" >/dev/null
}
# wait_for <seconds> <sql> <value>
wait_for() {
  local end=$((SECONDS + $1))
  until [[ "$(sql "$2" 2>/dev/null || true)" == "$3" ]]; do
    ((SECONDS < end)) || fail "after $1 s, '$2' is not '$3' but '$(sql "$2" || true)'"
    sleep 0.5
  done
}
blocked="SELECT count(*) > 0 FROM pg_stat_activity WHERE wait_event_type = 'Lock' AND query ILIKE 'UPDATE%pings%'"

echo "1. The database dies while five jobs run."
quiet docker compose stop worker
ids=''
for n in 1 2 3 4 5; do
  id="$(create "database outage $n")"
  ids="$ids${ids:+,}'$id'"
done
lock "$ids"
quiet docker compose start worker
wait_for 30 "$blocked" t
quiet docker compose kill postgres
sleep 25
quiet docker compose up -d --wait postgres
wait_for 240 "SELECT count(*) FROM pings WHERE id IN ($ids) AND status = 'done'" 5
echo "ok: all five are done after an outage of 25 s"

echo "2. The worker dies twice during one job."
quiet docker compose stop worker
id="$(create 'worker crash')"
lock "'$id'"
quiet docker compose start worker
for crash in 1 2; do
  # After a crash the queue needs up to a minute to see that the job has no worker.
  wait_for 120 "$blocked" t
  quiet docker compose kill worker
  echo "ok: crash $crash during the job"
  # The statement of the dead worker ends before the next one looks.
  wait_for 30 "$blocked" f
  quiet docker compose start worker
done
sleep 45
unlock
wait_for 180 "SELECT status <> 'pending' FROM pings WHERE id = '$id'" t
echo "ok: the ping is '$(sql "SELECT status FROM pings WHERE id = '$id'")', not pending"
docker compose logs --no-log-prefix worker | grep -F '"event":"job.abandoned"' | tail -1

wait_for 10 "SELECT count(*) FROM pings WHERE status = 'pending'" 0
echo "outage test passed"
