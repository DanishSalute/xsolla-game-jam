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
  projectile: { size: 8, shadowRadius: 5 },
  hazard: { fadeFrac: 0.25, alpha: 0.5 },
  // Arena dressing (task 12b).
  gate: { w: 56, h: 40, openTime: 0.35, holdOpen: 0.8, closeTime: 0.35, color: '#1b2140', frame: '#4a4d5c' },
  crowd: {
    count: 36, size: 8, rowY: 34, jitterY: 8, margin: 34, gateClear: 40,
    idleBob: 1.5, idleHz: 0.6, cheerBob: 7, cheerHz: 2.2, cheerTime: 0.9,
    gasp: { lean: 3, time: 0.5 },
    colors: ['#d9b87c', '#c23b3b', '#5f8f3e', '#9b6bff', '#ff9a3c', '#f1e9d2'],
  },
  // Squash & stretch eases back to 1 at this rate (per second).
  squashRecover: 14,
  // Juice table numbers (src/fx/juice.js). Times in real seconds, shake 0..1.
  juice: {
    perfect: { slowScale: 0.2, slowTime: 0.4, ring: 34, sparks: 20, pulse: 0.25, zoom: 0.04 },
    strikeHit: { hitstop: 0.05, sparks: 8, shake: 0.08, flash: 0.1 },
    skillHit: { hitstop: 0.16, sparks: 30, shake: 0.6, zoom: 0.12, pulse: 0.45 },
    skillCast: { ring: 85 },
    hurt: { hitstop: 0.08, sparks: 14, shake: 0.45, pulse: 0.35 },
    land: { shake: 0.25, ring: 40 },
    slam: { shake: 0.3, dirt: 24 },
    phase: { shake: 0.5, ring: 120, pulse: 0.3 },
    mobDead: { slowScale: 0.3, slowTime: 0.7, burst: 50, ring: 90, pulse: 0.5 },
    mobDown: { slowScale: 0.4, slowTime: 0.6 },
    playerDead: { slowScale: 0.2, slowTime: 1.0, pulse: 0.5 },
  },
});
