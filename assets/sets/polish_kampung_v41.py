"""Poles KampungSet v4.1 — idempoten, aman diulang; jalankan SETELAH kampung_expansion_labirin_v4.py.

  blender --background assets/sets/blend/bang_utoh_sets.blend --python assets/sets/polish_kampung_v41.py
  (atau lewat Blender MCP pada file yang terbuka: exec(compile(open(path).read(), path, "exec"), {"__name__": "polish"}) lalu polish_all())

1. UV gepeng: `BMBuilder.add_box` v4 memetakan (x, tinggi) ke semua sisi, sehingga trotoar, paving, atap, dan sisi
   samping menjadi garis memanjang seperti papan kayu. Material M_V4 bertekstur dipetakan ulang (proyeksi kotak, meter),
   begitu juga sisi gepeng & mesh tanpa UV lain di set.
2. Jendela: satu bidang = satu kusen utuh (dulu terpusat di sudut tekstur); pita jendela gedung = satu kusen per ~1,3 m.
3. Tembok perluasan memakai plester cat lapuk yang sudah ada di GLB (tanpa tekstur baru).
4. Detail `KG_Exp_Polish_*`: lis pondasi, kusen, jendela samping/belakang, lisplang, pilar pagar, talang;
   `KG2_Musala_Polish`: rusuk atap logam; pelataran beton gedung yang berdiri langsung di rumput.
5. Pohon & pisang perluasan memakai bentuk pohon kampung yang sudah ada (bukan bola low-poly pucat).
Nama node, titik `KAMPUNG_SPOTS`, dan AABB terkunci tidak berubah.
"""
from __future__ import annotations

import math
import re

import bmesh
import bpy
from mathutils import Matrix, Vector

COL = "KampungSet"
PREFIXES = ("KG_Exp_Polish_", "KG2_Musala_Polish", "KG_Polish41_")
WIN_MATS = {"KG_WinWarm", "KG_WinGlow"}

# Meter per satu ulangan tekstur
TILE = {
    "M_V4_Concrete": 2.4,
    "M_V4_Curb": 2.4,
    "M_V4_Paver": 2.0,
    "M_V4_RoofClay": 2.6,
    "M_V4_Wood": 1.6,
    "M_V4_Brick": 1.0,
    "M_V4_Pot": 0.6,
}
WALL_TEX = {
    "M_V4_WallCream": ("weathered_paint_cream_diff.jpg", (1.0, 1.0, 1.0)),
    "M_V4_WallSage": ("weathered_paint_sage_diff.jpg", (1.0, 1.0, 1.0)),
    "M_V4_WallSky": ("weathered_paint_sky_diff.jpg", (1.0, 1.0, 1.0)),
    "M_V4_WallTerra": ("weathered_paint_peach_diff.jpg", (1.0, 1.0, 1.0)),
    "M_V4_WallYellow": ("weathered_paint_mint_diff.jpg", (1.0, 1.0, 1.0)),
}
WALL_TILE = 3.0
SKIP_UV_FIX = {"M_V4_Atlas", "M_RL_RukoShopAtlas", "M_RL_MinimarketFront", "M_RL_AtmFront"}


def _has_tex(m):
    return bool(m and m.use_nodes and any(n.type == "TEX_IMAGE" and n.image for n in m.node_tree.nodes))


def _uv_area(uvs):
    n = len(uvs)
    return abs(sum(uvs[i].x * uvs[(i + 1) % n].y - uvs[(i + 1) % n].x * uvs[i].y for i in range(n))) / 2


def _box_uv(co, n, tile):
    """Proyeksi bidang dominan. Atap miring memakai panjang lereng, bukan bayangannya."""
    ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
    if az > 0.985:
        return (co.x / tile, co.y / tile)
    h = Vector((n.x, n.y, 0)).normalized()
    t = Vector((-h.y, h.x, 0))
    up = n.cross(t)
    if up.z < 0:
        up = -up
    return (co.dot(t) / tile, co.dot(up) / tile)


