# JAM.md — the plan (single source of truth for scope)

## Rules (from the participant guide)
- Deadline: **Sun 29 Nov 2026, 1:00 PM KL (05:00 UTC)**. Aim to submit by **12:00 PM KL**.
- Platform: GamePix, jam code `xsolla-game-jam-28-nov`. Web build, index.html at zip root.
- Engine: any framework that runs in the browser on GamePix (organizer confirmed) → **Phaser 4.2.1**.
- AI tools: allowed (it's an AI jam). Tag the game `vibe-coded`.
- Theme: **medieval gladiator arena** (chosen by the team).

## Concept (one sentence) — LOCKED 28 Nov
> You **dodge at the last moment** to **charge a crushing finisher** while **three arena beasts —
> a Slime, a Zombie and a Witch — try to end your gladiator career**.

Title: **Die Once** — tagline: *"The zombie rises twice. You die once."* One death sends you back
to round 1. Backup title if taken on GamePix (titles are unique there): _Gladiators Die Once_.
Full design: `docs/architecture/` (start with its README; mobs in `06-mobs.md`).

## Core loop (max 2 mechanics)
1. **Dodge** (Space): a short dash with i-frames. Dodging within 0.15 s of a hit = **Perfect Dodge**:
   slow-mo, +1 Focus, small heal.
2. **Strike + Skill**: J = quick strike, always available. K = Skill, costs 3 Focus, big hit + stagger.
- Each round: one mob enters through the arena gate. Every attack is telegraphed; every attack ends
  in a punish window.
- **Win:** beat all 3 rounds (Slime → Zombie → Witch) → "CHAMPION" screen with time and Perfect Dodges.
- **Lose:** HP 0 → "FALLEN" screen, instant restart from round 1.
- Session length: 2–3 minutes for a full win, instant restart.
- View: 2D sprites, 3/4 top-down (fake 2.5D: y-sort, shadows, `z` height for jumps and arcs).

## Juice list (this is where we win) — full table in `docs/architecture/04-gameplay-spec.md` §7
| Event | Effect | Owner |
|---|---|---|
| `player:perfectDodge` | slow-mo 0.2× for 0.4 s, chroma pulse, cyan ring, "PERFECT!", rising chime, crowd cheer | B (+C sound) |
| `mob:hit` (skill) | hitstop 0.16 s, zoom punch, gold flash, big number, heavy shake | B |
| `mob:hit` (strike) | hitstop 0.05 s, white flash, sparks, number | B |
| `player:hurt` | hitstop 0.08 s, red vignette, shake, crowd gasp | B (+C sound) |
| `mob:telegraph` / `mob:telegraphLock` | danger shape fills; turns red and blinks on lock | B |
| `mob:phase` | roar shockwave, screen pulse, mob glows for the rest of the fight | B |
| `mob:down` / `mob:rise` | zombie falls, crowd goes silent; green glow as it rises | B |
| `round:intro` | gate opens with dust, round banner, crowd roar | B + C |
| `mob:dead` | slow-mo, pixel burst in mob colour, white flash, crowd cheer | B |
| `player:dodge` | dust, squash & stretch, afterimage trail | B |

## Art style (paste into every image prompt — keeps 3 people's art consistent)
`STYLE:` 16-bit pixel art game sprite, medieval fantasy gladiator arena, 3/4 top-down view, chunky pixels, 1px outline in a darker shade of the body colour (not pure black), 2-3 tone shading with a small white gloss highlight, saturated colours that pop against a dark night-blue background, readable silhouette at 48px, one original detail that tells the creature's story, single subject centred, plain flat magenta #FF00FF background, no text, no shadows on the background

Style rules (28 Nov, from the team's references): describe the look in words like the line above. **Never** write "Terraria" or name existing games/bosses in prompts, and don't copy their characters (no crowned slime, no giant eyeball boss): our mobs must be original.

Palette anchors (for UI and particles too): sand `#d9b87c`, dirt `#7a5232`, moss `#5f8f3e`,
torch `#ff9a3c`, night `#1b2140`, stone `#6b6f80`, blood `#c23b3b`, magic `#9b6bff`.

## Timeline (KL time) — re-planned Sat 16:30 by the lead (Danish)
Ahead of the first plan: all three rounds already play. Milestones with exit checks and the per-lane
priority order live in **TASKS.md**; summary:

| When | Milestone |
|---|---|
| Sat 18:00 | **M1 Live on GamePix (draft)**: test upload, SDK pause/focus checked in the iframe |
| Sat 21:00 | **M2 Feels good**: 3 playtests, tuning pass 1, fairness check, first real sprites |
| Sat 24:00 | **M3 Looks like the game**: all sprites, arena art, phase-2 looks, post FX |
| Sun 08:00 | **M4 Polish**: icon, cover, sounds, music, store texts; endless mode only if M1–M3 done |
| Sun 10:30 | **Feature freeze**: crash / soft-lock fixes only |
| Sun 11:00 | Final upload, played once on GamePix by someone who didn't build it |
| Sun 12:00 | **Submitted** (hard deadline 13:00) |

## Stretch list (in cut order: top = first to build, first to cut)
1. **Endless mode** after the Champion screen (rounds loop with scaling) — data only, ~30 min.
2. **Courtyard hub** (only if the 3 rounds are polished by Sun 08:00): one small screen outside the
   arena with 2–3 NPCs that say one line each when you walk near them (speech bubble, no dialogue
   trees, no quests), and the arena gate you walk into to start. Lanes: A (walk + trigger), B (map
   tiles, NPC idle anims), C (bubbles, art). Cut first if anything is late.
3. Touch controls for mobile.
4. Upgrade pick between rounds (pick 1 of 2).

## Cut log
- 28 Nov 15:15 — free-roam map with NPCs moved to stretch #2: a second scene + NPCs costs 3–5 h
  across all lanes and is not the core loop. Arena rounds come first.
