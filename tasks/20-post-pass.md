# #20 Post pass: vignette, desaturate, chroma
lane: B   branch: fanturu/20-post   owner: Fanturu

Goal: a post-effects object the juice table can call (the merged skeleton `juice.js` has no post calls yet, so this task adds them): a coloured vignette pulse when hurt or in a Perfect Dodge, a desaturate-to-grey when the player dies, and a short chroma pulse on a Perfect Dodge. Phaser 4's stock filters have no RGB channel split, so `chroma()` is a barrel-distortion "lens kick" (documented in post.js), not a true colour split; a real split would need a custom shader and is out of scope. Screen flash already exists in `CameraFx` (task 13), so it is not redone.
Files: src/fx/post.js (new), src/fx/fx.js (+construct Post, pass it to installJuice, `post.update(realDt)`), src/fx/juice.js (+call the post methods on the rows the spec lists), src/fx/tuning.js (+post numbers)
Reads: src/fx/fx.js, src/fx/juice.js, docs/architecture/01-modules.md (post.js)
Events: uses existing events only; adds none
Out of scope: new shaders written by hand, per-sprite outlines, bloom, CRT/scanline looks, anything that flashes.

Done-when:
- `Post` wraps Phaser 4 camera filters (`camera.filters.external`): `vignette(color, strength, seconds)`, `desaturate(amount, seconds)`, `chroma(amount, seconds)`, `clear()`, `update(realDt)`. Each effect eases in and out over its duration in real time and is fully removed (strength 0 / amount 0) when finished.
- If a filter or the WebGL renderer is unavailable, every method is a silent no-op; nothing throws.
- Filters are created once (not per call) and reused; repeated calls extend or max the effect instead of stacking new filters. Idle cost: effects at 0 are disabled so the camera does not pay for them.
- Vignette strength is capped (<= 0.6) and no effect flickers: ease curves only, no on/off blink faster than 3 Hz.
- juice.js: `player:perfectDodge` -> cyan vignette + chroma 0.5 for 0.4 s; `player:hurt` -> red vignette 0.5; `player:dead` -> desaturate 0.8 for 1.0 s; `mob:phase` -> orange vignette 0.3 s (added to the existing handlers as `post?.` calls; nothing else in those handlers changes).
- `run:start` clears all post effects; 200x spam leaves the filter list length unchanged; no console errors or warnings; frame rate holds (> 50 fps headless).
- `node scripts/check.mjs` passes.

Test (UI/UX, max 5 steps):
1. `__jam.fx.post.vignette('#c23b3b', 0.5, 0.4)` -> a red vignette is visible at the edges (pixel samples at the corners are redder than the centre), and it is gone ~0.4 s later (corner samples back to the baseline)
2. `desaturate(0.8, 1)` -> mid-screen sand colour has lower saturation than before; returns to baseline after the duration
3. `chroma(0.5, 0.4)` -> the barrel filter turns on (`activeFilters` rises), the picture visibly bulges, and it turns off after ~0.4 s; no errors
4. emit `player:perfectDodge`, `player:hurt`, `player:dead`, `mob:phase` -> each fires its post effect (state readable on `__jam.fx.post`); emit `run:start` -> all cleared
5. spam 200 mixed post/juice events -> filter list length unchanged, no errors, fps holds

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov (user: proceed without asking; card self-approved)
build: done; test: PASS steps 1-5 @54953d6d (headless Chrome CDP, pixel sampling: vignette edge g149->108 red while mid unchanged (212,174,115 vs 212,178,117), gone after; desaturate sat 0.449->0.29 then back; chroma barrel filter on then off; perfect/hurt/dead/phase each fire their effect, run:start clears all; 200x spam filter list stays 3, idle active filters 0, 62 fps, 0 errors). Bugs found by testing and fixed: vignette color is a Phaser Color object (plain number blacked out the whole scene); vignette strength rescaled via vignetteScale 0.5 and radius 0.7
review: 0🔴 2🟡 @54953d6d (self-review; 🟡 chroma() is a barrel-distortion lens kick, NOT an RGB colour split (stock Phaser 4 filters cannot do one); 🟡 vignette tint not clearly visible in the CDP screenshot, verified by pixel samples only)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/21
