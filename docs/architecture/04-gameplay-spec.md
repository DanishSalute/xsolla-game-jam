# 04 — Gameplay spec (rules and numbers)

Lane A builds this. Lanes B and C read it to know which states and moments exist.
Every number below lives in `src/game/tuning.js` (A) or `src/fx/tuning.js` (B); the doc gives the
starting value. Distances are in the 480×270 world.

## 1. Player

**Stats:** HP 100 · radius 7 · move speed 115 px/s.

### States (`player.state`)

| State | Enter when | Can do | Leaves to |
|---|---|---|---|
| `idle` | no move input | move, dodge, strike, skill | `move`, `dodge`, `strike`, `skill`, `hurt` |
| `move` | move input | dodge, strike, skill | `idle`, `dodge`, `strike`, `skill`, `hurt` |
| `dodge` | `consume('dodge')` and cooldown ready | nothing (committed) | `idle`/`move` after 0.16 s |
| `strike` | `consume('strike')` and cooldown ready | **dodge cancels it** | `idle`/`move` after 0.12 s |
| `skill` | `consume('skill')` and Focus full | nothing | `idle` after 0.25 s |
| `hurt` | took damage | nothing | `idle` after 0.25 s |
| `dead` | HP 0 | nothing | — (flow → gameover) |

The player moves at full speed during `strike` (no root), at zero during `skill` and `hurt`.

### Dodge
- Duration 0.16 s at 310 px/s (≈50 px). Direction = move input, or facing if no input.
- Invulnerable for 0.20 s from the start. Cooldown 0.35 s from the start (buffered input, §core/input).
- On start, record `dodge.startedAt = simTime`, `dodge.fromX/fromY = position`, `dodge.perfectAwarded = false`.
- Emits `player:dodge`, then `player:dodgeEnd`.

### Focus
- Max 3. +1 per Perfect Dodge (§3). Spending 3 casts the Skill. Kept between mobs, reset on new run.
- Emits `player:focus` on every change.

### Strike (basic attack)
- Cooldown 0.26 s, active 0.06 s, damage 6, knockback on mob 40 px/s.
- Aim: toward the mob if it is within 70 px (soft lock), else facing. Hit zone: circle of
  radius 12 centred 18 px in front of the player (simple and readable; no arc maths).

### Skill (the payoff)
- Needs Focus 3. Otherwise emit `player:skillDenied` and do nothing.
- Circle of radius 85 around the player. Damage 40, `big: true`, mob staggered 1.3 s.
- Removes mob projectiles inside the radius (`projectile:end` reason `cleared`).
- Player is invulnerable for the 0.25 s lock.

### Getting hurt
- Damage from the attack def. Knockback away from `fromX/fromY`. Invulnerable 0.6 s. State `hurt` 0.25 s.
- HP 0 → `player:dead`, flow goes to `gameover` after 1.2 s.

### Healing
- Perfect Dodge heals 4. Beating a mob heals 20 (in `between`). Never above max.

## 2. Mob AI (`mob-ai.js`)

One mob per round, gladiator style. Each mob is a small boss: the full design and numbers per mob
are in **`06-mobs.md`**; this section is the shared machinery all three run on.

| AI state (`aiState`) | What happens | Next |
|---|---|---|
| `intro` | gate opens, mob walks in (1.0 s); invulnerable | `move` |
| `move` | moves by `def.move` style: `hop` / `walk` / `float`; keeps `keepDistance` (closer: back off at half speed; 0 = walk into the player); waits for the cycle to pass | `telegraph` when an attack can start |
| `telegraph` | attack chosen (rule below), emits `mob:telegraph`, aim **tracks** the player | `locked` at `lockAt x tell` |
| `locked` | aim frozen, emits `mob:telegraphLock`, outline red | `active` when the tell ends |
| `active` | pattern `execute` + `updateActive`, emits `mob:attack` | next repeat's `telegraph` (combo), else `recover` |
| `recover` | stands still for the attack's `recover` (at least 0.35 s): the punish window | `move` |
| `stagger` | from the Skill or a lunge into a wall; can't act; takes damage; cancels attack + telegraph | `move` |
| `roar` | phase change: 1.0 s, invulnerable, player pushed back (no damage), mob projectiles cleared, emits `mob:phase` | `move` |
| `down` | zombie only, first time HP hits 0: lies down `revive.downTime` s, invulnerable, emits `mob:down` | `roar` (after `mob:rise`) |
| `blink` | witch only: shimmer `blink.shimmer` s, then teleports; emits `mob:blinkStart` / `mob:blinkEnd` | `move` |
| `dead` | HP 0 (for real); emits `mob:dead`; removed after 0.8 s | none |

**Choosing an attack** (`MobAI.chooseAttack`), when the cycle has passed and the mob is in `move`:
1. Candidates = attacks enabled in the current phase.
2. A **skill** that is off cooldown and whose `range` contains the player distance: use it.
3. Else a **basic** whose `range` fits, by `weight` (seeded rng).
4. Else nothing: keep moving (approach or kite) and try again next step.

