# RTS (SC1-like) sprite pass for the 8-direction FT renders.
#  - common square crop centred on the pivot (every frame keeps the same centre)
#  - area downscale, hard 1-bit alpha (no anti-aliased edge)
#  - grade: darker mids, more contrast / saturation (pre-rendered 90s look)
#  - ONE shared indexed palette for both tanks, Floyd-Steinberg dither (the gritty render texture)
#  - separate translucent shadow layer (offset silhouette), no outline
# Usage: python ft17_sc.py <render_dir> <out_dir> [colors]
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R, OUT = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv) > 3 else 64
os.makedirs(OUT, exist_ok=True)
ORDER = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
VARS = {'f': '암컷 (기관총)', 'm': '수컷 (37mm 포)'}
SIZES = (64, 128)

def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float64) / 255.0
imgs = {(v, d): load(f'{R}/ft_{v}_{d}.png') for v in VARS for d in ORDER}

# common crop: square around the image centre (= the turning pivot) that holds every frame
H = next(iter(imgs.values())).shape[0]; c = H / 2
ys, xs = np.nonzero(np.any(np.stack([a[..., 3] > 0.5 for a in imgs.values()]), 0))
half = int(np.ceil(max(np.abs(xs - c).max(), np.abs(ys - c).max()) * 1.08 + 2))
lo, hi = max(0, int(c - half)), min(H, int(c + half))
print('crop', lo, hi, 'of', H)

def box(a, n):
    s = a.shape[0]; f = s / n
    im = Image.fromarray((a * 255).round().astype(np.uint8)) if a.ndim == 3 else None
    return np.asarray(im.resize((n, n), Image.BOX)).astype(np.float64) / 255.0

def grade(rgb):
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 1.25                         # saturation
    rgb = np.clip(rgb, 0, 1) ** 1.18                         # darker mids
    return np.clip(0.42 + (rgb - 0.42) * 1.22, 0, 1)         # contrast

low = {}
for key, a in imgs.items():
    a = a[lo:hi, lo:hi]
    pm = a.copy(); pm[..., :3] *= pm[..., 3:4]               # premultiply before the box filter
    for n in SIZES:
        b = box(pm, n); al = b[..., 3]; m = al > 0.5
        rgb = grade(b[..., :3] / np.maximum(al[..., None], 1e-6))
        low[key + (n,)] = (rgb, m)

# one palette for everything (like a game-wide palette, both tanks share it)
allpx = np.concatenate([rgb[m] for rgb, m in low.values()])
rng = np.random.default_rng(0); allpx = allpx[rng.choice(len(allpx), min(len(allpx), 200000), replace=False)]
pal_img = Image.fromarray((allpx * 255).astype(np.uint8).reshape(1, -1, 3), 'RGB').quantize(colors=K, method=Image.Quantize.MEDIANCUT, kmeans=4)
PAL = np.asarray(pal_img.getpalette()[:K * 3], dtype=np.uint8).reshape(K, 3)

def index(rgb, m):
    src = Image.fromarray((rgb * 255).round().astype(np.uint8), 'RGB')
    q = src.quantize(palette=pal_img, dither=Image.Dither.FLOYDSTEINBERG)
    out = np.asarray(q.convert('RGB')).astype(np.float64) / 255.0
    return np.where(m[..., None], out, 0)

def shadow(m, n):
    dx, dy = max(1, round(n * 0.045)), max(1, round(n * 0.03))
    s = np.zeros_like(m); s[dy:, dx:] = m[:-dy, :-dx]
    return s

sprites, shadows = {}, {}
for (v, d, n), (rgb, m) in low.items():
    q = index(rgb, m)
    sprites[(v, d, n)] = Image.fromarray((np.dstack([q, m]) * 255).astype(np.uint8), 'RGBA')
    s = shadow(m, n)
    sh = np.zeros((n, n, 4), np.uint8); sh[s, 3] = 115            # black at ~45 %
    shadows[(v, d, n)] = Image.fromarray(sh, 'RGBA')

def compose(v, d, n):
    im = shadows[(v, d, n)].copy(); im.alpha_composite(sprites[(v, d, n)]); return im

