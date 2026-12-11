# Render the user's own Renault FT (female / male) in 8 directions for an RTS-style (SC1-like) sprite sheet.
# Builds the tank with the user's art/blender/tanks/renault_ft.py (run READ-ONLY, without its main()),
# then: fixed high oblique orthographic camera + fixed top-left sun, the tank turned in 45 deg steps.
# Usage: blender -b --factory-startup --python ft17_8dir.py -- --variant f --out <dir> [--res 512] [--samples 48] [--dirs 0,45,...] [--el 42]
import sys, os, math
SRC = r'C:\Users\sdagq\Downloads\BS_SoSR_1.15\tf_guns_mod\art\blender\tanks\renault_ft.py'
src = open(SRC, encoding='utf-8').read()
cut = src.rstrip().rfind('\nmain()')
assert cut > 0
ns = {'__name__': 'ft17_sc', '__file__': SRC}
exec(compile(src[:cut], SRC, 'exec'), ns)

import bpy
from mathutils import Vector, Matrix
gk, A = ns['gk'], ns['A']
OUT = os.path.abspath(A['out']); os.makedirs(OUT, exist_ok=True)
RES = int(A.get('res', 512)); SAMPLES = int(A.get('samples', 48)); EL = float(A.get('el', 42))
DIRS = [int(d) for d in str(A.get('dirs', '0,45,90,135,180,225,270,315')).split(',')]

m = ns['build']()
ns['fx'](m)
ns['set_state'](m, 'enemy', False, traverse=0.0)   # enemy scheme + its card-suit marking, turret straight ahead
ns['clear_vols'](m)                                # no exhaust haze / smoke volumes
for o in m['flash']: o.hide_render = True
m['light'].data.energy = 0.0
sc = bpy.context.scene
gk.world_gradient(sc, top=(0.5, 0.55, 0.62), horizon=(0.28, 0.27, 0.25), bottom=(0.06, 0.055, 0.05), strength=0.9)
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 6

# size: max horizontal reach from the root origin over any heading, and the height
import numpy as np
P = ns['tank_points'](m)
root = m['root']; o0 = np.array(root.matrix_world.translation)
cxy = (P[:, :2].min(0) + P[:, :2].max(0)) / 2               # turn about the centre of the whole tank (tail included)
rxy = float(np.sqrt(((P[:, :2] - cxy) ** 2).sum(1)).max()); zmax = float(P[:, 2].max())
loc0 = root.location.copy()
e = math.radians(EL)
ortho = max(2 * rxy, 2 * rxy * math.sin(e) + zmax * math.cos(e)) * 1.06
print('FT17 reach %.2f m, height %.2f m, ortho %.2f m' % (rxy, zmax, ortho))

cd = bpy.data.cameras.new('sc_cam'); cd.type = 'ORTHO'; cd.ortho_scale = ortho; cd.clip_end = 100
cam = bpy.data.objects.new('sc_cam', cd); gk.coll('studio').objects.link(cam); sc.camera = cam
tgt = Vector((cxy[0], cxy[1], zmax / 2))
d = Vector((0, -math.cos(e), math.sin(e)))          # camera to the south, looking north and down
cam.location = tgt + d * 20
cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
ns['lights'](212.0, 50.0, 4.2)                        # sun from the screen's upper left (fixed for every heading)

# ---- driving frames: every frame is the real model posed again --------------------------------------
# The track shoes are rebuilt shifted along the loop by k/NF of one link pitch (the user's own shoe()
# builder), the spoked idler and toothed sprocket turn with them. After NF frames the track has moved
# exactly one link, so frame NF == frame 0 and the cycle loops without a jump.
NF = int(A.get('frames', 4))
loop, NL, MBc, shoe = m['loop'], ns['N_LINKS'], ns['MB'], ns['shoe']
pitch = loop.L / NL
lp = loop.p
area = sum(a.x * b.y - b.x * a.y for a, b in zip(lp, lp[1:] + lp[:1])) / 2
SGN = -1.0 if area > 0 else 1.0          # driving forward: the shoes run round the loop clockwise (X fwd, Z up)
cen = ns['loop_centroid'](loop)
MMs = ns['MM']

