# #10 Flow, rounds, score, cheats
lane: A   branch: danish/10-rounds   owner: Danish

Goal: a full run plays start to finish: Slime → Zombie → Witch with intro and between phases, CHAMPION (victory) after round 3, FALLEN (gameover) on death, restart from round 1.
Files: src/game/flow.js (new), src/game/rounds.js (new), src/game/score.js (new), src/game/game.js, src/game/world.js (+clearRound), TASKS.md
Reads: docs/architecture/04-gameplay-spec.md §5, README §4, src/game/game.js
Events: emits game:state, run:start, run:end, round:intro, round:clear, score:changed; adds none
Out of scope: endless mode (stretch #1), zombie/witch special mechanics (task 9b), screens (lane C task 16).

Done-when:
- flow states with validated transitions: title, intro, fighting, between, paused, gameover, victory
- round:intro {index, mobId, name, level}; intro 1 s; between 1.8 s with heal 20 and projectiles cleared
- victory 1.5 s (real) after round 3's mob:dead; run:end.won true; best = fastest win
- cheats: killMob(), skipTo(index), godMode(), setFocus(n), testSlam()

Test (headless + browser):
1. Enter → round:intro slime (index 0), state intro then fighting
2. cheat.killMob() → round:clear, state between, player +20 HP, then round:intro zombie
3. killMob ×2 more → state victory, run:end won true, roundsCleared 3
4. Enter → new run at round 0 (slime), HP full
5. die in round 2 → gameover, run:end won false; pause/resume works in intro and between

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 18:20
build: ok 28 Nov 18:45 (flow.js, rounds.js, score.js, Game rewrite, World.clearRound, cheats killMob/skipTo)
test: PASS steps 1-5 headless + full run in browser (slime>zombie>witch>victory>restart), no console errors, diff-id d74e777e
review: 0🔴 self-review: transitions validated; killMob goes through the resolver; zombie/witch use only existing patterns until 9b
