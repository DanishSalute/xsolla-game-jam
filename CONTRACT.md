# Claude Contract — read before your AI writes a single line

Anyone who contributes to this repo with an AI agent (Claude Code or similar) agrees to this
contract. Your agent must run **`/jam-onboard`** on its first session in a fresh clone; it
won't start other work until onboarding is done. If this file changes, everyone onboards again
(the check compares a hash of this file).

## 1. Setup (one time per machine)
- [ ] Install every plugin the project uses. `/jam-onboard` installs any that are missing:
      | Plugin | Marketplace (GitHub) | Why |
      |---|---|---|
      | `gamedev@awesome-gamedev-agent-skills` | `gamedev-skills/awesome-gamedev-agent-skills` | Engine, juice, UI and jam skills |
      | `caveman@caveman` | `JuliusBrussee/caveman` | Token-efficient replies |
- [ ] **Caveman is always on in ultracave mode.** You don't type anything: `.caveman.json` and
      the `CAVEMAN_DEFAULT_MODE` env in `.claude/settings.json` set it for every session and
      subagent. Say `stop caveman` for one long explanation if you need it; it comes back next session.
- [ ] Restart Claude Code after installing so the plugins load.

## 2. Read (your agent reads these, you skim them)
1. `CLAUDE.md` — jam facts, pillars, lanes, token budget, code conventions.
2. The workflow: `/jam-sync` → `/jam-plan` → `/jam-build` → `/jam-test` → `/jam-review` → `/jam-ship`
   (`/jam-flow <task>` runs the whole chain). Skills live in `.claude/skills/`.
3. `JAM.md` (scope), `TASKS.md` (who does what), the last lines of `DECISIONS.md`.

## 3. Rules you and your agent follow
1. **Sync first.** Every session starts with `/jam-sync`. The repo is the only shared memory.
2. **Stay in your lane.** Edit only your lane's files (CLAUDE.md table). Cross-lane needs go
   through events or a TASKS.md request.
3. **Card first.** No code without a scope card in `tasks/`. Touch only its `Files`.
4. **Gates are not optional.** `node scripts/check.mjs` PASS, `test: PASS` and `review: 0🔴` on the
   same `diff-id` before anything reaches `main`.
5. **Token budget.** Ultracave chat, read the card and the diff (not the tree), text checks before
   screenshots, no subagents for small tasks, no `cavecrew-*` agents (no haiku on the jam key).
6. **Secrets never leave the terminal.** No keys, tokens or upload URLs in code, commits, chat or
   screenshots. Images come only from `node scripts/gen-image.mjs`.
7. **Humans decide outward actions.** The agent asks before every push, upload or GamePix submit.
8. **Agents never merge to `main`.** Every change reaches `main` only through a pull request that
   the lead (DanishSalute) reviews and merges. The agent pushes its branch, opens the PR, posts the
   link and stops. No `gh pr merge`, no direct `git push` to `main`, no force push
   (`--force`, `-f`, `--force-with-lease`) to `main` or to anyone else's branch. A ruleset on
   GitHub and deny rules in `.claude/settings.json` back this up.
9. **No new mechanics** after the concept is locked; juice is welcome. Feature freeze Sun 29 Nov
   10:30 KL — after that, crash and soft-lock fixes only.
10. **Write decisions down** in `DECISIONS.md`. A decision only in your chat doesn't exist for the team.

## 4. Pitch your own game idea (before the concept is locked)
The concept is **not locked yet**. Proposals so far are in `docs/game-ideas/` (start with its
`README.md`). Every teammate adds their own idea too, so we pick from everyone's, not just one person's.
- [ ] Skim `docs/game-ideas/README.md` so you know what is already proposed.
- [ ] Write your idea: copy `docs/game-ideas/pitches/_pitch-template.md` to
      `docs/game-ideas/pitches/<your-name>.md` and fill it in. `/jam-onboard` asks you for it and
      writes the file for you. Your own idea, or an improvement of one already proposed, both count.
- [ ] Keep it jam-sized: 1–2 mechanics, readable in 10 seconds, playable in 1–3 minutes,
      buildable in Phaser in a day.
- [ ] Commit it on your own branch and open a PR (the agent asks before pushing).
The team picks one concept together; the lead writes it into `JAM.md` with `/jam-plan` and logs it
in `DECISIONS.md`. After that, rule 9 applies: no new mechanics.

## 5. Acknowledge
`/jam-onboard` asks for your name and lane, then records them in `.claude/onboarded.local.json`
(git-ignored, only on your machine) together with this contract's hash.
