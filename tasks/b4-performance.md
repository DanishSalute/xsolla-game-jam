# B4 Performance pass (measure, then fix only what the data shows)
lane: B   branch: fanturu/b4-perf   owner: Fanturu

Goal: confirm the fx layer is cheap and does not leak or allocate per frame, and fix anything the measurements show. Not a rewrite.
Files: src/fx/float-text.js (closure-free loops), tasks/b4-performance.md
Reads: src/fx/*.js, src/fx/views/*.js (grep + measurement only)
Events: none
Out of scope: real-GPU profiling (not possible headless here), changing effects' look, lowering particle counts without a measured reason.

Done-when:
- Idle-fight allocation rate and fx update cost are measured and written in the Log.
- A 3-minute soak shows a flat heap (after GC), a constant display-list size and no errors.
- Slow frames are attributed (fx code vs rendering) rather than guessed.
- Cheap allocation fixes found by the data are applied; `node scripts/check.mjs` passes; behaviour unchanged.

Test:
1. idle Slime fight, 6 s -> allocation ~0 KB/s, fx update avg < 0.5 ms
2. event spam (hit/hurt/perfect/land every 200 ms), 6 s -> allocation small, fx update avg < 1 ms
3. 3-minute soak -> heap flat (+/- 1 MB), display list constant, 0 console errors
4. attribute the slow frames -> fx update is not the cause
5. `float-text` change -> pool still recycles, count unchanged after 50 spawns

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov (user: proceed without asking; card self-approved)
build: done; test: PASS steps 1-5 @8fcc83f7 (headless Chrome CDP, software-rendered WebGL so GPU cost is NOT measured: idle Slime fight allocation -13 KB/s (flat), fx.update avg 0.12 ms max 0.4 ms; event spam 74 KB/s, avg 0.17 ms max 0.8 ms; 3-min soak (10191 frames) heap flat 6.6-7.3 MB after GC, display list constant 99, 0 errors; slow frames attributed: 288/2688 were >33 ms but only 1 had fx.update >5 ms (max 7.7) and 248 had no game event -> headless software rendering, not our code; FloatText pool/recycle/clear verified after the closure-free change)
review: 0🔴 2🟡 @8fcc83f7 (self-review; 🟡 real-GPU fill cost of camera filters / post effects / particles is unmeasured, needs a real browser with a GPU; 🟡 the soak only covered the Slime round (the bot never killed it), no Zombie/Witch or round transitions under measurement). Result: no leak and no fx hot spot found, so only the two cheap FloatText loop fixes were made
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/24
