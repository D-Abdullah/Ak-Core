#!/usr/bin/env bash
# A CPU (or, with "heap", a memory) profile of the API of this stack under the load test. The load ADDS DATA to the
# database that the API uses, so this is for a local or test stack only. The address and the database are read from
# the running stack of this folder and shell, never typed. Run from the root of the project:
#   bash .claude/skills/ak-operations/profile.sh [cpu|heap]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/../ak-recovery/stack.sh"
umask 077

kind="${1:-cpu}"
[ "$kind" = cpu ] || [ "$kind" = heap ] || die "use: profile.sh [cpu|heap]"
for service in postgres api web; do require_running "$service"; done
require_same_settings
database="$(active_database)"
address="$(web_address)"
echo "load goes to $address, project $(project), database $database"

mkdir -p .scratch/_tmp
folder="$(mktemp -d ".scratch/_tmp/profile-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")"
cat >"$folder/compose.profile.yaml" <<EOF
services:
  api:
    environment:
      NODE_OPTIONS: --enable-source-maps --$kind-prof --$kind-prof-dir=/tmp/profiles
EOF
# The API goes back to its normal start, whatever happens.
trap 'docker compose up -d --wait --no-deps api' EXIT
docker compose -f compose.yaml -f "$folder/compose.profile.yaml" up -d --wait --no-deps api
node tooling/patterns/load.mjs --url "$address"
# The file is written when the process ends, and is gone when the container is made again: copy first.
docker compose stop api
docker compose cp api:/tmp/profiles "$folder/profiles"
echo "profiles in $folder/profiles: the health check is a Node process too, so the largest file is the API"
