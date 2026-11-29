# #C15 Village Arrival Playable Mini-Hub
lane: C   branch: danish/c15-village-arrival   owner: Danish

Goal: Player spawns in the Cozy Meadow village plaza before combat, walks around, talks to villagers, and enters the coliseum to begin Round 1.
Files: src/ui/village-hub.js (new), src/ui/ui.js, src/ui/ui.css, src/ui/story-script.js, tasks/c15-village-arrival.md
Reads: src/ui/ui.js, src/ui/story.js, src/core/input.js
Events: uses UI_START; adds none
Out of scope: weapon shops, inventory, combat in village, saving village state

Done-when:
- Player character Boboi spawns in the center of the Cozy Meadow village after the bedroom intro.
- Player can walk with WASD/Arrows with walking animations and direction flip.
- Interacting with NPCs (Elder, Guard) triggers contextual dialogue explaining the world and arena.
- Walking into the Coliseum archway (or pressing Enter at the gate) transitions into the arena fight (Round 1 Slime).
- Pressing Esc at any time skips the village hub straight to the fight.

Test (UI/UX, max 5 steps, each with an expected result):
1. Start game from title screen → bedroom intro plays, TV glitches out, transitions into Village Hub.
2. Press WASD / Arrow keys → Boboi moves smoothly through the village square with walk animations.
3. Walk near Elder / Guard and press Space / E → dialogue pops up explaining the world and arena bosses.
4. Walk to Coliseum archway → prompt "ENTER COLISEUM" appears; pressing Space/Enter transitions to Round 1.
5. Press ESC in village → immediately skips to the arena fight.

## Log (each stage appends ONE line; newest last)
- [plan] card written; playable village mini-hub in src/ui/village-hub.js before UI_START
- [build] village hub wired: Boboi walk, NPCs (Master Wong & Guard Agatha), dialogue box, coliseum gate trigger to Round 1
- [test] sim-test 15/15 PASS, check.mjs diff-id 76cbb382 PASS

- [done] [stall quest] Stall is the plaza stall repainted, no new sprite (see C18 / PR #56).
