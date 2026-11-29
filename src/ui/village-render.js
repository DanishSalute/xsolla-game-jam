// Village rendering helpers (lane C).
// Draws player Boboi sprite, pixel NPCs and interactive prompts onto the 480x270 canvas.

export function drawPlayer(ctx, player, playerSheet) {
  const { x, y, facing, frame } = player;
  ctx.save();

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 20, 25, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw sprite from player-sheet
  if (playerSheet) {
    const fw = 44;
    const fh = 46;
    ctx.translate(Math.round(x), Math.round(y));
    if (facing === -1) ctx.scale(-1, 1);
    ctx.drawImage(playerSheet, frame * fw, 0, fw, fh, -22, -42, fw, fh);
  } else {
    ctx.fillStyle = '#4a90e2';
    ctx.fillRect(x - 6, y - 20, 12, 20);
  }
  ctx.restore();
}

export function drawNpc(ctx, npc) {
  const { x, y, id } = npc;
  ctx.save();

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 20, 25, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const f = (col, rx, ry, rw, rh) => {
    ctx.fillStyle = col;
    ctx.fillRect(x + rx, y + ry, rw, rh);
  };

  if (id === 'samad') {
    // Pak Samad: cozy village elder with green tunic and white beard
    f('#2a1a10', -4, -18, 8, 18);
    f('#3a6a34', -3, -13, 6, 9);
    f('#7a4226', -4, -8, 8, 4);
    f('#d8aa6a', -3, -17, 6, 5);
    f('#e8e4d8', -3, -13, 6, 4);
    f('#2a1810', -2, -15, 1, 1);
    f('#2a1810', 1, -15, 1, 1);
    f('#6a4632', -3, -18, 6, 2);
    f('#3a2418', -3, 0, 2, 2);
    f('#3a2418', 1, 0, 2, 2);
  } else if (id === 'guard') {
    // Guard Megat: iron pot helm, spear, red guard tabard
    f('#1a1a20', -4, -20, 8, 20);
    f('#707888', -4, -20, 8, 7);
    f('#a8b4c8', -3, -19, 2, 2);
    f('#d8aa6a', -3, -13, 6, 3);
    f('#c23b3b', -4, -10, 8, 7);
    f('#e0b13b', -1, -8, 2, 3);
    f('#3a2418', -3, 0, 2, 2);
    f('#3a2418', 1, 0, 2, 2);
    f('#8a5a36', 5, -24, 1, 25);
    f('#a8b4c8', 4, -27, 3, 4);
  }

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
  portraitCanvas.width = 40;
  portraitCanvas.height = 52;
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

  const enterBanner = document.createElement('div');
  enterBanner.className = 'village-enter-banner';
  enterBanner.textContent = 'ENTERING COLISEUM...';
  enterBanner.hidden = true;
  container.appendChild(enterBanner);

  return { container, canvas, dialogueBox, portraitWrap, portraitCanvas, nameTag, dialogueText, nextArrow, enterBanner };
}

