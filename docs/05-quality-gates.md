# 05. Gate mutu (Atelier v4.0 — 2.5D Volumetric 360° + Soft-Lit 3D Polish)

## G1 Naskah
- Semua fakta punya sumber yang bisa dibuka.
- Jumlah kata menghasilkan **`58–75 detik`** untuk Short 9:16 (fleksibel hingga **`90 detik`** khusus rekaman VO asli pengguna, kelipatan **`90 frame`** agar loop matematis & audio seamless; ritme `3,5–3,8 kata/detik`).
- Ada hook, titik patah, eskalasi visual, callback loop, serta rencana thumbnail 4-platform (`y = 295..1630 px`, `x < 920 px`).

## G1.5 Direction (paket Showrunner Direction, prompt-only)
- `16-prompt-quality-report.md` tanpa satu pun item **Fail** (checklist di `prompts/SHOWRUNNER_MASTER_PROMPT.md` §6). Item
  **Unverified** wajib disebut ke pengguna.
- Setiap shot memakai template kamera lengkap (`docs/SHOWRUNNER_CAMERA_BIBLE.md` §10): satu gerak utama, alasan naratif,
  awal → pendaratan → hold, transisi yang dijelaskan.
- Continuity ledger lengkap: identitas, kostum, prop, arah cahaya, arah layar, dan sisi sumbu 180° konsisten.
- Temuan referensi berlabel Observed / Measured / Inferred / Unknown, dan tidak ada konten referensi yang disalin.
- Durasi ditandai *estimasi* atau *terukur* (dari `words.json`).

## G2 Stills (setelah Fase 3.5 Spatial & Rig360 Audit 2,5D)
- **Auto-Reject Gate G2** jika ada 1 saja pelanggaran `engine/core/spatial.ts` atau standar visual v4.0:
  - `checkPropOverlap` gagal (prop dempet/nembus atau bentrok prop GLB bawaan).
  - `checkBillboardSweep` gagal (termasuk profil bertingkat & bidang miring 3D `tiltX` pada sudut `yaw` kamera aktif; tokoh duduk wajib pakai kursi tunggal + `seatRadius`).
  - `checkCounterVisibility` gagal (termasuk proyeksi perspektif kamera rendah; dada atas, bahu, & lengan wajib tampak `≥ 0,32 m` di atas konter; **dilarang `armPose: 'rest'` di balik konter** — semua `handY >= counterTopY + 0,08 m`).
  - `checkSafeFraming` / `checkScreenOcclusion` gagal (wajah/telinga/papan penting terpotong atau tertutup prop depan, atau masuk zona subtitle `SUB_STACK = 'label-above'` `1485–1690 px`).
  - `checkSightline` (*5-ray face cone*, filter kaca otomatis) menemukan tiang/dandang/uap/kabel menghalangi wajah tanpa `hideNames`.
  - **Kilap plastik pada permukaan matte** (aspal, tembok, kayu, paving, rumput, trotoar, palet): wajib `classifyGlbSurface` matte (`shininess: 0`), Blender `Roughness >= 0,82`, `Normal Strength <= 0,45`, `shadow.radius = 3.0`, dan **`kampung.glb <= 24 MB` target / `<= 28 MB` cap**.
  - **Duplikasi helper / kebocoran VRAM**: dilarang menduplikasi `<CameraRig />`, `viewAxisFocus`, `seatCardPos`, `viewFor`, atau membiarkan `CanvasTexture` dinamis tanpa `.dispose()`.
- Tidak ada karakter atau benda melayang, nol over-bloom (berkat `uLocalLight` Reinhard soft-clamp + headroom `cardShade`), `uReliefMap` memberi volume alami saat `yawDeg` aktif, dan `LIGHTS.noon.card.castShadow = true` memberi bayangan jatuh lembut.
- **ZERO 2D HUD boxes/banners**: hanya subtitle bawah `SUB_STACK = 'label-above'` bebas mulut dan transisi shot yang diperbolehkan.
- Skor QA visual: **setiap skor < 5 wajib diperbaiki sebelum gate lulus; > 2 skor < 5 = stop & kembali ke fase pemilik**; `npm run check` hijau 100%.

