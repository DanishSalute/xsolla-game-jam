// Headless regression test for the game simulation (no browser, no Phaser).
// Run from the repo root: node scripts/sim-test.mjs
// Prints one PASS/FAIL line per check and exits 1 if any check fails.
import assert from 'node:assert/strict';
import { EVENTS, EventBus } from '../src/core/events.js';
import { Clock } from '../src/core/clock.js';
import { Rng } from '../src/core/rng.js';
import { STEP } from '../src/core/config.js';
import { TUNING } from '../src/game/tuning.js';
import { Game } from '../src/game/game.js';
import { inArena } from '../src/game/arena.js';
import { MOB_DEFS, scaledDef } from '../src/game/mobs/defs.js';
import { botFrame } from './sim-bot.mjs';

const SEED = 12345;

/** Build a fresh game with a fixed seed, a fake input and an event log. */
function makeGame(seed = SEED) {
  const bus = new EventBus();
  const press = new Set();
  const input = { move: { x: 0, y: 0 }, consume: (a) => press.delete(a), clear() { press.clear(); } };
  const game = new Game({ bus, clock: new Clock(), input, rng: new Rng(seed) });
  const log = [];
  for (const name of Object.values(EVENTS)) bus.on(name, (payload) => log.push({ name, payload }));
  const events = (name) => log.filter((e) => e.name === name).map((e) => e.payload);
  /** One rendered frame: optional per-frame hook, one fixed step if simulating, then frameMeta. */
  const frame = (each) => {
    each?.();
    if (game.isSimulating) game.update(STEP);
    game.frameMeta(STEP);
  };
  const run = (seconds, each) => { for (let i = 0; i < Math.round(seconds / STEP); i++) frame(each); };
  /** Run frames until cond() is true; throws after maxSeconds so a check can never hang. */
  const runUntil = (cond, maxSeconds, what) => {
    for (let i = 0; i < Math.round(maxSeconds / STEP); i++) {
      if (cond()) return;
      frame();
    }
    if (!cond()) throw new Error(`timed out after ${maxSeconds}s waiting for ${what}`);
  };
  return { game, bus, input, press, log, events, frame, run, runUntil };
}

/** Start a run and wait until the first round is in the fighting state. */
function startFight(t) {
  t.game.boot();
  t.bus.emit(EVENTS.UI_START, {});
  t.runUntil(() => t.game.state === 'fighting', 3, "state 'fighting'");
}

/** Put the player in the arena corner farthest from the mob so the mob can't interfere. */
function parkPlayerFarFromMob(world) {
  const b = world.bounds, p = world.player, m = world.mob;
  const pad = TUNING.player.radius + 2;
  const mx = m ? m.x : b.x + b.w / 2, my = m ? m.y : b.y + b.h / 2;
  p.x = mx < b.x + b.w / 2 ? b.x + b.w - pad : b.x + pad;
  p.y = my < b.y + b.h / 2 ? b.y + b.h - pad : b.y + pad;
}

const checks = [];
const check = (name, fn) => checks.push({ name, fn });

check('boot', () => {
  const t = makeGame();
  t.game.boot();
  assert.equal(t.game.state, 'title');
  t.bus.emit(EVENTS.UI_START, {});
  assert.equal(t.game.state, 'intro');
  const intro = t.events(EVENTS.ROUND_INTRO);
  assert.equal(intro.length, 1, 'one round:intro');
  assert.equal(intro[0].mobId, 'slime');
  t.run(TUNING.mob.introTime * 0.5);
  assert.equal(t.game.state, 'intro', 'still intro halfway');
  t.run(TUNING.mob.introTime * 0.5 + 0.1);
  assert.equal(t.game.state, 'fighting');
});

