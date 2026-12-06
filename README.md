# Moonlander

A lunar-lander game in p5.js. Open `index.html` in any browser — the p5 editor is not required. Libraries, the jazz loop, and the icon are in this folder, so the game runs offline.

## Play

- Hold the up, left, and right arrow keys to thrust. Releasing a key stops that thruster.
- A safe landing is within 10 m of the pad and under 2 m/s vertically and horizontally.
- Music starts with the game (or on the first key or click, if the browser blocks autoplay). Press M, or the button above the game, to mute it.
- When the craft touches down, the score is landing speed × a remaining-fuel multiplier (×1 with no fuel, up to ×5 with a full tank), minus 25 points for every meter away from the pad.

## Desktop icon

Running the launcher puts a Moonlander icon on your desktop. The icon opens this folder's `index.html` in the default browser.

- Windows: double-click `Add-Desktop-Shortcut.bat`
- macOS: in Terminal, `chmod +x Add-Desktop-Shortcut.command` then double-click it (or run `bash Add-Desktop-Shortcut.command`)
- Linux: `sh add-desktop-shortcut.sh`

The music file `audio/coffee-shop-jazz.wav` is original and dedicated to the public domain (CC0). See `audio/LICENSE.txt`.
