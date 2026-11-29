# #C19 Title screen that looks part of the game
lane: C   branch: worktree-c19-title-screen   owner: Danish

Goal: The first thing the player sees feels like the game (Cozy Meadow pixel art, same font and palette), not a plain HTML box over the arena.
Files: src/ui/screens.js (title markup), src/ui/ui.css (title styles), src/ui/tuning.js (title text, +title keys), assets/sprites/ (title backdrop / logo only if a new image is needed), tasks/c19-title-screen.md
Reads: src/ui/screens.js, src/ui/ui.css, assets/sprites/village-plaza-960.png (reuse as backdrop)
Events: uses ui:start (via Ui.requestStart); adds none
Out of scope: new mechanics, a menu with options or settings, changing the story or village flow, the pause / FALLEN / CHAMPION screens

Idea (not a spec, pick what looks good in the time):
- Backdrop: the plaza / coliseum art (already in the repo) slightly darkened, or the arena, with a soft vignette.
- Logo: "DIE ONCE" big, in the game's pixel font, with the gold / dark-brown outline used elsewhere; optional slow bob.
- Sprites: Azfar (`player-sheet.png`) and the Slime idle-animating at the bottom, facing each other.
- Prompt: blinking "PRESS ENTER / CLICK TO START"; keep the controls line, shorter, in the game's HUD style.
- Title music already plays (`title` track); first press only starts audio, the next starts the game (existing behaviour in `Ui.requestStart`).
- Image generation is terminal-only (`node scripts/gen-image.mjs`) and needs the jam key; if it is not available, reuse the existing sprites and draw the logo with CSS/canvas.

Done-when:
- The title uses the game's palette, pixel font and pixel scale; no plain grey/white HTML panel.
- Logo, backdrop and at least one character sprite are visible; the start prompt blinks.
- Enter, Space and click still start the story; `?nostory` still skips it; first press still only starts the music.
- Looks right at the game's FIT scaling (letterboxed 16:9) and at a narrow window; no text clipped.
- `node scripts/sim-test.mjs` passes; `node scripts/check.mjs` passes.

Test (UI/UX, max 5 steps, each with an expected result):
1. Load the game → the title screen shows backdrop, logo, sprites and a blinking prompt.
2. Press a key once → title music starts, the title stays.
3. Press Enter again → the bedroom story starts as before.
4. Load with `?nostory` → the start goes straight to the game.
5. Resize the window narrow → nothing overlaps or is cut off.

## Log (each stage appends ONE line; newest last)
- [plan] card written; claimed Danish
- [build] generated 960x540 title-backdrop-960.png with jam-image; removed "The zombie rises twice"; added coliseum HUD cg-key move buttons and Azfar vs Slime pixel sprite showdown; animated logo-bob; Lane C check PASS
- [test] sim-test 15/15 PASS; check.mjs PASS (diff-id 4dc29a69)
