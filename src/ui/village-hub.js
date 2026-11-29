// Playable Village Mini-Hub (lane C, task C15).
// Spawns Azfar (Boboi) in the Cozy Meadow village plaza after the bedroom intro.
// Player can walk (WASD/Arrows), talk to NPCs (Space/E), and walk into the coliseum to begin Round 1.
// Esc skips directly to the arena fight.
import { VILLAGE_DIALOGUE } from './story-script.js';
import { drawAzfar } from './story-azfar.js';
import { SPAWN, moveWithSlide, atGate } from './village-walk.js';
import { buildNpcSheets, initNpc, updateNpc } from './village-npc.js';
import { drawPlayer, drawNpc, drawPrompt, createVillageDom } from './village-render.js';

const W = 480, H = 270;
const ZOOM = 2;            // camera zoom: view shows (W/ZOOM)x(H/ZOOM) world px around the player
const CAM_LERP = 0.12;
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

    this.cam = { x: 0, y: 0 };
    this.bgImg = null;
    this.playerSheet = null;

    this.player = { x: SPAWN.x, y: SPAWN.y, vx: 0, vy: 0, facing: 1, frame: 0, animTimer: 0, speed: 80 };
    this.npcs = [
      { id: 'samad', name: 'MASTER WONG', x: 188, y: 170, radius: 26, dialogue: VILLAGE_DIALOGUE.samad },
      { id: 'guard', name: 'GUARD AGATHA', x: 272, y: 112, radius: 24, dialogue: VILLAGE_DIALOGUE.guard },
    ];

    this.npcSheets = buildNpcSheets();
    initNpc(this.npcs[0], { wanderX: 45, wanderY: 18, speed: 15 });
    initNpc(this.npcs[1], { wanderX: 30, wanderY: 6, speed: 12 });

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
    this.active = true;
    this.onDone = onDone;
    Object.assign(this.player, { x: SPAWN.x, y: SPAWN.y, facing: 1, frame: 0, animTimer: 0 });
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

  startDialogue(script) {
    this.currentDialogue = script;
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
      return;
    }
    this.shownChars = 0;
    this.renderDialogueLine();
  }

  renderDialogueLine() {
    const line = this.currentDialogue[this.dialogueIndex];
    const isBoboi = line.who === 'boboi';
    this.nameTag.textContent = isBoboi ? 'BOBOI' : (line.name || 'VILLAGER');
    this.portraitWrap.hidden = !isBoboi;
    this.dialogueBox.classList.toggle('no-portrait', !isBoboi);

    if (isBoboi) {
      const pctx = this.portraitCanvas.getContext('2d');
      pctx.clearRect(0, 0, this.portraitCanvas.width, this.portraitCanvas.height);
      drawAzfar(pctx, line.mood || 'neutral');
    }
    this.dialogueText.textContent = '';
    const a = this.getAudio?.();
    if (a?.beep) a.beep(isBoboi ? 380 : 300, 0.04, 'triangle', 0.05);
  }

  update(realDt) {
    if (!this.active) return;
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
    if (nearGate && interactPressed) { this.triggerGateEntry(); this.render(); return; }

    let nearNpc = null;
    for (const npc of this.npcs) {
      if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) <= npc.radius) { nearNpc = npc; break; }
    }
    if (nearNpc && interactPressed) { this.startDialogue(nearNpc.dialogue); this.render(); return; }

    this.nearNpc = nearNpc;
    this.nearGate = nearGate;
    this.render();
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

    const actors = [...this.npcs.map((n) => ({ y: n.y, draw: () => drawNpc(ctx, n, this.npcSheets[n.id]) })),
      { y: this.player.y, draw: () => drawPlayer(ctx, this.player, this.playerSheet) }];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    if (this.nearGate) drawPrompt(ctx, this.player.x, this.player.y - 38, '[SPACE / ENTER] ENTER COLISEUM', '#ffd27a');
    else if (this.nearNpc) drawPrompt(ctx, this.nearNpc.x, this.nearNpc.y - 36, '[E / SPACE] TALK', '#fff0b0');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
