#!/bin/bash
# Package Gravity Well for OpenGame upload: static files only, index.html
# at the root of the ZIP. Excludes tests, scripts, screenshots, video and
# docs that are not part of the game.
set -e
cd "$(dirname "$0")/.."
rm -rf dist/gravity-well dist/gravity-well.zip
mkdir -p dist/gravity-well
cp index.html style.css README.md dist/gravity-well/
cp -r src dist/gravity-well/
cd dist
zip -qr gravity-well.zip gravity-well
unzip -l gravity-well.zip
echo "---"
du -h gravity-well.zip
echo "index.html at root of ZIP: $(unzip -l gravity-well.zip | grep -c ' gravity-well/index.html')"
