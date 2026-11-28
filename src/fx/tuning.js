// Lane B tunables: effect strengths, particle presets, colours. Starting values in
// docs/architecture/04-gameplay-spec.md §7.

export const FX_TUNING = Object.freeze({
  placeholder: { playerSize: 14, mobSize: 30, alpha: 1 },
  depth: { perLayer: 10000 }, // depth = layer * perLayer + y (y-sort inside a layer)
  // Ground shadow: ellipse at (x, y); shrinks and fades as the body rises (z).
  shadow: { widthMul: 2.0, heightMul: 0.8, alpha: 0.35, zShrink: 0.01, minScale: 0.5 },
  // Invulnerable actors blink between these alphas.
  blink: { hz: 6, low: 0.45 },
  // Telegraph: danger shape fills with t/duration; red + slow blink once locked (max 3 Hz, see DECISIONS.md).
  telegraph: { color: '#ff9a3c', lockColor: '#c23b3b', fillAlpha: 0.45, outlineAlpha: 0.9, lockBlinkHz: 3, lockLow: 0.5 },
  projectile: {
    size: 8, shadowRadius: 5,
    // Flight look (B13). stretch: extra length per px/s of speed (capped); the body thins to keep its area.
    stretch: 0.004, maxStretch: 0.6,
    // Afterimage trail: one ghost every `trailEvery` s, fading over `trailLife` s; pooled (trailPool max).
    trailEvery: 0.03, trailLife: 0.2, trailAlpha: 0.55, trailScale: 0.6, trailPool: 120,
    // Additive glow halo behind the body.
    glowScale: 1.9, glowAlpha: 0.45, glowPulseHz: 6, glowPulse: 0.15,
    // Per sprite: wobble = jelly squash (amp, hz), spin = rad/s, face = rotate to the flight direction,
    // glow = halo colour (null = none), trail = ghost tint.
    looks: {
      'projectile.bubble': { wobbleAmp: 0.18, wobbleHz: 9, spin: 0, face: false, glow: '#7ff5ec', trail: '#7ff5ec' },
      'projectile.magicBall': { wobbleAmp: 0, wobbleHz: 0, spin: 0, face: true, glow: '#c070ff', trail: '#d9a0ff' },
      'projectile.potion': { wobbleAmp: 0, wobbleHz: 0, spin: 11, face: false, glow: '#8cff6a', trail: '#8cff6a' },
    },
  },
  hazard: { fadeFrac: 0.25, alpha: 0.5 },
  // Arena dressing (task 12b).
  gate: { w: 56, h: 40, openTime: 0.35, holdOpen: 0.8, closeTime: 0.35, color: '#1b2140', frame: '#4a4d5c' },
  // Pit map art (assets/sprites/arena-pit.png, manifest key 'arena.pit'): drawn at (x, y) so its sand floor
  // lines up with WORLD.ARENA. portcullis = the gate bars in image px; braziers = flame spots in world px.
  pitArt: {
    key: 'arena.pit', x: -42, y: -54,
    portcullis: { x: 265, y: 63, w: 35, h: 33 },
    braziers: [[198, 253], [282, 253]],
  },
  crowd: {
    // rowY / rowY + jitterY = the feet of the back / front row (spectators are ~21 px tall, drawn in crowd-art.js).
    count: 34, rowY: 47, jitterY: 8, margin: 26, gateClear: 44,
    // Seats on the pit art's stands, all around the floor: [x0, x1, feetY, count] (a count of 1 sits at x0).
    // Used when the arena art is loaded; the row layout above is the fallback for the code-drawn pit.
    seats: [
      [6, 150, 19, 8], [18, 146, 33, 7], [330, 474, 19, 8], [334, 462, 33, 7], // top stands, either side of the gate
      [10, 10, 100, 1], [10, 10, 135, 1], [10, 10, 170, 1], [10, 10, 205, 1], // left side
      [470, 470, 100, 1], [470, 470, 135, 1], [470, 470, 170, 1], [470, 470, 205, 1], // right side
      [8, 104, 267, 5], [376, 472, 267, 5], // bottom stands
    ],
    idleBob: 1, idleHz: 0.6, waveEvery: 3, waveFrac: 0.18, // idle: gentle bob; every 4th figure waves 18% of each 3 s
    cheerBob: 5, cheerHz: 2.2, cheerFlipHz: 4.4, cheerTime: 0.9, // arms flip twice per jump
    gasp: { lean: 3, time: 0.5 },
  },
  // Map per round index (src/fx/views/arena-view.js): 'meadow' = grass field, 'pit' = the stone gladiator arena.
  // A change between rounds plays the glitch transition (src/fx/glitch.js). Past the list, the last map stays.
  maps: ['meadow', 'pit', 'pit'],
  // Glitch: total seconds, delay after the mob dies before it starts, step time between scrambles,
  // max horizontal shift in px, extra slices and blocks at full strength.
  glitch: { time: 0.8, delay: 0.3, step: 0.07, maxShift: 36, slices: 9, blocks: 14 },
  // Effect toolkit (task 13). Particle presets: emitter config + default count. Ring is a pooled shape.
  particles: {
    maxAlive: 160,
    presets: {
      sparks: { count: 12, speed: [60, 170], life: [250, 480], scale: [1.1, 0], gravityY: 220, tint: ['#fff4c2', '#ffe27a', '#ff9a3c'] },
      dust: { count: 8, speed: [15, 55], life: [380, 700], scale: [1.4, 0.4], alpha: [0.7, 0], gravityY: -10, tint: ['#d9b87c', '#7a5232'] },
      burst: { count: 30, speed: [50, 200], life: [350, 650], scale: [1.6, 0], gravityY: 60, tint: ['#ffffff'] },
      puff: { count: 5, speed: [10, 40], life: [250, 420], scale: [1.2, 0.2], alpha: [0.8, 0], gravityY: 0, tint: ['#f1e9d2'] },
      shards: { count: 10, speed: [60, 190], life: [400, 700], scale: [1.4, 0.6], gravityY: 340, tint: ['#9b6bff', '#7fe3ff'] },
    },
    ring: { pool: 6, life: 0.35, from: 0.2, to: 1, width: 2, color: '#7fe3ff', radius: 30 },
  },
  text: {
    pool: 24, rise: 26, life: 0.8, font: 'monospace',
    // B16: combo callouts pinned to the left arena margin (world px), stacked downward; damage numbers offset from sprite.
    stack: { x: 30, y: 96, gap: 18, max: 3, life: 1.1, pop: 1.8, popTime: 0.18 },
    dmgOffset: { x: 16, y: -26, jitter: 8, scale: 0.8 },
    styles: {
      damage: { size: 8, color: '#ffffff' },
      dmgbig: { size: 11, color: '#ffe27a' },
      big: { size: 16, color: '#ffe27a' },
      perfect: { size: 14, color: '#7fe3ff' },
      ready: { size: 12, color: '#ffe27a' },
      hurt: { size: 10, color: '#ff5b6e' },
      heal: { size: 10, color: '#8ff08f' },
      info: { size: 8, color: '#cfd6e6' },
      warn: { size: 12, color: '#ff9a3c' },
      rise: { size: 12, color: '#8ff08f' },
    },
  },
  camera: {
    shake: { maxOffset: 12, decay: 1.6, freq: 38 }, // trauma 0..1 -> offset = maxOffset * trauma^2
    zoom: { maxPunch: 0.15 },
    flash: { minGap: 0.34 }, // seconds: merges flashes so they never exceed 3 Hz
  },
  // Player HP tag above the sprite after a hit (player-hp-tag.js). Replaces the full-screen hurt flash.
  hpTag: { time: 1.2, fade: 0.3, drain: 6, w: 24, h: 3, offsetY: 26, fontSize: 8, lowFrac: 0.3,
    color: '#8ff08f', lowColor: '#ff5b6e', lossColor: '#ffffff', textColor: '#ffffff' },
  // Post pass (task 20): camera filters. Strengths are capped; effects ease in and out, never blink.
  post: { maxVignette: 0.6, vignetteScale: 0.5, easeIn: 0.08, vignetteRadius: 0.7, barrel: 0.12, perfect: { chroma: 0.5, time: 0.4, vignette: 0.4, color: '#7fe3ff' },
    hurt: { vignette: 0.5, time: 0.4, color: '#c23b3b' }, dead: { desaturate: 0.8, time: 1.0 }, phase: { vignette: 0.3, time: 0.3, color: '#ff9a3c' } },
  // Phase-2 look (task B1): tint used when a mob has no <sprite>.p2 texture. Per mob id, else `default`.
  phase2Tint: { slime: '#ff7a5c', zombie: '#9be36a', witch: '#ff6bd6', default: '#ff9a3c' },
  // Sprite animation (task B2): state -> manifest anim name, with ordered fallbacks. First existing one plays.
  // Anim keys are '<spriteKey>:<name>' (assets.js createAnims). Unknown / missing -> static frame.
  anims: {
    player: { idle: ['idle'], move: ['move', 'idle'], dodge: ['dodge', 'move', 'idle'], strike: ['strike', 'idle'],
      strike2: ['strike2', 'strike', 'idle'], strike3: ['strike3', 'strike', 'idle'],
      skill: ['skill', 'strike', 'idle'], hurt: ['hurt', 'idle'], dead: ['dead', 'hurt', 'idle'] },
    mob: { intro: ['idle'], move: ['move', 'idle'], telegraph: ['telegraph', 'idle'], locked: ['telegraph', 'idle'],
      active: ['attack', 'telegraph', 'idle'], recover: ['recover', 'idle'], stagger: ['stagger', 'idle'], roar: ['roar', 'idle'],
      down: ['dead', 'stagger', 'idle'], dead: ['dead', 'idle'], blink: ['blink', 'move', 'idle'] },
  },
  // Squash & stretch eases back to 1 at this rate (per second).
  squashRecover: 14,
  // Juice table numbers (src/fx/juice.js). Times in real seconds, shake 0..1.
  juice: {
    perfect: { slowScale: 0.2, slowTime: 0.4, ring: 34, sparks: 20, pulse: 0.25, zoom: 0.04 },
    strikeHit: { hitstop: 0.08, sparks: 14, shake: 0.16, flash: 0.08 },
    skillHit: { hitstop: 0.20, sparks: 36, shake: 0.7, zoom: 0.15, pulse: 0.5 },
    skillCast: { ring: 100 },
    hurt: { hitstop: 0.10, sparks: 16, shake: 0.5, pulse: 0.4, flash: 0.22, squash: [1.3, 0.75] },
    land: { shake: 0.25, ring: 40 },
    slam: { shake: 0.3, dirt: 24 },
    phase: { shake: 0.5, ring: 120, pulse: 0.3 },
    mobDead: { slowScale: 0.3, slowTime: 0.7, burst: 50, ring: 90, pulse: 0.5 },
    mobDown: { slowScale: 0.4, slowTime: 0.6 },
    playerDead: { slowScale: 0.2, slowTime: 1.0, pulse: 0.5 },
    telegraph: { squash: [1.15, 0.85] },
    phaseGlow: '#ff9a3c',
    rise: { glow: '#8fb36a', shake: 0.3, sparks: 16 },
    roundIntro: { dust: 20, shake: 0.2, x: 240, y: 58 },
    projectileEnd: { puff: 4, shards: 10 },
  },
  // Ambient VFX (B14): drifting leaves + wind streaks under the actors. Speeds px/s, sizes px, angles rad.
  ambient: {
    leaves: 14, streaks: 5, depthOffset: 9000, // depth = DECAL layer + offset: above floor, below shadows/actors
    leafColors: ['#d98a2b', '#c4642a', '#8fb36a', '#5f8f3e', '#e0b94a'],
    leafSpeed: [14, 34], leafSize: [1.6, 3.2], leafAlpha: [0.55, 0.9], leafSpin: [-3, 3],
    sway: [6, 14], swayHz: [0.5, 1.4], fall: [3, 9], // lateral wobble amplitude (px/s), frequency, downward drift
    windSpeed: [70, 130], windLen: [18, 44], windAlpha: [0.07, 0.16], windColor: '#f2e6c0',
    gust: { hz: 0.12, amount: 0.5 }, // slow global speed pulse so the wind breathes
  },
});
