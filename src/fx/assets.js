// Asset helpers (lane B). The manifest (assets/manifest.json, lane C) is optional: with no manifest
// or a missing texture, views draw a coloured placeholder quad (architecture README rule 8).

/**
 * Queue every sprite sheet in the manifest. Call from Scene.preload().
 * @param {Phaser.Scene} scene
 * @param {{ sprites?: Record<string, { src: string, frameW: number, frameH: number }> }|null} manifest
 */
export function queueManifest(scene, manifest) {
  if (!manifest?.sprites) return;
  for (const [key, s] of Object.entries(manifest.sprites)) {
    scene.load.spritesheet(key, `assets/${s.src}`, { frameWidth: s.frameW, frameHeight: s.frameH });
  }
}

/**
 * Create the animations named '<spriteKey>:<anim>' (e.g. 'mob.slime:telegraph'). Call from Scene.create().
 * @param {Phaser.Scene} scene
 * @param {{ sprites?: Record<string, { anims?: Record<string, { frames: number[], fps: number, loop?: boolean }> }> }|null} manifest
 */
export function createAnims(scene, manifest) {
  if (!manifest?.sprites) return;
  for (const [key, s] of Object.entries(manifest.sprites)) {
    if (!scene.textures.exists(key)) continue;
    for (const [name, a] of Object.entries(s.anims ?? {})) {
      const animKey = `${key}:${name}`;
      if (scene.anims.exists(animKey)) continue;
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(key, { frames: a.frames }),
        frameRate: a.fps,
        repeat: a.loop === false ? 0 : -1,
      });
    }
  }
}

/** @param {Phaser.Scene} scene @param {string} key @returns {boolean} false → draw a placeholder */
export function hasTexture(scene, key) {
  return !!key && scene.textures.exists(key);
}

// ---------- placeholder art (drawn in code until lane C's sprites exist) ----------
// Each texture faces right; views flip it. Keys: 'ph.player', 'ph.mob.<id>', 'px' (1 white pixel for particles).

const INK = 0x0e0f17;

/** @param {Phaser.Scene} scene */
export function makePlaceholderTextures(scene) {
  const make = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  const eye = (g, x, y, r = 2) => {
    g.fillStyle(0xffffff, 1); g.fillCircle(x, y, r + 1);
    g.fillStyle(INK, 1); g.fillCircle(x + 1, y, r - 0.5);
  };

  make('px', 2, 2, (g) => { g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 2, 2); });

  // Player: small gladiator with a helmet crest and a sword nub.
  make('ph.player', 20, 20, (g) => {
    g.fillStyle(INK, 1); g.fillEllipse(10, 11, 16, 16);
    g.fillStyle(0xf1e9d2, 1); g.fillEllipse(10, 11, 14, 14);
    g.fillStyle(0xc23b3b, 1); g.fillRect(6, 2, 7, 3);            // crest
    g.fillStyle(0x6b6f80, 1); g.fillRect(4, 5, 12, 4);           // helmet
    g.fillStyle(INK, 1); g.fillRect(12, 9, 3, 2);                 // visor slit
    g.fillStyle(0xd9b87c, 1); g.fillRect(15, 12, 5, 2);           // sword
  });

  // Slime: glossy dome.
  make('ph.mob.slime', 40, 32, (g) => {
    g.fillStyle(INK, 1); g.fillEllipse(20, 19, 38, 26); g.fillRect(1, 19, 38, 11);
    g.fillStyle(0x5fd35f, 1); g.fillEllipse(20, 19, 35, 23); g.fillRect(3, 19, 34, 9);
    g.fillStyle(0x8ff08f, 1); g.fillEllipse(13, 12, 9, 5);       // shine
    eye(g, 17, 18); eye(g, 27, 18);
  });

  // Zombie: hunched, square, arms forward.
  make('ph.mob.zombie', 34, 38, (g) => {
    g.fillStyle(INK, 1); g.fillRect(6, 4, 22, 32); g.fillRect(24, 18, 10, 6);
    g.fillStyle(0x8fb36a, 1); g.fillRect(8, 6, 18, 28);
    g.fillStyle(0x5e7a44, 1); g.fillRect(8, 22, 18, 12);         // torn shirt
    g.fillStyle(0x8fb36a, 1); g.fillRect(25, 19, 8, 4);          // arm
    g.fillStyle(0x3b2a20, 1); g.fillRect(8, 6, 18, 4);           // hair
    eye(g, 15, 14, 2); eye(g, 22, 14, 2);
  });

  // Witch: robe + pointy hat.
  make('ph.mob.witch', 32, 44, (g) => {
    g.fillStyle(INK, 1); g.fillTriangle(16, 0, 4, 18, 28, 18); g.fillRect(2, 16, 28, 4); g.fillEllipse(16, 32, 24, 24);
    g.fillStyle(0x2a1f3d, 1); g.fillTriangle(16, 2, 7, 17, 25, 17); g.fillRect(4, 17, 24, 2);  // hat
    g.fillStyle(0xb38cff, 1); g.fillEllipse(16, 32, 21, 21);                                  // robe
    g.fillStyle(0xd7f0c9, 1); g.fillRect(10, 20, 12, 7);                                      // face
    eye(g, 13, 23, 1.5); eye(g, 19, 23, 1.5);
  });

  // Projectiles under their manifest keys, so ProjectileViews uses them until real sprites exist.
  make('projectile.bubble', 12, 12, (g) => {
    g.fillStyle(0x8fd3ff, 0.9); g.fillCircle(6, 6, 5.5);
    g.lineStyle(1, 0xe8f7ff, 1); g.strokeCircle(6, 6, 5);
    g.fillStyle(0xffffff, 1); g.fillCircle(4, 4, 1.5);
  });
  make('projectile.magicBall', 12, 12, (g) => {
    g.fillStyle(0x5a2a7a, 1); g.fillCircle(6, 6, 6);
    g.fillStyle(0xb36bff, 1); g.fillCircle(6, 6, 4.5);
    g.fillStyle(0xf3e2ff, 1); g.fillCircle(5, 5, 2);
  });

  // Any other mob id: a coloured round body with eyes.
  make('ph.mob.default', 32, 32, (g) => {
    g.fillStyle(INK, 1); g.fillCircle(16, 16, 15);
    g.fillStyle(0xcccccc, 1); g.fillCircle(16, 16, 13);
    eye(g, 13, 14); eye(g, 21, 14);
  });
}
