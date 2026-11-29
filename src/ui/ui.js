// Ui facade (lane C): DOM HUD, screens, round banner and audio.
// Talks to gameplay only through ui:* events (docs/architecture/02-events.md).
// The #ui layer is kept exactly over the (letterboxed) canvas; CSS var --u = 1 game pixel in CSS px.
import { EVENTS } from '../core/events.js';
import { WORLD } from '../core/config.js';
import { Hud } from './hud.js';
import { Screens } from './screens.js';
import { AudioPlayer } from './audio.js';
import { Story } from './story.js';
import { VillageHub } from './village-hub.js';
import { UI_TUNING } from './tuning.js';
import { MusicDirector } from './music-director.js';

/** Soundtrack per boss fight, and the encounter scene each boss triggers. */
// The Slime track carries through the Zombie scene, the Zombie fight and the cottage; the Witch is the first change.
const MOB_TRACK = { slime: 'slime', zombie: 'slime', witch: 'witch' };
const ENCOUNTER_SCENES = { zombie: 'zombie', witch: 'witch' };
const ENCOUNTER_TRACK = { witch: 'witchIntro' };

export class Ui {
  /** @param {{ root: HTMLElement, game: import('../game/game.js').Game,
   *            bus: import('../core/events.js').EventBus, input: import('../core/input.js').Input }} deps */
  constructor({ root, game, bus, input }) {
    this.root = root;
    this.game = game;
    this.bus = bus;
    this.input = input;
    this.muted = false;
    this.lastRect = '';
  }

  async load() {
    this.hud = new Hud(this.root);
    this.screens = new Screens(this.root, this.bus, () => this.requestStart());
    this.audio = new AudioPlayer(this.bus);
    this.audio.keepOnPause = () => this.story?.active === true || this.villageHub?.active === true;
    this.story = new Story(this.root, () => this.audio, this.input);
    this.villageHub = new VillageHub(this.root, () => this.audio, this.input);
    await this.villageHub.load();
    // After CHAMPION: let the victory screen sit for a moment, then play the "home sweet home" epilogue over it.
    this.epilogueIn = 0;
    this.bus.on(EVENTS.RUN_END, (e) => { this.epilogueIn = e.won && this.story.enabled() ? UI_TUNING.story.epilogueDelay : 0; });
    this.bus.on(EVENTS.RUN_START, () => { this.epilogueIn = 0; this.turningIn = 0; this.encounterIn = 0; this.enrageIn = 0; this.enrageSaid = false; });
    // Act 5: right after the Zombie falls, pause the game for the old woman's scene, then resume the between-rounds timer.
    this.turningIn = 0;
    // Boss encounters: when the Zombie / the Witch enters, pause for a short scene played over the live arena.
    this.encounterIn = 0;
    this.encounterScene = null;
    this.bus.on(EVENTS.ROUND_INTRO, (e) => {
      this.encounterScene = ENCOUNTER_SCENES[e.mobId] ?? null;
      this.encounterIn = this.encounterScene && this.story.enabled() ? UI_TUNING.story.encounterDelay : 0;
    });
    // The Witch enrages (phase 2): she says one random line, once per run, over the paused arena.
    this.enrageIn = 0;
    this.enrageSaid = false;
    this.bus.on(EVENTS.MOB_PHASE, (e) => {
      if (e.mobId !== 'witch' || e.phase < 2 || this.enrageSaid || !this.story.enabled()) return;
      this.enrageSaid = true;
      this.enrageIn = UI_TUNING.story.enrageDelay;
    });
    this.music = new MusicDirector(this.audio);
    this.titlePrimed = false;
    this.bus.on(EVENTS.ROUND_CLEAR, (e) => { this.turningIn = e.index === 1 && this.story.enabled() ? UI_TUNING.story.turningDelay : 0; });
    this.bus.on(EVENTS.PLAYER_HURT, () => this.hud.hurt());
    this.screens.show(this.game.state);
  }

  /** Title "start": the first time, play bedroom story -> village arrival hub -> start run when coliseum entered. */
  requestStart() {
    if (this.villageHub?.active) return;
    if (this.story.active) { this.story.advance(); return; }
    // Browsers keep audio locked until the first press: let that press only start the title music, the next one starts the game.
    if (this.game.state === 'title' && !this.titlePrimed && !/[?&]nostory/.test(location.search)) { this.titlePrimed = true; this.music.play('title'); } // first press unlocks audio and keeps going: one click plays
    if (this.story.shouldPlayIntro()) {
      this.story.play('intro', () => {
        this.villageHub.start(() => this.bus.emit(EVENTS.UI_START, {}));
      });
      return;
    }
    this.bus.emit(EVENTS.UI_START, {});
  }

