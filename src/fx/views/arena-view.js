// Arena view (lane B): the painted gladiator pit (assets/sprites/arena-pit.png, FX_TUNING.pitArt) with
// flickering braziers; falls back to a code-drawn pit (stone wall, torches, sand tiles) if the art is
// missing. Plus the gate and the crowd. The gate and crowd react to bus events only (no new events, nothing written to game.world).
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../../core/config.js';
import { EVENTS } from '../../core/events.js';
import { FX_TUNING } from '../tuning.js';
import { Gate } from './gate.js';
import { Crowd } from './crowd.js';
import { MEADOW, ensureMeadow } from './meadow-art.js';
import { Glitch } from '../glitch.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const TILE = 16;
/** Map name for a round index (FX_TUNING.maps; the last one stays after the list ends). */
const mapFor = (i) => FX_TUNING.maps[Math.min(i, FX_TUNING.maps.length - 1)];

export class ArenaView {
  /** @param {Phaser.Scene} scene @param {import('../../core/events.js').EventBus} bus */
  constructor(scene, bus) {
    const a = WORLD.ARENA;
    const d = (layer, y) => layer * FX_TUNING.depth.perLayer + y;
    const P = FX_TUNING.pitArt;
    this.art = scene.textures.exists(P.key);
    if (this.art) {
      // Painted arena (lane C art): night backdrop behind it, sand floor lined up with WORLD.ARENA.
      this.g = scene.add.graphics().setDepth(d(LAYERS.FLOOR, 0));
      this.g.fillStyle(hex(PALETTE.ink), 1).fillRect(0, 0, WORLD.W, WORLD.H);
      this.pitImg = scene.add.image(P.x, P.y, P.key, 0).setOrigin(0).setDepth(d(LAYERS.FLOOR, 0) + 0.5);
      // Flicker flames over the painted braziers (flicker in update()).
      this.torches = P.braziers.map(([x, y]) => scene.add.circle(x, y, 2.5, 0xffd27a, 0.7).setDepth(d(LAYERS.FLOOR, 2)));
    } else {
      this.g = this.drawPit(scene, d(LAYERS.FLOOR, 0));
      // Torches on the wall (flicker in update()).
      this.torches = [0.12, 0.3, 0.7, 0.88].map((f) => {
        const x = Math.round(WORLD.W * f);
        this.g.fillStyle(0x3b2a20, 1).fillRect(x - 1, 14, 3, 9);
        return scene.add.circle(x, 12, 3.5, 0xff9a3c, 1).setDepth(d(LAYERS.FLOOR, 2));
      });
    }
    this.glow = this.torches.map((t) => scene.add.circle(t.x, t.y, 13, 0xff9a3c, 0.15).setDepth(d(LAYERS.FLOOR, 1)));
    this.time = 0;

    this.gate = new Gate(scene);
    this.crowd = new Crowd(scene);

    // Meadow map (round 1): a pre-drawn texture plus an animated waterfall; the stone pit above is the other map.
    ensureMeadow(scene);
    const f = MEADOW.fall;
    this.meadow = [
      scene.add.image(0, 0, MEADOW.key).setOrigin(0).setDepth(d(LAYERS.FLOOR, 0)),
      scene.add.tileSprite(f.x, f.y, f.w, f.h, MEADOW.waterKey).setOrigin(0).setDepth(d(LAYERS.FLOOR, 1)),
    ];
    this.fall = this.meadow[1];
    this.glitch = new Glitch(scene);
    /** Glitch waiting to start: { left: seconds, map } */
    this.pending = null;
    this.map = null;
    this.setMap(mapFor(0));

    this.offs = [
      bus.on(EVENTS.RUN_START, () => { this.pending = null; this.setMap(mapFor(0)); this.gate.reset(); this.crowd.resume(); }),
      bus.on(EVENTS.ROUND_INTRO, (e) => {
        if (!this.glitch.active) { this.pending = null; this.setMap(mapFor(e?.index ?? 0)); } // safety net (cheats, restarts)
        this.gate.open(); this.crowd.resume(); this.crowd.cheer();
      }),
      bus.on(EVENTS.ROUND_CLEAR, (e) => {
        this.crowd.resume(); this.crowd.cheer();
        const next = mapFor((e?.index ?? 0) + 1);
        if (next !== this.map) this.pending = { left: FX_TUNING.glitch.delay, map: next }; // glitch into the next map
      }),
      bus.on(EVENTS.MOB_PHASE, () => this.crowd.cheer()),
      bus.on(EVENTS.PLAYER_PERFECT_DODGE, () => this.crowd.cheer()),
      bus.on(EVENTS.MOB_HIT, (e) => { if (e?.big) this.crowd.cheer(); }),
      bus.on(EVENTS.MOB_STAGGER, (e) => { if (e?.reason === 'wall') this.crowd.cheer(); }),
      bus.on(EVENTS.PLAYER_HURT, () => this.crowd.gasp()),
      bus.on(EVENTS.MOB_DOWN, () => this.crowd.silence()),
      bus.on(EVENTS.MOB_RISE, () => this.crowd.resume()),
    ];
  }

