"""Pustaka efek suara sintetis. Setiap fungsi mengembalikan mono float32 pada 48 kHz."""
import numpy as np

from dsp import SR, env_ad, highpass, lowpass, noise, normalize, sine, sweep


def _n(seconds: float) -> int:
    """Jumlah sampel sinkron 100% dengan `dsp.t_axis` (anti broadcast mismatch IEEE-754)."""
    return max(0, int(round(seconds * SR)))


def whoosh(seconds: float = 0.5) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = noise(seconds, seed=3)
    sweepy = lowpass(x, 2500) * np.linspace(0.2, 1, len(x)) ** 2 + highpass(x, 3000) * 0.15
    return normalize(sweepy * env_ad(len(x), seconds * 0.6, seconds * 0.5))


def thud(seconds: float = 0.45) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    body = sweep(110, 38, seconds) * env_ad(n, 0.002, 0.14)
    click = lowpass(noise(seconds, 5), 900) * env_ad(n, 0.001, 0.03) * 0.4
    return normalize(body + click)


def ding(freq: float = 1318.5, seconds: float = 0.9) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    tone = sine(freq, seconds) + 0.4 * sine(freq * 2.01, seconds) + 0.2 * sine(freq * 3.97, seconds)
    # Dering pendek (seconds < 0,9) luruh lebih cepat supaya tidak terpotong mendadak; default tetap 0,28 dtk.
    return normalize(tone * env_ad(n, 0.002, min(0.28, seconds / 3)))


def pop(seconds: float = 0.12) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    return normalize(sweep(900, 220, seconds) * env_ad(n, 0.001, 0.035))


def snap(seconds: float = 0.25) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    crack = highpass(noise(seconds, 9), 1800) * env_ad(n, 0.0005, 0.02)
    return normalize(crack + thud(seconds) * 0.5)


def slap(seconds: float = 0.3) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    crack = highpass(noise(seconds, 17), 1200) * env_ad(n, 0.0005, 0.035)
    body = sweep(190, 55, seconds) * env_ad(n, 0.001, 0.09)
    return normalize(crack * 0.9 + body * 0.7)


def keyclick(seconds: float = 0.08) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    tick = highpass(noise(seconds, 23), 2400) * env_ad(n, 0.0005, 0.012)
    body = sweep(1600, 620, seconds) * env_ad(n, 0.0005, 0.018)
    return normalize(tick * 0.7 + body * 0.6)


def skid(seconds: float = 0.36) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    squeal = (sweep(1950, 1280, seconds) + 0.35 * sine(2480, seconds)) * (0.7 + 0.3 * np.sin(2 * np.pi * 24 * t))
    grit = highpass(noise(seconds, 31), 2200) * 0.25
    return normalize((squeal * 0.75 + grit) * env_ad(n, 0.01, 0.14))


def rewind(seconds: float = 0.45) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    whirr = sweep(340, 1850, seconds) * 0.6 + sweep(680, 2600, seconds) * 0.3
    tape = highpass(noise(seconds, 41), 1600) * 0.2
    return normalize((whirr + tape) * env_ad(n, 0.03, 0.18))


def cricket(seconds: float = 0.95) -> np.ndarray:
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    carrier = sine(4250, seconds) + 0.35 * sine(8500, seconds)
    chirp_env = (np.sin(2 * np.pi * 4.2 * t) > 0.25).astype(np.float32) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t))
    return normalize(carrier * chirp_env * env_ad(n, 0.04, 0.32))


def cup(seconds: float = 0.22) -> np.ndarray:
    """Gelas kaca/keramik diletakkan di meja kayu: *tak* bening + ketuk badan meja."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    ring = (sine(2350, seconds) + 0.55 * sine(3720, seconds) + 0.3 * sine(5210, seconds)) * env_ad(n, 0.0004, 0.045)
    knock = lowpass(noise(seconds, 51), 700) * env_ad(n, 0.0005, 0.012) * 2.2
    wood = sweep(240, 120, seconds) * env_ad(n, 0.0008, 0.03) * 0.5
    return normalize(ring * 0.5 + knock + wood)


def swish(seconds: float = 0.16) -> np.ndarray:
    """Ayunan tangan pendek (wind-up), puncak di ujung."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = lowpass(highpass(noise(seconds, 61), 600), 4200)
    shape = np.linspace(0, 1, n, dtype=np.float32) ** 2.2
    shape[int(n * 0.85):] *= np.linspace(1, 0, n - int(n * 0.85), dtype=np.float32)
    return normalize(x * shape)


