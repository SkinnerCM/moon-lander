# Moonlander

![The lander descending toward the moon, with Earth in the sky](public/images/soft_landing.gif)

A lunar-lander game in the browser, designed by Colin M. Skinner, PhD and Grok Build. Nothing to install: [play it now](https://skinnercm.github.io/moon-lander/).

[![Play Moonlander](https://raster.shields.io/static/v1?label=&message=Play%20Moonlander&color=1f6feb&style=for-the-badge)](https://skinnercm.github.io/moon-lander/)
[![Download Moonlander](https://raster.shields.io/static/v1?label=&message=Download%20Moonlander&color=2ea44f&style=for-the-badge)](https://github.com/SkinnerCM/moon-lander/archive/refs/heads/main.zip)

## Start

Unzip the download, open the folder, and double-click `Play Moonlander.html`. It opens in the browser on Windows, Mac, and Linux.

Downloading this folder does not add a desktop icon. A page is not allowed to place one on its own.

- On the website, choose **Add to desktop** in the game. Chrome and Edge ask once, then the icon is there. In Safari on a Mac, use File, then Add to Dock. On an iPhone or iPad, tap Share, then Add to Home Screen.
- From the downloaded folder, an icon is one extra step. You can skip it and keep using `Play Moonlander.html`.
  - Windows: double-click `Add Desktop Icon.bat`
  - Mac: in Terminal, from this folder, run `chmod +x "Add Desktop Icon.command"`, then double-click that file
  - Linux: `sh "Add Desktop Icon.sh"`

Each of those also opens the game. Older launchers that do the same job are in `scripts/`.

## Play

Hold the up, left, and right arrow keys to thrust. Releasing a key stops that thruster.

Choose a difficulty before each flight. The buttons hide once you launch.

| Difficulty | Safe speed | Fuel | Score |
| --- | --- | --- | --- |
| Easy | 8 m/s | 1.5× | 1× |
| Medium | 5 m/s | 1.2× | 1.5× |
| Hard | 2 m/s | 1× | 2× |

A safe landing is within 5 m of the pad center, at or under that speed both vertically and horizontally. Bright hills sit on the ground and will crash you. Dim hills behind the ridge are scenery. The gray surface does not end.

The timer runs from the moment you choose a difficulty until touchdown. The score rewards a faster flight, fuel left, a softer touchdown, and landing closer to the pad center. Dead center is worth 4000 points. The edge of the 5 m window is worth none. Each meter flown past the pad costs 25 points. That total is then multiplied by the difficulty: 1× on Easy, 1.5× on Medium, and 2× on Hard.

After a landing or a crash, press R or Play again to return to the difficulty choice. The ten best successful landings are saved in this browser.

Music starts with the game, or on the first key or click if the browser blocks autoplay. Press M, or the button above the game, to mute it.

## Music

`audio/moon_lander.wav` is only the first two tracks from [Jazz music ROYALTY FREE Background Cafe Music](https://www.youtube.com/watch?v=DGTFqaQh26w) by Unwind Station. Both are from the [YouTube Audio Library](https://www.youtube.com/audiolibrary/music):

- Peacefully — E's Jammy Jams (0:00–2:59)
- Et Voila — Chris Haugen (2:59–4:16)

The channel says creators may use the music and asks for a shout-out to the artists. This is that credit. The recording is not public domain.

`audio/unused/coffee-shop-jazz.wav` is not played by the game. It is original music dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See `audio/LICENSE.txt`. That dedication does not cover `moon_lander.wav`.

## License

The game design and code are by Colin M. Skinner, PhD and Grok Build, and are released under the [MIT License](LICENSE).

That license does not cover the music or p5.js. p5.js is included in `lib/` under the GNU LGPL. The music stays under the terms in the Music section.
