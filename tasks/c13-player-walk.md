# C13 Player walk cycle + detailed player sprite
lane: C   branch: danish/c13-player-walk   owner: Danish (lane C is unowned; lead covering by user request)

Goal: the player walks with moving legs instead of sliding, and the hero sprite has more detail and shading.
Files: assets/sprites/player-sheet.png, assets/manifest.json, scripts/build-player-sheet.py (new), tasks/c13-player-walk.md, TASKS.md
Reads: src/fx/views/actor-view.js (origin 0.85, playAnim), src/fx/tuning.js (anims.player fallbacks)
Events: none (the player view already plays manifest anims by state)
Out of scope: a dedicated dodge pose (C11), mob frames (C12), any src/fx change.

Done-when:
- Holding a direction plays `player:move` (frames 1-4, 10 fps); releasing returns to `player:idle`.
- Sprite is 40 px tall (was 26) with a 48-colour shared palette and a dark 1 px outline; feet sit on the shadow.
- strike, skill, hurt, dead anims still play from the new sheet.

Test (UI/UX, max 5 steps):
1. Enter the arena, hold D -> legs alternate, body bobs; release -> idle breathing.
2. Press J -> windup then forward slash frame.
3. Get hit -> hurt frame; die -> knocked-out frame lying down.
4. Stand next to the slime -> hero reads clearly, not oversized.

## Log (each stage appends ONE line; newest last)
- plan: card written (user asked for walk animation + more detailed player sprite)
- build: one generated pose image (assets/_raw/player-v2.png, git-ignored) -> scripts/build-player-sheet.py builds 10 frames of 44x46; walk built from idle by moving each leg +-2 px, 1 px body bob, 1 px shield swing
- test: in-browser PASS: move anim cycles frames 1-4 while D held, idle after release, no console errors; sim-test 14/14
- review: lead (Danish) approved merge, diff-id efa22d8c
