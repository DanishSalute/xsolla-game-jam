# Xsolla Game Jam — team project (read this first, every session)

> **First session on a fresh clone, or the SessionStart note says ONBOARDING REQUIRED:**
> run `/jam-onboard` before anything else. It walks through `CONTRACT.md`, installs the project
> plugins and records the contributor. Do no other work until it reports done.

Three people, three Claude Code agents, one repo, ~1 day. Agents do NOT share memory with
each other: **this repo is the only shared brain.** If a decision isn't written in the repo,
the other agents don't know it.

## Jam facts (from the participant guide)
- Submit by **Sun 29 Nov 2026, 1:00 PM KL time (05:00 UTC)** on GamePix. Feature freeze 10:30 AM KL.
- Jam code `xsolla-game-jam-28-nov` — must be set when the game is *created* on GamePix.
- Engine: anything that runs in a browser on GamePix (organizer confirmed 28 Nov). **We use Phaser 4.2.1 (plain ES modules,
  no build step, vendored, keyboard + audio off in Phaser)** — change only via DECISIONS.md.
- Build = folder with `index.html` at the zip root. Never zip with Compress-Archive (backslashes).
- Integrate the GamePix SDK so the game pauses/resumes and handles focus.
- Icon: square PNG ≥256px, <1 MB. Cover: 1360×850 PNG, <1.5 MB.
- **Never** put API keys, tokens or upload URLs in code, commits, chat or screenshots.
  Images are generated from the terminal only (`node scripts/gen-image.mjs`), never from game code.

## Design pillars (the user's brief)
- A simple **sprite game with only 1–2 core mechanics.**
- What makes it special is **juice and visual effects**: particles, screen shake, hit-stop,
  hit-flash, squash & stretch, trails, tweens, shader post-effects.
- Say no to new mechanics. Say yes to making the existing ones feel amazing.
- `main` is always playable. A small finished game beats a big broken one.

## Shared files — keep them current
| File | What | Who writes |
|---|---|---|
| `JAM.md` | Concept sentence, core loop, art style, timeline, cut list | Lead (via `/jam-plan`) |
| `TASKS.md` | Milestones + per-lane priority order (top = next), who owns what, status | Lead orders it; everyone claims before they start |
| `DECISIONS.md` | Append-only log of decisions and contract changes | Everyone |
| `src/core/events.js` | Event-bus contract between lanes | Change = PR + DECISIONS.md entry |

## Lanes and file ownership (avoids merge conflicts)
| Lane | Owns | Never edits |
|---|---|---|
| A — Gameplay | `src/game/**`, `src/main.js` | `src/fx/**`, `src/ui/**` |
| B — Juice / VFX | `src/fx/**`, shaders, `assets/fx/**` | `src/game/**` |
| C — Art, audio, UI, SDK, ship | `src/ui/**`, `src/sdk/**`, `assets/**`, `index.html` | `src/game/**`, `src/fx/**` |

Gameplay talks to FX/UI **only through events** (`bus.emit('enemy:hit', {x, y, dmg})`).
FX and UI subscribe. So lane B can add every effect in the world without touching gameplay code.
Need something in someone else's lane? Add a line to TASKS.md for them, don't edit their files.

## Project layout
```
index.html            entry; import map points to vendor/phaser.esm.min.js
src/main.js           boot, renderer, game loop
src/core/events.js    event bus + the list of event names (the contract)
src/core/config.js    shared constants (world size, layers, palette)
src/*/tuning.js       per-lane tunables: game/tuning.js (A), fx/tuning.js (B), ui/tuning.js (C)
docs/architecture/    module APIs, events, types, gameplay spec, build order — read before coding
src/game/  src/fx/  src/ui/  src/sdk/gamepix.js
assets/sprites  assets/audio  assets/fx  assets/store (icon, cover)
scripts/              terminal-only tools (image gen, zip)
```
Run locally: `node scripts/serve.mjs` → http://127.0.0.1:5173 (preview config `game` in `.claude/launch.json`).

## Workflow (project skills in `.claude/skills/`)
`/jam-sync` → `/jam-plan` → `/jam-build` → `/jam-test` → `/jam-review` → `/jam-ship` → (at the end) `/jam-publish`
`/jam-flow <task#>` runs plan→ship with gates and resumes from the card's Log.
- Start every session with `/jam-sync` (pull, read JAM/TASKS/DECISIONS).
- Every task has a **scope card** `tasks/<N>-<slug>.md` (template `tasks/_card-template.md`):
  files, done-when, ≤5 test steps, and a Log each stage appends one line to. Later stages read
  the card + diff, not the codebase.
- Gates: `node scripts/check.mjs` (lane, syntax, secrets, CDN, events) prints a `diff-id`;
  ship needs `test: PASS` and `review: 0🔴` on the same diff-id.
- One task = one short branch `<name>/<task>` = one PR. Open a PR every 30–90 min.
  **Agents never merge:** the lead reviews and merges every PR; no direct or force push to `main`.
  Long-lived branches are how three agents drift apart.
- Use the installed `gamedev` plugin skills: `game-jam`, `game-feel`, `create-game-assets`,
  `shader-programming`, `phaser-core`, `game-ui-ux`, `audio-design`.

## Token budget (shared jam key — every token counts)
- **Caveman ultracave is on automatically** in every session and subagent (`.caveman.json` +
  `CAVEMAN_DEFAULT_MODE` in `.claude/settings.json`). Nobody types anything to start it. Say
  `stop caveman` for a long explanation. Code, commits, PRs and repo docs stay normal English.
- Read the scope card and its listed files, nothing else. Grep before Read; offset/limit on big files.
- Noisy commands → `| tail -20`. `git log --oneline -10` max. Prefer `node scripts/check.mjs` over ad-hoc checks.
- Browser testing: console/DOM/`window.__jam` checks first, screenshots last (scale 0.5, ≤3 per run).
- No subagents for 1–3 file work. Don't use `cavecrew-*` agents: they request haiku, which the jam key doesn't serve.

## Code conventions
- Plain JavaScript ES modules, no framework, no bundler. Vendor libraries into `vendor/` (no CDN at runtime).
- Tunable numbers go in your lane's `tuning.js`, not inline. Follow `docs/architecture/` for APIs.
- `src/game/**` never imports Phaser or touches the DOM; fx/ui only read game state and react to events.
- Frame-rate independent: everything uses `dt` seconds.
- Effects must be cheap: pool particles, no per-frame allocations in hot loops.
- Keep files small (<300 lines) and named by what they do.