check('perfect-dodge', () => {
  // Standing still: the slam hurts for its full damage.
  {
    const t = makeGame();
    startFight(t);
    t.game.cheats.godMode(false);
    parkPlayerFarFromMob(t.game.world);
    t.game.cheats.testSlam(0.5);
    t.run(0.7, () => parkPlayerFarFromMob(t.game.world));
    const hurts = t.events(EVENTS.PLAYER_HURT);
    assert.ok(hurts.length >= 1, 'player:hurt fired');
    assert.equal(hurts[0].damage, 18);
  }
  // Late dodge just before the slam lands: perfect dodge and +1 focus.
  {
    const t = makeGame();
    startFight(t);
    t.game.cheats.godMode(false);
    parkPlayerFarFromMob(t.game.world);
    t.game.cheats.testSlam(0.5);
    t.run(0.4);
    t.input.move = { x: 1, y: 0 };
    t.press.add('dodge');
    t.run(0.3);
    assert.equal(t.events(EVENTS.PLAYER_PERFECT_DODGE).length, 1, 'one player:perfectDodge');
    assert.equal(t.game.world.player.focus.value, 1);
    assert.equal(t.events(EVENTS.PLAYER_HURT).length, 0, 'no damage taken');
  }
});

check('one-focus-per-dodge', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(false);
  parkPlayerFarFromMob(t.game.world);
  t.game.cheats.testSlam(0.5);
  t.game.cheats.testSlam(0.5);
  t.game.cheats.testSlam(0.5);
  t.run(0.4);
  t.input.move = { x: 1, y: 0 };
  t.press.add('dodge');
  t.run(0.3);
  assert.equal(t.events(EVENTS.PLAYER_PERFECT_DODGE).length, 1, 'exactly one perfectDodge');
  assert.equal(t.game.world.player.focus.value, 1);
});

check('skill', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(true);
  assert.equal(t.game.world.player.focus.value, 0);
  t.press.add('skill');
  t.run(0.1);
  assert.equal(t.events(EVENTS.PLAYER_SKILL_DENIED).length, 1, 'skillDenied at 0 focus');
  assert.equal(t.events(EVENTS.PLAYER_SKILL).length, 0);
  t.run(0.5); // let any input buffer expire
  t.game.cheats.setFocus(TUNING.skill.cost);
  t.press.add('skill');
  t.run(0.1);
  assert.equal(t.events(EVENTS.PLAYER_SKILL).length, 1, 'player:skill at full focus');
  assert.equal(t.game.world.player.focus.value, 0);
});

/** Wait (bounded) until killMob() works, then call it. */
function killWhenPossible(t, what) {
  for (let i = 0; i < Math.round(5 / STEP); i++) {
    if (t.game.cheats.killMob()) { t.run(0.05); return; }
    t.frame();
  }
  throw new Error(`killMob() never succeeded for ${what}`);
}

/** Play a full winning run with god mode on. Returns the harness. */
function winRun(t) {
  startFight(t);
  t.game.cheats.godMode(true);
  for (let round = 0; round < t.game.run.rounds; round++) {
    t.runUntil(() => t.game.state === 'fighting', 5, `round ${round} fighting`);
    t.game.cheats.godMode(true);
    const mobId = t.game.world.mob?.mobId;
    killWhenPossible(t, `round ${round} (${mobId})`);
    if (mobId === 'zombie') {
      t.runUntil(() => t.events(EVENTS.MOB_DOWN).length > 0, 1, 'mob:down');
      t.runUntil(() => t.events(EVENTS.MOB_RISE).length > 0, 4, 'mob:rise');
      killWhenPossible(t, 'zombie after rise');
    }
    t.runUntil(() => t.events(EVENTS.MOB_DEAD).length > round, 3, `mob:dead for round ${round}`);
  }
  t.runUntil(() => t.game.state === 'victory', 5, "state 'victory'");
  return t;
}

