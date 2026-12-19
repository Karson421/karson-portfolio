#!/bin/sh
set -eu
cd "$(dirname "$0")"
suffix=$(sed -n 's/^ORIGIN_SUFFIX=//p' .env)
for key in BLOG_HOST ARCANA_HOST LARDER_HOST; do
  host=$(sed -n "s/^$key=//p" .env)
  test -n "$host"
  url="https://$host$suffix"
  for path in / /healthz; do
    case "$host" in
      *.localhost) code=$(curl -ksS --max-time 15 -o /dev/null -w '%{http_code}' "$url$path");;
      *) code=$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "$url$path");;
    esac
    echo "$url$path $code"
    test "$code" = 200
  done
done