def set_wall_textures():
    for name, (img_name, tint) in WALL_TEX.items():
        m = bpy.data.materials.get(name)
        if not m:
            continue
        nt = m.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        tex = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None) or nt.nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.get(img_name) or bpy.data.images.load(bpy.path.abspath("//../textures/" + img_name))
        tex.image = img
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Base Color"].default_value = (*tint, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.92


def fix_uvs(col):
    stats = {"faces": 0, "windows": 0, "no_uv": 0}
    done = set()
    tiles = {**TILE, **{k: WALL_TILE for k in WALL_TEX}}
    for o in col.all_objects:
        if o.type != "MESH" or o.data.name in done:
            continue
        me = o.data
        done.add(me.name)
        mats = list(me.materials)
        tex = [_has_tex(m) for m in mats]
        if not any(tex):
            continue
        fresh = not me.uv_layers
        if fresh:
            me.uv_layers.new(name="UVMap")
            stats["no_uv"] += 1
        uv = me.uv_layers.active.data
        # Prototipe yang dipakai banyak objek dipetakan lokal; objek tunggal memakai koordinat dunia agar nat menyambung.
        mw = o.matrix_world if me.users == 1 else Matrix.Diagonal((*o.matrix_world.to_scale(), 1.0))
        rot = mw.to_3x3()
        nm = rot.inverted_safe().transposed()
        k = abs(rot.determinant()) ** (2 / 3)
        for p in me.polygons:
            if p.material_index >= len(mats) or not tex[p.material_index]:
                continue
            name = mats[p.material_index].name
            pts = [mw @ me.vertices[me.loops[i].vertex_index].co for i in p.loop_indices]
            n = (nm @ p.normal).normalized()
            if name in WIN_MATS:
                if abs(n.z) > 0.5 or len(pts) != 4:
                    co2 = [(0.01, 0.01)] * len(pts)
                else:
                    t = Vector((-n.y, n.x, 0)).normalized()
                    us = [q.dot(t) for q in pts]
                    zs = [q.z for q in pts]
                    w, h = max(us) - min(us), max(zs) - min(zs)
                    if w < 0.3 or h < 0.3:  # tepi tipis = warna kusen
                        co2 = [(0.01, 0.01)] * len(pts)
                    else:
                        reps = max(1, round(w / 1.3)) if w / h > 1.8 else 1
                        co2 = [((u - min(us)) / w * reps, (z - min(zs)) / h) for u, z in zip(us, zs)]
                        stats["windows"] += 1
                for i, c in zip(p.loop_indices, co2):
                    uv[i].uv = c
                continue
            if name in SKIP_UV_FIX:
                continue
            if name == "M_V4_Concrete" and max(q.z for q in pts) - min(q.z for q in pts) > 2.0:
                # Tiang & kolom ramping: tetap di dalam satu lempeng beton agar tidak bergaris nat ubin.
                t = Vector((-n.y, n.x, 0)).normalized()
                us = [q.dot(t) for q in pts]
                if max(us) - min(us) < 0.4:
                    z0 = min(q.z for q in pts)
                    for i, u, q in zip(p.loop_indices, us, pts):
                        uv[i].uv = (0.04 + (u - min(us)) / 2.4, 0.04 + 0.17 * min(1.0, (q.z - z0) / 6.0))
                    stats["faces"] += 1
                    continue
            tile = tiles.get(name)
            if tile is None and not fresh:
                a = p.area * k
                if a < 1e-4 or _uv_area([uv[i].uv for i in p.loop_indices]) >= 1e-5 * a:
                    continue
            for i, q in zip(p.loop_indices, pts):
                uv[i].uv = _box_uv(q, n, tile or 2.0)
            stats["faces"] += 1
    return stats


