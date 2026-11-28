# C9 HUD dodge pips
lane: C   branch: danish/hud-dodge-pips   owner: Danish (lane C is unowned; lead covering by user request)

Goal: the player sees how many dodge charges are left and when the next one returns.
Files: src/ui/hud.js, src/ui/ui.css, TASKS.md, DECISIONS.md
Reads: src/ui/hud.js, docs/architecture/02-events.md (player:stamina)
Events: reads `PlayerView.stamina` each frame (no new events)
Out of scope: stamina logic (done, #27); sound; fx pip flash.

Done-when:
- A row "DODGE" with 2 amber squares under FOCUS: solid when a charge is ready, a fill-up bar on the one recharging, empty otherwise.

Test (needs a human, no browser tool in the agent):
1. Start a run, press Space once -> one square drains, then refills over ~1.2 s.
2. Press Space twice quickly, then a third time -> third dodge does nothing; squares empty.
3. Perfect Dodge an attack -> the charge comes straight back.

## Log (each stage appends ONE line; newest last)
- plan: card written
- build: dodge row in hud.js + ui.css (18 lines), updates only on change
- test: logic PASS with a stub DOM (full, spent, regen, full); visual check pending (human)
- review: lead (Danish) approved merge, diff-id 25f80c90
