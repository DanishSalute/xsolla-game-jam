// THE event -> effect table (lane B). Every gameplay moment's look lives here, nowhere else.
// Rows follow docs/architecture/04-gameplay-spec.md §7; numbers in fx/tuning.js (FX_TUNING.juice).
// Hitstop and slow-mo go through the core clock, so the simulation itself freezes/slows.
import { EVENTS } from '../core/events.js';
import { FX_TUNING } from './tuning.js';

const J = FX_TUNING.juice;
const C = {
  cyan: 0x7fe3ff, gold: 0xffe27a, white: 0xffffff, red: 0xff5b6e, dust: 0xb8a07a,
  dirt: 0x8a6a45, green: 0x8ff08f, purple: 0xb36bff, orange: 0xff9a3c, blue: 0x3c8cff,
};
const hexNum = (css) => parseInt(css.replace('#', ''), 16);

/**
 * @param {{ bus: import('../core/events.js').EventBus, clock: import('../core/clock.js').Clock,
 *           game: import('../game/game.js').Game, particles: import('./particles.js').Particles,
 *           text: import('./float-text.js').FloatText, cam: import('./camera-fx.js').CameraFx,
 *           views: () => import('./views/view-system.js').ViewSystem|null }} fx
 */
export function installJuice({ bus, clock, game, particles, text, cam, views }) {
  const on = (name, fn) => bus.on(name, fn);
  const mobView = () => views()?.mob ?? null;
  const playerView = () => views()?.player ?? null;

  // ---------- player ----------
  on(EVENTS.PLAYER_DODGE, (e) => {
    particles.burst(e.x, e.y + 4, C.dust, 6, 0.6);
    playerView()?.squash(1.5, 0.6);
  });

  on(EVENTS.PLAYER_PERFECT_DODGE, (e) => {
    const p = J.perfect;
    clock.slowmo(p.slowScale, p.slowTime);
    cam.pulse(C.blue, p.pulse, p.slowTime * 1000);
    cam.punchZoom(p.zoom, 300);
    particles.ring(e.x, e.y, C.cyan, p.ring, 450);
    particles.burst(e.x, e.y, C.cyan, p.sparks, 1.6);
    text.spawn('PERFECT!', e.x, e.y - 18, { size: 12, color: '#7fe3ff', ms: 900 });
  });

  on(EVENTS.PLAYER_FOCUS, (e) => {
    if (e.full) text.spawn('SKILL READY [K]', game.world.player.x, game.world.player.y - 30, { size: 8, color: '#ffe27a', ms: 1100 });
  });

  on(EVENTS.PLAYER_STRIKE, (e) => {
    particles.arc(e.x + Math.cos(e.angle) * 10, e.y + Math.sin(e.angle) * 10, 14, e.angle, C.white, 140);
  });

  on(EVENTS.PLAYER_SKILL, (e) => {
    particles.ring(e.x, e.y, C.gold, J.skillCast.ring, 500, 5);
    particles.ring(e.x, e.y, C.white, J.skillCast.ring * 0.6, 350);
  });

  on(EVENTS.PLAYER_SKILL_DENIED, (e) => {
    text.spawn('need 3 Focus', e.x, e.y - 18, { size: 7, color: '#8892a8', ms: 600, pop: 1 });
  });

  on(EVENTS.PLAYER_HURT, (e) => {
    const h = J.hurt;
    clock.hitstop(h.hitstop);
    cam.shake(h.shake, 220);
    cam.pulse(C.red, h.pulse, 350);
    particles.burst(e.x, e.y, C.red, h.sparks, 1.2);
    playerView()?.flash(0.12, C.red);
    text.spawn(`-${e.damage}`, e.x, e.y - 14, { size: 9, color: '#ff5b6e' });
  });

  on(EVENTS.PLAYER_HEAL, (e) => {
    const p = game.world.player;
    if (e.amount >= 10) text.spawn(`+${e.amount}`, p.x, p.y - 14, { size: 9, color: '#8ff08f' });
  });

  on(EVENTS.PLAYER_DEAD, (e) => {
    const d = J.playerDead;
    clock.slowmo(d.slowScale, d.slowTime);
    cam.pulse(C.red, d.pulse, 900);
    particles.burst(e.x, e.y, C.red, 30, 1.4);
    text.spawn('YOU DIED ONCE', e.x, e.y - 22, { size: 12, color: '#ff5b6e', ms: 1400 });
  });

  // ---------- mob ----------
  on(EVENTS.MOB_TELEGRAPH, () => mobView()?.squash(1.15, 0.85));

  on(EVENTS.MOB_ATTACK, (e) => {
    if (e.attackKind === 'lunge') cam.shake(0.15, 150);
    if (e.attackKind === 'slam' || e.attackKind === 'swipe') {
      const tel = e; // slam lands where the mob now is; swipe hits in front
      if (e.attackKind === 'slam') { cam.shake(J.slam.shake, 200); particles.burst(tel.x, tel.y, C.dirt, J.slam.dirt, 1.4); }
      else particles.arc(e.x, e.y, 18, Math.atan2(game.world.player.y - e.y, game.world.player.x - e.x), C.red, 160, 1.1);
    }
  });

  on(EVENTS.MOB_LAND, (e) => {
    mobView()?.squash(1.4, 0.6);
    particles.ring(e.x, e.y, C.dust, J.land.ring, 350);
    cam.shake(J.land.shake, 160);
  });

  on(EVENTS.MOB_HIT, (e) => {
    const big = e.big;
    const h = big ? J.skillHit : J.strikeHit;
    clock.hitstop(h.hitstop);
    cam.shake(h.shake, big ? 320 : 120);
    mobView()?.flash(big ? 0.18 : h.flash ?? 0.1, big ? C.gold : C.white);
    particles.burst(e.x, e.y, big ? C.gold : C.white, h.sparks, big ? 2.2 : 1.2);
    if (big) { cam.punchZoom(h.zoom, 300); cam.pulse(C.gold, h.pulse, 260); }
    text.spawn(String(e.damage), e.x + (Math.random() * 16 - 8), e.y - 20, { size: big ? 16 : 9, color: big ? '#ffe27a' : '#ffffff' });
  });

  on(EVENTS.MOB_STAGGER, (e) => {
    const m = game.world.mob;
    if (!m) return;
    if (e.reason === 'wall') { cam.shake(0.4, 220); particles.burst(m.x, m.y, C.dust, 18, 1.2); }
    text.spawn(e.reason === 'wall' ? 'STUNNED!' : 'STAGGERED', m.x, m.y - 26, { size: 8, color: '#ffe27a', ms: 900 });
  });

  on(EVENTS.MOB_PHASE, () => {
    const m = game.world.mob;
    if (!m) return;
    const p = J.phase;
    cam.shake(p.shake, 400);
    cam.pulse(C.orange, p.pulse, 400);
    particles.ring(m.x, m.y, C.orange, p.ring, 600, 5);
    text.spawn('ENRAGED!', m.x, m.y - 30, { size: 12, color: '#ff9a3c', ms: 1200 });
  });

  on(EVENTS.MOB_DOWN, (e) => {
    clock.slowmo(J.mobDown.slowScale, J.mobDown.slowTime);
    particles.burst(e.x, e.y, C.dust, 20, 1);
    text.spawn('DOWN...?', e.x, e.y - 24, { size: 10, color: '#cfd6e6', ms: 1200 });
  });

  on(EVENTS.MOB_RISE, () => {
    const m = game.world.mob;
    if (!m) return;
    particles.burst(m.x, m.y, C.green, 30, 1.2);
    text.spawn('IT RISES AGAIN!', m.x, m.y - 30, { size: 11, color: '#8ff08f', ms: 1300 });
  });

  on(EVENTS.MOB_BLINK_START, (e) => {
    particles.burst(e.fromX, e.fromY, C.purple, 16, 1);
    particles.ring(e.toX, e.toY, C.purple, 20, e.duration * 1000);
  });
  on(EVENTS.MOB_BLINK_END, (e) => particles.burst(e.x, e.y, C.purple, 16, 1.2));

  on(EVENTS.MOB_DEAD, (e) => {
    const d = J.mobDead;
    const m = game.world.mob;
    const color = m ? hexNum(m.color) : C.white;
    clock.slowmo(d.slowScale, d.slowTime);
    cam.pulse(C.white, d.pulse, 300);
    cam.shake(0.5, 300);
    particles.burst(e.x, e.y, color, d.burst, 2);
    particles.ring(e.x, e.y, color, d.ring, 600, 5);
  });

  // ---------- projectiles & hazards ----------
  on(EVENTS.PROJECTILE_END, (e) => {
    if (e.reason === 'hit' || e.reason === 'cleared') particles.burst(e.x, e.y, C.cyan, 5, 0.6);
  });
  on(EVENTS.HAZARD_SPAWN, (e) => {
    particles.burst(e.x, e.y, C.purple, 14, 1.3);
    particles.ring(e.x, e.y, C.purple, e.radius, 300);
    cam.shake(0.2, 150);
  });
}
