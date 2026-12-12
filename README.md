# Ashfall Ledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tiars837/roguelike-deckbuilder-12-dec/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tiars837/roguelike-deckbuilder-12-dec/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

The counting-house drowned with its books unbalanced. You are its last
auditor: climb seven floors of drowned clerks, ledger moths and brass
bailiffs, draft a deck of debits, clauses and red ink, and settle the
account with the Drowned Director.

- **Complete run structure** — branching map of fights, elites, rest sites,
  a merchant, events and treasure, ending in a boss.
- **Readable combat** — hand of cards, 3 Energy a turn, Block, Strength,
  Dexterity, Vulnerable, Weak, Ink (poison), Thorns and powers; every enemy
  telegraphs its intent before it acts.
- **Drafting that matters** — 36 cards across attacks, skills and powers,
  card upgrades at rest sites, card removal at the merchant, 10 relics.
- **Seeded towers** — `?seed=word` replays the same map, shuffles and
  rewards; share a seed to share a run.
- **No dependencies** — static files under `game/`, synthesized WebAudio
  sound, keyboard (1–9, E, M) and mouse.

Play it by serving `game/` with any static file server and opening
`index.html`. Hand-in: `node main.ts` copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
