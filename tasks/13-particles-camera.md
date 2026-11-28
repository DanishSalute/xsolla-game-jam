# #13 Particles, float text, camera FX
lane: B   branch: fanturu/13-fx-toolkit   owner: Fanturu

Goal: the effect toolkit exists and works from a debug hook: pooled particle presets, floating text, and camera shake / punch zoom / flash that keep running in real time during hitstop. Nothing is wired to gameplay events yet (that is task 14).
Files: src/fx/particles.js (new), src/fx/float-text.js (new), src/fx/camera-fx.js (new), src/fx/fx.js (+construct the three, expose on `fx.toolkit`, call `cameraFx.update`, debug hook `fx.debug(name)`), src/fx/tuning.js (+particle presets, text styles, shake/zoom/flash numbers)
Reads: src/fx/fx.js, docs/architecture/01-modules.md (particles, float-text, camera-fx), docs/architecture/04-gameplay-spec.md §7
Events: uses none; adds none
Out of scope: the event -> effect table, hitstop and slow-mo calls (task 14), post filters: chroma, vignette, desaturate (task 20), sound (C).

Done-when:
- `Particles.emit(preset, x, y, opts)` uses one reusable Phaser emitter per preset (created once, `explode(count, x, y)`); presets: sparks, dust, ring, burst (takes a colour), puff, shards. Particle count is capped.
- `FloatText.spawn(text, x, y, style)` uses a fixed pool, rises and fades, and recycles the object when done; styles: damage, big, perfect, ready.
- `CameraFx.shake(trauma)` uses trauma (0..1, squared for strength, decays over time) with a hard cap on the offset; `punchZoom(amount, s)` and `flash(color, s)` work; `update(realDt)` runs on real time, so it keeps going during hitstop.
- Debug hook: `__jam.fx.debug('sparks' | 'dust' | 'ring' | 'burst' | 'puff' | 'shards' | 'text' | 'shake' | 'zoom' | 'flash')` fires that effect at the player, and the 1-9 keys are NOT used (core/input owns keys).
- Screen flash is capped at 3 Hz (repeated `flash` calls within 0.33 s are merged); shake strength is capped so it stays readable.
- No per-frame allocation in `update`; spamming each effect 200 times does not grow the object count or error.
- `node scripts/check.mjs` passes; no console errors or warnings.

Test (UI/UX, max 5 steps):
1. `__jam.fx.debug('sparks')`, then each particle preset in turn → particles appear at the player and disappear within ~1 s; `console` shows no errors
2. `debug('text')` → a number rises and fades and the pooled text object is reused (pool size unchanged after 50 spawns)
3. `debug('shake')` → canvas shakes and settles back to offset 0; `debug('zoom')` returns zoom to 1; `debug('flash')` ×10 in 1 s → at most 3 flashes actually fire
4. start a run, call `__jam.clock.hitstop(0.5)` then `debug('shake')` → shake still decays during the freeze (real-time update)
5. spam every effect 200 times → no console errors, display-list object count stays flat after the first burst, frame rate does not collapse

## Log (each stage appends ONE line; newest last)
build: done; test: PASS steps 1-5 @7d9687ce (headless Chrome CDP: presets appear+clear, text pool flat at 24, shake/zoom settle, 10 flashes/s -> 3, shake decays in hitstop, 200x spam: objects flat 85, peak 136/160 particles, 62 fps, 0 errors; shake maxOffset raised 6->12 after measuring)
review: 0🔴 0🟡 @7d9687ce (self-review; pools fixed, no per-frame allocation, flash merge 3 Hz, shake capped; not visually checked: text/zoom/flash in motion, only sparks screenshot)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/15
