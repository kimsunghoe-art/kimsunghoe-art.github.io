# RTS (SC1-like) layered sprites for the user's FT (female / male):
#   hull   : 8 directions x 4 driving frames (turret removed)
#   turret : 8 directions x [idle, fire0, fire1, fire2] (its own facing, drawn over the hull)
#   anchors: where the turret's traverse axis sits in every hull direction (pixels)
# Same look as ft17_anim_sc.py (grade, rim, shared palette, hue-safe dither, separate shadow) + muzzle flash ramp.
# Usage: python ft17_layers_sc.py <render_dir> <out_dir> [colors]
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R, OUT = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv) > 3 else 64
os.makedirs(OUT, exist_ok=True)
ORDER = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
TFR = ['idle', 'fire0', 'fire1', 'fire2']
VARS = {'f': '암컷 (기관총)', 'm': '수컷 (37mm 포)'}
SIZES = (64, 128)
NF = 4

def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float64) / 255.0
HRES = load(f'{R}/ft_f_N_0.png').shape[0]
TRES = load(f'{R}/tur_f_N_idle.png').shape[0]
ANCH = {v: json.load(open(f'{R}/anchor_{v}.json'))['ring_px'] for v in VARS}

def box(a, n):
    return np.asarray(Image.fromarray((a * 255).round().astype(np.uint8)).resize((n, n), Image.BOX)).astype(np.float64) / 255.0

def grade(rgb):
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 1.25
    rgb = np.clip(rgb, 0, 1) ** 1.18
    return np.clip(0.42 + (rgb - 0.42) * 1.22, 0, 1)

def rim(rgb, m):
    pad = np.pad(m, 1)
    dr = m & (~pad[1:-1, 2:] | ~pad[2:, 1:-1]); ul = m & (~pad[1:-1, :-2] | ~pad[:-2, 1:-1]) & ~dr
    rgb = rgb.copy(); rgb[dr] *= 0.55; rgb[ul] *= 0.78
    return rgb

def lowres(a, n, base=None):
    """base: the idle turret mask -> pixels that are NEW in this frame (the flash) keep a lower alpha cut,
    so the flash's faint root stays joined to the muzzle"""
    pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
    b = box(pm, n); al = b[..., 3]; m = al > 0.5
    raw = np.clip(b[..., :3] / np.maximum(al[..., None], 1e-6), 0, 1)
    if base is not None:
        lum = (raw * [0.299, 0.587, 0.114]).sum(-1)
        m = np.where(near(base), al > 0.5, m | (al > 0.15))   # next to the turret: normal cut (no lit halo)
    return raw, m

def near(mk):
    """the mask grown by one pixel (8-neighbours)"""
    p = np.pad(mk, 1); g = np.zeros_like(mk)
    for dy in (0, 1, 2):
        for dx in (0, 1, 2): g |= p[dy:dy + mk.shape[0], dx:dx + mk.shape[1]]
    return g

FIRE = np.array([[255, 252, 214], [255, 226, 110], [255, 170, 48], [232, 104, 28], [170, 52, 18]], np.float64) / 255.0

