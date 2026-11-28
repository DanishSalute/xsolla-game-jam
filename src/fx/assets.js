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