  /** Which soundtrack the current scene wants (see MusicDirector). The last one keeps playing when nothing new applies. */
  sceneTrack() {
    const s = this.story;
    if (s.active && s.script) {
      switch (s.scriptName) {
        case 'intro': return s.script[s.line]?.bg === 'dark' ? 'void' : 'calm';
        case 'zombie': return 'slime';
        case 'witch': return 'witchIntro';
        case 'turning': return 'slime';
        case 'exit': return 'cottage'; // the Celtic loop under the inner monologue
        case 'epilogue': return 'calm';
        default: break;
      }
    }
    if (this.villageHub?.active) return 'cottage'; // the village plaza, both on arrival (before round 1) and for the stall quest after the Zombie
    if (this.encounterIn > 0 && ENCOUNTER_TRACK[this.encounterScene]) return ENCOUNTER_TRACK[this.encounterScene]; // the scene's track starts as the boss walks in
    const state = this.game.state;
    if (state === 'title') return 'title';
    if (state === 'victory') return 'calm';
    if (state === 'gameover') return 'gameover';
    return MOB_TRACK[this.game.world.mob?.mobId] ?? this.music.want;
  }

  /** @param {number} realDt */
  update(realDt) {
    this.fitToCanvas();
    if (this.villageHub?.active) {
      this.villageHub.update(realDt);
      this.music.play(this.sceneTrack());
      return;
    }
    if (this.game.state === 'title' && this.input.consume('confirm')) this.requestStart();
    if (this.epilogueIn > 0 && (this.epilogueIn -= realDt) <= 0 && this.game.state === 'victory') this.story.play('epilogue');
    if (this.encounterIn > 0 && (this.encounterIn -= realDt) <= 0 && (this.game.state === 'intro' || this.game.state === 'fighting')) {
      const scene = this.encounterScene;
      this.story.play(scene, () => { if (this.game.state === 'paused') this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); });
      this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); // after play(): the story is active, so the audio is not suspended
    }
    if (this.enrageIn > 0 && this.game.state === 'fighting' && (this.enrageIn -= realDt) <= 0) { // waits while a scene has the game paused
      this.story.play('enrage', () => { if (this.game.state === 'paused') this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); });
      this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); // after play(): the story is active, so the audio is not suspended
    }
    if (this.turningIn > 0 && (this.turningIn -= realDt) <= 0 && this.game.state === 'between') {
      // Act 5: fade to black and a short inner monologue, then out of the coliseum into the village to help the
      // Old Lady with her stall (hub quest mode), then back to the arena.
      const startQuest = () => this.villageHub.startQuest(() => { if (this.game.state === 'paused') this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); });
      this.audio.sfx.stopAll(0.3); // no zombie moan or crowd under the monologue
      this.story.play('exit', startQuest, true);
      this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); // after play(): the story is active, so the audio is not suspended
    }
    this.story.update(realDt);
    this.music.play(this.sceneTrack());
    if (this.input.consume('mute')) {
      this.muted = !this.muted;
      this.bus.emit(EVENTS.UI_MUTE, { muted: this.muted });
    }
    const st = this.game.state;
    const p = this.game.world.player;
    this.audio.sfx.steps(p, (st === 'fighting' || st === 'intro' || st === 'between') && p.state === 'move');
    this.hud.update(this.game);
  }

  /** Match #ui to the canvas rectangle (Phaser FIT letterboxes it). */
  fitToCanvas() {
    const c = document.querySelector('#game canvas');
    if (!c) return;
    const r = c.getBoundingClientRect();
    const key = `${r.left}|${r.top}|${r.width}|${r.height}`;
    if (key === this.lastRect) return;
    this.lastRect = key;
    const s = this.root.style;
    s.left = `${r.left}px`;
    s.top = `${r.top}px`;
    s.width = `${r.width}px`;
    s.height = `${r.height}px`;
    s.right = 'auto';
    s.bottom = 'auto';
    s.setProperty('--u', `${r.width / WORLD.W}px`);
  }
}