check('full-run', () => {
  const t = winRun(makeGame());
  const mobs = t.events(EVENTS.ROUND_INTRO).map((e) => e.mobId);
  assert.deepEqual(mobs, ['slime', 'zombie', 'witch']);
  assert.equal(t.events(EVENTS.MOB_DOWN).length, 1, 'zombie went down once');
  assert.equal(t.events(EVENTS.MOB_RISE).length, 1, 'zombie rose once');
  const ends = t.events(EVENTS.RUN_END);
  assert.equal(ends.length, 1);
  assert.equal(ends[0].won, true);
  assert.equal(ends[0].roundsCleared, 3);
});

check('restart', () => {
  const t = winRun(makeGame());
  t.press.add('confirm');
  t.frame();
  assert.equal(t.game.state, 'intro');
  assert.equal(t.game.run.round, 0);
  const p = t.game.world.player;
  assert.equal(p.health.current, p.health.max, 'HP full');
  assert.equal(p.health.max, TUNING.player.hp);
});

check('death', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(false);
  let guard = 0;
  while (t.events(EVENTS.PLAYER_DEAD).length === 0) {
    if (++guard > 2000) throw new Error('player never died');
    t.game.cheats.testSlam(0.02);
    t.run(0.05);
  }
  t.run(TUNING.flow.deathDelay + 0.1);
  assert.equal(t.game.state, 'gameover');
  const ends = t.events(EVENTS.RUN_END);
  assert.equal(ends.length, 1);
  assert.equal(ends[0].won, false);
});

check('pause', () => {
  const t = makeGame();
  startFight(t);
  t.press.add('pause');
  t.frame();
  assert.equal(t.game.state, 'paused');
  const before = t.game.world.time;
  t.run(0.5);
  assert.equal(t.game.world.time, before, 'world time frozen while paused');
  t.press.add('pause');
  t.frame();
  assert.equal(t.game.state, 'fighting');
});

check('determinism', () => {
  const script = (t) => {
    startFight(t);
    t.game.cheats.godMode(true);
    let i = 0;
    t.run(10, () => {
      i++;
      t.input.move = { x: Math.floor(i / 30) % 2 ? 1 : -1, y: Math.floor(i / 45) % 2 ? 1 : -1 };
      if (i % 50 === 0) t.press.add('strike');
      if (i % 120 === 0) t.press.add('dodge');
    });
    return t.events(EVENTS.MOB_TELEGRAPH).map((e) => e.attackId);
  };
  const a = script(makeGame(777));
  const b = script(makeGame(777));
  assert.ok(a.length > 0, 'mob telegraphed at least once');
  assert.deepEqual(a, b);
});

check('no-NaN', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(true);
  const b = t.game.world.bounds;
  let i = 0;
  const inside = (e, what) => {
    assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y), `${what} position not finite (${e.x}, ${e.y})`);
    assert.ok(e.x >= b.x - 0.01 && e.x <= b.x + b.w + 0.01 && e.y >= b.y - 0.01 && e.y <= b.y + b.h + 0.01,
      `${what} outside bounds at (${e.x}, ${e.y})`);
  };
  t.run(20, () => {
    i++;
    t.input.move = { x: Math.floor(i / 30) % 2 ? 1 : -1, y: 0 };
    const w = t.game.world;
    inside(w.player, 'player');
    if (w.mob) inside(w.mob, 'mob');
  });
});

check('fairness', () => {
  const floor = TUNING.mob.minTell; // 0.35 s: spec 06 rule 1 and 3
  for (let level = 0; level <= 5; level++) {
    for (const base of MOB_DEFS) {
      const def = scaledDef(base, level);
      for (const a of def.attacks) {
        const where = `${def.id}.${a.id} level ${level}`;
        assert.ok(a.tell >= floor, `${where}: tell ${a.tell} < ${floor}`);
        // Authored numbers (level 0) must meet the floor by themselves. Scaled levels rely on the
        // engine clamp in mob-ai.startAttack (Math.max(minTell, ...)), so repeat tells flatten at the floor.
        if (level === 0) assert.ok(a.tell * (a.repeatTellScale ?? 1) >= floor, `${where}: repeat tell ${a.tell * (a.repeatTellScale ?? 1)} < ${floor}`);
        assert.ok(a.recover >= TUNING.mob.minRecover, `${where}: recover ${a.recover} < ${TUNING.mob.minRecover}`);
        assert.ok(a.range.min < a.range.max, `${where}: empty range`);
      }
    }
  }
});