def links_phase(name, yc, mat, u):
    tb = MBc()
    for i in range(NL):
        s = (i + 0.5 + SGN * u) * pitch
        a, _ = loop.at(s - pitch / 2 + 6); b, _ = loop.at(s + pitch / 2 - 6)
        t = b - a; hl = t.length / 2; t.normalize(); mid = (a + b) / 2
        nn = Vector((-t.y, t.x))
        if nn.dot(mid - cen) < 0: nn = -nn
        shoe(tb, Vector((mid.x, yc, mid.y)), Vector((t.x, 0, t.y)), Vector((0, 1, 0)), Vector((nn.x, 0, nn.y)), hl)
    o = tb.done(name, mat, sharp=30)
    o.hide_render = True
    return o

phases = {}                                # frame -> [track objects]
for tag, s in (('L', 1), ('R', -1)):
    orig = bpy.data.objects['trk_' + tag]
    mat = orig.material_slots[0].material
    orig.hide_render = True
    for k in range(NF):
        phases.setdefault(k, []).append(links_phase('trk_%s_ph%d' % (tag, k), s * ns['YC'], mat, k / NF))

# wheels: per-frame copies of the mesh turned about the axle (Y). One cycle = one spoke / two teeth,
# (38 / 55 deg for one link of travel on these radii: rounded to the pattern so the loop is seamless)
IDL, SPR, X_ = ns['IDL'], ns['SPR'], ns['X']
WHEEL_SPEC = [('rg_idler_', IDL, 36.0), ('rg_sprocket_', SPR, 2 * 360.0 / 14)]
wheel_meshes = {}                          # obj name -> [mesh per frame]
for pre, (sx, sz, _r), cyc in WHEEL_SPEC:
    for tag, s in (('L', 1), ('R', -1)):
        o = bpy.data.objects[pre + tag]
        c = o.matrix_world.inverted() @ (Vector((X_(sx), s * ns['YC'], sz)) * MMs)   # axle centre, local
        lst = []
        for k in range(NF):
            me = o.data.copy()
            me.transform(Matrix.Translation(c) @ Matrix.Rotation(math.radians(cyc * k / NF), 4, 'Y') @ Matrix.Translation(-c))
            lst.append(me)
        wheel_meshes[o.name] = lst

def pose(k):
    for kk, objs in phases.items():
        for o in objs: o.hide_render = kk != k
    for name, lst in wheel_meshes.items():
        bpy.data.objects[name].data = lst[k]

base_rot = root.rotation_euler.z
NAMES = {90: 'N', 45: 'NE', 0: 'E', 315: 'SE', 270: 'S', 225: 'SW', 180: 'W', 135: 'NW'}
MODE = str(A.get('mode', 'full'))            # full | hull (turret hidden, + anchors) | turret (turret alone)
tur = m['tur']
TUR_SET = {tur} | set(tur.children_recursive)
from bpy_extras.object_utils import world_to_camera_view
import json

def head(deg):
    t = math.radians(deg)
    root.rotation_euler.z = base_rot + t
    off = Vector((o0[0] - cxy[0], o0[1] - cxy[1], 0)); off.rotate(Matrix.Rotation(t, 3, 'Z'))
    root.location = loc0 + Vector((cxy[0] - o0[0], cxy[1] - o0[1], 0)) + off
    bpy.context.view_layer.update()

if MODE in ('full', 'hull'):
    if MODE == 'hull':
        for o in TUR_SET: o.hide_render = True
    anchors = {}
    for deg in DIRS:
        head(deg)
        # where the turret ring centre (its traverse axis at the roof) lands in this hull frame
        u, v, _ = world_to_camera_view(sc, cam, tur.matrix_world.translation)
        anchors[NAMES[deg]] = [u * RES, (1 - v) * RES]
        for k in range(NF):
            pose(k)
            bpy.context.view_layer.update()
            p = gk.render(os.path.join(OUT, 'ft_%s_%s_%d.png' % (ns['V'], NAMES[deg], k)), RES, RES, True, SAMPLES)
            print('FT17 RENDER', p)
    json.dump({'res': RES, 'ring_px': anchors}, open(os.path.join(OUT, 'anchor_%s.json' % ns['V']), 'w'), indent=1)
    print('FT17 ANCHORS', anchors)

