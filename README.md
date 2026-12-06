# Naimisha

A short browser adventure for children, inspired by the Panchatantra tale of the rabbit and the lion. Explore a night forest with a glowing companion, meet the animals, solve the pond puzzle and watch the story end at the old well. English, Hindi and Gujarati.

This is a Build Day prototype, not a finished product. The earlier working name was "Jigyoo", which the planning documents (`PRD.md`, `TECH_SPEC.md`, `BUILD_PLAN.md`) still use.

## Screenshots and video

![Welcome screen](screenshots/01-welcome.png)
![Pond puzzle](screenshots/11-reflection-on-lotus.png)
![Ending](screenshots/16-ending-lion-leaps.png)

More pictures and a full play-through recording (`naimisha-demo.webm`, no sound) are in the `screenshots/` folder.

A 50-second promo reel is at `screenshots/naimisha-promo.mp4` (soft generated tone as sound track; `naimisha-promo.webm` is the silent original). Its source is `screenshots/promo.html`: serve the folder over http, open the page at 1280x720 and screen-record it to remake the reel.

## Play

Needs Node.js 20 or newer.

```
npm ci
npm run dev            # play while developing
npm run build          # static site in dist/ (installable as an app when served over HTTPS)
npm run preview        # serve dist/ at http://localhost:4173
npm run build:single   # one self-contained file: dist-single/index.html
npm test
```

The single file from `build:single` can be sent to someone and opened in Chrome on a computer or Android phone, with no server and no internet.

Controls: arrow keys or WASD to walk, E to talk and confirm, L for the Light. On a phone, use the on-screen joystick and buttons.

## What it is made of

React, Phaser 3, TypeScript and Vite. All artwork is drawn in code and all sound is synthesised in the browser, so the repository holds no image or audio files. Lines are read aloud with voices installed on the device; nothing is sent to a speech service, and the game makes no network calls and stores no personal data.

## Known limits

- The Hindi and Gujarati text is an unreviewed draft. Corrections are welcome: the strings are in `src/content/locales/`.
- Read-aloud works only for languages that have a voice installed on the device.
- Not yet tested on a wide range of phones.

## Licence

MIT, see `LICENSE`. Fonts are Noto Sans families installed from the `@fontsource` npm packages, under their own licence.
