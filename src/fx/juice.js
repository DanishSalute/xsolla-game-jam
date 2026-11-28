// THE event -> effect table (lane B, task 14). Every gameplay moment's look lives here, nowhere else.
// Rows follow docs/architecture/04-gameplay-spec.md §7; numbers in FX_TUNING.juice. Effects go through
// the task 13 toolkit (particles presets, floatText styles, cameraFx trauma/zoom/flash, flash <= 3 Hz).
// Hitstop and slow-mo go through the core clock, so the simulation itself freezes/slows.
import { EVENTS } from '../core/events.js';
import { FX_TUNING } from './tuning.js';
import { LAYERS } from '../core/config.js';
import { PlayerHpTag } from './player-hp-tag.js';

const J = FX_TUNING.juice;
let dmgSide = 1; // alternates damage-number side
const COL = {
  cyan: '#7fe3ff', gold: '#ffe27a', white: '#ffffff', red: '#ff5b6e', dirt: '#8a6a45',
  green: '#8ff08f', purple: '#b36bff', orange: '#ff9a3c', dust: '#d9b87c',
};
const hexNum = (css) => parseInt(css.slice(1), 16);
const NUM = { blue: 0x3c8cff, red: 0xff3c50, gold: 0xffe27a, white: 0xffffff, orange: 0xff9a3c };

/**
 * @param {{ scene: Phaser.Scene, bus: import('../core/events.js').EventBus, clock: import('../core/clock.js').Clock,
 *           game: import('../game/game.js').Game,
 *           toolkit: { particles: import('./particles.js').Particles, floatText: import('./float-text.js').FloatText,
 *                      cameraFx: import('./camera-fx.js').CameraFx },
 *           views: () => import('./views/view-system.js').ViewSystem|null,
 *           post?: import('./post.js').Post|null }} fx
 */
