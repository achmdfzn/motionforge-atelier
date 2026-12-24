"""Slice, RMS-verify, loudness-balance, align, and assemble VO + cat SFX for denda-kopi-lab-250rb.

Run ONLY with `-B` (no bytecode):
  .venv-vo\\Scripts\\python.exe -B productions/denda-kopi-lab-250rb/voice/slice_and_align.py
"""
from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import json
import math
import os
import re
import subprocess
import tempfile
import wave
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parents[3]
PROD_DIR = ROOT / "productions" / "denda-kopi-lab-250rb"
VOICE_DIR = PROD_DIR / "voice"
CLIPS_DIR = VOICE_DIR / "clips"
AUDIO_DIR = PROD_DIR / "audio"

sys.path.insert(0, str(ROOT / "pipeline" / "voice"))
sys.path.insert(0, str(ROOT / "sound"))

from loudness import integrated_lufs, tp_limit, true_peak_dbtp  # noqa: E402
from voice_utils import STUDIO_SR, normalize_wav, shift_words  # noqa: E402

FPS = 30
TOTAL_FRAMES = 2700
TOTAL_SAMPLES = int(round(TOTAL_FRAMES / FPS * STUDIO_SR))  # 4,320,000 samples = 90.000 s
BOUNDARY_MAX_DBFS = -46.0
TARGET_LUFS = -16.0
TARGET_TP_DB = -1.5


