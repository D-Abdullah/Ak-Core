#!/usr/bin/env bash
# Second half of a real recovery: points the local stack at the restored database and starts it, the worker included.
# Only after restore.sh, after the switches were checked and after the owner's yes. Run from the root of the project:
#   bash .claude/skills/ak-recovery/switch.sh <backup folder> <new database name> <new queue prefix> --owner-said-yes
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/stack.sh"

folder="${1:-}"
new="${2:-}"
prefix="${3:-}"
[ "${4:-}" = "--owner-said-yes" ] || die "the switch needs the owner's yes, given for this database and this loss"
refused="restore.sh has not restored $new with the prefix $prefix from $folder in this stack"
[ -f "$folder/restored" ] || die "$refused"
read -r marked_database marked_prefix marked_project token <"$folder/restored" || die "$refused"
[ "$marked_database $marked_prefix $marked_project" = "$new $prefix $(project)" ] && [ -n "$token" ] || die "$refused"
require_running postgres
# The database itself must carry the value of that run: another one of the same name never does.
held="$(echo "SELECT shobj_description(oid, 'pg_database') FROM pg_database WHERE datname = :'name'" | owner_psql postgres -At -v name="$new")" ||
  die "could not read the mark of $new"
[ "$held" = "ak-restore:$token" ] || die "$refused (the database $new does not carry its mark)"
for service in api worker; do
  [ -z "$(docker compose ps -q --status running "$service")" ] || die "$service is running: run restore.sh again with new names, so that nothing is written in between"
done

POSTGRES_DB="$new" QUEUE_PREFIX="$prefix" docker compose up -d --wait
echo "the application now uses $new with the queue prefix $prefix; the old database stays"
echo "Every later docker compose command needs both values. In this shell:"
echo "   export POSTGRES_DB=$new QUEUE_PREFIX=$prefix"
echo "A person writes them where the settings of this machine live."
echo "Deleted people: ak-database, deletion.md part 6, before switch.sh, with the API and the worker stopped; the owner says yes."
echo "If that was not done: docker compose stop api worker, do it now, then start them again."
