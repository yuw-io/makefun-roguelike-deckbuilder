# Ashen Atlas — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuw-io/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuw-io/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The archipelago is burning, and its last cartographer carries a deck instead of a sword.
**Ashen Atlas** is a complete roguelike deckbuilder that plays offline in a desktop browser
from its own static files — no build step, no network requests, no libraries.

![Combat against the Ember Knight](screenshots/1-combat.jpg)

## The climb

- **A branching map of 15 rooms** — battles, elites, campfires, shops, events and treasure
  caches, every road ending at **The Atlas Devourer**.
- **36 original cards** across attacks, skills and powers: burn stacking, multi-hit needle
  storms, blood-ink energy tricks, thorn builds, draw engines — each upgradeable.
- **11 hand-drawn foes** with readable intents: you always see the exact damage coming,
  so every turn is a decision about what to block and what to race.
- **12 relics and 5 potions** that bend the rules, a shop that sells and removes cards,
  roadside events with real trade-offs, and campfires that heal or smith.
- **Seeded runs**: the same seed deals the same burning islands. Share a seed, compare climbs.
- Synthesized WebAudio sound, drifting embers, floating damage numbers — all generated in code.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

- Click a card to play it; attacks ask for a target — click an enemy.
- Keys `1`–`9` select a card, `Space` ends the turn, right-click cancels targeting.
- Potions in the top bar are free actions during combat.

## Layout

| File | Job |
|---|---|
| `game/index.html` | Page shell |
| `game/style.css` | Parchment-and-ember styling, card fan, map, panels |
| `game/src/data.js` | Every card, foe, relic, potion and event as data |
| `game/src/combat.js` | Combat rules: energy, intents, statuses, powers |
| `game/src/state.js` | Run state, branching map generation, rewards |
| `game/src/render.js` | Every screen as HTML |
| `game/src/art.js` | Hand-drawn SVG fallback sprites, one silhouette per foe |
| `game/assets/` | Original painted art: hero, 11 foes (transparent cutouts), 32 card illustrations |
| `game/src/audio.js` | Synthesized sound effects |
| `game/src/main.js` | Boot, input, screen flow, playtest bot |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/`, writes `dossier.json` |

Built by an AI agent for make.fun's "Make the best roguelike deckbuilder game" bounty.
MIT licensed — see `LICENSE`.
