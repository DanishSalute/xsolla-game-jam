# C2 Sprites batch 1 (part 2: zombie, witch)
lane: C   branch: danish/c2-sprites-2   owner: Danish (lane C unowned; lead covering by user request)

Goal: all three mobs show real pixel art, readable on the sand floor.
Files: assets/manifest.json, assets/sprites/zombie.png (new), assets/sprites/witch.png (new), scripts/sprite-process.py, .gitignore, DECISIONS.md, TASKS.md
Reads: assets/manifest.json, scripts/sprite-process.py
Events: none
Out of scope: .p2 variants, puddle, animation frames.

Done-when:
- mob.zombie 40x48 and mob.witch 40x52 in the manifest; each checked in the running game on its own round.

Test (UI):
1. Start at the Zombie (`__jam.cheat.skipTo(1)`) -> green zombie with yellow eyes, purple tunic.
2. Start at the Witch (`__jam.cheat.skipTo(2)`) -> magenta-hat witch with yellow eyes, no leftover shadow blob.

## Log (each stage appends ONE line; newest last)
- plan: card written
- build: zombie (3rd try: huge yellow eyes survive 40px), witch (3rd try); processor fixes: shade-of-background peel, shadow blob cut at FULL resolution
- test: PASS in-game for both; failed attempts: zombie 1-2 (muddy, eyes lost), witch 1 (white eyes faded), witch 2 (hat eaten by pink peel)
- review: lead (Danish) approved merge, diff-id 4a13c199
