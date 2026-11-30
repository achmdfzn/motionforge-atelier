"""Susun VO Multi-Karakter EP06 dari rekaman VO final (`clips/*.mp3` + `oyen.wav`)
menjadi master 48 kHz mono `voice.wav` (tepat 60,000 detik = 1800 frame @ 30fps)
+ `words.json` + `timeline.json` + `rms.json` yang 100% sinkron dengan `words.ts`.
"""
from __future__ import annotations

import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / "pipeline" / "voice"))

from voice_utils import STUDIO_SR  # noqa: E402

SR = STUDIO_SR
FPS = 30
TOTAL_FRAMES = 1800
TOTAL_SEC = TOTAL_FRAMES / FPS
VOICES_DIR = ROOT / "assets" / "voices"
CLIPS_DIR = HERE / "clips"
WORK_DIR = ROOT / "out" / "ep06-lelang-laptop-utoh" / "voice_work"

LINES = [
    {"id": "U1", "speaker": "bangUtoh", "start": 0.08,  "end": 3.55,  "file": str(CLIPS_DIR / "U1_bangUtoh.mp3"), "text": "Utang tiga ratus dua puluh ribu! Laptop gue lelang, mulai tiga ratus ribu!"},
    {"id": "S1", "speaker": "buSiti",   "start": 3.65,  "end": 8.45,  "file": str(CLIPS_DIR / "S1_buSiti.mp3"),   "text": "Lima puluh ribu, To! Lumayan buat talenan bakwan, kemarin aja digeplak gak rusak!"},
    {"id": "U2", "speaker": "bangUtoh", "start": 8.58,  "end": 11.95, "file": str(CLIPS_DIR / "U2_bangUtoh.mp3"), "text": "Bu, ini laptop anak IT, bukan talenan gorengan!"},
    {"id": "D1", "speaker": "dimas",    "start": 12.15, "end": 17.40, "file": str(CLIPS_DIR / "D1_dimas.mp3"),   "text": "Gue berani seratus ribu deh, Bang! Asal di dalamnya udah ada file skripsi tinggal ganti nama!"},
    {"id": "E1", "speaker": "ebot",     "start": 17.55, "end": 21.10, "file": str(CLIPS_DIR / "E1_ebot.mp3"),    "text": "Penawaran tertinggi sementara seratus ribu. Masih kurang dua ratus dua puluh."},
    {"id": "A1", "speaker": "arya",     "start": 21.25, "end": 26.35, "file": str(CLIPS_DIR / "A1_arya.mp3"),    "text": "Bentar, sini gue cek dulu speknya… Lho?! Kok isinya cuma huruf m sama e doang?!"},
    {"id": "A2", "speaker": "arya",     "start": 26.55, "end": 30.35, "file": str(CLIPS_DIR / "A2_arya.mp3"),    "text": "Gue tawar minus lima puluh ribu, ini mah beli masalah!"},
    {"id": "U3", "speaker": "bangUtoh", "start": 30.50, "end": 33.05, "file": str(CLIPS_DIR / "U3_bangUtoh.mp3"), "text": "Ya ampun, bekas Si Oyen belum kehapus!"},
    {"id": "E2", "speaker": "ebot",     "start": 33.20, "end": 35.75, "file": str(CLIPS_DIR / "E2_ebot.mp3"),    "text": "Tunggu, To… ada penawar terakhir nih."},
    {"id": "O1", "speaker": "oyen",     "start": 36.10, "end": 37.60, "file": str(VOICES_DIR / "oyen.wav"),       "text": "Meong."},
    {"id": "U4", "speaker": "bangUtoh", "start": 38.55, "end": 42.90, "file": str(CLIPS_DIR / "U4_bangUtoh.mp3"), "text": "Lima ribu sama ikan asin?! Yen, lo mau beli laptop gue apa bikin nasi kucing?!"},
    {"id": "E3", "speaker": "ebot",     "start": 43.05, "end": 47.55, "file": str(CLIPS_DIR / "E3_ebot.mp3"),    "text": "Kata Pak RT tenggat denda besok jam dua belas siang. Kalau gak lunas, motor kosan disita."},
    {"id": "U5", "speaker": "bangUtoh", "start": 47.65, "end": 50.05, "file": str(CLIPS_DIR / "U5_bangUtoh.mp3"), "text": "Hah?! Gue udah buntu beneran nih!"},
    {"id": "U6", "speaker": "bangUtoh", "start": 50.20, "end": 57.65, "file": str(CLIPS_DIR / "U6_bangUtoh.mp3"), "text": "Nasib gue di tangan kalian! Komen A lepas ke Oyen, B ngamen bareng Ebot, atau C balik ke Bakmie!"},
    {"id": "U7", "speaker": "bangUtoh", "start": 57.80, "end": 59.50, "file": str(CLIPS_DIR / "U7_bangUtoh.mp3"), "text": "Suara terbanyak tayang besok!"},
]