**Combos:** an attack with `repeat: N` runs the pattern N times. Repeats 2..N use
`tell x repeatTellScale` and re-aim at the player. The recover comes once, after the last repeat.

**Phase change:** when HP ratio drops to or below `phases[i].at` (or on `revive` for the zombie),
the current attack is cancelled, the mob enters `roar`, then `enable`/`disable`/`set` and the
`cycleMul`/`speedMul` from the phase entry apply.

No contact damage: only attacks hurt. Every hit is telegraphed, so every hit feels fair.
The mob never attacks during `intro`, `roar`, `down` or `blink`, and never while the player is `dead`.

### Attack patterns (shared code, numbers come from each AttackDef)

| Pattern | Telegraph (shape = hitbox) | Active |
|---|---|---|
| `slam` | circle `radius` on the player (tracks until locked) | one step, hits everything inside; with `jump`, the mob arcs (z) to the circle first and lands as the hit, emits `mob:land` |
| `lunge` | capsule from the mob along the aim, length `min(maxLength, distance + overshoot)`, width = mob radius | mob runs the lane at `speed`; hitbox = mob circle; ends at the end or a wall; wall + `wallStagger` = stagger |
| `volley` | rays toward the player (`count`, `spread`), or a full circle with `ring` | spawns `count` projectiles; `homing` steers for `time` s at `turnRate` rad/s |
| `swipe` | circle `radius` placed `reach` px in front of the mob, direction locks at `lockAt` | one step, hits inside |
| `lob` | circle `radius` on the player; the potion sprite arcs in during the tell (z, `arcPeak`) | impact like `slam`, then spawns a hazard (puddle) |

### Hazards (puddles)

`world.hazards`: circle, `duration`, deals `puddleDamage` every `puddleTick` s to the player while
inside (normal invulnerability applies). Not perfect-dodgeable: only the lob **impact** is.
Removed at the end of `duration` (`hazard:end`).

## 3. Perfect Dodge — the exact rule (in `combat/resolver.js`)

For each active mob attack instance and each live mob projectile that has not yet
resolved against the player, every step:

```
covers      = hits(shape, player.x, player.y, player.radius)
recent      = simTime - dodge.startedAt <= PERFECT_WINDOW            // 0.15 s
coversFrom  = recent && hits(shape, dodge.fromX, dodge.fromY, player.radius)

if (!covers && !coversFrom)            → nothing, check again next step
else if (recent && !dodge.perfectAwarded) → PERFECT: focus +1, heal 4, emit player:perfectDodge,
                                           dodge.perfectAwarded = true, mark this attack resolved
else if (player.isInvulnerable)        → avoided (not marked; it can still hit after i-frames end)
else                                   → HIT: damage, knockback, emit player:hurt, mark resolved
```

What this means in play:
- Dodging **out of** a slam that lands within 0.15 s of the dodge start counts (`coversFrom`).
- Dodging **through** a lunge or a projectile right as it reaches you counts (`covers`).
- Dodging early (more than 0.15 s before the hit) is still safe thanks to i-frames, but gives nothing.
- **One dodge gives at most one Focus**, even if it slips past all 5 volley shots. No spam exploit.
- Time is simulation time on fixed 1/60 s steps, so the window is 9 steps on every machine.

## 4. Mob damage

- Strike and Skill create `AttackInstance`s with `team: 'player'`. The resolver applies them to the
  mob once per instance (`hitIds`).
- The mob is invulnerable during `intro`, `roar`, `down`, `blink` and `dead`.
- Emits `mob:hit` (with `big` for the Skill), `mob:stagger`, then `mob:down` (zombie, first time) or `mob:dead`.
- Phase checks run right after damage is applied, so a big hit can trigger the roar immediately.

## 5. Flow and rounds

| Step | Duration | Notes |
|---|---|---|
| `title` | until `ui:start` | how-to-play visible |
| `intro` | 1.0 s | gate opens, mob walks in, round banner, `round:intro` |
| `fighting` | until someone faints | |
| `between` | 1.8 s | `round:clear`, player heals 20, can move, projectiles and hazards cleared, crowd cheers |
| `gameover` | until `ui:restart` | "FALLEN" screen after 1.2 s death slow-mo |
| `victory` | until `ui:restart` | "CHAMPION" screen after round 3's `mob:dead` slow-mo (time, Perfect Dodges, best) |

Run order: Slime, Zombie, Witch (`MOB_DEFS` order). Beating the Witch = **victory**. Endless mode
(repeat with `level + 1` scaling, 03 §MobDef) is stretch #1 in `JAM.md`.
Score: rounds cleared first, then fastest winning time, then perfects. Best saved by `ui/save.js`.

## 6. Tuning (starting values, `src/game/tuning.js`)

