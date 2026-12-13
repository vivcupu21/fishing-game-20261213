# Lantern Tide — One Day, Three Shores

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/vivcupu21/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/vivcupu21/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game that plays offline in a desktop browser
from its own static files. One day (06:00–19:00), three shores — Mangrove
Dock, Coral Shelf and the dusk-lit Lantern Pier — twelve species from Glass
Minnow to the Abyss Lanternfish, four baits, a tension fight on every hook,
a catch log that shows what the day was worth, and a market stall where the
creel turns into coins, better gear and fresh bait.

## How to play

Open `game/index.html` in desktop Chrome (serve the folder with any static
server, e.g. `python3 -m http.server --directory game`). No network, no
build step, no dependencies — every picture is drawn with canvas paths and
every sound is synthesised with WebAudio.

- **Hold SPACE or mouse** to charge a cast, **release** to throw. Farther
  water hides rarer fish.
- Watch the bobber and **strike when the ! flashes**.
- **Hold to reel, ease off in the red** — too much tension snaps the line,
  too little lets the fish shake free.
- **1 / 2 / 3** change shore, **Q / E** change bait, **B** opens the market
  stall (sell fish, upgrade rod/line/lantern/creel, restock bait),
  **L** opens the catch log, **M** mutes.
- Weather rolls through the day and golden hour makes rare fish bold.
  Three daily feats pay coin bonuses; at 19:00 the day is summed up.

## Layout

- `main.ts` — Node 22 entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `buildDossier`.
- `vendor/makefun-game.ts` — the competition kit's library, unchanged.
- `game/` — the playable game: `index.html` plus `src/catalog.js` (shores,
  species, baits, gear, feats), `src/engine.js` (the day, the fight, the
  shop), `src/paint.js` (all scenery and fish, drawn in code),
  `src/screens.js` (HUD, log, shop, summaries), `src/sound.js` (synthesised
  audio) and `src/main.js` (input and the frame loop).
- `screenshots/` — four real renders of the game in headless Chrome:
  a fight at Lantern Pier, a waiting bobber over the Coral Shelf, a landed
  Lantern Koi with the catch log, and the market stall.

MIT licensed — see `LICENSE`.
