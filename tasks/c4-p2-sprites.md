# C4 Phase-2 sprites (mob.*.p2)
lane: C   branch: danish/c4-p2-sprites   owner: Danish (lane C unowned; lead covering by user request)

Goal: after the roar, each mob looks like a different, angrier creature (not just a tint).
Files: assets/manifest.json, assets/sprites/slime-p2.png, zombie-p2.png, witch-p2.png (new), scripts/sprite-process.py, DECISIONS.md, TASKS.md
Reads: src/fx/views/mob-view.js (B1 swap logic)
Events: none
Out of scope: animation frames; fixing the orange-tint bug in src/fx (lane B request below).

Done-when:
- mob.slime.p2 (48x40), mob.zombie.p2 (40x48), mob.witch.p2 (40x52) in the manifest; B1 swaps them in on mob.phase >= 2.

Test (UI):
1. `__jam.cheat.skipTo(0)`, drop the slime under 50% HP -> teal slime with red eyes, spikes.
2. Round 2: zombie dies once, rises -> pale skull with glowing green eyes, red tunic, "ENRAGED".
3. Round 3 at under 50% HP -> witch with purple hat, blue screaming face, red robe, golden swirls.

## Log (each stage appends ONE line; newest last)
- plan: card written
- build: 3 p2 sprites; processor: multi-cluster border key, speck filter before the crop; witch p2 needed an explicit magenta backdrop (dark-purple backdrop swallowed a dark hat)
- test: PASS in game for zombie and slime; witch p2 seen in game; BUG found in src/fx (lane B): orange glow is applied on mob:phase before the p2 swap, so it tints the p2 art (see TASKS.md request)
- review: lead (Danish) approved merge, diff-id a4ebb2a7