```js
export const TUNING = Object.freeze({
  player:  { hp: 100, radius: 7, speed: 115, hurtTime: 0.25, hurtInvuln: 0.6, knockbackDrag: 0.002 },
  dodge:   { duration: 0.16, speed: 310, invuln: 0.20, cooldown: 0.35 },
  perfect: { window: 0.15, heal: 4, focusMax: 3 },
  strike:  { cooldown: 0.26, active: 0.06, damage: 6, knockback: 40, reach: 18, radius: 12, softLock: 70 },
  skill:   { cost: 3, radius: 85, damage: 40, stagger: 1.3, lock: 0.25 },
  mob:     { introTime: 1.0, deadTime: 0.8, backOffFactor: 0.5, roarTime: 1.0, roarPush: 160, minRecover: 0.35, minTell: 0.35 },
  flow:    { betweenTime: 1.8, betweenHeal: 20, deathDelay: 1.2 },
  scaling: { hp: 1.3, tell: 0.9, tellMin: 0.35, cycle: 0.9, cycleMin: 1.2, speed: 1.1 },
  input:   { buffer: 0.12 },
});
```

## 7. Juice table (lane B, `src/fx/juice.js` + `src/fx/tuning.js`)

| Event | Effect (starting values) |
|---|---|
| `mob:telegraph` | mob plays `telegraph`, squash 1.15×0.85 for the tell; telegraph shape fades in |
| `mob:telegraphLock` | outline/telegraph turns from orange to red, blinks at 20 Hz |
| `mob:attack` (lunge) | streak particles behind the mob, shake trauma 0.15 |
| `mob:attack` (slam) | ring burst at the target, dirt particles ×24, trauma 0.35 |
| `player:dodge` | dust ×6, squash 1.6×0.55 along direction, afterimage trail on |
| `player:perfectDodge` | `clock.slowmo(0.2, 0.4)`, chroma 0.5 for 0.4 s, blue vignette, cyan ring, sparks ×20, float text "PERFECT!" |
| `player:focus` (full) | gold aura pulse around the player, float text "SKILL READY" |
| `player:strike` | slash arc sprite 0.12 s |
| `mob:hit` (strike) | `clock.hitstop(0.05)`, mob white flash 0.1 s, sparks ×8, number, trauma 0.1 |
| `mob:hit` (skill) | `clock.hitstop(0.16)`, zoom punch 0.12, full flash pale gold, sparks ×30, big number, trauma 0.6 |
| `mob:stagger` | dizzy stars orbit for the stagger time |
| `player:hurt` | `clock.hitstop(0.08)`, red vignette 0.5, trauma 0.45, red sparks ×14, number |
| `mob:dead` | `clock.slowmo(0.3, 0.7)`, burst ×50 in mob colour, ring, white flash |
| `player:dead` | `clock.slowmo(0.2, 1.0)`, desaturate to 0.8, player blink |
| `projectile:end` | small puff ×4 (bubble: pop ring; potion: glass shards ×10) |
| `round:intro` | gate opens (anim + dust ×20 + trauma 0.2), banner slide-in, crowd `cheer` 1 s |
| `mob:land` | mob squash 1.4×0.6, dust ring, trauma 0.25 |
| `mob:phase` | shockwave ring from the mob, screen pulse red-orange 0.3 s, mob glows (tint) for the rest of the fight, trauma 0.5, crowd `cheer` |
| `mob:down` | slow-mo (0.4, 0.6), mob falls flat, crowd stops bouncing (silence) |
| `mob:rise` | green glow rising from the ground, mob shakes, trauma 0.3 |
| `mob:blinkStart` / `mob:blinkEnd` | purple shimmer column at both spots / sparkle burst ×16 |
| `hazard:spawn` | splash ×12, puddle sprite fades in, bubbles particles while alive |
| `mob:stagger` (wall) | wall dust burst, trauma 0.4, crowd `cheer` |
| `player:perfectDodge` / big `mob:hit` | crowd `cheer` 0.8 s (crowd reacts to the same events, no new system) |

## 8. Sound table (lane C, `src/ui/audio.js`)

| Event | Sound |
|---|---|
| `player:dodge` | `sfx.dodge` |
| `player:perfectDodge` | `sfx.perfect`, pitch `1 + 0.12 × focus` (rising chime as Focus fills) |
| `player:strike` / `mob:hit` | `sfx.strike` / `sfx.hitMob` (skill: pitch 0.7, volume 1.2) |
| `player:skill` | `sfx.skill` |
| `player:hurt` | `sfx.hurt` |
| `mob:telegraph` | `sfx.telegraph` |
| `mob:attack` slam / volley / swipe / lob | `sfx.slam` / `sfx.volley` / `sfx.swipe` / `sfx.potion` |
| `hazard:spawn` / `hazard:end` | `sfx.puddle` loop on / off |
| `mob:phase` | `sfx.roar` + `sfx.crowdCheer` |
| `mob:down` / `mob:rise` | `sfx.crowdGasp` / `sfx.rise` |
| `mob:blinkStart` | `sfx.blink` |
| `mob:stagger` (wall) | `sfx.crowdLaugh` |
| `round:intro` | `sfx.gate` + `sfx.crowdCheer` |
| `player:perfectDodge` | also `sfx.crowdCheer` at volume 0.5 |
| `mob:dead` | `sfx.faint` |
| `game:state` → `fighting` / `title` | `music.fight` + `music.crowdLoop` / `music.title` |
| UI buttons | `sfx.ui` |

Placeholder sounds can be WebAudio beeps (see the prototype) until real files exist.
