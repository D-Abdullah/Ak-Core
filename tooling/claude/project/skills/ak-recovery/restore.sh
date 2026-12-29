#!/usr/bin/env bash
# First half of a real recovery on the local stack: stops the API and the worker, restores a proven dump into a NEW
# database beside the one in use, compares the counts, prepares the rights, and shows what a person has to decide.
# It never switches the application and never writes to the database in use. Run from the root of the project:
#   bash .claude/skills/ak-recovery/restore.sh <proven backup folder> <new database name> <new queue prefix>
# A table of the backup that is gone after migrate stops the run. When a migration removes it on purpose, say so:
#   ... <new queue prefix> --removed public.<table>   (once for each table)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/stack.sh"
umask 077

folder="${1:-}"
new="${2:-}"
prefix="${3:-}"
[ -f "$folder/verified" ] || die "give a backup folder that verify.sh has proven"
[ "$(head -n 1 "$folder/verified")" = "$(sha256sum "$folder/app.dump" | cut -d ' ' -f 1)" ] || die "the dump is not the one that was proven"
[[ "$new" =~ ^[a-z][a-z0-9_]{2,62}$ ]] || die "give a new database name: small letters, digits and _"
[[ "$prefix" =~ ^[a-z][a-z0-9_-]{2,}$ ]] || die "give a new queue prefix: small letters, digits, - and _"
removed=""
shift 3
while [ $# -gt 0 ]; do
  [ "$1" = "--removed" ] && [[ "${2:-}" =~ ^[A-Za-z0-9_]+\.[A-Za-z0-9_]+$ ]] || die "unknown option: $* (only --removed <schema.table>)"
  removed+="$2"$'\n'
  shift 2
done

require_running postgres
require_running valkey
require_same_settings
old="$(active_database)"
old_prefix="$(queue_prefix)"
[ "$new" != "$old" ] || die "$new is the database in use"
[ "$prefix" != "$old_prefix" ] || die "$prefix is the queue prefix in use"
# The answers are kept first: a failed question must stop here and never read as "free".
existing="$(echo "SELECT 1 FROM pg_database WHERE datname = :'name'" | owner_psql postgres -At -v name="$new")" || die "could not ask whether $new exists"
[ -z "$existing" ] || die "a database $new exists"
keys="$(docker compose exec -T valkey valkey-cli --scan --pattern "$prefix:*")" || die "could not ask the queue about the prefix $prefix"
[ -z "$keys" ] || die "the queue has keys with the prefix $prefix"

# From here on something changes. The mark of an earlier recovery from this folder goes first.
rm -f -- "$folder/restored"
after_stop() {
  local code=$?
  [ "$code" = 0 ] && return
  echo "Nothing was switched: the settings still name $old. Start the old application again with:" >&2
  echo "   docker compose start api worker" >&2
}
trap after_stop EXIT
trap 'echo "interrupted: this run proves nothing, and the mark of the backup stays" >&2; exit 130' INT TERM HUP
echo "stopping the API and the worker: no new writes and no jobs from here on"
docker compose stop api worker
docker compose exec -T postgres sh -c 'exec createdb -U "$POSTGRES_USER" "$1"' sh "$new" || not_proven "$new could not be made"
said="$(docker compose exec -T postgres sh -c 'exec pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$1"' sh "$new" <"$folder/app.dump" 2>&1)" ||
  restore_failed "$folder" "$said"
counts="$(mktemp "$folder/counts.recovery.XXXXXX")"
held="$(owner_psql "$new" -q -At <"$here/counts.sql")" || not_proven "the rows could not be counted"
printf '%s\n' "$held" >"$counts" || true
same_counts "$folder" "$held"
POSTGRES_DB="$new" docker compose run --rm --build --no-deps migrate || not_proven "migrate failed on $new"

# migrate may remove a table, and its rows with it. Only what the caller names as removed on purpose may be gone.
after="$(owner_psql "$new" -At -c "SELECT schemaname || '.' || tablename FROM pg_tables")" || not_proven "the tables could not be read after migrate"
gone=""
while IFS='|' read -r table rows; do
  [ -n "$table" ] || continue
  grep -qxF -- "$table" <<<"$after" || grep -qxF -- "$table" <<<"$removed" || gone+="   $table ($rows rows)"$'\n'
done <<<"$held"
[ -z "$gone" ] || die "migrate removed tables that the backup holds:
${gone}No mark is written, so switch.sh refuses $new. If each removal is meant, run again with new names and
--removed <table> for each of them. If not, the migration is wrong: do not switch."

echo
echo "== restored into $new; the application still points to $old =="
echo "1. Switches and settings. < is $old (the database in use), > is $new (the dump):"
settings="SELECT tenant_id, key, value FROM setting_values ORDER BY 1, 2"
diff <(owner_psql "$old" -At -c "$settings" || echo "could not read $old") <(owner_psql "$new" -At -c "$settings") || true
echo "   Set each one that protects something, before the switch:"
echo "   POSTGRES_DB=$new docker compose run --rm --no-deps api node apps/api/dist/set-setting.js <key> <value> --who <name> --reason <text>"
echo "2. Work in the old queue ($old_prefix) that the new one will not see:"
for list in wait active; do
  echo "   $list: $(docker compose exec -T valkey valkey-cli llen "$old_prefix:events:$list")"
done
for set in delayed prioritized failed; do
  echo "   $set: $(docker compose exec -T valkey valkey-cli zcard "$old_prefix:events:$set")"
done
echo "3. In the dump, sent events whose work is not finished, and events not yet sent:"
owner_psql "$new" <"$here/unfinished.sql"
echo "4. Deleted people: ak-database, deletion.md part 6, before switch.sh, with the API and the worker stopped; the owner says yes."

# Only after the whole list: switch.sh takes a database whose list was shown to the end. The mark fits this database
# of this run only, for the same random value stands in the database and in the folder.
token="$(od -An -tx1 -N16 /dev/urandom | tr -d ' \n')"
echo "COMMENT ON DATABASE :\"name\" IS :'mark';" | owner_psql postgres -q -v name="$new" -v mark="ak-restore:$token"
marker="$(mktemp "$folder/restored.XXXXXX")"
printf '%s %s %s %s\n' "$new" "$prefix" "$(project)" "$token" >"$marker"
mv -- "$marker" "$folder/restored"
echo "The owner decides what runs again, and accepts that writes made after the dump are lost. Then:"
echo "   bash .claude/skills/ak-recovery/switch.sh '$folder' $new $prefix --owner-said-yes"