# ---- downscale everything ---------------------------------------------------------------------------
hull, tur = {}, {}
for v in VARS:
    for n in SIZES:
        tn = round(TRES * n / HRES)
        for d in ORDER:
            for k in range(NF):
                raw, m = lowres(load(f'{R}/ft_{v}_{d}_{k}.png'), n)
                hull[(v, d, k, n)] = [rim(grade(raw), m), m, np.zeros_like(m)]
            idle_raw, idle_m = lowres(load(f'{R}/tur_{v}_{d}_idle.png'), tn)
            for f in TFR:
                raw, m = (idle_raw, idle_m) if f == 'idle' else lowres(load(f'{R}/tur_{v}_{d}_{f}.png'), tn, idle_m)
                lum = (raw * [0.299, 0.587, 0.114]).sum(-1)
                # muzzle flash = pixels the idle turret does not have (or a near-white flash over the turret);
                # the turret's own flash-lit glow stays as rendered, it is not fire
                over = idle_m & (lum > 0.92) & (np.abs(raw - idle_raw).sum(-1) > 0.8)
                ring = near(idle_m) & ~idle_m                      # the turret's own soft edge: fire only if bright
                fl = (m & ~near(idle_m) & (lum > 0.3)) | (m & over) if f != 'idle' \
                    else np.zeros_like(m)
                rgb = rim(grade(raw), m)
                if fl.any():
                    t = np.clip((0.97 - lum[fl]) / 0.52, 0, 0.999) * (len(FIRE) - 1)
                    i0 = t.astype(int); w = (t - i0)[:, None]
                    rgb[fl] = FIRE[i0] * (1 - w) + FIRE[np.minimum(i0 + 1, len(FIRE) - 1)] * w
                tur[(v, d, f, n)] = [rgb, m, fl]
# destroyed tank (hull + turret in one piece, burnt): one frame per direction
wreck = {}
for v in VARS:
    for n in SIZES:
        for d in ORDER:
            p = f'{R}/ft_{v}_{d}_wreck.png'
            if os.path.exists(p):
                raw, m = lowres(load(p), n)
                wreck[(v, d, n)] = [rim(grade(raw), m), m, np.zeros_like(m)]
HAS_WRECK = len(wreck) == len(VARS) * len(SIZES) * len(ORDER)

# ---- one palette (body colours) + the fire ramp + the wreck's burnt / glowing shades -------------------
body = np.concatenate([L[0][L[1] & ~L[2]] for L in list(hull.values()) + list(tur.values())])
rng = np.random.default_rng(0); body = body[rng.choice(len(body), min(len(body), 250000), replace=False)]
bp = Image.fromarray((body * 255).astype(np.uint8).reshape(1, -1, 3), 'RGB').quantize(colors=K, method=Image.Quantize.MEDIANCUT, kmeans=4)
cols = np.asarray(bp.getpalette()[:K * 3], np.uint8).reshape(K, 3)
cols = np.concatenate([cols, (FIRE * 255).round().astype(np.uint8)])
if HAS_WRECK:
    wpx = np.concatenate([L[0][L[1]] for L in wreck.values()])
    wpx = wpx[rng.choice(len(wpx), min(len(wpx), 120000), replace=False)]
    wp = Image.fromarray((wpx * 255).astype(np.uint8).reshape(1, -1, 3), 'RGB').quantize(colors=12, method=Image.Quantize.MEDIANCUT, kmeans=4)
    cols = np.concatenate([cols, np.asarray(wp.getpalette()[:36], np.uint8).reshape(12, 3)])
PALF = cols.astype(np.float64) / 255.0
pal_img = Image.new('P', (1, 1)); flat = list(cols.reshape(-1)); pal_img.putpalette(flat + flat[:3] * (256 - len(cols)))

def hue_dist(a, b):
    ca, cb = a - a.mean(-1, keepdims=True), b - b.mean(-1, keepdims=True)
    return np.abs(ca - cb).sum(-1)

