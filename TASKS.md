# TASKS.md — task board (lead: Danish)

Claim a task by putting your name in **Owner** and setting **Status** to `doing`, then commit
and push that change *before* you start coding (so the other agents see it).
Status: `todo` → `doing` → `review` (PR open) → `done` (merged to main).

Lanes: **A** Gameplay (Danish, also lead) · **B** Juice/VFX (Fanturu) · **C** Art/Audio/UI/SDK/Ship

## Target timeline (Sun 29 Nov KL)
| Time | Milestone | Exit check |
|---|---|---|
| **Sun 10:30** | **Feature freeze** | Story, audio, HUD, audience, and leaf/wind VFX locked on main; only polish/fixes after |
| **Sun 11:30** | **Submission package** | Final build zip + GamePix SDK verified |
| **Sun 12:00** | **Ready to Submit** | Store page, icon, cover uploaded before 13:00 deadline |

---

## Lane A — Gameplay + Lead (Danish)
| # | Task | Owner | Priority | Status | Done when |
|---|------|-------|----------|--------|-----------|
| A1 | **Lead coordination:** review PRs within 15 min, keep `main` green, run `sim-test` on `main` at each milestone | Danish | P0 | doing | `main` green at all times, no blockers |
| A5 | **GamePix store copy:** Title, 100–500 char description, controls guide, tags in `docs/store-page.md` | Danish | P1 | todo | file checked into repo for C1/C8 submission |

---

## Lane B — Juice, VFX & Atmosphere (Fanturu / Lane B)
| # | Task | Owner | Priority | Status | Done when |
|---|------|-------|----------|--------|-----------|
| B14 | **Environmental VFX (wind & drifting leaves):** Ambient floating particles with drifting autumn/green leaves and soft wind streaks across the arena floor | Danish | P1 | done | Leaves drift across arena at varied speeds without fps drop; pooled |
| B15 | **Audience / crowd art overhaul:** Redraw spectator sprites in stands to match Cozy Meadow palette and style so the crowd looks like natural village onlookers | Danish | P1 | done | Spectators share palette (`#3b2a1e` outline, warm village clothes), idle bob and cheering feel integrated |
| B16 | **Combat overhead text declutter:** Relocate combo counter (`2 HIT!`, `FINISHER!`) and damage feedback off direct character center to margin/side stack so combat remains unobstructed | Danish | P1 | done | Action overhead is clean; combo text floats at screen side/flank |

---

## Lane C — Art, Audio, UI & Story (Lane C / Danish)
| # | Task | Owner | Priority | Status | Done when |
|---|------|-------|----------|--------|-----------|
| C15 | **Story update & Village arrival scene:** Background scene sprite of pixel Village where Azfar is dropped into the game world; update `src/ui/story-script.js` to script the arrival transition | Danish | P0 | done | New village backdrop art in game; Azfar intro shows the drop into the game world before combat starts |
| C16 | **HUD layout overhaul:** Move Boss HP bar to bottom of screen; add clean control guide UI (Space: Dodge, J: Strike, K: Skill); declutter screen center | Danish | P0 | done | Boss HP anchored at bottom center; controls legible on HUD; screen center clear for combat |
| C17 | **Audio engine overhaul:** Add battle music loop, ambient cheering crowd sound, and randomized SFX (footsteps, dash whoosh, strike variations, impacts) with random pitch/sample modulation | | P0 | todo | Music + crowd ambiance playing; every action has randomized audio variations so sounds never repeat monotonously |
| C1 | **GamePix SDK & packaging:** `src/sdk/gamepix.js` pause/resume/focus handling + `scripts/make-zip.mjs` zip verification | | P1 | todo | Game pauses on unfocus, resumes cleanly; zip structure verified |
| C6 | **Store visual assets:** Square Icon (≥256×256) and Cover banner (1360×850) matching "DIE ONCE" Cozy Meadow art | | P1 | todo | PNG files ready in `assets/store/` under size limits |
| C8 | **Final GamePix submission:** Submit zip + store page via `/jam-publish` before 13:00 KL deadline | | P1 | todo | Live on GamePix jam portal |

---

## Done (Historical)
- PR #1–#45: Core loop, 3 mob bosses (Slime, Zombie, Witch), focus/skill, stamina dodge (4.0s), rounded arena, story bedroom intro & Nenek turning point.
- PR #46: Slime 4-frame animation strip (C12).
- PR #47: Zombie 4-frame animation strip (C12).
- PR #48: Witch 8-frame fluid animation strip + animated bubbly acid puddle sprite (hazard.acid).
- PR #49: 3-strike player combo system with unique animations, connection requirement, and deliberate cooldown lockout.
- PR #50: C16 HUD overhaul (pixel pips, boss HP bar at bottom, controls guide), B14 leaf/wind VFX, B15 village crowd art, B16 combo text stack.
- fb12be6: projectiles give no Perfect Dodge and ignore dodge i-frames.
