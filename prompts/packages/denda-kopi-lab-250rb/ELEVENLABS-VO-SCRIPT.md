# ELEVENLABS VO SCRIPT — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Copy-Paste-Ready ElevenLabs Studio Sheet)  
> **Runtime Lock:** `TOTAL_FRAMES = 2070` (`69.0 s` at `30 fps`, `2070 % 90 === 0`)  
> **Total Spoken Words:** **`220` expanded spoken words** (`196` script tokens) across `~61.54 s` active speech (**`3.575 words/s`**, inside studio band `3.5–3.8 words/s`)  
> **Cast Mapping Rule:** **100% 1:1** to `CAST_PRESETS` (`bangUtoh`, `arya`, `rara`) and `CAT_PRESETS` (`abu` non-verbal SFX only). **ZERO unattributed speakers. ZERO narrator voice.**

---

## 1. ElevenLabs Pronunciation & Cadence Guide

- **Indonesian Cadence (`.claude/youtube/voice.md`):** Casual Jakarta/kampus conversational Indonesian (`gue`, `lo`, `Mas`, `Toh`, `Ra`, `Mpus`), crisp consonant attack on punchlines, zero stiff formal phrasing.
- **Rupiah Shorthand Pronunciation (TTS Input Rule):**
  - `12RB` = read aloud as **"dua belas ribu"** (`3` spoken words)
  - `250RB` = read aloud as **"dua ratus lima puluh ribu"** (`5` spoken words; in the rapid `U1` hook, spoken in Indonesian shorthand as **"dua ratus lima puluh"** = `4` words so `U1` stays `9` spoken words with `0.25 s` headroom)
  - `262RB` = read aloud as **"dua ratus enam puluh dua ribu"** (`6` spoken words)
  - *Tip for ElevenLabs:* Paste the **Copy-Paste Ready Block** (spelled-out Indonesian) into ElevenLabs TTS while keeping `12RB` / `250RB` / `262RB` in `SUB_STACK = 'label-above'` subtitles. Every `Est. Dur` below uses the exact studio rate `220 / 61.54 = 3.5749 words/s` and satisfies `est_dur <= (fEnd - fStart)/30.0 - 0.15`.

---

## 2. Character Group 1 — `bangUtoh` (`CAST_PRESETS.bangUtoh`)

- **Role:** Bolohoutoh — Mahasiswa S1 TI (schemer, fast-talking, confident-to-panicked)
- **ElevenLabs Voice Profile:** Young Indonesian male (`20–24 y/o`), bright mid-tenor, agile pitch swings (smug hype -> nervous whisper -> high-pitched despair). Stability `0.42`, Similarity `0.78`, Style `0.55`.
- **Lines:** `U1..U9` (`118` expanded spoken words / `113` script tokens)

| Line ID | Shot | Frame Range (Window) | `[Delivery / Emotion]` | Script Text (Subtitles / Display) | Tokens / Spoken Words | Est. Dur (`@3.575 wps`) |
|---|---|---|---|---|---:|---:|
| **`U1`** | `SH001` | `f4–f87` (`83f / 2.77 s`) | `[panicked shock, fast hook]` | `"Kopi 12RB, denda 250RB?!"` | `4` / **`9`** | `2.52 s` |
| **`U2`** | `SH002` | `f92–f208` (`116f / 3.87 s`) | `[hushed conspiracy, sneaky grin]` | `"Lab emang haram minuman, tapi ngantuk ngoding cuma mempan dilawan es kopi dingin!"` | `13` / **`13`** | `3.64 s` |
| **`U3`** | `SH004` | `f330–f479` (`149f / 4.97 s`) | `[smug, overly proud]` | `"Santai aja, Ra! Gue umpetin di dalem kardus mie ini, dijamin Mas Arya ngira ini kotak kabel!"` | `17` / **`17`** | `4.76 s` |
| **`U4`** | `SH006` | `f570–f718` (`148f / 4.93 s`) | `[bright fake-innocent, fast]` | `"Cuma kabel praktikum buat tugas nanti, Mas! Baru aja gue ambil dari gudang lab bawah, aman kok!"` | `17` / **`17`** | `4.76 s` |
| **`U5`** | `SH007` | `f874–f929` (`55f / 1.83 s`) | `[stiff salute, hiding sweat]` | `"Siap, Mas! Meja lab aman bersih!"` | `6` / **`6`** | `1.68 s` |
| **`U6`** | `SH009` | `f1080–f1197` (`117f / 3.90 s`) | `[tense clenched-teeth stage whisper]` | `"Heh Mpus, awas ya! Itu bukan mainan buat lo, jangan deket-deket ke situ!"` | `13` / **`13`** | `3.64 s` |
| **`U7`** | `SH010` | `f1260–f1377` (`117f / 3.90 s`) | `[nervous high pitch, fake smile]` | `"Eh nggak, Mas! Cuma nyemangatin si kucing biar nggak tidur terus di meja!"` | `13` / **`13`** | `3.64 s` |
| **`U8`** | `SH012` | `f1560–f1674` (`114f / 3.80 s`) | `[desperate bargaining, rising panic]` | `"Bentar Mas, yang nyenggol kan Mpus Abu! Masa gue juga yang bayar dendanya?!"` | `13` / **`13`** | `3.64 s` |
| **`U9`** | `SH015` | `f1920–f2068` (`148f / 4.93 s`) | `[broken disbelief -> trails into loop]` | `"Jatah uang makan seminggu anak kos langsung ludes tak bersisa di atas meja lab ini cuma gara-gara..."` | `17` / **`17`** | `4.76 s` |

