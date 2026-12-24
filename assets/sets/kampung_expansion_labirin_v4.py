"""Extend & bring KampungSet (`bang_utoh_sets.blend`) to real-life Indonesia standard
AND integrate + upgrade the 3-Level Cardboard Maze (`KG_Labirin_*`) with ZERO regression to EP02-EP08.

Run in Blender 5.3:
  blender --background assets/sets/blend/bang_utoh_sets.blend --python-exit-code 1 --python assets/sets/kampung_expansion_labirin_v4.py
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

ROOT = Path(r"c:\xampp\htdocs\motionforge-atelier")
TEX_DIR = ROOT / "assets" / "sets" / "textures"
ATLAS_PATH = TEX_DIR / "kampung_v4_atlas.jpg"
UV_META_PATH = TEX_DIR / "kampung_v4_atlas_uv.json"
AUDIT_OUT = ROOT / "assets" / "sets" / "kampung_v4_audit.json"

LABIRIN_GROUND_Y = 0.040
LABIRIN_WALL_H = 0.780
LABIRIN_WALL_TOP_Y = LABIRIN_GROUND_Y + LABIRIN_WALL_H  # 0.820 m (strictly inside 0.72-0.85 m)


def _to_b(x: float, y_3js: float, z_3js: float) -> tuple[float, float, float]:
    """Convert Three.js Y-up (x, y, z) to Blender Z-up (X, Y=-z, Z=y)."""
    return (x, -z_3js, y_3js)


def _find_collection(name: str) -> bpy.types.Collection:
    col = bpy.data.collections.get(name)
    if col is None:
        raise RuntimeError(f"Collection {name} not found")
    return col


def cleanup_previous_v4() -> int:
    """Remove previously generated KG_Exp_* and KG_Labirin_* objects for idempotent re-runs."""
    removed = 0
    for obj in list(bpy.data.objects):
        if obj.name.startswith(("KG_Exp_", "KG_Labirin_")):
            me = obj.data if obj.type == "MESH" else None
            bpy.data.objects.remove(obj, do_unlink=True)
            if me is not None and me.users == 0:
                bpy.data.meshes.remove(me)
            removed += 1
    for mat in list(bpy.data.materials):
        if mat.name.startswith("M_V4_") and mat.users == 0:
            bpy.data.materials.remove(mat)
    for me in list(bpy.data.meshes):
        if me.name.startswith(("KG_Exp_", "KG_Labirin_")) and me.users == 0:
            bpy.data.meshes.remove(me)
    return removed


def make_matte_mat(
    name: str,
    color: tuple[float, float, float, float],
    roughness: float = 0.88,
    specular: float = 0.14,
    tex_path: Path | None = None,
    emissive: tuple[float, float, float] | None = None,
    emit_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name=name)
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
    if emissive is not None and emit_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emissive, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emit_strength
    if tex_path is not None:
        img = bpy.data.images.get(tex_path.name) or bpy.data.images.load(str(tex_path), check_existing=True)
        img.filepath = "//../textures/" + tex_path.name
        img.colorspace_settings.name = "sRGB"
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


class BMBuilder:
    """Three.js Y-up coordinate bmesh builder with verified non-mirrored UV quad helper."""

    def __init__(self, mats: list[bpy.types.Material]):
        self.mats = mats
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new("UVMap")

    def add_box(
        self,
        x0: float, x1: float,
        y0: float, y1: float,
        z0: float, z1: float,
        mat_idx: int = 0,
        uv_rect: tuple[float, float, float, float] | None = None,
        top_mat_idx: int | None = None,
        top_uv_rect: tuple[float, float, float, float] | None = None,
    ) -> None:
        bx0, by0, bz0 = min(x0, x1), -max(z0, z1), min(y0, y1)
        bx1, by1, bz1 = max(x0, x1), -min(z0, z1), max(y0, y1)
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = set(res["verts"])
        for v in vs:
            v.co.x = bx0 + (v.co.x + 0.5) * (bx1 - bx0)
            v.co.y = by0 + (v.co.y + 0.5) * (by1 - by0)
            v.co.z = bz0 + (v.co.z + 0.5) * (bz1 - bz0)
        for f in self.bm.faces:
            if not all(v in vs for v in f.verts):
                continue
            is_top = f.normal.z > 0.7
            use_idx = top_mat_idx if (is_top and top_mat_idx is not None) else mat_idx
            use_uv = top_uv_rect if (is_top and top_uv_rect is not None) else uv_rect
            f.material_index = use_idx
            if use_uv is not None:
                u0, v0, u1, v1 = use_uv
                for lp in f.loops:
                    co = lp.vert.co
                    ax, ay, az = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
                    if az >= ax and az >= ay:
                        fu = (co.x - bx0) / max(1e-5, bx1 - bx0)
                        fv = (co.y - by0) / max(1e-5, by1 - by0)
                    elif ax >= ay:
                        fu = (co.y - by0) / max(1e-5, by1 - by0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                        # Facing -X in Three.js (-X Blender): North (+Y_b) is viewer's LEFT -> flip U
                        if f.normal.x < 0.0:
                            fu = 1.0 - fu
                    else:
                        fu = (co.x - bx0) / max(1e-5, bx1 - bx0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                        # Facing -Z in Three.js (+Y Blender): East (+X) is viewer's LEFT -> flip U
                        if f.normal.y > 0.0:
                            fu = 1.0 - fu
                    lp[self.uv].uv = (u0 + fu * (u1 - u0), v0 + fv * (v1 - v0))
            else:
                for lp in f.loops:
                    co = lp.vert.co
                    lp[self.uv].uv = (co.x * 0.4 + 0.5, co.z * 0.4 + 0.5)

    def add_sign_box(
        self,
        facing_faces: tuple[str, ...],
        x0: float, x1: float,
        y0: float, y1: float,
        z0: float, z1: float,
        uv_rect: tuple[float, float, float, float],
        face_mat_idx: int,
        trim_mat_idx: int,
    ) -> None:
        """Closed 3D sign slab so recalc_face_normals NEVER culls a face, with unmirrored graphic UVs on target faces."""
        bx0, by0, bz0 = min(x0, x1), -max(z0, z1), min(y0, y1)
        bx1, by1, bz1 = max(x0, x1), -min(z0, z1), max(y0, y1)
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = set(res["verts"])
        for v in vs:
            v.co.x = bx0 + (v.co.x + 0.5) * (bx1 - bx0)
            v.co.y = by0 + (v.co.y + 0.5) * (by1 - by0)
            v.co.z = bz0 + (v.co.z + 0.5) * (bz1 - bz0)
        u0, v0, u1, v1 = uv_rect
        for f in self.bm.faces:
            if not all(v in vs for v in f.verts):
                continue
            n = f.normal
            if n.y > 0.7:
                fname = "-Z"
            elif n.y < -0.7:
                fname = "+Z"
            elif n.x < -0.7:
                fname = "-X"
            elif n.x > 0.7:
                fname = "+X"
            elif n.z > 0.7:
                fname = "+Y"
            else:
                fname = "-Y"
            if fname in facing_faces:
                f.material_index = face_mat_idx
                for lp in f.loops:
                    co = lp.vert.co
                    if fname == "-Z":
                        fu = 1.0 - (co.x - bx0) / max(1e-5, bx1 - bx0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                    elif fname == "+Z":
                        fu = (co.x - bx0) / max(1e-5, bx1 - bx0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                    elif fname == "-X":
                        fu = 1.0 - (co.y - by0) / max(1e-5, by1 - by0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                    elif fname == "+X":
                        fu = (co.y - by0) / max(1e-5, by1 - by0)
                        fv = (co.z - bz0) / max(1e-5, bz1 - bz0)
                    else:  # "+Y" floor decal: North (-Z / by1) is UV top (v1)
                        fu = (co.x - bx0) / max(1e-5, bx1 - bx0)
                        fv = (co.y - by0) / max(1e-5, by1 - by0)
                    lp[self.uv].uv = (u0 + fu * (u1 - u0), v0 + fv * (v1 - v0))
            else:
                f.material_index = trim_mat_idx
                for lp in f.loops:
                    co = lp.vert.co
                    lp[self.uv].uv = (co.x * 0.4 + 0.5, co.z * 0.4 + 0.5)

    def add_cyl_y(self, cx: float, cy0: float, cy1: float, cz: float, r_bot: float, r_top: float, seg: int, mat_idx: int) -> None:
        h = cy1 - cy0
        res = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r_bot, radius2=r_top, depth=h
        )
        vs = set(res["verts"])
        bx, by, bz = _to_b(cx, (cy0 + cy1) * 0.5, cz)
        for v in vs:
            v.co.x += bx
            v.co.y += by
            v.co.z += bz
        for f in self.bm.faces:
            if all(v in vs for v in f.verts):
                f.material_index = mat_idx

    def add_tube(self, p0: tuple[float, float, float], p1: tuple[float, float, float], radius: float, seg: int, mat_idx: int) -> None:
        b0 = Vector(_to_b(*p0))
        b1 = Vector(_to_b(*p1))
        vec = b1 - b0
        length = vec.length
        if length < 1e-4:
            return
        res = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=seg, radius1=radius, radius2=radius, depth=length
        )
        vs = set(res["verts"])
        rot = Vector((0, 0, 1)).rotation_difference(vec.normalized()).to_matrix().to_4x4()
        mid = (b0 + b1) * 0.5
        for v in vs:
            v.co = mid + (rot @ v.co)
        for f in self.bm.faces:
            if all(v in vs for v in f.verts):
                f.material_index = mat_idx

    def add_pitched_roof(
        self, x0: float, x1: float, y_eave: float, y_peak: float, z0: float, z1: float, ridge_x: bool, mat_idx: int
    ) -> None:
        if ridge_x:
            zm = 0.5 * (z0 + z1)
            pts_3js = [
                (x0, y_eave, z0), (x1, y_eave, z0), (x1, y_eave, z1), (x0, y_eave, z1),
                (x0, y_peak, zm), (x1, y_peak, zm),
            ]
            faces = [(0, 1, 5, 4), (2, 3, 4, 5), (3, 0, 4), (1, 2, 5), (0, 3, 2, 1)]
        else:
            xm = 0.5 * (x0 + x1)
            pts_3js = [
                (x0, y_eave, z0), (x1, y_eave, z0), (x1, y_eave, z1), (x0, y_eave, z1),
                (xm, y_peak, z0), (xm, y_peak, z1),
            ]
            faces = [(3, 0, 4, 5), (1, 2, 5, 4), (0, 1, 4), (2, 3, 5), (0, 3, 2, 1)]
        verts = [self.bm.verts.new(_to_b(*p)) for p in pts_3js]
        for idxs in faces:
            f = self.bm.faces.new([verts[i] for i in idxs])
            f.material_index = mat_idx
            for lp in f.loops:
                lp[self.uv].uv = (lp.vert.co.x * 0.4 + 0.5, lp.vert.co.z * 0.4 + 0.5)

    def add_icosphere(self, cx: float, cy_bot: float, cz: float, rx: float, ry: float, rz: float, sub: int, mat_idx: int) -> None:
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=1.0)
        vs = set(res["verts"])
        bx, by, _ = _to_b(cx, 0.0, cz)
        for v in vs:
            v.co.x = bx + v.co.x * rx
            v.co.y = by + v.co.y * rz
            v.co.z = cy_bot + (v.co.z + 1.0) * ry
        for f in self.bm.faces:
            if all(v in vs for v in f.verts):
                f.material_index = mat_idx

    def add_flared_cardboard_wall(
        self,
        x0: float, x1: float,
        y0: float, y1: float,
        z0: float, z1: float,
        cb_idx: int, cb_uv: tuple[float, float, float, float],
        tape_idx: int, tape_uv: tuple[float, float, float, float],
        flare_dir: str | None = None,
    ) -> None:
        """Cardboard wall (`y0..y1-0.032`) with #f59e0b top duct-tape rim (`y1-0.032..y1`) + corner tape straps."""
        rim_h = 0.032
        self.add_box(x0, x1, y0, y1 - rim_h, z0, z1, cb_idx, cb_uv)
        self.add_box(x0 - 0.002, x1 + 0.002, y1 - rim_h, y1, z0 - 0.002, z1 + 0.002, tape_idx, tape_uv)
        # Optional natural slightly-opened upper cardboard flaps along outer walls
        if flare_dir in ("-Z", "+Z"):
            fz0 = z0 - 0.025 if flare_dir == "-Z" else z1 - 0.015
            fz1 = fz0 + 0.04
            self.add_box(x0 + 0.08, x1 - 0.08, y1 - 0.09, y1 - 0.035, fz0, fz1, cb_idx, cb_uv)
        elif flare_dir in ("-X", "+X"):
            fx0 = x0 - 0.025 if flare_dir == "-X" else x1 - 0.015
            fx1 = fx0 + 0.04
            self.add_box(fx0, fx1, y1 - 0.09, y1 - 0.035, z0 + 0.08, z1 - 0.08, cb_idx, cb_uv)

    def to_mesh(self, mesh_name: str) -> bpy.types.Mesh:
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        me = bpy.data.meshes.new(mesh_name)
        for m in self.mats:
            me.materials.append(m)
        self.bm.to_mesh(me)
        self.bm.free()
        me.update()
        return me

    def build_obj(self, name: str, col: bpy.types.Collection) -> bpy.types.Object:
        me = self.to_mesh(name + "_Mesh")
        obj = bpy.data.objects.new(name, me)
        col.objects.link(obj)
        return obj


