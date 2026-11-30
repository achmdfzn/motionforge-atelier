# Naskah EP06 — "Lelang Laptop 320RB, Malah Ditawar 5RB?"

- **Format:** 9:16 · `1080×1920` · `30 fps` · **`60,0 detik` (`1800 frame = 20 × 90f`)**, *seamless hard-cut loop* `f1785 → f0`.
- **Total Kata:** **158 kata dialog manusia** + **1 meong cuek `oyen`** (**159 token total**) — tempo **`2,3–3,9 kata/dtk`** + jeda komedi fisik & *reveal* pilihan penonton.
- **Aritmetika Lelang 100% Konsisten:**
  - Target Utang EP05: **`320RB`**
  - Harga Buka Utoh: **`300RB`**
  - Tawaran Bu Siti: **`50RB`** *(buat talenan bakwan)*
  - Tawaran Bang Dimas: **`100RB`** *(asal bonus skripsi)*
  - Audit Mas Arya: **`-50RB`** *(layar masih `mmmmmeeee` bekas Oyen EP02)*
  - Tawaran Si Oyen: **`5RB` + `2 Ikan Asin`**

---

## Tabel 8 Beat (14 Baris Dialog Manusia + 1 Meong Si Oyen)

| Beat & Waktu | Frame | ID & Tokoh | Dialog Persis | Akting & Prop Diegetik 3D (`NOINK`) |
|---|---|---|---|---|
| **B1 · Hook Mid-Action**<br>`0,0–3,5 dtk` | `f0–105` | **`U1` Bang Utoh** (12k) | "Utang tiga ratus dua puluh ribu! Lelang laptop, mulai tiga ratus ribu!" | Frame 0 langsung menggebrak `Laptop3D` ke meja (`PLAK!` + `strikeEnvelope` + `kickOffset snap15hz`). `moveSettle` ke medium Utoh (`strain` → `focus`). |
| **B2 · Eskalasi #1: Bu Siti**<br>`3,5–12,0 dtk` | `f105–360` | **`S1` Bu Siti** (13k)<br>**`U2` Bang Utoh** (8k) | **S1:** "Lima puluh ribu, To! Lumayan buat talenan bakwan, kemarin aja digeplak gak rusak!"<br>**U2:** "Bu, ini laptop anak IT, bukan talenan gorengan!" | Bu Siti di `counterKeeper` (`ergonomicBaseY: 0.44`, `sodet` `front: true`, `smug`). `PapanLelang3D` Ebot menampilkan `BID #1: 50RB`. Utoh `shock` (`hatPop`). |
| **B3 · Eskalasi #2: Debut Bang Dimas**<br>`12,0–21,0 dtk` | `f360–630` | **`D1` Bang Dimas** (16k)<br>**`E1` Ebot** (11k) | **D1:** "Gue berani seratus ribu deh, Bang! Asal di dalamnya udah ada file skripsi tinggal ganti nama!"<br>**E1:** "Penawaran tertinggi sementara seratus ribu. Masih kurang dua ratus dua puluh." | Debut `dimas` di `rightTableSeat` (`cap`, `esteh` `front: true`, `smug`). `PapanLelang3D` berubah ke `BID #2: 100RB · KURANG 220RB`. |
| **B4 · Eskalasi #3: Debut Mas Arya (Botak + Peci)**<br>`21,0–33,0 dtk` | `f630–990` | **`A1` Mas Arya** (15k)<br>**`A2` Mas Arya** (10k)<br>**`U3` Bang Utoh** (7k) | **A1:** "Bentar, sini gue cek dulu speknya… Lho?! Kok isinya cuma huruf m sama e doang?!"<br>**A2:** "Gue tawar minus lima puluh ribu, ini mah beli masalah!"<br>**U3:** "Ya ampun, bekas Si Oyen belum kehapus!" | Debut `arya` (**bald + peci**, `book`) berjalan `gait: 'planted'` dari kiri utuh → cek layar `1  mmmmmmmeeeee|` → **peci `hatPop` tinggi** (ekspresi `shock` → `skeptical`). `PapanLelang3D` berubah ke `BID #3: -50RB!`. |
| **B5 · Twist Final: Penawar Rahasia (Si Oyen)**<br>`33,0–43,0 dtk` | `f990–1290` | **`E2` Ebot** (6k)<br>**`O1` Si Oyen** (1k)<br>**`U4` Bang Utoh** (15k) | **E2:** "Tunggu, To… ada penawar terakhir nih."<br>**O1:** *[meong cuek]* "Meong."<br>**U4:** "Lima ribu sama ikan asin?! Yen, lo mau beli laptop gue apa bikin nasi kucing?!" | Si Oyen di `catTable` (`<CatBillboard />`) melakukan `pawRaise` mendorong `DiegeticNote_5RB` + `2 IkanAsin3D` di atas meja kiri (`z <= 0.58`) dengan slow-blink 14f, lalu menurunkan cakar mulus. `PapanLelang3D`: `FINAL: 5RB! + 2 IKAN ASIN OYEN`. |
| **B6 · Tekanan Deadline**<br>`43,0–50,0 dtk` | `f1290–1500` | **`E3` Ebot** (16k)<br>**`U5` Bang Utoh** (6k) | **E3:** "Kata Pak RT tenggat denda besok jam dua belas siang. Kalau gak lunas, motor kosan disita."<br>**U5:** "Hah?! Gue udah buntu beneran nih!" | Ebot memegang tepi kiri-kanan `SuratDeadline3D` (`DEADLINE BESOK 12.00 · UTANG 320RB`) dengan `front: true`. `steppedEscalate` ke wajah Utoh (`nervous` + `fx: 'sweat'`). |
| **B7 · Interactive Choice ("Biar Penonton yang Nentuin!")**<br>`50,0–58,4 dtk` | `f1500–1752` | **`U6` Bang Utoh** (19k) | **U6:** "Nasib gue di tangan kalian! Komen A lepas ke Oyen, B ngamen bareng Ebot, atau C balik ke Bakmie!" | Kamera `storyDolly` mundur menempatkan Utoh & Oyen di bagian atas. Muncul **3 Papan Pilihan Diegetik 3D (`BoxSign3D` `NOINK`)** via `springPop` di safe-zone 4 platform (`A`, `B`, `C`). |
| **B8 · CTA & Seamless Loop**<br>`58,4–60,0 dtk` | `f1752–1800` | **`U7` Bang Utoh** (4k) | **U7:** "Suara terbanyak tayang besok!"<br>*[15f hening tanpa subtitle `f1785–1799` → hard-cut ke f0]* | Utoh, papan lelang, layar laptop, dan prop Oyen bertransisi mulus tanpa pop ke pose & state Frame 0 (`f1799 === f0`). |
