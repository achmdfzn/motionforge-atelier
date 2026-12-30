"""Ubah file SRT menjadi words.json kasar (waktu per kata dibagi rata di dalam tiap cue).
Hasilnya HARUS dikoreksi tangan atau diganti keluaran speech-to-text berwaktu kata.

Cue boleh dengan atau tanpa baris nomor. Setiap kata dijamin berada di dalam rentang cue-nya.
Blok yang dilewati (tanpa baris waktu atau tanpa teks) dilaporkan, tidak diam-diam.

Pakai: node pipeline/py.mjs pipeline/voice/srt_to_words.py voice.srt productions/<slug>/voice/words.json
"""
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voice_utils import write_text_atomic  # noqa: E402

_TS_RE = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)")


def ts(s: str) -> float:
    m = _TS_RE.search(s.strip())
    if not m:
        raise ValueError(f"Format timestamp SRT tidak valid: {s!r}")
    h, mn, sec, frac = m.groups()
    return int(h) * 3600 + int(mn) * 60 + float(f"{int(sec)}.{frac}")


def parse_srt(text: str) -> tuple[list[dict], int, int]:
    """Kembalikan (words, blok_dilewati, cue_terlalu_pendek). Kata dibagi rata dan dibatasi `[a, b]` cue-nya."""
    words: list[dict] = []
    skipped = 0
    tight = 0
    for block in re.split(r"\n\s*\n", text.replace("\r", "").strip()):
        lines = [ln for ln in block.split("\n")]
        # Cue dengan nomor: baris 0 = nomor, baris 1 = waktu. Tanpa nomor: baris 0 = waktu.
        if lines and "-->" in lines[0]:
            timing, body = lines[0], lines[1:]
        elif len(lines) >= 2 and "-->" in lines[1]:
            timing, body = lines[1], lines[2:]
        else:
            skipped += 1
            continue
        parts = timing.split("-->")
        if len(parts) < 2:
            skipped += 1
            continue
        a, b = ts(parts[0]), ts(parts[1])
        if b < a:
            b = a
        toks = " ".join(body).split()
        if not toks:
            skipped += 1
            continue
        n = len(toks)
        if b - a < 0.04 * n:
            tight += 1
        step = (b - a) / n
        for i, w in enumerate(toks):
            st = round(a + i * step, 3)
            en = round(b, 3) if i == n - 1 else round(a + (i + 1) * step, 3)
            words.append({"text": w, "start": st, "end": max(st, en)})
    return words, skipped, tight


def main(src: str, dst: str) -> None:
    with open(src, encoding="utf-8-sig") as f:
        text = f.read()
    words, skipped, tight = parse_srt(text)
    if not words:
        sys.exit(f"Tidak ada kata yang dapat dibaca dari {src} ({skipped} blok dilewati). {dst} tidak diubah.")
    dst_p = Path(dst)
    write_text_atomic(dst_p, json.dumps(words, ensure_ascii=False, indent=1))
    print(f"{len(words)} kata -> {dst_p}")
    if skipped:
        print(f"PERINGATAN: {skipped} blok dilewati (tanpa baris waktu atau tanpa teks).", file=sys.stderr)
    if tight:
        print(f"PERINGATAN: {tight} cue lebih pendek dari 0,04 dtk per kata; waktu kata dipadatkan di dalam cue.", file=sys.stderr)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
