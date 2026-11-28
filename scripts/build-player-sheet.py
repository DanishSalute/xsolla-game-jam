"""Build assets/sprites/player-sheet.png from one generated pose image (terminal tool, lane C).

Usage: python scripts/build-player-sheet.py assets/_raw/player-v2.png assets/sprites/player-sheet.png [--height 34]

The generator draws good single poses but not a real walk cycle (all its "walk" poses came out identical),
so the walk is built here from the idle pose: the leg band under the tunic is split into a back leg and a
front leg and each is moved, the body bobs 1 px, and the sword arm and shield swing 1 px against the legs.
Every pose shares ONE scale (idle sets it) and ONE palette, bottom-centre anchored on one frame size.

Frame order (put in assets/manifest.json):
  0 idle   1-4 walk (contact, pass, contact, pass)   5 strike windup   6 strike follow-through
  7 hurt   8 dead   9 idle breathe (1 px squash)
"""
import importlib.util
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageEnhance

spec = importlib.util.spec_from_file_location("sp", Path(__file__).with_name("sprite-process.py"))
sp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sp)

# Pose boxes (x0, y0, x1, y1) in the 1024x1024 generated image assets/_raw/player-v2.png.
BOXES = {
    "idle": (0, 55, 235, 350),
    "strike": (462, 355, 700, 655),
    "hurt": (505, 675, 700, 968),
    "dead": (705, 755, 1015, 975),
}


