# DECISIONS.md — append-only

Newest at the bottom. One line each: `- [time KL] [who] decision — why`.
Anything that changes the events contract, config names, file layout or scope goes here.

- [28 Nov] [setup] Engine: three.js, plain ES modules, no build step, orthographic camera with sprite quads — allowed by the jam, AI agents are fluent in it, text files merge cleanly, no export step.
- [28 Nov] [setup] Lanes A/B/C with file ownership; gameplay → FX/UI only via `src/core/events.js` — three agents can work in parallel without merge conflicts.
- [28 Nov] [setup] Short branches + PRs merged to main every 30–90 min; main always playable.
- [28 Nov] [danish] Architecture draft v1 in `docs/architecture/` for the creature duel (top-down, player is a creature, no upgrades): sim in `src/game` has no three.js/DOM; views pull world state, effects react to events; per-lane tuning files (`src/game|fx|ui/tuning.js`) replace one shared config for tunables; fixed 1/60 s sim step so the 0.15 s Perfect Dodge window is the same on every machine. Concept lock in JAM.md still pending.
- [28 Nov] [danish] Look and format: 2D sprites in a 3/4 top-down view (fake 2.5D, `z` height for jumps/arcs), Terraria-style pixel look, gladiator arena, one mob per round: Slime, Zombie, Witch (`docs/architecture/06-mobs.md`). 'creature' renamed 'mob' and 'wave' renamed 'round' across the contract docs before any code exists. Real 2.5D (3D camera) rejected: +3-5 h and harder-to-read telegraphs.
- [28 Nov 15:20] [danish] Concept LOCKED in JAM.md, title "Die Once": medieval gladiator arena, 3 rounds (Slime, Zombie, Witch); winning round 3 = CHAMPION screen (new `victory` flow state, `run:end.won`). Endless mode = stretch #1. Free-roam courtyard hub with NPCs = stretch #2, built only if the rounds are polished by Sun 08:00. STYLE line set. `src/core/events.js` written from 02-events.md (40 events).
- [28 Nov 16:20] [danish] Engine switched three.js -> **Phaser 4.2.1** (organizer: any framework is fine if it runs in the browser on GamePix). Vendored `vendor/phaser.esm.min.js` (MIT). Phaser drives the frame (WorldScene.update -> main.js frame); Phaser keyboard and audio OFF (core/input.js and lane C WebAudio own them); no Phaser physics; src/game stays engine-free. Fx API in docs/architecture/01-modules.md updated.
- [28 Nov 19:45] [danish] Read API: added `color` to MobView (`mob.color`) so lane B never reads the private `mob.def`. Additive contract change.
- [28 Nov] [fanturu] Telegraph lock blink capped at 3 Hz (spec 04 §7 said 20 Hz): flashing above 3 Hz is a photosensitivity risk and the jam-test UX checklist forbids it. Lock stays readable via the red colour change. Tunable in `src/fx/tuning.js` (`telegraph.lockBlinkHz`).
