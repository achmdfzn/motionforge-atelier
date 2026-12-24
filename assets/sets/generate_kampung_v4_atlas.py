"""Generate compact 1024x1024 texture atlas (`assets/sets/textures/kampung_v4_atlas.jpg`)
with matched wide banner aspect ratios (zero text stretch) for Round 2 polish.

Run via:
  node pipeline/py.mjs assets/sets/generate_kampung_v4_atlas.py
"""
from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent.parent
TEX_DIR = ROOT / "assets" / "sets" / "textures"
ATLAS_OUT = TEX_DIR / "kampung_v4_atlas.jpg"
UV_META_OUT = TEX_DIR / "kampung_v4_atlas_uv.json"

SIZE = 1024


def _font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    cands = (
        [r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"]
        if bold
        else [r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\segoeui.ttf"]
    )
    for p in cands:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _box_px(x0: int, y0: int, x1: int, y1: int, pad: int = 4) -> list[float]:
    u0 = (x0 + pad) / SIZE
    u1 = (x1 - pad) / SIZE
    v0 = 1.0 - (y1 - pad) / SIZE
    v1 = 1.0 - (y0 + pad) / SIZE
    return [round(u0, 6), round(v0, 6), round(u1, 6), round(v1, 6)]


def _draw_sign_tile(
    draw: ImageDraw.ImageDraw,
    rect: tuple[int, int, int, int],
    bg: tuple[int, int, int],
    border: tuple[int, int, int],
    fg: tuple[int, int, int],
    line1: str,
    sz1: int,
    line2: str | None = None,
    sz2: int = 24,
) -> None:
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    draw.rectangle([x0, y0, x1, y1], fill=bg)
    draw.rectangle([x0 + 8, y0 + 8, x1 - 8, y1 - 8], outline=border, width=8)
    f1 = _font(sz1, bold=True)
    if line2 is None:
        bb = draw.textbbox((0, 0), line1, font=f1)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        draw.text((x0 + (w - tw) / 2 - bb[0], y0 + (h - th) / 2 - bb[1]), line1, fill=fg, font=f1)
    else:
        f2 = _font(sz2, bold=True)
        bb1 = draw.textbbox((0, 0), line1, font=f1)
        bb2 = draw.textbbox((0, 0), line2, font=f2)
        tw1, th1 = bb1[2] - bb1[0], bb1[3] - bb1[1]
        tw2, th2 = bb2[2] - bb2[0], bb2[3] - bb2[1]
        draw.text((x0 + (w - tw1) / 2 - bb1[0], y0 + h * 0.35 - th1 / 2 - bb1[1]), line1, fill=fg, font=f1)
        draw.text((x0 + (w - tw2) / 2 - bb2[0], y0 + h * 0.70 - th2 / 2 - bb2[1]), line2, fill=fg, font=f2)


def generate_atlas() -> dict[str, list[float]]:
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    im = Image.new("RGB", (SIZE, SIZE), (184, 137, 84))
    dr = ImageDraw.Draw(im)

    # Row 1 (y: 0..256): Used kraft cardboard + #f59e0b duct tape
    dr.rectangle([0, 0, 768, 256], fill=(184, 137, 84))
    for y in range(0, 256, 6):
        tone = 175 + ((y // 6) % 2) * 14
        dr.line([(0, y), (768, y)], fill=(tone, int(tone * 0.742), int(tone * 0.452)), width=2)
    for x in (0, 256, 512):
        dr.line([(x, 0), (x, 256)], fill=(142, 102, 58), width=4)
    st_col = (84, 58, 32)
    f_big = _font(28, bold=True)
    f_sm = _font(19, bold=True)
    dr.rectangle([38, 36, 392, 148], outline=st_col, width=3)
    dr.text((54, 52), "MIE INSTAN", fill=st_col, font=f_big)
    dr.text((54, 94), "ISI 40 BKS · JANGAN DIBANTING", fill=st_col, font=f_sm)
    dr.rectangle([420, 42, 728, 162], outline=st_col, width=3)
    dr.text((440, 60), "AIR MINERAL 600ML", fill=st_col, font=f_big)
    dr.text((440, 106), "FRAGILE  ^^  ATAS", fill=st_col, font=f_sm)
    dr.line([(48, 198), (710, 198)], fill=(154, 112, 66), width=3)

    dr.rectangle([768, 0, 1024, 256], fill=(245, 158, 11))
    for y in range(0, 256, 5):
        c = (238, 151, 8) if (y // 5) % 2 == 0 else (249, 168, 26)
        dr.line([(768, y), (1024, y)], fill=c, width=2)
    for x in range(772, 1024, 24):
        dr.line([(x, 0), (x, 256)], fill=(228, 142, 6), width=1)

    # Row 2 (y: 256..460): Maze Start, Buntu, Finish (1.67:1)
    _draw_sign_tile(dr, (0, 256, 342, 460), (245, 158, 11), (24, 24, 27), (24, 24, 27), "START", 72)
    _draw_sign_tile(dr, (342, 256, 682, 460), (220, 38, 38), (245, 158, 11), (255, 250, 240), "BUNTU!", 68)
    _draw_sign_tile(dr, (682, 256, 1024, 460), (22, 163, 74), (245, 158, 11), (255, 250, 240), "FINISH", 68)

    # Row 3 (y: 460..664): Maze Floor Level Arrows (1.67:1)
    _draw_sign_tile(dr, (0, 460, 342, 664), (245, 158, 11), (24, 24, 27), (24, 24, 27), "LVL 1 ->", 58)
    _draw_sign_tile(dr, (342, 460, 682, 664), (245, 158, 11), (24, 24, 27), (24, 24, 27), "<- LVL 2", 58)
    _draw_sign_tile(dr, (682, 460, 1024, 664), (245, 158, 11), (24, 24, 27), (24, 24, 27), "LVL 3 ->", 58)

    # Row 4a & 4b (y: 664..844 and 844..1024): Wide 2.84:1 Kampung Banners
    _draw_sign_tile(
        dr, (0, 664, 512, 844),
        (30, 58, 95), (251, 191, 36), (254, 249, 195),
        "BALAI RT 04", 46, "POSYANDU RAWA SARI", 25,
    )
    _draw_sign_tile(
        dr, (512, 664, 1024, 844),
        (185, 28, 28), (254, 243, 199), (255, 251, 235),
        "WARUNG BU RT", 42, "KELONTONG & ES KELAPA", 24,
    )
    _draw_sign_tile(
        dr, (0, 844, 512, 1024),
        (21, 128, 61), (253, 224, 71), (254, 249, 195),
        "KERJA BAKTI", 44, "MINGGU 07.00 · RT 04", 24,
    )
    _draw_sign_tile(
        dr, (512, 844, 1024, 1024),
        (248, 250, 252), (22, 101, 52), (20, 83, 45),
        "GANG MELATI", 44, "RT 04 / RW 02", 26,
    )

    im.save(ATLAS_OUT, quality=90, optimize=True)
    uvs = {
        "cardboard_used": _box_px(0, 0, 768, 256, pad=10),
        "tape_amber": _box_px(768, 0, 1024, 256, pad=10),
        "sign_start": _box_px(0, 256, 342, 460, pad=4),
        "sign_buntu": _box_px(342, 256, 682, 460, pad=4),
        "sign_finish": _box_px(682, 256, 1024, 460, pad=4),
        "lvl1": _box_px(0, 460, 342, 664, pad=4),
        "lvl2": _box_px(342, 460, 682, 664, pad=4),
        "lvl3": _box_px(682, 460, 1024, 664, pad=4),
        "balai_rt": _box_px(0, 664, 512, 844, pad=4),
        "warung_burt": _box_px(512, 664, 1024, 844, pad=4),
        "spanduk_bakti": _box_px(0, 844, 512, 1024, pad=4),
        "gang_melati": _box_px(512, 844, 1024, 1024, pad=4),
    }
    UV_META_OUT.write_text(json.dumps(uvs, indent=2), encoding="utf-8")
    print(f"ATLAS {ATLAS_OUT} ({ATLAS_OUT.stat().st_size} B)")
    return uvs


if __name__ == "__main__":
    generate_atlas()
