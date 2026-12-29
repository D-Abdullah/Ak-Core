#!/usr/bin/env bash
# Proves a backup: restores it into a new stack of its own, compares the row counts with those of the dump and lets
# the API start on it. The worker is never started, so no event of the dump is sent. Run from the root of the project:
#   bash .claude/skills/ak-recovery/verify.sh <backup folder> <name for the drill> [--remove-drill]
# The name must be new: no container, volume or network may carry it. Without --remove-drill the stopped drill stays.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/stack.sh"
umask 077

folder="${1:-}"
drill="${2:-}"
remove="${3:-}"
[ -n "$folder" ] && [ -f "$folder/app.dump" ] && [ -f "$folder/counts.source" ] || die "give a folder that backup.sh wrote"
[[ "$drill" =~ ^[a-z0-9][a-z0-9_-]{2,}$ ]] || die "give a new name for the drill: small letters, digits, - and _"
[ -z "$remove" ] || [ "$remove" = "--remove-drill" ] || die "unknown option: $remove"
[ "$drill" != "$(project)" ] || die "$drill is the project that runs"
for kind in "ps -a" "volume ls" "network ls"; do
  # shellcheck disable=SC2086 # two words on purpose
  [ -z "$(docker $kind -q --filter "label=com.docker.compose.project=$drill")" ] || die "a stack named $drill exists ($kind)"
done
[ -z "$(docker volume ls -q --filter "name=^${drill}_")" ] || die "a volume of a stack named $drill exists"

counts="$(mktemp "$folder/counts.restored.XXXXXX")"
export COMPOSE_PROJECT_NAME="$drill"
trap 'docker compose stop >/dev/null 2>&1 || true' EXIT
# An interrupted run ends here, before anything judges the backup.
trap 'echo "interrupted: this run proves nothing, and the mark of the backup stays" >&2; exit 130' INT TERM HUP
docker compose up -d --wait postgres || not_proven "the database of the drill did not start"
database="$(running_setting postgres POSTGRES_DB)"
[ "$(owner_psql "$database" -At -c "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'")" = 0 ] || die "the drill database is not empty"
said="$(docker compose exec -T postgres sh -c 'exec pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <"$folder/app.dump" 2>&1)" ||
  restore_failed "$folder" "$said"
held="$(owner_psql "$database" -q -At <"$here/counts.sql")" || not_proven "the rows could not be counted"
printf '%s\n' "$held" >"$counts" || true
same_counts "$folder" "$held"
# migrate makes the database user of the application with its rights; the API then connects as that user.
docker compose up -d --build --wait api || not_proven "the API did not start on the restored database"

stamp="$(mktemp "$folder/verified.XXXXXX")"
{
  sha256sum "$folder/app.dump" | cut -d ' ' -f 1
  date -u +%Y-%m-%dT%H:%M:%SZ
} >"$stamp"
mv -- "$stamp" "$folder/verified"
echo "proven: $folder (counts equal, the API starts on the restored database)"
if [ "$remove" = "--remove-drill" ]; then
  docker compose down --volumes
else
  docker compose stop
  echo "the drill $drill is stopped and keeps its volumes; removing them needs the owner's yes"
fi