def read_mono_48k(path: Path) -> np.ndarray:
    tmp = path.with_suffix(".48k.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(path), "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(tmp)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(str(tmp), "rb") as w:
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    tmp.unlink(missing_ok=True)
    return raw


def write_mono(path: Path, x: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(x, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def trim_and_level(x: np.ndarray, target_rms_db: float = -19.5, peak_db: float = -1.5) -> np.ndarray:
    hop = int(SR * 0.01)
    n = max(1, len(x) // hop)
    fr = x[: n * hop].reshape(n, hop)
    db = 20.0 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)
    thr = max(-32.0, float(db.max()) - 22.0)
    idx = np.where(db > thr)[0]
    if len(idx) > 0:
        s0 = max(0, int((idx[0] * 0.01 - 0.02) * SR))
        s1 = min(len(x), int(((idx[-1] + 1) * 0.01 + 0.06) * SR))
        x = x[s0:s1]
    # Level match
    n2 = max(1, len(x) // hop)
    fr2 = x[: n2 * hop].reshape(n2, hop)
    db2 = 20.0 * np.log10(np.sqrt((fr2 ** 2).mean(axis=1)) + 1e-9)
    voiced = db2[db2 > thr]
    v_rms = float(10.0 * np.log10(np.mean(10.0 ** (voiced / 10.0)) + 1e-12)) if len(voiced) else -20.0
    pk = float(20.0 * np.log10(np.abs(x).max() + 1e-9))
    gain = min(target_rms_db - v_rms, peak_db - pk)
    x = x * (10.0 ** (gain / 20.0))
    # Smooth 8ms edge fade
    fade = min(int(SR * 0.008), len(x) // 4)
    if fade > 0:
        ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
        x[:fade] *= ramp
        x[-fade:] *= ramp[::-1]
    return x


def tighten_pauses(x: np.ndarray, max_pause_sec: float = 0.14, keep_pause_sec: float = 0.09) -> np.ndarray:
    """Padatkan jeda internal/hembusan panjang (> max_pause_sec) secara halus dengan crossfade 20ms."""
    hop = int(SR * 0.01)
    n = max(1, len(x) // hop)
    fr = x[: n * hop].reshape(n, hop)
    db = 20.0 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)
    thr = max(-31.0, float(db.max()) - 21.0)
    silent = db <= thr

    max_frames = int(round(max_pause_sec * 100))
    keep_samples = int(round(keep_pause_sec * SR))
    xfade = int(round(0.020 * SR))

    segments: list[np.ndarray] = []
    cur_start = 0
    i = 0
    while i < n:
        if silent[i]:
            j = i
            while j < n and silent[j]:
                j += 1
            if (j - i) > max_frames and i > 0 and j < n:
                cut_a = min(len(x), i * hop + keep_samples // 2)
                cut_b = max(cut_a, j * hop - keep_samples // 2)
                if cut_a > cur_start:
                    segments.append(x[cur_start:cut_a])
                cur_start = cut_b
            i = j
        else:
            i += 1
    if cur_start < len(x):
        segments.append(x[cur_start:])
    if len(segments) <= 1:
        return x

    out = segments[0].copy()
    for seg in segments[1:]:
        ov = min(xfade, len(out) // 2, len(seg) // 2)
        if ov > 0:
            w = np.linspace(0.0, 1.0, ov, dtype=np.float32)
            out[-ov:] = out[-ov:] * (1.0 - w) + seg[:ov] * w
            out = np.concatenate([out, seg[ov:]])
        else:
            out = np.concatenate([out, seg])
    return out


def fit_to_window(x: np.ndarray, max_sec: float, work_wav: Path) -> np.ndarray:
    if len(x) / SR > max_sec:
        x = tighten_pauses(x)
    dur = len(x) / SR
    if dur <= max_sec:
        return x
    tempo = min(1.85, dur / max(0.25, max_sec - 0.02))
    in_p = work_wav.with_suffix(".pre.wav")
    out_p = work_wav.with_suffix(".fit.wav")
    write_mono(in_p, x, SR)
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(in_p), "-filter:a", f"atempo={tempo:.4f}", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(out_p)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    y = read_mono_48k(out_p)
    in_p.unlink(missing_ok=True)
    out_p.unlink(missing_ok=True)
    max_samples = int(max_sec * SR)
    if len(y) > max_samples:
        y = y[:max_samples]
        fade = min(int(SR * 0.015), len(y) // 4)
        y[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return y


def main() -> None:
    WORK_DIR.mkdir(parents=True, exist_ok=True)

    master = np.zeros(int(TOTAL_SEC * SR), dtype=np.float32)
    words_out: list[dict] = []
    timeline_out: list[dict] = []

    for line in LINES:
        lid = line["id"]
        spk = line["speaker"]
        start = float(line["start"])
        end = float(line["end"])
        slot = max(0.3, end - start)
        src_path = Path(line["file"])
        if not src_path.exists():
            raise FileNotFoundError(f"Missing VO clip for {lid} ({spk}): {src_path}")
        work_wav = WORK_DIR / f"{lid}_{spk}.wav"

        x = read_mono_48k(src_path)
        x = trim_and_level(x, target_rms_db=-20.0 if spk == "oyen" else -19.0)
        raw_dur = len(x) / SR
        x = fit_to_window(x, slot, work_wav)
        fit_dur = len(x) / SR
        ratio = raw_dur / max(0.01, fit_dur)
        print(f"[vo:ep06] {lid} ({spk:8s}) -> {src_path.name} (raw {raw_dur:.2f}s -> {fit_dur:.2f}s / slot {slot:.2f}s, {ratio:.2f}x)")

        s0 = int(round(start * SR))
        s1 = min(len(master), s0 + len(x))
        master[s0:s1] += x[: s1 - s0]

        actual_end = round(s1 / SR, 3)
        timeline_out.append({
            "id": lid,
            "speaker": spk,
            "start": start,
            "end": actual_end,
            "startFrame": int(round(start * FPS)),
            "endFrame": int(round(actual_end * FPS)),
            "text": line["text"],
        })
        toks = line["text"].strip().split()
        step = max(0.05, (actual_end - start) / max(1, len(toks)))
        for ti, tok in enumerate(toks):
            words_out.append({
                "text": tok,
                "start": round(start + ti * step, 3),
                "end": round(start + (ti + 1) * step - 0.015, 3),
                "speaker": spk,
            })

    voice_wav = HERE / "voice.wav"
    write_mono(voice_wav, master, SR)
    (HERE / "words.json").write_text(json.dumps(words_out, indent=2, ensure_ascii=False), encoding="utf-8")
    (HERE / "timeline.json").write_text(json.dumps({"fps": FPS, "totalFrames": TOTAL_FRAMES, "lines": timeline_out}, indent=2, ensure_ascii=False), encoding="utf-8")

    # RMS envelope per frame (30 fps)
    spf = SR // FPS
    rms_vals = [
        round(float(np.sqrt(np.mean(master[f * spf : (f + 1) * spf] ** 2))), 5)
        for f in range(TOTAL_FRAMES)
    ]
    (HERE / "rms.json").write_text(json.dumps(rms_vals), encoding="utf-8")
    print(f"[vo:ep06] SELESAI -> {voice_wav} ({TOTAL_SEC:.2f}s, {TOTAL_FRAMES}f, 48kHz mono)")


if __name__ == "__main__":
    main()
