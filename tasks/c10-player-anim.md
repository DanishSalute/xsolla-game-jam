# C10 Player animation sheet
lane: C   branch: danish/c10-player-anim   owner: Danish (lane C unowned; lead covering by user request)

Goal: the gladiator animates: idle bounce, walk bounce, a visible sword wind-up and slash on strike, a hurt flinch, a defeated pose.
Files: assets/manifest.json, assets/sprites/player-sheet.png (new, replaces player.png), scripts/sheet-process.py (new), DECISIONS.md, TASKS.md
Reads: src/fx/tuning.js (anims table), src/fx/views/actor-view.js
Events: none
Out of scope: bigger sword swing arc and impact frames (lane B work); mob animations; a dedicated dodge pose (stand-in: the hurt frame).

Done-when:
- player sheet 6 frames of 28x34: 0 idle, 1 wind-up, 2 slash, 3 hurt, 4 defeated, 5 idle-bob; manifest maps idle, move, dodge, strike, skill, hurt, dead.
- In game: state move -> `player:move`, strike -> `player:strike` ending on the slash frame, hurt -> `player:hurt`.

Test (UI):
1. Stand still -> small 2-frame bounce.
2. Hold D -> faster bounce while moving.
3. Press J -> sword goes up then forward; slash arc appears beside the player.
4. Get hit -> flinch pose.

## Log (each stage appends ONE line; newest last)
- plan: card written
- build: one generated 5-pose strip -> scripts/sheet-process.py (one scale from idle, one shared palette, bottom-centre anchor, +1 bob frame)
- test: PASS in game via puppeteer: idle/move/strike/hurt play the right anims, no console errors; dodge uses the hurt frame as a stand-in
- review: lead (Danish) approved merge, diff-id 991ac520
