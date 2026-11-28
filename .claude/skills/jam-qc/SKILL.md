---
name: jam-qc
description: Quality-check the current branch before it merges — static checks, run the game in the browser, play the core loop, check console errors, juice, performance and GamePix requirements, then give a PASS/FAIL report. Read-only; it reports, it doesn't fix. Use after /jam-build, before /jam-ship, and before publishing.
---

# Jam QC (read-only)

Report findings; don't edit code here. Fixes go back through `/jam-build`.

## 1. Static (seconds)
- `git diff origin/main...HEAD --stat` — every changed file must be in this branch's lane
  (CLAUDE.md). Out-of-lane edits = FAIL unless DECISIONS.md approves them.
- `node --check` every changed `.js`/`.mjs` file.
- Secrets scan on the diff: `git diff origin/main...HEAD | grep -nEi "sk-[a-z0-9]|auth_token|api[_-]?key|bearer "` must be empty.
- No runtime CDN URLs in `index.html`/`src` (everything vendored), no `images/generations` in `src`.
- Event names used in code exist in `src/core/events.js`.

## 2. Play it
- Start a local server (`npx serve .` via the built-in browser preview) and open the game.
- Read the console: any error = FAIL.
- Play the loop: start → play → win/lose → restart, twice. Restart must fully reset state.
- Check the task's done-when from TASKS.md/the PR.
- Blur the tab / switch away and back: game pauses and resumes (GamePix requirement).
- Click into the canvas then use the keyboard: input works (focus).
- Resize to a phone width and a desktop width: nothing important is off-screen.
- Watch ~30 s with FPS in mind: no stutter growing over time (leaks, unpooled particles).

## 3. Feel (the pillar)
Does each juice-list event in JAM.md trigger its effect? Is anything too strong (nausea-level
shake, flashing)? Note it.

## 4. Report
```
QC: PASS | FAIL
Lane check: ok / <out-of-lane files>
Errors: ...
Loop: ...
Juice: ...
Perf: ...
Must fix before merge: 1. ... 2. ...
Nice to have: ...
```
PASS only if there are zero console errors, the loop completes and restarts, and no secrets/out-of-lane edits.
