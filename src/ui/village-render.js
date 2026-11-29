import { AZFAR } from './story-azfar.js';
import { NPC_FW, NPC_FH } from './village-npc.js';
// Village rendering helpers (lane C).
// Draws player Boboi sprite, pixel NPCs and interactive prompts onto the 480x270 canvas.

// Characters are drawn at this scale so they sit in proportion with the plaza stalls.
export const CHAR_SCALE = 0.55;

export function drawPlayer(ctx, player, playerSheet) {
  const { x, y, facing, frame } = player;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(CHAR_SCALE, CHAR_SCALE);

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 20, 25, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw sprite from player-sheet
  if (playerSheet) {
    const fw = 44;
    const fh = 46;
    if (facing === -1) ctx.scale(-1, 1);
    ctx.drawImage(playerSheet, frame * fw, 0, fw, fh, -22, -40, fw, fh);
  } else {
    ctx.fillStyle = '#4a90e2';
    ctx.fillRect(-6, -20, 12, 20);
  }
  ctx.restore();
}

export function drawNpc(ctx, npc, sheet) {
  ctx.save();
  ctx.translate(Math.round(npc.x), Math.round(npc.y));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(CHAR_SCALE, CHAR_SCALE);

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 20, 25, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  if (npc.facing === -1) ctx.scale(-1, 1);
  ctx.drawImage(sheet, npc.frame * NPC_FW, 0, NPC_FW, NPC_FH, -22, -42, NPC_FW, NPC_FH);
  ctx.restore();
}

export function drawPrompt(ctx, px, py, text, color) {
  ctx.save();
  ctx.font = 'bold 7px sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(text).width;

  ctx.fillStyle = 'rgba(18, 24, 32, 0.85)';
  ctx.fillRect(px - tw / 2 - 4, py - 9, tw + 8, 12);
  ctx.strokeStyle = '#3b2a1e';
  ctx.lineWidth = 1;
  ctx.strokeRect(px - tw / 2 - 4, py - 9, tw + 8, 12);

  ctx.fillStyle = color;
  ctx.fillText(text, px, py);
  ctx.restore();
}

/** Bobbing yellow "!" over a quest giver or quest object. t = seconds. */
export function drawQuestMark(ctx, x, y, t) {
  const by = Math.round(y + Math.sin(t * 4) * 1.5);
  ctx.save();
  ctx.fillStyle = '#3b2a1e';
  ctx.fillRect(x - 3, by - 11, 6, 9);
  ctx.fillRect(x - 2, by - 1, 4, 4);
  ctx.fillStyle = '#ffd24a';
  ctx.fillRect(x - 2, by - 10, 4, 7);
  ctx.fillRect(x - 1, by, 2, 2);
  ctx.fillStyle = '#fff2a8';
  ctx.fillRect(x - 2, by - 10, 1, 5);
  ctx.restore();
}

export function createVillageDom(root, w, h) {
  const container = document.createElement('div');
  container.className = 'village-hub';
  container.hidden = true;
  root.appendChild(container);

  const canvas = document.createElement('canvas');
  canvas.className = 'village-canvas';
  canvas.width = w;
  canvas.height = h;
  container.appendChild(canvas);

  const dialogueBox = document.createElement('div');
  dialogueBox.className = 'village-dialogue';
  dialogueBox.hidden = true;

  const portraitWrap = document.createElement('div');
  portraitWrap.className = 'village-portrait';
  const portraitCanvas = document.createElement('canvas');
  portraitCanvas.width = AZFAR.w;
  portraitCanvas.height = AZFAR.h;
  portraitWrap.appendChild(portraitCanvas);
  dialogueBox.appendChild(portraitWrap);

  const nameTag = document.createElement('div');
  nameTag.className = 'village-name';
  dialogueBox.appendChild(nameTag);

  const textBox = document.createElement('div');
  textBox.className = 'village-text-box';
  const dialogueText = document.createElement('p');
  dialogueText.className = 'village-text';
  textBox.appendChild(dialogueText);
  const nextArrow = document.createElement('span');
  nextArrow.className = 'village-next';
  nextArrow.textContent = '▼';
  textBox.appendChild(nextArrow);
  dialogueBox.appendChild(textBox);
  container.appendChild(dialogueBox);

  const hint = document.createElement('div');
  hint.className = 'village-hint';
  hint.textContent = 'WASD / ARROWS: Move · SPACE / E: Talk · ESC: Skip to Arena';
  container.appendChild(hint);

  return { container, canvas, dialogueBox, portraitWrap, portraitCanvas, nameTag, dialogueText, nextArrow, hint };
}

