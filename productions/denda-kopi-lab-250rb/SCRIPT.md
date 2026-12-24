# Naskah & Timing Aktual — `denda-kopi-lab-250rb`

- **Format:** 9:16 · `1080×1920` · `30 fps` · **`2700` frame (`90.00 s`, `2700 % 90 === 0`)**
- **Aturan Visual:** ZERO kotak HUD/banner 2D. Teks 2D hanya `SUB_STACK = 'label-above'` (`y = 1485..1690 px`) dan transisi shot.
- **Sumber Suara:** Rekaman ElevenLabs asli (`bangUtoh.mp3`, `arya.mp3`, `rara.mp3`) + SFX kucing non-verbal `audio/abu_meow_neg3st.wav` (`oyen.wav` `-3st`).

---

## Cast Sheet & Suara
| Tokoh | Preset | Peran | Sumber Suara |
|---|---|---|---|
| Bang Utoh | `bangUtoh` | Mahasiswa S1 TI (penyelundup kopi) | `voice/raw/bangUtoh.mp3` (`U1..U9`) |
| Mas Arya | `arya` | Asisten Lab (deadpan prosedural) | `voice/raw/arya.mp3` (`A1..A6`) |
| Mbak Rara | `rara` | Mahasiswi pengamat (roast kalkulasi) | `voice/raw/rara.mp3` (`R1..R4`) |
| Mpus Abu | `abu` | Kucing lab (non-verbal 2D) | `audio/abu_meow_neg3st.wav` (`SFX-ABU-1..4`) |

---

## Tabel Beat & Timing VO Terukur (`f0..f2699`)

| Beat / Shot | Frame Shot | Line ID | Speaker | Frame Line (`start..end`, margin) | Teks Subtitle |
|---|---:|---|---|---:|---|
| **B01 · Hook: Consequence First** (`SH001`) | `0..102` | `U1` | `bangUtoh` | `f3..f95` (`+7f`) | `"Kopi 12RB, denda 250RB?!"` |
| **B01 · Hook SFX** (`SH001`) | `0..102` | `SFX-ABU-1` | `abu` | `f78..f100` (`+2f`) | `[SFX: smug purr-meow beside tipped cup]` |
| **B02 · Flashback Sneak-In** (`SH002`) | `102..288` | `U2` | `bangUtoh` | `f105..f284` (`+4f`) | `"Lab emang haram minuman, tapi ngantuk ngoding cuma mempan dilawan es kopi dingin!"` |
| **B03 · Rara's Warning** (`SH003`) | `288..477` | `R1` | `rara` | `f292..f472` (`+5f`) | `"Toh, ada Mas Arya! Ketauan kopi, kena denda 250RB."` |
| **B04 · Decoy Boast & Approach** (`SH004`) | `477..703` | `U3` | `bangUtoh` | `f481..f699` (`+4f`) | `"Santai aja, Ra! Gue umpetin di dalem kardus mie ini, dijamin Mas Arya ngira ini kotak kabel!"` |
| **B05 · Box Set on Desk** (`SH005`) | `703..826` | `A1` | `arya` | `f707..f821` (`+5f`) | `"Toh, kardus gede apaan tuh lo taruh di meja dosen?"` |
| **B06 · Secret Pull-Out & Sip** (`SH006`) | `826..1012` | `U4` | `bangUtoh` | `f829..f1001` (`+11f`) | `"Cuma kabel praktikum buat tugas nanti, Mas! Baru aja gue ambil dari gudang lab bawah, aman kok!"` |
| **B07 · Cup Hidden & Rule Lecture** (`SH007`) | `1012..1267` | `A2` | `arya` | `f1015..f1192` | `"Inget aturan lab, Toh. Bawa minuman ke meja, denda 250RB."` |
| **B07 · Cup Hidden & Rule Lecture** (`SH007`) | `1012..1267` | `U5` | `bangUtoh` | `f1194..f1263` (`+4f`) | `"Siap, Mas! Meja lab aman bersih!"` |
| **B08 · Abu Locks Onto the Straw** (`SH008`) | `1267..1447` | `R2` | `rara` | `f1270..f1442` (`+5f`) | `"Mas Arya sih emang nggak liat, tapi Mpus Abu udah ngincer sedotan merahnya dari atas meja lab!"` |
| **B08 · Cat Cue** (`SH008`) | `1267..1447` | `SFX-ABU-2` | `abu` | `f1300..f1322` | `[SFX: curious cat trill locking onto straw]` |
| **B09 · Secret Panic Warning** (`SH009`) | `1447..1652` | `U6` | `bangUtoh` | `f1450..f1584` | `"Heh Mpus, awas ya! Itu bukan mainan buat lo, jangan deket-deket ke situ!"` |
| **B09 · Secret Panic Warning** (`SH009`) | `1447..1652` | `A3` | `arya` | `f1586..f1648` (`+4f`) | `"Lo bisik-bisik sama siapa barusan, Toh?"` |
| **B10 · Tension Push & Paw Wind-Up** (`SH010`) | `1652..1908` | `U7` | `bangUtoh` | `f1654..f1766` | `"Eh nggak, Mas! Cuma nyemangatin si kucing biar nggak tidur terus di meja!"` |
| **B10 · Tension Push & Paw Wind-Up** (`SH010`) | `1652..1908` | `R3` | `rara` | `f1767..f1904` (`+4f`) | `"Tuh, kakinya udah siap... tiga, dua..."` |
| **B11 · 15 Hz Paw Strike & Spill** (`SH011`) | `1908..2046` | `SFX-ABU-3` | `abu` | `f1914..f1936` | `[SFX: innocent meow after 15Hz paw strike]` |
| **B11 · 15 Hz Paw Strike & Spill** (`SH011`) | `1908..2046` | `A4` | `arya` | `f1920..f2036` (`+10f`) | `"Wah. Kabel praktikum lo sekarang rasa es kopi susu ya?"` |
| **B12 · Fine Drawn & Excuse Refuted** (`SH012`) | `2046..2259` | `U8` | `bangUtoh` | `f2049..f2190` | `"Bentar Mas, yang nyenggol kan Mpus Abu! Masa gue juga yang bayar dendanya?!"` |
| **B12 · Fine Drawn & Excuse Refuted** (`SH012`) | `2046..2259` | `A5` | `arya` | `f2193..f2255` (`+4f`) | `"Yang nyelundupin ke meja lab emang siapa?"` |
| **B13 · Fine Slap & Phone3D Draw** (`SH013`) | `2259..2319` | `A6` | `arya` | `f2262..f2313` (`+6f`) | `"Denda 250RB!"` |
| **B14 · Math Roast & Box Grab** (`SH014`) | `2319..2509` | `R4` | `rara` | `f2322..f2504` (`+5f`) | `"Hemat 12RB, malah tekor 262RB. Jenius."` |
| **B15 · Loop Convergence** (`SH015`) | `2509..2700` | `U9` | `bangUtoh` | `f2513..f2693` (`+7f`) | `"Jatah uang makan seminggu anak kos langsung ludes tak bersisa di atas meja lab ini cuma gara-gara..."` |
| **B15 · Loop Cat Cue** (`SH015`) | `2509..2700` | `SFX-ABU-4` | `abu` | `f2585..f2607` | `[SFX: faint contented purr-meow beside spilled cup]` |
