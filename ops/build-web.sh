#!/bin/sh
set -eu
cd "$(dirname "$0")"
here=$PWD
# Only pass public configuration to the web builders.
if test -f .env; then
  while IFS='=' read -r key value; do
    case "$key" in
      GOOGLE_CLIENT_ID|VITE_FIREBASE_API_KEY|VITE_FIREBASE_AUTH_DOMAIN|VITE_FIREBASE_PROJECT_ID|VITE_FIREBASE_APP_ID)
        export "$key=$value";;
    esac
  done < .env
fi
mkdir -p sites secrets
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
build() {
  repo=$1
  name=$2
  mkdir -p "$tmp/$name"
  # Copy only build inputs, including reviewed changes in the checkout.
  mkdir -p "$tmp/$name/frontend"
  for file in src assets public static package.json package-lock.json index.html vite.config.js svelte.config.js metro.config.js app.json App.tsx index.ts tsconfig.json jsconfig.json; do
    if test -e "$repo/frontend/$file"; then
      cp -R "$repo/frontend/$file" "$tmp/$name/frontend/"
    fi
  done
  if test "$name" = larder; then
    mkdir -p "$tmp/$name/frontend/scripts"
    cp "$repo/frontend/scripts/web-catalogue.mjs" "$tmp/$name/frontend/scripts/"
  fi
  cd "$tmp/$name/frontend"
  npm ci --ignore-scripts --no-audit --no-fund
  out=dist
  case "$name" in
    blog) PUBLIC_API_BASE_URL=/api PUBLIC_IMAGES_URL=/images npm run build; out=build;;
    arcana) VITE_GUEST_LOGIN=true VITE_API_BASE_URL=/api/v1 npm run build;;
    larder) CI=1 EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID="${GOOGLE_CLIENT_ID:-}" EXPO_PUBLIC_DEV_MODE=false npm run build:web
      mkdir ../backend
      cp "$repo/backend/preview-data.mjs" ../backend/preview-data.mjs
      (cd ../backend && node preview-data.mjs)
      cp ../backend/.preview-recipes.json "$here/catalogue.json";;
  esac
  mkdir -p "$here/sites/$name"
  cp -R "$out/." "$here/sites/$name/"
  cd "$here"
}
build "${BLOG_DIR:-$here/../../blog testing/blog-showcase}" blog
build "${ARCANA_DIR:-$here/../../arcanaverse/arcanaverse-showcase}" arcana
build "${LARDER_DIR:-$here/../../larder/larder-showcase}" larder
