#!/bin/bash
# Installs the sorter from this folder and starts setup: bash install.sh
set -e
cd "$(dirname "$0")"
mkdir -p "$HOME/email-sorter"
[ ! -f .env ] || [ -f "$HOME/email-sorter/.env" ] || cp .env "$HOME/email-sorter/"

UV="$HOME/email-sorter/.uv/bin/uv"
if [ ! -x "$UV" ]; then
  python3 -m venv "$HOME/email-sorter/.uv"
  "$HOME/email-sorter/.uv/bin/pip" install -q --disable-pip-version-check uv
fi
echo "Installing. The first time takes a few minutes."
"$UV" tool install -q --force --reinstall-package email-sorter --python 3.13 .
"$("$UV" tool dir --bin)/email-sorter" setup