check('bot-run', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(false);
  const limit = 240; // seconds of sim time; a full run is 2-3 minutes
  for (let i = 0; i < Math.round(limit / STEP) && t.game.state !== 'victory'; i++) {
    t.frame(() => botFrame(t));
    if (t.game.state === 'gameover') break;
  }
  const hurts = t.events(EVENTS.PLAYER_HURT).map((h) => `${h.attackKind}@${h.damage}`);
  assert.equal(t.game.state, 'victory', `bot did not win (state ${t.game.state}, hurt by ${hurts.join(', ') || 'nothing'})`);
  assert.deepEqual(hurts, [], `bot took damage: ${hurts.join(', ')}`);
  const tells = t.events(EVENTS.MOB_TELEGRAPH);
  assert.ok(tells.every((e) => e.duration >= TUNING.mob.minTell - 1e-9), 'a live tell was shorter than the floor');
  const perfects = t.events(EVENTS.PLAYER_PERFECT_DODGE);
  assert.ok(perfects.length > 0, 'bot never perfect-dodged');
  console.log(`  bot: 3 rounds, ${tells.length} tells, ${perfects.length} perfect dodges, ${t.game.world.time.toFixed(0)}s, 0 damage`);
});

check('rounded-corners', () => {
  const t = makeGame();
  startFight(t);
  const w = t.game.world, b = w.bounds, r = TUNING.arena.corner, pr = TUNING.player.radius;
  // Push the player into each corner for 4.5 s (crosses the arena at 115 px/s): it must stay on the stadium floor.
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    t.game.cheats.godMode(true);
    t.run(4.5, () => { t.input.move = { x: sx, y: sy }; });
    assert.ok(inArena(b, w.player.x, w.player.y, pr), `player left the floor in corner ${sx},${sy} at (${w.player.x}, ${w.player.y})`);
    const cx = sx < 0 ? b.x + r : b.x + b.w - r, cy = sy < 0 ? b.y + r : b.y + b.h - r;
    const d = Math.hypot(w.player.x - cx, w.player.y - cy);
    assert.ok(d >= r - pr - 0.5 && d <= r - pr + 0.5, `player should sit on the corner arc, dist ${d.toFixed(1)}`);
  }
  // The centre of the arc is walkable, the square corner is not.
  assert.ok(inArena(b, b.x + b.w / 2, b.y + b.h / 2), 'centre on floor');
  assert.ok(!inArena(b, b.x + 2, b.y + 2), 'square corner is wall');
  // Blink never picks a spot in a corner (20 seeds).
  for (let seed = 1; seed <= 20; seed++) {
    const g = makeGame(seed);
    g.game.boot(); g.bus.emit(EVENTS.UI_START, {});
    g.game.cheats.skipTo(2);
    g.runUntil(() => g.game.state === 'fighting', 3, 'fighting');
    g.game.cheats.godMode(true);
    const wm = g.game.world;
    g.run(12, () => { const m = wm.mob; if (m && m.state === 'move') { wm.player.x = m.x + 10; wm.player.y = m.y; } });
    for (const e of g.events(EVENTS.MOB_BLINK_END)) {
      assert.ok(inArena(wm.bounds, e.x, e.y, wm.mob?.radius ?? 13), `seed ${seed}: blink landed in a corner (${e.x.toFixed(0)}, ${e.y.toFixed(0)})`);
    }
  }
});