def opt(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def biggest_parts(img, keep=0.04):
    """Drop specks (zzz, sparkles): keep 8-connected alpha parts with at least `keep` of the largest area."""
    px = img.load()
    w, h = img.size
    seen = bytearray(w * h)
    comps = []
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
            comps.append(comp)
    big = max(len(c) for c in comps)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    opx = out.load()
    for c in comps:
        if len(c) >= big * keep:
            for x, y in c:
                opx[x, y] = px[x, y]
    return out.crop(out.getbbox())


def outline(img):
    """1 px outline outside the silhouette, in a dark shade of the neighbouring pixel (not pure black)."""
    w, h = img.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    out.alpha_composite(img, (1, 1))
    src, opx = out.copy().load(), out.load()
    for y in range(h + 2):
        for x in range(w + 2):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w + 2 and 0 <= ny < h + 2 and src[nx, ny][3]:
                    r, g, b, _ = src[nx, ny]
                    opx[x, y] = (int(r * 0.28) + 10, int(g * 0.25) + 8, int(b * 0.3) + 20, 255)
                    break
    return out


def shift_region(src, box, dx, dy):
    """Copy of `src` with the pixels inside `box` moved by (dx, dy); the hole they leave is cleared first."""
    out = src.copy()
    region = src.crop(box)
    out.paste((0, 0, 0, 0), box)
    out.alpha_composite(region, (box[0] + dx, box[1] + dy))
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    tall = int(opt("--height", 40))
    colors = int(opt("--colors", 48))
    boost = 0.3
    raw = Image.open(src).convert("RGBA")

    poses = {}
    for name, box in BOXES.items():
        cut, _ = sp.key_out(raw.crop(box))
        poses[name] = biggest_parts(cut)

    scale = tall / poses["idle"].height
    small = {}
    for name, p in poses.items():
        s = p.resize((max(1, round(p.width * scale)), max(1, round(p.height * scale))), Image.BOX)
        a = s.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
        rgb = ImageEnhance.Color(s.convert("RGB")).enhance(1 + 0.5 * boost)
        rgb = ImageEnhance.Contrast(rgb).enhance(1 + 0.35 * boost)
        small[name] = (rgb, a)

    # One shared palette for every pose.
    tw = sum(r.width for r, _ in small.values()); th = max(r.height for r, _ in small.values())
    strip = Image.new("RGB", (tw, th)); x = 0
    for r, _ in small.values():
        strip.paste(r, (x, 0)); x += r.width
    pal = strip.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = {}
    for name, (r, a) in small.items():
        img = r.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA"); img.putalpha(a)
        q[name] = img

    W = max(i.width for i in q.values()) + 4
    W += W % 2
    H = max(i.height for i in q.values()) + 6
    pad_bot = 5  # views anchor at 0.85 of frame height: this puts the feet ~2 px under the anchor (on the shadow)

    def outline_frame(f):
        return outline(f).crop((1, 1, W + 1, H + 1))

    def place(img, ox=0, oy=0):
        f = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        f.alpha_composite(img, ((W - img.width) // 2 + ox, H - pad_bot - img.height + oy))
        return f

    # Walk frames from idle. Leg band = bottom ~22% of the idle pose; back leg = left half, front = right half
    # (sprite faces right). Upper body = everything above the leg band.
    idle = q["idle"]
    iw, ih = idle.size
    leg_top = round(ih * 0.82)
    # Find the gap between the two legs in the leg band to split them cleanly.
    ipx = idle.load()
    # Split between the two feet: the widest empty column run in the bottom rows, near the middle.
    feet = [any(ipx[x, y][3] for y in range(ih - 3, ih)) for x in range(iw)]
    xs = [x for x in range(iw) if feet[x]]
    gaps = [x for x in range(xs[0], xs[-1]) if not feet[x]]
    split = (gaps[0] + gaps[-1] + 1) // 2 if gaps else iw // 2
    back_leg = (0, leg_top, split, ih)
    front_leg = (split, leg_top, iw, ih)
    upper = (0, 0, iw, leg_top)

    def walk(front_dx, back_dx, front_dy, back_dy, body_dy, arm_dx):
        canvas = Image.new("RGBA", (iw + 8, ih + 4), (0, 0, 0, 0))
        legs = Image.new("RGBA", (iw + 8, ih + 4), (0, 0, 0, 0))
        legs.alpha_composite(idle.crop(back_leg), (4 + back_leg[0] + back_dx, 2 + leg_top + back_dy))
        legs.alpha_composite(idle.crop(front_leg), (4 + front_leg[0] + front_dx, 2 + leg_top + front_dy))
        body = idle.crop(upper)
        
        if arm_dx:  # shield (front, right edge) swings with the stride; only its outer columns move
            body = shift_region(body, (body.width - 4, round(body.height * 0.5), body.width, body.height), arm_dx, 0)
        canvas.alpha_composite(legs)
        canvas.alpha_composite(body, (4, 2 + body_dy))
        return canvas.crop((0, 0, iw + 8, ih + 2))  # fixed box: same baseline and centre as idle

    walk_frames = [
        walk(+2, -2, 0, 0, 1, 1),    # contact: front leg forward, back leg back, body low
        walk(0, 0, -1, 0, -1, 0),    # pass: front leg lifted, body high
        walk(-2, +2, 0, 0, 1, -1),   # contact: legs swapped
        walk(0, 0, 0, -1, -1, 0),    # pass: back leg lifted
    ]

    breathe = idle.resize((iw, ih - 1), Image.NEAREST)
    frames = [place(idle)]
    frames += [place(f) for f in walk_frames]
    # Windup = idle leaned back 1 px (the idle already holds the sword raised behind).
    frames.append(place(shift_region(idle, (0, 0, iw, leg_top), -1, 0)))
    frames.append(place(q["strike"].transpose(Image.FLIP_LEFT_RIGHT)))  # generator slashed to the left
    frames.append(place(q["hurt"], -1))
    frames.append(place(q["dead"]))
    frames.append(place(breathe))

    frames = [outline_frame(f) for f in frames]
    sheet = Image.new("RGBA", (W * len(frames), H), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.alpha_composite(f, (i * W, 0))
    sheet.save(dst)
    print(f"saved {dst}: {len(frames)} frames of {W}x{H}; leg split x={split}/{iw}, leg band from y={leg_top}/{ih}")


if __name__ == "__main__":
    main()
