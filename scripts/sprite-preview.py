"""Contact sheet: raw image + sprite at 12x over night-blue and sand. Usage: python scripts/sprite-preview.py <raw.png> <sprite.png> <out.png> [scale]"""
import sys
from PIL import Image
raw, spr, out = sys.argv[1:4]
scale = int(sys.argv[4]) if len(sys.argv) > 4 else 12
r = Image.open(raw).convert('RGB'); r.thumbnail((256, 256))
s = Image.open(spr).convert('RGBA'); big = s.resize((s.width * scale, s.height * scale), Image.NEAREST)
real = Image.new('RGBA', (s.width * 2, s.height * 2), (27, 33, 64, 255)); real.alpha_composite(s.resize((s.width * 2, s.height * 2), Image.NEAREST))
W = 256 + (big.width + 16) * 2 + real.width + 40; H = max(256, big.height + 16)
sheet = Image.new('RGB', (W, H), (40, 40, 50)); sheet.paste(r, (0, 0)); x = 266
for bg in [(27, 33, 64), (217, 184, 124)]:
    c = Image.new('RGBA', (big.width, big.height), bg + (255,)); c.alpha_composite(big); sheet.paste(c.convert('RGB'), (x, 8)); x += big.width + 16
sheet.paste(real.convert('RGB'), (x, 8)); sheet.save(out)
