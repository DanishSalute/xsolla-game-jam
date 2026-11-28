// Player state handlers (docs/architecture/04-gameplay-spec.md §1).
// Each state: enter(p, world, input), update(p, step, input, world), exit(p, world).
// Input is consumed only when the action can happen, so buffered presses survive cooldowns.
import { EVENTS } from '../../core/events.js';
import { TUNING } from '../tuning.js';

const T = TUNING;

/** Walk with the move input. @returns {boolean} moving */
function walk(p, step, input, speedMul = 1) {
  const m = input.move;
  if (m.x === 0 && m.y === 0) return false;
  p.x += m.x * T.player.speed * speedMul * step;
  p.y += m.y * T.player.speed * speedMul * step;
  p.face(m.x, m.y);
  return true;
}

/** Dodge, strike or skill if pressed and allowed. @returns {boolean} state changed */
function tryActions(p, input, world) {
  if (p.dodge.cooldown <= 0 && p.stamina.hasCharge && input.consume('dodge')) { p.stamina.spend(); p.go('dodge', world, input); return true; }
  if (p.strikeCooldown <= 0 && input.consume('strike')) {
    const C = T.combo;
    const inWindow = (world.time - p.lastStrikeTime) <= C.window;
    let nextStep = 1;
    if (p.lastStrikeConnected && inWindow && p.comboStep >= 1 && p.comboStep < 3) {
      nextStep = p.comboStep + 1;
    }
    const stateName = nextStep === 3 ? 'strike3' : nextStep === 2 ? 'strike2' : 'strike';
    p.go(stateName, world, input);
    return true;
  }
  if (input.consume('skill')) {
    if (p.focus.isFull) { p.go('skill', world, input); return true; }
    p.bus.emit(EVENTS.PLAYER_SKILL_DENIED, { x: p.x, y: p.y, reason: 'noFocus' });
  }
  return false;
}

const idleOrMove = (input) => (input.move.x !== 0 || input.move.y !== 0 ? 'move' : 'idle');

const idle = {
  enter() {},
  update(p, step, input, world) {
    if (tryActions(p, input, world)) return;
    if (walk(p, step, input)) p.go('move', world, input);
  },
  exit() {},
};

const move = {
  enter() {},
  update(p, step, input, world) {
    if (tryActions(p, input, world)) return;
    if (!walk(p, step, input)) p.go('idle', world, input);
  },
  exit() {},
};

const dodge = {
  enter(p, world, input) {
    const m = input.move;
    const moving = m.x !== 0 || m.y !== 0;
    const l = moving ? Math.hypot(m.x, m.y) : 1;
    const d = p.dodge;
    d.dirX = moving ? m.x / l : p.facingX;
    d.dirY = moving ? m.y / l : p.facingY;
    d.startedAt = world.time;
    d.fromX = p.x;
    d.fromY = p.y;
    d.perfectAwarded = false;
    d.active = true;
    d.cooldown = T.dodge.cooldown;
    p.face(d.dirX, d.dirY);
    p.invulnTime = Math.max(p.invulnTime, T.dodge.invuln);
    p.bus.emit(EVENTS.PLAYER_DODGE, { x: p.x, y: p.y, dirX: d.dirX, dirY: d.dirY });
  },
  update(p, step, input, world) {
    p.x += p.dodge.dirX * T.dodge.speed * step;
    p.y += p.dodge.dirY * T.dodge.speed * step;
    if (p.stateTime >= T.dodge.duration) p.go(idleOrMove(input), world, input);
  },
  exit(p) {
    p.dodge.active = false;
    p.bus.emit(EVENTS.PLAYER_DODGE_END, { x: p.x, y: p.y });
  },
};

function makeStrikeState(stepNum) {
  return {
    enter(p, world) {
      const C = T.combo;
      const stepCfg = C.steps[stepNum - 1];
      p.comboStep = stepNum;
      p.lastStrikeTime = world.time;
      p.lastStrikeConnected = false;
      p.strikeCooldown = stepCfg.cooldown;
      p.strikeDuration = stepCfg.duration;

      const mob = world.mob;
      let angle = Math.atan2(p.facingY, p.facingX);
      if (mob && Math.hypot(mob.x - p.x, mob.y - p.y) <= T.strike.softLock + mob.radius) {
        angle = Math.atan2(mob.y - p.y, mob.x - p.x);
        p.face(Math.cos(angle), Math.sin(angle));
      }
      p.strikeAngle = angle;

      if (stepCfg.lunge > 0) {
        p.x += Math.cos(angle) * stepCfg.lunge;
        p.y += Math.sin(angle) * stepCfg.lunge;
        world.clampToArena(p);
      }

      world.spawnAttack({
        ownerId: p.id, team: 'player', kind: 'strike',
        shape: { type: 'circle', x: p.x + Math.cos(angle) * stepCfg.reach, y: p.y + Math.sin(angle) * stepCfg.reach, r: stepCfg.radius },
        damage: stepCfg.damage, knockback: stepCfg.knockback, big: stepCfg.big, duration: T.strike.active,
      });
      p.bus.emit(EVENTS.PLAYER_STRIKE, { x: p.x, y: p.y, angle, comboStep: p.comboStep });
    },
    update(p, step, input, world) {
      // Dodge cancels the strike: defence always wins.
      if (p.dodge.cooldown <= 0 && input.consume('dodge')) { p.go('dodge', world, input); return; }
      if (stepNum < 3) walk(p, step, input, 0.4);
      if (p.stateTime >= p.strikeDuration) p.go(idleOrMove(input), world, input);
    },
    exit() {},
  };
}

const strike = makeStrikeState(1);
const strike2 = makeStrikeState(2);
const strike3 = makeStrikeState(3);

const skill = {
  enter(p, world) {
    p.focus.spend(T.skill.cost);
    p.invulnTime = Math.max(p.invulnTime, T.skill.lock);
    world.spawnAttack({
      ownerId: p.id, team: 'player', kind: 'skill',
      shape: { type: 'circle', x: p.x, y: p.y, r: T.skill.radius },
      damage: T.skill.damage, knockback: 0, big: true, duration: 0.05,
      stagger: T.skill.stagger, clearsProjectiles: true,
    });
    p.bus.emit(EVENTS.PLAYER_SKILL, { x: p.x, y: p.y, radius: T.skill.radius });
  },
  update(p, step, input, world) {
    if (p.stateTime >= T.skill.lock) p.go(idleOrMove(input), world, input);
  },
  exit() {},
};

const hurt = {
  enter() {},
  update(p, step, input, world) {
    if (p.stateTime >= T.player.hurtTime) p.go(idleOrMove(input), world, input);
  },
  exit() {},
};

const dead = { enter() {}, update() {}, exit() {} };

export const PLAYER_STATES = Object.freeze({ idle, move, dodge, strike, strike2, strike3, skill, hurt, dead });
