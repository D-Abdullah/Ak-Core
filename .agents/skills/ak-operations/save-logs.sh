#!/usr/bin/env bash
# Saves the logs of the application of this stack into a new folder that only you can read, before anything is
# restarted. It never writes over an earlier one. Run from the root of the project:
#   bash .claude/skills/ak-operations/save-logs.sh
set -euo pipefail
. "$(cd "$(dirname "$0")" && pwd)/../ak-recovery/stack.sh"
umask 077

[ -n "$(docker compose ps -a -q api)" ] || { echo "refused: this folder and shell have no api container; check COMPOSE_PROJECT_NAME" >&2; exit 1; }
mkdir -p .scratch/_tmp
folder="$(mktemp -d ".scratch/_tmp/incident-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")"
# Without --timestamps: the debug kit then reads no line.
docker compose logs --no-color api worker web >"$folder/app.log"
docker compose ps -a >"$folder/services.txt"
echo "saved: $folder ($(wc -l <"$folder/app.log") lines)"