for v in VARS:
    for n in SIZES:
        for layer, get in (('', lambda d: compose(v, d, n)), ('_unit', lambda d: sprites[(v, d, n)]), ('_shadow', lambda d: shadows[(v, d, n)])):
            sheet = Image.new('RGBA', (n * 8, n))
            for i, d in enumerate(ORDER): sheet.paste(get(d), (i * n, 0))
            sheet.save(f'{OUT}/ft17_{v}_8dir_{n}px{layer}.png')
    fdir = f'{OUT}/frames_{v}'; os.makedirs(fdir, exist_ok=True)
    for n in SIZES:
        for d in ORDER: compose(v, d, n).save(f'{fdir}/ft17_{v}_{n}px_{d}.png')
sw = Image.new('RGB', (16 * 12, (K + 15) // 16 * 12))
for i, col in enumerate(PAL): sw.paste(tuple(int(x) for x in col), ((i % 16) * 12, (i // 16) * 12, (i % 16) * 12 + 12, (i // 16) * 12 + 12))
sw.save(f'{OUT}/ft17_palette.png')

# ---------------- preview: on a dark dirt tile, x3 nearest -------------------------------------------
def dirt(w, h, seed=1):
    r = np.random.default_rng(seed)
    base = np.array([62, 52, 40], np.float64)
    nse = r.normal(0, 7, (h // 2 + 1, w // 2 + 1)).repeat(2, 0).repeat(2, 1)[:h, :w]
    big = np.asarray(Image.fromarray(r.normal(0, 1, (h // 16 + 2, w // 16 + 2)).astype(np.float32)).resize((w, h), Image.BICUBIC))
    img = base + nse[..., None] + big[..., None] * np.array([9, 8, 6])
    for _ in range(w * h // 260):                                   # pebbles
        x, y = r.integers(0, w - 2), r.integers(0, h - 2); img[y:y + 1, x:x + 2] += r.choice([-18, 22])
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')

try:
    F = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 22); f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 16)
    TF = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 30)
except OSError: F = f = TF = ImageFont.load_default()
INK, SUB, BG = (232, 226, 210), (160, 154, 140), (24, 22, 20)
Z = 3; n = 64
blocks = []
for v, label in VARS.items():
    field = dirt(n * 8, n + 8, seed=3 if v == 'f' else 5)
    for i, d in enumerate(ORDER): field.alpha_composite(compose(v, d, n), (i * n, 4))
    big = field.resize((field.width * Z, field.height * Z), Image.NEAREST)
    hi_ = dirt(128 * 4, 128, seed=7 if v == 'f' else 9)
    for i, d in enumerate(['NE', 'SE', 'SW', 'NW']): hi_.alpha_composite(compose(v, d, 128), (i * 128, 0))
    hi_ = hi_.resize((hi_.width * 2, hi_.height * 2), Image.NEAREST)
    blk = Image.new('RGBA', (max(big.width, hi_.width), 40 + big.height + 34 + hi_.height + 10), BG)
    dr = ImageDraw.Draw(blk)
    dr.text((0, 4), f'FT-17 {label} — 64px × 8방향 (×3 확대)   N · NE · E · SE · S · SW · W · NW', font=F, fill=INK)
    blk.alpha_composite(big, (0, 40))
    dr.text((0, 40 + big.height + 6), '128px 디테일 (×2 확대)', font=f, fill=SUB)
    blk.alpha_composite(hi_, (0, 40 + big.height + 34))
    blocks.append(blk)
W = max(b.width for b in blocks) + 48
ref_h = 200
refs = []
for v in VARS:
    p = rf'C:\Users\sdagq\Desktop\게임테스트\www\img\enemies\TFT_renault_ft_{v}.png'
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); im.thumbnail((300, ref_h), Image.LANCZOS); refs.append(im)
Ht = 70 + (ref_h + 40 if refs else 0) + sum(b.height + 30 for b in blocks)
sheet = Image.new('RGBA', (W, Ht), BG); dr = ImageDraw.Draw(sheet)
dr.text((24, 18), 'FT-17 암컷 / 수컷 — RTS(스타1풍) 8방향 스프라이트', font=TF, fill=INK)
y = 70
if refs:
    dr.text((24, y), '원본 (게임 일러스트, 같은 Blender 모델)', font=f, fill=SUB); x = 24
    for im in refs:
        card = Image.new('RGBA', (im.width + 16, im.height + 16), (236, 232, 222, 255)); card.alpha_composite(im, (8, 8))
        sheet.alpha_composite(card, (x, y + 24)); x += card.width + 16
    y += ref_h + 40
for b in blocks: sheet.alpha_composite(b, (24, y)); y += b.height + 30
sheet.convert('RGB').save(f'{OUT}/ft17_showcase.png')
print('palette', K, 'colors; saved to', OUT)
