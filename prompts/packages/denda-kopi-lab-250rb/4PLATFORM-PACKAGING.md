# 4-PLATFORM PACKAGING — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Channel Voice:** Bang Utoh (`@Bolohoutoh` · Kampung Rawa Sari RT 04) per `.claude/youtube/voice.md`, `prompts/HOOK_LIBRARY_4PLATFORM.md`, `.agents/youtube-skills/yt-package`, and `.agents/youtube-skills/yt-seo`  
> **Strict Lint Compliance:** **0 emojis** · **0 episode numbers** · **0 voting CTAs** · **YouTube Shorts title <= 40 characters** · **0 word overlap with thumbnail text**

---

## 1. Title & Thumbnail Pairing Audit (`yt-package`)

- **Locked Thumbnail Text (`THUMBNAIL-DIRECTION.md`):**
  - Headline: `KOPI 12RB` / `DENDA 250RB!`
  - Callout Pill: `GARA-GARA MPUS ABU`
  - Bottom Badges: `DENDA 250RB` / `KOPI 12RB`
- **Thumbnail Token Set (Excluded from Title):** `KOPI`, `12RB`, `DENDA`, `250RB`, `GARA-GARA`, `MPUS`, `ABU`

### Title Candidates (Zero Duplication, `<= 40` Characters)

| Rank | Title Candidate | Char Count | Word Overlap with Thumbnail | Notes |
|---|---|---:|---:|---|
| **1 (LOCKED)** | **`Niat Ngirit Malah Tekor 262RB di Lab!`** | **`37 / 40`** | **`0` words** | Concrete Rupiah payoff (`262RB`), fits mobile feed without truncation, zero all-caps spam, strong curiosity gap (`ngirit -> tekor`). |
| 2 | `Trik Kardus Kabel Berujung Rugi 262RB` | `37 / 40` | `0` words | Strong plot hook naming the decoy box, slightly less emotional contrast than `Niat Ngirit Malah Tekor`. |
| 3 | `Ngumpetin Minuman Pakai Kardus Mie?!` | `36 / 40` | `0` words | Punchy action premise, lacks the concrete Rupiah number hook. |

---

## 2. YouTube Shorts (`1080×1920`, `69.0 s`, 30 fps)

### 2.1 Locked Shorts Title
```text
Niat Ngirit Malah Tekor 262RB di Lab!
```
- **Exact Length:** `37` characters (`<= 40` mobile feed limit; `<= 60` desktop search limit).

### 2.2 Search-Facing Description (`yt-seo`)
```text
Komedi animasi kampus Bang Utoh soal nekat nyelundupin es kopi ke lab komputer berujung tekor 262RB.
Akal-akalan anak kos bawa minuman pakai kardus mie depan Mas Arya dan Mbak Rara malah digagalin kucing kampus.

Bang Utoh cuma pengin melek pas ngoding di Lab Komputer FIK 2.1 Kampung Rawa Sari RT 04, tapi aturan dilarang minum berhadiah sanksi berat bikin dia pakai cara licik. Sayangnya, di atas meja dosen udah ada si tabby abu-abu yang paling nggak bisa lihat sedotan merah nganggur.

Pemeran: Bang Utoh, Mas Arya, Mbak Rara, Mpus Abu.
Subscribe biar nggak ketinggalan kesialan Bang Utoh berikutnya di Kampung Rawa Sari RT 04.

#Shorts #AnimasiIndonesia #KomediKampus #BangUtoh #AnakKos #KucingUsil
```

### 2.3 Query Test (`yt-seo`)
1. `animasi komedi kampus bang utoh` — matched in Title (`Lab`) + Line 1 (`Komedi animasi kampus Bang Utoh`).
2. `aturan lab komputer bawa minuman` — matched in Line 1 (`lab komputer`) + Line 2 (`bawa minuman`).
3. `kucing usil di lab kampus` — matched in Line 2 (`kucing kampus`) + tags (`kucing usil`).

### 2.4 YouTube Tags (12 Tags, Zero Episode Numbers)
```text
animasi indonesia, komedi kampus, bang utoh, kampung rawa sari, anak kos, lab komputer, kucing abu, animasi lucu, cerita mahasiswa, shorts komedi, animasi 3d 2d, kesialan bang utoh
```

### 2.5 Pinned Comment (Non-Voting)
```text
Pernah ketahuan melanggar aturan ketat di lab atau kelas gara-gara benda receh? Ceritain momen paling apes versi kalian di bawah.
```

---

## 3. Instagram Reels (`1080×1920`, `4:5` Feed Cover `1080×1350`)

- **Cover & Safe-Zone Alignment:** Use the `4:5` crop (`y = 285..1635 px` of the 9:16 master thumbnail) so the headline, pill, curved arrow, red badges, `Bang Utoh`, `Mas Arya`, and `Mpus Abu` sit intact inside both the `4:5` feed preview and `3:4` profile grid.
- **Muted-Autoplay Readiness:** `SH001` (`f0–f89`) pairs the tipped amber `DrinkCup3D` with `DiegeticNote3D` (`DENDA LAB: Rp250.000`) and `SUB_STACK = 'label-above'` subtitles (`1485–1690 px`), readable without sound.