class Trim:
    """Bangun mesh detail dalam koordinat Three.js (x, y atas, z selatan)."""

    def __init__(self, mats):
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new("UVMap")
        self.names = mats

    def box(self, x0, x1, y0, y1, z0, z1, mat, tile=2.0, uv01=False):
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        lo, hi = Vector((x0, -z1, y0)), Vector((x1, -z0, y1))
        for v in res["verts"]:
            v.co = Vector(lo[i] + (v.co[i] + 0.5) * (hi[i] - lo[i]) for i in range(3))
        for f in {f for v in res["verts"] for f in v.link_faces}:
            f.normal_update()
            f.material_index = self.names.index(mat)
            for lp in f.loops:
                lp[self.uv].uv = _box_uv(lp.vert.co, f.normal, tile)

    def finish(self, name, col):
        me = bpy.data.meshes.new(name + "_Mesh")
        for n in self.names:
            me.materials.append(bpy.data.materials[n])
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(name, me)
        col.objects.link(ob)
        return ob


def wall_box(t, axis, side, plane, a0, a1, y0, y1, depth, mat):
    """Kotak tipis menempel di dinding: axis 'x' = dinding menghadap ±x (plane = x), 'z' = menghadap ±z."""
    p0, p1 = (plane, plane + side * depth) if side > 0 else (plane + side * depth, plane)
    if axis == "z":
        t.box(a0, a1, y0, y1, p0, p1, mat)
    else:
        t.box(p0, p1, y0, y1, a0, a1, mat)


def window(t, g, axis, side, plane, a, y0, w=0.95, h=1.05):
    wall_box(g, axis, side, plane, a, a + w, y0, y0 + h, 0.05, "KG_WinWarm")
    frame(t, axis, side, plane, a, y0, w, h)


def frame(t, axis, side, plane, a, y0, w, h):
    f = 0.07
    for a0, a1, b0, b1 in ((a - f, a, y0 - f, y0 + h + f), (a + w, a + w + f, y0 - f, y0 + h + f), (a, a + w, y0 + h, y0 + h + f)):
        wall_box(t, axis, side, plane, a0, a1, b0, b1, 0.09, "KG2_WhitePaint")
    wall_box(t, axis, side, plane, a - 0.12, a + w + 0.12, y0 - 0.08, y0, 0.14, "M_V4_Concrete")


HOUSES = [
    ("SE_House_01", 111.2, 117.2, 13.0, 19.6, 2, "-Z"),
    ("SE_House_02", 118.0, 124.2, 13.0, 19.6, 1, "-Z"),
    ("SE_House_03", 111.2, 117.6, 21.8, 29.0, 2, "-X"),
    ("SE_House_04", 90.4, 97.4, 22.8, 29.4, 1, "-Z"),
    ("SE_House_05", 98.4, 105.6, 22.8, 29.4, 2, "-Z"),
    ("SW_House_01", -71.2, -65.0, 13.0, 19.6, 1, "-Z"),
    ("SW_House_02", -64.2, -58.0, 13.0, 19.6, 2, "-Z"),
    ("SW_House_03", -57.2, -51.0, 13.0, 19.6, 1, "-Z"),
]


def shell_details(t, g, bx0, bx1, bz0, bz1, base, wall_h, floors, front):
    """Pondasi keliling, jendela di sisi tanpa muka jalan, garis lantai, talang air."""
    for axis, side, plane, a0, a1 in (("z", -1, bz0, bx0, bx1), ("z", 1, bz1, bx0, bx1), ("x", -1, bx0, bz0, bz1), ("x", 1, bx1, bz0, bz1)):
        is_front = (axis, side) == front
        if not is_front:
            wall_box(t, axis, side, plane, a0 - 0.03, a1 + 0.03, base, base + 0.42, 0.03, "KG2_Concrete")
            if floors == 2:
                wall_box(t, axis, side, plane, a0 - 0.05, a1 + 0.05, base + 2.68, base + 2.82, 0.05, "KG2_WhitePaint")
            L = a1 - a0
            for fl in range(floors):
                y = base + 0.98 + fl * 2.68
                for c in (0.27, 0.73):
                    window(t, g, axis, side, plane, a0 + L * c - 0.475, y)
        # Lisplang atap
    fz = 0.35
    y = base + wall_h
    t.box(bx0 - fz, bx1 + fz, y - 0.14, y + 0.03, bz0 - fz - 0.03, bz0 - fz + 0.02, "KG2_WhitePaint")
    t.box(bx0 - fz, bx1 + fz, y - 0.14, y + 0.03, bz1 + fz - 0.02, bz1 + fz + 0.03, "KG2_WhitePaint")
    # Talang tegak di sudut belakang
    t.box(bx1 - 0.16, bx1 - 0.08, base, y, bz1, bz1 + 0.08, "KG2_WhitePaint")


