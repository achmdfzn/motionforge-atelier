# Brief Produksi — EP06 (`ep06-lelang-laptop-utoh`)

- **Judul 4-Platform (`title.py` 100/100, 39 karakter):** `"Lelang Laptop 320RB, Malah Ditawar 5RB?"`
- **Teks Thumbnail Safe-Zone (`y = 295..1630 px`, `x < 920 px`):** `GADAI DI WARKOP!` *(0% duplikasi kata dengan judul)*
- **Kontinuitas Canon:** Sekuel langsung **EP05 (`ep05-parkir-gratis-utoh`)** melalui jalur voting **`JUAL LAPTOP`** — utang Bang Utoh menumpuk jadi **`Rp 320.000`** (`120RB` Bakmie Tio + `200RB` Denda Pungli Kas RT 04 dari Pak Budi), dengan tenggat besok jam 12.00 siang.
- **Lokasi:** `WarkopSet` (`public/sets/warkop.glb`, `lightId="noon"`) — Warkop Ngoding 24 Jam Bu Siti.
- **Format Master:** 9:16 vertikal (`1080×1920`, `30 fps`), tepat **`60,0 detik` (`1800 frame = 20 × 90f`)**, *seamless hard-cut loop* `f1785 → f0` (`EP06_LOOP_CUT_FRAME = 1785`).
- **Cast Resmi (`engine/cast/`):**
  - Manusia (`<ActorBillboard />`): `bangUtoh` (pelelang laptop panik), `buSiti` (penawar #1, 50RB buat talenan bakwan), `dimas` *(debut resmi! penawar #2, 100RB + bonus skripsi)*, `arya` *(debut resmi! kanon **botak + peci**, `hatPop`, penawar #3 minus 50RB)*, `ebot` (pencatat papan lelang deadpan).
  - Kucing (`<CatBillboard />` wajib): `oyen` (duduk di `WARKOP_SPOTS.catTable`, mendorong uang `5RB` + 2 ikan asin sambil slow-blink).
- **Prop Diegetik 3D (`NOINK`, ZERO 2D HUD):**
  - `Laptop3D` di meja kiri (`WARKOP_SPOTS.laptopTable`, layar berubah ke `1  mmmmmmmmmmmeeeeeeeeeeeeeee|` saat dicek Mas Arya).
  - `PapanLelang3D` (`BoxSign3D` / `DiegeticNote3D`, memperbarui angka `300RB → 50RB → 100RB → -50RB → 5RB!`).
  - `Uang5RB3D` + `IkanAsin3D` di meja dekat Si Oyen.
  - `SuratDeadline3D` (`DEADLINE BESOK 12.00 · 320RB`).
  - **3 Papan Pilihan Penonton Diegetik 3D (`BoxSign3D` `NOINK`)** di detik 50–60 (`f1500–1800`) pada safe-zone 4 platform (`x: 8%–78%`, `y: 44%–73%`):
    - **A · LEPAS KE OYEN (5RB)**
    - **B · NGAMEN BARENG EBOT**
    - **C · BALIK KE BAKMIE**
- **Distribusi 4 Platform & Voting EP07:** YouTube Shorts, Instagram Reels, Facebook Reels, TikTok (`UPLOAD.md`) — penonton menentukan nasib Bang Utoh di EP07 lewat kolom komentar (`A`, `B`, atau `C`).