def index(rgb, m, fl):
    q1 = np.asarray(Image.fromarray((rgb * 255).round().astype(np.uint8), 'RGB')
                    .quantize(palette=pal_img, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB')).astype(np.float64) / 255.0
    near = PALF[((rgb[..., None, :] - PALF) ** 2).sum(-1).argmin(-1)]
    q = np.where(((hue_dist(q1, rgb) > 0.16) | fl)[..., None], near, q1)       # flash: exact ramp, no dither
    return np.where(m[..., None], q, 0)

def rgba(rgb, m): return Image.fromarray((np.dstack([rgb, m]) * 255).astype(np.uint8), 'RGBA')
def shadow_mask(m, n):
    dx, dy = max(1, round(n * 0.045)), max(1, round(n * 0.03))
    s = np.zeros_like(m); s[dy:, dx:] = m[:-dy, :-dx]; return s

HU, HS, TU, TS = {}, {}, {}, {}
for key, (rgb, m, fl) in hull.items():
    HU[key] = rgba(index(rgb, m, fl), m); HS[key] = shadow_mask(m, key[-1])
for key, (rgb, m, fl) in tur.items():
    TU[key] = rgba(index(rgb, m, fl), m); TS[key] = shadow_mask(m & ~fl, key[-1])   # same offset as the hull's
WU, WS = {}, {}
for key, (rgb, m, fl) in wreck.items():
    WU[key] = rgba(index(rgb, m, fl), m); WS[key] = shadow_mask(m, key[-1])

def anchor(v, d, n): return [ANCH[v][d][0] * n / HRES, ANCH[v][d][1] * n / HRES]

def compose(v, hd, k, td, f, n, pad=0):
    """one game frame: hull (heading hd, drive frame k) + turret (facing td, frame f) + both shadows"""
    tn = TU[(v, td, f, n)].width
    S = n + 2 * pad
    ax, ay = anchor(v, hd, n); tx, ty = int(round(ax - tn / 2)) + pad, int(round(ay - tn / 2)) + pad
    sh = np.zeros((S + tn, S + tn), bool)               # roomy canvas (the turret may stick out)
    o = tn // 2
    sh[o + pad:o + pad + n, o + pad:o + pad + n] |= HS[(v, hd, k, n)]
    sh[o + ty:o + ty + tn, o + tx:o + tx + tn] |= TS[(v, td, f, n)]
    a = np.zeros(sh.shape + (4,), np.uint8); a[sh, 3] = 115
    im = Image.fromarray(a, 'RGBA')
    im.alpha_composite(HU[(v, hd, k, n)], (o + pad, o + pad))
    im.alpha_composite(TU[(v, td, f, n)], (o + tx, o + ty))
    return im, o                                          # o = where the hull frame's (0,0) is

# ---- export -----------------------------------------------------------------------------------------
meta = {'order': ORDER, 'hull_frames': NF, 'turret_frames': TFR, 'sizes': {}}
for v in VARS:
    fdir = f'{OUT}/frames_{v}'; os.makedirs(fdir, exist_ok=True)
    for n in SIZES:
        tn = TU[(v, 'N', 'idle', n)].width
        for name, get, cw, cols_ in (('hull', lambda d, c: HU[(v, d, c, n)], n, range(NF)),
                                     ('turret', lambda d, c: TU[(v, d, TFR[c], n)], tn, range(4))):
            sheet = Image.new('RGBA', (cw * 4, cw * 8))
            for r, d in enumerate(ORDER):
                for c in cols_: sheet.paste(get(d, c), (c * cw, r * cw))
            sheet.save(f'{OUT}/ft17_{v}_{name}_{n}px.png')
        for name, src, cw, keys in (('hull', HS, n, [(d, c) for d in ORDER for c in range(NF)]),
                                    ('turret', TS, tn, [(d, TFR[c]) for d in ORDER for c in range(4)])):
            sheet = np.zeros((cw * 8, cw * 4, 4), np.uint8)
            for d, c in keys:
                r = ORDER.index(d); cc = c if isinstance(c, int) else TFR.index(c)
                sheet[r * cw:(r + 1) * cw, cc * cw:(cc + 1) * cw, 3] = src[(v, d, c, n)] * 115
            Image.fromarray(sheet, 'RGBA').save(f'{OUT}/ft17_{v}_{name}_{n}px_shadow.png')
        for d in ORDER:
            for k in range(NF): HU[(v, d, k, n)].save(f'{fdir}/hull_{n}px_{d}_{k}.png')
            for f in TFR: TU[(v, d, f, n)].save(f'{fdir}/turret_{n}px_{d}_{f}.png')
        if HAS_WRECK:                                   # wreck sheet: 1 column x 8 rows (N..NW), + shadow
            sheet = Image.new('RGBA', (n, n * 8)); sh = np.zeros((n * 8, n, 4), np.uint8)
            for r, d in enumerate(ORDER):
                sheet.paste(WU[(v, d, n)], (0, r * n)); sh[r * n:(r + 1) * n, :, 3] = WS[(v, d, n)] * 115
                WU[(v, d, n)].save(f'{fdir}/wreck_{n}px_{d}.png')
            sheet.save(f'{OUT}/ft17_{v}_wreck_{n}px.png')
            Image.fromarray(sh, 'RGBA').save(f'{OUT}/ft17_{v}_wreck_{n}px_shadow.png')
        meta['sizes'][str(n)] = {'hull_frame': n, 'turret_frame': tn, 'turret_pivot': [tn / 2, tn / 2],
                                 'anchor': meta['sizes'].get(str(n), {}).get('anchor', {})}
        meta['sizes'][str(n)]['anchor'][v] = {d: [round(c, 2) for c in anchor(v, d, n)] for d in ORDER}
meta['how_to_draw'] = ('draw order: hull shadow, turret shadow, hull, turret. turret top-left = hull top-left + '
                       'anchor[variant][hull_direction] - turret_pivot. The turret faces any of the 8 directions '
                       'on its own; fire0..fire2 are its attack frames (female: MG burst, loop fire0-fire1-fire2; '
                       'male: 37 mm shot with recoil, then back to idle).')
if HAS_WRECK:
    meta['wreck'] = ('ft17_<v>_wreck_<n>px.png: the destroyed tank, hull and turret in one piece, one frame per '
                     'direction (rows N..NW), same frame size and centre as the hull; swap the hull+turret for it '
                     'when the tank dies (draw your own explosion / smoke over it).')
json.dump(meta, open(f'{OUT}/ft17_layers.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

# ---- previews ---------------------------------------------------------------------------------------
def dirt(w, h, seed=1):
    r = np.random.default_rng(seed)
    nse = r.normal(0, 7, (h // 2 + 1, w // 2 + 1)).repeat(2, 0).repeat(2, 1)[:h, :w]
    big = np.asarray(Image.fromarray(r.normal(0, 1, (h // 16 + 2, w // 16 + 2)).astype(np.float32)).resize((w, h), Image.BICUBIC))
    img = np.array([62, 52, 40], np.float64) + nse[..., None] + big[..., None] * np.array([9, 8, 6])
    for _ in range(w * h // 260):
        x, y = r.integers(0, w - 2), r.integers(0, h - 2); img[y:y + 1, x:x + 2] += r.choice([-18, 22])
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')

def save_gif(frames, path, ms):
    pal_src = frames[len(frames) // 3].convert('RGB').quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    fr = [f.convert('RGB').quantize(palette=pal_src, dither=Image.Dither.NONE) for f in frames]
    fr[0].save(path, save_all=True, append_images=fr[1:], duration=ms, loop=0, optimize=False, disposal=1)

SIN_EL = math.sin(math.radians(42)); n, Z = 64, 2
def facing(dx, dy):
    """screen vector -> nearest of the 8 ground headings (screen y is foreshortened)"""
    a = math.degrees(math.atan2(-dy / SIN_EL, dx)) % 360
    return {0: 'E', 45: 'NE', 90: 'N', 135: 'NW', 180: 'W', 225: 'SW', 270: 'S', 315: 'SE'}[int(round(a / 45)) % 8 * 45]

# 1) independence grid: hull heading (rows) x turret facing (columns), idle
F = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 22); f_ = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 16)
BG, INK, SUB = (24, 22, 20), (232, 226, 210), (160, 154, 140)
grids = []
for v, label in VARS.items():
    cell = 72
    g = dirt(cell * 8, cell * 8, seed=51 if v == 'f' else 61)
    for r, hd in enumerate(ORDER):
        for c, td in enumerate(ORDER):
            im, o = compose(v, hd, 0, td, 'idle', n)
            g.alpha_composite(im.crop((o - 4, o - 4, o - 4 + cell, o - 4 + cell)), (c * cell, r * cell))
    g = g.resize((g.width * 2, g.height * 2), Image.NEAREST)
    blk = Image.new('RGBA', (g.width + 50, g.height + 74), BG); dr = ImageDraw.Draw(blk)
    dr.text((0, 2), f'{label}: 차체 방향(세로) × 포탑 방향(가로)', font=F, fill=INK)
    for i, d in enumerate(ORDER):
        dr.text((i * cell * 2 + cell - 10, 38), d, font=f_, fill=SUB)
        dr.text((g.width + 10, 74 + i * cell * 2 + cell - 10), d, font=f_, fill=SUB)
    blk.alpha_composite(g, (0, 74)); grids.append(blk)
W = sum(b.width for b in grids) + 40 * len(grids) + 24
sheet = Image.new('RGBA', (W, max(b.height for b in grids) + 70), BG)
ImageDraw.Draw(sheet).text((24, 16), 'FT-17 레이어 스프라이트 — 차체와 포탑이 따로 8방향 (64px)', font=F, fill=INK)
x = 24
for b in grids: sheet.alpha_composite(b, (x, 60)); x += b.width + 40
sheet.convert('RGB').save(f'{OUT}/ft17_turret_grid.png')

# 2) attack sheet: turret 8 facings x [idle, fire0..2], 128px, both tanks (on dirt, x2)
blks = []
for v, label in VARS.items():
    tn = TU[(v, 'N', 'idle', 128)].width
    g = dirt(tn * 4, tn * 8, seed=71 if v == 'f' else 81)
    for r, d in enumerate(ORDER):
        for c, f in enumerate(TFR): g.alpha_composite(TU[(v, d, f, 128)], (c * tn, r * tn))
    g = g.resize((g.width * 2, g.height * 2), Image.NEAREST)
    blk = Image.new('RGBA', (g.width + 40, g.height + 70), BG); dr = ImageDraw.Draw(blk)
    dr.text((0, 2), f'{label} 포탑', font=F, fill=INK)
    for c, f in enumerate(TFR): dr.text((c * tn * 2 + 8, 40), f, font=f_, fill=SUB)
    blk.alpha_composite(g, (0, 70)); blks.append(blk)
W = sum(b.width for b in blks) + 40 * len(blks) + 24
sheet = Image.new('RGBA', (W, max(b.height for b in blks) + 70), BG)
ImageDraw.Draw(sheet).text((24, 16), '포탑 8방향 × 공격 프레임 (128px, ×2)', font=F, fill=INK)
x = 24
for b in blks: sheet.alpha_composite(b, (x, 60)); x += b.width + 40
sheet.convert('RGB').save(f'{OUT}/ft17_turret_attack.png')

# 2b) wreck strip: live tank (idle) above its wreck, 8 directions, both tanks (64 px, x3)
if HAS_WRECK:
    rows = []
    for v, label in VARS.items():
        g = dirt(64 * 8, 64 * 2, seed=91 if v == 'f' else 97)
        for i, d in enumerate(ORDER):
            im, o = compose(v, d, 0, d, 'idle', 64)
            g.alpha_composite(im.crop((o, o, o + 64, o + 64)), (i * 64, 0))
            w = Image.fromarray(np.dstack([np.zeros((64, 64, 3), np.uint8), (WS[(v, d, 64)] * 115).astype(np.uint8)]), 'RGBA')
            w.alpha_composite(WU[(v, d, 64)]); g.alpha_composite(w, (i * 64, 64))
        g = g.resize((g.width * 3, g.height * 3), Image.NEAREST)
        blk = Image.new('RGBA', (g.width, g.height + 40), BG); ImageDraw.Draw(blk).text((0, 4), f'{label}: 위 정상 / 아래 파괴', font=F, fill=INK)
        blk.alpha_composite(g, (0, 40)); rows.append(blk)
    sheet = Image.new('RGBA', (max(b.width for b in rows) + 48, sum(b.height + 24 for b in rows) + 60), BG)
    ImageDraw.Draw(sheet).text((24, 14), 'FT-17 파괴 상태 — 8방향 (64px, ×3)', font=F, fill=INK)
    y = 56
    for b in rows: sheet.alpha_composite(b, (24, y)); y += b.height + 24
    sheet.convert('RGB').save(f'{OUT}/ft17_wreck.png')

# 3) demo: both tanks patrol an octagon; turrets track a target in the middle and fire in bursts
HEAD = {'E': (1, 0), 'SE': (1, 1), 'S': (0, 1), 'SW': (-1, 1), 'W': (-1, 0), 'NW': (-1, -1), 'N': (0, -1), 'NE': (1, -1)}
PATH = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
LEG, SPEED = 56, 0.9
pts, dirs = [], []
x = y = 0.0
for d in PATH:
    hx, hy = HEAD[d]; L = math.hypot(hx, hy)
    for _ in range(LEG):
        pts.append((x, y)); dirs.append(d)
        x += hx / L * SPEED; y += hy / L * SPEED * SIN_EL
xs_, ys_ = [p[0] for p in pts], [p[1] for p in pts]
pad = 40
W_, H_ = int(max(xs_) - min(xs_)) + n + 2 * pad, int(max(ys_) - min(ys_)) + n + 2 * pad
ox, oy = pad - min(xs_), pad - min(ys_)
cxT, cyT = W_ / 2, H_ / 2 + 6                           # the target (a sandbag nest) in the middle
field = dirt(W_, H_, seed=23)
dr = ImageDraw.Draw(field)
for i in range(7):                                      # sandbags
    a = 2 * math.pi * i / 7; bx, by = cxT + 9 * math.cos(a), cyT + 5 * math.sin(a)
    dr.ellipse((bx - 4, by - 2, bx + 4, by + 2), fill=(150, 132, 92, 255), outline=(52, 42, 30, 255))
dr.rectangle((cxT - 1, cyT - 9, cxT, cyT - 2), fill=(70, 60, 50, 255)); dr.rectangle((cxT + 1, cyT - 9, cxT + 6, cyT - 6), fill=(30, 70, 150, 255))
SEQ = {'f': ['fire0', 'fire1', 'fire2', 'fire1', 'fire0', 'fire2', 'idle', 'idle'],   # MG burst
       'm': ['fire0', 'fire1', 'fire2', 'idle']}                                     # 37 mm shot
PERIOD = {'f': 26, 'm': 34}
T = len(pts); frames = []
for t in range(T):
    f = field.copy(); cars = []
    for v, phase in (('f', 0), ('m', T // 2)):
        i = (t + phase) % T
        px, py = pts[i][0] + ox, pts[i][1] + oy
        ax, ay = anchor(v, dirs[i], n)
        td = facing(cxT - (px + ax), cyT - (py + ay))
        s = (t + (7 if v == 'm' else 0)) % PERIOD[v]
        fr = SEQ[v][s] if s < len(SEQ[v]) else 'idle'
        cars.append((py, v, i, px, td, fr))
    for py, v, i, px, td, fr in sorted(cars):
        im, o = compose(v, dirs[i], i % NF, td, fr, n)
        f.alpha_composite(im, (int(round(px)) - o, int(round(py)) - o))
    frames.append(f.resize((f.width * Z, f.height * Z), Image.NEAREST))
save_gif(frames, f"{OUT}/ft17_combat_demo.gif", 60)
print('done ->', OUT, '| demo frames', T)
