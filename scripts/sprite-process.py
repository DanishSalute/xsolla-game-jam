"""Turn a generated image on a flat magenta background into an engine-ready sprite (terminal tool).

Usage: python scripts/sprite-process.py <in.png> <out.png> <W>x<H> [--colors 16] [--pad 1] [--outline] [--mode] [--outer] [--height N]

--outline: repaint the outermost opaque pixels in the Cozy Meadow outline colour #3b2a1e (JAM.md),
because the box downscale blends the 1px outline into the body.
--mode: downscale by taking the most common colour of each block instead of the average (crisper colours,
no muddy blends; best for detailed renders such as the Cozy Meadow zombie).
--outer: draw the outline one pixel OUTSIDE the body instead of repainting the edge (thin arms survive).
--height N: subject height in pixels including the --outer outline (match a mob to the player's ~39 px).

Steps (create-game-assets skill, raster QA): key out magenta with a distance threshold, crop to the
subject, fit it into W x H keeping aspect with a small pad, downscale with a box filter (averages
blocks, so thin outlines survive), quantize to a small palette, hard-threshold alpha (no halos), and
bottom-centre anchor on a fixed canvas. Needs Pillow: python -m pip install pillow
"""
import sys
from PIL import Image

def key_out(img, tol=70):
    """Background -> transparent by flood fill from the image border. The generator's backdrop is not always
    one flat colour (it drifts from #E8308C and sometimes fades magenta -> navy), so the keys are the dominant
    colour clusters along the four borders, not one corner colour. Flood fill (not a global colour test) keeps
    purple or pink subjects intact: only background connected to the border is removed.
    Returns (image, key) where key is the main (most common) background colour."""
    from collections import Counter, deque
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    edge = ([px[x, 0] for x in range(w)] + [px[x, h - 1] for x in range(w)]
            + [px[0, y] for y in range(h)] + [px[w - 1, y] for y in range(h)])
    q8 = Counter((c[0] // 16 * 16 + 8, c[1] // 16 * 16 + 8, c[2] // 16 * 16 + 8) for c in edge)
    total = sum(q8.values())
    keys = [k for k, n in q8.most_common(6) if n / total >= 0.06]
    key = keys[0]
    near = lambda c: any(abs(c[0] - k[0]) + abs(c[1] - k[1]) + abs(c[2] - k[2]) < tol for k in keys)
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]:
            continue
        seen[y * w + x] = 1
        if not near(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        q.append((x + 1, y)); q.append((x - 1, y)); q.append((x, y + 1)); q.append((x, y - 1))
    return img, key


def peel_pink(img, key, max_layers=40):
    """Remove the generator's ground-shadow fringe that the flood fill can't reach. The shadow is the background
    colour darkened: same hue ratios, lower brightness. A pixel is fringe only if its colour is the background
    scaled by a factor k in 0.35..1.0 (per-channel ratio match), so a purple hat or robe that is merely pinkish
    is kept. Peeled edge-in after the downscale, where the band is a few pixels thick."""
    px = img.load()
    w, h = img.size
    kr, kg, kb = key

    def shade(c):
        if not c[3] or kr == 0:
            return False
        k = c[0] / kr
        if not 0.35 <= k <= 1.05:
            return False
        return abs(c[1] - kg * k) < 28 and abs(c[2] - kb * k) < 28

    for _ in range(max_layers):
        kill = []
        for y in range(h):
            for x in range(w):
                if not shade(px[x, y]):
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or px[nx, ny][3] == 0:
                        kill.append((x, y)); break
        if not kill:
            break
        for x, y in kill:
            px[x, y] = (0, 0, 0, 0)
    return img


def drop_shadow_blobs(img):
    """Remove detached blobs that are mostly dark blue-grey: the generator's floating ground shadow, which is
    not a shade of the background so peel_pink can't see it. Components are 8-connected on alpha > 0."""
    from collections import deque
    px = img.load()
    w, h = img.size
    seen = bytearray(w * h)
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
            bw, bh = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
            # Shadow = a flat, wide, dark blob in the bottom fifth. Judge by shape and brightness, not hue:
            # the generator tints it purple or blue depending on the sprite.
            dark = sum(1 for x, y in comp if max(px[x, y][:3]) < 150) / len(comp)  # shadow is a dim colour
            if bw >= 3 * bh and bw >= w * 0.4 and min(ys) > h * 0.8 and dark > 0.8:
                for x, y in comp:
                    px[x, y] = (0, 0, 0, 0)
    return img


def drop_specks(img, min_frac=0.05):
    """Remove small detached components (floor pebbles, sparkle dust the generator leaves around the subject).
    A component smaller than min_frac of the largest one is dropped."""
    from collections import deque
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
    if not comps:
        return img
    biggest = max(len(c) for c in comps)
    for c in comps:
        if len(c) < biggest * min_frac:
            for x, y in c:
                px[x, y] = (0, 0, 0, 0)
    return img


def add_outline(img, colour=(59, 42, 30, 255)):
    """Opaque pixels that touch transparency (4-neighbour) or the canvas edge become the outline colour."""
    px = img.load()
    w, h = img.size
    solid = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0
    edge = [(x, y) for y in range(h) for x in range(w)
            if px[x, y][3] and not all(solid(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in edge:
        px[p] = colour
    return img


def mode_down(img, nw, nh, q=12):
    """Downscale where each output pixel is the most common (quantised) colour of its source block."""
    from collections import Counter
    px = img.load()
    out = Image.new("RGBA", (nw, nh))
    o = out.load()
    for y in range(nh):
        y0 = int(y * img.height / nh); y1 = max(y0 + 1, int((y + 1) * img.height / nh))
        for x in range(nw):
            x0 = int(x * img.width / nw); x1 = max(x0 + 1, int((x + 1) * img.width / nw))
            c = Counter()
            for yy in range(y0, y1):
                for xx in range(x0, x1):
                    p = px[xx, yy]
                    c[(p[0] // q, p[1] // q, p[2] // q, p[3] > 127)] += 1
            (r, g, b, a), _ = c.most_common(1)[0]
            o[x, y] = (r * q + q // 2, g * q + q // 2, b * q + q // 2, 255 if a else 0)
    return out


def add_outer_outline(img, colour=(59, 42, 30, 255)):
    """Transparent pixels that touch the body (4-neighbour) become the outline colour."""
    px = img.load()
    w, h = img.size
    ring = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] == 0 and any(
        0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in ring:
        px[p] = colour
    return img


def mode_main(src, dst, W, H, opts, pad):
    img, _ = key_out(Image.open(src))
    if "--keep-specks" not in opts:
        img = drop_specks(img, 0.02)
    img = img.crop(img.getbbox())
    outer = 2 if "--outer" in opts else 0
    th = int(opts[opts.index("--height") + 1]) - outer if "--height" in opts else H - pad * 2 - outer
    s = min(th / img.height, (W - pad * 2 - outer) / img.width)
    nw, nh = max(1, round(img.width * s)), max(1, round(img.height * s))
    small = mode_down(img, nw, nh)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(small, ((W - nw) // 2, H - pad - outer // 2 - nh), small)  # bottom-centre anchor
    if outer:
        canvas = add_outer_outline(canvas)
    elif "--outline" in opts:
        canvas = add_outline(canvas)
    canvas.save(dst)
    print(f"saved {dst} {W}x{H}, subject {nw + outer}x{nh + outer} (mode downscale)")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--") and not a.replace(".", "").isdigit()]
    opts = sys.argv[1:]
    src, dst, size = args[0], args[1], args[2]
    W, H = (int(v) for v in size.lower().split("x"))
    colors = int(opts[opts.index("--colors") + 1]) if "--colors" in opts else 16
    pad = int(opts[opts.index("--pad") + 1]) if "--pad" in opts else 1
    if "--mode" in opts:
        return mode_main(src, dst, W, H, opts, pad)

    img, key = key_out(Image.open(src))
    if "--keep-pink" not in opts:
        if "--keep-specks" not in opts:
            img = drop_specks(img, 0.02)  # full resolution, BEFORE the crop, so loose floor pebbles don't set the subject box
        img = drop_shadow_blobs(img)  # full resolution: after the downscale the gap to the body is blurred shut
    box = img.getbbox()
    if not box:
        sys.exit("nothing left after keying out magenta")
    img = img.crop(box)

    # Fit inside the canvas minus padding, keep aspect.
    fw, fh = W - pad * 2, H - pad * 2
    s = min(fw / img.width, fh / img.height)
    nw, nh = max(1, round(img.width * s)), max(1, round(img.height * s))
    small = img.resize((nw, nh), Image.BOX)
    if "--keep-pink" not in opts:
        small = peel_pink(small, key)
        small = small.crop(small.getbbox()) or small
        nw, nh = small.size
    if "--boost" in opts:  # small sprites lose contrast when averaged: push saturation and contrast back up
        from PIL import ImageEnhance
        a = small.getchannel("A")
        k = float(opts[opts.index("--boost") + 1])
        rgb0 = ImageEnhance.Color(small.convert("RGB")).enhance(1 + 0.5 * k)
        rgb0 = ImageEnhance.Contrast(rgb0).enhance(1 + 0.35 * k)
        small = rgb0.convert("RGBA"); small.putalpha(a)

    # Quantize colour only (alpha handled separately so edges stay crisp).
    alpha = small.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
    # Quantize on an opaque copy. Median-cut merges tiny accent colours (yellow eyes, white glints) into the big
    # areas, so build the palette from a sample where every pixel is weighted by its saturation: accents survive.
    base = small.convert("RGB")
    hsv = base.convert("HSV")
    boosted = Image.new("RGB", (base.width * 3, base.height))
    boosted.paste(base, (0, 0)); boosted.paste(base, (base.width, 0)); boosted.paste(base, (base.width * 2, 0))
    px_b, px_h = base.load(), hsv.load()
    extra = Image.new("RGB", (base.width, base.height))
    ex = extra.load()
    for y in range(base.height):
        for x in range(base.width):
            ex[x, y] = px_b[x, y] if px_h[x, y][1] > 150 and px_h[x, y][2] > 170 else (0, 0, 0)  # bright + saturated only
    pal_src = Image.new("RGB", (base.width * 2, base.height)); pal_src.paste(base, (0, 0)); pal_src.paste(extra, (base.width, 0))
    pal = pal_src.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = base.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")
    sprite = rgb.convert("RGBA")
    sprite.putalpha(alpha)

    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(sprite, ((W - nw) // 2, H - pad - nh), sprite)  # bottom-centre anchor
    if "--outline" in opts:
        canvas = add_outline(canvas)
    canvas.save(dst)
    used = len({p[:3] for p in canvas.get_flattened_data() if p[3]}) if hasattr(canvas, 'get_flattened_data') else len({p[:3] for p in canvas.getdata() if p[3]})
    print(f"saved {dst} {W}x{H}, subject {nw}x{nh}, {used} colours")


if __name__ == "__main__":
    main()
