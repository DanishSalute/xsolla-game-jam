// The Witch's portrait (lane C): a pixel-art picture (assets/ui/witch.png, 160x208, cut out from the team's reference art,
// see docs/credits.md) instead of code-drawn art. One picture serves every mood. The image loads async, so portrait canvases
// made before it arrives are filled in when it does.
export const WITCH = Object.freeze({ w: 160, h: 208 });
export const WITCH_MOODS = Object.freeze(['neutral', 'happy', 'angry']);

const img = new Image();
const waiting = [];
img.addEventListener('load', () => { for (const c of waiting.splice(0)) c.drawImage(img, 0, 0); });
img.src = 'assets/ui/witch.png';

/** @param {CanvasRenderingContext2D} c */
export function drawWitch(c) {
  if (img.complete && img.naturalWidth) c.drawImage(img, 0, 0);
  else waiting.push(c);
}
