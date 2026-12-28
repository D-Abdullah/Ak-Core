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
[ -f "$folder/restored" ] && [ "$(cat "$folder/restored")" = "$new $prefix" ] || die "restore.sh has not restored $new with the prefix $prefix from $folder"
require_running postgres
for service in api worker; do
  [ -z "$(docker compose ps -q --status running "$service")" ] || die "$service is running: run restore.sh again with new names, so that nothing is written in between"
done

POSTGRES_DB="$new" QUEUE_PREFIX="$prefix" docker compose up -d --wait
echo "the application now uses $new with the queue prefix $prefix; the old database stays"
echo "Every later docker compose command needs both values. In this shell:"
echo "   export POSTGRES_DB=$new QUEUE_PREFIX=$prefix"
echo "A person writes them where the settings of this machine live."
