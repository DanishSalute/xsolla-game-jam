# 02 — Idea: real-time GBA-style creature battle (enhanced)

## What is good about the original idea

- Monster battles read instantly: one hero, one enemy, a health bar each. A voter understands it in five seconds.
- Real-time dodge-and-strike is skill-based and short, which fits a 1-3 minute session.
- GBA pixel style is cheap to make with `jam-image` and looks good with nearest-neighbour scaling.

## What is weak in it as written

1. **Too many verbs.** Move + attack + dodge + several skills + potions = five inputs before the player knows what matters. Our rule is 1-2 mechanics.
2. **Potions are a separate system** (inventory, count, cooldown, UI) that add nothing to the moment-to-moment skill.
3. **"React fast" alone is not a mechanic.** It needs a reason to take risks, or players just stand back and spam.
4. **IP risk.** "Pokémon style" must stay a vibe only: no Pokémon names, creatures, sounds or UI copies. Original creatures, original names.

## Enhancement: make the dodge the weapon

Tie the two mechanics together so each one feeds the other. This is the single change that turns it from "many buttons" into one tight loop.

**Concept sentence:** You **dodge at the last moment** to **charge a finishing skill** while **a wild creature throws faster and faster attacks at you**.

### Mechanic 1 — Dodge (with Perfect Dodge)

- `Space` = short dash with invincibility frames.
- Dodge *just* before a hit lands (window about 120-150 ms) = **Perfect Dodge**: time slows to 25% for 0.3 s, the screen flashes, and you gain **1 Focus pip** (max 3).
- An early or late dodge still works, but gives no Focus. So players are rewarded for brave timing, not for panic-spamming.

### Mechanic 2 — Strike and Skill

- `J` = quick basic strike. Low damage. Always available.
- `K` = **Skill**. Costs 3 Focus. A big hit that staggers the enemy and deals most of its damage.
- Result: the only good way to win is to *dodge well*. The skill is the payoff for the dodge.

### Potions: fold them in, don't add a system

Pick one, do not build both:
- **(Recommended)** No potions. A Perfect Dodge heals a tiny amount instead. Healing becomes part of the skill loop.
- Or: one potion per fight on `L`, no inventory. Only add it if playtests show runs end too fast.

### Controls

`WASD` / arrows move, `Space` dodge, `J` strike, `K` skill. Desktop first (`desktopFriendly: true`). Touch controls are a stretch goal, not a launch goal.

## Content plan (small on purpose)

- One arena, one background.
- **Enemy kit = 3 attack types**, each with a clear wind-up (red flash + growing ground marker, 400-700 ms):
  1. **Lunge** — a line marker, then a fast charge.
  2. **Slam** — a circle marker, then an area hit.
  3. **Volley** — 3-5 slow projectiles in a spread.
- **4-5 creatures**, each a different mix of those 3 attacks + speed + colour. Same code, different data in `config.js`.
- Waves: creature 1 to 5, then endless with rising speed. Score = creatures defeated + Perfect Dodges + time.

## Juice list (lane B's dream brief)

| Event | Effect |
|---|---|
| `enemy:telegraph` | Red rim flash, ground marker grows, low rumble |
| `player:perfectDodge` | Slow-mo 0.3 s, chromatic aberration pulse, afterimage trail, "PERFECT" pop-up, rising pitch chime, Focus pip pops in |
| `player:dodge` | Dust puff, squash-stretch, short whoosh |
| `enemy:hit` | 50 ms hit-stop, white flash, knockback, damage number |
| `player:skill` | Zoom punch, big screen shake, full-screen flash, enemy spin-stagger |
| `player:hurt` | Red vignette, shake, brief desaturation |
| `enemy:defeated` | Explosion of pixels, slow-mo, coin-like burst into the score |

## Why this is the strongest option

- 2 mechanics that feed each other (dodge earns skill), which gives depth without more content.
- Every key moment has an obvious, big effect, so the juice is the point and not decoration.
- Gameplay is a single arena with data-driven enemies: lane A can have it playable with boxes in a few hours.
