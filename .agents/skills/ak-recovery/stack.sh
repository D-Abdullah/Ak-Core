#!/usr/bin/env bash
# What the running local stack of this project really uses, for the other scripts of the skills. Run from the root of
# the project. As a command:
#   bash .claude/skills/ak-recovery/stack.sh names            project, database, queue prefix and web address
#   bash .claude/skills/ak-recovery/stack.sh psql [options]   psql as the owner, on the database that the API uses
set -euo pipefail

die() {
  echo "refused: $*" >&2
  exit 1
}

# Compose also finds the project from a folder below it; a path such as ../backups would then lie inside it.
[ -f compose.yaml ] || die "run this from the root of the project, where compose.yaml stands"

# The name of the Compose project of this folder and shell.
project() {
  docker compose config --format json | node -e 'console.log(JSON.parse(require("fs").readFileSync(0, "utf8")).name)'
}

# configured <service> <variable>: what the Compose files and this shell would give a new container.
configured() {
  docker compose config --format json |
    node -e 'const c = JSON.parse(require("fs").readFileSync(0, "utf8")); console.log(c.services[process.argv[1]].environment[process.argv[2]] ?? "")' "$1" "$2"
}

# running_setting <service> <variable>: what the container of that service was made with. Only the named value is printed.
running_setting() {
  local id
  id="$(docker compose ps -a -q "$1")"
  [ -n "$id" ] || die "there is no container of the service $1; start the stack first"
  docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' "$id" | sed -n "s/^$2=//p"
}

# The database that the API writes to. Another host than the stack's own postgres is refused.
active_database() {
  local url
  url="$(running_setting api DATABASE_URL)"
  case "$url" in
    postgres://postgres:5432/?*) echo "${url#postgres://postgres:5432/}" ;;
    *) die "the API does not use the postgres service of this stack; these scripts are for the local stack only" ;;
  esac
}

queue_prefix() {
  running_setting worker QUEUE_PREFIX
}

require_running() {
  [ -n "$(docker compose ps -q --status running "$1")" ] || die "the service $1 of this project is not running"
}

# A shell without the values of a restored database would move containers back to the old one.
require_same_settings() {
  local database prefix
  database="$(active_database)"
  prefix="$(queue_prefix)"
  [ "$(configured api DATABASE_URL)" = "postgres://postgres:5432/$database" ] ||
    die "this shell would connect the API to another database than the running one ($database): export POSTGRES_DB as the stack was started"
  [ "$(configured worker QUEUE_PREFIX)" = "$prefix" ] ||
    die "this shell has another QUEUE_PREFIX than the running worker ($prefix): export it as the stack was started"
}

# owner_psql <database> [psql options]: SQL comes from standard input or from -c.
owner_psql() {
  local database="$1"
  shift
  docker compose exec -T postgres sh -c 'd="$1"; shift; exec psql -v ON_ERROR_STOP=1 -X -U "$POSTGRES_USER" -d "$d" "$@"' sh "$database" "$@"
}

# The address of the page of this project, on this machine only.
web_address() {
  local address
  address="$(docker compose port web 8080)" || die "the web service of this project is not running"
  case "$address" in
    127.0.0.1:[0-9]*) echo "http://$address" ;;
    *) die "the page of this project is not on this machine only: '$address'" ;;
  esac
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
  case "${1:-}" in
    names)
      echo "project: $(project)"
      echo "database: $(active_database)"
      echo "queue prefix: $(queue_prefix)"
      echo "page: $(web_address)"
      ;;
    psql)
      shift
      require_running postgres
      database="$(active_database)"
      echo "database $database of project $(project)" >&2
      owner_psql "$database" "$@"
      ;;
    *) die "use: stack.sh names | stack.sh psql [options]" ;;
  esac
fi
