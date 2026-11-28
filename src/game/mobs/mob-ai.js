// Mob AI: one shared state machine for every mob (docs/architecture/04-gameplay-spec.md §2).
// States: intro, move, telegraph, locked, active, recover, stagger, roar, down, blink, dead.
// All mob-specific behaviour comes from MobDef data and the attack patterns.
import { EVENTS } from '../../core/events.js';
import { TUNING } from '../tuning.js';
import { ATTACKS } from './attacks/index.js';
import { checkPhase, applyPhase, revivePhase } from './phases.js';
import { blink } from './abilities/blink.js';

const T = TUNING.mob;
const HOP_PERIOD = 0.6;

export class MobAI {
  /** @param {import('./mob.js').Mob} mob @param {import('../../core/rng.js').Rng} rng @param {import('../../core/events.js').EventBus} bus */
  constructor(mob, rng, bus) {
    this.mob = mob;
    this.rng = rng;
    this.bus = bus;
    /** Current attack: { atk, pattern, plan, tel, tell, lockAt, repeatIndex, t } */
    this.cur = null;
    this.nextAttackAt = 0;
    this.moveT = 0;
  }

  /** Called once when the mob is spawned. */
  start(world) {
    const m = this.mob;
    m.setState('intro');
    this.nextAttackAt = world.time + T.introTime + m.def.cycle * 0.5;
  }

  update(step, world) {
    const m = this.mob;
    for (const [id, left] of m.cooldowns) if (left > 0) m.cooldowns.set(id, left - step);

    switch (m.state) {
      case 'intro':
        if (m.stateTime >= T.introTime) m.setState('move');
        break;
      case 'move':
        if (blink.canStart(m, world)) { blink.start(m, world, this.rng); break; }
        this.move(step, world);
        this.faceTarget(world);
        if (world.time >= this.nextAttackAt && world.player.state !== 'dead') {
          const atk = this.chooseAttack(world);
          if (atk) this.startAttack(atk, 0, world);
        }
        break;
      case 'telegraph':
      case 'locked':
        this.updateTell(step, world);
        break;
      case 'active': {
        const c = this.cur;
        const done = c.pattern.updateActive(c.plan, m, c.atk, step, world);
        if (done && m.state === 'active') this.afterActive(world); // a wall hit may already have staggered
        break;
      }
      case 'recover':
        if (m.stateTime >= Math.max(T.minRecover, this.cur?.atk.recover ?? 0)) { this.cur = null; m.setState('move'); }
        break;
      case 'stagger':
        m.staggerTime -= step;
        if (m.staggerTime <= 0) { m.staggerTime = 0; m.setState('move'); }
        break;
      case 'roar':
        if (m.stateTime >= T.roarTime) m.setState('move');
        break;
      case 'blink':
        if (blink.update(m, step, world)) m.setState('move');
        break;
      case 'down':
        if (m.stateTime >= m.def.revive.downTime) this.rise(world);
        break;
      case 'dead':
        if (m.stateTime >= T.deadTime) m.removed = true;
        break;
      default:
        break;
    }
  }

  // ---------- choosing and running attacks ----------

  /** Skill if ready and in range, else a weighted basic in range, else null (04 §2). */
  chooseAttack(world) {
    const m = this.mob;
    const p = world.player;
    const d = Math.hypot(p.x - m.x, p.y - m.y);
    const usable = m.def.attacks.filter((a) => m.enabled.has(a.id) && ATTACKS[a.kind] && d >= a.range.min && d <= a.range.max);
    const skills = usable.filter((a) => a.role === 'skill' && (m.cooldowns.get(a.id) ?? 0) <= 0);
    if (skills.length) return this.rng.weighted(skills);
    const basics = usable.filter((a) => a.role === 'basic');
    return basics.length ? this.rng.weighted(basics) : null;
  }

  /** @param {import('../../core/types.js').AttackDef} atk @param {number} repeatIndex */
  startAttack(atk, repeatIndex, world) {
    const m = this.mob;
    const pattern = ATTACKS[atk.kind];
    const scale = repeatIndex > 0 ? atk.repeatTellScale ?? 1 : 1;
    const tell = Math.max(T.minTell, atk.tell * scale);
    const plan = pattern.plan(m, atk, world.player, world);
    const lockAt = pattern.lockTime ? pattern.lockTime(m, atk, tell) : m.def.lockAt * tell;
    const tel = {
      id: world.nextId(), ownerId: m.id, attackId: atk.id, attackKind: atk.kind, shape: plan.shape,
      t: 0, duration: tell, locked: false, repeatIndex,
    };
    world.telegraphs.push(tel);
    this.cur = { atk, pattern, plan, tel, tell, lockAt, repeatIndex, t: 0 };
    if (repeatIndex === 0) {
      this.nextAttackAt = world.time + m.def.cycle * m.cycleMul;
      if (atk.role === 'skill') m.cooldowns.set(atk.id, atk.cooldown ?? 0);
    }
    m.attackId = atk.id;
    m.attackKind = atk.kind;
    m.setState('telegraph');
    this.bus.emit(EVENTS.MOB_TELEGRAPH, {
      id: m.id, attackId: atk.id, attackKind: atk.kind, duration: tell, shape: { ...plan.shape }, repeatIndex,
    });
  }