check('stamina', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(true);
  const st = t.game.world.player.stamina;
  assert.equal(st.charges, TUNING.stamina.charges, 'starts full');
  const dodgeNow = () => { t.input.move = { x: 0, y: 1 }; t.press.add('dodge'); t.run(0.4); };
  dodgeNow();
  assert.equal(st.charges, TUNING.stamina.charges - 1, 'dodge spends a charge');
  dodgeNow();
  assert.equal(st.charges, 0, 'second dodge spends the last charge');
  // Empty: a press must be refused. Keep the wait under one regen interval so no charge comes back.
  const before = t.events(EVENTS.PLAYER_DODGE).length;
  t.press.add('dodge');
  t.run(0.3);
  assert.equal(t.events(EVENTS.PLAYER_DODGE).length, before, 'no dodge at 0 charges');
  t.press.clear();
  t.input.move = { x: 0, y: 0 };
  // Regen: empty -> 1 charge after one interval (measured from the last spend), then full after two.
  t.runUntil(() => st.charges === 1, TUNING.stamina.regen + 0.2, 'first charge back');
  t.runUntil(() => st.charges === TUNING.stamina.charges, TUNING.stamina.regen + 0.2, 'full again');
  // Perfect Dodge refunds the charge it spent.
  const t2 = makeGame();
  startFight(t2);
  t2.game.cheats.godMode(false);
  parkPlayerFarFromMob(t2.game.world);
  t2.game.cheats.testSlam(0.5);
  t2.run(0.4);
  t2.input.move = { x: 1, y: 0 };
  t2.press.add('dodge');
  t2.run(0.3);
  assert.equal(t2.events(EVENTS.PLAYER_PERFECT_DODGE).length, 1);
  assert.equal(t2.game.world.player.stamina.charges, TUNING.stamina.charges, 'perfect dodge refunded the charge');
  assert.ok(t.events(EVENTS.PLAYER_STAMINA).length >= 3, 'player:stamina emitted');
});

check('player-combo', () => {
  const t = makeGame();
  startFight(t);
  t.game.cheats.godMode(true);
  const p = t.game.world.player;
  const m = t.game.world.mob;

  // Place player right in front of mob so strike connects
  p.x = m.x - 20;
  p.y = m.y;
  p.face(1, 0);

  // Strike 1 (hits mob)
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.comboStep, 1, 'first strike is step 1');
  assert.equal(p.state, 'strike', 'state is strike');
  assert.ok(p.lastStrikeConnected, 'strike connected with mob');
  t.run(0.30); // wait past cooldown (0.28s) but within window (0.65s)

  // Strike 2 (connected, advances to step 2)
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.comboStep, 2, 'chained strike is step 2');
  assert.equal(p.state, 'strike2', 'state is strike2');
  t.run(0.38); // wait past cooldown (0.35s) but within window (0.65s)

  // Strike 3 Finisher (connected, advances to step 3)
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.comboStep, 3, 'finisher strike is step 3');
  assert.equal(p.state, 'strike3', 'state is strike3');

  // Lockout test: attempt to strike halfway through recovery (0.35s in) -> blocked by cooldown
  t.run(0.35);
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.state, 'idle', 'cannot attack during finisher cooldown');

  // Wait out the rest of the 0.60s finisher cooldown
  t.run(0.30);

  // Whiff test: park far from mob
  parkPlayerFarFromMob(t.game.world);
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.comboStep, 1, 'whiff strike is step 1');
  assert.ok(!p.lastStrikeConnected, 'whiff does not connect');
  t.run(0.20);

  // Second strike after whiff stays at step 1!
  t.press.add('strike');
  t.run(0.05);
  t.press.clear();
  assert.equal(p.comboStep, 1, 'missed attack does not advance combo');
});

let failed = 0;
for (const { name, fn } of checks) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}: ${err?.message ?? err}`); if (process.env.TRACE) console.log(err?.stack);
  }
}
console.log(`sim-test: ${checks.length - failed}/${checks.length} passed${failed ? ` (${failed} failed)` : ''}`);
process.exit(failed ? 1 : 0);
