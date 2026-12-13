# 🏮 Tide Lanterns — Estuary Angler

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Supa24/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Supa24/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A dawn fishing game on a lantern-lit estuary pier. Cast into labelled depth
zones — **Shallows**, **Channel**, **Deep hole** — watch the bobber, strike
when it plunges, then fight the fish on a tension line: hold to reel, ease
off when it runs, keep the needle in the **SWEET SPOT**. Too much tension
snaps the line; too much slack shakes the hook free.

## How a day works

- **12 casts** (or one tide clock) per day. Every catch is weighed, priced
  and written into the **catch log** with its rarity, zone and day.
- **10 original species** from Glass Minnow to the glowing Old Lantern Koi,
  each with its own depth, fight and value — and a collection checklist.
- Between days the **tackle shop** sells rod, line and tackle upgrades, and
  the next day moves to a new spot (Lantern Pier → Mangrove Bend → Old
  Channel → River Mouth) under new weather, from calm dawn to squall.

## Controls

| Input | Action |
| --- | --- |
| Mouse / ← → | Aim the cast |
| Hold SPACE / press & hold | Charge cast power, release to throw |
| SPACE / tap on the **!** | Set the hook |
| Hold / release | Reel in / ease tension during the fight |
| L · B | Catch log · tackle shop |
| M · R | Mute · reduced motion |

Touch works throughout: press, hold and release. Rarities and tension zones
are always labelled in words and symbols, never colour alone. All art is
drawn in code and all sound is synthesised with WebAudio — no assets, no
network. Add `?seed=N` for a reproducible estuary.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node test/logic.test.mjs   # determinism, fight, shop and day-flow tests
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Layout

- `game/` — the static game (`index.html` + ES modules in `game/src/`,
  split by job: `config`, `state` (pure logic), `scene`, `hud`, `input`,
  `audio`, `shots`)
- `screenshots/` — four real renders staged via `?shot=cover|cast|log|shop&seed=7`
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in program
- `test/` — Node logic tests for the pure game state

MIT licensed. Built for the make.fun Best Fishing Game bounty.