  /** Show one map and hide the other: 'meadow' (grass field, cave gate, no stands) or 'pit' (stone arena, torches, crowd). */
  setMap(name) {
    if (name === this.map) return;
    this.map = name;
    const pit = name === 'pit';
    this.g.setVisible(pit);
    this.pitImg?.setVisible(pit);
    this.gate.setArt(pit);
    for (const t of this.torches) t.setVisible(pit);
    for (const t of this.glow) t.setVisible(pit);
    for (const o of this.meadow) o.setVisible(!pit);
    this.crowd.setVisible(pit);
    if (pit) this.gate.setStyle(FX_TUNING.gate.frame, FX_TUNING.gate.color);
    else this.gate.setStyle(MEADOW.gate.frame, MEADOW.gate.door);
  }

  /** Night sky, stone-brick wall, sand tiles, rim. Drawn once. */
  drawPit(scene, depth) {
    const a = WORLD.ARENA;
    const g = scene.add.graphics().setDepth(depth);
    g.fillStyle(hex(PALETTE.night), 1).fillRect(0, 0, WORLD.W, WORLD.H);
    g.fillStyle(0x2b2f3d, 1).fillRect(0, 6, WORLD.W, a.y - 6);
    for (let row = 0; row * 8 + 6 < a.y; row++) {
      const y = 6 + row * 8;
      const off = row % 2 ? 8 : 0;
      for (let x = -off; x < WORLD.W; x += 16) g.fillStyle(row % 3 === 0 ? 0x5b6070 : 0x6b6f80, 1).fillRect(x + 1, y + 1, 14, 6);
    }
    g.fillStyle(0x0e0f17, 1).fillRect(0, a.y - 3, WORLD.W, 3);
    g.fillStyle(0x6e5534, 1).fillRect(a.x - 4, a.y, a.w + 8, a.h + 4);
    for (let y = a.y; y < a.y + a.h; y += TILE) {
      for (let x = a.x; x < a.x + a.w; x += TILE) {
        const even = ((x - a.x) / TILE + (y - a.y) / TILE) % 2 === 0;
        g.fillStyle(even ? hex(PALETTE.sand) : 0xd1ad70, 1)
          .fillRect(x, y, Math.min(TILE, a.x + a.w - x), Math.min(TILE, a.y + a.h - y));
      }
    }
    const rng = new Phaser.Math.RandomDataGenerator(['arena']);
    for (let i = 0; i < 40; i++) {
      g.fillStyle(rng.pick([0xb8935a, 0xe8cf9a, 0xa88550]), 1)
        .fillRect(Math.round(rng.between(a.x + 2, a.x + a.w - 4)), Math.round(rng.between(a.y + 2, a.y + a.h - 4)), 2, 1);
    }
    return g;
  }

  /** @param {number} dt real seconds */
  update(dt) {
    this.time += dt;
    if (this.pending && (this.pending.left -= dt) <= 0) {
      const { map } = this.pending;
      this.pending = null;
      this.glitch.start(() => this.setMap(map));
    }
    this.glitch.update(dt);
    if (this.map === 'pit') {
      this.torches.forEach((t, i) => {
        const f = 0.8 + 0.2 * Math.sin(this.time * 13 + i * 2.1) + 0.1 * Math.sin(this.time * 31 + i);
        t.setScale(f);
        this.glow[i].setScale(f).setAlpha(0.12 + 0.06 * f);
      });
    } else {
      this.fall.tilePositionY -= dt * 28; // waterfall flows down
    }
    this.gate.update(dt);
    this.crowd.update(dt);
  }

  destroy() {
    for (const off of this.offs) off();
    this.offs.length = 0;
    this.crowd.destroy();
    this.gate.destroy();
    this.glitch.destroy();
    for (const o of this.meadow) o.destroy();
    for (const t of this.torches) t.destroy();
    for (const t of this.glow) t.destroy();
    this.pitImg?.destroy();
    this.g.destroy();
  }
}
