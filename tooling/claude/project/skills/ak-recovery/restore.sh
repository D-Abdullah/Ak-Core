#!/usr/bin/env bash
# First half of a real recovery on the local stack: stops the API and the worker, restores a proven dump into a NEW
# database beside the one in use, compares the counts, prepares the rights, and shows what a person has to decide.
# It never switches the application and never writes to the database in use. Run from the root of the project:
#   bash .claude/skills/ak-recovery/restore.sh <proven backup folder> <new database name> <new queue prefix>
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
echo "stopping the API and the worker: no new writes and no jobs from here on"
docker compose stop api worker
docker compose exec -T postgres sh -c 'exec createdb -U "$POSTGRES_USER" "$1"' sh "$new"
docker compose exec -T postgres sh -c 'exec pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$1"' sh "$new" <"$folder/app.dump" ||
  die "the restore failed; $new stays as it is and $old is untouched. Try again with another new name"
counts="$(mktemp "$folder/counts.recovery.XXXXXX")"
owner_psql "$new" -q -At <"$here/counts.sql" >"$counts"
diff "$folder/counts.source" "$counts" || die "the counts differ; do not switch"
POSTGRES_DB="$new" docker compose run --rm --build --no-deps migrate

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

# Only after the whole list: switch.sh takes a database whose list was shown to the end. The mark fits this database
# of this run only, for the same random value stands in the database and in the folder.
token="$(od -An -tx1 -N16 /dev/urandom | tr -d ' \n')"
echo "COMMENT ON DATABASE :\"name\" IS :'mark';" | owner_psql postgres -q -v name="$new" -v mark="ak-restore:$token"
marker="$(mktemp "$folder/restored.XXXXXX")"
printf '%s %s %s %s\n' "$new" "$prefix" "$(project)" "$token" >"$marker"
mv -- "$marker" "$folder/restored"
echo "The owner decides what runs again, and accepts that writes made after the dump are lost. Then:"
echo "   bash .claude/skills/ak-recovery/switch.sh '$folder' $new $prefix --owner-said-yes"
