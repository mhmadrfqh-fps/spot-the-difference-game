# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mhmadrfqh-fps/spot-the-difference-game/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mhmadrfqh-fps/spot-the-difference-game/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun best spot the difference game bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
Two near-identical painted pictures sit side by side; the twin hides a few
quiet changes. Find them all before the timer runs out.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.
Or serve the folder: `python3 -m http.server -d game 8080`.

- **8 levels** — Harbor Dawn, Market Morning, Lantern Garden, Snowy Village,
  Desert Oasis, Coral Reef, Autumn Forest and Festival Night — rising from
  5 to 10 differences while the clock shrinks.
- Every scene is painted procedurally on canvas from a seeded element list
  (boats, lanterns, stalls, snowmen, coral, kites…); differences are fair
  mutations: removed, recoloured, resized, shifted or flipped elements.
- Click either picture to mark a find: gold ring, green check, confetti,
  floating points and a rising chime. Wrong clicks cost 5 seconds and
  25 points and shake the panel.
- Combo scoring, 3 hints per level (a pulsing dashed ring), a shrinking
  timer bar that turns red under 20 seconds, star ratings, win/lose cards.
- Keyboard play too: arrow keys move a ring cursor, Enter marks it,
  H hints, R restarts.

## Layout

- `game/index.html` + `game/style.css` — page and HUD
- `game/src/painter.js` — canvas painters for every scene element kind
- `game/src/scenes.js` — level themes and the seeded scene/difference builder
- `game/src/main.js` — game state, input, markers, timer, scoring
- `game/src/audio.js` — WebAudio chimes, no audio files
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in Chrome

MIT licensed. All art is drawn in code; no external assets.
