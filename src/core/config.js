// Shared constants (contract). Tunable gameplay/fx/ui numbers live in each lane's tuning.js.

/** Logical world: 480x270 px, origin top-left, +x right, +y down. The arena is the walkable floor. */
export const WORLD = Object.freeze({
  W: 480,
  H: 270,
  ARENA: Object.freeze({ x: 24, y: 56, w: 432, h: 194 }), // top 56 px = wall + crowd strip
});

/** Simulation runs in fixed steps so timing windows are identical on every machine. */
export const STEP = 1 / 60;
/** Max simulation steps per frame (prevents a spiral of death after a long hitch). */
export const MAX_STEPS = 5;
/** Real-time frame delta clamp, seconds (tab switch, breakpoint). */
export const MAX_FRAME_DT = 0.1;

/** Draw order, low to high. Actors are y-sorted inside their layer. */
export const LAYERS = Object.freeze({
  FLOOR: 0, DECAL: 1, SHADOW: 2, ACTOR: 3, PROJECTILE: 4, PARTICLE: 5, TEXT: 6,
});

/** Palette from the JAM.md STYLE line, shared by fx and ui. */
export const PALETTE = Object.freeze({
  sand: '#d9b87c',
  dirt: '#7a5232',
  moss: '#5f8f3e',
  torch: '#ff9a3c',
  night: '#1b2140',
  stone: '#6b6f80',
  blood: '#c23b3b',
  magic: '#9b6bff',
  ink: '#0e0f17',
  bone: '#f1e9d2',
  perfect: '#7fe3ff',
  focus: '#ffe27a',
});
