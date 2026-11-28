// Mob data (lane A). Copied from docs/architecture/06-mobs.md; numbers are tunable here.
// A mob is data: patterns in ./attacks read everything mob-specific from AttackDef.params.
import { TUNING } from '../tuning.js';

/** @type {readonly import('../../core/types.js').MobDef[]} */
export const MOB_DEFS = Object.freeze([
  { id: 'slime', name: 'Slime', title: 'The Warm-Up', sprite: 'mob.slime', color: '#5fd35f',
    hp: 120, radius: 16, speed: 40, keepDistance: 60, hover: 0, cycle: 2.0, lockAt: 0.65,
    move: 'hop',
    phases: [ { at: 0.5, cycleMul: 0.8, speedMul: 1.0, enable: ['tripleHop'], disable: ['hopSlam'], set: { 'bubbleVolley.damage': 45 } } ],
    attacks: [
      { id: 'hopSlam', kind: 'slam', role: 'basic', weight: 1, range: { min: 0, max: 200 }, tell: 0.6, recover: 0.5,
        damage: 15, knockback: 150, params: { radius: 40, jump: { peak: 40, time: 0.35 } } },
      { id: 'bubbleVolley', kind: 'volley', role: 'skill', cooldown: 6, range: { min: 60, max: 400 }, tell: 0.7, recover: 0.4,
        damage: 30, knockback: 80, params: { count: 5, spread: 0.25, speed: 90, radius: 6, sprite: 'projectile.bubble', bob: 4 } },
      { id: 'tripleHop', kind: 'slam', role: 'basic', phase: 2, weight: 1, range: { min: 0, max: 220 }, tell: 0.6, recover: 0.6,
        repeat: 3, repeatTellScale: 0.6, damage: 10, knockback: 150, params: { radius: 40, jump: { peak: 40, time: 0.3 } } },
    ] },
  { id: 'zombie', name: 'Zombie', title: 'The Brawler', sprite: 'mob.zombie', color: '#8fb36a',
    hp: 200, radius: 15, speed: 30, keepDistance: 0, hover: 0, cycle: 3.0, lockAt: 0.65,
    move: 'walk',
    revive: { hpRatio: 0.4, downTime: 1.5 },
    phases: [ { at: 'revive', cycleMul: 0.73, speedMul: 1.5, enable: ['frenzySwipe'], disable: ['swipe'], set: { 'charge.damage': 50 } } ],
    attacks: [
      { id: 'swipe', kind: 'swipe', role: 'basic', weight: 1, range: { min: 0, max: 45 }, tell: 0.55, recover: 0.5,
        damage: 30, knockback: 180, params: { reach: 20, radius: 22 } },
      { id: 'charge', kind: 'lunge', role: 'skill', cooldown: 5, range: { min: 120, max: 400 }, tell: 0.7, recover: 0.4,
        damage: 40, knockback: 220, params: { speed: 260, overshoot: 85, maxLength: 320, wallStagger: 1.2 } },
      { id: 'frenzySwipe', kind: 'swipe', role: 'basic', phase: 2, weight: 1, range: { min: 0, max: 50 }, tell: 0.5, recover: 0.6,
        repeat: 2, repeatTellScale: 0.7, damage: 30, knockback: 180, params: { reach: 20, radius: 22 } },
    ] },
  { id: 'witch', name: 'Witch', title: 'The Finale', sprite: 'mob.witch', color: '#b38cff',
    hp: 260, radius: 13, speed: 50, keepDistance: 140, hover: 6, cycle: 5.0, lockAt: 0.65,
    move: 'float',
    blink: { triggerDistance: 55, cooldown: 4, shimmer: 0.35, minDistance: 140 },
    phases: [ { at: 0.5, cycleMul: 0.7, speedMul: 1.0, enable: ['ballRing'], set: { 'potionLob.params.puddleRadius': 48 } } ],
    attacks: [
      { id: 'magicBall', kind: 'volley', role: 'basic', weight: 1, range: { min: 0, max: 400 }, tell: 0.5, recover: 0.4,
        damage: 30, knockback: 120, params: { count: 1, spread: 0, speed: 110, radius: 6, sprite: 'projectile.magicBall',
        homing: { turnRate: 1.2, time: 1.5 }, maxAge: 4 } },
      { id: 'potionLob', kind: 'lob', role: 'skill', cooldown: 7, range: { min: 40, max: 300 }, tell: 0.8, recover: 0.5,
        damage: 10, knockback: 120, params: { radius: 36, sprite: 'projectile.potion', arcPeak: 60,
        puddleRadius: 36, puddleTime: 2.5, puddleTick: 0.5, puddleDamage: 10 } },
      { id: 'ballRing', kind: 'volley', role: 'skill', phase: 2, cooldown: 8, range: { min: 0, max: 999 }, tell: 0.7, recover: 0.6,
        damage: 20, knockback: 100, params: { count: 10, ring: true, speed: 90, radius: 6, sprite: 'projectile.magicBall' } },
    ] },
]);

/** Round order. */
export const ROUND_ORDER = Object.freeze(['slime', 'zombie', 'witch']);

/** @param {string} id @returns {import('../../core/types.js').MobDef} */
export function getMobDef(id) {
  const def = MOB_DEFS.find((d) => d.id === id);
  if (!def) throw new Error(`unknown mob '${id}'`);
  return def;
}

/**
 * Endless-mode scaling. Level 0 returns an unfrozen deep copy of the def.
 * @param {import('../../core/types.js').MobDef} def @param {number} level
 * @returns {import('../../core/types.js').MobDef}
 */
export function scaledDef(def, level) {
  const s = TUNING.scaling;
  const d = structuredClone(def);
  if (level <= 0) return d;
  d.hp = Math.round(def.hp * s.hp ** level);
  d.speed = def.speed * s.speed ** level;
  d.cycle = Math.max(s.cycleMin, def.cycle * s.cycle ** level);
  for (const a of d.attacks) a.tell = Math.max(s.tellMin, a.tell * s.tell ** level);
  return d;
}