export function installJuice({ scene, bus, clock, game, toolkit, views, post = null }) {
  const PO = FX_TUNING.post;
  const { particles: P, floatText: T, cameraFx: C } = toolkit;
  // Particle presets go through spawn() (not spawn('…') literals) so scripts/check.mjs doesn't read them as bus events.
  const spawn = (preset, x, y, opts) => P.emit(preset, x, y, opts);
  const on = (name, fn) => bus.on(name, fn);
  const mobView = () => views()?.mob ?? null;
  const playerView = () => views()?.player ?? null;
  const slash = makeSlash(scene);
  const hpTag = new PlayerHpTag(scene, game);

  // ---------- player ----------
  on(EVENTS.PLAYER_DODGE, (e) => {
    spawn('dust', e.x, e.y + 4, { count: 6 });
    playerView()?.squash(1.5, 0.6);
  });

  on(EVENTS.PLAYER_PERFECT_DODGE, (e) => {
    const p = J.perfect;
    clock.slowmo(p.slowScale, p.slowTime);
    // No full-screen flash or vignette here (photosensitivity): feedback is the ring, sparks and text on the player.
    C.punchZoom(p.zoom, 0.3);
    spawn('ring', e.x, e.y, { color: COL.cyan, radius: p.ring });
    spawn('sparks', e.x, e.y, { count: p.sparks, color: COL.cyan });
    T.spawn('PERFECT!', e.x, e.y - 18, 'perfect');
    post?.chroma(PO.perfect.chroma, PO.perfect.time);
  });

  on(EVENTS.PLAYER_FOCUS, (e) => {
    const p = game.world.player;
    if (e.full) T.spawn('SKILL READY [K]', p.x, p.y - 30, 'ready');
  });

  on(EVENTS.PLAYER_STRIKE, (e) => {
    const step = e.comboStep ?? 1;
    const ox = e.x + Math.cos(e.angle) * (step === 3 ? 20 : 14);
    const oy = e.y + Math.sin(e.angle) * (step === 3 ? 20 : 14);

    if (step === 1) {
      slash(ox, oy, 24, e.angle, NUM.gold, 1.25, 140, 6, 0.9); // outer bold arc
      slash(ox, oy, 22, e.angle, NUM.white, 1.05, 110, 2.5, 1.0); // inner white core
    } else if (step === 2) {
      // Rising crescent slash
      slash(ox, oy, 28, e.angle, NUM.gold, 1.35, 160, 7, 0.9);
      slash(ox, oy, 25, e.angle, NUM.white, 1.15, 120, 3.0, 1.0);
      T.stack('2 HIT!', 'ready');
      spawn('sparks', ox, oy, { count: 8, color: COL.gold });
    } else if (step === 3) {
      // Heavy charge finisher: piercing blast, clean visual sparks, minimal camera punch
      slash(ox, oy, 36, e.angle, NUM.gold, 1.6, 90, 10, 0.9);
      slash(ox, oy, 32, e.angle, NUM.white, 1.3, 70, 4.0, 1.0);
      C.shake(0.08);
      C.punchZoom(0.02, 0.12);
      spawn('ring', ox, oy, { color: COL.gold, radius: 45 });
      spawn('sparks', ox, oy, { count: 24, color: COL.gold });
      T.stack('FINISHER!', 'big');
    }
  });

  on(EVENTS.PLAYER_SKILL, (e) => {
    spawn('ring', e.x, e.y, { color: COL.gold, radius: J.skillCast.ring });
    spawn('burst', e.x, e.y, { count: 24, color: COL.gold });
  });

  on(EVENTS.PLAYER_SKILL_DENIED, (e) => T.spawn('need 3 Focus', e.x, e.y - 18, 'info'));

  on(EVENTS.PLAYER_HURT, (e) => {
    const h = J.hurt;
    clock.hitstop(h.hitstop);
    C.shake(h.shake);
    // Hit feedback stays on the sprite (no full-screen flash or vignette): red body flash, squash, HP tag.
    spawn('sparks', e.x, e.y, { count: h.sparks, color: COL.red });
    playerView()?.flash(h.flash, NUM.red);
    playerView()?.squash(h.squash[0], h.squash[1]);
    hpTag.show(e.hp, e.maxHp);
    T.spawn(`-${e.damage}`, e.x + FX_TUNING.text.dmgOffset.x, e.y + FX_TUNING.text.dmgOffset.y, 'hurt');
  });

  on(EVENTS.PLAYER_HEAL, (e) => {
    const p = game.world.player;
    if (e.amount >= 10) T.spawn(`+${e.amount}`, p.x, p.y - 14, 'heal');
  });

  on(EVENTS.PLAYER_DEAD, (e) => {
    const d = J.playerDead;
    clock.slowmo(d.slowScale, d.slowTime);
    C.shake(0.6);
    spawn('burst', e.x, e.y, { count: 30, color: COL.red });
    T.spawn('YOU DIED ONCE', e.x, e.y - 22, 'big');
    post?.desaturate(PO.dead.desaturate, PO.dead.time);
  });

  // ---------- mob ----------
  on(EVENTS.MOB_TELEGRAPH, () => mobView()?.squash(J.telegraph.squash[0], J.telegraph.squash[1], Infinity));

  on(EVENTS.MOB_ATTACK, (e) => {
    mobView()?.release();
    if (e.attackKind === 'lunge') C.shake(0.15);
    else if (e.attackKind === 'slam') { C.shake(J.slam.shake); spawn('dust', e.x, e.y, { count: J.slam.dirt, color: COL.dirt }); }
    else if (e.attackKind === 'swipe') {
      const p = game.world.player;
      slash(e.x, e.y, 18, Math.atan2(p.y - e.y, p.x - e.x), NUM.red, 1.1);
    }
  });

  on(EVENTS.MOB_LAND, (e) => {
    mobView()?.squash(1.4, 0.6);
    spawn('ring', e.x, e.y, { color: COL.dust, radius: J.land.ring });
    spawn('dust', e.x, e.y, { count: 10 });
    C.shake(J.land.shake);
  });

  on(EVENTS.MOB_HIT, (e) => {
    const big = e.big;
    const h = big ? J.skillHit : J.strikeHit;
    clock.hitstop(h.hitstop);
    C.shake(h.shake);

    // Anime impact frame: Stark flash on mob (pure white on normal hit, gold on skill)
    mobView()?.flash(big ? 0.18 : h.flash, big ? NUM.gold : NUM.white);

    // Camera punch (no full-screen flash: the gold flash stays on the mob sprite)
    if (big) {
      C.punchZoom(h.zoom, 0.25);
      spawn('ring', e.x, e.y, { color: COL.gold, radius: 60 });
    } else {
      C.punchZoom(0.04, 0.12);
    }

    spawn('sparks', e.x, e.y, { count: h.sparks, color: big ? COL.gold : COL.white });
    const D = FX_TUNING.text.dmgOffset; // off the sprite centre: up and to the side, alternating
    dmgSide = -dmgSide;
    T.spawn(String(e.damage), e.x + dmgSide * D.x + (Math.random() * 2 - 1) * D.jitter, e.y + D.y, big ? 'dmgbig' : 'damage');
  });

  on(EVENTS.MOB_STAGGER, (e) => {
    const m = game.world.mob;
    if (!m) return;
    if (e.reason === 'wall') { C.shake(0.4); spawn('dust', m.x, m.y, { count: 18 }); }
    T.spawn(e.reason === 'wall' ? 'STUNNED!' : 'STAGGERED', m.x, m.y - 26, 'ready');
  });

  on(EVENTS.MOB_PHASE, () => {
    const m = game.world.mob;
    if (!m) return;
    const p = J.phase;
    C.shake(p.shake);
    spawn('ring', m.x, m.y, { color: COL.orange, radius: p.ring });
    spawn('burst', m.x, m.y, { count: 24, color: COL.orange });
    mobView()?.setGlow(hexNum(J.phaseGlow));
    T.spawn('ENRAGED!', m.x, m.y - 30, 'warn');
    post?.vignette(PO.phase.color, PO.phase.vignette, PO.phase.time);
  });

  on(EVENTS.MOB_DOWN, (e) => {
    clock.slowmo(J.mobDown.slowScale, J.mobDown.slowTime);
    spawn('dust', e.x, e.y, { count: 20 });
    T.spawn('DOWN...?', e.x, e.y - 24, 'info');
  });

  on(EVENTS.MOB_RISE, () => {
    const m = game.world.mob;
    if (!m) return;
    spawn('burst', m.x, m.y, { count: 30, color: COL.green });
    mobView()?.release();
    mobView()?.setGlow(hexNum(J.rise.glow));
    C.shake(J.rise.shake);
    T.spawn('IT RISES AGAIN!', m.x, m.y - 30, 'rise');
  });

  on(EVENTS.MOB_BLINK_START, (e) => {
    spawn('shards', e.fromX, e.fromY, { count: 14 });
    spawn('ring', e.toX, e.toY, { color: COL.purple, radius: 20 });
  });
  on(EVENTS.MOB_BLINK_END, (e) => spawn('shards', e.x, e.y, { count: 14 }));

  on(EVENTS.MOB_DEAD, (e) => {
    const d = J.mobDead;
    const m = game.world.mob;
    const color = m?.color ?? COL.white;
    clock.slowmo(d.slowScale, d.slowTime);
    C.flash(NUM.white, 0.25);
    C.shake(0.5);
    spawn('burst', e.x, e.y, { count: d.burst, color });
    spawn('ring', e.x, e.y, { color, radius: d.ring });
  });

  // ---------- round flow ----------
  on(EVENTS.ROUND_INTRO, () => {
    const r = J.roundIntro;
    spawn('dust', r.x, r.y, { count: r.dust });
    C.shake(r.shake);
  });

  // New run: nothing from the last one may linger (trauma, live texts, particles, held effects).
  on(EVENTS.RUN_START, () => {
    P.clear();
    T.clear();
    C.reset();
    post?.clear();
  });

  // ---------- projectiles & hazards ----------
  on(EVENTS.PROJECTILE_END, (e) => {
    if (e.reason === 'landed') spawn('shards', e.x, e.y, { count: J.projectileEnd.shards });
    else if (e.reason !== 'cleared') spawn('puff', e.x, e.y, { count: J.projectileEnd.puff });
  });
  on(EVENTS.HAZARD_SPAWN, (e) => {
    spawn('shards', e.x, e.y, { count: 12 });
    spawn('ring', e.x, e.y, { color: COL.purple, radius: e.radius });
    C.shake(0.2);
  });
}

/** Slash arc helper: dual-pass layered anime crescent sweep. */
function makeSlash(scene) {
  const depth = LAYERS.PARTICLE * FX_TUNING.depth.perLayer + 2;
  return (x, y, radius, angle, color, spread = 0.9, ms = 140, lineWidth = 4, alpha = 0.9) => {
    const g = scene.add.graphics().setDepth(depth);
    scene.tweens.addCounter({
      from: 0, to: 1, duration: ms,
      onUpdate: (tw) => {
        const v = tw.getValue();
        g.clear().lineStyle(lineWidth * (1 - v) + 1, color, (1 - v * 0.7) * alpha);
        g.beginPath();
        g.arc(x, y, radius, angle - spread, angle + spread, false);
        g.strokePath();
      },
      onComplete: () => g.destroy(),
    });
  };
}
