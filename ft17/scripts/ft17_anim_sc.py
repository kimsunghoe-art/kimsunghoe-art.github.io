# RTS (SC1-like) sprite pass for the 8-direction x N-frame driving renders of the user's FT (female / male).
#  same look as ft17_sc.py + edge emphasis (darker rim, strongest on the bottom-right, away from the sun)
#  outputs: per tank sprite sheets (rows = 8 directions N..NW, columns = frames), unit / shadow layers,
#           single frames, animated GIF previews (in place, and both tanks patrolling an octagon on dirt).
# Usage: python ft17_anim_sc.py <render_dir> <out_dir> [colors]
import sys, os, glob, re, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R, OUT = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv) > 3 else 64
os.makedirs(OUT, exist_ok=True)
ORDER = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
VARS = {'f': '암컷 (기관총)', 'm': '수컷 (37mm 포)'}
SIZES = (64, 128)
NF = 1 + max(int(re.search(r'_(\d+)\.png$', p).group(1)) for p in glob.glob(f'{R}/ft_*_*_*.png'))
print('frames per direction:', NF)

def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float64) / 255.0
imgs = {(v, d, k): load(f'{R}/ft_{v}_{d}_{k}.png') for v in VARS for d in ORDER for k in range(NF)}

H = next(iter(imgs.values())).shape[0]; c = H / 2
ys, xs = np.nonzero(np.any(np.stack([a[..., 3] > 0.5 for a in imgs.values()]), 0))
half = int(np.ceil(max(np.abs(xs - c).max(), np.abs(ys - c).max()) * 1.08 + 2))
lo, hi = max(0, int(c - half)), min(H, int(c + half))

def box(a, n):
    return np.asarray(Image.fromarray((a * 255).round().astype(np.uint8)).resize((n, n), Image.BOX)).astype(np.float64) / 255.0

def grade(rgb):
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 1.25
    rgb = np.clip(rgb, 0, 1) ** 1.18
    return np.clip(0.42 + (rgb - 0.42) * 1.22, 0, 1)

def rim(rgb, m):
    """darken the silhouette's own edge pixels: bottom / right edges x0.55, top / left x0.78"""
    pad = np.pad(m, 1)
    out_r, out_d = ~pad[1:-1, 2:], ~pad[2:, 1:-1]
    out_l, out_u = ~pad[1:-1, :-2], ~pad[:-2, 1:-1]
    dr = m & (out_r | out_d); ul = m & (out_l | out_u) & ~dr
    rgb = rgb.copy(); rgb[dr] *= 0.55; rgb[ul] *= 0.78
    return rgb

low = {}
for key, a in imgs.items():
    a = a[lo:hi, lo:hi]; pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
    for n in SIZES:
        b = box(pm, n); al = b[..., 3]; m = al > 0.5
        rgb = grade(b[..., :3] / np.maximum(al[..., None], 1e-6))
        low[key + (n,)] = (rim(rgb, m), m)

allpx = np.concatenate([rgb[m] for rgb, m in low.values()])
rng = np.random.default_rng(0); allpx = allpx[rng.choice(len(allpx), min(len(allpx), 250000), replace=False)]
pal_img = Image.fromarray((allpx * 255).astype(np.uint8).reshape(1, -1, 3), 'RGB').quantize(colors=K, method=Image.Quantize.MEDIANCUT, kmeans=4)

PALF = np.asarray(pal_img.getpalette()[:K * 3], dtype=np.float64).reshape(K, 3) / 255.0
def hue_dist(a, b):
    """chroma-direction distance: catches a dark brown dithered into the marking's blue / red"""
    ca, cb = a - a.mean(-1, keepdims=True), b - b.mean(-1, keepdims=True)
    return np.abs(ca - cb).sum(-1)

