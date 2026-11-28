# Xsolla Game Jam — team repo

## Teammate onboarding (5 min)
1. Run the jam's `setup-claude` (your own key — never share it).
2. `git clone <repo-url>` and `cd` into it, then run `claude` **from the repo root**.
3. Approve the `gamedev` plugin and the SessionStart hook when Claude Code asks (they're declared in `.claude/settings.json`).
4. Type `/jam-sync`. Pick your lane in `TASKS.md`: **A** gameplay · **B** juice/VFX · **C** art/audio/UI/SDK/publish.

## The loop
`/jam-sync` → `/jam-plan` → `/jam-build` → `/jam-test` → `/jam-review` → `/jam-ship` → … → `/jam-publish` (lane C only). `/jam-flow <task>` runs the whole pipeline.

## Rules that keep three agents in sync
- The repo is the only shared memory. Decisions → `DECISIONS.md`. Work → `TASKS.md`. Scope → `JAM.md`.
- Claim a task (push the TASKS.md change) before you start it.
- Stay in your lane's folders. Gameplay talks to effects/UI through events in `src/core/events.js`.
- Small branches, merged to `main` every 30–90 min. `main` always runs.
- Run locally: `npx serve .`
- Art: `node scripts/gen-image.mjs "<what>" assets/sprites/<name>.png` (adds the shared STYLE line from JAM.md).
- Feature freeze Sun 29 Nov 10:30 KL · submit by 12:00 · hard deadline 13:00 KL.
