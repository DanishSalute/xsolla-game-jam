// THE place where hits happen. Nothing else in the codebase changes health.
// Rules: docs/architecture/04-gameplay-spec.md §1 (hurt), §3 (Perfect Dodge), §4 (mob damage).
//
// Mob hooks (implemented by the Mob class, task 9; all optional):
//   mob.canBeHit                   -> boolean (false during intro/roar/down/blink/dead)
//   mob.applyStagger(seconds)      -> enter stagger
//   mob.onHit(result, attack, world)
//   mob.onKilled(world)            -> 'dead' | 'down'  ('down' = zombie Rise Again)
import { EVENTS } from '../../core/events.js';
import { TUNING } from '../tuning.js';
import { hits, center } from './shapes.js';

const T = TUNING;
/** Reused shape for projectiles (no per-step allocation). */
const tmpCircle = { type: 'circle', x: 0, y: 0, r: 0 };

/**
 * Resolve every hit for this step. Call after player, mob and projectiles moved.
 * @param {import('../world.js').World} world
 * @param {import('../../core/events.js').EventBus} bus
 */
export function resolve(world, bus) {
  const now = world.time;
  const p = world.player;

  // 1. Mob attacks and projectiles against the player.
  if (p.state !== 'dead') {
    for (const a of world.attacks) {
      if (a.team !== 'mob' || !a.isActive(now) || a.hitIds.has(p.id)) continue;
      const from = a.fromX !== undefined ? { x: a.fromX, y: a.fromY } : center(a.shape);
      const r = threat(world, bus, a.shape, a.kind, a.damage, a.knockback, from.x, from.y);
      if (r === 'perfect' || r === 'hit') a.hitIds.add(p.id);
    }
    for (const pr of world.projectiles) {
      if (!pr.alive || pr.team !== 'mob' || pr.resolved) continue;
      tmpCircle.x = pr.x; tmpCircle.y = pr.y; tmpCircle.r = pr.radius;
      const r = threat(world, bus, tmpCircle, pr.kind ?? 'volley', pr.damage, pr.knockback, pr.x - pr.vx * 0.05, pr.y - pr.vy * 0.05, false);
      if (r === 'hit') {
        pr.resolved = true;
        pr.alive = false;
        bus.emit(EVENTS.PROJECTILE_END, { id: pr.id, x: pr.x, y: pr.y, reason: 'hit' });
      }
    }
    // Puddles: plain ticking damage while inside (not perfect-dodgeable; i-frames still protect).
    for (const h of world.hazards) {
      if (now < h.nextTickAt || p.isInvulnerable || world.godMode) continue;
      tmpCircle.x = h.x; tmpCircle.y = h.y; tmpCircle.r = h.radius;
      if (!hits(tmpCircle, p.x, p.y, p.radius)) continue;
      h.nextTickAt = now + h.tick;
      hurtPlayer(world, bus, h.damage, 0, 'lob', h.x, h.y);
      if (p.state === 'dead') break;
    }
  }

  // 2. Player attacks against the mob (and the Skill clearing projectiles).
  const m = world.mob;
  for (const a of world.attacks) {
    if (a.team !== 'player' || !a.isActive(now)) continue;
    if (a.clearsProjectiles && !a.cleared) {
      a.cleared = true;
      clearProjectiles(world, bus, a.shape);
    }
    if (!m || m.canBeHit === false || a.hitIds.has(m.id)) continue;
    if (!hits(a.shape, m.x, m.y, m.radius)) continue;
    a.hitIds.add(m.id);
    hitMob(world, bus, m, a);
  }

  // 3. Instant attacks (duration shorter than a step) stay active until checked once.
  for (const a of world.attacks) if (a.isActive(now)) a.checked = true;
}

/**
 * The Perfect Dodge rule (04 §3). `canPerfect` false (projectiles): no reward, and dodge i-frames do not protect.
 * @returns {'none'|'perfect'|'avoided'|'hit'}
 */