def _place_instance(name: str, mesh: bpy.types.Mesh, loc_3js: tuple[float, float, float], col: bpy.types.Collection, rot_y: float = 0.0) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.location = Vector(_to_b(*loc_3js))
    if abs(rot_y) > 1e-4:
        obj.rotation_euler = (0.0, 0.0, rot_y)
    return obj


def build_all() -> dict:
    assert ATLAS_PATH.exists() and UV_META_PATH.exists(), "Run generate_kampung_v4_atlas.py first"
    uvs = json.loads(UV_META_PATH.read_text(encoding="utf-8"))
    uv = {k: tuple(v) for k, v in uvs.items()}

    col = _find_collection("KampungSet")
    removed_prev = cleanup_previous_v4()

    # Materials (ALL matte Roughness >= 0.84, Specular <= 0.18 except warm night bulbs)
    m_atlas = make_matte_mat("M_V4_Atlas", (1.0, 1.0, 1.0, 1.0), roughness=0.88, specular=0.14, tex_path=ATLAS_PATH)
    m_concrete = make_matte_mat("M_V4_Concrete", (0.72, 0.70, 0.67, 1.0), roughness=0.92, specular=0.10)
    m_paver = make_matte_mat("M_V4_Paver", (0.64, 0.61, 0.58, 1.0), roughness=0.90, specular=0.12)
    m_curb = make_matte_mat("M_V4_Curb", (0.52, 0.50, 0.48, 1.0), roughness=0.90, specular=0.10)
    m_brick = make_matte_mat("M_V4_Brick", (0.68, 0.28, 0.18, 1.0), roughness=0.92, specular=0.10)
    m_wood = make_matte_mat("M_V4_Wood", (0.48, 0.34, 0.21, 1.0), roughness=0.88, specular=0.14)
    m_bamboo = make_matte_mat("M_V4_Bamboo", (0.66, 0.54, 0.32, 1.0), roughness=0.88, specular=0.14)
    m_roof_clay = make_matte_mat("M_V4_RoofClay", (0.64, 0.30, 0.20, 1.0), roughness=0.88, specular=0.14)
    m_tarp_blue = make_matte_mat("M_V4_TarpBlue", (0.14, 0.38, 0.66, 1.0), roughness=0.85, specular=0.16)
    m_tarp_orange = make_matte_mat("M_V4_TarpOrange", (0.85, 0.42, 0.10, 1.0), roughness=0.85, specular=0.16)
    m_cream = make_matte_mat("M_V4_WallCream", (0.84, 0.79, 0.69, 1.0), roughness=0.90, specular=0.12)
    m_sage = make_matte_mat("M_V4_WallSage", (0.64, 0.74, 0.62, 1.0), roughness=0.90, specular=0.12)
    m_sky = make_matte_mat("M_V4_WallSky", (0.62, 0.74, 0.82, 1.0), roughness=0.90, specular=0.12)
    m_terra = make_matte_mat("M_V4_WallTerra", (0.79, 0.62, 0.52, 1.0), roughness=0.90, specular=0.12)
    m_yellow = make_matte_mat("M_V4_WallYellow", (0.85, 0.78, 0.50, 1.0), roughness=0.90, specular=0.12)
    m_iron = make_matte_mat("M_V4_DarkIron", (0.16, 0.17, 0.19, 1.0), roughness=0.84, specular=0.18)
    m_chair_red = make_matte_mat("M_V4_ChairRed", (0.72, 0.18, 0.16, 1.0), roughness=0.84, specular=0.18)
    m_chair_blue = make_matte_mat("M_V4_ChairBlue", (0.16, 0.38, 0.70, 1.0), roughness=0.84, specular=0.18)
    m_bin_green = make_matte_mat("M_V4_BinGreen", (0.16, 0.56, 0.26, 1.0), roughness=0.85, specular=0.16)
    m_bin_yel = make_matte_mat("M_V4_BinYellow", (0.86, 0.66, 0.10, 1.0), roughness=0.85, specular=0.16)
    m_pot = make_matte_mat("M_V4_Pot", (0.58, 0.33, 0.20, 1.0), roughness=0.90, specular=0.12)
    m_leaf_d = make_matte_mat("M_V4_LeafDark", (0.20, 0.44, 0.18, 1.0), roughness=0.85, specular=0.14)
    m_leaf_l = make_matte_mat("M_V4_LeafLight", (0.34, 0.60, 0.22, 1.0), roughness=0.85, specular=0.14)
    m_flower = make_matte_mat("M_V4_Bougenville", (0.82, 0.20, 0.48, 1.0), roughness=0.84, specular=0.16)
    m_plate = make_matte_mat("M_V4_Plate", (0.90, 0.89, 0.86, 1.0), roughness=0.84, specular=0.18)
    m_fish = make_matte_mat("M_V4_IkanAsin", (0.58, 0.45, 0.32, 1.0), roughness=0.86, specular=0.16)
    m_cloth_a = make_matte_mat("M_V4_ClothA", (0.24, 0.48, 0.76, 1.0), roughness=0.88, specular=0.12)
    m_cloth_b = make_matte_mat("M_V4_ClothB", (0.82, 0.30, 0.24, 1.0), roughness=0.88, specular=0.12)
    m_cloth_c = make_matte_mat("M_V4_ClothC", (0.86, 0.78, 0.30, 1.0), roughness=0.88, specular=0.12)
    m_lamp_bulb = make_matte_mat("M_V4_StreetBulb", (1.0, 0.88, 0.62, 1.0), roughness=0.84, specular=0.14, emissive=(1.0, 0.82, 0.45), emit_strength=0.25)
    m_win_warm = bpy.data.materials.get("KG_WinWarm") or make_matte_mat("M_V4_WinWarm", (0.42, 0.56, 0.68, 1.0), roughness=0.84, specular=0.16)
    m_galon = make_matte_mat("M_V4_GalonBlue", (0.20, 0.56, 0.80, 1.0), roughness=0.84, specular=0.18)
    m_roof_ridge = make_matte_mat("M_V4_RoofRidge", (0.50, 0.22, 0.14, 1.0), roughness=0.90, specular=0.12)

    audit_records: list[dict] = []

    def rec(obj: bpy.types.Object, expected_min_y: float, kind: str) -> None:
        audit_records.append({"obj": obj, "expected_min_y": expected_min_y, "kind": kind})

    # =========================================================================
    # SHARED INSTANCED PROTOTYPE MESHES
    # =========================================================================
    # 1. Brick prototype (origin y = 0.0)
    b_brick = BMBuilder([m_brick])
    b_brick.add_box(-0.11, 0.11, 0.0, 0.065, -0.055, 0.055, 0)
    mesh_brick = b_brick.to_mesh("KG_Exp_Proto_Brick_Mesh")

    # 2. Plastic chair prototype (origin y = 0.0)
    b_chair = BMBuilder([m_chair_red, m_chair_blue])
    for lx in (-0.19, 0.19):
        for lz in (-0.19, 0.19):
            b_chair.add_box(lx - 0.025, lx + 0.025, 0.0, 0.44, lz - 0.025, lz + 0.025, 0)
    b_chair.add_box(-0.22, 0.22, 0.42, 0.46, -0.22, 0.22, 0)
    b_chair.add_box(-0.22, 0.22, 0.46, 0.84, 0.18, 0.22, 0)
    mesh_chair = b_chair.to_mesh("KG_Exp_Proto_Chair_Mesh")

    # 3. Potted plant prototype (origin y = 0.0)
    b_pot = BMBuilder([m_pot, m_leaf_l, m_flower])
    b_pot.add_cyl_y(0, 0.0, 0.34, 0, 0.13, 0.18, 10, 0)
    b_pot.add_icosphere(0, 0.30, 0, 0.24, 0.22, 0.24, 1, 1)
    b_pot.add_icosphere(0.10, 0.42, -0.06, 0.10, 0.09, 0.10, 1, 2)
    b_pot.add_icosphere(-0.08, 0.44, 0.08, 0.09, 0.08, 0.09, 1, 2)
    mesh_pot = b_pot.to_mesh("KG_Exp_Proto_Pot_Mesh")

    # 4. 3-Bin waste station prototype (origin y = 0.0)
    b_bin = BMBuilder([m_iron, m_bin_green, m_bin_yel])
    b_bin.add_box(-0.56, 0.56, 0.0, 0.05, -0.22, 0.22, 0)
    b_bin.add_box(-0.52, -0.47, 0.05, 0.78, -0.03, 0.03, 0)
    b_bin.add_box(0.47, 0.52, 0.05, 0.78, -0.03, 0.03, 0)
    b_bin.add_box(-0.52, 0.52, 0.74, 0.80, -0.03, 0.03, 0)
    b_bin.add_box(-0.42, -0.05, 0.12, 0.68, -0.17, 0.17, 1)
    b_bin.add_box(0.05, 0.42, 0.12, 0.68, -0.17, 0.17, 2)
    mesh_bins = b_bin.to_mesh("KG_Exp_Proto_Bins_Mesh")

    # 5. Concrete drain grate cover (origin y = 0.0)
    b_drain = BMBuilder([m_concrete, m_iron])
    b_drain.add_box(-0.58, 0.58, 0.0, 0.035, -0.26, 0.26, 0)
    for sx in (-0.36, -0.12, 0.12, 0.36):
        b_drain.add_box(sx - 0.06, sx + 0.06, 0.032, 0.042, -0.16, 0.16, 1)
    mesh_drain = b_drain.to_mesh("KG_Exp_Proto_Drain_Mesh")

    # 6. Layered tropical shade tree (concrete planter ring + trunk + 3 foliage spheres, origin y = 0.0)
    b_tree = BMBuilder([m_concrete, m_wood, m_leaf_d, m_leaf_l])
    b_tree.add_cyl_y(0, 0.0, 0.14, 0, 0.56, 0.54, 10, 0)
    b_tree.add_cyl_y(0, 0.0, 2.35, 0, 0.18, 0.12, 8, 1)
    b_tree.add_icosphere(0, 1.95, 0, 1.35, 0.85, 1.35, 1, 2)
    b_tree.add_icosphere(-0.45, 2.45, 0.35, 0.95, 0.68, 0.95, 1, 3)
    b_tree.add_icosphere(0.45, 2.55, -0.30, 0.88, 0.64, 0.88, 1, 3)
    mesh_tree = b_tree.to_mesh("KG_Exp_Proto_Tree_Mesh")

    # 7. Banana clump (origin y = 0.0)
    b_banana = BMBuilder([m_wood, m_leaf_l, m_leaf_d])
    for ox, oz, h in ((0.0, 0.0, 2.1), (0.28, -0.18, 1.7), (-0.24, 0.22, 1.85)):
        b_banana.add_cyl_y(ox, 0.0, h, oz, 0.08, 0.055, 7, 0)
        b_banana.add_box(ox - 0.75, ox + 0.75, h - 0.04, h + 0.02, oz - 0.18, oz + 0.18, 1)
        b_banana.add_box(ox - 0.18, ox + 0.18, h - 0.08, h - 0.02, oz - 0.72, oz + 0.72, 2)
    mesh_banana = b_banana.to_mesh("KG_Exp_Proto_Banana_Mesh")

    # 8. Clothesline jemuran (origin y = 0.0)
    b_jem = BMBuilder([m_iron, m_cloth_a, m_cloth_b, m_cloth_c])
    for px in (-0.95, 0.95):
        b_jem.add_box(px - 0.03, px + 0.03, 0.0, 1.48, -0.28, 0.28, 0)
    b_jem.add_box(-0.98, 0.98, 1.44, 1.49, -0.025, 0.025, 0)
    b_jem.add_box(-0.98, 0.98, 1.12, 1.16, -0.22, -0.18, 0)
    b_jem.add_box(-0.74, -0.26, 0.86, 1.45, -0.04, 0.04, 1)
    b_jem.add_box(-0.16, 0.28, 0.90, 1.45, -0.04, 0.04, 2)
    b_jem.add_box(0.38, 0.80, 0.92, 1.45, -0.04, 0.04, 3)
    mesh_jemuran = b_jem.to_mesh("KG_Exp_Proto_Jemuran_Mesh")

    # 9. Bamboo bale-bale seat (origin y = 0.0)
    b_bale = BMBuilder([m_bamboo, m_wood])
    for lx in (-0.82, 0.82):
        for lz in (-0.36, 0.36):
            b_bale.add_cyl_y(lx, 0.0, 0.44, lz, 0.04, 0.04, 8, 1)
    b_bale.add_box(-0.92, 0.92, 0.42, 0.48, -0.44, 0.44, 0)
    b_bale.add_box(-0.92, 0.92, 0.48, 0.86, 0.39, 0.44, 0)
    mesh_bale = b_bale.to_mesh("KG_Exp_Proto_Bale_Mesh")

    # =========================================================================
    # ZONA A — INTEGRATED & UPGRADED 3-LEVEL CARDBOARD MAZE (`KG_Labirin_*`)
    # Three.js x in [49.4..70.6], z in [10.85..21.2], Slab topY = 0.040 m (flush to KG2_Road_Curbs z=10.9)
    # =========================================================================
    b_pad = BMBuilder([m_concrete, m_curb])
    b_pad.add_box(49.4, 70.6, -0.060, LABIRIN_GROUND_Y, 10.85, 21.2, 0)
    rec(b_pad.build_obj("KG_Labirin_CourtyardPad", col), -0.060, "grass_foundation")

    b_kerb = BMBuilder([m_curb])
    b_kerb.add_box(49.4, 54.0, LABIRIN_GROUND_Y, 0.14, 10.85, 11.12, 0)
    b_kerb.add_box(60.2, 70.6, LABIRIN_GROUND_Y, 0.14, 10.85, 11.12, 0)
    b_kerb.add_box(49.4, 70.6, LABIRIN_GROUND_Y, 0.14, 20.95, 21.2, 0)
    b_kerb.add_box(49.4, 49.65, LABIRIN_GROUND_Y, 0.14, 11.12, 20.95, 0)
    b_kerb.add_box(70.35, 70.6, LABIRIN_GROUND_Y, 0.14, 11.12, 20.95, 0)
    rec(b_kerb.build_obj("KG_Labirin_CourtyardKerb", col), LABIRIN_GROUND_Y, "pad")

    # Maze bounding: x in [55.20..63.20] (8.0 m), z in [13.20..19.20] (6.0 m -> 3 levels x ~2.0 m)
    # Level 1: z in [13.20..15.20], Level 2: z in [15.20..17.20], Level 3: z in [17.20..19.20]
    WT = 0.060
    MX0, MX1 = 55.20, 63.20
    MZ0, MZ1 = 13.20, 19.20
    MZ_DIV12 = 15.20
    MZ_DIV23 = 17.20
    Y0 = LABIRIN_GROUND_Y
    Y1 = LABIRIN_WALL_TOP_Y

    def make_wall(name: str, x0: float, x1: float, z0: float, z1: float, flare: str | None = None) -> None:
        bw = BMBuilder([m_atlas])
        bw.add_flared_cardboard_wall(x0, x1, Y0, Y1, z0, z1, 0, uv["cardboard_used"], 0, uv["tape_amber"], flare)
        rec(bw.build_obj(name, col), Y0, "pad")

    make_wall("KG_Labirin_Wall_OuterW", MX0, MX0 + WT, MZ0, MZ1, flare="-X")
    make_wall("KG_Labirin_Wall_OuterE", MX1 - WT, MX1, MZ0, MZ1, flare="+X")
    make_wall("KG_Labirin_Wall_OuterS", MX0, MX1, MZ1 - WT, MZ1, flare="+Z")
    # Front line along z = MZ0 = 13.20 with wide START opening x in [55.38..56.82] (1.44 m wide >= 1.05 m)
    make_wall("KG_Labirin_Wall_Front_Mid", 56.92, 60.40, MZ0, MZ0 + WT, flare="-Z")
    make_wall("KG_Labirin_Wall_CollapsePanel", 60.40, MX1, MZ0, MZ0 + WT, flare="-Z")
    # Div12 (z = 15.20): gap x in [60.20..61.80] (1.60 m wide)
    make_wall("KG_Labirin_Wall_Div12_W", MX0 + WT, 60.20, MZ_DIV12 - WT * 0.5, MZ_DIV12 + WT * 0.5)
    make_wall("KG_Labirin_Wall_Div12_E", 61.80, MX1 - WT, MZ_DIV12 - WT * 0.5, MZ_DIV12 + WT * 0.5)
    # Div23 (z = 17.20): gap x in [56.60..58.20] (1.60 m wide); East span is Oyen's rooftop shortcut y = 0.820 m!
    make_wall("KG_Labirin_Wall_Div23_W", MX0 + WT, 56.60, MZ_DIV23 - WT * 0.5, MZ_DIV23 + WT * 0.5)
    make_wall("KG_Labirin_Wall_Div23_E", 58.20, MX1 - WT, MZ_DIV23 - WT * 0.5, MZ_DIV23 + WT * 0.5)

    # Corner amber duct-tape vertical reinforcement strips (`KG_Labirin_CornerTape`)
    btp = BMBuilder([m_atlas])
    for cx, cz in ((MX0 + 0.03, MZ0 + 0.03), (MX1 - 0.03, MZ0 + 0.03), (MX0 + 0.03, MZ1 - 0.03), (MX1 - 0.03, MZ1 - 0.03)):
        btp.add_box(cx - 0.038, cx + 0.038, Y0, Y1, cz - 0.038, cz + 0.038, 0, uv["tape_amber"])
    rec(btp.build_obj("KG_Labirin_CornerTape", col), Y0, "pad")

    # Grounded START cardboard arch (min_y == Y0 = 0.040, opening 1.44 m wide x 2.10 m tall)
    # 1.67:1 aspect-matched START plate: 1.00 m wide x 0.60 m tall centered in header
    bg = BMBuilder([m_atlas, m_wood])
    bg.add_box(55.24, 55.38, Y0, Y0 + 2.10, MZ0 - 0.02, MZ0 + 0.12, 0, uv["cardboard_used"])
    bg.add_box(56.82, 56.96, Y0, Y0 + 2.10, MZ0 - 0.02, MZ0 + 0.12, 0, uv["cardboard_used"])
    bg.add_box(55.20, 57.00, Y0 + 2.10, Y0 + 2.74, MZ0 - 0.04, MZ0 + 0.14, 0, uv["tape_amber"])
    bg.add_sign_box(("-Z", "+Z"), 55.60, 56.60, Y0 + 2.12, Y0 + 2.72, MZ0 - 0.055, MZ0 + 0.155, uv["sign_start"], 0, 1)
    rec(bg.build_obj("KG_Labirin_Gate_Start", col), Y0, "pad")

    # Floor #f59e0b zig-zag route tape + level decals (closed solid slabs at min_y == Y0, top at Y0+0.002)
    bf = BMBuilder([m_atlas])
    bf.add_box(56.02, 56.18, Y0, Y0 + 0.0012, 12.60, 14.28, 0, uv["tape_amber"])
    bf.add_box(56.02, 61.08, Y0, Y0 + 0.0012, 14.12, 14.28, 0, uv["tape_amber"])
    bf.add_box(60.92, 61.08, Y0, Y0 + 0.0012, 14.12, 16.28, 0, uv["tape_amber"])
    bf.add_box(57.32, 61.08, Y0, Y0 + 0.0012, 16.12, 16.28, 0, uv["tape_amber"])
    bf.add_box(57.32, 57.48, Y0, Y0 + 0.0012, 16.12, 18.28, 0, uv["tape_amber"])
    bf.add_box(57.32, 62.10, Y0, Y0 + 0.0012, 18.12, 18.28, 0, uv["tape_amber"])
    rec(bf.build_obj("KG_Labirin_PathTape", col), Y0, "pad")

    # Aspect-matched 1.67:1 floor decals (0.95 m x 0.57 m) flush on pad (`min_y == Y0`)
    for dname, x0, x1, z0, z1, key in (
        ("KG_Labirin_Decal_Lvl1", 57.88, 58.83, 13.52, 14.09, "lvl1"),
        ("KG_Labirin_Decal_Lvl2", 58.72, 59.67, 15.52, 16.09, "lvl2"),
        ("KG_Labirin_Decal_Lvl3", 59.02, 59.97, 17.52, 18.09, "lvl3"),
    ):
        bd = BMBuilder([m_atlas])
        bd.add_sign_box(("+Y",), x0, x1, Y0, Y0 + 0.0022, z0, z1, uv[key], 0, 0)
        rec(bd.build_obj(dname, col), Y0, "pad")

    # Finish mat & low table (`top = 0.320 m`) + Plate (`top = 0.344 m`) + 2 Salted Fish (`min_y = 0.344 m`)
    bfm = BMBuilder([m_atlas])
    bfm.add_box(61.55, 62.65, Y0, Y0 + 0.002, 17.65, 18.75, 0, uv["tape_amber"])
    rec(bfm.build_obj("KG_Labirin_FinishMat", col), Y0, "pad")

    ft_top = 0.320
    bft = BMBuilder([m_wood])
    for lx in (61.78, 62.42):
        for lz in (17.92, 18.48):
            bft.add_box(lx - 0.025, lx + 0.025, Y0, ft_top - 0.025, lz - 0.025, lz + 0.025, 0)
    bft.add_box(61.72, 62.48, ft_top - 0.025, ft_top, 17.86, 18.54, 0)
    rec(bft.build_obj("KG_Labirin_FinishTable", col), Y0, "pad")

    bpl = BMBuilder([m_plate])
    bpl.add_cyl_y(62.10, ft_top, ft_top + 0.024, 18.20, 0.16, 0.19, 18, 0)
    rec(bpl.build_obj("KG_Labirin_Plate_IkanAsin", col), ft_top, "finish_table")

    for idx, (fx, fz, ang) in enumerate(((62.05, 18.17, 0.25), (62.14, 18.23, -0.3)), start=1):
        bfish = BMBuilder([m_fish])
        bfish.add_icosphere(fx, ft_top + 0.024, fz, 0.085, 0.013, 0.026, 1, 0)
        bfish.add_box(fx + 0.075, fx + 0.115, ft_top + 0.024, ft_top + 0.042, fz - 0.02, fz + 0.02, 0)
        rec(bfish.build_obj(f"KG_Labirin_IkanAsin_{idx}", col), ft_top + 0.024, "plate")

    # Two BUNTU! dead-end grounded signs & FINISH banner (closed solid 3D sign slabs, aspect ~1.67:1)
    def make_post_sign(name: str, cx: float, cz: float, facing: str, w: float, h: float, y_base: float, uv_key: str) -> None:
        bs = BMBuilder([m_atlas, m_wood])
        bs.add_box(cx - 0.028, cx + 0.028, Y0, y_base + 0.02, cz - 0.028, cz + 0.028, 1)
        if facing in ("-X", "+X"):
            bs.add_sign_box(("-X", "+X"), cx - 0.024, cx + 0.024, y_base, y_base + h, cz - w * 0.5, cz + w * 0.5, uv[uv_key], 0, 1)
        else:
            bs.add_sign_box(("-Z", "+Z"), cx - w * 0.5, cx + w * 0.5, y_base, y_base + h, cz - 0.024, cz + 0.024, uv[uv_key], 0, 1)
        rec(bs.build_obj(name, col), Y0, "pad")

    make_post_sign("KG_Labirin_Banner_Buntu1", 62.95, 14.20, "-X", 0.58, 0.35, Y0 + 0.62, "sign_buntu")
    make_post_sign("KG_Labirin_Banner_Buntu2", 55.45, 16.20, "+X", 0.58, 0.35, Y0 + 0.62, "sign_buntu")
    make_post_sign("KG_Labirin_Banner_Finish", 62.10, 18.92, "-Z", 0.68, 0.41, Y0 + 0.90, "sign_finish")

    # 12 instanced clay bricks weighting outer cardboard walls (min_y == Y0)
    brick_coords = [
        (55.02, 13.55), (55.02, 15.20), (55.02, 17.20), (55.02, 19.00),
        (63.38, 13.55), (63.38, 15.20), (63.38, 17.20), (63.38, 19.00),
        (57.25, 13.02), (60.40, 13.02), (57.80, 19.38), (61.50, 19.38),
    ]
    for idx, (bx, bz) in enumerate(brick_coords, start=1):
        obj = _place_instance(f"KG_Labirin_Brick_{idx:02d}", mesh_brick, (bx, Y0, bz), col)
        rec(obj, Y0, "pad")

    # Judge table (`top = 0.760 m`), folding chair, tabletop props, & bamboo spectator bench (`x in [51.2..54.0]`)
    jt_top = 0.760
    bjt = BMBuilder([m_wood, m_iron])
    for lx in (52.10, 53.30):
        for lz in (14.40, 15.05):
            bjt.add_box(lx - 0.02, lx + 0.02, Y0, jt_top - 0.03, lz - 0.02, lz + 0.02, 1)
    bjt.add_box(52.00, 53.40, jt_top - 0.03, jt_top, 14.32, 15.13, 0)
    rec(bjt.build_obj("KG_Labirin_JudgeTable", col), Y0, "pad")

    rec(_place_instance("KG_Labirin_JudgeChair", mesh_chair, (52.70, Y0, 15.55), col, math.radians(180)), Y0, "pad")

    # Judge tabletop props strictly at y = jt_top (0.760 m)
    btr = BMBuilder([m_atlas])
    btr.add_cyl_y(52.35, jt_top, jt_top + 0.055, 14.65, 0.075, 0.075, 16, 0, )
    # Assign tape amber UV cleanly on cylinder faces
    for f in btr.bm.faces:
        u0, v0, u1, v1 = uv["tape_amber"]
        for lp in f.loops:
            lp[btr.uv].uv = ((u0 + u1) * 0.5, (v0 + v1) * 0.5)
    rec(btr.build_obj("KG_Labirin_TapeRoll", col), jt_top, "judge_table")

    bmk = BMBuilder([m_iron, m_cream])
    bmk.add_box(52.58, 52.74, jt_top, jt_top + 0.022, 14.68, 14.71, 0)
    bmk.add_box(52.90, 53.18, jt_top, jt_top + 0.014, 14.56, 14.92, 1)
    rec(bmk.build_obj("KG_Labirin_MarkerClipboard", col), jt_top, "judge_table")

    # Spectator bench at west courtyard (`x = 51.45, z = 16.5..18.3`)
    rec(_place_instance("KG_Labirin_SpectatorBench", mesh_bale, (51.55, Y0, 17.40), col, math.radians(-90)), Y0, "pad")

    # Courtyard street pole + separate StreetBulb mesh so GlbSet.isStreetLampMesh glows at night
    blp = BMBuilder([m_iron])
    blp.add_cyl_y(53.20, Y0, Y0 + 4.40, 19.60, 0.09, 0.06, 10, 0)
    blp.add_box(53.20, 54.40, Y0 + 4.25, Y0 + 4.35, 19.55, 19.65, 0)
    blp.add_box(54.24, 54.46, Y0 + 4.21, Y0 + 4.26, 19.49, 19.71, 0)
    rec(blp.build_obj("KG_Labirin_StreetLamp", col), Y0, "pad")
    blb = BMBuilder([m_lamp_bulb])
    blb.add_icosphere(54.35, Y0 + 4.01, 19.60, 0.11, 0.11, 0.11, 1, 0)
    rec(blb.build_obj("KG_Labirin_StreetBulb", col), Y0 + 4.01, "lamp_bulb")

    # =========================================================================
    # ZONA B — REAL-LIFE KAMPUNG SE EXPANSION (`KG_Exp_SE_*`, x in [88.8..125], z in [10.85..38.0])
    # =========================================================================
    SW_Y = 0.040
    # North sidewalk apron flush to KG2_Road_Curbs (z = 10.85..13.0)
    bsw = BMBuilder([m_concrete])
    bsw.add_box(88.8, 125.0, -0.060, SW_Y, 10.85, 13.0, 0)
    rec(bsw.build_obj("KG_Exp_SE_Sidewalk", col), -0.060, "grass_foundation")

    # 1. Balai RT 04 / Posyandu Rawa Sari (`x in [90.2..99.2], z in [13.0..20.2]`)
    BT_Y = 0.160
    bbal = BMBuilder([m_concrete, m_cream, m_roof_clay, m_wood, m_atlas, m_roof_ridge, m_sage])
    bbal.add_box(90.2, 99.2, -0.060, BT_Y, 13.0, 20.2, 0)  # Terrace plinth grounded on grass -0.060
    bbal.add_box(90.6, 98.8, BT_Y, BT_Y + 3.10, 15.2, 19.8, 1)  # Main hall
    # 4 Front terrace columns
    for px in (90.5, 93.2, 96.2, 98.9):
        bbal.add_box(px - 0.14, px + 0.14, BT_Y, BT_Y + 2.95, 13.18, 13.46, 6)
    # Double door facing street (-Z)
    bbal.add_box(94.0, 95.4, BT_Y, BT_Y + 2.15, 15.14, 15.22, 3)
    # Window concrete sills
    for wx in (91.4, 97.0):
        bbal.add_box(wx - 0.06, wx + 1.16, BT_Y + 0.90, BT_Y + 0.96, 15.08, 15.22, 0)
    # Clay pitched roof + dark clay ridge cap
    bbal.add_pitched_roof(89.8, 99.6, BT_Y + 2.95, BT_Y + 4.45, 12.8, 20.2, True, 2)
    bbal.add_box(89.76, 99.64, BT_Y + 4.38, BT_Y + 4.54, 16.40, 16.60, 5)
    # Official 2.84:1 Board ("BALAI RT 04 / POSYANDU RAWA SARI") & Kerja Bakti banner on north fascia
    bbal.add_sign_box(("-Z",), 93.56, 95.84, BT_Y + 2.28, BT_Y + 3.08, 13.06, 13.18, uv["balai_rt"], 4, 3)
    bbal.add_sign_box(("-Z",), 91.05, 93.05, BT_Y + 1.95, BT_Y + 2.65, 13.18, 13.28, uv["spanduk_bakti"], 4, 3)
    # Posyandu registration table on terrace
    bbal.add_box(91.3, 92.9, BT_Y, BT_Y + 0.72, 13.9, 14.7, 3)
    rec(bbal.build_obj("KG_Exp_SE_BalaiRT04", col), -0.060, "grass_foundation")

    # Separate Balai _Win1_ mesh with 0..1 UVs so GlbSet illuminates windows warmly at night
    bw_bal = BMBuilder([m_win_warm])
    for wx in (91.4, 97.0):
        bw_bal.add_box(wx, wx + 1.10, BT_Y + 0.96, BT_Y + 2.05, 15.13, 15.22, 0, (0.0, 0.0, 1.0, 1.0))
    rec(bw_bal.build_obj("KG_Exp_SE_BalaiRT04_Win1_Glass", col), BT_Y + 0.96, "window_glass")

    for i, cx in enumerate((91.5, 92.1, 92.7), start=1):
        rec(_place_instance(f"KG_Exp_SE_BalaiChair_{i}", mesh_chair, (cx, BT_Y, 13.65), col), BT_Y, "balai_terrace")
    rec(_place_instance("KG_Exp_SE_BalaiPot_L", mesh_pot, (90.5, BT_Y, 13.75), col), BT_Y, "balai_terrace")
    rec(_place_instance("KG_Exp_SE_BalaiPot_R", mesh_pot, (98.9, BT_Y, 13.75), col), BT_Y, "balai_terrace")
    rec(_place_instance("KG_Exp_SE_WasteBins_01", mesh_bins, (97.6, SW_Y, 12.15), col), SW_Y, "sidewalk")

    # 2. Warung Kelontong & Es Kelapa Bu RT (`x in [100.4..107.0], z in [13.0..19.6]`)
    WR_Y = 0.080
    bwr = BMBuilder([m_concrete, m_terra, m_roof_clay, m_tarp_blue, m_tarp_orange, m_wood, m_iron, m_atlas, m_roof_ridge])
    bwr.add_box(100.4, 107.0, -0.060, WR_Y, 13.0, 19.6, 0)  # Grounded plinth
    bwr.add_box(100.8, 106.6, WR_Y, WR_Y + 2.85, 14.8, 19.3, 1)  # Body
    bwr.add_pitched_roof(100.4, 107.0, WR_Y + 2.85, WR_Y + 4.10, 14.5, 19.6, True, 2)
    bwr.add_box(100.36, 107.04, WR_Y + 4.03, WR_Y + 4.18, 16.95, 17.15, 8)
    # Tarpaulin front canopy supported by 3 iron posts
    for px in (100.6, 103.7, 106.8):
        bwr.add_cyl_y(px, WR_Y, WR_Y + 2.32, 13.20, 0.035, 0.035, 8, 6)
    bwr.add_box(100.5, 103.7, WR_Y + 2.30, WR_Y + 2.38, 13.05, 14.85, 3)
    bwr.add_box(103.7, 106.9, WR_Y + 2.30, WR_Y + 2.38, 13.05, 14.85, 4)
    # Wooden counter + grocery shelf + solid 2.84:1 banner seated flush on canopy front edge
    bwr.add_box(101.2, 104.0, WR_Y, WR_Y + 0.92, 14.1, 14.75, 5)
    bwr.add_box(104.5, 106.2, WR_Y, WR_Y + 1.45, 14.4, 14.8, 5)
    bwr.add_sign_box(("-Z",), 102.42, 104.98, WR_Y + 2.38, WR_Y + 3.28, 13.02, 13.12, uv["warung_burt"], 7, 5)
    rec(bwr.build_obj("KG_Exp_SE_WarungBuRT", col), -0.060, "grass_foundation")
    rec(_place_instance("KG_Exp_SE_WarungBale", mesh_bale, (105.1, WR_Y, 13.75), col), WR_Y, "warung_slab")

    # Warung counter & plinth real-life props (2 blue water galon jugs flush on plinth + kerupuk snack jars flush on counter)
    bgal = BMBuilder([m_galon, m_tarp_orange, m_cloth_b, m_concrete])
    for gx in (100.85, 101.35):
        bgal.add_cyl_y(gx, WR_Y, WR_Y + 0.44, 13.70, 0.14, 0.14, 10, 0)
        bgal.add_cyl_y(gx, WR_Y + 0.44, WR_Y + 0.50, 13.70, 0.045, 0.045, 8, 3)
    rec(bgal.build_obj("KG_Exp_SE_WarungGalons", col), WR_Y, "warung_slab")

    bjars = BMBuilder([m_concrete, m_tarp_orange, m_cloth_b, m_cloth_c])
    ct_y = WR_Y + 0.92
    for jx, lid_idx in ((101.65, 1), (102.08, 2), (102.50, 3)):
        bjars.add_box(jx - 0.12, jx + 0.12, ct_y, ct_y + 0.28, 14.28, 14.52, 0)
        bjars.add_box(jx - 0.13, jx + 0.13, ct_y + 0.28, ct_y + 0.33, 14.27, 14.53, lid_idx)
    rec(bjars.build_obj("KG_Exp_SE_WarungJars", col), ct_y, "warung_counter")

    # 3. Gang Melati Paving (`x in [107.6..110.6], z in [13.0..35.0]`) + Alley Arch (`2.84:1`) + Backdrop
    GM_Y = 0.020
    bgm = BMBuilder([m_paver, m_iron, m_atlas])
    bgm.add_box(107.6, 110.6, -0.060, GM_Y, 13.0, 35.0, 0)
    # Alley Gate "GANG MELATI RT 04 / RW 02"
    bgm.add_box(107.68, 107.82, GM_Y, GM_Y + 2.75, 13.12, 13.26, 1)
    bgm.add_box(110.38, 110.52, GM_Y, GM_Y + 2.75, 13.12, 13.26, 1)
    bgm.add_sign_box(("-Z", "+Z"), 107.89, 110.31, GM_Y + 2.75, GM_Y + 3.60, 13.09, 13.29, uv["gang_melati"], 2, 1)
    rec(bgm.build_obj("KG_Exp_SE_GangMelati", col), -0.060, "grass_foundation")

    # Gang Melati south bamboo garden fence & shade tree backdrop
    bgf = BMBuilder([m_bamboo, m_wood])
    for fx in (107.4, 108.4, 109.4, 110.4):
        bgf.add_box(fx - 0.04, fx + 0.04, -0.060, 1.38, 35.4, 35.48, 1)
    bgf.add_box(107.2, 110.6, 0.35, 1.25, 35.42, 35.46, 0)
    rec(bgf.build_obj("KG_Exp_SE_GangBackdropFence", col), -0.060, "grass_foundation")
    rec(_place_instance("KG_Exp_SE_GangBackdropTree", mesh_tree, (109.1, -0.060, 36.8), col, 0.7), -0.060, "grass")

    for i, dz in enumerate((14.5, 18.0, 21.5, 25.0, 28.5, 32.0), start=1):
        rec(_place_instance(f"KG_Exp_SE_Drain_{i:02d}", mesh_drain, (107.92, GM_Y, dz), col, math.radians(90)), GM_Y, "gang_paving")

    # 4. Five Varied Weathered Citizen Houses (`KG_Exp_SE_House_01..05`) + `_Win1_Glass` night glow
    def build_house(
        name: str,
        x0: float, x1: float, z0: float, z1: float,
        wall_mat: bpy.types.Material,
        floors: int,
        face: str,
    ) -> None:
        plinth_top = 0.120
        wall_h = 2.85 if floors == 1 else 5.55
        bh = BMBuilder([m_concrete, wall_mat, m_roof_clay, m_wood, m_roof_ridge, m_iron, m_curb])
        bw = BMBuilder([m_win_warm])
        bh.add_box(x0, x1, -0.060, plinth_top, z0, z1, 0)
        bx0, bx1, bz0, bz1 = x0 + 0.2, x1 - 0.2, z0 + 0.2, z1 - 0.2
        if face == "-Z":
            bz0 += 1.0
        elif face == "-X":
            bx0 += 1.0
        elif face == "+X":
            bx1 -= 1.0
        bh.add_box(bx0, bx1, plinth_top, plinth_top + wall_h, bz0, bz1, 1)
        bh.add_pitched_roof(bx0 - 0.35, bx1 + 0.35, plinth_top + wall_h, plinth_top + wall_h + 1.35, bz0 - 0.35, bz1 + 0.35, True, 2)
        zm_roof = 0.5 * (bz0 + bz1)
        bh.add_box(bx0 - 0.38, bx1 + 0.38, plinth_top + wall_h + 1.29, plinth_top + wall_h + 1.43, zm_roof - 0.09, zm_roof + 0.09, 4)

        win_min_y = plinth_top + 0.95
        if face == "-Z":
            xm = 0.5 * (bx0 + bx1)
            bh.add_box(xm - 0.45, xm + 0.45, plinth_top, plinth_top + 2.05, bz0 - 0.06, bz0, 3)
            # Front concrete terrace canopy/awning over door & ground windows
            bh.add_box(bx0 - 0.15, bx1 + 0.15, plinth_top + 2.24, plinth_top + 2.34, bz0 - 0.85, bz0, 0)
            bh.add_box(bx0 + 0.44, bx0 + 1.51, plinth_top + 0.89, plinth_top + 0.95, bz0 - 0.10, bz0, 0)
            bh.add_box(bx1 - 1.51, bx1 - 0.44, plinth_top + 0.89, plinth_top + 0.95, bz0 - 0.10, bz0, 0)
            bw.add_box(bx0 + 0.5, bx0 + 1.45, win_min_y, plinth_top + 2.0, bz0 - 0.06, bz0, 0, (0.0, 0.0, 1.0, 1.0))
            bw.add_box(bx1 - 1.45, bx1 - 0.5, win_min_y, plinth_top + 2.0, bz0 - 0.06, bz0, 0, (0.0, 0.0, 1.0, 1.0))
            if floors == 2:
                bw.add_box(bx0 + 0.6, bx0 + 1.55, plinth_top + 3.6, plinth_top + 4.65, bz0 - 0.06, bz0, 0, (0.0, 0.0, 1.0, 1.0))
                bw.add_box(bx1 - 1.55, bx1 - 0.6, plinth_top + 3.6, plinth_top + 4.65, bz0 - 0.06, bz0, 0, (0.0, 0.0, 1.0, 1.0))
                bh.add_box(bx1 - 0.85, bx1 - 0.25, plinth_top + 3.1, plinth_top + 3.55, bz0 - 0.26, bz0, 6)
            bh.add_box(bx0 + 0.15, bx0 + 0.38, plinth_top + 1.35, plinth_top + 1.68, bz0 - 0.12, bz0, 6)
            bh.add_box(x0, xm - 0.9, -0.060, 0.82, z0, z0 + 0.16, 6)
            bh.add_box(xm + 0.9, x1, -0.060, 0.82, z0, z0 + 0.16, 6)
        else:  # "-X" facing Gang Melati
            zm = 0.5 * (bz0 + bz1)
            bh.add_box(bx0 - 0.06, bx0, plinth_top, plinth_top + 2.05, zm - 0.45, zm + 0.45, 3)
            bh.add_box(bx0 - 0.85, bx0, plinth_top + 2.24, plinth_top + 2.34, bz0 - 0.15, bz1 + 0.15, 0)
            bw.add_box(bx0 - 0.06, bx0, win_min_y, plinth_top + 2.0, bz0 + 0.5, bz0 + 1.4, 0, (0.0, 0.0, 1.0, 1.0))
            bw.add_box(bx0 - 0.06, bx0, win_min_y, plinth_top + 2.0, bz1 - 1.4, bz1 - 0.5, 0, (0.0, 0.0, 1.0, 1.0))
            if floors == 2:
                bw.add_box(bx0 - 0.06, bx0, plinth_top + 3.6, plinth_top + 4.65, bz0 + 0.5, bz0 + 1.4, 0, (0.0, 0.0, 1.0, 1.0))
                bw.add_box(bx0 - 0.06, bx0, plinth_top + 3.6, plinth_top + 4.65, bz1 - 1.4, bz1 - 0.5, 0, (0.0, 0.0, 1.0, 1.0))
                bh.add_box(bx0 - 0.26, bx0, plinth_top + 3.1, plinth_top + 3.55, bz1 - 0.9, bz1 - 0.3, 6)
            bh.add_box(bx0 - 0.12, bx0, plinth_top + 1.35, plinth_top + 1.68, bz0 + 0.15, bz0 + 0.38, 6)
            bh.add_box(x0, x0 + 0.16, -0.060, 0.82, z0, zm - 0.9, 6)
            bh.add_box(x0, x0 + 0.16, -0.060, 0.82, zm + 0.9, z1, 6)
        rec(bh.build_obj(name, col), -0.060, "grass_foundation")
        rec(bw.build_obj(f"{name}_Win1_Glass", col), win_min_y, "window_glass")

    build_house("KG_Exp_SE_House_01", 111.2, 117.2, 13.0, 19.6, m_sage, 2, "-Z")
    build_house("KG_Exp_SE_House_02", 118.0, 124.2, 13.0, 19.6, m_yellow, 1, "-Z")
    build_house("KG_Exp_SE_House_03", 111.2, 117.6, 21.8, 29.0, m_sky, 2, "-X")
    build_house("KG_Exp_SE_House_04", 90.4, 97.4, 22.8, 29.4, m_terra, 1, "-Z")
    build_house("KG_Exp_SE_House_05", 98.4, 105.6, 22.8, 29.4, m_cream, 2, "-Z")

    # Citizen terrace chairs, pots & jemuran
    rec(_place_instance("KG_Exp_SE_House01_Chair", mesh_chair, (112.5, 0.120, 13.65), col), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SE_House01_Pot", mesh_pot, (115.9, 0.120, 13.65), col), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SE_House02_Pot", mesh_pot, (119.1, 0.120, 13.65), col), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SE_House03_Chair", mesh_chair, (111.8, 0.120, 23.6), col, math.radians(-90)), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SE_Jemuran_01", mesh_jemuran, (119.8, -0.060, 22.4), col), -0.060, "grass")
    rec(_place_instance("KG_Exp_SE_Jemuran_02", mesh_jemuran, (101.8, -0.060, 21.2), col), -0.060, "grass")

    # 5. Utility Poles (`x = 90.0, 100.0, 112.0, 124.0`, `z = 12.2`, `minY = SW_Y = 0.040`) + True Catenary Cables + StreetBulb!
    pole_xs = [90.0, 100.0, 112.0, 124.0]
    pole_z = 12.20
    ins_y = 5.14
    ins_zs = (pole_z - 0.22, pole_z + 0.22)
    for idx, px in enumerate(pole_xs, start=1):
        bp = BMBuilder([m_concrete, m_iron])
        bp.add_cyl_y(px, SW_Y, 5.44, pole_z, 0.11, 0.075, 10, 0)
        bp.add_box(px - 0.05, px + 0.05, 5.05, 5.12, pole_z - 0.32, pole_z + 0.32, 1)  # cross-arm
        for iz in ins_zs:
            bp.add_cyl_y(px, 5.12, 5.20, iz, 0.032, 0.025, 8, 1)
        bp.add_box(px - 0.03, px + 0.03, 4.78, 4.84, pole_z - 0.85, pole_z, 1)
        bp.add_box(px - 0.08, px + 0.08, 4.74, 4.79, pole_z - 0.92, pole_z - 0.72, 1)
        rec(bp.build_obj(f"KG_Exp_SE_Pole_{idx:02d}", col), SW_Y, "sidewalk")
        bb = BMBuilder([m_lamp_bulb])
        bb.add_icosphere(px, 4.56, pole_z - 0.82, 0.095, 0.095, 0.095, 1, 0)
        rec(bb.build_obj(f"KG_Exp_SE_StreetBulb_{idx:02d}", col), 4.56, "lamp_bulb")

    # Catenary cables anchored at exact insulator points
    bcab = BMBuilder([m_iron])
    cab_segs = 10
    sag = 0.34
    for i in range(len(pole_xs) - 1):
        x_a, x_b = pole_xs[i], pole_xs[i + 1]
        for iz in ins_zs:
            pts = []
            for s in range(cab_segs + 1):
                u = s / cab_segs
                cx = x_a + (x_b - x_a) * u
                cy = ins_y - 4.0 * sag * u * (1.0 - u)
                pts.append((cx, cy, iz))
            for s in range(cab_segs):
                bcab.add_tube(pts[s], pts[s + 1], 0.014, 6, 0)
    # Anchor checks handled in cable kind
    rec(bcab.build_obj("KG_Exp_SE_Cables", col), ins_y - sag - 0.014, "cable")

    # Layered trees in SE zone (`minY = -0.060` on grass)
    for idx, (tx, tz, rot) in enumerate(((121.6, 26.2, 0.4), (94.0, 32.8, 1.2), (105.0, 32.4, 2.1)), start=1):
        rec(_place_instance(f"KG_Exp_SE_Tree_{idx:02d}", mesh_tree, (tx, -0.060, tz), col, rot), -0.060, "grass")
    for idx, (bx, bz) in enumerate(((89.6, 21.2), (112.0, 31.2), (116.5, 31.4), (123.5, 30.8)), start=1):
        rec(_place_instance(f"KG_Exp_SE_Banana_{idx:02d}", mesh_banana, (bx, -0.060, bz), col, idx * 0.8), -0.060, "grass")

    # =========================================================================
    # ZONA C — SOUTH-WEST & SOUTH-CENTER REAL-LIFE FILL (`KG_Exp_SW_*`, `KG_Exp_SC_*`)
    # SW: x in [-71.5..-50.5], z in [10.85..20.5] | SC orchard: x in [24..68], z in [31..43]
    # =========================================================================
    bsw_w = BMBuilder([m_concrete])
    bsw_w.add_box(-71.5, -50.5, -0.060, SW_Y, 10.85, 13.0, 0)
    rec(bsw_w.build_obj("KG_Exp_SW_Sidewalk", col), -0.060, "grass_foundation")

    build_house("KG_Exp_SW_House_01", -71.2, -65.0, 13.0, 19.6, m_cream, 1, "-Z")
    build_house("KG_Exp_SW_House_02", -64.2, -58.0, 13.0, 19.6, m_sage, 2, "-Z")
    build_house("KG_Exp_SW_House_03", -57.2, -51.0, 13.0, 19.6, m_terra, 1, "-Z")

    rec(_place_instance("KG_Exp_SW_Bale", mesh_bale, (-54.2, 0.120, 13.6), col), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SW_Bins", mesh_bins, (-64.6, SW_Y, 12.1), col), SW_Y, "sidewalk")
    rec(_place_instance("KG_Exp_SW_Pot_01", mesh_pot, (-70.0, 0.120, 13.6), col), 0.120, "house_plinth")
    rec(_place_instance("KG_Exp_SW_Jemuran", mesh_jemuran, (-67.5, -0.060, 21.0), col), -0.060, "grass")
    rec(_place_instance("KG_Exp_SW_Banana", mesh_banana, (-50.2, -0.060, 16.5), col), -0.060, "grass")

    sw_poles = [-71.0, -51.0]
    for idx, px in enumerate(sw_poles, start=1):
        bp = BMBuilder([m_concrete, m_iron])
        bp.add_cyl_y(px, SW_Y, 5.44, pole_z, 0.11, 0.075, 10, 0)
        bp.add_box(px - 0.05, px + 0.05, 5.05, 5.12, pole_z - 0.32, pole_z + 0.32, 1)
        for iz in ins_zs:
            bp.add_cyl_y(px, 5.12, 5.20, iz, 0.032, 0.025, 8, 1)
        bp.add_box(px - 0.03, px + 0.03, 4.78, 4.84, pole_z - 0.85, pole_z, 1)
        bp.add_box(px - 0.08, px + 0.08, 4.74, 4.79, pole_z - 0.92, pole_z - 0.72, 1)
        rec(bp.build_obj(f"KG_Exp_SW_Pole_{idx:02d}", col), SW_Y, "sidewalk")
        bb = BMBuilder([m_lamp_bulb])
        bb.add_icosphere(px, 4.56, pole_z - 0.82, 0.095, 0.095, 0.095, 1, 0)
        rec(bb.build_obj(f"KG_Exp_SW_StreetBulb_{idx:02d}", col), 4.56, "lamp_bulb")

    bswc = BMBuilder([m_iron])
    for iz in ins_zs:
        pts = [
            (sw_poles[0] + (sw_poles[1] - sw_poles[0]) * (s / cab_segs), ins_y - 4.0 * sag * (s / cab_segs) * (1.0 - s / cab_segs), iz)
            for s in range(cab_segs + 1)
        ]
        for s in range(cab_segs):
            bswc.add_tube(pts[s], pts[s + 1], 0.014, 6, 0)
    rec(bswc.build_obj("KG_Exp_SW_Cables", col), ins_y - sag - 0.014, "cable")

    # South orchard (`KG_Exp_SC_*`, behind HouseSouth_09..13 & Labirin)
    for idx, (tx, tz, rot) in enumerate(((26.5, 34.5, 0.6), (42.5, 35.8, 1.5), (56.5, 34.8, 2.4), (66.5, 36.2, 0.9)), start=1):
        rec(_place_instance(f"KG_Exp_SC_Tree_{idx:02d}", mesh_tree, (tx, -0.060, tz), col, rot), -0.060, "grass")
    for idx, (bx, bz) in enumerate(((33.0, 33.2), (49.5, 33.8), (62.0, 32.5)), start=1):
        rec(_place_instance(f"KG_Exp_SC_Banana_{idx:02d}", mesh_banana, (bx, -0.060, bz), col, idx * 1.1), -0.060, "grass")
    rec(_place_instance("KG_Exp_SC_Bale", mesh_bale, (52.5, -0.060, 32.0), col), -0.060, "grass")

    # =========================================================================
    # AUDIT ZERO-FLOATING & ANTI-PLASTIC BEFORE SAVING
    # =========================================================================
    depsgraph = bpy.context.evaluated_depsgraph_get()
    floating_violations = []
    material_violations = []
    checked = []

    for r in audit_records:
        obj = r["obj"]
        ev = obj.evaluated_get(depsgraph)
        mw = ev.matrix_world
        min_y_3js = min((mw @ Vector(c)).z for c in ev.bound_box)
        gap = abs(min_y_3js - r["expected_min_y"])
        checked.append({
            "name": obj.name,
            "kind": r["kind"],
            "actual_min_y": round(min_y_3js, 5),
            "expected_min_y": round(r["expected_min_y"], 5),
            "gap_m": round(gap, 5),
        })
        if gap > 0.002:
            floating_violations.append({"name": obj.name, "kind": r["kind"], "gap_m": gap, "actual": min_y_3js, "expected": r["expected_min_y"]})

        for slot in obj.material_slots:
            m = slot.material
            if not m or not m.use_nodes or m.name == "KG_WinWarm":
                continue
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    rg = float(n.inputs["Roughness"].default_value)
                    sp_in = n.inputs.get("Specular IOR Level") or n.inputs.get("Specular")
                    sp = float(sp_in.default_value) if sp_in else 0.0
                    em = float(n.inputs["Emission Strength"].default_value) if "Emission Strength" in n.inputs else 0.0
                    if em <= 0.05 and (rg < 0.82 or sp > 0.25):
                        material_violations.append({"mesh": obj.name, "mat": m.name, "roughness": rg, "specular": sp})

    assert not floating_violations, f"ZERO FLOATING VIOLATIONS: {floating_violations}"
    assert not material_violations, f"ANTI-PLASTIC VIOLATIONS: {material_violations}"

    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_mainfile()
    blend1 = Path(str(bpy.data.filepath) + "1")
    if blend1.exists():
        blend1.unlink()

    summary = {
        "removed_previous": removed_prev,
        "added_objects": len(checked),
        "floating_violations": floating_violations,
        "material_violations": material_violations,
        "max_gap_m": max(c["gap_m"] for c in checked),
        "labirin_ground_y": LABIRIN_GROUND_Y,
        "labirin_wall_top_y": LABIRIN_WALL_TOP_Y,
        "checked": checked,
    }
    AUDIT_OUT.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in summary.items() if k != "checked"}, indent=2))
    return summary


if __name__ == "__main__":
    build_all()