def add_details(col):
    mats = ["KG2_WhitePaint", "M_V4_Concrete", "KG2_Concrete", "M_V4_Wood", "M_V4_DarkIron"]
    for name, x0, x1, z0, z1, floors, face in HOUSES:
        t, g = Trim(mats), Trim(["KG_WinWarm"])
        bx0, bx1, bz0, bz1 = x0 + 0.2, x1 - 0.2, z0 + 0.2, z1 - 0.2
        base, wall_h = 0.12, 2.85 if floors == 1 else 5.55
        if face == "-Z":
            bz0 += 1.0
            front = ("z", -1)
            plane, lo, hi = bz0, bx0, bx1
            axis = "z"
            up = 0.6
        else:
            bx0 += 1.0
            front = ("x", -1)
            plane, lo, hi = bx0, bz0, bz1
            axis = "x"
            up = 0.5
        shell_details(t, g, bx0, bx1, bz0, bz1, base, wall_h, floors, front)
        # Kusen muka mengikuti posisi kaca v4
        w = 0.95 if face == "-Z" else 0.9
        for a in (lo + 0.5, hi - 0.5 - w):
            frame(t, axis, -1, plane, a, base + 0.95, w, 1.05)
        if floors == 2:
            for a in (lo + up, hi - up - w):
                frame(t, axis, -1, plane, a, base + 3.6, w, 1.05)
            wall_box(t, axis, -1, plane, lo - 0.05, hi + 0.05, base + 2.68, base + 2.82, 0.05, "KG2_WhitePaint")
        # Kusen pintu + lubang angin
        mid = (lo + hi) / 2
        for a0, a1, y0, y1 in ((mid - 0.55, mid - 0.45, 0, 2.15), (mid + 0.45, mid + 0.55, 0, 2.15), (mid - 0.45, mid + 0.45, 2.05, 2.15)):
            wall_box(t, axis, -1, plane, a0, a1, base + y0, base + y1, 0.10, "KG2_WhitePaint")
        wall_box(t, axis, -1, plane, mid + 0.30, mid + 0.36, base + 0.98, base + 1.10, 0.09, "M_V4_DarkIron")
        # Pilar & topi pagar depan
        if face == "-Z":
            for a0, a1 in ((x0, mid - 0.9), (mid + 0.9, x1)):
                t.box(a0, a1, 0.82, 0.88, z0 - 0.03, z0 + 0.19, "KG2_WhitePaint")
                for c in (a0 + 0.11, a1 - 0.11):
                    t.box(c - 0.13, c + 0.13, -0.06, 1.02, z0 - 0.05, z0 + 0.21, "KG2_WhitePaint")
        else:
            for a0, a1 in ((z0, mid - 0.9), (mid + 0.9, z1)):
                t.box(x0 - 0.03, x0 + 0.19, 0.82, 0.88, a0, a1, "KG2_WhitePaint")
                for c in (a0 + 0.11, a1 - 0.11):
                    t.box(x0 - 0.05, x0 + 0.21, -0.06, 1.02, c - 0.13, c + 0.13, "KG2_WhitePaint")
        t.finish(f"KG_Exp_Polish_{name}", col)
        g.finish(f"KG_Exp_Polish_{name}_Win1_Glass", col)
    # Balai RT & Warung Bu RT (muka sudah berdetail di v4)
    for name, b in (("SE_Balai", (90.6, 98.8, 15.2, 19.8, 0.16, 3.0)), ("SE_Warung", (100.8, 106.6, 14.8, 19.3, 0.08, 2.85))):
        t, g = Trim(mats), Trim(["KG_WinWarm"])
        shell_details(t, g, *b, 1, ("z", -1))
        t.finish(f"KG_Exp_Polish_{name}", col)
        g.finish(f"KG_Exp_Polish_{name}_Win1_Glass", col)


