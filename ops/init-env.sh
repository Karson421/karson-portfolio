#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
set -C
test ! -e .env || { echo 'Existing .env preserved.'; exit 1; }
mkdir -p secrets
while IFS= read -r line; do
  case "$line" in
    BLOG_SECRET=|ARCANA_SECRET=|LARDER_SECRET=|PG_SECRET=)
      printf '%s%s\n' "$line" "$(openssl rand -hex 32)" ;;
    *) printf '%s\n' "$line" ;;
  esac
done < .env.example > .env
echo 'Fill in the three hostnames in .env before starting.'
