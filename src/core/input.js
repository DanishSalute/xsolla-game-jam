// Keyboard + virtual (touch) input mapped to actions. Gameplay reads actions, never raw keys.
// Buffered presses: consume(action) is true if the action was pressed within `buffer` seconds,
// so a dodge pressed just before the cooldown ends still fires (standard game-feel fix).

export const ACTIONS = Object.freeze(['dodge', 'strike', 'skill', 'pause', 'confirm', 'mute']);

/** KeyboardEvent.code values per action / direction. */
export const DEFAULT_BINDINGS = Object.freeze({
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  dodge: ['Space', 'ShiftLeft', 'ShiftRight'],
  strike: ['KeyJ', 'KeyZ'],
  skill: ['KeyK', 'KeyX'],
  pause: ['KeyP', 'Escape'],
  confirm: ['Enter', 'Space'],
  mute: ['KeyM'],
});

const DIRECTIONS = ['up', 'down', 'left', 'right'];
const defaultNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

export class Input {
  /**
   * @param {EventTarget} target usually `window`
   * @param {{ bindings?: Object<string,string[]>, buffer?: number, now?: () => number }} [opts]
   */
  constructor(target, { bindings = DEFAULT_BINDINGS, buffer = 0.12, now = defaultNow } = {}) {
    this.target = target;
    this.buffer = buffer;
    this.now = now;
    /** code -> names (actions or directions) */
    this.codeMap = new Map();
    for (const [name, codes] of Object.entries(bindings)) {
      for (const code of codes) {
        if (!this.codeMap.has(code)) this.codeMap.set(code, []);
        this.codeMap.get(code).push(name);
      }
    }
    /** name -> held by keyboard */
    this.keyHeld = new Map();
    /** name -> held by touch */
    this.virtualHeld = new Map();
    /** action -> time of last press (seconds), cleared by consume() */
    this.pressedAt = new Map();
    this.virtualMove = { x: 0, y: 0 };
    this._move = { x: 0, y: 0 };

    this._onKeyDown = (e) => this.handleKey(e, true);
    this._onKeyUp = (e) => this.handleKey(e, false);
    this._onBlur = () => this.clear();
    target.addEventListener('keydown', this._onKeyDown);
    target.addEventListener('keyup', this._onKeyUp);
    target.addEventListener('blur', this._onBlur);
  }

  /** @param {KeyboardEvent} e @param {boolean} down */
  handleKey(e, down) {
    const names = this.codeMap.get(e.code);
    if (!names) return;
    if (e.preventDefault) e.preventDefault(); // stop arrows/space scrolling the GamePix page
    for (const name of names) {
      if (down && !e.repeat && !this.keyHeld.get(name)) this.pressedAt.set(name, this.now());
      this.keyHeld.set(name, down);
    }
  }

  /** Normalised movement vector (length 0..1). The returned object is reused: copy it if you keep it.
   *  @returns {{x: number, y: number}} */
  get move() {
    let x = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0) + this.virtualMove.x;
    let y = (this.held('down') ? 1 : 0) - (this.held('up') ? 1 : 0) + this.virtualMove.y;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    this._move.x = x;
    this._move.y = y;
    return this._move;
  }

  /** @param {string} name */
  held(name) {
    return Boolean(this.keyHeld.get(name) || this.virtualHeld.get(name));
  }

  /** Is the action held right now? @param {string} action */
  isDown(action) {
    return this.held(action);
  }

  /** True once if the action was pressed within the buffer window; then clears it.
   *  @param {string} action */
  consume(action) {
    const t = this.pressedAt.get(action);
    if (t === undefined) return false;
    this.pressedAt.delete(action);
    return this.now() - t <= this.buffer;
  }

  /** Touch buttons (lane C). @param {string} action @param {boolean} down */
  setVirtual(action, down) {
    if (down && !this.virtualHeld.get(action)) this.pressedAt.set(action, this.now());
    this.virtualHeld.set(action, down);
  }

  /** Touch stick (lane C). Values -1..1. */
  setVirtualMove(x, y) {
    this.virtualMove.x = x;
    this.virtualMove.y = y;
  }

  /** Called once per frame by main.js: drops presses older than the buffer. */
  endFrame() {
    const now = this.now();
    for (const [name, t] of this.pressedAt) if (now - t > this.buffer) this.pressedAt.delete(name);
  }

  /** Release everything (window blur, pause, SDK pause). */
  clear() {
    this.keyHeld.clear();
    this.virtualHeld.clear();
    this.pressedAt.clear();
    this.virtualMove.x = 0;
    this.virtualMove.y = 0;
  }

  dispose() {
    this.target.removeEventListener('keydown', this._onKeyDown);
    this.target.removeEventListener('keyup', this._onKeyUp);
    this.target.removeEventListener('blur', this._onBlur);
  }
}

export { DIRECTIONS };
