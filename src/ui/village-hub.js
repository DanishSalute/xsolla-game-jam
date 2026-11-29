// Playable Village Mini-Hub (lane C, task C15).
// Spawns Azfar (Boboi) in the Cozy Meadow village plaza after the bedroom intro.
// Player can walk (WASD/Arrows), talk to NPCs (Space/E), and walk into the coliseum to begin Round 1.
// Esc skips directly to the arena fight.
import { VILLAGE_DIALOGUE, STALL_DIALOGUE } from './story-script.js';
import { drawAzfar, AZFAR } from './story-azfar.js';
import { makePortraits } from './story-art.js';
import { drawNpc as drawNpcPortrait } from './story-npcs.js';

/** Hub speakers that have a portrait drawn by story-npcs.js -> portrait id (the Old Lady uses makePortraits). */
const NPC_PORTRAIT = { samad: 'oldman', guard: 'guard' };
import { SPAWN, moveWithSlide, atGate } from './village-walk.js';
import { buildNpcSheets, initNpc, updateNpc } from './village-npc.js';
import { drawPlayer, drawNpc, drawPrompt, drawQuestMark, createVillageDom } from './village-render.js';
import { STALL, STALL_HITS, drawStallDamage } from './village-stall.js';

const W = 480, H = 270;
const ZOOM = 2;            // camera zoom: view shows (W/ZOOM)x(H/ZOOM) world px around the player
const CAM_LERP = 0.12;
// Quest mode (after the Zombie): the red/cream stall painted in the plaza art leaks (see village-stall.js).
const QUEST_SPAWN = { x: 240, y: 112 };
const HINT_INTRO = 'WASD / ARROWS: Move · SPACE / E: Talk · ESC: Skip to Arena';
const HINT_QUEST = 'WASD / ARROWS: Move · SPACE / E: Interact · ESC: Skip';
const loadImage = (src) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