def step(seconds: float = 0.11, seed: int = 71) -> np.ndarray:
    """Tapak sandal/sepatu di tanah: tumpul + sedikit pasir."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    body = lowpass(noise(seconds, seed), 380) * env_ad(n, 0.002, 0.025) * 2.0
    grit = highpass(noise(seconds, seed + 1), 2500) * env_ad(n, 0.001, 0.012) * 0.25
    return normalize(body + grit)


def blip(seconds: float = 0.12) -> np.ndarray:
    """Angka error naik satu: bip digital pendek dua nada."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    half = n // 2
    tone = np.concatenate([sine(880, half / SR), sine(1175, (n - half) / SR)])[:n]
    tone = np.pad(tone, (0, n - len(tone)))
    return normalize(np.sign(tone) * 0.4 * env_ad(n, 0.001, 0.06))


def alarm(seconds: float = 0.9, beeps: int = 4) -> np.ndarray:
    """Alarm jam digital: bip-bip-bip-bip persegi 2,7 kHz."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or beeps <= 0:
        return np.zeros(n, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    sq = np.sign(np.sin(2 * np.pi * 2730 * t)).astype(np.float32)
    gate = np.zeros(n, dtype=np.float32)
    period = seconds / beeps
    on = period * 0.55
    for b in range(beeps):
        i, j = int(b * period * SR), min(n, int((b * period + on) * SR))
        if j <= i:
            continue
        a = np.ones(j - i, dtype=np.float32)
        r = min(96, (j - i) // 4)
        if r > 0:
            a[:r] = np.linspace(0, 1, r)
            a[-r:] = np.linspace(1, 0, r)
        gate[i:j] = a
    return normalize(lowpass(sq * gate, 7000))


def typing(seconds: float = 0.75, clicks: int = 9, seed: int = 81) -> np.ndarray:
    """Ketikan cepat progresif (replay): rentetan keyclick dengan jitter kecil."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or clicks <= 0:
        return np.zeros(n, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(seed)
    k = keyclick()
    span = max(0, n - len(k))
    for c in range(clicks):
        i = int((c / clicks) * span + rng.uniform(-0.01, 0.01) * SR)
        i = max(0, min(span, i))
        m = min(len(k), n - i)
        if m > 0:
            out[i : i + m] += k[:m] * rng.uniform(0.55, 1.0)
    return normalize(out)


def book(seconds: float = 0.2) -> np.ndarray:
    """Buku nilai ditutup: tepuk kertas tumpul."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    flap = lowpass(noise(seconds, 91), 1800) * env_ad(n, 0.003, 0.03)
    body = sweep(160, 70, seconds) * env_ad(n, 0.002, 0.05) * 0.6
    return normalize(flap + body)


def scribble(seconds: float = 2.0, rate_hz: float = 2.15, seed: int = 97) -> np.ndarray:
    """Pena mencoret buku nilai: desis kertas bandpass bergelombang mengikuti ayun tangan."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    x = lowpass(highpass(noise(seconds, seed), 1800), 6500)
    stroke = (0.5 + 0.5 * np.sin(2 * np.pi * rate_hz * t)) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 7.3 * t))
    edge = np.minimum(1, np.minimum(t, seconds - t) / 0.05)
    return normalize(x * stroke * edge)


def sruput(seconds: float = 0.3, seed: int = 113) -> np.ndarray:
    """Sesapan kopi panas *sruput*: hisap udara+cairan (desis bandpass naik) dengan gelembung halus, pendek & lembut.

    Energi di depan (bibir menempel), lalu meluruh cepat agar tidak menutupi kata yang menyusul.
    """
    n = max(0, int(round(seconds * SR)))
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    air = noise(seconds, seed)
    lo = lowpass(highpass(air, 900), 3200)
    hi = lowpass(highpass(air, 2600), 6000)
    rise = np.clip(t / (seconds * 0.45), 0, 1)
    hiss = lo * (1 - rise) + hi * rise
    rng = np.random.default_rng(seed + 1)
    gurgle = 0.55 + 0.45 * np.sin(2 * np.pi * (28 + 14 * t / seconds) * t + rng.uniform(0, 6.28))
    bubbles = np.zeros(n, dtype=np.float32)
    for c in range(5):
        i = int(rng.uniform(0.04, 0.6) * n)
        f = rng.uniform(700, 1300)
        m = min(n - i, int(0.025 * SR))
        if m > 0:
            bubbles[i : i + m] += sine(f, m / SR)[:m] * env_ad(m, 0.001, 0.006) * rng.uniform(0.15, 0.3)
    shape = env_ad(n, seconds * 0.12, seconds * 0.35)
    return normalize((hiss * gurgle + bubbles) * shape, 0.7)


