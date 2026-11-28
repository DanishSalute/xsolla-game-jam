---
name: jam-test
description: UI/UX play-test of the current task in the built-in browser — runs only the scope card's test steps plus a short targeted UX checklist, asserting with console, DOM and window.__jam state before screenshots. Read-only; reports PASS/FAIL with numbered failures. Use after /jam-build, after fixes (re-run failed steps only), and on main before /jam-publish.
---

# Jam test — UI/UX (read-only)

Report, don't fix. Fixes go through `/jam-build` fix mode.

## Setup
1. Read the card's `Test`, `Done-when`, `Files`. Do **not** read source unless a step fails.
2. `preview_start` name `game` (`.claude/launch.json` → `node scripts/serve.mjs`, port 5173).
3. `read_console_messages` onlyErrors → any error = FAIL, stop and report.

## Run the card steps
- Plan the step's actions, then send them in one `browser_batch` (click/keys/wait + check).
- Assert cheapest first: `javascript_tool` on `window.__jam` → `find`/`get_page_text` →
  `zoom` a region at scale 0.5 → full screenshot (max 3 per run, scale 0.5). Visual/juice steps
  are the only ones that need pixels.
- Re-test run: only the failed step numbers + steps touching changed files.

## Targeted UX checklist — run only the rows the card's Files touch
| Touches | Check |
|---|---|
| any gameplay | start → play → lose/win → restart twice; restart fully resets (`__jam` state) |
| input | keyboard after clicking canvas; feedback ≤100 ms per input (visible or `__jam` flag) |
| `src/ui/**`, `index.html` | `resize_window` mobile 375×812: text ≥14 px, nothing cut off, tap targets ≥44 px; reset to desktop after |
| `src/sdk/**` / loop | blur tab (`document.dispatchEvent(new Event('visibilitychange'))` or switch tab) → pauses; back → resumes |
| `src/fx/**` | effect fires on its event; no flash >3 Hz; shake readable, not nauseating; 30 s idle with no growing stutter |

## Report (≤8 lines, then append Log)
```
test #N: PASS | FAIL  @<diff-id from check.mjs>
F1 step 3: pressed Space twice → expected dash, got nothing (`__jam.dashCd` stuck at 0.4)
F2 ux mobile: score text 10px at 375 wide
```
Append Log `test: PASS @<diff-id>` or `test: FAIL F1,F2 @<diff-id>`. PASS needs zero console
errors, every step passing, and a clean restart.