## G3 Motion
- **2.5D Volumetric 360° & Walk 2D-Grade (`rig360.ts`, `nusantara.ts`, `cat.ts` v4.0 — ZERO Ice-Skating!)**:
  - **DILARANG karakter bergeser XZ dalam `stance: 'stand'`!** Semua pergerakan horizontal wajib memakai **`computeWalkState()`** + **`gait: 'planted'`** (default manusia & kucing).
  - Shot orbit/turnaround wajib meneruskan `yawDeg: v25.yawDeg` agar putaran `-180°..+180°` berjalan mulus (0% lompat sudut/view-pop, ransel/topi/telinga/ekor Z-sorted rapi, `backThreeQuarter` kucing proporsional).
  - Verifikasi 4-pose berjalan: 2-Bone Analytic Leg IK (lutut menekuk alami `60–70°` di Passing), far-leg digelapkan `16%`, foot roll 4-pose (`+18°` heel-strike, `0°` flat, `-24°` toe-off), counter-swing lengan `Math.cos(ph)`, contact shadow dinamis (`blobY = 0,005`), dan `strideBlend` ease-out mulus saat berhenti.
- **Cinema Camera v4.5 (`(1).mp4`, `download.mp4`, & `references/reports/motion.md`)**: tolak *slow zoom* monoton & *handheld sway* sintetis pada hold dialog; gunakan hold mantap (`DEFAULT_CREEP = 0`) atau `REF_PUSH_CREEP = 0.0014` (`settleCreep`) pada beat tensi, **`handheld: 0`** (nol *handheld float* per `motion.md` §2.1 L71 `0,08 px`), sumbu 180° konsisten pada cut dialog, `CamPath = 'linear' | 'dolly' | 'whip' | 'orbit' | 'punch' | 'dive' | 'pullout'`, dan gerak 3D bermotivasi (`punchIn`, `rollPush` `3,5°–8°`/`18–22f`, `swipeTrack`, `craneDive`, `cranePullOut` `60–90f`, `portalPush`, `steppedEscalate` `stepGlide >= 12`, `moveSettle`, `pullOutReveal`, `whipPan`, analitis `orbitTo`/`orbitArc`, `storyDolly`, `topDownInsert` khusus prop 3D murni, `craneTransition`).
- **Ritme kamera terukur:** lampirkan tabel `npm run camstats -- <slug>`. Nilai LOW/HIGH di luar band referensi
  (`motion.md`) adalah peringatan, bukan auto-reject. Setiap penyimpangan butuh alasan cerita yang tertulis di `shots.ts`.
- Tidak ada frame benar-benar beku lebih dari 12 frame (**kamera diam dengan akting hidup** — kedip, lip-sync RMS, napas, uap, pulsa layar — adalah valid dan diharapkan!).
- Reaksi visual mendarat 2 frame (0–3f) sebelum kata pemicunya (`reactionFrame`).
- `strikeEnvelope` (4f wind-up → 6f hold → 1f strike → 8f follow) + camera-local `KICKS` (`snap15hz` 15 Hz / `harmonic` / `trauma` + `fovPunch`/`dfov`) pada benturan; `flash` 4f pada pergantian realitas.
- Nol flicker stance/lengan 1-frame, dan loop Short mulus (`TOTAL_FRAMES % 90 === 0`, kamera & pose akhir = `f0`).

## G4 Master
- `npm run qa` lulus: `0` frame hitam, `0` bagian beku, target master `-16,0 LUFS` / `TP ≤ -1,5 dBTP` (band lulus QA `-17` s/d `-13 LUFS`, `TP ≤ -1,0 dBTP`), loop audio (`events.json` `"loop"`) bersih tanpa klik.
- `npm run check` lulus 100%, `pycache=0`, `blend1=0`, ukuran file wajar (tanpa film grain), thumbnail 4-platform safe-zone (`y = 295..1630 px`, `x < 920 px`) siap, file intermediate sampah sudah dibersihkan.
- Pengguna menyetujui hasil akhir.

## Jebakan keterbacaan yang harus dicek tiap prop & shot baru
- Ayunan dengan satu tali terbaca seperti orang tergantung — pakai dua tali.
- Prop terlalu dekat lensa (< ~0,6 m tanpa maksud macro) menjadi gumpalan besar terpotong.
- Semak terpotong tepi frame terbaca seperti bola hijau.
- Bendera dengan warna dan simbol tertentu bisa tak sengaja menyerupai bendera negara lain.
- Papan bertulisan yang kena cahaya samping jadi abu-abu — beri material unlit `NOINK`.
- Penjaga di balik konter berdiri di `y = 0` tampak seperti kepala terpenggal — wajib pakai `SpotMeta.ergonomicBaseY` dan verifikasi `checkCounterVisibility`.
