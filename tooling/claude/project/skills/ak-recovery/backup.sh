#!/usr/bin/env bash
# A dump of the database that the running local stack uses, with the row counts of the same snapshot, in a new folder
# that only you can read. It never writes to a file that exists and removes nothing that was there before. The new dump
# is not proven until verify.sh has restored it. Run from the root of the project:
#   bash .claude/skills/ak-recovery/backup.sh [folder for all backups, default ../backups]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/stack.sh"
umask 077

require_running postgres
database="$(active_database)"
name="$(project)"
root="$(realpath -m -- "${1:-../backups}")"
case "$root/" in
  "$(pwd -P)"/*) die "$root is inside the project: a dump holds all data and stays outside" ;;
esac
# Nor in any Git working tree, where a dump could be committed.
above="$root"
while [ "$above" != / ]; do
  [ ! -e "$above/.git" ] || die "$root is inside the Git working tree $above: give a folder outside it"
  above="$(dirname -- "$above")"
done
mkdir -p "$root"
folder="$(mktemp -d "$root/$name-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")"
remote="/tmp/ak-backup-$(basename "$folder")"

# The folder inside the container is made by this run and holds a copy of all data: it goes again in every case.
trap 'docker compose exec -T postgres rm -rf -- "$remote" >/dev/null 2>&1 || true' EXIT
docker compose exec -T postgres mkdir -m 700 "$remote"
docker compose cp "$here/counts.sql" "postgres:$remote/counts.sql" >/dev/null 2>&1
docker compose exec -T postgres sh -c 'cat > "$1/snapshot.sql"' sh "$remote" <"$here/snapshot.sql"
# The dump and the counts are made inside the container, in that private folder, from one snapshot.
docker compose exec -T postgres sh -c '
  set -eu
  export DUMP="$1/app.dump" PGDATABASE="$2"
  psql -v ON_ERROR_STOP=1 -X -q -At -v counts="$1/counts.sql" -U "$POSTGRES_USER" -d "$2" -f "$1/snapshot.sql" >"$1/counts.source"
  pg_restore --list "$DUMP" >/dev/null
' sh "$remote" "$database" ||
  die "the backup failed; $folder is incomplete and every earlier backup is as it was"
docker compose cp "postgres:$remote/counts.source" "$folder/counts.source" >/dev/null 2>&1
docker compose cp "postgres:$remote/app.dump" "$folder/app.dump" >/dev/null 2>&1
chmod 600 "$folder/counts.source" "$folder/app.dump"
echo "$database" >"$folder/database"
echo "written, not yet proven: $folder"
echo "next: bash .claude/skills/ak-recovery/verify.sh '$folder' <a new name for the drill>"
