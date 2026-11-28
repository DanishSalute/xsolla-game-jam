# Skeleton juice pass (cross-lane, user override)
lane: ALL (user asked lane A to build a prototype-quality skeleton across lanes so owners improve instead of build)
branch: danish/skeleton-juice   owner: Danish

Goal: main looks and plays at least as well as prototypes/creature-duel: readable telegraphs, characters, hit feel, HUD, banners, end screens, sounds.
Files: src/fx/** (assets placeholder art, actor/mob/player views, telegraph/projectile/hazard views, arena, particles, float-text, camera-fx, juice, tuning), src/ui/** (ui, hud, screens, audio, tuning, ui.css), .gitignore, TASKS.md, DECISIONS.md
Events: uses the existing contract only; adds none

What each lane now owns and can improve (not rebuild):
- B: views/*, particles.js, float-text.js, camera-fx.js, juice.js (numbers in FX_TUNING.juice), arena-view.js (gate + crowd still todo, 12b), post filters (20)
- C: hud.js, screens.js, audio.js (beeps; swap for real sounds in task 22), ui.css, real sprites via assets/manifest.json (placeholders in fx/assets.js are used until then)

Done-when:
- telegraphs (circle/capsule/rays) fill and turn red on lock; projectiles, puddles, shadows drawn
- player/slime/zombie/witch placeholder art; dodge afterimages; Focus ring; mob lock blink, stagger wobble, down, fade
- juice table for every gameplay event incl. hitstop/slow-mo; floating text; camera shake/zoom/pulse
- HUD (HP, Focus, mob bar, stats), round banner, YOU DIED ONCE and CHAMPION screens, WebAudio beeps, M mutes
- sim-test 10/10, check PASS, no runtime errors in the browser

## Log
plan: ok 28 Nov 20:05 (user: build to prototype quality across lanes)
build: ok 28 Nov 20:40
test: PASS browser: perfect dodge, strike, skill, HUD, banner, gameover, full run to CHAMPION, 0 runtime errors; sim-test 10/10