def pour(seconds: float = 0.7, seed: int = 131) -> np.ndarray:
    """Tuang es teh dari teko ke gelas: aliran cair (noise bandpass) dengan nada naik saat gelas terisi + denting es."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    stream = lowpass(highpass(noise(seconds, seed), 500), 3500)
    gurgle = 0.6 + 0.4 * np.sin(2 * np.pi * (9 + 6 * t / seconds) * t)
    fill = sine(np.linspace(380, 900, n), seconds) * 0.12
    ice = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(seed)
    for _ in range(3):
        i = int(rng.uniform(0.1, 0.7) * n)
        m = min(n - i, int(0.05 * SR))
        if m > 0:
            ice[i : i + m] += sine(rng.uniform(2600, 3400), m / SR)[:m] * env_ad(m, 0.0005, 0.015) * 0.35
    edge = np.minimum(1, np.minimum(t / 0.04, (seconds - t) / 0.12))
    return normalize((stream * gurgle + fill + ice) * edge, 0.7)


def velcro(seconds: float = 0.32, seed: int = 141) -> np.ndarray:
    """Dompet dibuka: sobekan perekat (rentetan klik kasar highpass) yang melambat."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(seed)
    pos = 0.0
    gap = 0.004
    while pos < seconds * 0.9:
        i = int(pos * SR)
        m = min(n - i, int(0.006 * SR))
        if m > 0:
            x[i : i + m] += highpass(noise(m / SR, int(rng.integers(1, 9999))), 1500)[:m] * env_ad(m, 0.0003, 0.003)
        pos += gap
        gap *= 1.06
    return normalize(x * env_ad(n, 0.002, seconds * 0.6), 0.8)


