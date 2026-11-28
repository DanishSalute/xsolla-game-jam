# Xsolla Game Jam — team project (read this first, every session)

Three people, three Claude Code agents, one repo, ~1 day. Agents do NOT share memory with
each other: **this repo is the only shared brain.** If a decision isn't written in the repo,
the other agents don't know it.

## Jam facts (from the participant guide)
- Submit by **Sun 29 Nov 2026, 1:00 PM KL time (05:00 UTC)** on GamePix. Feature freeze 10:30 AM KL.
- Jam code `xsolla-game-jam-28-nov` — must be set when the game is *created* on GamePix.
- Engine: three.js, Godot or Unity, must run in a browser. **We use three.js (plain ES modules,
  no build step, orthographic camera + sprite quads)** — change only via DECISIONS.md.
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
| `TASKS.md` | Task board: who owns what, status | Everyone — claim before you start |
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
index.html            entry; import map points to vendor/three.module.min.js
src/main.js           boot, renderer, game loop
src/core/events.js    event bus + the list of event names (the contract)
src/core/config.js    tunables (speeds, timings, colours) — easy to tweak
src/game/  src/fx/  src/ui/  src/sdk/gamepix.js
assets/sprites  assets/audio  assets/fx  assets/store (icon, cover)
scripts/              terminal-only tools (image gen, zip)
```
Run locally: `npx serve .` (or `python -m http.server 8080`) and open the printed URL.

## Workflow (project skills in `.claude/skills/`)
`/jam-sync` → `/jam-plan` → `/jam-build` → `/jam-qc` → `/jam-ship` → (at the end) `/jam-publish`
- Start every session with `/jam-sync` (pull, read JAM/TASKS/DECISIONS).
- One task = one short branch `<name>/<task>` = one PR. Merge to `main` every 30–90 min.
  Long-lived branches are how three agents drift apart.
- Use the installed `gamedev` plugin skills: `game-jam`, `game-feel`, `create-game-assets`,
  `shader-programming`, `threejs-scene-setup`, `threejs-materials-lighting`, `game-ui-ux`, `audio-design`.

## Code conventions
- Plain JavaScript ES modules, no framework, no bundler. Vendor libraries into `vendor/` (no CDN at runtime).
- Tunable numbers go in `src/core/config.js`, not inline.
- Frame-rate independent: everything uses `dt` seconds.
- Effects must be cheap: pool particles, no per-frame allocations in hot loops.
- Keep files small (<300 lines) and named by what they do.