### 3.1 Reels Caption
```text
Niat ngirit 12RB di lab komputer, pulangnya malah tekor 262RB gara-gara si tabby abu.

Kadang masalahnya bukan ketahuan asisten lab, tapi ada kucing yang duduk santai di meja dosen. Follow dan nyalain notifikasi biar nggak ketinggalan cerita warga Kampung Rawa Sari RT 04 lainnya.

#ReelsIndonesia #AnimasiIndonesia #KomediKampus #AnakKos #BangUtoh #KucingAbu #MahasiswaTI #HumorHarian
```

### 3.2 Reels Pinned Comment (Non-Voting)
```text
Yang paling ngenes tuh Mas Arya nggak nyadar kotak kardusnya isi minuman, tapi Mpus Abu malah langsung ngincer sedotannya. Kalian pernah diusilin kucing di kampus juga?
```

---

## 4. TikTok (`1080×1920`, Pure Cinema — Zero Native Stickers or Text)

- **Overlay Policy:** Do NOT add native TikTok text stickers or boxes over the video; studio subtitles stay solely inside `SUB_STACK = 'label-above'` (`1485–1690 px`) and key visual info stays clear of `x >= 920 px` and `y > 1630 px`.

### 4.1 TikTok Caption (Conflict-First, Above Fold)
```text
Umpetin minuman dalam kardus mie di lab komputer, eh ketemu kucing yang hobi nyenggol. #AnimasiIndonesia #KomediKampus #BangUtoh #AnakKos #KucingUsil #FYP #CeritaMahasiswa
```

### 4.2 TikTok Pinned Comment (Non-Voting)
```text
Hitung-hitungan Mbak Rara di akhir nggak salah sih: hemat 12RB langsung melayang jadi 262RB. Siapa di sini yang sering ngantuk pas jam praktikum?
```

---

## 5. Facebook Reels (`1080×1920`, `4:5` Feed Crop Compatible)

- **Context Strategy (`HOOK_LIBRARY_4PLATFORM.md` §4):** Facebook Reels cold traffic benefits from a slightly clearer two-sentence setup naming the cardboard box trick, the strict lab assistant, and the cat culprit right at the top of the caption.

### 5.1 Facebook Reels Caption
```text
Bang Utoh nekat nyelundupin es kopi 12RB ke dalam kardus mie biar dikira kotak kabel praktikum di lab komputer. Asisten lab udah berhasil dikibulin, eh kucing kampus di meja dosen malah nyenggol gelasnya sampai tumpah dan kena sanksi 250RB.

Ikuti terus kisah kocak Bang Utoh, Mas Arya, dan Mbak Rara di Kampung Rawa Sari RT 04 dengan follow halaman ini.

#FacebookReels #AnimasiIndonesia #KomediKampus #BangUtoh #KucingKampus #AnakKos
```

### 5.2 Facebook Reels Pinned Comment (Non-Voting)
```text
Kalau ketemu kucing santai di meja dosen begini, mending pura-pura nggak lihat atau langsung ngaku sebelum kesenggol? Tulis pengalaman kalian di kolom komentar.
```

---

## 6. Cross-Platform Self-Lint Verification Table

| Lint Rule | Requirement | Result in This Document | Status |
|---|---|---|---|
| **Emoji Count** | `0` emojis anywhere (headers, tables, captions, tags, comments) | `0` emojis detected | **PASS** |
| **Series Numbering Count** | `0` numbering tokens (`hash+digit`, `EP+digit`, `Part+digit`, `Bagian+digit`) anywhere | `0` numbering tokens detected | **PASS** |
| **Voting CTA Count** | `0` A/B polls, team choices, or voting prompts anywhere | `0` voting prompts; all pinned comments ask open experience questions | **PASS** |
| **YouTube Shorts Title Length** | `<= 40` characters | `Niat Ngirit Malah Tekor 262RB di Lab!` = `37` chars | **PASS** |
| **Title-Thumbnail Duplication** | `0` repeated words between YT title and thumbnail copy | Title tokens `{Niat, Ngirit, Malah, Tekor, 262RB, di, Lab}` vs Thumbnail `{KOPI, 12RB, DENDA, 250RB, GARA-GARA, MPUS, ABU}` = `0` overlap | **PASS** |
| **Spoken Audio CTA Rule** | Subscribe/follow ask lives in caption/description only, never in VO | Confirmed against `ELEVENLABS-VO-SCRIPT.md` (`0` spoken CTAs) | **PASS** |
| **4-Platform Safe-Zone Pairing** | Matches `THUMBNAIL-DIRECTION.md` `9:16` & `4:5` coordinates (`x < 920 px`, `y = 295..1630 px`) | Verified across Shorts, IG Reels, TikTok, and FB Reels | **PASS** |
