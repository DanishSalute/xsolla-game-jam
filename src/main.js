// Boot + wiring + frame order. The only file that imports from all three lanes.
// Frame order is documented in docs/architecture/README.md §3; don't reorder it.
import { EventBus, EVENTS } from './core/events.js';
import { Clock } from './core/clock.js';
import { Input } from './core/input.js';
import { Rng } from './core/rng.js';
import { STEP, MAX_STEPS, MAX_FRAME_DT } from './core/config.js';
import { Game } from './game/game.js';
import { Fx } from './fx/fx.js';
import { Ui } from './ui/ui.js';
import { initGamePix } from './sdk/gamepix.js';

const seedParam = Number(new URLSearchParams(location.search).get('seed'));
const bus = new EventBus();
const clock = new Clock();
const input = new Input(window);
const rng = new Rng(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : undefined);

const game = new Game({ bus, clock, input, rng });
const fx = new Fx({ parent: document.getElementById('game'), game, bus, clock });
const ui = new Ui({ root: document.getElementById('ui'), game, bus, input });

let accumulator = 0;

/** One rendered frame. Driven by the renderer's own loop (fx.start), see Fx. */
function frame(realDt) {
  realDt = Math.min(Math.max(realDt, 0), MAX_FRAME_DT);
  const simDt = clock.tick(realDt);

  game.frameMeta(realDt); // pause / flow intents, runs even when the sim is frozen
  if (game.isSimulating) {
    accumulator += simDt;
    let steps = 0;
    while (accumulator >= STEP && steps < MAX_STEPS) {
      game.update(STEP);
      accumulator -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS) accumulator = 0; // drop the backlog after a long hitch
  } else {
    accumulator = 0;
  }

  fx.update(realDt, simDt);
  ui.update(realDt);
  input.endFrame();
}

// Losing focus (tab switch, clicking outside the GamePix iframe) pauses the fight.
window.addEventListener('blur', () => bus.emit(EVENTS.SDK_PAUSE, { reason: 'blur' }));

async function boot() {
  await fx.load();
  await ui.load();
  initGamePix({ bus });
  game.boot();
  bus.emit(EVENTS.GAME_BOOT, {});
  fx.start(frame);
}

window.__jam = { game, clock, bus, input, rng, fx, ui, cheat: game.cheats };

boot().catch((err) => {
  console.error('[boot] failed', err);
  document.getElementById('ui').textContent = 'Failed to start. Please reload.';
});