def read_mono_f32(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wf:
        if wf.getnchannels() != 1 or wf.getsampwidth() != 2:
            raise ValueError(f"{path} must be 16-bit mono WAV")
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    return x, sr


def write_mono_i16(path: Path, x: np.ndarray, sr: int = STUDIO_SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(x, -1.0, 1.0) * 32767.0).astype(np.int16)
    fd, tmp_name = tempfile.mkstemp(prefix=".wav_", suffix=".wav", dir=str(path.parent))
    os.close(fd)
    tmp_p = Path(tmp_name)
    try:
        with wave.open(str(tmp_p), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        os.replace(tmp_p, path)
    except Exception:
        tmp_p.unlink(missing_ok=True)
        raise


def fade_edges(x: np.ndarray, ms: float = 5.0, sr: int = STUDIO_SR) -> np.ndarray:
    k = min(len(x) // 2, int(round(ms * sr / 1000.0)))
    if k <= 1:
        return x.astype(np.float32, copy=True)
    y = x.astype(np.float32, copy=True)
    ramp = np.linspace(0.0, 1.0, k, dtype=np.float32)
    y[:k] *= ramp
    y[-k:] *= ramp[::-1]
    return y


def fade_raised_cosine(x: np.ndarray, ms: float = 20.0, sr: int = STUDIO_SR) -> np.ndarray:
    """Apply smooth raised-cosine (Hann half-window) fade at head and tail."""
    k = min(len(x) // 2, int(round(ms * sr / 1000.0)))
    if k <= 1:
        return x.astype(np.float32, copy=True)
    y = x.astype(np.float32, copy=True)
    t = np.linspace(0.0, math.pi, k, dtype=np.float32)
    ramp = 0.5 * (1.0 - np.cos(t))
    y[:k] *= ramp
    y[-k:] *= ramp[::-1]
    return y


def rms_dbfs(seg: np.ndarray) -> float:
    if len(seg) == 0:
        return -120.0
    r = float(np.sqrt(np.mean(seg.astype(np.float64) ** 2)))
    return 20.0 * math.log10(max(r, 1e-9))


def build_abu_meow() -> dict[str, Any]:
    """Build audio/abu_meow_neg3st.wav from assets/voices/oyen.wav (0.080..0.820 s, 15ms fades, -3st)."""
    src = ROOT / "assets" / "voices" / "oyen.wav"
    dst = AUDIO_DIR / "abu_meow_neg3st.wav"
    dst.parent.mkdir(parents=True, exist_ok=True)

    fd, tmp_name = tempfile.mkstemp(prefix=".abu_", suffix=".wav", dir=str(dst.parent))
    os.close(fd)
    tmp_p = Path(tmp_name)
    try:
        # Trim active meow 0.080..0.820 (0.740 s), apply 15ms fade-in/out, then pitch-shift -3st
        af = (
            "atrim=start=0.080:end=0.820,"
            "asetpts=PTS-STARTPTS,"
            "afade=t=in:st=0:d=0.015,"
            "afade=t=out:st=0.725:d=0.015,"
            "asetrate=48000*0.8408964,aresample=48000,atempo=1.189207"
        )
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(src),
            "-af", af,
            "-ar", str(STUDIO_SR), "-ac", "1", "-c:a", "pcm_s16le",
            str(tmp_p),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if res.returncode != 0:
            raise RuntimeError(f"ffmpeg abu meow failed: {res.stderr.strip()}")
        x, sr = read_mono_f32(tmp_p)
        max_samples = int(round(0.740 * sr))
        if len(x) > max_samples:
            x = x[:max_samples]
        x = fade_edges(x, ms=5.0, sr=sr)
        write_mono_i16(dst, x, sr=sr)
    finally:
        tmp_p.unlink(missing_ok=True)

    x_out, sr_out = read_mono_f32(dst)
    dur = len(x_out) / float(sr_out)
    return {
        "path": str(dst.relative_to(ROOT)).replace("\\", "/"),
        "sr": sr_out,
        "samples": len(x_out),
        "durationSec": round(dur, 4),
        "framesAt30Fps": round(dur * FPS, 2),
        "peakDb": round(20.0 * math.log10(max(float(np.max(np.abs(x_out))), 1e-9)), 2),
    }


def load_whisper():
    from faster_whisper import WhisperModel

    # Try CUDA only if cublas64_12 is loadable; otherwise clean CPU int8
    for dev, comp in [("cuda", "float16"), ("cpu", "int8")]:
        try:
            mdl = WhisperModel("small", device=dev, compute_type=comp, local_files_only=True)
            if dev == "cuda":
                # Quick smoke check for cublas64_12.dll
                import ctypes
                ctypes.CDLL("cublas64_12.dll")
            print(f"[slice_and_align] faster-whisper ready ({dev}/{comp})")
            return mdl
        except Exception:
            continue
    print("[slice_and_align] faster-whisper ready (cpu/int8)")
    return WhisperModel("small", device="cpu", compute_type="int8")


def _spoken_expansion_for_token(tok: str) -> str:
    clean = tok.strip(".,!?;:\"'()[]{}")
    up = clean.upper()
    if up == "12RB":
        return "dua belas ribu 12"
    if up == "250RB":
        return "dua ratus lima puluh ribu 250"
    if up == "262RB":
        return "dua ratus enam puluh dua ribu 262"
    if up == "MPUS":
        return "mpus empus impus"
    if up == "NGGAK":
        return "nggak gak enggak"
    if up == "DALEM":
        return "dalem dalam"
    if up == "EMANG":
        return "emang memang"
    if up == "LIAT":
        return "liat lihat"
    if up == "KETAUAN":
        return "ketauan ketahuan"
    if up == "INGET":
        return "inget ingat"
    if up == "TARUH":
        return "taruh taro"
    if up == "JENIUS":
        return "jenius genius"
    if up == "DOSEN":
        return "dosen 2 sen"
    return clean.lower()


def _split_word_spans(text_tokens: list[str], start: float, end: float) -> list[tuple[str, float, float]]:
    weights = [max(1, len(re.sub(r"[^a-zA-Z0-9]", "", t))) for t in text_tokens]
    total_w = float(sum(weights))
    dur = max(0.06, end - start)
    out: list[tuple[str, float, float]] = []
    cur = start
    for i, (tok, w) in enumerate(zip(text_tokens, weights)):
        span = dur * (w / total_w)
        nxt = end if i == len(text_tokens) - 1 else round(cur + span, 3)
        if nxt <= cur:
            nxt = round(cur + 0.03, 3)
        out.append((tok, round(cur, 3), nxt))
        cur = nxt
    return out


def reconcile_tokens(
    display_text: str,
    asr_words: list[dict[str, Any]],
    clip_dur: float,
) -> tuple[list[dict[str, Any]], bool]:
    """Map ASR word timestamps onto exact display tokens without altering measured time spans."""
    disp = display_text.split()
    if not asr_words:
        return [
            {"text": t, "start": s, "end": e}
            for t, s, e in _split_word_spans(disp, 0.05, max(0.15, clip_dur - 0.05))
        ], False

    # Step 1: Pre-process ASR words: expand fused tokens & merge hyphen/number continuations
    norm_asr: list[dict[str, Any]] = []
    for w in asr_words:
        txt = str(w["text"]).strip()
        s = float(w["start"])
        e = float(w["end"])
        low = re.sub(r"[^a-z0-9]", "", txt.lower())

        # Handle specific fused ASR outputs cleanly by splitting proportional time
        fused_map = {
            "eskopi": ["es", "kopi"],
            "kardusmi": ["kardus", "mie"],
            "kardusmie": ["kardus", "mie"],
            "nyenggolkan": ["nyenggol", "kan"],
            "deketdeket": ["deket-deket"],
            "bisikbisik": ["bisik-bisik"],
            "garagara": ["gara-gara"],
        }
        if low in fused_map and len(fused_map[low]) > 1:
            for sub_t, ss, ee in _split_word_spans(fused_map[low], s, e):
                norm_asr.append({"text": sub_t, "start": ss, "end": ee})
        elif txt.startswith("-") and norm_asr:
            norm_asr[-1]["text"] += txt
            norm_asr[-1]["end"] = max(norm_asr[-1]["end"], e)
        else:
            norm_asr.append({"text": txt, "start": s, "end": e})

    # Step 2: Merge multi-word spoken forms (numbers, "di lawan"->"dilawan", "2 sen"->"dosen", "di jamin"->"dijamin")
    merged: list[dict[str, Any]] = []
    i = 0
    while i < len(norm_asr):
        cur = dict(norm_asr[i])
        low_cur = re.sub(r"[^a-z0-9]", "", cur["text"].lower())
        nxt = norm_asr[i + 1] if i + 1 < len(norm_asr) else None
        low_nxt = re.sub(r"[^a-z0-9]", "", nxt["text"].lower()) if nxt else ""

        if low_cur in ("12", "250", "262") and low_nxt in ("ribu", "rb", "ribuan"):
            cur["text"] = f"{low_cur}RB"
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue
        if low_cur == "dua" and i + 2 < len(norm_asr):
            # e.g. "dua belas ribu", "dua ratus lima puluh [ribu]", "dua ratus enam puluh dua ribu"
            j = i + 1
            while j < len(norm_asr) and re.sub(r"[^a-z0-9]", "", norm_asr[j]["text"].lower()) in (
                "belas", "ratus", "lima", "puluh", "enam", "dua", "ribu", "rb"
            ):
                cur["text"] += " " + norm_asr[j]["text"]
                cur["end"] = float(norm_asr[j]["end"])
                j += 1
            i = j
            merged.append(cur)
            continue
        if low_cur == "di" and low_nxt in ("lawan", "jamin"):
            cur["text"] = low_cur + low_nxt
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue
        if low_cur == "2" and low_nxt == "sen":
            cur["text"] = "dosen"
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue
        if low_cur == "deket" and low_nxt == "deket":
            cur["text"] = "deket-deket"
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue
        if low_cur == "bisik" and low_nxt == "bisik":
            cur["text"] = "bisik-bisik"
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue
        if low_cur == "gara" and low_nxt == "gara":
            cur["text"] = "gara-gara"
            cur["end"] = float(nxt["end"])
            i += 2
            merged.append(cur)
            continue

        merged.append(cur)
        i += 1

    # Strip leading non-script inhale/chuckle prefixes (e.g. "Haaa,", "Ha", "ha,") when followed by first display word
    first_disp_low = re.sub(r"[^a-z0-9]", "", disp[0].lower())
    while len(merged) > len(disp):
        head_low = re.sub(r"[^a-z0-9]", "", merged[0]["text"].lower())
        if head_low in ("haaa", "ha", "haha", "hahaha", "hahah", "hah", "hehe", "hehehe", "hmm", "uh") and head_low != first_disp_low:
            merged.pop(0)
        else:
            break

    # Step 3: Map merged ASR items to display tokens
    if len(merged) == len(disp):
        out = []
        for tok, m in zip(disp, merged):
            out.append({"text": tok, "start": round(float(m["start"]), 3), "end": round(float(m["end"]), 3)})
        return out, True

    # Fallback proportional alignment over total speech bounds
    print(f"  [warn] Token count mismatch ({len(merged)} ASR vs {len(disp)} disp): {[m['text'] for m in merged]} vs {disp}")
    s0 = float(merged[0]["start"])
    e0 = float(merged[-1]["end"])
    return [
        {"text": t, "start": s, "end": e}
        for t, s, e in _split_word_spans(disp, s0, e0)
    ], False


def main() -> None:
    script_path = VOICE_DIR / "script.json"
    rows = json.loads(script_path.read_text(encoding="utf-8"))

    spoken_rows = [r for r in rows if r.get("speaker") != "abu"]
    nonverbal_rows = [r for r in rows if r.get("speaker") == "abu"]

    # 1. Build abu_meow_neg3st.wav
    abu_info = build_abu_meow()
    print(f"[abu] {abu_info['path']} -> {abu_info['durationSec']}s ({abu_info['framesAt30Fps']}f), {abu_info['sr']} Hz, peak={abu_info['peakDb']} dB")
    assert abu_info["sr"] == STUDIO_SR
    assert abu_info["durationSec"] <= 0.741, f"abu meow too long: {abu_info['durationSec']}"

    # 2. Load & normalize raw MP3s into temporary 48kHz mono arrays and verify RMS boundaries
    raw_cache: dict[str, np.ndarray] = {}
    with tempfile.TemporaryDirectory() as td:
        for r in spoken_rows:
            src_rel = r["audio"]
            if src_rel not in raw_cache:
                src_p = ROOT / src_rel
                norm_p = Path(td) / (Path(src_rel).stem + ".wav")
                normalize_wav(src_p, norm_p, sr=STUDIO_SR)
                x, sr = read_mono_f32(norm_p)
                assert sr == STUDIO_SR
                raw_cache[src_rel] = x

    win_20ms = int(round(0.020 * STUDIO_SR))
    raw_slices: dict[str, np.ndarray] = {}
    for r in spoken_rows:
        lid = r["id"]
        x = raw_cache[r["audio"]]
        si = int(round(float(r["rawStart"]) * STUDIO_SR))
        ei = int(round(float(r["rawEnd"]) * STUDIO_SR))
        assert 0 <= si < ei <= len(x), f"{lid} slice bounds invalid"

        in_start_db = rms_dbfs(x[si : si + win_20ms])
        in_end_db = rms_dbfs(x[ei - win_20ms : ei])
        if in_start_db >= BOUNDARY_MAX_DBFS or in_end_db >= BOUNDARY_MAX_DBFS:
            raise RuntimeError(
                f"{lid} boundary RMS violates < {BOUNDARY_MAX_DBFS} dBFS: "
                f"start_in={in_start_db:.1f} dB, end_in={in_end_db:.1f} dB"
            )
        seg = fade_edges(x[si:ei], ms=5.0, sr=STUDIO_SR)
        raw_slices[lid] = seg
        print(
            f"[slice] {lid:3s} ({r['speaker']:8s}) [{r['rawStart']:6.3f}..{r['rawEnd']:6.3f}] "
            f"dur={len(seg)/STUDIO_SR:.3f}s | edge_in={in_start_db:5.1f}dB edge_out={in_end_db:5.1f}dB"
        )

    # 3. Per-speaker loudness balancing to -16.0 LUFS / <= -1.5 dBTP
    by_speaker: dict[str, list[dict[str, Any]]] = {}
    for r in spoken_rows:
        by_speaker.setdefault(r["speaker"], []).append(r)

    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    balanced_clips: dict[str, np.ndarray] = {}
    for spk, spk_rows in by_speaker.items():
        concat_spk = np.concatenate([raw_slices[r["id"]] for r in spk_rows])
        spk_lufs = integrated_lufs(concat_spk, sr=STUDIO_SR)
        gain_db = TARGET_LUFS - spk_lufs
        gain_lin = 10.0 ** (gain_db / 20.0)
        print(f"[lufs] speaker={spk:8s} raw={spk_lufs:.2f} LUFS -> gain={gain_db:+.2f} dB")
        for r in spk_rows:
            lid = r["id"]
            scaled = (raw_slices[lid] * gain_lin).astype(np.float32)
            limited = tp_limit(scaled, ceiling_db=TARGET_TP_DB)
            limited = fade_raised_cosine(limited, ms=20.0, sr=STUDIO_SR)
            clip_path = CLIPS_DIR / f"{lid}_{spk}.wav"
            write_mono_i16(clip_path, limited, sr=STUDIO_SR)
            saved_x, _ = read_mono_f32(clip_path)
            post_head_db = rms_dbfs(saved_x[:win_20ms])
            post_tail_db = rms_dbfs(saved_x[-win_20ms:])
            if post_head_db >= BOUNDARY_MAX_DBFS or post_tail_db >= BOUNDARY_MAX_DBFS:
                raise RuntimeError(
                    f"{lid} post-gain boundary RMS violates < {BOUNDARY_MAX_DBFS} dBFS: "
                    f"head20={post_head_db:.2f} dBFS, tail20={post_tail_db:.2f} dBFS"
                )
            print(f"[post-clip] {clip_path.name:18s} head20={post_head_db:6.2f} dBFS  tail20={post_tail_db:6.2f} dBFS")
            balanced_clips[lid] = saved_x

    # 4. Verify shot windows, zero overlaps, and assemble master voice.wav (90.000 s = 2700f)
    master = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    prev_end_sample = 0
    for r in spoken_rows:
        lid = r["id"]
        clip = balanced_clips[lid]
        place_frame = int(r["placeFrame"])
        shot_from = int(r["shotFrom"])
        shot_to = int(r["shotTo"])
        start_sample = int(round(place_frame / float(FPS) * STUDIO_SR))
        end_sample = start_sample + len(clip)
        end_frame_float = end_sample / float(STUDIO_SR) * FPS
        end_frame = int(math.ceil(end_frame_float - 1e-6))
        margin_frames = shot_to - end_frame

        if place_frame < shot_from:
            raise RuntimeError(f"{lid} starts before shotFrom ({place_frame} < {shot_from})")
        if margin_frames < 4:
            raise RuntimeError(f"{lid} margin before shotTo {shot_to} is {margin_frames}f (< 4f)")
        if start_sample < prev_end_sample:
            raise RuntimeError(f"{lid} overlaps previous line ({start_sample} < {prev_end_sample})")
        if end_sample > TOTAL_SAMPLES:
            raise RuntimeError(f"{lid} exceeds TOTAL_SAMPLES")

        master[start_sample:end_sample] = clip
        prev_end_sample = end_sample
        r["_startSec"] = round(start_sample / float(STUDIO_SR), 3)
        r["_endSec"] = round(end_sample / float(STUDIO_SR), 3)
        r["_endFrame"] = end_frame
        r["_marginFrames"] = margin_frames

    voice_wav_path = VOICE_DIR / "voice.wav"
    write_mono_i16(voice_wav_path, master, sr=STUDIO_SR)
    master_lufs = integrated_lufs(master, sr=STUDIO_SR)
    master_tp = true_peak_dbtp(master)
    print(f"[voice.wav] {TOTAL_SAMPLES / STUDIO_SR:.3f}s ({TOTAL_FRAMES}f), {master_lufs:.2f} LUFS, {master_tp:.2f} dBTP")

    # 5. Word-level alignment with faster-whisper per clip
    mdl = load_whisper()
    all_words: list[dict[str, Any]] = []
    lines_out: list[dict[str, Any]] = []
    timeline_lines: list[dict[str, Any]] = []

    for r in spoken_rows:
        lid = r["id"]
        spk = r["speaker"]
        clip_path = CLIPS_DIR / f"{lid}_{spk}.wav"
        clip_dur = len(balanced_clips[lid]) / float(STUDIO_SR)

        segs, _info = mdl.transcribe(
            str(clip_path),
            language="id",
            word_timestamps=True,
            vad_filter=False,
            initial_prompt=r["spokenText"],
        )
        raw_asr = [
            {"text": w.word, "start": w.start, "end": w.end}
            for seg in segs
            for w in (seg.words or [])
        ]
        reconciled, exact = reconcile_tokens(r["text"], raw_asr, clip_dur)
        if not exact:
            segs2, _ = mdl.transcribe(
                str(clip_path),
                language="id",
                word_timestamps=True,
                vad_filter=False,
                initial_prompt=None,
            )
            raw_asr2 = [
                {"text": w.word, "start": w.start, "end": w.end}
                for seg in segs2
                for w in (seg.words or [])
            ]
            reconciled2, exact2 = reconcile_tokens(r["text"], raw_asr2, clip_dur)
            if exact2:
                print(f"  [ok] {lid} exact match on retry without initial_prompt")
                reconciled = reconciled2
        shifted = shift_words(reconciled, offset_sec=r["_startSec"], speaker=spk)

        # Ensure strict monotonicity across words
        for idx in range(1, len(shifted)):
            if shifted[idx]["start"] < shifted[idx - 1]["end"]:
                shifted[idx]["start"] = shifted[idx - 1]["end"]
                if shifted[idx]["end"] <= shifted[idx]["start"]:
                    shifted[idx]["end"] = round(shifted[idx]["start"] + 0.04, 3)

        all_words.extend(shifted)

        audible_start = shifted[0]["start"] if shifted else r["_startSec"]
        audible_end = shifted[-1]["end"] if shifted else r["_endSec"]
        line_entry = {
            "id": lid,
            "shot": r["shot"],
            "beat": r["beat"],
            "speaker": spk,
            "text": r["text"],
            "start": r["_startSec"],
            "end": r["_endSec"],
            "audibleStart": audible_start,
            "audibleEnd": audible_end,
            "startFrame": int(r["placeFrame"]),
            "endFrame": int(r["_endFrame"]),
            "marginFrames": int(r["_marginFrames"]),
        }
        lines_out.append(line_entry)
        timeline_lines.append(
            {
                "id": lid,
                "shot": r["shot"],
                "beat": r["beat"],
                "speaker": spk,
                "text": r["text"],
                "audibleStart": audible_start,
                "audibleEnd": audible_end,
                "startFrame": int(r["placeFrame"]),
                "endFrame": int(r["_endFrame"]),
            }
        )

    # 6. Build beats (15 beats matching shots SH001..SH015) & nonverbal (SFX-ABU-1..4)
    shot_beats: dict[int, dict[str, Any]] = {}
    for r in spoken_rows:
        b = int(r["beat"])
        if b not in shot_beats:
            shot_beats[b] = {
                "beat": b,
                "name": r["beatName"],
                "shot": r["shot"],
                "from": int(r["shotFrom"]),
                "to": int(r["shotTo"]),
                "fromSec": round(int(r["shotFrom"]) / float(FPS), 3),
                "toSec": round(int(r["shotTo"]) / float(FPS), 3),
            }
    beats_out = [shot_beats[k] for k in sorted(shot_beats)]

    nonverbal_out = []
    for nv in nonverbal_rows:
        sf = int(nv["startFrame"])
        ef = int(nv["endFrame"])
        nonverbal_out.append(
            {
                "id": nv["id"],
                "line": nv["id"],
                "shot": nv["shot"],
                "beat": nv["beat"],
                "speaker": nv["speaker"],
                "kind": nv["kind"],
                "label": nv["label"],
                "start": round(sf / float(FPS), 3),
                "end": round(ef / float(FPS), 3),
                "startFrame": sf,
                "endFrame": ef,
                "voiced": bool(nv["voiced"]),
            }
        )

    # 7. Compute per-speaker normalized frame RMS (0..1) for talkGated()
    samples_per_frame = STUDIO_SR // FPS  # 1600
    speaker_buffers: dict[str, np.ndarray] = {
        "bangUtoh": np.zeros(TOTAL_SAMPLES, dtype=np.float32),
        "arya": np.zeros(TOTAL_SAMPLES, dtype=np.float32),
        "rara": np.zeros(TOTAL_SAMPLES, dtype=np.float32),
    }
    for r in spoken_rows:
        spk = r["speaker"]
        clip = balanced_clips[r["id"]]
        s0 = int(round(int(r["placeFrame"]) / float(FPS) * STUDIO_SR))
        speaker_buffers[spk][s0 : s0 + len(clip)] = clip

    rms_speakers: dict[str, list[float]] = {}
    for spk, buf in speaker_buffers.items():
        raw_env = np.zeros(TOTAL_FRAMES, dtype=np.float64)
        for f in range(TOTAL_FRAMES):
            a = f * samples_per_frame
            b = a + samples_per_frame
            seg = buf[a:b]
            raw_env[f] = math.sqrt(float(np.mean(seg.astype(np.float64) ** 2)))
        active = raw_env[raw_env > 0.005]
        ref = float(np.percentile(active, 95)) if len(active) > 0 else 0.1
        ref = max(ref, 1e-4)
        norm_env = np.clip(raw_env / ref, 0.0, 1.0)
        # Zero out tiny floor < 0.015 so silent frames read clean 0
        norm_env[norm_env < 0.015] = 0.0
        rms_speakers[spk] = [round(float(v), 3) for v in norm_env]

    # 8. Write JSON outputs
    (VOICE_DIR / "lines.json").write_text(
        json.dumps(lines_out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (VOICE_DIR / "words.json").write_text(
        json.dumps(all_words, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    timeline_obj = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "durationSec": round(TOTAL_FRAMES / float(FPS), 3),
        "beats": beats_out,
        "lines": timeline_lines,
        "nonverbal": nonverbal_out,
    }
    (VOICE_DIR / "timeline.json").write_text(
        json.dumps(timeline_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    rms_obj = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "speakers": rms_speakers,
    }
    (VOICE_DIR / "rms.json").write_text(
        json.dumps(rms_obj, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    print(
        f"[done] 19 lines, {len(all_words)} words, {len(nonverbal_out)} nonverbal cues -> "
        f"voice.wav ({TOTAL_FRAMES}f / {TOTAL_FRAMES/FPS:.3f}s)"
    )


if __name__ == "__main__":
    main()
