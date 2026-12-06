#!/bin/bash
# Places a Moonlander alias on the Desktop. The alias opens index.html.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DESKTOP="$HOME/Desktop"
mkdir -p "$DESKTOP"
if osascript - "$DIR/index.html" "$DESKTOP" <<'EOF'
on run argv
  set gamePath to item 1 of argv
  set deskPath to item 2 of argv
  tell application "Finder"
    set gameFile to POSIX file gamePath as alias
    set desk to POSIX file deskPath as alias
    try
      delete alias file "Moonlander" of desk
    end try
    make new alias file at desk to gameFile with properties {name:"Moonlander"}
  end tell
end run
EOF
then
  echo "A Moonlander icon is now on your desktop."
else
  echo "Could not create the desktop icon. Opening the game anyway."
fi
open "$DIR/index.html"
