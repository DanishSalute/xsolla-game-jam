// Playable Village Mini-Hub (lane C, task C15).
// Spawns Azfar (Boboi) in the Cozy Meadow village plaza after the bedroom intro.
// Player can walk (WASD/Arrows), talk to NPCs (Space/E), and walk into the coliseum to begin Round 1.
// Esc skips directly to the arena fight.
import { VILLAGE_DIALOGUE } from './story-script.js';
import { drawAzfar } from './story-azfar.js';
import { drawPlayer, drawNpc, drawPrompt, createVillageDom } from './village-render.js';

const W = 480, H = 270;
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
    this.enterBanner = dom.enterBanner;

    this.bgImg = null;
    this.playerSheet = null;

    this.player = { x: 240, y: 195, vx: 0, vy: 0, facing: 1, frame: 0, animTimer: 0, speed: 80 };
    this.npcs = [
      { id: 'samad', name: 'PAK SAMAD', x: 175, y: 195, radius: 26, dialogue: VILLAGE_DIALOGUE.samad },
      { id: 'guard', name: 'GUARD MEGAT', x: 215, y: 148, radius: 24, dialogue: VILLAGE_DIALOGUE.guard },
    ];
    this.gate = { xMin: 228, xMax: 252, yMin: 135, yMax: 146 };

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
      loadImage('assets/sprites/village-arrival-480.png'),
      loadImage('assets/sprites/player-sheet.png'),
    ]);
  }

  start(onDone) {
    this.active = true;
    this.onDone = onDone;
    Object.assign(this.player, { x: 240, y: 195, facing: 1, frame: 0, animTimer: 0 });
    this.currentDialogue = null;
    this.entering = false;
    this.enterBanner.hidden = true;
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

    if (isBoboi) {
      const pctx = this.portraitCanvas.getContext('2d');
      pctx.clearRect(0, 0, 40, 52);
      drawAzfar(pctx, line.mood || 'neutral');
    }
    this.dialogueText.textContent = '';
    const a = this.getAudio?.();
    if (a?.beep) a.beep(isBoboi ? 380 : 300, 0.04, 'triangle', 0.05);
  }

  update(realDt) {
    if (!this.active) return;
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
      this.player.x += (mx / len) * this.player.speed * realDt;
      this.player.y += (my / len) * this.player.speed * realDt;
      if (mx !== 0) this.player.facing = mx > 0 ? 1 : -1;
      this.player.animTimer += realDt * 8;
      this.player.frame = 1 + (Math.floor(this.player.animTimer) % 4);
    } else {
      this.player.frame = 0;
      this.player.animTimer = 0;
    }

    this.player.x = Math.max(80, Math.min(400, this.player.x));
    const atGateArch = this.player.x >= this.gate.xMin && this.player.x <= this.gate.xMax;
    this.player.y = Math.max(atGateArch ? 134 : 144, Math.min(245, this.player.y));
    if (this.player.x >= 140 && this.player.x <= 185 && this.player.y >= 225) this.player.y = 224;

    const interactPressed = this.input.consume('confirm') || this.input.consume('strike') || this._ePressed;
    this._ePressed = false;

    const nearGate = atGateArch && this.player.y <= 145;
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
    this.enterBanner.hidden = false;
    this.container.classList.add('fade-out');
    this.getAudio?.()?.beep?.(220, 0.4, 'sawtooth', 0.1, 120);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    if (this.bgImg) ctx.drawImage(this.bgImg, 0, 0, W, H);
    else { ctx.fillStyle = '#4e8a2e'; ctx.fillRect(0, 0, W, H); }

    for (const npc of this.npcs) drawNpc(ctx, npc);
    drawPlayer(ctx, this.player, this.playerSheet);

    if (this.nearGate) drawPrompt(ctx, 240, 126, '[SPACE / ENTER] ENTER COLISEUM', '#ffd27a');
    else if (this.nearNpc) drawPrompt(ctx, this.nearNpc.x, this.nearNpc.y - 28, '[E / SPACE] TALK', '#fff0b0');
  }
}
