// The Witch's portraits (lane C): pixel-art pictures in assets/ui/witch-<mood>.png (104x135, cut out from the team's
// reference sheet, see docs/credits.md). Normal moods: neutral, happy, angry. Enraged (crimson aura): r-neutral, r-happy, r-angry.
// Images load async, so portrait canvases made before they arrive are filled in when they do.
export const WITCH = Object.freeze({ w: 104, h: 135 });
export const WITCH_MOODS = Object.freeze(['neutral', 'happy', 'angry', 'r-neutral', 'r-happy', 'r-angry']);

const images = new Map();   // mood -> { img, waiting: CanvasRenderingContext2D[] }
function entry(mood) {
  let e = images.get(mood);
  if (!e) {
    const img = new Image();
    e = { img, waiting: [] };
    img.addEventListener('load', () => { for (const c of e.waiting.splice(0)) c.drawImage(img, 0, 0); });
    img.src = `assets/ui/witch-${mood}.png`;
    images.set(mood, e);
  }
  return e;
}

/** @param {CanvasRenderingContext2D} c @param {string} mood */
export function drawWitch(c, mood) {
  const e = entry(mood);
  if (e.img.complete && e.img.naturalWidth) c.drawImage(e.img, 0, 0);
  else e.waiting.push(c);
}