def flutter(seconds: float = 1.0, wing_hz: float = 24.0, seed: int = 151) -> np.ndarray:
    """Kepak sayap ngengat: desis lembut teramplitudo cepat, menjauh (meredup) ke arah bohlam."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    air = lowpass(highpass(noise(seconds, seed), 600), 4000)
    flap = (0.5 + 0.5 * np.sin(2 * np.pi * wing_hz * t)) ** 3
    away = np.clip(1 - t / seconds, 0, 1) ** 0.7
    return normalize(air * flap * away * np.minimum(1, t / 0.05), 0.6)


def ladle(seconds: float = 0.45, seed: int = 161) -> np.ndarray:
    """Sodet mengangkat mi dari dandang: kecipak air terangkat + tetes tiris + denting tipis sodet di bibir dandang."""
    n = max(0, int(round(seconds * SR)))
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)
    slosh = lowpass(highpass(noise(seconds, seed), 350), 1800) * env_ad(n, 0.03, 0.09)
    slosh *= 0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)
    drips = np.zeros(n, dtype=np.float32)
    for k in range(5):
        i = max(0, int((0.12 + k * 0.055 + rng.uniform(-0.015, 0.015)) * SR))
        m = min(n - i, int(0.04 * SR))
        if m > 0:
            f0 = rng.uniform(1400, 2400)
            drips[i : i + m] += sine(np.linspace(f0, f0 * 1.4, m), m / SR)[:m] * env_ad(m, 0.0005, 0.008) * (0.45 - k * 0.06)
    m = min(n, int(0.12 * SR))
    rim = np.zeros(n, dtype=np.float32)
    if m > 0:
        rim[:m] = (sine(2650, m / SR)[:m] + 0.5 * sine(4130, m / SR)[:m]) * env_ad(m, 0.0005, 0.02) * 0.25
    edge = np.minimum(1, (seconds - t) / 0.05)
    return normalize((slosh + drips + rim) * edge, 0.7)


def squeak(seconds: float = 0.16, freq: float = 2300.0, seed: int = 171) -> np.ndarray:
    """Cicit tikus kartun: dua lengkung nada pendek yang naik lalu turun, plus sedikit napas."""
    n = _n(seconds)
    t = np.arange(n) / SR
    u = t / max(seconds, 1e-3)
    f = freq * (1 + 0.32 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) + 0.03 * np.sin(2 * np.pi * 38 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 * (0.55 + 0.45 * np.abs(np.cos(np.pi * u)))
    noise = np.random.default_rng(seed).standard_normal(n) * 0.05
    return ((tone + noise) * env * 0.4).astype(np.float32)


LIBRARY = {
    "squeak": squeak,
    "ladle": ladle,
    "pour": pour,
    "velcro": velcro,
    "flutter": flutter,
    "whoosh": whoosh,
    "thud": thud,
    "ding": ding,
    "pop": pop,
    "snap": snap,
    "slap": slap,
    "keyclick": keyclick,
    "skid": skid,
    "rewind": rewind,
    "cricket": cricket,
    "cup": cup,
    "swish": swish,
    "step": step,
    "blip": blip,
    "alarm": alarm,
    "typing": typing,
    "book": book,
    "scribble": scribble,
    "sruput": sruput,
}


# ---- Efek tambahan "gudang-nomor-satu-2017" (sintetis orisinal) ----
def aerosol(seconds: float = 2.0, seed: int = 181) -> np.ndarray:
    """Semprotan busa kaleng: "pfft" awal lalu desis lembut dengan gelembung halus."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    air = noise(seconds, seed)
    hiss = lowpass(highpass(air, 2200), 8500)
    foam = lowpass(highpass(noise(seconds, seed + 1), 500), 1600)
    wobble = 0.85 + 0.15 * np.sin(2 * np.pi * 17 * t) * np.sin(2 * np.pi * 5.3 * t)
    onset = 1 + 0.6 * np.exp(-t / 0.07)
    edge = np.minimum(1, np.minimum(t / 0.025, (seconds - t) / 0.12))
    return normalize((hiss + foam * 0.7) * wobble * onset * edge, 0.7)


def old_phone(seconds: float = 0.9, rate_hz: float = 22.0) -> np.ndarray:
    """Dering HP jadul: dua nada lonceng kecil dipukul berulang."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    bell = sine(1400, seconds) + 0.8 * sine(1760, seconds) + 0.25 * sine(3520, seconds)
    strike = 0.25 + 0.75 * np.exp(-((t * rate_hz) % 1.0) * 3.5)
    edge = np.minimum(1, np.minimum(t / 0.008, (seconds - t) / 0.06))
    return normalize(bell * strike * edge, 0.8)


def microwave(seconds: float = 3.8, seed: int = 191) -> np.ndarray:
    """Dengung microwave: trafo 100 Hz + harmonik + kipas."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    hum = sine(100, seconds) + 0.6 * sine(200, seconds) + 0.3 * sine(300, seconds) + 0.12 * sine(500, seconds)
    fan = lowpass(highpass(noise(seconds, seed), 200), 1400) * 0.35
    edge = np.minimum(1, np.minimum(t / 0.15, (seconds - t) / 0.08))
    return normalize((hum + fan) * edge, 0.7)