### Copy-Paste Ready Block — `bangUtoh` (ElevenLabs Studio)

```text
[U1 | f4-f87 | panicked shock, fast hook]
Kopi dua belas ribu, denda dua ratus lima puluh?!

[U2 | f92-f208 | hushed conspiracy, sneaky grin]
Lab emang haram minuman, tapi ngantuk ngoding cuma mempan dilawan es kopi dingin!

[U3 | f330-f479 | smug, overly proud]
Santai aja, Ra! Gue umpetin di dalem kardus mie ini, dijamin Mas Arya ngira ini kotak kabel!

[U4 | f570-f718 | bright fake-innocent, fast]
Cuma kabel praktikum buat tugas nanti, Mas! Baru aja gue ambil dari gudang lab bawah, aman kok!

[U5 | f874-f929 | stiff salute, hiding sweat]
Siap, Mas! Meja lab aman bersih!

[U6 | f1080-f1197 | tense clenched-teeth stage whisper]
Heh Mpus, awas ya! Itu bukan mainan buat lo, jangan deket-deket ke situ!

[U7 | f1260-f1377 | nervous high pitch, fake smile]
Eh nggak, Mas! Cuma nyemangatin si kucing biar nggak tidur terus di meja!

[U8 | f1560-f1674 | desperate bargaining, rising panic]
Bentar Mas, yang nyenggol kan Mpus Abu! Masa gue juga yang bayar dendanya?!

[U9 | f1920-f2068 | broken disbelief, trailing straight into cut]
Jatah uang makan seminggu anak kos langsung ludes tak bersisa di atas meja lab ini cuma gara-gara...
```

---

## 3. Character Group 2 — `arya` (`CAST_PRESETS.arya`)

- **Role:** Mas Arya — Asisten Lab (calm, procedural, razor-deadpan authority)
- **ElevenLabs Voice Profile:** Indonesian male (`25–30 y/o`), warm baritone, measured flat cadence, zero vocal panic, dry comedic pauses. Stability `0.68`, Similarity `0.82`, Style `0.25`.
- **Lines:** `A1..A6` (`53` expanded spoken words / `45` script tokens)

| Line ID | Shot | Frame Range (Window) | `[Delivery / Emotion]` | Script Text (Subtitles / Display) | Tokens / Spoken Words | Est. Dur (`@3.575 wps`) |
|---|---|---|---|---|---:|---:|
| **`A1`** | `SH005` | `f480–f569` (`89f / 2.97 s`) | `[calm procedural suspicion]` | `"Toh, kardus gede apaan tuh lo taruh di meja dosen?"` | `10` / **`10`** | `2.80 s` |
| **`A2`** | `SH007` | `f750–f873` (`123f / 4.10 s`) | `[dry matter-of-fact rule reminder]` | `"Inget aturan lab, Toh. Bawa minuman ke meja, denda 250RB."` | `10` / **`14`** | `3.92 s` |
| **`A3`** | `SH009` | `f1198–f1259` (`61f / 2.03 s`) | `[flat, squinting suspicion]` | `"Lo bisik-bisik sama siapa barusan, Toh?"` | `6` / **`6`** | `1.68 s` |
| **`A4`** | `SH011` | `f1465–f1559` (`94f / 3.13 s`) | `[ice-cold deadpan sarcasm]` | `"Wah. Kabel praktikum lo sekarang rasa es kopi susu ya?"` | `10` / **`10`** | `2.80 s` |
| **`A5`** | `SH012` | `f1675–f1739` (`64f / 2.13 s`) | `[unblinking bureaucratic logic]` | `"Yang nyelundupin ke meja lab emang siapa?"` | `7` / **`7`** | `1.96 s` |
| **`A6`** | `SH013` | `f1740–f1799` (`59f / 1.97 s`) | `[firm final stamp on desk slap]` | `"Denda 250RB!"` | `2` / **`6`** | `1.68 s` |

