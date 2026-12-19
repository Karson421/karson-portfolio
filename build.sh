#!/bin/sh
set -eu
mkdir -p dist
cp -R work *.html *.css *.js LICENSE-fluid dist/
mkdir -p dist/assets
git ls-files -z assets | tar -cf - --null -T - | tar -xf - -C dist
cp assets/ks.svg assets/ks.png assets/tavola.jpg assets/tavola-cook.jpg assets/pinkbook-signup.jpg dist/assets/
