#!/usr/bin/env bash
# Checks the web server of the running stack from the outside: compression and caching, the answer to an address
# that does not exist, the public files and licences, the user and file system of the containers, and the log.
# It needs Docker and curl. It stops the API for a few seconds and starts it again. Run from the root of the
# project, after `docker compose up --build --wait`: bash infra/caddy/web-test.sh
set -uo pipefail

[[ -f compose.yaml ]] || { echo "FAIL: run this from the root of the project" >&2; exit 1; }
base="http://127.0.0.1:${WEB_PORT:-47810}"
work="$(mktemp -d)"
stopped=''
cleanup() {
  [[ -z "$stopped" ]] || docker compose start api >/dev/null 2>&1
  rm -rf -- "$work"
}
trap cleanup EXIT

failed=0
ok() { echo "ok: $*"; }
bad() {
  echo "FAIL: $*"
  failed=$((failed + 1))
}
# check <label> <command>...: the command decides.
check() {
  local label="$1"
  shift
  if "$@"; then ok "$label"; else bad "$label"; fi
}

# get <address> [curl options]: status in $status, headers in $work/head, body in $work/body.
get() {
  local address="$1"
  shift
  status="$(curl -sS -m 10 --path-as-is -D "$work/head" -o "$work/body" -w '%{http_code}' "$@" "$base$address")" || status=000
}
header() { tr -d '\r' <"$work/head" | grep -i "^$1:" | head -n 1 | cut -d ' ' -f 2-; }
html_tag() { grep -o '<html[^>]*>' "$work/body" | head -n 1; }
is() { [[ "$status" == "$1" ]]; }
language() { [[ "$(html_tag)" == *"lang=\"$1\""*"dir=\"$2\""* ]]; }
# The parts of Cache-Control, one in a line.
directives() { header cache-control | tr 'A-Z' 'a-z' | tr -d ' ' | tr ',' '\n'; }
kept_long() { directives | grep -qx 'max-age=31536000' && directives | grep -qx immutable; }
not_kept_long() { ! directives | grep -qE '^(immutable|max-age=[0-9]{8,})$'; }
# The browser asks the server each time before it uses what it has.
asked_again() { directives | grep -qx no-cache && ! directives | grep -qE '^(immutable|max-age=[1-9][0-9]*)$'; }
not_hidden() { [[ -z "$(header x-robots-tag)" ]]; }
# An address for a file name: what may not stand in an address as it is, is written as %xx.
encoded() {
  local LC_ALL=C name="$1" out='' byte code i
  for ((i = 0; i < ${#name}; i++)); do
    byte="${name:i:1}"
    case "$byte" in
      [a-zA-Z0-9/._~-]) out+="$byte" ;;
      *)
        printf -v code '%d' "'$byte"
        printf -v byte '%%%02X' "$((code & 255))"
        out+="$byte"
        ;;
    esac
  done
  printf '%s' "$out"
}
compressed() { [[ -n "$(header content-encoding)" ]]; }
safe_headers() {
  [[ "$(header x-content-type-options)" == nosniff && "$(header x-frame-options)" == DENY &&
    "$(header referrer-policy)" == no-referrer && -z "$(header server)" ]]
}
same_as() { cmp -s "$work/body" "$1"; }

get /
check "the home page answers 200" is 200
cp "$work/body" "$work/home"
script="$(grep -o 'main-[A-Z0-9]*\.js' "$work/home" | head -n 1)"
style="$(grep -o 'styles-[A-Z0-9]*\.css' "$work/home" | head -n 1)"
[[ -n "$script" && -n "$style" ]] || bad "the home page names no hashed script and style"

echo "-- compression and caching"
get / -H 'Accept-Encoding: zstd, gzip'
check "the page is compressed" compressed
check "the page is asked for again each time" asked_again
check "the home page is open to search engines" not_hidden
for file in "$script" "$style"; do
  get "/$file" -H 'Accept-Encoding: zstd, gzip'
  check "$file is compressed" compressed
  check "$file is kept for a year" kept_long
done
get /assets/icons/sprite.svg -H 'Accept-Encoding: gzip'
check "the icons are compressed" compressed
check "a file without a hash in its name is not kept for a year" not_kept_long

echo "-- addresses that do not exist"
missing=(/no-such-page /no-such-page/deeper /en/no-such-page /main-AAAAAAAA.js /assets/icons/missing.svg)
# A project that has these files of its own answers them.
for name in robots.txt sitemap.xml; do
  [[ -f "apps/web/public/$name" ]] || missing+=("/$name")
done
for address in "${missing[@]}"; do
  get "$address"
  check "$address answers 404" is 404
  check "$address is asked for again each time" asked_again
  check "$address has the safety headers" safe_headers
done
# No list of the files of a folder.
for address in /assets/ /assets/fonts/ /assets/icons/; do
  get "$address"
  check "$address answers 404" is 404
  check "$address lists no file" test "$(grep -cE 'sprite|woff2|LICENSES' "$work/body")" = 0
done
get /no-such-page
etag="$(header etag)"
get /no-such-page -H "If-None-Match: ${etag:-none}" -H 'If-Modified-Since: Fri, 01 Jan 2100 00:00:00 GMT'
check "a reload of a missing address gets the page again" test -s "$work/body"
get /no-such-page -H 'Range: bytes=0-9'
check "a part of a missing address is not sent: 404" is 404
check "a part of a missing address is the whole page" grep -q '</html>' "$work/body"
get /no-such-page
check "the 404 page is Arabic, right to left" language ar rtl
check "the 404 page is kept out of search engines" test "$(header x-robots-tag)" = noindex
get /en/no-such-page
check "the English 404 page is kept out of search engines" test "$(header x-robots-tag)" = noindex
for address in /en /en/no-such-page; do
  get "$address"
  # A project with an English page at /en answers 200; either way the language is English.
  check "$address is English, left to right" language en ltr
  [[ "$address" != /en ]] || ! is 200 || check "the page at /en is open to search engines" not_hidden
done

echo "-- the addresses of the application open on a reload"
routes="$(sed -n 's/^const ROUTES = \[\(.*\)\];$/\1/p' apps/web/src/app/recorder.ts | tr -d "' " | tr ',' '\n')"
[[ -n "$routes" ]] || bad "no list of addresses (const ROUTES) in apps/web/src/app/recorder.ts"
for route in $routes; do
  # With and without the slash at the end; the home page has one form.
  for address in "$route" $([[ "$route" == / ]] || echo "$route/"); do
    get "$address"
    check "$address answers 200" is 200
    check "$address is asked for again each time" asked_again
    [[ "$route" == / ]] || check "$address is not the home page" test "$(cksum <"$work/body")" != "$(cksum <"$work/home")"
    [[ "$route" != /en && "$route" != /en/* ]] || check "$address is English" language en ltr
  done
done

echo "-- public files and licences"
count=0
if [[ -d apps/web/public ]]; then
  while IFS= read -r file; do
    get "/$(encoded "${file#apps/web/public/}")"
    check "/${file#apps/web/public/} is the file of apps/web/public" same_as "$file"
    count=$((count + 1))
  done < <(find apps/web/public -type f ! -name '.*')
fi
echo "   files in apps/web/public: $count"
get /3rdpartylicenses.txt
check "the licences of the packages are sent" grep -q '@angular/core' "$work/body"
for file in design/ak-default/exports/fonts/LICENSES.md design/ak-default/exports/fonts/licenses/*.txt; do
  get "/assets/fonts/${file#design/ak-default/exports/fonts/}"
  check "${file##*/} is sent with the fonts" same_as "$file"
done

echo "-- users and file systems"
for service in web api worker; do
  user="$(docker compose exec -T "$service" id -u)"
  check "$service does not run as root (user $user)" test "${user:-0}" != 0
  check "the file system of $service is read-only" docker compose exec -T "$service" grep -qE '^[^ ]+ / [^ ]+ ro[, ]' /proc/mounts
  check "$service has no capability" docker compose exec -T "$service" sh -c 'grep -q "^CapEff:.0000000000000000" /proc/self/status'
done

echo "-- the log of the web server"
# Invented values only. Each request has a mark in front of the secret, so that its line can be found.
id="$(od -An -tx1 -N4 /dev/urandom | tr -d ' \n')"
since="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
secret="SECRET$id"
marks=()
send() {
  marks+=("$1")
  shift
  curl -sS -m 10 --path-as-is -o /dev/null "$@" 2>/dev/null || true
}
long="$(printf 'a%.0s' $(seq 300))"
n=0
for part in "?t=" "%3Ft=" "%3ft=" "%253Ft=" "%25253Ft=" ";t=" "%3Bt=" "%253Bt=" "&t=" "%26t=" "%23t=" "%2523t=" "%2526t="; do
  n=$((n + 1))
  send "lp$id-$n/" "$base/lp$id-$n/$part$secret"
done
send "lp$id-hash/" --request-target "/lp$id-hash/#t=$secret" "$base/"
send "lp$id-long/" "$base/lp$id-long/%3Ft=$secret$long"
send "lp$id-font/" "$base/assets/lp$id-font/%3Ft=$secret%00"
send "lp$id-full" --request-target "http://name:$secret@localhost/lp$id-full" "$base/"
send "lp$id-rel" --request-target "//name:$secret@localhost/lp$id-rel" "$base/"
send "lp$id-tunnel" -X CONNECT --request-target "name:$secret@lp$id-tunnel:80" "$base/"
send "lp$id-host" -H "Host: lp$id-host%3Ft=$secret" "$base/"
send "lp$id-hostuser" -H "Host: name:$secret%40lp$id-hostuser" "$base/"
send "lp$id-hostuser2" -H "Host: name:$secret%2540lp$id-hostuser2" "$base/"
# A mark in front of the "@": what stands behind the "@" then belongs to the query, so the whole part is cut.
send "lp$id-order" -H "Host: name%3Ft=a%40$secret" "$base/lp$id-order"
send "lp$id-headers" -H "Referer: http://example.test/?t=$secret" -H "Cookie: sess=$secret" -H "Authorization: Bearer $secret" "$base/lp$id-headers"
if docker compose stop api >/dev/null 2>&1; then
  stopped=yes
  send "lp$id-away/" "$base/api/v1/lp$id-away/%3Ft=$secret"
  docker compose start api >/dev/null 2>&1 && stopped=''
  docker compose up -d --wait --no-deps --no-recreate api >/dev/null 2>&1 || bad "the API did not come back"
else
  bad "could not stop the API"
fi
# A log that cannot be read proves nothing.
read_log() {
  sleep 1
  docker compose logs --no-log-prefix --since "$since" web >"$work/log" 2>&1 || bad "the log of the web server cannot be read"
}
# absent <grep options and pattern>: true only when the log was searched and holds nothing of it.
absent() {
  grep -q "$@" "$work/log"
  [[ $? == 1 ]]
}
read_log
lines=0
for mark in "${marks[@]}"; do
  grep -qF "$mark" "$work/log" && lines=$((lines + 1))
done
check "each of the ${#marks[@]} requests has its line ($lines found)" test "$lines" = "${#marks[@]}"
check "the error of the web server itself has its line" grep -q "\"logger\":\"http.log.error\".*lp$id-away" "$work/log"
# The whole log is searched, a line without the mark of a request too.
where="$(grep -F "$secret" "$work/log" | grep -o "lp$id-[a-z0-9]*" | sort -u | tr '\n' ' ')"
check "no secret reaches the log ${where:+(found in: $where)}" absent -F "$secret"
check "the log holds no client address" absent -E '"(remote_ip|client_ip|remote_port|user_id)":'
check "the log holds no headers of a request or an answer" absent -E '"(headers|resp_headers)":'
send "" "$base/assets/icons/sprite.svg"
read_log
check "a normal address stays readable" grep -qF '"uri":"/assets/icons/sprite.svg"' "$work/log"

if ((failed)); then
  echo "web server test failed: $failed checks"
  exit 1
fi
echo "web server test passed"
