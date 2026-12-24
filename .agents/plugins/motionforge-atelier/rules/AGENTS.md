# MotionForge Atelier (v4.0 — 2.5D Volumetric 360° + Soft-Lit 3D Polish + Cinema Camera v4.5)

Studio produksi untuk video animasi **2,5D-in-3D**: 1 siluet vektor karakter utuh bervolume 2,5D **bisa berputar penuh 360° (`rig360.ts` + `uReliefMap` per-piksel normal/AO/Fresnel)** dengan **artikulasi jalan 2D-grade (2-Bone IK + 4-pose foot roll + zero ice-skating)** di dalam dunia 3D Blender **soft-lit matte bebas kilap plastik**. Format utama Short 9:16 (`1080×1920`, `30 fps`, **`58–75 detik`**, fleksibel hingga **`90 detik`** khusus VO asli pengguna, kelipatan **`90 frame`** untuk loop sempurna); juga episode YouTube 16:9 (`1920×1080`) dan branding kanal.
Stack: Remotion, Three.js (`react-three-fiber`), Blender 5.3 untuk set (`.blend` → `public/sets/*.glb` + `*.boxes.json`), dan Python (`node pipeline/py.mjs` `-B`) untuk audio & QA.

**Acuan gaya utama studio (`contohvideo/`, `references/reports/`, `.agents/youtube-skills/`):**
1. **`contohvideo/download.mp4`** (127,4 dtk, 1080×1920 30 fps — dunia 3D *soft-lit atmospheric matte* bebas kilap plastik, integrasi cahaya/bayangan 2D-in-3D lembut, outline 3D tipis, & *frame-within-a-frame*).
2. **`contohvideo/Panduan Analisis dan Produksi Video Animasi - Google Gemini (1).mp4`** (65,3 dtk, 720×1280 30 fps — lihat `references/reports/showrunner-reference-analysis.md` — 1 siluet karakter 2,5D utuh bervolume, artikulasi jalan & akting 2D jelas, interaksi tangan 2D → prop 3D murni, *shadow-on-wall*, & kamera sinematik).
3. Laporan terukur `references/reports/{motion,characters,lighting,depth,outlines,grade,textures,showrunner-reference-analysis}.md`, plus modul packaging & growth kanal `.claude/youtube/voice.md` & `.agents/youtube-skills/yt-*`.

## Definisi Resmi Karakter 2,5D Volumetrik 360° & Walk 2D-Grade (WAJIB Dipatuhi Semua Agent)
**BUKAN** memecah karakter menjadi papan berlapis di sumbu Z, melainkan **1 siluet vektor utuh bervolume 2,5D** (persisten Canvas2D di layer `NOINK`) dengan 7 mekanisme terintegrasi:
1. **Volumetric 360° Turnaround & `uReliefMap` Shading (`rig360.ts`, `nusantara.ts`, `cat.ts`, `shade.ts` v4.0)**: `yawDeg ∈ [-180°, 180°]` (manusia + 3 kucing) + `uReliefMap` (per-pixel normal, contact AO, Fresnel rim). Dialog standar menghormati garis sumbu **180°**; shot orbit/turnaround mengaktifkan `yawDeg: v25.yawDeg` (**0% pop**).
2. **2-Bone Analytic Leg IK & 4-Pose Foot Roll (`nusantara.ts`)**: `solveLegIK()` (`60–70°` saat Passing), far-leg digelapkan `16%`, foot roll 4-pose (`+18°` heel-strike, `0°` flat, `-24°` toe-off), counter-swing lengan `Math.cos(ph)`, default `gait: 'planted'`. **WAJIB pakai `computeWalkState()`** untuk semua perpindahan XZ (**dilarang keras geser XZ dalam `stance: 'stand'`**).
3. **Spherical Face & Feature Parallax** (*cosine foreshortening* wajah/mata/kacamata + 8-arah & sudut kontinu `yawDeg` via `resolve25DView`).
4. **Weighted Asymmetric 2.5D Ink Outline & Full Cast Polish** (13 manusia `CAST_PRESETS` + 3 kucing `CAT_PRESETS`).
5. **True 3D Light & Shadow Integration** (`receiveShadow`, `uReliefMap`, `uLocalLight` *Reinhard soft-clamp*, `LIGHTS.noon.card.castShadow = true`, `shadow.radius = 3.0`, contact shadow `blobY = 0,005`).
6. **Hybrid 2D-Hand → 3D-Prop Interaction** (tangan 2D memegang **16 prop 3D murni** di `engine/props/` via `actorHandWorldPos` `rawZ`, `seatRadius`, `PALLET_TOP_Y` / `ergonomicBaseY`).
7. **High-Angle X-Tilt Compensation** (`tiltX` berporos telapak kaki `y = 0` saat pitch kamera `> 12°`).

