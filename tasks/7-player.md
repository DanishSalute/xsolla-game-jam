# #7 Player: move, dodge, strike, Focus
lane: A   branch: danish/7-player   owner: Danish

Goal: the player moves, dodges with i-frames, strikes, and can cast the Skill when Focus is full, with all player events emitted.
Files: src/game/actor/actor.js (new), src/game/actor/health.js (new), src/game/actor/body.js (new), src/game/player/player.js (new), src/game/player/player-states.js (new), src/game/player/focus.js (new), src/game/world.js (new), src/game/game.js, TASKS.md
Reads: docs/architecture/04-gameplay-spec.md §1, 01-modules.md (actor/player/world), src/core/input.js
Events: uses none; emits player:dodge, player:dodgeEnd, player:strike, player:skill, player:skillDenied, player:focus, player:heal
Out of scope: damage, hurt, Perfect Dodge detection, mobs (task 8-9). Strike/Skill only spawn attack specs in world.attacks; the resolver (task 8) applies them.

Done-when:
- states idle/move/dodge/strike/skill/hurt/dead per 04 §1 with the TUNING numbers
- dodge: 0.16 s at 310 px/s, i-frames 0.2 s, cooldown 0.35 s, records startedAt/from for the resolver
- strike: 0.26 s cooldown, dodge cancels it, spawns a circle attack in front
- skill: needs Focus 3, else player:skillDenied; casting spends 3, 0.25 s lock + i-frames
- world.player matches PlayerView (health/focus/dodge shapes)

Test (browser, window.__jam):
1. Enter, hold D, press Space → x jumps ~50 px in 0.16 s; player:dodge then player:dodgeEnd
2. Space twice within 0.1 s → only one dodge (cooldown); invulnTime > 0 right after
3. J → player:strike with angle; world.attacks has a 'strike' circle for 0.06 s
4. K with 0 Focus → player:skillDenied; cheat.setFocus(3), K → player:skill, focus 0, state 'skill'
5. no console errors

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 16:35
build: ok 28 Nov 16:55 (actor/health/body, player + states, focus, world)
test: PASS steps 1-5 (Node headless + browser), no console errors, diff-id ec401654
review: 0🔴 self-review: src/game has no Phaser/DOM; input consumed only when the action can fire (keeps buffer)