def add_musala_ribs(col):
    """Rusuk atap logam mengikuti empat bidang atap KG2_Musala_Taman."""
    src = bpy.data.objects["KG2_Musala_Taman"]
    me = src.data
    idx = [m.name for m in me.materials].index("KG2_SignGreen")
    bm = bmesh.new()
    mw = src.matrix_world
    for p in me.polygons:
        n = p.normal
        if p.material_index != idx or p.area < 10 or n.z < 0.5 or n.z > 0.95:
            continue
        pts = [mw @ me.vertices[v].co for v in p.vertices]
        t = Vector((-n.y, n.x, 0)).normalized()
        up = n.cross(t)
        up = up if up.z > 0 else -up
        us = [q.dot(t) for q in pts]
        a, b = min(us), max(us)
        k = int((b - a) / 0.42)
        o = pts[0]
        for i in range(1, k):
            u = a + (b - a) * i / k
            hits = []
            for j in range(len(pts)):
                q0, q1 = pts[j], pts[(j + 1) % len(pts)]
                d0, d1 = q0.dot(t) - u, q1.dot(t) - u
                if d0 * d1 < 0:
                    hits.append(q0.lerp(q1, d0 / (d0 - d1)))
            if len(hits) != 2 or (hits[0] - hits[1]).length < 0.25:
                continue
            q0, q1 = sorted(hits, key=lambda q: q.z)
            w, h = t * 0.022, n * 0.045
            vs = [bm.verts.new(c) for c in (q0 - w, q0 + w, q1 + w, q1 - w, q0 - w + h, q0 + w + h, q1 + w + h, q1 - w + h)]
            for f in ((4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (2, 3, 7, 6)):
                bm.faces.new([vs[x] for x in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    out = bpy.data.meshes.new("KG2_Musala_Polish_Mesh")
    out.materials.append(bpy.data.materials["KG2_SignGreen"])
    bm.to_mesh(out)
    bm.free()
    col.objects.link(bpy.data.objects.new("KG2_Musala_Polish_AtapRusuk", out))


def add_musala_walls(col):
    """Pelapis plester utuh menutup sambungan blok dinding yang terbaca seperti papan, plus lis hijau & plint."""
    x0, x1, z0, z1 = -125.6, -118.4, -32.6, -27.6
    t = Trim(["KG2_Paint_White", "KG2_SignGreen", "KG2_Concrete"])
    for axis, side, plane, a0, a1 in (("z", 1, z1, x0, x1), ("z", -1, z0, x0, x1), ("x", 1, x1, z0, z1), ("x", -1, x0, z0, z1)):
        for y0, y1, d, m, tile in ((0.4, 3.6, 0.014, "KG2_Paint_White", 3.2), (0.4, 0.72, 0.03, "KG2_Concrete", 2.0), (3.42, 3.56, 0.03, "KG2_SignGreen", 2.0)):
            p0, p1 = (plane, plane + d) if side > 0 else (plane - d, plane)
            if axis == "z":
                t.box(a0 - d, a1 + d, y0, y1, p0, p1, m, tile)
            else:
                t.box(p0, p1, y0, y1, a0 - d, a1 + d, m, tile)
    t.finish("KG2_Musala_Polish_Dinding", col)


def crisp_parkir_sign():
    """Huruf PARKIR MOTOR: ketebalan & bevel dipipihkan (dulu sisi huruf menutup celah), ukuran +35% di papan yang sama."""
    for n in ("KG_P7_Parkir_SignMainN", "KG_P7_Parkir_SignMainS"):
        o = bpy.data.objects[n]
        if o.get("poles41"):
            continue
        if o.data.users > 1:
            o.data = o.data.copy()
        vs = [v.co for v in o.data.vertices]
        c = Vector((min(v[i] for v in vs) + max(v[i] for v in vs)) / 2 for i in range(3))
        size = [max(v[i] for v in vs) - min(v[i] for v in vs) for i in range(3)]
        thin = size.index(min(size))
        k = [0.3 if i == thin else 1.35 for i in range(3)]
        for v in o.data.vertices:
            v.co = Vector(c[i] + (v.co[i] - c[i]) * k[i] for i in range(3))
        o["poles41"] = 1
    bpy.context.view_layer.update()
    for n in ("KG_P7_Parkir_SignMainN", "KG_P7_Parkir_SignMainS"):  # naik ke atas garis tepi kanopi (papan y 2,74..3,16)
        o = bpy.data.objects[n]
        zs = [(o.matrix_world @ Vector(v)).z for v in o.bound_box]
        o.location.z += 3.01 - (min(zs) + max(zs)) / 2


def add_aprons(col):
    """Pelataran beton tipis untuk gedung bertingkat samping yang badan dindingnya langsung menembus rumput."""
    t = Trim(["M_V4_Concrete"])
    n = 0
    for o in col.all_objects:
        if o.type != "MESH" or not re.match(r"KG_SideBuilding[EW]\d+_(Tower|Body)$", o.name):
            continue
        c = [o.matrix_world @ Vector(v) for v in o.bound_box]
        x0, x1 = min(v.x for v in c), max(v.x for v in c)
        z0, z1 = min(-v.y for v in c), max(-v.y for v in c)
        # Sisi yang menghadap jalan (|z| < 10,8 / > 2,2) tidak dilebarkan ke trotoar.
        s0 = 0.0 if z0 > 9 else 0.9
        s1 = 0.0 if z1 < 3 else 0.9
        t.box(x0 - 0.9, x1 + 0.9, -0.08, 0.02, z0 - s0, z1 + s1, "M_V4_Concrete", 2.4)
        n += 1
    t.finish("KG_Polish41_Pelataran", col)
    return n


def swap_trees():
    """Isi mesh prototipe perluasan diganti pohon kampung yang ada; nama mesh & objek tetap."""
    for dst, src, scale in (("KG_Exp_Proto_Tree_Mesh", "KG2_Proto_Mango", 1.12), ("KG_Exp_Proto_Banana_Mesh", "KG2_Proto_Banana", 0.72)):
        old, ref = bpy.data.meshes.get(dst), bpy.data.meshes.get(src)
        if not old or not ref or old.get("poles41"):
            continue
        me = ref.copy()
        me.transform(Matrix.Scale(scale, 4))
        old.user_remap(me)
        bpy.data.meshes.remove(old)
        me.name = dst
        me["poles41"] = 1


def polish_all():
    col = bpy.data.collections[COL]
    for o in [o for o in bpy.data.objects if o.name.startswith(PREFIXES)]:
        me = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if me.users == 0:
            bpy.data.meshes.remove(me)
    set_wall_textures()
    swap_trees()
    add_details(col)
    crisp_parkir_sign()
    add_musala_ribs(col)
    add_musala_walls(col)
    aprons = add_aprons(col)
    bpy.context.view_layer.update()
    stats = fix_uvs(col)
    stats["aprons"] = aprons
    stats["new"] = [o.name for o in col.all_objects if o.name.startswith(PREFIXES)]
    return stats


if __name__ == "__main__":
    print("KG41", polish_all())
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_mainfile()