if MODE == 'turret':
    # turret alone, same pixel scale as the hull, its traverse axis at the frame centre; the hull stays
    # at heading 0 and the turret turns (absolute heading = traverse). Attack frames pose the user's own
    # muzzle-flash rig and (male) the barrel recoil.
    head(0)
    pose(0)
    for o in bpy.data.objects:
        if o.type in ('MESH', 'CURVE', 'FONT', 'META', 'SURFACE') and o not in TUR_SET:
            o.hide_render = True
    TRES = int(A.get('tres', 448))
    cd.ortho_scale = ortho * TRES / RES
    ring = tur.matrix_world.translation.copy()
    cam.location = ring + d * 20
    FEMALE = ns['FEMALE']
    flash, light = m['flash'], m['light']
    FBOOST = float(A.get('flash_boost', 1.6 if FEMALE else 1.4))   # read at sprite size (like the game art does)
    fscale = [p.scale.copy() * FBOOST for p in flash]
    LIGHT_W = 40.0 if FEMALE else ns['FLASH_W']
    # (name, flash size, recoil fraction)
    SEQ = ([('idle', 0, 0), ('fire0', 1.0, 0), ('fire1', 0.5, 0), ('fire2', 0.85, 0)] if FEMALE else
           [('idle', 0, 0), ('fire0', 1.0, 1.0), ('fire1', 0.45, 0.6), ('fire2', 0, 0.25)])
    for deg in DIRS:
        tur.rotation_euler.z = math.radians(deg)
        for name, fs, rc in SEQ:
            for p, s0 in zip(flash, fscale):
                p.hide_render = fs <= 0
                p.scale = s0 * max(fs, 0.01)
            light.data.energy = LIGHT_W * fs
            if not FEMALE:
                m['rec'].location = (m['pivot'] + Vector((-ns['RECOIL'] * rc, 0, 0))) * MMs
            bpy.context.view_layer.update()
            p = gk.render(os.path.join(OUT, 'tur_%s_%s_%s.png' % (ns['V'], NAMES[deg], name)), TRES, TRES, True, SAMPLES)
            print('FT17 RENDER', p)
    tur.rotation_euler.z = 0.0

if MODE == 'wreck':
    # the destroyed tank: the user's own wreck kits (renault_ft.py WRECKS: broken near track with its run on
    # the ground, tail dropped on its lower pins, engine wing hatch blown open and silencer torn, turret burnt
    # with the weapon drooping and the cupola blown off, hull burnt with doors and flap open and the slits
    # glowing). Their hit-placed damage decals and the camera-fitted smoke columns are for the fixed 3/4 game
    # picture, so here: no hit decals, and every smoke / flame volume hidden (the game draws its own smoke).
    head(0)
    for objs in phases.values():
        for o in objs: o.hide_render = True
    bpy.data.objects['trk_R'].hide_render = False
    bpy.data.objects['trk_L'].hide_render = False          # wreck_tracks swaps it for its broken copy
    ns['part_hits'] = lambda *a, **k: []
    ns['damage'] = lambda *a, **k: None
    m['wh'] = (RES, RES)
    parts = [dict(P) for P in ns['PARTS']]
    undo = ns['Undo']()
    for pid in ('tracks', 'tail', 'engine', 'turret', 'hull'):
        try:
            ns['WRECKS'][pid](m, parts, undo)
            print('FT17 WRECK', pid, 'ok')
        except Exception as e:
            print('FT17 WRECK', pid, 'FAILED', repr(e))
    bpy.context.view_layer.update()
    hidden = 0
    for o in bpy.data.objects:
        if o.type == 'MESH' and not o.hide_render and (ns['is_volume'](o) or any(k in o.name for k in ('smoke', 'flame', 'ember'))):
            o.hide_render = True; hidden += 1
    print('FT17 WRECK volumes hidden:', hidden)
    for deg in DIRS:
        head(deg)
        p = gk.render(os.path.join(OUT, 'ft_%s_%s_wreck.png' % (ns['V'], NAMES[deg])), RES, RES, True, SAMPLES)
        print('FT17 RENDER', p)
root.rotation_euler.z = base_rot
print('FT17 DONE', ns['KEY'])
