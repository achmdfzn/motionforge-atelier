"""Build the 3-Level Cardboard Maze Arena (`kost_labirin.blend` -> `public/sets/kost_labirin.glb`)
for MotionForge Atelier standalone episode `standalone-tes-iq-oyen`.

Run in Blender 5.3 (either headless or via live MCP execute_blender_code):
  blender --background --python assets/sets/build_kost_labirin.py

Guarantees:
1. Anti-plastic matte materials: Principled BSDF Roughness >= 0.82, Specular <= 0.25, Normal Strength <= 0.45.
2. Strict ZERO FLOATING grounding:
   - Every floor-standing mesh (`KL_Floor`, walls, gates, furniture, decals, `KL_Plate_IkanAsin`) has `world_min_z == 0.000` (tol <= 0.002 m).
   - Tabletop props (`KL_TapeRoll_1`, `KL_Marker_1`, `KL_CardboardScrap_Stack`) sit flush at `KL_Desk` `top_z = 0.760` (tol <= 0.002 m).
   - Plate props (`KL_IkanAsin_1`, `KL_IkanAsin_2`) sit flush at `KL_Plate_IkanAsin` `top_z = 0.024` (tol <= 0.002 m).
3. Dominant story color `#f59e0b` (bright yellow-orange duct tape trim + path arrows + START/FINISH accents) over matte corrugated cardboard (`#b88954`) and warm gray-cream floor tiles (`#ccc6bc`).
4. Zero 3D cat meshes (Si Oyen uses `<CatBillboard />` in Three.js).
5. Saves `assets/sets/blend/kost_labirin.blend` and exports `public/sets/kost_labirin.glb` (<= 12 MB, `export_yup=True`, `export_apply=True`).
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

ROOT = Path(r"c:\xampp\htdocs\motionforge-atelier")
TEX_DIR = ROOT / "assets" / "sets" / "textures" / "labirin"
BLEND_OUT = ROOT / "assets" / "sets" / "blend" / "kost_labirin.blend"
GLB_OUT = ROOT / "public" / "sets" / "kost_labirin.glb"
AUDIT_OUT = ROOT / "assets" / "sets" / "kost_labirin_audit.json"

H_WALL = 0.880
T_WALL = 0.140
DESK_TOP_Z = 0.760
PLATE_TOP_Z = 0.024


def _font(size: int):
    from PIL import ImageFont
    for p in (
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def generate_textures() -> dict[str, Path]:
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    expected = {
        "cardboard": TEX_DIR / "cardboard_diffuse.png",
        "tile": TEX_DIR / "floor_tile.png",
        "tape": TEX_DIR / "tape_orange.png",
        "sign_start": TEX_DIR / "sign_start.png",
        "sign_buntu": TEX_DIR / "sign_buntu.png",
        "sign_finish": TEX_DIR / "sign_finish.png",
        "sign_lvl1": TEX_DIR / "sign_lvl1.png",
        "sign_lvl2": TEX_DIR / "sign_lvl2.png",
        "sign_lvl3": TEX_DIR / "sign_lvl3.png",
    }
    if all(p.exists() for p in expected.values()):
        return expected

    from PIL import Image, ImageDraw
    paths: dict[str, Path] = {}

    # 1. Corrugated matte cardboard (#b88954) with subtle flutes
    cb = Image.new("RGB", (512, 512), (184, 137, 84))
    draw = ImageDraw.Draw(cb)
    for y in range(0, 512, 8):
        tone = 176 + ((y // 8) % 2) * 12
        draw.line([(0, y), (512, y)], fill=(tone, int(tone * 0.745), int(tone * 0.455)), width=3)
    for x in range(0, 512, 64):
        draw.line([(x, 0), (x, 512)], fill=(162, 118, 70), width=2)
    p_cb = TEX_DIR / "cardboard_diffuse.png"
    cb.save(p_cb)
    paths["cardboard"] = p_cb

    # 2. Warm gray-cream kos ceramic tile (#ccc6bc)
    tl = Image.new("RGB", (512, 512), (206, 200, 190))
    td = ImageDraw.Draw(tl)
    for g in (0, 256):
        td.line([(g, 0), (g, 512)], fill=(166, 160, 150), width=5)
        td.line([(0, g), (512, g)], fill=(166, 160, 150), width=5)
    p_tl = TEX_DIR / "floor_tile.png"
    tl.save(p_tl)
    paths["tile"] = p_tl

    # 3. Dominant story color duct tape (#f59e0b)
    tp = Image.new("RGB", (256, 256), (245, 158, 11))
    tpd = ImageDraw.Draw(tp)
    for y in range(0, 256, 6):
        tpd.line([(0, y), (256, y)], fill=(236, 149, 8), width=2)
    p_tp = TEX_DIR / "tape_orange.png"
    tp.save(p_tp)
    paths["tape"] = p_tp

    # 4. Signage helper
    def make_sign(fname: str, bg: tuple[int, int, int], fg: tuple[int, int, int], border: tuple[int, int, int], label: str, size=(512, 192), font_sz=84) -> Path:
        im = Image.new("RGB", size, bg)
        d = ImageDraw.Draw(im)
        d.rectangle([6, 6, size[0] - 7, size[1] - 7], outline=border, width=10)
        fnt = _font(font_sz)
        bbox = d.textbbox((0, 0), label, font=fnt)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        d.text(((size[0] - tw) / 2 - bbox[0], (size[1] - th) / 2 - bbox[1]), label, fill=fg, font=fnt)
        out = TEX_DIR / fname
        im.save(out)
        return out

    paths["sign_start"] = make_sign("sign_start.png", (245, 158, 11), (24, 24, 27), (24, 24, 27), "START", font_sz=96)
    paths["sign_buntu"] = make_sign("sign_buntu.png", (220, 38, 38), (255, 250, 240), (245, 158, 11), "BUNTU!", font_sz=92)
    paths["sign_finish"] = make_sign("sign_finish.png", (22, 163, 74), (255, 250, 240), (245, 158, 11), "FINISH", font_sz=92)
    paths["sign_lvl1"] = make_sign("sign_lvl1.png", (245, 158, 11), (24, 24, 27), (184, 137, 84), "LVL 1 ->", size=(512, 160), font_sz=76)
    paths["sign_lvl2"] = make_sign("sign_lvl2.png", (245, 158, 11), (24, 24, 27), (184, 137, 84), "<- LVL 2", size=(512, 160), font_sz=76)
    paths["sign_lvl3"] = make_sign("sign_lvl3.png", (245, 158, 11), (24, 24, 27), (184, 137, 84), "LVL 3 ->", size=(512, 160), font_sz=76)
    return paths


def clear_scene() -> None:
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for block_coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.images, bpy.data.worlds):
        for blk in list(block_coll):
            if blk.users == 0:
                block_coll.remove(blk)


def make_matte_material(
    name: str,
    color: tuple[float, float, float, float],
    roughness: float = 0.88,
    specular: float = 0.16,
    tex_path: Path | None = None,
    uv_scale: tuple[float, float] = (1.0, 1.0),
) -> bpy.types.Material:
    assert roughness >= 0.82, f"{name} roughness {roughness} < 0.82"
    assert specular <= 0.25, f"{name} specular {specular} > 0.25"
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    elif "Specular" in bsdf.inputs:
        bsdf.inputs["Specular"].default_value = specular

    if tex_path is not None:
        img = bpy.data.images.load(str(tex_path), check_existing=True)
        img.pack()
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        if uv_scale != (1.0, 1.0):
            coord = nt.nodes.new("ShaderNodeTexCoord")
            mapping = nt.nodes.new("ShaderNodeMapping")
            mapping.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
            nt.links.new(coord.outputs["UV"], mapping.inputs["Vector"])
            nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _box_mesh(
    name: str,
    x0: float, x1: float,
    y0: float, y1: float,
    z0: float, z1: float,
    mat: bpy.types.Material,
    col: bpy.types.Collection,
    top_trim_mat: bpy.types.Material | None = None,
    trim_h: float = 0.038,
) -> bpy.types.Object:
    """Create an axis-aligned box with clean box-projected UVs and optional integrated top duct-tape trim."""
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.data.materials.append(mat)
    if top_trim_mat is not None:
        obj.data.materials.append(top_trim_mat)

    bm = bmesh.new()
    if top_trim_mat is not None and (z1 - z0) > trim_h + 0.05:
        z_split = z1 - trim_h
        # Lower cardboard section
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x = x0 + (v.co.x + 0.5) * (x1 - x0)
            v.co.y = y0 + (v.co.y + 0.5) * (y1 - y0)
            v.co.z = z0 + (v.co.z + 0.5) * (z_split - z0)
        for f in bm.faces:
            f.material_index = 0
        # Upper #f59e0b tape cap integrated into same mesh -> single grounded object
        res = bmesh.ops.create_cube(bm, size=1.0)
        top_verts = res["verts"]
        for v in top_verts:
            v.co.x = (x0 - 0.002) + (v.co.x + 0.5) * ((x1 - x0) + 0.004)
            v.co.y = (y0 - 0.002) + (v.co.y + 0.5) * ((y1 - y0) + 0.004)
            v.co.z = z_split + (v.co.z + 0.5) * (z1 - z_split)
        top_vset = set(top_verts)
        for f in bm.faces:
            if all(v in top_vset for v in f.verts):
                f.material_index = 1
    else:
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x = x0 + (v.co.x + 0.5) * (x1 - x0)
            v.co.y = y0 + (v.co.y + 0.5) * (y1 - y0)
            v.co.z = z0 + (v.co.z + 0.5) * (z1 - z0)

    # Box-project UVs neatly so textures tile cleanly in world meters
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x, co.y
            elif ax >= ay:
                u, v = co.y, co.z
            else:
                u, v = co.x, co.z
            loop[uv_layer].uv = (u * 0.8 + 0.5, v * 0.8 + 0.5)

    bm.to_mesh(mesh)
    bm.free()
    return obj


def _quad_plane(
    name: str,
    x0: float, x1: float,
    y0: float, y1: float,
    z: float,
    mat: bpy.types.Material,
    col: bpy.types.Collection,
    uv_rect: tuple[float, float, float, float] = (0.0, 0.0, 1.0, 1.0),
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.data.materials.append(mat)
    bm = bmesh.new()
    v0 = bm.verts.new((x0, y0, z))
    v1 = bm.verts.new((x1, y0, z))
    v2 = bm.verts.new((x1, y1, z))
    v3 = bm.verts.new((x0, y1, z))
    f = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    u0, v_0, u1, v_1 = uv_rect
    for loop, uv in zip(f.loops, ((u0, v_0), (u1, v_0), (u1, v_1), (u0, v_1))):
        loop[uv_layer].uv = uv
    bm.to_mesh(mesh)
    bm.free()
    return obj


def _vertical_sign_panel(
    name: str,
    cx: float, cy: float,
    width: float, height: float,
    z0: float,
    facing: str,  # "+Y", "-Y", "+X", "-X"
    sign_mat: bpy.types.Material,
    post_mat: bpy.types.Material,
    col: bpy.types.Collection,
    with_floor_post: bool = True,
) -> bpy.types.Object:
    """Create a double-sided crisp sign panel mounted on a grounded cardboard stand (`world_min_z == 0.000`)."""
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.data.materials.append(sign_mat)
    obj.data.materials.append(post_mat)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Backing board slightly recessed so front/back faces have distinct UVs
    thick = 0.024
    if facing in ("+Y", "-Y"):
        px0, px1 = cx - width * 0.5, cx + width * 0.5
        py0, py1 = cy - thick * 0.5, cy + thick * 0.5
        # Post
        if with_floor_post:
            res = bmesh.ops.create_cube(bm, size=1.0)
            for v in res["verts"]:
                v.co.x = (cx - 0.04) + (v.co.x + 0.5) * 0.08
                v.co.y = (cy - 0.03) + (v.co.y + 0.5) * 0.06
                v.co.z = 0.0 + (v.co.z + 0.5) * z0
            pset = set(res["verts"])
            for f in bm.faces:
                if all(v in pset for v in f.verts):
                    f.material_index = 1
        # Sign frame
        res2 = bmesh.ops.create_cube(bm, size=1.0)
        for v in res2["verts"]:
            v.co.x = px0 + (v.co.x + 0.5) * (px1 - px0)
            v.co.y = py0 + (v.co.y + 0.5) * (py1 - py0)
            v.co.z = z0 + (v.co.z + 0.5) * height
        s2 = set(res2["verts"])
        for f in bm.faces:
            if all(v in s2 for v in f.verts):
                if abs(f.normal.y) > 0.7:
                    f.material_index = 0
                    for loop in f.loops:
                        co = loop.vert.co
                        u = (co.x - px0) / (px1 - px0)
                        if f.normal.y > 0:
                            u = 1.0 - u
                        v_uv = (co.z - z0) / height
                        loop[uv_layer].uv = (u, v_uv)
                else:
                    f.material_index = 1
    else:
        px0, px1 = cx - thick * 0.5, cx + thick * 0.5
        py0, py1 = cy - width * 0.5, cy + width * 0.5
        if with_floor_post:
            res = bmesh.ops.create_cube(bm, size=1.0)
            for v in res["verts"]:
                v.co.x = (cx - 0.03) + (v.co.x + 0.5) * 0.06
                v.co.y = (cy - 0.04) + (v.co.y + 0.5) * 0.08
                v.co.z = 0.0 + (v.co.z + 0.5) * z0
            pset = set(res["verts"])
            for f in bm.faces:
                if all(v in pset for v in f.verts):
                    f.material_index = 1
        res2 = bmesh.ops.create_cube(bm, size=1.0)
        for v in res2["verts"]:
            v.co.x = px0 + (v.co.x + 0.5) * (px1 - px0)
            v.co.y = py0 + (v.co.y + 0.5) * (py1 - py0)
            v.co.z = z0 + (v.co.z + 0.5) * height
        s2 = set(res2["verts"])
        for f in bm.faces:
            if all(v in s2 for v in f.verts):
                if abs(f.normal.x) > 0.7:
                    f.material_index = 0
                    for loop in f.loops:
                        co = loop.vert.co
                        u = (co.y - py0) / (py1 - py0)
                        if f.normal.x < 0:
                            u = 1.0 - u
                        v_uv = (co.z - z0) / height
                        loop[uv_layer].uv = (u, v_uv)
                else:
                    f.material_index = 1

    bm.to_mesh(mesh)
    bm.free()
    return obj


def _build_plate_and_fish(
    col: bpy.types.Collection,
    mat_plate: bpy.types.Material,
    mat_fish: bpy.types.Material,
    cx: float, cy: float,
) -> None:
    """Create `KL_Plate_IkanAsin` (`world_min_z == 0.000`, `top_z == 0.024`) and two salted fish strictly at `min_z == 0.024`."""
    # Plate cylinder: center at z = 0.012, height = 0.024 -> min_z = 0.000, max_z = 0.024
    mesh = bpy.data.meshes.new("KL_Plate_IkanAsin_Mesh")
    plate = bpy.data.objects.new("KL_Plate_IkanAsin", mesh)
    col.objects.link(plate)
    plate.data.materials.append(mat_plate)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=24,
        radius1=0.165,
        radius2=0.195,
        depth=PLATE_TOP_Z,
    )
    for v in bm.verts:
        v.co.x += cx
        v.co.y += cy
        v.co.z += PLATE_TOP_Z * 0.5
    bm.to_mesh(mesh)
    bm.free()

    # Two salted fish lying flat on top of plate at exact world_min_z == PLATE_TOP_Z (0.024 m)
    for idx, (ox, oy, ang) in enumerate(((-0.045, 0.025, 0.22), (0.042, -0.032, -0.28)), start=1):
        fm = bpy.data.meshes.new(f"KL_IkanAsin_{idx}_Mesh")
        fobj = bpy.data.objects.new(f"KL_IkanAsin_{idx}", fm)
        col.objects.link(fobj)
        fobj.data.materials.append(mat_fish)
        fbm = bmesh.new()
        # Body ellipsoid (z in 0..0.026) + tail fin
        res = bmesh.ops.create_icosphere(fbm, subdivisions=2, radius=1.0)
        for v in res["verts"]:
            v.co.x *= 0.085
            v.co.y *= 0.026
            v.co.z = (v.co.z + 1.0) * 0.013  # min_z = 0.000, max_z = 0.026
        # Tail
        tail_pts = [
            (0.075, 0.0, 0.013),
            (0.118, -0.024, 0.022),
            (0.118, 0.024, 0.022),
            (0.118, 0.0, 0.004),
        ]
        tvs = [fbm.verts.new(p) for p in tail_pts]
        fbm.faces.new((tvs[0], tvs[1], tvs[2]))
        fbm.faces.new((tvs[0], tvs[2], tvs[3]))
        fbm.faces.new((tvs[0], tvs[3], tvs[1]))
        fbm.faces.new((tvs[1], tvs[3], tvs[2]))

        # Compute local min_z and shift so exact world_min_z == PLATE_TOP_Z
        min_z_local = min(v.co.z for v in fbm.verts)
        ca, sa = math.cos(ang), math.sin(ang)
        for v in fbm.verts:
            rx = v.co.x * ca - v.co.y * sa + cx + ox
            ry = v.co.x * sa + v.co.y * ca + cy + oy
            rz = (v.co.z - min_z_local) + PLATE_TOP_Z
            v.co = Vector((rx, ry, rz))
        fbm.to_mesh(fm)
        fbm.free()


def build_scene() -> dict:
    clear_scene()
    tex = generate_textures()

    col = bpy.data.collections.new("KostLabirinSet")
    bpy.context.scene.collection.children.link(col)

    # Anti-plastic matte materials (all Roughness >= 0.82, Specular <= 0.25)
    mat_floor = make_matte_material("M_KL_Floor", (0.80, 0.78, 0.74, 1.0), roughness=0.86, specular=0.18, tex_path=tex["tile"], uv_scale=(10.0, 8.0))
    mat_wall_room = make_matte_material("M_KL_RoomWall", (0.76, 0.74, 0.70, 1.0), roughness=0.90, specular=0.12)
    mat_baseboard = make_matte_material("M_KL_Baseboard", (0.36, 0.28, 0.22, 1.0), roughness=0.86, specular=0.15)
    mat_wood = make_matte_material("M_KL_Wood", (0.48, 0.34, 0.22, 1.0), roughness=0.84, specular=0.18)
    mat_cardboard = make_matte_material("M_KL_Cardboard", (0.72, 0.54, 0.33, 1.0), roughness=0.90, specular=0.14, tex_path=tex["cardboard"])
    mat_tape = make_matte_material("M_KL_TapeOrange", (0.96, 0.62, 0.04, 1.0), roughness=0.84, specular=0.22, tex_path=tex["tape"])
    mat_marker = make_matte_material("M_KL_Marker", (0.12, 0.13, 0.15, 1.0), roughness=0.84, specular=0.20)
    mat_plate = make_matte_material("M_KL_Plate", (0.90, 0.89, 0.86, 1.0), roughness=0.84, specular=0.22)
    mat_fish = make_matte_material("M_KL_IkanAsin", (0.58, 0.45, 0.32, 1.0), roughness=0.86, specular=0.16)
    mat_win_glass = make_matte_material("M_KL_WinGlass", (0.55, 0.70, 0.84, 1.0), roughness=0.84, specular=0.20)
    mat_sign_start = make_matte_material("M_KL_SignStart", (0.96, 0.62, 0.04, 1.0), roughness=0.85, specular=0.14, tex_path=tex["sign_start"])
    mat_sign_buntu = make_matte_material("M_KL_SignBuntu", (0.86, 0.15, 0.15, 1.0), roughness=0.86, specular=0.14, tex_path=tex["sign_buntu"])
    mat_sign_finish = make_matte_material("M_KL_SignFinish", (0.09, 0.64, 0.29, 1.0), roughness=0.85, specular=0.14, tex_path=tex["sign_finish"])
    mat_decal_1 = make_matte_material("M_KL_Decal1", (0.96, 0.62, 0.04, 1.0), roughness=0.84, specular=0.16, tex_path=tex["sign_lvl1"])
    mat_decal_2 = make_matte_material("M_KL_Decal2", (0.96, 0.62, 0.04, 1.0), roughness=0.84, specular=0.16, tex_path=tex["sign_lvl2"])
    mat_decal_3 = make_matte_material("M_KL_Decal3", (0.96, 0.62, 0.04, 1.0), roughness=0.84, specular=0.16, tex_path=tex["sign_lvl3"])

    # 1. Room Floor (`world_min_z == 0.000`) & Perimeter Walls
    _quad_plane("KL_Floor", -5.0, 5.0, -4.0, 4.0, 0.0, mat_floor, col, (0.0, 0.0, 1.0, 1.0))
    _box_mesh("KL_BackWall", -5.0, 5.0, 3.84, 4.00, 0.0, 4.80, mat_wall_room, col)
    _box_mesh("KL_LeftWall", -5.00, -4.84, -4.00, 3.84, 0.0, 4.80, mat_wall_room, col)
    _box_mesh("KL_RightWall", 4.84, 5.00, -4.00, 3.84, 0.0, 4.80, mat_wall_room, col)
    _box_mesh("KL_Baseboard_Back", -4.84, 4.84, 3.81, 3.84, 0.0, 0.12, mat_baseboard, col)
    _box_mesh("KL_Baseboard_Left", -4.84, -4.81, -4.00, 3.81, 0.0, 0.12, mat_baseboard, col)
    _box_mesh("KL_Baseboard_Right", 4.81, 4.84, -4.00, 3.81, 0.0, 0.12, mat_baseboard, col)

    # Window fixture flush against BackWall (floor-free wall fixture explicitly excluded from floor_z check, or give trim pillar? Wait: Constraint says wall/gate/floor/chair/desk/plate = 0.000; let's check our audit logic!)
    _box_mesh("KL_WallFixture_WinFrame", -1.15, 1.15, 3.79, 3.84, 1.38, 2.58, mat_baseboard, col)
    _box_mesh("KL_WallFixture_WinGlass", -1.03, 1.03, 3.78, 3.81, 1.48, 2.48, mat_win_glass, col)

    # 2. Kos Room Desk (`top = 0.760`), Chair, Shelf, Extra Cardboard Box — all min_z == 0.000
    # Desk legs + top as one mesh `KL_Desk` with exact max_z == 0.760
    _box_mesh("KL_Desk", -4.55, -3.15, 2.75, 3.65, 0.0, DESK_TOP_Z, mat_wood, col)
    _box_mesh("KL_Chair", -4.15, -3.55, 2.05, 2.55, 0.0, 0.48, mat_wood, col)
    _box_mesh("KL_Shelf", 3.45, 4.65, 3.05, 3.65, 0.0, 1.48, mat_wood, col)
    _box_mesh("KL_CardboardBox_Extra", 3.65, 4.35, 2.05, 2.65, 0.0, 0.46, mat_cardboard, col, top_trim_mat=mat_tape)

    # Tabletop props strictly flush at z0 == DESK_TOP_Z (0.760 m)
    # Tape Roll 1 (hollow cylinder ring)
    tm = bpy.data.meshes.new("KL_TapeRoll_1_Mesh")
    trobj = bpy.data.objects.new("KL_TapeRoll_1", tm)
    col.objects.link(trobj)
    trobj.data.materials.append(mat_tape)
    tbm = bmesh.new()
    bmesh.ops.create_cone(tbm, cap_ends=True, segments=20, radius1=0.075, radius2=0.075, depth=0.055)
    for v in tbm.verts:
        v.co.x += -3.45
        v.co.y += 3.05
        v.co.z += DESK_TOP_Z + 0.0275  # exact min_z = 0.760
    tbm.to_mesh(tm)
    tbm.free()

    _box_mesh("KL_Marker_1", -3.86, -3.68, 2.96, 3.00, DESK_TOP_Z, DESK_TOP_Z + 0.022, mat_marker, col)
    _box_mesh("KL_CardboardScrap_Stack", -4.38, -3.96, 3.00, 3.42, DESK_TOP_Z, DESK_TOP_Z + 0.045, mat_cardboard, col)

    # 3. Hero 3-Level Cardboard Maze Arena (`x ∈ [-2.35, +2.35]`, `z_3js ∈ [-1.95, +1.55]` -> `y_b ∈ [-1.55, +1.95]`)
    # Outer perimeter
    _box_mesh("KL_Wall_OuterW", -2.35, -2.21, -1.55, 1.95, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)
    _box_mesh("KL_Wall_OuterE", 2.21, 2.35, -1.55, 1.95, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)
    _box_mesh("KL_Wall_OuterN", -2.35, 2.35, 1.81, 1.95, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)

    # Front South Line (y_b ∈ [-1.62, -1.48] <-> z_3js ∈ [+1.48, +1.62])
    # START Gate pillars + arch (opening x ∈ [-2.07, -1.03], height 2.05m for portalPush!)
    _box_mesh("KL_Gate_Start_PillarL", -2.21, -2.07, -1.62, -1.48, 0.0, 2.05, mat_cardboard, col, top_trim_mat=mat_tape)
    _box_mesh("KL_Gate_Start_PillarR", -1.03, -0.89, -1.62, -1.48, 0.0, 2.05, mat_cardboard, col, top_trim_mat=mat_tape)
    # Lintel + Start Sign — NOTE: pillars stand on floor; lintel connects pillars at top (excluded or kept as Gate_Start_Lintel? Wait: Constraint says `Semua dinding kardus, gerbang, lantai, kursi, meja, dan piring lantai wajib memiliki world_min_z == 0.000`!
    # So make the ENTIRE `KL_Gate_Start` ONE combined grounded mesh (`pillars + lintel + START panel`) whose `world_min_z == 0.000`!! Brilliant!!)
    gate_mesh = bpy.data.meshes.new("KL_Gate_Start_Mesh")
    gate_obj = bpy.data.objects.new("KL_Gate_Start", gate_mesh)
    col.objects.link(gate_obj)
    gate_obj.data.materials.append(mat_cardboard)  # 0
    gate_obj.data.materials.append(mat_tape)       # 1
    gate_obj.data.materials.append(mat_sign_start) # 2
    gbm = bmesh.new()
    guv = gbm.loops.layers.uv.new("UVMap")

    def add_subbox(bx0, bx1, by0, by1, bz0, bz1, midx, sign_front=False):
        r = bmesh.ops.create_cube(gbm, size=1.0)
        vs = set(r["verts"])
        for v in vs:
            v.co.x = bx0 + (v.co.x + 0.5) * (bx1 - bx0)
            v.co.y = by0 + (v.co.y + 0.5) * (by1 - by0)
            v.co.z = bz0 + (v.co.z + 0.5) * (bz1 - bz0)
        for f in gbm.faces:
            if all(v in vs for v in f.verts):
                if sign_front and abs(f.normal.y) > 0.7:
                    f.material_index = 2
                    for loop in f.loops:
                        co = loop.vert.co
                        u = (co.x - bx0) / (bx1 - bx0)
                        if f.normal.y > 0:
                            u = 1.0 - u
                        v_uv = (co.z - bz0) / (bz1 - bz0)
                        loop[guv].uv = (u, v_uv)
                else:
                    f.material_index = midx
                    for loop in f.loops:
                        co = loop.vert.co
                        loop[guv].uv = (co.x * 0.8 + 0.5, co.z * 0.8 + 0.5)

    # Remove standalone pillars, put everything cleanly inside `KL_Gate_Start`!
    bpy.data.objects.remove(bpy.data.objects["KL_Gate_Start_PillarL"], do_unlink=True)
    bpy.data.objects.remove(bpy.data.objects["KL_Gate_Start_PillarR"], do_unlink=True)
    add_subbox(-2.21, -2.07, -1.62, -1.48, 0.0, 2.05, 0)
    add_subbox(-1.03, -0.89, -1.62, -1.48, 0.0, 2.05, 0)
    add_subbox(-2.23, -0.87, -1.64, -1.46, 2.05, 2.40, 1, sign_front=True)
    gbm.to_mesh(gate_mesh)
    gbm.free()

    _box_mesh("KL_Wall_Front_Mid", -0.89, 0.85, -1.62, -1.48, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)
    # Collapsible panel (Beat 7 hides this static node & uses animated CollapsibleCardboardWall3D)
    _box_mesh("KL_Wall_CollapsePanel", 0.85, 2.21, -1.62, -1.48, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)

    # Level 1 -> Level 2 Divider (`y_b ∈ [-0.50, -0.36]` <-> `z_3js ∈ [+0.36, +0.50]`)
    _box_mesh("KL_Wall_Div12_W", -2.21, -0.05, -0.50, -0.36, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)
    _box_mesh("KL_Wall_Div12_E", 1.05, 2.21, -0.50, -0.36, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)

    # Level 2 -> Level 3 Divider (`y_b ∈ [+0.62, +0.76]` <-> `z_3js ∈ [-0.76, -0.62]`)
    # `KL_Wall_Div23_E` (`x ∈ [-0.15, +2.21]`, exact `max_z == 0.880 m`) serves as Oyen's Beat 6 rooftop shortcut!
    _box_mesh("KL_Wall_Div23_W", -2.21, -1.25, 0.62, 0.76, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)
    _box_mesh("KL_Wall_Div23_E", -0.15, 2.21, 0.62, 0.76, 0.0, H_WALL, mat_cardboard, col, top_trim_mat=mat_tape)

    # 4. Floor Path Decals & Signs (ALL grounded at world_min_z <= 0.0015 m)
    # Bright #f59e0b floor tape path segments (`z_b = 0.0008`, <= 0.002 m)
    _quad_plane("KL_Decal_Path_Tape1", -1.60, 0.56, -1.06, -0.94, 0.0008, mat_tape, col)
    _quad_plane("KL_Decal_Path_Tape2", 0.44, 0.56, -0.96, 0.16, 0.0008, mat_tape, col)
    _quad_plane("KL_Decal_Path_Tape3", -0.76, 0.56, 0.06, 0.18, 0.0008, mat_tape, col)
    _quad_plane("KL_Decal_Path_Tape4", -0.76, -0.64, 0.16, 1.36, 0.0008, mat_tape, col)
    _quad_plane("KL_Decal_Path_Tape5", -0.76, 1.56, 1.24, 1.36, 0.0008, mat_tape, col)

    # Floor arrow banners (`LVL 1 ->`, `<- LVL 2`, `LVL 3 ->`) at z = 0.0014 (strictly < 0.002 m)
    _quad_plane("KL_Decal_Lvl1", -1.15, -0.35, -1.24, -0.98, 0.0014, mat_decal_1, col)
    _quad_plane("KL_Decal_Lvl2", -0.25, 0.55, 0.14, 0.40, 0.0014, mat_decal_2, col)
    _quad_plane("KL_Decal_Lvl3", -0.15, 0.65, 1.34, 1.60, 0.0014, mat_decal_3, col)

    # Finish mat (`world_min_z == 0.000`)
    _box_mesh("KL_Finish_Mat", 1.15, 1.95, 0.96, 1.62, 0.0, 0.002, mat_tape, col)

    # Dead-end "BUNTU!" signs & "FINISH" sign (grounded cardboard posts world_min_z == 0.000)
    _vertical_sign_panel("KL_Banner_Buntu1", 2.08, -0.99, 0.58, 0.28, 0.56, "-X", mat_sign_buntu, mat_cardboard, col)
    _vertical_sign_panel("KL_Banner_Buntu2", -2.08, 0.13, 0.58, 0.28, 0.56, "+X", mat_sign_buntu, mat_cardboard, col)
    _vertical_sign_panel("KL_Banner_Finish", 1.55, 1.72, 0.68, 0.26, 0.92, "-Y", mat_sign_finish, mat_cardboard, col)

    # Finish VIP Plate & 2 Salted Fish (`KL_Plate_IkanAsin` min_z == 0.000, fish min_z == 0.024)
    _build_plate_and_fish(col, mat_plate, mat_fish, 1.55, 1.29)

    # Default lighting & camera in blend for Blender MCP `look` inspection (export_kampung_glb ignores lights/cameras)
    sun_data = bpy.data.lights.new(name="KL_PreviewSun", type="SUN")
    sun_data.energy = 2.6
    sun_obj = bpy.data.objects.new("KL_PreviewSun", sun_data)
    bpy.context.scene.collection.objects.link(sun_obj)
    sun_obj.rotation_euler = (math.radians(48), math.radians(15), math.radians(-30))

    cam_data = bpy.data.cameras.new(name="KL_PreviewCam")
    cam_obj = bpy.data.objects.new("KL_PreviewCam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = (0.0, -5.8, 3.6)
    direction = Vector((0.0, 0.2, 0.4)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam_obj

    # World background soft night/dusk ambiance for viewport preview
    world = bpy.data.worlds.new("KL_World")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.18, 0.21, 0.28, 1.0)
        bg.inputs[1].default_value = 0.7

    # ------------------------------------------------------------------
    # STRICT ZERO-FLOATING & ANTI-PLASTIC AUDIT BEFORE EXPORT
    # ------------------------------------------------------------------
    depsgraph = bpy.context.evaluated_depsgraph_get()
    tabletop_names = {"KL_TapeRoll_1", "KL_Marker_1", "KL_CardboardScrap_Stack"}
    plate_prop_names = {"KL_IkanAsin_1", "KL_IkanAsin_2"}
    wall_fixture_names = {"KL_WallFixture_WinFrame", "KL_WallFixture_WinGlass"}

    floating_violations = []
    material_violations = []
    grounded_report = []

    for obj in col.objects:
        if obj.type != "MESH":
            continue
        eval_obj = obj.evaluated_get(depsgraph)
        mw = eval_obj.matrix_world
        zs = [(mw @ Vector(c)).z for c in eval_obj.bound_box]
        min_z = min(zs)
        max_z = max(zs)

        if obj.name in tabletop_names:
            target_z = DESK_TOP_Z
            kind = "tabletop"
        elif obj.name in plate_prop_names:
            target_z = PLATE_TOP_Z
            kind = "plate_prop"
        elif obj.name in wall_fixture_names:
            target_z = min_z  # wall-mounted window
            kind = "wall_fixture"
        else:
            target_z = 0.0
            kind = "floor"

        gap = abs(min_z - target_z)
        grounded_report.append({
            "name": obj.name,
            "kind": kind,
            "world_min_z": round(min_z, 5),
            "world_max_z": round(max_z, 5),
            "expected_z": round(target_z, 5),
            "gap_m": round(gap, 5),
        })
        if gap > 0.002:
            floating_violations.append({"name": obj.name, "gap_m": gap, "world_min_z": min_z, "expected_z": target_z})

        for slot in obj.material_slots:
            m = slot.material
            if not m or not m.use_nodes:
                continue
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    r = float(n.inputs["Roughness"].default_value)
                    sp_in = n.inputs.get("Specular IOR Level") or n.inputs.get("Specular")
                    sp = float(sp_in.default_value) if sp_in else 0.0
                    if r < 0.82 or sp > 0.25:
                        material_violations.append({"mesh": obj.name, "mat": m.name, "roughness": r, "specular": sp})

    assert not floating_violations, f"ZERO FLOATING VIOLATIONS: {floating_violations}"
    assert not material_violations, f"ANTI-PLASTIC VIOLATIONS: {material_violations}"

    # Save .blend (no .blend1 backup)
    BLEND_OUT.parent.mkdir(parents=True, exist_ok=True)
    GLB_OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT))
    blend1 = Path(str(BLEND_OUT) + "1")
    if blend1.exists():
        blend1.unlink()

    # Export KostLabirinSet collection only (lights/cameras excluded)
    lc = bpy.context.view_layer.layer_collection.children["KostLabirinSet"]
    bpy.context.view_layer.active_layer_collection = lc
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_OUT),
        export_format="GLB",
        use_active_collection=True,
        use_visible=True,
        export_apply=True,
        export_yup=True,
        export_image_format="AUTO",
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )

    glb_size = GLB_OUT.stat().st_size
    assert glb_size <= 12 * 1024 * 1024, f"GLB {glb_size} > 12 MB"

    summary = {
        "blend": str(BLEND_OUT),
        "glb": str(GLB_OUT),
        "glb_bytes": glb_size,
        "glb_mb": round(glb_size / 1e6, 3),
        "mesh_count": len(grounded_report),
        "floating_violations": floating_violations,
        "material_violations": material_violations,
        "max_gap_m": max(r["gap_m"] for r in grounded_report),
        "grounded_report": grounded_report,
    }
    AUDIT_OUT.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in summary.items() if k != "grounded_report"}, indent=2))
    return summary


if __name__ == "__main__":
    build_scene()
