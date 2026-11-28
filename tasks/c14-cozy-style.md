# #C14 Cozy Meadow art pass: one style for every sprite
lane: C   branch: danish/cozy-style   owner: Danish

Goal: every sprite in the game looks like it comes from the same warm, cozy top-down pixel-art game
(the "Cozy Meadow" direction in JAM.md), as groundwork for a later story hub map.

Files:
- JAM.md (STYLE line + "Cozy Meadow" art-direction paragraph and tile palette; done in this branch)
- assets/sprites/slime.png, zombie.png, witch.png (regenerated, same canvas sizes 48x40 / 40x48 / 40x52)
- assets/sprites/slime-p2.png, zombie-p2.png, witch-p2.png (NOT regenerated: made from the new p1 art
  by a palette-swap script, so phase 1 and phase 2 are the same drawing)
- assets/sprites/player-sheet.png (regenerated pose strip, same 44x46 frames and frame order, so the
  `player` anims in assets/manifest.json keep working)
- assets/sprites/bubble.png, magic-ball.png, potion.png (12x12, regenerated)
- assets/sprites/arena-pit.png (565x376, regenerated in the same layout: stands, gate, banners, sand)
- scripts/palette-swap.py (new, about 40 lines: hue-shift / colour-map p1 sprite into p2 sprite)
- assets/sprites/slime-happy.png (new, not in the manifest: spare happy mint slime for a later NPC)
- scripts/sprite-process.py (+ --outline flag)
- assets/manifest.json only if a frame size has to change (avoid)
Reads: JAM.md (art style), scripts/sprite-process.py, scripts/sheet-process.py
Events: uses none; adds none
Out of scope:
- The story hub map, NPCs, dialogue (next card, after this one is merged).
- The round-1 meadow map: it is drawn in code by lane B (src/fx/views/meadow-art.js) and already
  close to this direction. Only a palette tweak request to lane B if it clashes, no edit here.
- Any src/ code change (no lane B / A files), new animations, new frames.
- Enraged slime grows bigger in phase 2 (lead wants it): a scale change in code, lane B request in
  TASKS.md, not this card. The p2 sprite stays the same canvas size.

Budget: about 10 images (~US$0.40), one at a time, test sprite first. Raw files go in assets/_raw/.

Order:
1. Slime as the test sprite. Look at it in the running game next to the old player. If the style is
   wrong, fix the STYLE line before spending more.
2. Zombie, witch. Then palette-swap all three p2 sprites.
3. Player pose strip (idle, 4 walk, strike, hurt/dodge, matching the current 10 frames).
4. Three projectiles.
5. Arena pit background.

Done-when:
- All 11 sprite files share the outline colour, shading style and palette (one contact sheet shows it).
- Each p2 sprite is the same silhouette as its p1 sprite, only recoloured.
- The game boots with no missing-texture boxes and no console errors; all 3 rounds play.
- `node scripts/check.mjs` and `node scripts/sim-test.mjs` pass.

Test (UI/UX):
1. Open the game, start round 1 → player and slime look like the same game.
2. Hit the slime to phase 2 → same slime, new colours, glow still on.
3. Play to round 2 and 3 (`__jam.cheat.skipTo(n)`) → zombie and witch match; projectiles readable.
4. Round on the pit map → arena background matches the characters, sand area lines up with the play
   bounds (x 24-456, y 56-250).
5. Walk, strike, dodge → no frame jumps or size pops in the player sheet.

## Log (each stage appends ONE line; newest last)
- plan 29 Nov 03:40: scope drafted for lead review. JAM.md STYLE line already updated in the branch.
- plan 29 Nov 03:45: scope approved by lead (Danish, in chat). Slime test sprite first, lead reviews the style.
- build 29 Nov 04:20: slime done. p1 = aqua recolour (lead's pick), p2 = lime recolour with a hand-pixelled grumpy face (lead: lime = phase 2), spare happy mint. sprite-process.py --outline added. Checked in game: p1 and p2 swap, no console errors.
- build 29 Nov 04:55: zombie done. New render shrunk with `sprite-process.py --mode --outer --height 39` to the player's height (lead). p2 = grey-blue risen body + phase-1 yellow eyes (lead's pick). Eye trail and slime growth requested from lane B as B10, B11. Checked p1 in round 2, no console errors.
- build 29 Nov 05:15: witch done. New render shrunk with `--mode --outer --height 42` (hat tip a bit above the player), eyes and grin hand-pixelled (the brim hid the face). p2 = "hex" recolour: crimson hat and dress, white hair, red orb (lead's pick). Phase-2 float + orbiting fireballs requested from lane B as B12. Checked p1 in round 3, no console errors.
- build 29 Nov 05:35: projectiles hand-pixelled at 12x12 (generated art turns to mush at that size): aqua bubble, purple magic ball, green potion with cork. Lead skipped the player sheet. Flight effects (stretch, wobble, glow, trail) go in lane B card B13.
