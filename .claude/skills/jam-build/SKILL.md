---
name: jam-build
description: Build one claimed task from TASKS.md inside the owner's lane — claim it, branch, implement in small playable steps, and hand off to /jam-qc. Use when the user says "build", "implement", "add", or picks a task.
---

# Jam build

1. `/jam-sync` first. Confirm which task and which lane (A gameplay, B juice/VFX, C art/audio/UI/SDK).
2. **Claim:** set Owner + `doing` in TASKS.md, commit `tasks: claim #N` on main and push it right
   away (so nobody else starts the same thing). Then `git switch -c <name>/<short-task>`.
3. Load the matching gamedev skills before writing code:
   - gameplay → `gamedev:threejs-scene-setup` (+ genre skill if one fits, e.g. `gamedev:platformer`)
   - juice → `gamedev:game-feel`, `gamedev:threejs-materials-lighting`, `gamedev:shader-programming`
   - art → `gamedev:create-game-assets`; UI → `gamedev:game-ui-ux`; audio → `gamedev:audio-design`
4. Stay in your lane's files (CLAUDE.md). Cross-lane needs: emit/subscribe an event, or add a
   request in TASKS.md. Never edit another lane's files to "quickly fix" something.
5. Build in small steps: change one thing → reload in the browser → it still runs → next.
   Put tunables in `src/core/config.js`. Use `dt`. Pool particles.
6. Art: generate one image at a time with
   `node scripts/gen-image.mjs "<subject, pose, plain magenta background>" assets/sprites/<name>.png`
   (it adds the JAM.md STYLE line). Never call the image API from game code.
7. When the task's done-when is met, run `/jam-qc`. Don't commit unverified work to main.
