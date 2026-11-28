# C2 Sprites batch 1 (part 1: projectiles, player, slime)
lane: C   branch: danish/c2-sprites   owner: Danish (lane C unowned; lead covering by user request)

Goal: the player, the slime and all three projectiles show real pixel art instead of code-drawn placeholders.
Files: assets/manifest.json (new), assets/sprites/*.png (new), scripts/sprite-process.py (new), scripts/sprite-preview.py (new), .gitignore, DECISIONS.md, TASKS.md
Reads: docs/architecture/03-types-and-data.md (manifest format), src/fx/assets.js
Events: none
Out of scope: zombie, witch, .p2 variants, puddle, animation frames (one static frame per sprite; B2 animates once frames exist).

Done-when:
- Manifest lists player, mob.slime, projectile.bubble, projectile.magicBall, projectile.potion; no console errors beyond the favicon 404.
- Each sprite checked in the running game at native scale on the sand floor (headless Chrome screenshots).

Test (UI):
1. Start a run -> player is a silver-helmet gladiator, slime is a green dome with a face -> sprites replace the placeholders.
2. Slime bubble volley -> green orbs; Witch round -> purple orbs and green potions, readable on sand.

## Log (each stage appends ONE line; newest last)
- plan: card written
- build: gen-image -> scripts/sprite-process.py (corner-key flood fill, post-downscale pink peel, palette protects accents) -> manifest
- test: PASS in-game screenshots for all 5 keys; a failed first player (24px) and zombie were regenerated or held back
- review: lead (Danish) approved merge, diff-id 52b26d97
