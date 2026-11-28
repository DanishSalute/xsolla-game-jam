"""Slice a generated pose strip into an engine-ready sprite sheet (terminal tool, create-game-assets skill).

Usage: python scripts/sheet-process.py <strip.png> <out.png> --frames N --height 26 [--colors 24] [--boost 0.6]
                                        [--pick 0,1,2,3] [--bob]

Frames in a generated strip drift in size, so this does NOT fit each frame separately:
  1. key out the backdrop (sprite-process.key_out), drop small specks (sparkles, laurels)
  2. group the remaining parts into poses by horizontal gaps, left to right
  3. ONE scale for every pose: pose 0 (idle) becomes --height px tall; the others scale the same amount
  4. ONE shared palette for the whole sheet, hard alpha, bottom-centre anchor on one fixed canvas
  --bob appends one extra frame: pose 0 shifted up 1 px (a 2-frame walk bounce for 'move').
Prints the frame size and frame order to put in assets/manifest.json.
"""
import importlib.util
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageEnhance

spec = importlib.util.spec_from_file_location("sp", Path(__file__).with_name("sprite-process.py"))
sp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sp)


def opt(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def components(img):
    """8-connected alpha components as (area, x0, x1, y0, y1, pixels)."""
    px = img.load()
    w, h = img.size
    seen = bytearray(w * h)
    out = []
    for sy in range(h):
        for sx in range(w):
            if seen[sy * w + sx] or not px[sx, sy][3]:
                continue
            comp, q = [], deque([(sx, sy)])
            seen[sy * w + sx] = 1
            while q:
                x, y = q.popleft(); comp.append((x, y))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny][3]:
                            seen[ny * w + nx] = 1; q.append((nx, ny))
            xs = [x for x, _ in comp]; ys = [y for _, y in comp]
            out.append((len(comp), min(xs), max(xs), min(ys), max(ys), comp))
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    n = int(opt("--frames", 4))
    tall = int(opt("--height", 26))
    colors = int(opt("--colors", 24))
    boost = float(opt("--boost", 0.6))
    pick = [int(v) for v in opt("--pick", ",".join(str(i) for i in range(n))).split(",")]

    img, key = sp.key_out(Image.open(src))
    comps = components(img)
    biggest = max(c[0] for c in comps)
    parts = [c for c in comps if c[0] >= biggest * 0.03]  # drop sparkles and dust
    # Group parts into poses: parts whose x ranges overlap or sit within a small gap belong together.
    gap = float(opt("--merge-gap", 3))  # px at full resolution; poses in a strip sit 12+ px apart
    parts.sort(key=lambda c: c[1])
    groups = []
    for c in parts:
        if groups and c[1] <= groups[-1]["x1"] + gap:
            g = groups[-1]; g["x1"] = max(g["x1"], c[2]); g["parts"].append(c)
        else:
            groups.append({"x1": c[2], "parts": [c]})
    print(f"found {len(groups)} poses")
    if len(groups) < max(pick) + 1:
        sys.exit(f"need pose index {max(pick)} but only {len(groups)} found")

    # Cut each wanted pose out of the keyed image onto its own transparent image.
    poses = []
    for gi in pick:
        pts = [p for c in groups[gi]["parts"] for p in c[5]]
        xs = [x for x, _ in pts]; ys = [y for _, y in pts]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        crop = Image.new("RGBA", (x1 - x0 + 1, y1 - y0 + 1), (0, 0, 0, 0))
        spx, cpx = img.load(), crop.load()
        for x, y in pts:
            cpx[x - x0, y - y0] = spx[x, y]
        poses.append(crop)

    scale = tall / poses[0].height  # idle sets the scale for everyone
    small = []
    for p in poses:
        s = p.resize((max(1, round(p.width * scale)), max(1, round(p.height * scale))), Image.BOX)
        a = s.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
        rgb = ImageEnhance.Color(s.convert("RGB")).enhance(1 + 0.5 * boost)
        rgb = ImageEnhance.Contrast(rgb).enhance(1 + 0.35 * boost)
        small.append((rgb, a))

    # One shared palette: paste every pose side by side, quantize once.
    tw = sum(r.width for r, _ in small); th = max(r.height for r, _ in small)
    strip = Image.new("RGB", (tw, th), (0, 0, 0)); x = 0
    for r, _ in small:
        strip.paste(r, (x, 0)); x += r.width
    pal = strip.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)

    padx, pad_top, pad_bot = 1, 1, 3
    W = max(r.width for r, _ in small) + padx * 2
    H = max(r.height for r, _ in small) + pad_top + pad_bot
    frames = []
    for r, a in small:
        q = r.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA")
        q.putalpha(a)
        f = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        f.paste(q, ((W - q.width) // 2, H - pad_bot - q.height), q)  # bottom-centre anchor, shared baseline
        frames.append(f)
    if "--bob" in sys.argv:
        b = Image.new("RGBA", (W, H), (0, 0, 0, 0)); b.paste(frames[0], (0, -1), frames[0]); frames.append(b)

    sheet = Image.new("RGBA", (W * len(frames), H), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * W, 0))
    sheet.save(dst)
    print(f"saved {dst}: {len(frames)} frames of {W}x{H}; heights " + ", ".join(str(p[0].height) for p in small))


if __name__ == "__main__":
    main()
