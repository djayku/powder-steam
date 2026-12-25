#!/usr/bin/env bash
# Build static export for GitHub Pages and publish out/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="https://github.com/djayku/powder-steam.git"
NEXT_PUBLIC_BASE_PATH=/powder-steam npm run build

TMP=$(mktemp -d)
cp -R out/. "$TMP/"
touch "$TMP/.nojekyll"
cd "$TMP"
git init -q -b gh-pages
git config user.name "Jay"
git config user.email "djayku@users.noreply.github.com"
git add -A
git commit -q -m "Deploy Operation: Powder & Steam"
git remote add origin "$REPO"
git push -q --force origin gh-pages
rm -rf "$TMP"
echo "Deployed: https://djayku.github.io/powder-steam/"
