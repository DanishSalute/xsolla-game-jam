---
name: jam-onboard
description: First-run onboarding for anyone contributing with AI — read CONTRACT.md, install every project plugin (gamedev, caveman), confirm caveman ultracave is the automatic default, read the workflow, and record the contributor's name and lane. Use when the SessionStart note says ONBOARDING REQUIRED, on a fresh clone, or when CONTRACT.md changed.
---

# Jam onboard

Do this before any other work. Full sentences are fine here: it is a one-time setup.

1. `node scripts/onboard-check.mjs --status` — shows contract state, missing plugins, caveman mode.
2. Read `CONTRACT.md` in full. Summarise its rules to the user in ≤6 bullets.
3. **Plugins.** If any are missing, list them with their GitHub source and ask the user:
   "Install these now?" On yes: `node scripts/onboard-check.mjs --install`. If the CLI can't
   run here, give the user the two commands per plugin to run themselves:
   `claude plugin marketplace add <owner/repo>` and `claude plugin install <name>@<marketplace>`.
4. **Caveman.** Confirm `.caveman.json` says `ultracave` and `.claude/settings.json` `env` has
   `CAVEMAN_DEFAULT_MODE=ultracave`. Nothing for the user to type: it starts every session.
5. **Workflow.** Read the Workflow + Token budget sections of `CLAUDE.md` and the `description`
   lines of `.claude/skills/*/SKILL.md` (not the bodies — they load when used). Tell the user
   the chain in one line: sync → plan → build → test → review → ship, or `/jam-flow <task>`.
6. Ask the user their name and lane (A gameplay · B juice/VFX · C art/audio/UI/SDK/ship).
   Then `node scripts/onboard-check.mjs --ack <name> <lane>`.
7. **Pitch.** Skip if `JAM.md` already has a filled-in concept sentence (concept locked) or
   `docs/game-ideas/pitches/<name>.md` exists. Otherwise: read `docs/game-ideas/README.md` and tell
   the user in ≤3 lines which ideas are already proposed. Then ask: "What game would you like to
   make? Your own idea, or a change to one of these." Do not push your own idea and do not just
   agree: use the `game-jam` and `game-feel` skills to sharpen theirs down to 1–2 mechanics and
   point out scope risks. Write it to `docs/game-ideas/pitches/<name>.md` from `_pitch-template.md`,
   show it to the user, and ask before committing or pushing it.
8. If plugins were just installed: tell the user to restart Claude Code, then start with `/jam-sync`.
   Otherwise go straight to `/jam-sync`.