def can_shake(seconds: float = 0.55, shakes: int = 4, seed: int = 201) -> np.ndarray:
    """Kocokan kaleng semprot: bola logam berkelotak di dalam kaleng."""
    n = _n(seconds)
    if n == 0 or seconds <= 0 or shakes <= 0:
        return np.zeros(n, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(seed)
    dur = 0.05
    m = int(dur * SR)
    for k in range(shakes * 2):
        i = max(0, int((k / (shakes * 2)) * seconds * SR + rng.uniform(0, 0.012) * SR))
        j = min(n, i + m)
        if j > i:
            clack = (sine(2900, dur) + 0.6 * sine(4400, dur) + highpass(noise(dur, seed + k), 1800) * 0.5) * env_ad(m, 0.0005, 0.008)
            out[i:j] += clack[: j - i] * (1.0 if k % 2 == 0 else 0.7)
    return normalize(out, 0.8)


def soft_note(seconds: float = 3.4, freq: float = 220.0) -> np.ndarray:
    """Satu nada panjang lembut (sisa musik di bawah kutipan utama)."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    tone = sine(freq, seconds) + 0.35 * sine(freq * 1.5, seconds) + 0.15 * sine(freq * 2.003, seconds)
    edge = np.clip(np.minimum(t / 0.5, (seconds - t) / 0.7), 0, 1)
    return normalize(tone * edge, 0.6)


LIBRARY.update(
    {
        "aerosol": aerosol,
        "old_phone": old_phone,
        "microwave": microwave,
        "can_shake": can_shake,
        "soft_note": soft_note,
    }
)


# ---- Efek tambahan "mie-ayam-23-polisi-tidur" (sintetis orisinal) ----
def motor_pass(seconds: float = 0.9, seed: int = 211) -> np.ndarray:
    """Motor bebek lewat, lembut: dengung mesin berdenyut, nada turun (doppler), puncak di tengah."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    u = np.arange(n) / n
    f = 104 - 26 / (1 + np.exp(-(u - 0.5) * 14))
    ph = 2 * np.pi * np.cumsum(f) / SR
    putter = sum(np.sin(k * ph) / k for k in range(1, 9)) * (0.65 + 0.35 * np.sin(ph * 0.5))
    road = lowpass(noise(seconds, seed), 1400) * 0.35
    body = lowpass(putter.astype(np.float32), 900) + road
    return normalize(body * np.sin(np.pi * u) ** 2.4, 0.7)


def ka_ching(seconds: float = 0.55, seed: int = 221) -> np.ndarray:
    """Laci kasir: klik mekanis lalu dua denting koin terang."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    k = min(n, _n(0.05))
    out[:k] += highpass(noise(k / SR, seed), 1500)[:k] * env_ad(k, 0.0005, 0.012) * 0.7
    for at, freq in ((0.06, 2093.0), (0.13, 2794.0)):
        i = _n(at)
        m = n - i
        if m > 0:
            d = m / SR
            out[i:] += ((sine(freq, d) + 0.45 * sine(freq * 2.76, d)) * env_ad(m, 0.001, min(0.14, d / 3)))[:m]
    return normalize(out * np.minimum(1, (n - np.arange(n)) / (0.03 * SR)), 0.8).astype(np.float32)


def duk(seconds: float = 0.22, freq: float = 85.0) -> np.ndarray:
    """Gundukan beton "duk": ketuk rendah bernada (bisa dinaikkan per urutan)."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    body = (sweep(freq * 1.6, freq, seconds) + 0.3 * sine(freq * 2.7, seconds)) * env_ad(n, 0.002, 0.06)
    knock = lowpass(noise(seconds, 231), 1200) * env_ad(n, 0.001, 0.018) * 0.5
    return normalize(body + knock)


def glug(seconds: float = 0.38) -> np.ndarray:
    """Air galon "glubuk": dua gelembung rendah yang naik nada."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    for at, f0 in ((0.0, 190.0), (0.45, 240.0)):
        i = int(at * n)
        m = min(n - i, int(0.5 * n))
        out[i : i + m] += sine(np.linspace(f0, f0 * 2.1, m), m / SR)[:m] * np.sin(np.pi * np.arange(m) / m) ** 1.5
    return normalize(out, 0.8)


def drip(seconds: float = 0.12, freq: float = 1100.0) -> np.ndarray:
    """Satu tetes air."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    return normalize(sine(np.linspace(freq, freq * 1.9, n), seconds)[:n] * env_ad(n, 0.002, 0.025), 0.7)


def crowd(seconds: float = 2.0, seed: int = 241) -> np.ndarray:
    """Keramaian warung dari jauh: gumaman banyak suara tanpa kata (noise + nada formant acak)."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    out = np.zeros(n)
    for _ in range(14):
        f0 = rng.uniform(140, 320)
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.08 * np.sin(2 * np.pi * rng.uniform(1.5, 4) * t + rng.uniform(0, 6.28)))) / SR
        syll = np.clip(np.sin(2 * np.pi * rng.uniform(2.2, 4.5) * t + rng.uniform(0, 6.28)), 0, 1) ** 2
        out += (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph)) * syll
    x = lowpass(out.astype(np.float32) / 8 + noise(seconds, seed) * 0.12, 1800)
    edge = np.clip(np.minimum(t / 0.25, (seconds - t) / 0.25), 0, 1)
    return normalize(highpass(x, 180) * edge, 0.6).astype(np.float32)


def rubble(seconds: float = 0.6, seed: int = 251) -> np.ndarray:
    """Bongkahan beton jatuh "klotak": beberapa ketukan keras yang merapat lalu berhenti."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    for k, (at, g) in enumerate(((0.0, 1.0), (0.16, 0.6), (0.27, 0.4), (0.34, 0.22))):
        i = _n(at)
        m = min(n - i, _n(0.09))
        if m > 0:
            d = m / SR
            hit = lowpass(noise(d, seed + k), 2800) * env_ad(m, 0.0005, 0.014) + sweep(420, 190, d) * env_ad(m, 0.0005, 0.02) * 0.6
            out[i : i + m] += hit[:m] * g
    return normalize(out)


LIBRARY.update(
    {
        "motor_pass": motor_pass,
        "ka_ching": ka_ching,
        "duk": duk,
        "glug": glug,
        "drip": drip,
        "crowd": crowd,
        "rubble": rubble,
    }
)


def beep(seconds: float = 0.09, freq: float = 1040.0) -> np.ndarray:
    """Bip alat detak jantung: satu nada bulat pendek."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    edge = np.clip(np.minimum(t / 0.004, (seconds - t) / 0.03), 0, 1)
    return normalize((np.sin(2 * np.pi * freq * t) * edge).astype(np.float32), 0.7)


def whistle(seconds: float = 0.4, seed: int = 261) -> np.ndarray:
    """Peluit wasit "prit": nada tinggi bergetar oleh biji di dalamnya, plus napas."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    trill = np.sin(2 * np.pi * 34 * t)
    ph = 2 * np.pi * np.cumsum(2350 + 90 * trill) / SR
    edge = np.clip(np.minimum(t / 0.012, (seconds - t) / 0.05), 0, 1)
    x = np.sin(ph) * (0.75 + 0.25 * trill) + highpass(noise(seconds, seed)[:n], 2500) * 0.1
    return normalize((x * edge).astype(np.float32), 0.75)


def snore(seconds: float = 1.1, seed: int = 271) -> np.ndarray:
    """Dengkur kartun: tarikan serak rendah lalu embusan pelan."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    u = t / seconds
    rasp = np.clip(np.sin(2 * np.pi * 31 * t), 0, 1) ** 2
    pull = np.where(u < 0.55, np.sin(np.pi * u / 0.55), 0.0)
    push = np.where(u >= 0.62, np.sin(np.pi * np.clip((u - 0.62) / 0.38, 0, 1)), 0.0)
    x = lowpass(noise(seconds, seed)[:n], 900) * rasp * pull * 1.6 + lowpass(noise(seconds, seed + 1)[:n], 1500) * push * 0.35
    return normalize(highpass(x.astype(np.float32), 90), 0.7)


def mosquito(seconds: float = 1.6) -> np.ndarray:
    """Nyamuk lewat: dengung tipis, nada turun saat menjauh."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    u = t / seconds
    f0 = 620 - 70 * np.tanh((u - 0.5) * 7) + 9 * np.sin(2 * np.pi * 5.5 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.exp(-(((u - 0.5) / 0.2) ** 2))
    return normalize(x.astype(np.float32), 0.5)


def kentongan(seconds: float = 0.4, freq: float = 410.0) -> np.ndarray:
    """Kentongan bambu dipukul sekali: ketuk kayu berongga."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = sine(freq, seconds)[:n] * env_ad(n, 0.001, 0.07) + sine(freq * 2.4, seconds)[:n] * env_ad(n, 0.001, 0.025) * 0.4
    return normalize(x, 0.85)


LIBRARY.update({"beep": beep, "whistle": whistle, "snore": snore, "mosquito": mosquito, "kentongan": kentongan})


def firework(seconds: float = 1.4, crackle: float = 0.5, seed: int = 281) -> np.ndarray:
    """Kembang api meletus: dentum rendah "DOR" lalu percikan kecil yang merenggang."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = sweep(125, 34, seconds)[:n] * env_ad(n, 0.002, 0.16) + lowpass(noise(seconds, seed)[:n], 1300) * env_ad(n, 0.001, 0.1) * 0.8
    rng = np.random.default_rng(seed + 1)
    pop_n = _n(0.012)
    for u in np.sort(rng.random(34)) ** 0.8:
        a = int((0.14 + 0.8 * u) * n)
        m = min(pop_n, n - a)
        if m > 8:
            x[a : a + m] += highpass(rng.standard_normal(pop_n).astype(np.float32), 2200)[:m] * env_ad(pop_n, 0.0005, 0.003)[:m] * crackle * (1 - 0.75 * u) * rng.uniform(0.3, 1)
    return normalize(x.astype(np.float32), 0.9)


def cheer(seconds: float = 1.6, seed: int = 291) -> np.ndarray:
    """Sorak warga: banyak suara "heee" tanpa kata, nada naik lalu mereda."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    rng = np.random.default_rng(seed)
    t = np.arange(n) / SR
    u = t / seconds
    x = np.zeros(n)
    for _ in range(14):
        f0 = rng.uniform(170, 420) * (1 + 0.16 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) + 0.012 * np.sin(2 * np.pi * rng.uniform(4, 7) * t + rng.uniform(0, 6)))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        voice = sum(np.sin(k * ph) * a for k, a in ((1, 0.5), (2, 0.8), (3, 0.6), (4, 0.35), (5, 0.18)))
        x += voice * np.clip((t - rng.uniform(0, 0.16)) / 0.08, 0, 1)
    x = x * np.sin(np.pi * np.clip(u, 0, 1) ** 0.6) + lowpass(noise(seconds, seed + 1)[:n], 2600) * 1.6 * np.sin(np.pi * u ** 0.6)
    return normalize(lowpass(x.astype(np.float32), 3400), 0.8)


def tick(seconds: float = 0.07, freq: float = 1900.0) -> np.ndarray:
    """Detak jam dinding: satu ketuk kayu pendek (tik = tinggi, tok = rendah)."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    x = sine(freq, seconds)[:n] * env_ad(n, 0.0005, 0.009) + sine(freq * 0.42, seconds)[:n] * env_ad(n, 0.001, 0.018) * 0.7
    return normalize(x, 0.8)


def clock_wind(seconds: float = 0.9, seed: int = 301) -> np.ndarray:
    """Jarum jam diputar "krrrk": rentetan gigi roda yang melambat."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    rng = np.random.default_rng(seed)
    x = np.zeros(n, dtype=np.float32)
    m, at = _n(0.02), 0.0
    while at < seconds - 0.02:
        a = int(at * SR)
        k = min(m, n - a)
        x[a : a + k] += ((sine(rng.uniform(1500, 1900), 0.02)[:m] * 0.6 + highpass(rng.standard_normal(m).astype(np.float32), 1400) * 0.35) * env_ad(m, 0.0005, 0.004))[:k]
        at += 0.017 + 0.06 * (at / seconds) ** 2.2
    return normalize(x, 0.8)


def boing(seconds: float = 0.5, freq: float = 190.0) -> np.ndarray:
    """Pegas kartun "boing": nada melenting naik yang getarannya mengecil."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    f0 = freq * (1 + 0.7 * t / seconds + 0.22 * np.exp(-t * 5) * np.sin(2 * np.pi * 13 * t))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    return normalize(((np.sin(ph) + 0.4 * np.sin(2 * ph)) * env_ad(n, 0.004, seconds * 0.34)).astype(np.float32), 0.8)


def party_horn(seconds: float = 0.6, freq: float = 330.0) -> np.ndarray:
    """Terompet kertas tahun baru: nada sengau yang goyah."""
    n = _n(seconds)
    if n == 0 or seconds <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(freq * (1 + 0.05 * np.clip(t * 9, 0, 1) + 0.014 * np.sin(2 * np.pi * 23 * t))) / SR
    x = sum(np.sin(k * ph) / k ** 0.7 for k in range(1, 9))
    return normalize(lowpass((x * np.clip(t / 0.02, 0, 1) * np.clip((seconds - t) / 0.05, 0, 1)).astype(np.float32), 3600), 0.75)


LIBRARY.update({"firework": firework, "cheer": cheer, "tick": tick, "clock_wind": clock_wind, "boing": boing, "party_horn": party_horn})
