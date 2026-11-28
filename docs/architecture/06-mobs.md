# 06 — Mobs: the three gladiator fights

Format: **one mob per round**, gladiator arena. Every mob is a small boss, not RPG fodder: two
attacks, a phase change, a clear punish window, and one dodge lesson each.

Round order: Slime → Zombie → Witch → (loop with `level + 1` scaling, see 03).

## Rules every mob follows (fairness contract)

1. **Every hit is telegraphed.** The warning shape is the exact hitbox. Minimum tell 0.35 s.
2. **No contact damage.** Touching a mob is safe; only attacks hurt.
3. **Every attack ends in a recover of at least 0.35 s.** That is the punish window: the player's
   reward for dodging is free hits.
4. **One attack at a time.** A combo is one attack that repeats, with its own tells.
5. **Phase change = a roar.** 1.0 s, mob invulnerable, player gently pushed back, mob projectiles
   cleared, crowd roars. Then new moves unlock and the rhythm speeds up.
6. **Skills before basics.** The AI uses a skill when it is off cooldown and the player is in its
   range; otherwise a basic attack in range; otherwise it moves (approach or kite) and tries again.

"Cycle" = seconds from one attack start to the next (the user's "1 attack per N seconds").
The AI waits until the cycle has passed **and** the recover has finished.

Player reference: HP 100, strike 6 dmg every 0.26 s, Skill 40 dmg (needs 3 Perfect Dodges).
Target fight length: Slime ~30 s, Zombie ~45 s, Witch ~60 s.

---

## Round 1 — Slime ("the warm-up")

Lesson: **timing.** Hops are rhythmic; learn the Perfect Dodge here.

| Stat | Value |
|---|---|
| HP | 120 |
| Radius | 16 |
| Movement | small hops toward the player (visual bounce), speed 40, keeps 60 px away |
| Cycle | 2.0 s (phase 2: 1.6 s) |

| Attack | Role | Range | Tell | What happens | Damage | Recover |
|---|---|---|---|---|---|---|
| **Hop Slam** | basic | 0–200 | 0.6 s, circle r 40 on the player, tracks then locks | slime jumps (z arc, peak 40 px) and lands in the circle | 10 | 0.5 s (squashed on landing: punish) |
| **Bubble Volley** | skill, cooldown 6 s | 60–400 | 0.7 s, 5 rays | 5 slow bubbles (speed 90, r 6, spread 0.25 rad), bob up and down | 6 each | 0.4 s |
| **Triple Hop** | phase 2 basic | 0–220 | 0.6 s, then 0.36 s for hops 2–3 | Hop Slam ×3 in a row, each re-aimed | 10 each | 0.6 s |

Phase 2 at 50% HP: roar, unlock Triple Hop (replaces Hop Slam), cycle 1.6 s.

## Round 2 — Zombie ("the brawler")

Lesson: **spacing.** Close = swipe, far = charge. There is no safe distance; stay mid-range or punish.

| Stat | Value |
|---|---|
| HP | 200 (+80 on revive) |
| Radius | 15 |
| Movement | walks straight at the player, speed 30 (phase 2: 45) |
| Cycle | 3.0 s (phase 2: 2.2 s) |

| Attack | Role | Range | Tell | What happens | Damage | Recover |
|---|---|---|---|---|---|---|
| **Swipe** | basic | 0–45 | 0.55 s, circle r 22 placed 20 px in front, locks at 65% | one claw swing | 15 | 0.5 s |
| **Charge** | skill, cooldown 5 s | 120–400 | 0.7 s, lane to the player + 85 px | runs the lane at 260 px/s | 20 | 0.4 s; **if it ends in a wall: stagger 1.2 s** (big punish, crowd laughs) |
| **Frenzy Swipe** | phase 2 basic | 0–50 | 0.5 s, then 0.35 s | Swipe ×2 | 15 each | 0.6 s |

Signature, **"Rise Again"** (replaces the 50% phase): the first time HP hits 0, the zombie falls
(1.5 s, crowd gasps), then rises with 80 HP (40% of max), roars and enters phase 2:
faster walk, Frenzy Swipe, cycle 2.2 s. The second time it hits 0 it stays down.

## Round 3 — Witch ("the finale")

Lesson: **chasing and zones.** She keeps away, fills the floor with danger, and punishes standing still.

| Stat | Value |
|---|---|
| HP | 260 |
| Radius | 13 |
| Movement | floats (z bob 6 px), speed 50, **kites**: keeps 140 px away |
| Cycle | 5.0 s (phase 2: 3.5 s) |

| Attack | Role | Range | Tell | What happens | Damage | Recover |
|---|---|---|---|---|---|---|
| **Magic Ball** | basic | 0–400 | 0.5 s, glowing hand + 1 ray | one slow ball (speed 110, r 6) that steers toward the player at 1.2 rad/s for its first 1.5 s, lives 4 s | 12 | 0.4 s |
| **Potion Lob** | skill, cooldown 7 s | 40–300 | 0.8 s, circle r 36 on the player, potion arcs in during the tell | impact, then a **puddle** (r 36) stays 2.5 s | 14 impact, 5 per 0.5 s in the puddle | 0.5 s |
| **Ball Ring** | phase 2 skill, cooldown 8 s | any | 0.7 s, 10 rays | 10 balls in a ring (speed 90), no steering: dodge through a gap | 10 each | 0.6 s |

Movement ability, **Blink** (not an attack, never damages): when the player is within 55 px,
cooldown 4 s. 0.35 s shimmer at both the start and the end spot, then she appears ≥140 px away.
Gives the "chase her down" feel without an unfair escape.

Phase 2 at 50% HP: roar, unlock Ball Ring, puddles become r 48, cycle 3.5 s.

Perfect Dodge on puddles: only the **impact** can be perfect-dodged. Standing in the puddle
afterwards is simple ticking damage.

---

## Data (goes in `src/game/mobs/defs.js`)

```js
export const MOB_DEFS = Object.freeze([
  { id: 'slime', name: 'Slime', title: 'The Warm-Up', sprite: 'mob.slime', color: '#5fd35f',
    hp: 120, radius: 16, speed: 40, keepDistance: 60, hover: 0, cycle: 2.0, lockAt: 0.65,
    move: 'hop',
    phases: [ { at: 0.5, cycleMul: 0.8, speedMul: 1.0, enable: ['tripleHop'], disable: ['hopSlam'] } ],
    attacks: [
      { id: 'hopSlam', kind: 'slam', role: 'basic', weight: 1, range: { min: 0, max: 200 }, tell: 0.6, recover: 0.5,
        damage: 10, knockback: 150, params: { radius: 40, jump: { peak: 40, time: 0.35 } } },
      { id: 'bubbleVolley', kind: 'volley', role: 'skill', cooldown: 6, range: { min: 60, max: 400 }, tell: 0.7, recover: 0.4,
        damage: 6, knockback: 80, params: { count: 5, spread: 0.25, speed: 90, radius: 6, sprite: 'projectile.bubble', bob: 4 } },
      { id: 'tripleHop', kind: 'slam', role: 'basic', phase: 2, weight: 1, range: { min: 0, max: 220 }, tell: 0.6, recover: 0.6,
        repeat: 3, repeatTellScale: 0.6, damage: 10, knockback: 150, params: { radius: 40, jump: { peak: 40, time: 0.3 } } },
    ] },
  { id: 'zombie', name: 'Zombie', title: 'The Brawler', sprite: 'mob.zombie', color: '#8fb36a',
    hp: 200, radius: 15, speed: 30, keepDistance: 0, hover: 0, cycle: 3.0, lockAt: 0.65,
    move: 'walk',
    revive: { hpRatio: 0.4, downTime: 1.5 },
    phases: [ { at: 'revive', cycleMul: 0.73, speedMul: 1.5, enable: ['frenzySwipe'], disable: ['swipe'] } ],
    attacks: [
      { id: 'swipe', kind: 'swipe', role: 'basic', weight: 1, range: { min: 0, max: 45 }, tell: 0.55, recover: 0.5,
        damage: 15, knockback: 180, params: { reach: 20, radius: 22 } },
      { id: 'charge', kind: 'lunge', role: 'skill', cooldown: 5, range: { min: 120, max: 400 }, tell: 0.7, recover: 0.4,
        damage: 20, knockback: 220, params: { speed: 260, overshoot: 85, maxLength: 320, wallStagger: 1.2 } },
      { id: 'frenzySwipe', kind: 'swipe', role: 'basic', phase: 2, weight: 1, range: { min: 0, max: 50 }, tell: 0.5, recover: 0.6,
        repeat: 2, repeatTellScale: 0.7, damage: 15, knockback: 180, params: { reach: 20, radius: 22 } },
    ] },
  { id: 'witch', name: 'Witch', title: 'The Finale', sprite: 'mob.witch', color: '#b38cff',
    hp: 260, radius: 13, speed: 50, keepDistance: 140, hover: 6, cycle: 5.0, lockAt: 0.65,
    move: 'float',
    blink: { triggerDistance: 55, cooldown: 4, shimmer: 0.35, minDistance: 140 },
    phases: [ { at: 0.5, cycleMul: 0.7, speedMul: 1.0, enable: ['ballRing'], set: { 'potionLob.params.puddleRadius': 48 } } ],
    attacks: [
      { id: 'magicBall', kind: 'volley', role: 'basic', weight: 1, range: { min: 0, max: 400 }, tell: 0.5, recover: 0.4,
        damage: 12, knockback: 120, params: { count: 1, spread: 0, speed: 110, radius: 6, sprite: 'projectile.magicBall',
        homing: { turnRate: 1.2, time: 1.5 }, maxAge: 4 } },
      { id: 'potionLob', kind: 'lob', role: 'skill', cooldown: 7, range: { min: 40, max: 300 }, tell: 0.8, recover: 0.5,
        damage: 14, knockback: 120, params: { radius: 36, sprite: 'projectile.potion', arcPeak: 60,
        puddleRadius: 36, puddleTime: 2.5, puddleTick: 0.5, puddleDamage: 5 } },
      { id: 'ballRing', kind: 'volley', role: 'skill', phase: 2, cooldown: 8, range: { min: 0, max: 999 }, tell: 0.7, recover: 0.6,
        damage: 10, knockback: 100, params: { count: 10, ring: true, speed: 90, radius: 6, sprite: 'projectile.magicBall' } },
    ] },
]);
```

## Attack patterns needed (`src/game/mobs/attacks/`)

| Pattern (`kind`) | Used by | New or existing | Notes |
|---|---|---|---|
| `slam` | Hop Slam, Triple Hop | existing, + `jump` param | with `jump`, the mob itself flies to the target (z arc) and is the impact |
| `lunge` | Charge | existing, + `wallStagger` param | ending in a wall staggers the mob |
| `volley` | Bubble Volley, Magic Ball, Ball Ring | existing, + `homing`, `ring`, `bob`, `sprite`, `maxAge` params | one pattern covers spread, single and ring |
| `swipe` | Swipe, Frenzy Swipe | **new** (small) | circle `reach` px in front, direction locks at `lockAt` |
| `lob` | Potion Lob | **new** | slam-like impact + spawns a hazard zone |
| *(repeat wrapper)* | Triple Hop, Frenzy Swipe | **new**, in `mob-ai.js` | `repeat` + `repeatTellScale` re-runs any pattern with shorter tells |

Abilities (not attacks, never damage): `mobs/abilities/blink.js` (witch), roar and rise-again
are states in `mob-ai.js`.

So the whole roster is **5 patterns + 1 ability**, all data-driven. A 4th mob later is mostly data.

## Art per mob (lane C)

Animations each mob sheet needs (manifest names):
- all: `idle, move, telegraph, attack, recover, stagger, roar, dead`
- slime extra: `land` (squash)
- zombie extra: `rise`
- witch extra: `blink`, `cast`

Projectiles: `projectile.bubble`, `projectile.magicBall`, `projectile.potion`. Hazard: `hazard.puddle`.
Arena: `arena.floor`, `arena.wall`, `arena.gate`, `arena.crowd` (2-frame bounce).

## Arena (gladiator dressing, pure juice — no mechanics)

- One screen, walled pit, Terraria palette (dirt, grass edge, stone bricks, night sky with parallax).
- **Gate** in the top wall: opens on `round:intro` (dust, rumble), the mob walks in, gate slams.
- **Crowd** strip above the wall: bounces and cheers on `player:perfectDodge`, `mob:hit` (big),
  `mob:dead`; gasps on `player:hurt` and `mob:fakeDeath`; laughs on `mob:stagger` with reason `wall`.
- **Round banner:** "ROUND 2 — ZOMBIE, THE BRAWLER" on `round:intro`.
