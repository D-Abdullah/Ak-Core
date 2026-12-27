#!/usr/bin/env bash
# Checks the running stack from the outside: the page in a real browser, then the API, the database, the queue
# job and one trace ID in the logs of the API and the worker. It needs Docker and curl. It adds a row to the
# local database. Run from the root of the project, after `docker compose up --build --wait`.
set -Eeuo pipefail

base="http://127.0.0.1:${WEB_PORT:-47810}"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}
# A command that fails on its own must not end the script without a word.
trap 'echo "FAIL: line $LINENO: $BASH_COMMAND" >&2' ERR
passed() {
  echo "ok: $*"
}
new_trace_id() {
  od -An -tx1 -N16 /dev/urandom | tr -d ' \n'
}
# post <trace id> <body>: the answer, then the status on a line of its own.
post() {
  curl -sS -m 10 -w '\n%{http_code}' -H 'content-type: application/json' \
    -H "traceparent: 00-$1-00f067aa0ba902b7-01" --data "$2" "$base/api/v1/pings"
}
# logged <service> <trace id> <event>
logged() {
  docker compose logs --no-log-prefix "$1" 2>/dev/null | grep -F "\"traceId\":\"$2\"" | grep -qF "\"event\":\"$3\"" ||
    fail "the log of $1 has no $3 with trace $2"
  passed "log of $1 has $3 with the trace"
}
sql() {
  docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "$0"' "$1"
}

page="$(curl -fsS -m 10 "$base/")" || fail "no page at $base"
grep -qF '<app-root' <<<"$page" || fail "the answer at $base is not the page"
passed "the page is served at $base"

# The send happens in a browser. The first run downloads it and its system libraries into an image, a few
# hundred megabytes; on a slow network that takes long.
if ! report="$(docker compose run --rm --build -T page-test 2>&1)"; then
  echo "$report" >&2
  fail "the page tests failed"
fi
grep -E '^ *(✔|✖|ℹ (tests|pass|fail|skipped)) ' <<<"$report" || fail "the page tests reported nothing"
trace="$(sed -n 's/.*page-trace: \([0-9a-f]\{32\}\).*/\1/p' <<<"$report")"
[[ -n "$trace" ]] || fail "the page test named no trace"
passed "a browser sent a check and saw the worker finish it"

row="$(sql "SELECT status, tenant_id FROM pings WHERE trace_id = '$trace'")"
[[ "$row" == 'done|01900000-0000-7000-8000-000000000001' ]] || fail "row in the database: '$row'"
[[ "$(sql "SELECT count(*) FROM outbox_events WHERE trace_id = '$trace' AND published_at IS NOT NULL")" == 1 ]] ||
  fail "no published outbox event with trace $trace"
passed "database: row with tenant and trace, outbox event published"

# The log of the worker can arrive a moment after the result.
sleep 1
for event in ping.created request.done; do logged api "$trace" "$event"; done
for event in outbox.published job.started ping.finished job.done; do logged worker "$trace" "$event"; done

trace="$(new_trace_id)"
answer="$(post "$trace" '{"label":""}')"
[[ "${answer##*$'\n'}" == 400 ]] || fail "an empty label answered: $answer"
grep -qF "\"traceId\":\"$trace\"" <<<"$answer" || fail "the error does not carry the trace ID: $answer"
passed "an error carries the trace ID to the caller"
sleep 1
logged api "$trace" request.failed

echo "flow test passed"
