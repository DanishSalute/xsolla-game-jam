# #6 Skeleton loop + facades (phase-0 bootstrap)
lane: A (phase 0, cross-lane by design: see docs/architecture/05-build-order.md)
branch: danish/6-skeleton   owner: Danish

Goal: the page boots Phaser, shows the title, Enter starts, WASD moves a placeholder box, P pauses.
Files: index.html, src/main.js, src/game/game.js, src/game/tuning.js, src/fx/fx.js, src/fx/tuning.js, src/ui/ui.js, src/ui/tuning.js, src/ui/ui.css, src/sdk/gamepix.js, vendor/phaser.esm.min.js, vendor/PHASER-LICENSE.md, docs (engine switch), TASKS.md, DECISIONS.md
Reads: docs/architecture/01-modules.md, README.md §3
Events: uses ui:start, ui:pauseToggle, sdk:pause, game:state, run:start; adds none
Out of scope: real player, mobs, HUD, sprites, audio, GamePix SDK calls (tasks 7-18).

Done-when:
- page loads with no console errors; Phaser 4.2.1 canvas + DOM title screen
- Enter/click starts; WASD moves; P pauses and resumes; blur pauses
- sim freezes during clock.hitstop and while paused; window.__jam works

Test:
1. load http://127.0.0.1:5173 → title "DIE ONCE" visible, canvas present, no errors
2. Enter → game.state 'fighting', title hidden
3. hold D 0.5 s → player.x +~57 px, box follows
4. P → 'paused', pause screen; P again → 'fighting'
5. clock.hitstop(0.3) → game.time frozen, resumes after

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 16:00
build: ok 28 Nov 16:20 (Phaser 4.2.1 vendored; organizer said any browser framework is fine)
test: PASS steps 1-5 in built-in browser, no console errors
review: 0🔴 self-review; check PASS diff-id b31976e2
