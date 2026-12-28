#!/usr/bin/env bash
# Brings the new schema under the release that still runs, and proves that this release can go on writing. It does not
# start the new release. It stops at the first thing that fails. Run from the root of the project, on the local stack:
#   bash .claude/skills/ak-database/schema-first.sh
# The two requests below are those of the sample. Put in the requests that write to the table that you change.
set -euo pipefail

# What the running stack really uses. From the skill ak-recovery, which every copy of the project has too.
stack=.claude/skills/ak-recovery/stack.sh
[ -f "$stack" ] || { echo "STOP: $stack is missing; run this from the root of the project" >&2; exit 1; }
# shellcheck source=/dev/null
. "$stack"

# After stack.sh, so that its refusals say this too.
die() {
  echo "STOP, do not start the new release: $*" >&2
  exit 1
}

for service in api worker; do
  [ -n "$(docker compose ps -q --status running "$service")" ] || die "the old $service does not run, so nothing would be proven"
done
# After a recovery the API works on another database than the usual one. Without the same POSTGRES_DB and QUEUE_PREFIX in
# this shell, `migrate` would change the wrong database, and the old release would prove nothing. Before any `run`.
require_same_settings
before="$(docker compose ps -q api worker)"
# The address of the page of this project, from its running container. A port from the shell or the usual one may
# belong to another project, which would then get the row and give the answer.
address="$(docker compose port web 8080)" || die "the page of this project does not run"
[[ "$address" =~ ^127\.0\.0\.1:[1-9][0-9]*$ ]] || die "the page of this project is not on this machine only: '$address'"
page="http://$address"
echo "asking the page of this project, $page"

docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs || die "the guard refuses the migration"
# Builds and runs only `migrate`; the API and the worker stay the old ones.
docker compose run --rm --build --no-deps migrate || die "migrate failed; read which migration, the ones before it are in"
[ "$(docker compose ps -q api worker)" = "$before" ] || die "the API or the worker is not the old one any more"

answer="$(curl -sS -m 10 -w '\n%{http_code}' -X POST "$page/api/v1/pings" -H 'content-type: application/json' \
  -d '{"label":"old release, new schema"}')" || die "the old release does not answer"
[ "${answer##*$'\n'}" = 201 ] || die "the old release cannot write any more: $answer"
id="$(printf '%s' "$answer" | sed -n 's/.*"id":"\([0-9a-f-]*\)".*/\1/p')"
[ -n "$id" ] || die "the answer has no id: $answer"

for _ in $(seq 30); do
  list="$(curl -sS --fail -m 10 "$page/api/v1/pings")" || die "the old release cannot read any more"
  if printf '%s' "$list" | grep -q "\"id\":\"$id\"[^}]*\"status\":\"done\""; then
    echo "OK: the old release writes, works and reads on the new schema. Now: docker compose up --build --wait"
    exit 0
  fi
  sleep 1
done
die "the old worker did not finish the row $id within 30 seconds"