  updateTell(step, world) {
    const m = this.mob;
    const c = this.cur;
    c.t += step;
    c.tel.t = c.t;
    if (!c.tel.locked) {
      c.pattern.aim(c.plan, m, c.atk, world.player);
      this.faceTarget(world);
      if (c.t >= c.lockAt) {
        c.tel.locked = true;
        m.setState('locked');
        this.bus.emit(EVENTS.MOB_TELEGRAPH_LOCK, { id: m.id, attackId: c.atk.id, attackKind: c.atk.kind });
      }
    }
    c.pattern.updateTelegraph?.(c.plan, m, c.atk, c.t, c.tell, step, world);
    if (c.t < c.tell) return;
    removeTelegraph(world, c.tel);
    c.pattern.execute(c.plan, m, c.atk, world);
    m.setState('active');
    this.bus.emit(EVENTS.MOB_ATTACK, {
      id: m.id, attackId: c.atk.id, attackKind: c.atk.kind, x: m.x, y: m.y, repeatIndex: c.repeatIndex,
    });
  }

  afterActive(world) {
    const c = this.cur;
    if (c.repeatIndex + 1 < (c.atk.repeat ?? 1) && world.player.state !== 'dead') {
      this.startAttack(c.atk, c.repeatIndex + 1, world); // combo: re-aim with a shorter tell
    } else {
      this.mob.setState('recover');
    }
  }

  /** Drop the current attack, its telegraph and its live hitboxes. */
  cancel(world) {
    const m = this.mob;
    if (this.cur) removeTelegraph(world, this.cur.tel);
    for (const a of world.attacks) if (a.ownerId === m.id && !a.isExpired(world.time)) { a.activeTo = world.time; a.checked = true; }
    this.cur = null;
    m.attackId = null;
    m.attackKind = null;
    m.z = m.def.hover;
  }

  // ---------- reactions (called through the Mob hooks by the resolver) ----------

  stagger(seconds, world) {
    const m = this.mob;
    this.cancel(world);
    m.staggerTime = seconds;
    m.setState('stagger');
  }

  onHit(res, attack, world) {
    if (res.killed) return;
    const phase = checkPhase(this.mob);
    if (phase) this.enterPhase(phase, world);
  }

  /** First death of a mob with `revive` = down (Rise Again); otherwise dead. @returns {'dead'|'down'} */
  onKilled(world) {
    const m = this.mob;
    this.cancel(world);
    if (m.def.revive && !m.revived) {
      m.revived = true;
      m.setState('down');
      return 'down';
    }
    m.setState('dead');
    return 'dead';
  }

  /** Zombie Rise Again: back to `revive.hpRatio` of max HP, then roar into the revive phase. */
  rise(world) {
    const m = this.mob;
    m.health.setCurrent(Math.round(m.health.max * m.def.revive.hpRatio));
    this.bus.emit(EVENTS.MOB_RISE, { id: m.id, mobId: m.mobId, hp: m.health.current, maxHp: m.health.max });
    const phase = revivePhase(m);
    if (phase) this.enterPhase(phase, world);
    else m.setState('move');
  }

  enterPhase(phase, world) {
    const m = this.mob;
    const p = world.player;
    this.cancel(world);
    applyPhase(m, phase);
    m.staggerTime = 0;
    m.setState('roar');
    world.projectilePool.clear('mob');
    const dx = p.x - m.x, dy = p.y - m.y;
    const l = Math.hypot(dx, dy) || 1;
    p.body.push(dx / l, dy / l, T.roarPush);
    this.nextAttackAt = world.time + T.roarTime + 0.3;
    this.bus.emit(EVENTS.MOB_PHASE, { id: m.id, mobId: m.mobId, phase: m.phase });
  }

  // ---------- movement ----------

  move(step, world) {
    const m = this.mob;
    const p = world.player;
    const dx = p.x - m.x, dy = p.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    const keep = m.def.keepDistance;
    let dir = 0;
    if (keep <= 0) dir = d > m.radius + p.radius + 6 ? 1 : 0;
    else if (d > keep + 8) dir = 1;
    else if (d < keep - 8) dir = -T.backOffFactor;

    let factor = 1;
    this.moveT += step;
    if (m.def.move === 'hop') {
      const k = (this.moveT % HOP_PERIOD) / HOP_PERIOD;
      factor = 1.6 * Math.sin(Math.PI * k);
      m.z = m.def.hover + 6 * Math.sin(Math.PI * k);
    } else if (m.def.move === 'float') {
      m.z = m.def.hover + Math.sin(this.moveT * 3) * 2;
    }
    const speed = m.def.speed * m.speedMul * factor * dir;
    m.x += (dx / d) * speed * step;
    m.y += (dy / d) * speed * step;
  }

  faceTarget(world) {
    const p = world.player;
    this.mob.face(p.x - this.mob.x, p.y - this.mob.y);
  }
}

function removeTelegraph(world, tel) {
  const i = world.telegraphs.indexOf(tel);
  if (i >= 0) world.telegraphs.splice(i, 1);
}