### Copy-Paste Ready Block — `arya` (ElevenLabs Studio)

```text
[A1 | f480-f569 | calm procedural suspicion]
Toh, kardus gede apaan tuh lo taruh di meja dosen?

[A2 | f750-f873 | dry matter-of-fact rule reminder]
Inget aturan lab, Toh. Bawa minuman ke meja, denda dua ratus lima puluh ribu.

[A3 | f1198-f1259 | flat, squinting suspicion]
Lo bisik-bisik sama siapa barusan, Toh?

[A4 | f1465-f1559 | ice-cold deadpan sarcasm]
Wah. Kabel praktikum lo sekarang rasa es kopi susu ya?

[A5 | f1675-f1739 | unblinking bureaucratic logic]
Yang nyelundupin ke meja lab emang siapa?

[A6 | f1740-f1799 | firm final stamp on desk slap]
Denda dua ratus lima puluh ribu!
```

---

## 4. Character Group 3 — `rara` (`CAST_PRESETS.rara`)

- **Role:** Mbak Rara — Mahasiswi & Kreator Konten Kampus (sharp, pragmatic bystander, deadpan roast)
- **ElevenLabs Voice Profile:** Young Indonesian female (`20–23 y/o`), crisp clear alto, dry observational timing, subtle amusement on the countdown and math roast. Stability `0.58`, Similarity `0.80`, Style `0.38`.
- **Lines:** `R1..R4` (`49` expanded spoken words / `38` script tokens)

| Line ID | Shot | Frame Range (Window) | `[Delivery / Emotion]` | Script Text (Subtitles / Display) | Tokens / Spoken Words | Est. Dur (`@3.575 wps`) |
|---|---|---|---|---|---:|---:|
| **`R1`** | `SH003` | `f210–f329` (`119f / 3.97 s`) | `[low cautionary warning]` | `"Toh, ada Mas Arya! Ketauan kopi, kena denda 250RB."` | `9` / **`13`** | `3.64 s` |
| **`R2`** | `SH008` | `f930–f1079` (`149f / 4.97 s`) | `[amused dry commentary]` | `"Mas Arya sih emang nggak liat, tapi Mpus Abu udah ngincer sedotan merahnya dari atas meja lab!"` | `17` / **`17`** | `4.76 s` |
| **`R3`** | `SH010` | `f1378–f1439` (`61f / 2.03 s`) | `[calm deadpan countdown]` | `"Tuh, kakinya udah siap... tiga, dua..."` | `6` / **`6`** | `1.68 s` |
| **`R4`** | `SH014` | `f1802–f1918` (`116f / 3.87 s`) | `[sharp deadpan math roast]` | `"Hemat 12RB, malah tekor 262RB. Jenius."` | `6` / **`13`** | `3.64 s` |

### Copy-Paste Ready Block — `rara` (ElevenLabs Studio)

```text
[R1 | f210-f329 | low cautionary warning]
Toh, ada Mas Arya! Ketauan kopi, kena denda dua ratus lima puluh ribu.

[R2 | f930-f1079 | amused dry commentary]
Mas Arya sih emang nggak liat, tapi Mpus Abu udah ngincer sedotan merahnya dari atas meja lab!

[R3 | f1378-f1439 | calm deadpan countdown]
Tuh, kakinya udah siap... tiga, dua...

[R4 | f1802-f1918 | sharp deadpan math roast]
Hemat dua belas ribu, malah tekor dua ratus enam puluh dua ribu. Jenius.
```

---

## 5. Non-Verbal SFX Cue Block — `abu` (`CAT_PRESETS.abu` — ZERO Spoken Words)

Per `SPEC.md` §4.4 and `engine/cast/cat.ts`, `abu` NEVER speaks human dialogue. All vocalizations are routed to `atelier-sound-lab` as non-verbal feline SFX synced to animation frames:

| Cue ID | Shot | Frame Range | Visible Trigger on `catDesk` `[2.36, 0.760, -2.65]` | `[SFX]` Direction |
|---|---|---|---|---|
| **`SFX-ABU-1`** | `SH001` | `f74–f86` | `abu` blinks slowly beside tipped `DrinkCup3D` | `[SFX: short smug feline purr-chirp]` |
| **`SFX-ABU-2`** | `SH008` | `f960–f990` | `abu` ears perk forward locking onto the red straw | `[SFX: soft curious cat trill / mrrp]` |
| **`SFX-ABU-3`** | `SH011` | `f1446–f1464` | `abu` 15 Hz paw strike (`f1446`) tips `DrinkCup3D`, then sits innocently | `[SFX: sharp paw thwack + cup clatter + coffee spill + innocent high meow]` |
| **`SFX-ABU-4`** | `SH015` | `f1990–f2025` | `abu` licks right paw cleanly beside the spilled cup | `[SFX: faint contented purr]` |