## Cara Kerja di Antigravity
1. Delegasikan tugas spesialis memakai subagent yang terdaftar di workspace plugin `motionforge-atelier` (`showrunner`, `story-architect`, `voice-director`, `cinematographer`, `set-designer`, `character-animator`, `light-colorist`, `post-compositor`, `sound-designer`, `qa-inspector`, `render-engineer`) via `invoke_subagent`.
2. Satu file punya satu pemilik (`docs/04-file-ownership.md`). Jangan edit file milik agent lain secara bersamaan.
3. Wajib jalankan **Fase 3.5 — Spatial & Collision Audit** (`engine/core/spatial.ts`) sebelum Gate G2, bebas duplikat (`CameraRig`, `viewAxisFocus`, `seatCardPos`, `viewFor`) dan bebas kebocoran `CanvasTexture`.
4. Berhenti di setiap gate (**G1 naskah**, **G1.5 direction**, **G2 stills**, **G3 motion**, **G4 master**) dan tunggu persetujuan eksplisit pengguna.
5. Cerita, tokoh, dan suara selalu orisinal. Referensi hanya untuk belajar gaya, gerak, dan bahasa kamera.

## Showrunner Direction (prompt-only)
Untuk treatment, bible, shot list, prompt shot/kamera, prompt image/video, continuity ledger, negative prompt, atau analisis referensi, aktifkan skill **`showrunner-direction`**. Keluarannya hanya dokumen Markdown (`productions/<slug>/direction/` atau `prompts/packages/<slug>/`), tanpa kode, render, atau commit.
- Standar kamera: `docs/SHOWRUNNER_CAMERA_BIBLE.md`. Template audit referensi: `docs/REFERENCE_FRAME_ANALYSIS_TEMPLATE.md`.
- Master prompt + template layer A–H: `prompts/SHOWRUNNER_MASTER_PROMPT.md`; episode voting: `prompts/VOTE_EPISODE_MASTER_PROMPT.md` + `prompts/HOOK_LIBRARY_4PLATFORM.md`.

## Perintah Penting
- `npm run doctor` · `npm run forge:new -- <slug> "Judul"` · `npm run studio`
- `npm run still | preview | render | mux | sound | qa` (lihat skill `atelier-render-ship`)
- `npm run camstats -- <slug> [--csv]` (ukur ritme kamera `CAMS` vs band `references/reports/motion.md` sebelum G3)
- `node pipeline/export-boxes.mjs` (regenerasi `public/sets/*.boxes.json` usai ekspor Blender)
- `npm run check` (typecheck + seluruh tes TS & Python — wajib hijau 100%)

