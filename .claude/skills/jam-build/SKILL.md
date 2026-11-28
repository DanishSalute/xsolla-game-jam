---
name: jam-build
description: Build one task from its scope card inside the owner's lane — claim, branch, implement in small playable steps touching only the card's Files, then hand off to /jam-test. Also used to fix exactly the items a /jam-test or /jam-review FAIL listed. Use when the user says "build", "implement", "add", "fix the findings", or picks a task.
---

# Jam build

1. No card → `/jam-plan` first. Read the card, then only its `Reads` + `Files`.
2. **Claim** (first build only): TASKS.md Owner + `doing`, commit `tasks: claim #N` on main, push
   right away. Then `git switch -c <branch from card>`.
3. Load only the matching gamedev skill: gameplay `gamedev:threejs-scene-setup` · juice
   `gamedev:game-feel` (+ `gamedev:shader-programming` for shaders) · art `gamedev:create-game-assets`
   · UI `gamedev:game-ui-ux` · audio `gamedev:audio-design`.
4. Touch only the card's `Files`. Need another file → stop, update the card, tell the user.
   Cross-lane need → event or a TASKS.md request, never an edit.
5. Small steps: change → reload → still runs → next. Tunables in `src/core/config.js`, `dt`
   everywhere, pool particles. Expose test hooks on `window.__jam` (state, score, flags) so
   `/jam-test` can assert with one JS call instead of screenshots.
6. Art: one image at a time via `node scripts/gen-image.mjs "<subject>, plain magenta background" assets/sprites/<name>.png`.
7. Finish: `node scripts/check.mjs` must PASS. Append Log `build: done @<diff-id>` → `/jam-test`.

**Fix mode** (after FAIL): fix only the listed items, no refactors, then re-run check.mjs and
return to the stage that failed with the step/finding numbers to re-check.
