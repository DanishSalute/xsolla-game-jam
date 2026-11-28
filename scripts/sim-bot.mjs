// Perfect-dodge bot for scripts/sim-test.mjs (task A2).
// It reads the world like a player reads the screen (telegraphs, projectiles, live hitboxes)
// and presses only the same actions a human can: move, dodge, strike, skill.
import { TUNING } from '../src/game/tuning.js';
import { hits } from '../src/game/combat/shapes.js';

/** Press dodge this long before an attack lands (inside the 0.15 s Perfect Dodge window). */
const LEAD = 0.06;
const SKILL_RANGE = TUNING.skill.radius - 10;

const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };

/** Centre of a shape, for choosing a dodge direction. */
function shapeCenter(s) {
  return s.type === 'circle' ? { x: s.x, y: s.y } : { x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2 };
}

/** Direction that leaves the threat: away from its centre (perpendicular for fast movers). */
function awayFrom(p, c, perpendicularTo, bounds) {
  if (perpendicularTo) {
    const d = norm(perpendicularTo.x, perpendicularTo.y);
    // Sidestep toward the arena centre so a dodge never ends against a wall.
    const b = bounds;
    const toCx = b.x + b.w / 2 - p.x, toCy = b.y + b.h / 2 - p.y;
    const side = toCx * -d.y + toCy * d.x >= 0 ? 1 : -1;
    return { x: -d.y * side, y: d.x * side };
  }
  // Circle threat: the dodge direction whose end point (walls clamp it) is farthest from the centre.
  // Straight "away" can run into a wall and end on the edge of the puddle or slam.
  const reach = TUNING.dodge.speed * TUNING.dodge.duration + 30;
  let best = DIRS[0], bestD = -1;
  for (const d of DIRS) {
    const ex = Math.min(bounds.x + bounds.w - p.radius, Math.max(bounds.x + p.radius, p.x + d.x * reach));
    const ey = Math.min(bounds.y + bounds.h - p.radius, Math.max(bounds.y + p.radius, p.y + d.y * reach));
    const dist = Math.hypot(ex - c.x, ey - c.y);
    if (dist > bestD) { bestD = dist; best = d; }
  }
  return best;
}

const DIRS = Array.from({ length: 16 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 8), y: Math.sin((i * Math.PI) / 8) }));

/**
 * Pick a walking direction that keeps the player away from live mob projectiles (predicted 0.6 s
 * ahead) and puddles, and off the walls. Returns null when nothing is close (free to fight).
 */
function clearanceSteer(w) {
  const p = w.player;
  const b = w.bounds;
  const speed = TUNING.player.speed;
  const threats = [];
  for (const pr of w.projectiles) if (pr.alive && pr.team === 'mob' && !pr.resolved) threats.push({ x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, r: pr.radius });
  for (const h of w.hazards) threats.push({ x: h.x, y: h.y, vx: 0, vy: 0, r: h.radius });
  const close = threats.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < t.r + p.radius + 60 + Math.hypot(t.vx, t.vy) * 0.6);
  if (!close) return null;
  let best = null, bestScore = -Infinity;
  for (const d of DIRS) {
    let worst = Infinity;
    for (let k = 1; k <= 6; k++) {
      const tt = k * 0.1;
      // Predict where the sim will really put us: walls stop the walk (World.clampToArena).
      const px = Math.min(b.x + b.w - p.radius, Math.max(b.x + p.radius, p.x + d.x * speed * tt));
      const py = Math.min(b.y + b.h - p.radius, Math.max(b.y + p.radius, p.y + d.y * speed * tt));
      for (const t of threats) worst = Math.min(worst, Math.hypot(t.x + t.vx * tt - px, t.y + t.vy * tt - py) - t.r - p.radius);
    }
    if (worst > bestScore) { bestScore = worst; best = d; }
  }
  return best;
}

/** Direction that gets out of every puddle in the least time, or null when not inside one. */
function puddleExit(w) {
  const p = w.player;
  const b = w.bounds;
  const inside = (x, y) => w.hazards.some((h) => Math.hypot(h.x - x, h.y - y) < h.radius + p.radius + 2);
  if (!inside(p.x, p.y)) return null;
  const speed = TUNING.player.speed;
  let best = null, bestT = Infinity;
  for (const d of DIRS) {
    for (let k = 1; k <= 30; k++) {
      const tt = k * 0.05;
      const px = Math.min(b.x + b.w - p.radius, Math.max(b.x + p.radius, p.x + d.x * speed * tt));
      const py = Math.min(b.y + b.h - p.radius, Math.max(b.y + p.radius, p.y + d.y * speed * tt));
      if (!inside(px, py)) { if (tt < bestT) { bestT = tt; best = d; } break; }
    }
  }
  return best;
}

/**
 * Decide this frame's input. Call once per frame before the step.
 * @param {{game: import('../src/game/game.js').Game, input: any, press: Set<string>}} t test harness
 * @returns {{dodges: number}|void}
 */
export function botFrame(t) {
  const w = t.game.world;
  const p = w.player;
  const m = w.mob;
  const input = t.input;
  input.move = { x: 0, y: 0 };
  if (t.game.state !== 'fighting' || p.state === 'dead') return;

  // 1. Dodge: find the threat that lands soonest and dodge when it is inside the lead window.
  let dir = null;
  if (p.dodge.cooldown <= 0) {
    for (const tel of w.telegraphs) {
      if (tel.duration - tel.t > LEAD || !hits(tel.shape, p.x, p.y, p.radius)) continue;
      if (tel.shape.type === 'capsule') {
        dir = awayFrom(p, shapeCenter(tel.shape), { x: tel.shape.x2 - tel.shape.x1, y: tel.shape.y2 - tel.shape.y1 }, w.bounds);
      } else {
        dir = awayFrom(p, shapeCenter(tel.shape), null, w.bounds);
      }
      break;
    }
    if (!dir && m && m.state === 'active' && m.attackKind === 'lunge') {
      const near = Math.hypot(m.x - p.x, m.y - p.y) - m.radius - p.radius;
      if (near <= 260 * LEAD * 1.2) dir = awayFrom(p, m, { x: p.x - m.x, y: p.y - m.y }, w.bounds);
    }
    if (!dir) {
      for (const pr of w.projectiles) {
        if (!pr.alive || pr.team !== 'mob' || pr.resolved) continue;
        const speed = Math.hypot(pr.vx, pr.vy) || 1;
        const near = Math.hypot(pr.x - p.x, pr.y - p.y) - pr.radius - p.radius;
        if (near > speed * LEAD * 1.2) continue;
        dir = awayFrom(p, pr, { x: pr.vx, y: pr.vy }, w.bounds);
        break;
      }
    }
  }
  if (dir) {
    input.move = dir;
    t.press.add('dodge');
    return;
  }

  // 1c. Standing in a puddle: take the direction that leaves it soonest (walls stop the walk).
  const out = puddleExit(w);
  if (out) { input.move = out; return; }

  // 2. No dodge left: steer to the direction with the most clearance from projectiles and puddles.
  const steer = clearanceSteer(w);
  if (steer) { input.move = steer; return; }

  // 3. Fight: Skill when ready and close, otherwise close in and strike.
  if (!m) return;
  const d = Math.hypot(m.x - p.x, m.y - p.y);
  if (p.focus.isFull && d < SKILL_RANGE && m.canBeHit) t.press.add('skill');
  if (d > 26 + m.radius * 0.5) input.move = norm(m.x - p.x, m.y - p.y);
  else t.press.add('strike');
}