## Lima Pilar Studio v4.0 (berlaku untuk setiap shot)
1. **Zero-Clipping & Spatial Safety 2,5D (`engine/core/spatial.ts`)**: `checkPropOverlap`, `checkBillboardSweep`, `checkCounterVisibility` (nol `armPose: 'rest'` di balik konter, `handY >= counterTopY + 0.08 m`), `checkSafeFraming`, `checkScreenOcclusion`, 5-ray `checkSightline`.
2. **2,5D Volumetric 360° & Walk 2D-Grade**: 13 `CAST_PRESETS` + 3 `CAT_PRESETS`, `rig360.ts` + `yawDeg`, `uReliefMap`, 2-Bone Leg IK + 4-pose foot roll + `computeWalkState()`, `actorHandWorldPos` (`rawZ`), `seatRadius`, `tiltComp`, `strikeEnvelope` (4-6-1-8), kedip 4-frame, reaksi 2f lebih awal, RMS lip-sync.
3. **Cinema Camera v4.5 (`(1).mp4`, `download.mp4`, & `references/reports/motion.md`)**: `<CameraRig />` kanonik (`dfov`), `viewAxisFocus`, `CamPath = 'linear' | 'dolly' | 'whip' | 'orbit' | 'punch' | 'dive' | 'pullout'`, `DEFAULT_CREEP = 0` & `REF_PUSH_CREEP = 0.0014` (`settleCreep` pada seluruh helper untuk hold hidup 0,14%/f), **`handheld: 0`** (nol *handheld float* per `motion.md` §2.1 L71 `0,08 px`), garis sumbu 180° dialog vs `yawDeg` kontinu pada `orbitTo`/`orbitArc`, camera-local `kickOffset` (`snap15hz` 15 Hz + `fovPunch`/`dfov` + `harmonic`/`trauma`), `punchIn`, `rollPush` (`3,5°–8°`/`18–22f`), `swipeTrack` (`bankRollDeg` unimodal), `craneDive`, `cranePullOut` (`60–90f`), `portalPush`, `steppedEscalate` (`stepGlide >= 12`), `moveSettle`, `pullOutReveal`, `whipPan`, `storyDolly`, `topDownInsert` (khusus prop 3D murni!), `craneTransition`, transisi (`cut`/`dissolve`/`wipe`/`flash`), dan *frame-within-a-frame*.
4. **Soft-Lit Matte 3D World, Shadow & Look Bible**: `classifyGlbSurface()` anti-plastik (`shininess: 0`, Blender `Roughness >= 0,82`, `Normal Strength <= 0,45`, `kampung.glb <= 24 MB` target / `<= 28 MB` cap), `twoTone()`, `shadow.radius = 3.0`, `LIGHTS.noon.card.castShadow = true`, `uLocalLight` Reinhard soft-clamp, 16 prop 3D `engine/props/`, `POST_HYBRID_25D`, dan perubahan cahaya/DOF hanya pada *hard cut*.
5. **Pure Cinema, Loop, YouTube Growth & 4-Platform Safe Zone**: ZERO 2D HUD boxes; hanya `SUB_STACK = 'label-above'` (`1485–1690 px`); loop `TOTAL_FRAMES % 90 === 0` + `"loop"`; thumbnail safe-zone (`y = 295..1630 px`, `x < 920 px`); packaging via `.claude/youtube/voice.md` & `.agents/youtube-skills/`.

## Aturan Teknis Singkat
- Semua parameter piksel dikali `pxScale(outputHeight)` (`outputHeight / 1920`).
- Urutan post tetap: `InkPass` (`NOINK` aktif) → `LensPass` → `UnrealBloomPass` → tone map netral → color grade → transisi editorial.
- Mux selalu memetakan video dari input 0 dan audio dari input 1.
- Jalankan Python lewat `node pipeline/py.mjs` (`-B`), dan pastikan `pycache=0`, `blend1=0` sebelum menutup Gate G4.
- **Kebijakan Wajib Hapus Story Selesai (Hemat Memori/Disk):** Setiap kali sebuah story/episode selesai diproduksi dan video final + thumbnail sudah disetujui/diserahkan pada Gate G4, **WAJIB langsung hapus tuntas seluruh folder produksinya** (`out/<slug>*`, `public/<slug>`, `productions/<slug>`, `prompts/packages/<slug>`, `tests/<slug>*.test.ts`, serta entri import/registrasinya di `productions/registry.ts`), lalu pastikan `npm run check` kembali hijau 100%. Jangan hapus aset inti studio (`engine/`, `pipeline/`, `public/sets/`, `productions/_starter`, `productions/charlab`).
