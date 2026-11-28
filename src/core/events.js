// Events contract + event bus. Shared by all lanes.
// Payloads and emitters are documented in docs/architecture/02-events.md.
// Change rules: add, never rename; separate PR + a DECISIONS.md line (docs/architecture/README.md §6).

export const EVENTS = Object.freeze({
  // Flow and run
  GAME_BOOT: 'game:boot',
  GAME_STATE: 'game:state',
  RUN_START: 'run:start',
  RUN_END: 'run:end',
  ROUND_INTRO: 'round:intro',
  ROUND_CLEAR: 'round:clear',

  // Player
  PLAYER_DODGE: 'player:dodge',
  PLAYER_DODGE_END: 'player:dodgeEnd',
  PLAYER_PERFECT_DODGE: 'player:perfectDodge',
  PLAYER_FOCUS: 'player:focus',
  PLAYER_STAMINA: 'player:stamina',
  PLAYER_STRIKE: 'player:strike',
  PLAYER_SKILL: 'player:skill',
  PLAYER_SKILL_DENIED: 'player:skillDenied',
  PLAYER_HURT: 'player:hurt',
  PLAYER_HEAL: 'player:heal',
  PLAYER_DEAD: 'player:dead',

  // Mob
  MOB_SPAWN: 'mob:spawn',
  MOB_TELEGRAPH: 'mob:telegraph',
  MOB_TELEGRAPH_LOCK: 'mob:telegraphLock',
  MOB_ATTACK: 'mob:attack',
  MOB_HIT: 'mob:hit',
  MOB_STAGGER: 'mob:stagger',
  MOB_DEAD: 'mob:dead',
  MOB_LAND: 'mob:land',
  MOB_PHASE: 'mob:phase',
  MOB_DOWN: 'mob:down',
  MOB_RISE: 'mob:rise',
  MOB_BLINK_START: 'mob:blinkStart',
  MOB_BLINK_END: 'mob:blinkEnd',

  // Projectiles and hazards
  PROJECTILE_SPAWN: 'projectile:spawn',
  PROJECTILE_END: 'projectile:end',
  HAZARD_SPAWN: 'hazard:spawn',
  HAZARD_END: 'hazard:end',

  // Score
  SCORE_CHANGED: 'score:changed',

  // Intents from UI and SDK (the only way lane C talks to gameplay)
  UI_START: 'ui:start',
  UI_RESTART: 'ui:restart',
  UI_PAUSE_TOGGLE: 'ui:pauseToggle',
  UI_MUTE: 'ui:mute',
  SDK_PAUSE: 'sdk:pause',
  SDK_RESUME: 'sdk:resume',
});

const KNOWN = new Set(Object.values(EVENTS));
const DEV = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

/** Tiny synchronous event bus. Listener errors are logged, never thrown, so a broken
 *  effect or sound can't stop the fight. */
export class EventBus {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this.listeners = new Map();
  }

  /** @param {string} name @param {(payload: any) => void} fn @returns {() => void} unsubscribe */
  on(name, fn) {
    if (DEV && !KNOWN.has(name)) console.warn(`[bus] on('${name}'): not in EVENTS`);
    let set = this.listeners.get(name);
    if (!set) this.listeners.set(name, (set = new Set()));
    set.add(fn);
    return () => this.off(name, fn);
  }

  /** @param {string} name @param {(payload: any) => void} fn @returns {() => void} unsubscribe */
  once(name, fn) {
    const off = this.on(name, (payload) => { off(); fn(payload); });
    return off;
  }

  /** @param {string} name @param {Function} fn */
  off(name, fn) {
    this.listeners.get(name)?.delete(fn);
  }

  /** @param {string} name @param {object} [payload] plain data only, never entity objects */
  emit(name, payload = {}) {
    if (DEV && !KNOWN.has(name)) console.warn(`[bus] emit('${name}'): not in EVENTS`);
    const set = this.listeners.get(name);
    if (!set) return;
    for (const fn of [...set]) {
      try { fn(payload); } catch (err) { console.error(`[bus] listener for '${name}' failed:`, err); }
    }
  }

  clear() {
    this.listeners.clear();
  }
}