function threat(world, bus, shape, kind, damage, knockback, fromX, fromY, canPerfect = true) {
  const p = world.player;
  const d = p.dodge;
  const covers = hits(shape, p.x, p.y, p.radius);
  // Projectiles never give a Perfect Dodge: dodge away from them, no reward for rolling through.
  const recent = canPerfect && world.time - d.startedAt <= T.perfect.window;
  const coversFrom = recent && hits(shape, d.fromX, d.fromY, p.radius);
  if (!covers && !coversFrom) return 'none';

  if (recent && !d.perfectAwarded) {
    d.perfectAwarded = true;
    p.focus.add(1);
    p.stamina.refund();
    p.heal(T.perfect.heal);
    bus.emit(EVENTS.PLAYER_PERFECT_DODGE, { x: p.x, y: p.y, attackKind: kind, focus: p.focus.value, focusMax: p.focus.max });
    return 'perfect';
  }
  // Projectiles ignore the dodge's i-frames: rolling into one hurts. Hurt/skill i-frames still protect.
  const shielded = p.isInvulnerable && (canPerfect || !d.active);
  if (shielded || world.godMode) return 'avoided';

  hurtPlayer(world, bus, damage, knockback, kind, fromX, fromY);
  return 'hit';
}

function hurtPlayer(world, bus, damage, knockback, kind, fromX, fromY) {
  const p = world.player;
  const res = p.health.damage(damage);
  const dx = p.x - fromX, dy = p.y - fromY;
  const l = Math.hypot(dx, dy) || 1;
  p.body.push(dx / l, dy / l, knockback);
  p.invulnTime = Math.max(p.invulnTime, T.player.hurtInvuln);
  bus.emit(EVENTS.PLAYER_HURT, {
    x: p.x, y: p.y, damage: res.applied, hp: p.health.current, maxHp: p.health.max, attackKind: kind, fromX, fromY,
  });
  if (res.killed) {
    p.go('dead', world);
    bus.emit(EVENTS.PLAYER_DEAD, { x: p.x, y: p.y });
  } else {
    p.go('hurt', world);
  }
}

function hitMob(world, bus, m, a) {
  const res = m.health.damage(a.damage);
  const p = world.player;
  if (a.kind === 'strike') p.lastStrikeConnected = true;
  const dx = m.x - p.x, dy = m.y - p.y;
  const l = Math.hypot(dx, dy) || 1;
  if (a.knockback > 0) m.body.push(dx / l, dy / l, a.knockback);
  bus.emit(EVENTS.MOB_HIT, {
    id: m.id, x: m.x, y: m.y, damage: res.applied, hp: m.health.current, maxHp: m.health.max, big: a.big, source: a.kind,
  });
  if (a.stagger > 0 && !res.killed && m.applyStagger) {
    m.applyStagger(a.stagger);
    bus.emit(EVENTS.MOB_STAGGER, { id: m.id, duration: a.stagger, reason: 'skill' });
  }
  m.onHit?.(res, a, world);
  if (!res.killed) return;
  const outcome = m.onKilled ? m.onKilled(world) : 'dead';
  if (outcome === 'down') {
    bus.emit(EVENTS.MOB_DOWN, { id: m.id, mobId: m.mobId, x: m.x, y: m.y, duration: m.def?.revive?.downTime ?? 1.5 });
  } else {
    bus.emit(EVENTS.MOB_DEAD, { id: m.id, mobId: m.mobId, x: m.x, y: m.y });
  }
}

function clearProjectiles(world, bus, shape) {
  for (const pr of world.projectiles) {
    if (!pr.alive || pr.team !== 'mob' || !hits(shape, pr.x, pr.y, pr.radius)) continue;
    pr.alive = false;
    bus.emit(EVENTS.PROJECTILE_END, { id: pr.id, x: pr.x, y: pr.y, reason: 'cleared' });
  }
}
