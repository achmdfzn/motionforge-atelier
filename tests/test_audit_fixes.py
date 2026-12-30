"""Regresi perbaikan audit pipeline: words.json aman (F-07), SRT (F-08), gerbang VO terpotong (F-06),
target_met loudness, dan aturan slug (F-10). Semua fixture sintetis di folder sementara; tidak menyentuh out/ repo."""
import json
import os
import shutil
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "sound"))
sys.path.insert(0, str(ROOT / "pipeline" / "voice"))

import dsp  # noqa: E402
import loudness  # noqa: E402
import mix  # noqa: E402
import srt_to_words  # noqa: E402
import voice_utils  # noqa: E402

SR = dsp.SR


def _write_wav(path: Path, x: np.ndarray) -> None:
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


class SaveWordsJsonTest(unittest.TestCase):
    def test_empty_result_keeps_existing_nonempty_words(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "words.json"
            p.write_text(json.dumps([{"text": "KATA", "start": 0.1, "end": 0.4}]), encoding="utf-8")
            status = voice_utils.save_words_json(p, [])
            self.assertTrue(status.startswith("dilewati"), status)
            self.assertEqual(json.loads(p.read_text(encoding="utf-8"))[0]["text"], "KATA")

    def test_unreadable_existing_file_is_not_overwritten_by_empty_result(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "words.json"
            p.write_text("bukan json", encoding="utf-8")
            self.assertTrue(voice_utils.save_words_json(p, []).startswith("dilewati"))
            self.assertEqual(p.read_text(encoding="utf-8"), "bukan json")

    def test_empty_result_writes_when_no_file_or_old_file_is_empty_list(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "words.json"
            self.assertEqual(voice_utils.save_words_json(p, []), "ditulis")
            self.assertEqual(json.loads(p.read_text(encoding="utf-8")), [])

    def test_nonempty_result_replaces_atomically_and_leaves_no_temp_file(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "words.json"
            p.write_text("[]", encoding="utf-8")
            words = [{"text": "BARU", "start": 0.0, "end": 0.3}]
            self.assertEqual(voice_utils.save_words_json(p, words), "ditulis")
            self.assertEqual(json.loads(p.read_text(encoding="utf-8")), words)
            self.assertEqual([f for f in os.listdir(td) if ".tmp-" in f], [])


class SrtToWordsTest(unittest.TestCase):
    def test_cue_without_index_line_is_read(self) -> None:
        text = "00:00:00,000 --> 00:00:00,600\nSATU DUA\n\n2\n00:00:01,000 --> 00:00:01,400\nTIGA\n"
        words, skipped, _tight = srt_to_words.parse_srt(text)
        self.assertEqual([w["text"] for w in words], ["SATU", "DUA", "TIGA"])
        self.assertEqual(skipped, 0)

    def test_skipped_blocks_are_counted_not_silent(self) -> None:
        text = (
            "1\n00:00:00,000 --> 00:00:00,500\n\n"  # tanpa teks
            "3\nteks tanpa waktu\nfoo\n\n"  # tanpa baris waktu
            "00:00:01,000 --> 00:00:01,500\nHALO\n"
        )
        words, skipped, _tight = srt_to_words.parse_srt(text)
        self.assertEqual([w["text"] for w in words], ["HALO"])
        self.assertEqual(skipped, 2)

    def test_words_stay_inside_their_cue(self) -> None:
        # 10 kata dalam cue 0,2 dtk: dulu dipaksa 0,04 dtk per kata sehingga melewati akhir cue.
        cue = "SATU DUA TIGA EMPAT LIMA ENAM TUJUH DELAPAN SEMBILAN SEPULUH"
        text = f"00:00:00,000 --> 00:00:00,200\n{cue}\n\n00:00:00,300 --> 00:00:01,000\nHALO\n"
        words, _skipped, tight = srt_to_words.parse_srt(text)
        first = [w for w in words if w["start"] < 0.25]
        self.assertEqual(len(first), 10)
        self.assertLessEqual(max(w["end"] for w in first), 0.2 + 1e-9)
        self.assertEqual(tight, 1)


class MixVoTrimGateTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp())
        self._old_root = mix.ROOT
        mix.ROOT = self.tmp
        prod = self.tmp / "productions" / "fixture-a"
        (prod / "audio").mkdir(parents=True)
        (prod / "voice").mkdir(parents=True)
        (prod / "audio" / "events.json").write_text(json.dumps({"fps": 30, "events": []}), encoding="utf-8")
        # Gambar 90 frame (3,0 dtk) tetapi VO 4,0 dtk: ekor 3,0-4,0 dtk berada di luar gambar.
        (prod / "voice" / "timeline.json").write_text(
            json.dumps({"fps": 30, "totalFrames": 90, "lines": [], "nonverbal": []}), encoding="utf-8"
        )

    def tearDown(self) -> None:
        mix.ROOT = self._old_root
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _voice(self, tail_amp: float) -> None:
        t = np.arange(int(4.0 * SR)) / SR
        vo = (0.2 * np.sin(2 * np.pi * 300 * t)).astype(np.float32)
        vo[int(3.0 * SR):] = (tail_amp * np.sin(2 * np.pi * 2000 * t[int(3.0 * SR):])).astype(np.float32)
        _write_wav(self.tmp / "productions" / "fixture-a" / "voice" / "voice.wav", vo)

    def test_audible_tail_beyond_picture_fails_without_allow_trim(self) -> None:
        self._voice(tail_amp=0.2)
        with self.assertRaises(SystemExit) as cm:
            mix.main("fixture-a", None, None, None)
        self.assertIn("allow-trim", str(cm.exception))
        self.assertFalse((self.tmp / "out" / "fixture-a" / "mix.wav").exists())

    def test_audible_tail_with_allow_trim_writes_mix(self) -> None:
        self._voice(tail_amp=0.2)
        mix.main("fixture-a", None, None, None, allow_trim=True)
        with wave.open(str(self.tmp / "out" / "fixture-a" / "mix.wav")) as w:
            self.assertEqual(w.getnframes(), 90 * SR // 30)

    def test_silent_tail_beyond_picture_does_not_fail(self) -> None:
        self._voice(tail_amp=0.0)
        mix.main("fixture-a", None, None, None)
        self.assertTrue((self.tmp / "out" / "fixture-a" / "mix.wav").exists())

    def test_slug_rule_rejects_traversal_and_accepts_real_ids(self) -> None:
        for ok in ["starter", "bolos-enam-tahun-2010", "kampungv4qa", "charlab", "youtubebanner"]:
            self.assertIsNotNone(mix.SLUG_RE.fullmatch(ok), ok)
        for bad in ["../x", "a/b", "Foo", "x\n", "-x", "x-", "x..y", ""]:
            self.assertIsNone(mix.SLUG_RE.fullmatch(bad), repr(bad))
        with self.assertRaises(SystemExit):
            mix.main("../evil", None, None, None)


class LoudnessTargetMetTest(unittest.TestCase):
    def test_tone_meets_target(self) -> None:
        _out, rep = loudness.master(dsp.sine(440, 1.5) * 0.2, target_lufs=-16.0, tp_db=-1.5)
        self.assertTrue(rep["target_met"])
        self.assertFalse(rep["skipped"])

    def test_silence_is_skipped_not_reported_as_miss(self) -> None:
        _out, rep = loudness.master(np.zeros(SR, dtype=np.float32), target_lufs=-16.0, tp_db=-1.5)
        self.assertTrue(rep["skipped"])
        self.assertFalse(rep["target_met"])

    def test_limiter_bound_master_reports_target_missed(self) -> None:
        # Latar kecil dengan ledakan impulsif: limiter true-peak menahan loudness di bawah -16 LUFS.
        t = np.arange(int(4 * SR)) / SR
        bed = 0.01 * np.sin(2 * np.pi * 220 * t)
        n = np.arange(len(t))
        bursts = np.zeros_like(bed)
        for k in range(0, len(t), SR // 2):
            seg = slice(k, min(len(t), k + 480))
            bursts[seg] = 0.6 * np.cos(np.pi / 2 * n[seg] + np.pi / 4)
        _out, rep = loudness.master((bed + bursts).astype(np.float32), target_lufs=-16.0, tp_db=-1.5)
        self.assertFalse(rep["skipped"])
        self.assertFalse(rep["target_met"])
        self.assertLessEqual(rep["true_peak_dbtp"], -1.5)


if __name__ == "__main__":
    unittest.main()
