#!/bin/sh
# Places a Moonlander launcher on the Desktop. It opens index.html.
set -eu
DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
DESKTOP="${XDG_DESKTOP_DIR:-$HOME/Desktop}"
case "$DESKTOP" in
  '$HOME'/*) DESKTOP="$HOME/${DESKTOP#\$HOME/}" ;;
esac
mkdir -p "$DESKTOP"
OUT="$DESKTOP/Moonlander.desktop"
cat > "$OUT" <<EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Moonlander
Comment=Play Moonlander in the default browser
Exec=xdg-open "$DIR/index.html"
Icon=$DIR/assets/moonlander.ico
Terminal=false
Categories=Game;
EOF
chmod +x "$OUT"
if command -v gio >/dev/null 2>&1; then
  gio set "$OUT" metadata::trusted true || true
fi
echo "A Moonlander icon is now on your desktop."
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$DIR/index.html" >/dev/null 2>&1 || true
fi