export class VillageHub {
  /**
   * @param {HTMLElement} root
   * @param {() => ({ beep: Function } | null)} getAudio
   * @param {import('../core/input.js').Input} input
   */
  constructor(root, getAudio, input) {
    this.root = root;
    this.getAudio = getAudio;
    this.input = input;
    this.active = false;
    this.onDone = null;

    const dom = createVillageDom(root, W, H);
    this.container = dom.container;
    this.ctx = dom.canvas.getContext('2d');
    this.dialogueBox = dom.dialogueBox;
    this.portraitWrap = dom.portraitWrap;
    this.portraitCanvas = dom.portraitCanvas;
    this.nameTag = dom.nameTag;
    this.dialogueText = dom.dialogueText;
    this.nextArrow = dom.nextArrow;
    this.hint = dom.hint;

    this.nenekPortraits = makePortraits().nenek; // the Old Lady portrait from the story scenes
    this.cam = { x: 0, y: 0 };
    this.bgImg = null;
    this.playerSheet = null;

    this.player = { x: SPAWN.x, y: SPAWN.y, vx: 0, vy: 0, facing: 1, frame: 0, animTimer: 0, speed: 80 };
    this.npcs = [
      { id: 'samad', name: 'MASTER WONG', x: 188, y: 170, radius: 26, dialogue: VILLAGE_DIALOGUE.samad },
      { id: 'guard', name: 'AGARTHA', x: 272, y: 112, radius: 24, dialogue: VILLAGE_DIALOGUE.guard },
    ];

    this.baseNpcs = this.npcs;
    this.oldLady = { id: 'oldlady', name: 'OLD LADY', x: 284, y: 198, radius: 24, dialogue: null };
    this.quest = null; // { stage: 'ask'|'repair'|'done'|'return', hits, shake, thanksIn, lockedMsg } while the stall quest runs
    this.t = 0;
    this.onDialogueEnd = null;

    this.npcSheets = buildNpcSheets();
    initNpc(this.npcs[0], { wanderX: 45, wanderY: 18, speed: 15 });
    initNpc(this.npcs[1], { wanderX: 30, wanderY: 6, speed: 12 });
    initNpc(this.oldLady, { wanderX: 6, wanderY: 3, speed: 10 });

    this.currentDialogue = null;
    this.dialogueIndex = 0;
    this.shownChars = 0;
    this.lastCharBlip = 0;
    this.entering = false;
    this.enteringTimer = 0;
    this._ePressed = false;

    this.container.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.currentDialogue) this.advanceDialogue();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyE') this._ePressed = true;
      if (e.code === 'KeyP') this.input?.consume('pause'); // P would pause/resume the game under the hub
      if (e.code === 'Escape') { this.input?.consume('pause'); this.finish(); }
    });
  }

  async load() {
    [this.bgImg, this.playerSheet] = await Promise.all([
      loadImage('assets/sprites/village-plaza-960.png'),
      loadImage('assets/sprites/player-sheet.png'),
    ]);
  }

  start(onDone) {
    this.quest = null;
    this.npcs = this.baseNpcs;
    this.hint.textContent = HINT_INTRO;
    this.begin(onDone, SPAWN);
  }

  /** After the Zombie: Azfar walks out of the coliseum and helps the Old Lady with her stall. onDone resumes the game. */
  startQuest(onDone) {
    this.quest = { stage: 'ask', hits: 0, shake: 0, thanksIn: 0, lockedMsg: 0 };
    this.npcs = [...this.baseNpcs, this.oldLady];
    Object.assign(this.oldLady, { x: this.oldLady.homeX, y: this.oldLady.homeY, state: 'idle', timer: 1 });
    this.hint.textContent = HINT_QUEST;
    this.begin(onDone, QUEST_SPAWN);
  }

  begin(onDone, spawn) {
    this.active = true;
    this.onDone = onDone;
    Object.assign(this.player, { x: spawn.x, y: spawn.y, facing: 1, frame: 0, animTimer: 0 });
    this.snapCamera();
    this.currentDialogue = null;
    this.entering = false;
    this.dialogueBox.hidden = true;
    this.container.hidden = false;
    this.container.classList.remove('fade-out');

    const a = this.getAudio?.();
    if (a?.beep) a.beep(440, 0.1, 'sine', 0.08, 220);
  }

  finish() {
    if (!this.active) return;
    this.active = false;
    this.container.hidden = true;
    this.container.classList.remove('fade-out');
    if (this.onDone) { const cb = this.onDone; this.onDone = null; cb(); }
  }

  startDialogue(script, onEnd = null) {
    this.currentDialogue = script;
    this.onDialogueEnd = onEnd;
    this.dialogueIndex = 0;
    this.shownChars = 0;
    this.lastCharBlip = 0;
    this.dialogueBox.hidden = false;
    this.renderDialogueLine();
  }

  advanceDialogue() {
    if (!this.currentDialogue) return;
    const line = this.currentDialogue[this.dialogueIndex];
    if (this.shownChars < line.text.length) {
      this.shownChars = line.text.length;
      this.dialogueText.textContent = line.text;
      return;
    }
    this.dialogueIndex++;
    if (this.dialogueIndex >= this.currentDialogue.length) {
      this.currentDialogue = null;
      this.dialogueBox.hidden = true;
      const cb = this.onDialogueEnd;
      this.onDialogueEnd = null;
      cb?.();
      return;
    }
    this.shownChars = 0;
    this.renderDialogueLine();
  }

  renderDialogueLine() {
    const line = this.currentDialogue[this.dialogueIndex];
    const isBoboi = line.who === 'boboi';
    const npc = NPC_PORTRAIT[line.who]; // Master Wong and Agartha have portraits (story-npcs.js)
    this.nameTag.textContent = isBoboi ? 'AZFAR' : (line.name || 'VILLAGER');
    const isOldLady = line.who === 'oldlady';
    const hasPortrait = isBoboi || isOldLady || Boolean(npc);
    this.portraitWrap.hidden = !hasPortrait;
    this.dialogueBox.classList.toggle('no-portrait', !hasPortrait);

    if (isBoboi || npc) {
      const cv = this.portraitCanvas;
      cv.width = AZFAR.w; cv.height = AZFAR.h; // Azfar's size, also Master Wong's and Agartha's (resizing also clears it)
      if (isBoboi) drawAzfar(cv.getContext('2d'), line.mood || 'neutral');
      else drawNpcPortrait(cv.getContext('2d'), line.mood || 'neutral', npc);
    } else if (isOldLady) {
      const img = this.nenekPortraits[line.mood] ?? this.nenekPortraits.kind;
      const cv = this.portraitCanvas;
      cv.width = img.width; cv.height = img.height; // resizing also clears it; CSS scales it into the same slot
      cv.getContext('2d').drawImage(img, 0, 0);
    }
    this.dialogueText.textContent = '';
    const a = this.getAudio?.();
    if (a?.beep) a.beep(isBoboi ? 380 : 300, 0.04, 'triangle', 0.05);
  }

  update(realDt) {
    if (!this.active) return;
    this.t += realDt;
    const q = this.quest;
    if (q) {
      q.shake = Math.max(0, q.shake - realDt);
      q.lockedMsg = Math.max(0, q.lockedMsg - realDt);
      if (q.thanksIn > 0 && !this.currentDialogue && (q.thanksIn -= realDt) <= 0) {
        this.startDialogue(STALL_DIALOGUE.thanks, () => { q.stage = 'return'; });
      }
    }
    for (const npc of this.npcs) updateNpc(npc, realDt, this.player, !!this.currentDialogue || this.entering);
    if (this.entering) {
      if ((this.enteringTimer -= realDt) <= 0) this.finish();
      this.render();
      return;
    }

    if (this.currentDialogue) {
      const line = this.currentDialogue[this.dialogueIndex];
      if (this.shownChars < line.text.length) {
        this.shownChars = Math.min(line.text.length, this.shownChars + realDt * 35);
        this.dialogueText.textContent = line.text.slice(0, Math.floor(this.shownChars));
        if (Math.floor(this.shownChars) - this.lastCharBlip >= 3) {
          this.lastCharBlip = Math.floor(this.shownChars);
          this.getAudio?.()?.beep?.(line.who === 'boboi' ? 420 : 320, 0.02, 'sine', 0.02);
        }
      }
      this.nextArrow.hidden = this.shownChars < line.text.length;
      if (this.input.consume('confirm') || this.input.consume('strike') || this._ePressed) {
        this._ePressed = false;
        this.advanceDialogue();
      }
      this.render();
      return;
    }

    const mx = this.input.move.x, my = this.input.move.y;
    const isMoving = mx !== 0 || my !== 0;
    if (isMoving) {
      const len = Math.hypot(mx, my) || 1;
      const step = this.player.speed * realDt;
      const p = moveWithSlide(this.player.x, this.player.y, (mx / len) * step, (my / len) * step);
      this.player.x = p.x;
      this.player.y = p.y;
      if (mx !== 0) this.player.facing = mx > 0 ? 1 : -1;
      this.player.animTimer += realDt * 8;
      this.player.frame = 1 + (Math.floor(this.player.animTimer) % 4);
    } else {
      this.player.frame = 0;
      this.player.animTimer = 0;
    }

    const interactPressed = this.input.consume('confirm') || this.input.consume('strike') || this._ePressed;
    this._ePressed = false;

    const nearGate = atGate(this.player.x, this.player.y);
    const gateLocked = Boolean(q && q.stage !== 'return');
    if (nearGate && interactPressed) {
      if (gateLocked) q.lockedMsg = 1.6;
      else this.triggerGateEntry();
      this.render();
      return;
    }

    const nearStall = Boolean(q && q.stage === 'repair' && Math.hypot(this.player.x - STALL.x, this.player.y - STALL.y) <= STALL.nearR);
    if (nearStall && interactPressed) { this.hammer(); this.render(); return; }

    let nearNpc = null;
    for (const npc of this.npcs) {
      if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) <= npc.radius) { nearNpc = npc; break; }
    }
    if (nearNpc && interactPressed) {
      if (nearNpc.id === 'oldlady') this.talkOldLady(); else this.startDialogue(nearNpc.dialogue);
      this.render();
      return;
    }

    this.nearNpc = nearNpc;
    this.nearGate = nearGate;
    this.nearStall = nearStall;
    this.gateLocked = gateLocked;
    this.render();
  }

  talkOldLady() {
    const q = this.quest;
    if (q.stage === 'ask') this.startDialogue(STALL_DIALOGUE.ask, () => { q.stage = 'repair'; });
    else if (q.stage === 'repair') this.startDialogue(STALL_DIALOGUE.remind);
    else if (q.stage === 'return') this.startDialogue(STALL_DIALOGUE.after);
  }

  /** One hammer knock on the stall awning; the third one mends it. */
  hammer() {
    const q = this.quest;
    q.hits++;
    q.shake = 0.22;
    this.getAudio?.()?.beep?.(170 + q.hits * 45, 0.07, 'square', 0.07, 80);
    if (q.hits >= STALL_HITS) { q.stage = 'done'; q.thanksIn = 0.7; this.getAudio?.()?.beep?.(660, 0.18, 'triangle', 0.06, 880); }
  }

  triggerGateEntry() {
    this.entering = true;
    this.enteringTimer = 0.8;
    this.container.classList.add('fade-out');
    this.getAudio?.()?.beep?.(220, 0.4, 'sawtooth', 0.1, 120);
  }

  camTarget() {
    const vw = W / ZOOM, vh = H / ZOOM;
    return {
      x: Math.max(0, Math.min(W - vw, this.player.x - vw / 2)),
      y: Math.max(0, Math.min(H - vh, this.player.y - 14 - vh / 2)),
    };
  }

  snapCamera() { Object.assign(this.cam, this.camTarget()); }

  render() {
    const ctx = this.ctx;
    const t = this.camTarget();
    this.cam.x += (t.x - this.cam.x) * CAM_LERP;
    this.cam.y += (t.y - this.cam.y) * CAM_LERP;
    // snap to whole screen pixels so the pixel art stays crisp while scrolling
    const cx = Math.round(this.cam.x * ZOOM) / ZOOM, cy = Math.round(this.cam.y * ZOOM) / ZOOM;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(ZOOM, 0, 0, ZOOM, -cx * ZOOM, -cy * ZOOM);
    if (this.bgImg) ctx.drawImage(this.bgImg, 0, 0, W, H);
    else { ctx.fillStyle = '#4e8a2e'; ctx.fillRect(0, 0, W, H); }

    const q = this.quest;
    if (q) drawStallDamage(ctx, q.hits, this.t, q.shake > 0 ? Math.round(Math.sin(this.t * 90) * 1.5) : 0);
    const actors = [...this.npcs.map((n) => ({ y: n.y, draw: () => drawNpc(ctx, n, this.npcSheets[n.id]) })),
      { y: this.player.y, draw: () => drawPlayer(ctx, this.player, this.playerSheet) }];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();
    if (q?.stage === 'ask') drawQuestMark(ctx, Math.round(this.oldLady.x), Math.round(this.oldLady.y - 34), this.t);
    if (q?.stage === 'repair') drawQuestMark(ctx, STALL.x, STALL.markY, this.t);

    if (this.nearGate && this.gateLocked) { if (q.lockedMsg > 0) drawPrompt(ctx, this.player.x, this.player.y - 38, 'HELP THE OLD LADY FIRST', '#ffb0a0'); }
    else if (this.nearGate) drawPrompt(ctx, this.player.x, this.player.y - 38, '[SPACE / ENTER] ENTER COLISEUM', '#ffd27a');
    else if (this.nearStall) drawPrompt(ctx, this.player.x, this.player.y - 38, `[E / SPACE] HAMMER THE ROOF (${q.hits}/${STALL_HITS})`, '#ffe08a');
    else if (this.nearNpc) drawPrompt(ctx, this.nearNpc.x, this.nearNpc.y - (q?.stage === 'ask' && this.nearNpc.id === 'oldlady' ? 50 : 36),'[E / SPACE] TALK', '#fff0b0');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