---

## 6. Chronological Timing & Budget Audit (`f0..f2069`)

Every `Est. Dur` below uses the uniform rate `220 / 61.54 = 3.5749 words/s` and passes `est_dur <= (fEnd - fStart) / 30.0 - 0.15` (`19/19 PASS`, `0` overflows):

| Order | Line ID | Cast ID (`1:1`) | Shot | Frame Span | Window (`s`) | Script Tokens | Spoken Words | Est. Dur (`s`) | Margin (`s`) | Budget Fit |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | `U1` | `bangUtoh` | `SH001` | `f4–f87` | `2.77 s` | `4` | `9` | `2.52 s` | `+0.25 s` | `<= 3.00 s` PASS |
| 2 | `U2` | `bangUtoh` | `SH002` | `f92–f208` | `3.87 s` | `13` | `13` | `3.64 s` | `+0.23 s` (`+0.26 s` incl.) | `<= 4.00 s` PASS |
| 3 | `R1` | `rara` | `SH003` | `f210–f329` | `3.97 s` | `9` | `13` | `3.64 s` | `+0.33 s` | `<= 4.00 s` PASS |
| 4 | `U3` | `bangUtoh` | `SH004` | `f330–f479` | `4.97 s` | `17` | `17` | `4.76 s` | `+0.21 s` | `<= 5.00 s` PASS |
| 5 | `A1` | `arya` | `SH005` | `f480–f569` | `2.97 s` | `10` | `10` | `2.80 s` | `+0.17 s` | `<= 3.00 s` PASS |
| 6 | `U4` | `bangUtoh` | `SH006` | `f570–f718` | `4.93 s` | `17` | `17` | `4.76 s` | `+0.18 s` | `<= 6.00 s` PASS |
| 7 | `A2` | `arya` | `SH007` | `f750–f873` | `4.10 s` | `10` | `14` | `3.92 s` | `+0.18 s` | `<= 6.00 s` PASS |
| 8 | `U5` | `bangUtoh` | `SH007` | `f874–f929` | `1.83 s` | `6` | `6` | `1.68 s` | `+0.15 s` | `<= 6.00 s` PASS |
| 9 | `R2` | `rara` | `SH008` | `f930–f1079` | `4.97 s` | `17` | `17` | `4.76 s` | `+0.21 s` | `<= 5.00 s` PASS |
| 10 | `U6` | `bangUtoh` | `SH009` | `f1080–f1197` | `3.90 s` | `13` | `13` | `3.64 s` | `+0.26 s` | `<= 6.00 s` PASS |
| 11 | `A3` | `arya` | `SH009` | `f1198–f1259` | `2.03 s` | `6` | `6` | `1.68 s` | `+0.35 s` | `<= 6.00 s` PASS |
| 12 | `U7` | `bangUtoh` | `SH010` | `f1260–f1377` | `3.90 s` | `13` | `13` | `3.64 s` | `+0.26 s` | `<= 6.00 s` PASS |
| 13 | `R3` | `rara` | `SH010` | `f1378–f1439` | `2.03 s` | `6` | `6` | `1.68 s` | `+0.35 s` | `<= 6.00 s` PASS |
| 14 | `A4` | `arya` | `SH011` | `f1465–f1559` | `3.13 s` | `10` | `10` | `2.80 s` | `+0.34 s` | `<= 4.00 s` PASS |
| 15 | `U8` | `bangUtoh` | `SH012` | `f1560–f1674` | `3.80 s` | `13` | `13` | `3.64 s` | `+0.16 s` | `<= 6.00 s` PASS |
| 16 | `A5` | `arya` | `SH012` | `f1675–f1739` | `2.13 s` | `7` | `7` | `1.96 s` | `+0.18 s` | `<= 6.00 s` PASS |
| 17 | `A6` | `arya` | `SH013` | `f1740–f1799` | `1.97 s` | `2` | `6` | `1.68 s` | `+0.29 s` | `<= 2.00 s` PASS |
| 18 | `R4` | `rara` | `SH014` | `f1802–f1918` | `3.87 s` | `6` | `13` | `3.64 s` | `+0.23 s` (`+0.26 s` incl.) | `<= 4.00 s` PASS |
| 19 | `U9` | `bangUtoh` | `SH015` | `f1920–f2068` | `4.93 s` | `17` | `17` | `4.76 s` | `+0.18 s` | `<= 5.00 s` PASS |
| **TOTAL** | **19 lines** | **`bangUtoh`/`arya`/`rara`** | **15 shots** | **`f0–f2069` (`2070f`)** | **Zero overlaps** | **`196`** | **`220`** | **`61.54 s`** | **All `>= +0.15 s`** | **`3.575 words/s` PASS** |