def index(rgb, m):
    src = Image.fromarray((rgb * 255).round().astype(np.uint8), 'RGB')
    q1 = np.asarray(src.quantize(palette=pal_img, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB')).astype(np.float64) / 255.0
    near = PALF[((rgb[..., None, :] - PALF) ** 2).sum(-1).argmin(-1)]           # plain nearest colour, no dither
    bad = hue_dist(q1, rgb) > 0.16                                               # dither pushed it to another hue
    q = np.where(bad[..., None], near, q1)
    return np.where(m[..., None], q, 0)

unit, shad = {}, {}
for (v, d, k, n), (rgb, m) in low.items():
    unit[(v, d, k, n)] = Image.fromarray((np.dstack([index(rgb, m), m]) * 255).astype(np.uint8), 'RGBA')
    dx, dy = max(1, round(n * 0.045)), max(1, round(n * 0.03))
    s = np.zeros_like(m); s[dy:, dx:] = m[:-dy, :-dx]
    sh = np.zeros((n, n, 4), np.uint8); sh[s, 3] = 115
    shad[(v, d, k, n)] = Image.fromarray(sh, 'RGBA')

def comp(v, d, k, n):
    im = shad[(v, d, k, n)].copy(); im.alpha_composite(unit[(v, d, k, n)]); return im

# sheets: rows = directions, columns = frames
for v in VARS:
    fdir = f'{OUT}/frames_{v}'; os.makedirs(fdir, exist_ok=True)
    for n in SIZES:
        for layer, get in (('', comp), ('_unit', lambda *a: unit[a]), ('_shadow', lambda *a: shad[a])):
            sheet = Image.new('RGBA', (n * NF, n * 8))
            for r, d in enumerate(ORDER):
                for k in range(NF): sheet.paste(get(v, d, k, n), (k * n, r * n))
            sheet.save(f'{OUT}/ft17_{v}_drive_{n}px{layer}.png')
        for d in ORDER:
            for k in range(NF): comp(v, d, k, n).save(f'{fdir}/ft17_{v}_{n}px_{d}_{k}.png')

# ---------------- previews ---------------------------------------------------------------------------
def dirt(w, h, seed=1):
    r = np.random.default_rng(seed)
    nse = r.normal(0, 7, (h // 2 + 1, w // 2 + 1)).repeat(2, 0).repeat(2, 1)[:h, :w]
    big = np.asarray(Image.fromarray(r.normal(0, 1, (h // 16 + 2, w // 16 + 2)).astype(np.float32)).resize((w, h), Image.BICUBIC))
    img = np.array([62, 52, 40], np.float64) + nse[..., None] + big[..., None] * np.array([9, 8, 6])
    for _ in range(w * h // 260):
        x, y = r.integers(0, w - 2), r.integers(0, h - 2); img[y:y + 1, x:x + 2] += r.choice([-18, 22])
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')

def save_gif(frames, path, ms):
    pal_src = frames[0].convert('RGB').quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    fr = [f.convert('RGB').quantize(palette=pal_src, dither=Image.Dither.NONE) for f in frames]
    fr[0].save(path, save_all=True, append_images=fr[1:], duration=ms, loop=0, optimize=False, disposal=1)

# 1) in place: both tanks, 8 directions, the driving cycle
n, Z = 64, 3
bg = dirt(n * 8, n * 2 + 10, seed=11)
frames = []
for k in range(NF):
    f = bg.copy()
    for r, v in enumerate(VARS):
        for i, d in enumerate(ORDER): f.alpha_composite(comp(v, d, k, n), (i * n, 4 + r * (n + 2)))
    frames.append(f.resize((f.width * Z, f.height * Z), Image.NEAREST))
save_gif(frames, f'{OUT}/ft17_drive_inplace.gif', 110)

# 2) patrol: both tanks drive an octagon on the ground (screen motion foreshortened like the camera, 42 deg)
SIN_EL = math.sin(math.radians(42))
HEAD = {'E': (1, 0), 'SE': (1, 1), 'S': (0, 1), 'SW': (-1, 1), 'W': (-1, 0), 'NW': (-1, -1), 'N': (0, -1), 'NE': (1, -1)}
PATH = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
LEG = 26                    # frames per leg; ~0.9 px per frame on the ground ~ the track speed (no sliding)
SPEED = 0.9
pts, dirs = [], []
x = y = 0.0
for d in PATH:
    hx, hy = HEAD[d]; L = math.hypot(hx, hy)
    for _ in range(LEG):
        pts.append((x, y)); dirs.append(d)
        x += hx / L * SPEED; y += hy / L * SPEED * SIN_EL
xs_, ys_ = [p[0] for p in pts], [p[1] for p in pts]
W_, H_ = int(max(xs_) - min(xs_)) + n + 24, int(max(ys_) - min(ys_)) + n + 24
ox, oy = 12 - min(xs_), 12 - min(ys_)
field = dirt(W_, H_, seed=21)
T = len(pts); frames = []
for t in range(T):
    f = field.copy()
    cars = []
    for v, phase in (('f', 0), ('m', T // 2)):
        i = (t + phase) % T
        cars.append((pts[i][1], v, i))
    for _, v, i in sorted(cars):                       # the lower one on screen is drawn last
        px, py = pts[i]
        f.alpha_composite(comp(v, dirs[i], i % NF, n), (int(round(px + ox)), int(round(py + oy))))
    frames.append(f.resize((f.width * Z, f.height * Z), Image.NEAREST))
save_gif(frames, f'{OUT}/ft17_patrol.gif', 70)

# 3) still contact sheet (frames side by side, x3) for the showcase
try:
    F = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 22); f_ = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 16)
except OSError: F = f_ = ImageFont.load_default()
BG, INK, SUB = (24, 22, 20), (232, 226, 210), (160, 154, 140)
blocks = []
for v, label in VARS.items():
    s = Image.open(f'{OUT}/ft17_{v}_drive_64px.png')
    d_ = dirt(s.width, s.height, seed=31 if v == 'f' else 41); d_.alpha_composite(s)
    big = d_.resize((d_.width * 3, d_.height * 3), Image.NEAREST)
    blk = Image.new('RGBA', (big.width + 70, big.height + 40), BG); dr = ImageDraw.Draw(blk)
    dr.text((0, 4), label, font=F, fill=INK)
    for r, d in enumerate(ORDER): dr.text((big.width + 12, 40 + r * n * 3 + n * 3 // 2 - 10), d, font=f_, fill=SUB)
    blk.alpha_composite(big, (0, 40)); blocks.append(blk)
W = sum(b.width for b in blocks) + 40 * len(blocks) + 24
sheet = Image.new('RGBA', (W, max(b.height for b in blocks) + 110), BG); dr = ImageDraw.Draw(sheet)
dr.text((24, 16), f'FT-17 주행 스프라이트 — 64px, 8방향 × {NF}프레임 (모델에서 프레임마다 다시 렌더)', font=F, fill=INK)
dr.text((24, 48), '세로 = 방향 (N→NW), 가로 = 프레임 0→%d · 궤도 링크가 한 칸 전진하면 0번으로 이어짐' % (NF - 1), font=f_, fill=SUB)
x = 24
for b in blocks: sheet.alpha_composite(b, (x, 84)); x += b.width + 40
sheet.convert('RGB').save(f'{OUT}/ft17_drive_sheet.png')
print('done ->', OUT, '| gif frames: in-place', NF, 'patrol', T)
