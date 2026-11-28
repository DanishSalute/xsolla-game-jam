// Lane A tunables. Starting values from docs/architecture/04-gameplay-spec.md §6.
// Per-mob numbers live in src/game/mobs/defs.js (docs/architecture/06-mobs.md).

export const TUNING = Object.freeze({
  player: { hp: 100, radius: 7, speed: 115, hurtTime: 0.25, hurtInvuln: 0.6, knockbackDrag: 0.002 },
  dodge: { duration: 0.16, speed: 310, invuln: 0.2, cooldown: 0.35 },
  stamina: { charges: 2, regen: 4.0 }, // dodge charges; a Perfect Dodge refunds one
  perfect: { window: 0.15, heal: 4, focusMax: 3 },
  strike: { cooldown: 0.26, active: 0.06, damage: 6, knockback: 80, reach: 22, radius: 16, softLock: 75 },
  combo: {
    window: 0.65,
    steps: [
      { step: 1, damage: 6, knockback: 80, cooldown: 0.28, duration: 0.12, reach: 22, radius: 16, big: false, anim: 'strike', lunge: 0 },
      { step: 2, damage: 9, knockback: 110, cooldown: 0.35, duration: 0.14, reach: 24, radius: 18, big: false, anim: 'strike2', lunge: 4 },
      { step: 3, damage: 15, knockback: 180, cooldown: 0.60, duration: 0.24, reach: 30, radius: 20, big: true, anim: 'strike3', lunge: 16 },
    ],
  },
  skill: { cost: 3, radius: 85, damage: 40, stagger: 1.3, lock: 0.25 },
  mob: { introTime: 1.0, deadTime: 0.8, backOffFactor: 0.5, roarTime: 1.0, roarPush: 160, minRecover: 0.35, minTell: 0.35 },
  flow: { betweenTime: 1.8, betweenHeal: 20, deathDelay: 1.2, victoryDelay: 1.5 },
  scaling: { hp: 1.3, tell: 0.9, tellMin: 0.35, cycle: 0.9, cycleMin: 1.2, speed: 1.1 },
  input: { buffer: 0.12 },
  arena: { corner: 44 }, // floor corner radius in px; the arena art must match (TASKS.md request A -> C)
});
