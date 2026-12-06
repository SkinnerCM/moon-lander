#!/bin/sh
cd "$(dirname "$0")" || exit 1
exec sh "./scripts/add-desktop-shortcut.sh"
