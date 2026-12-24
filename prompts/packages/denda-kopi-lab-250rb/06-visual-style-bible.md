# 06. Visual Style Bible — `denda-kopi-lab-250rb`

> **Look Standard:** Atelier v4.0 — 2.5D Volumetric 360° Characters + Soft-Lit Matte 3D World (`docs/06-look-bible.md`)  
> **Post Pipeline:** `POST_HYBRID_25D` (`engine/post/PostStack.tsx`) · **Lighting:** `indoorLight(LIGHTS.noon)` (`engine/sets/index.ts`, `engine/stage/lights.ts`)  
> **Reference Lineage:** `contohvideo/download.mp4` (soft-lit atmospheric matte 3D polish, thin world ink) & `contohvideo/(1).mp4` (whole 2.5D silhouette, 2D→3D prop interaction, crisp readability).

---

## 1. Palette Architecture (Neutral Base vs Story Color)

Following `references/reports/showrunner-reference-analysis.md` (§H.1) and `SPEC.md §3`:
- **Neutral World Base (`KampusSet`):**
  - Matte warm ivory/cream plaster walls, cool slate-grey PC cases & desk frames, soft natural oak `KP2_LectDesk` (`y = 0.76 m`), muted whiteboard off-white, and soft blue-violet ambient shadows (`LIGHTS.noon.tone.shade = [0.76, 0.70, 0.84]` — never muddy brown, never crushed black).
  - Cast wardrobes sit cleanly inside cool navy/indigo/teal/denim tones (`#24355c` Bang Utoh, `#293d6a` Mas Arya, `#3b9f94`/`#4a77cb` Mbak Rara, `#9399a6` silver-grey Mpus Abu) so **none** of the actors' clothing competes with the story color.
- **Saturated Story Color (Exclusively Marks the Conflict & Consequence):**
  - **Iced-Coffee Amber-Orange (`#E68A2E`) + Red Straw (`#E5534B`):** Marks the contraband `DrinkCup3D` (coffee cup + spilled focus).
  - **Penalty Warning Crimson (`#D9383A`):** Marks `BoxSign3D` (`DILARANG MINUM / DENDA 250RB`), `DiegeticNote3D` (`DENDA LAB: Rp250.000` border/stamp), `KardusMie3D` warning stripe, and the thumbnail penalty badges.
  - **Gold Highlight (`#FFF270 → #FFD833 → #F2A911`):** Reserved for thumbnail headline/arrow accents (`ShortsThumbnailsProduction.tsx`) and subtle `Peci`/Batik/denim trim—never flooded across set walls.

---

## 2. Materials & Anti-Plastic Policy (`GlbSet.tsx`, `shade.ts`)

- **World 3D Surfaces (`classifyGlbSurface()`):**
  - Plaster, oak desk, cardboard (`KardusMie3D`), matte plastic cup (`DrinkCup3D`), laminated/paper fine slip (`DiegeticNote3D`), and painted frames enforce **`matte` (`shininess: 0`, `specularHex: 0x000000`, `normalScale: 0.35`, Blender `Roughness >= 0.82`, `Normal Strength <= 0.45`)**.
  - Albedo luminance is clamped (`clampAlbedoForBloom`, max `0.62` untextured / `0.76` textured) so white walls and `KP2_Whiteboard` never blow out or trigger false bloom.
  - `twoTone()` applies `tone.lit = [1.42, 1.36, 1.26]`, `tone.shade = [0.76, 0.70, 0.84]`, `lambert = 0.46`, `term = 0.30`, `sideK = 0.85`, plus hemisphere sky-ground wrap (`hemiWrap`).
- **2.5D Character Shading (`cardShade` + `uReliefMap`):**
  - `card.tint = [1.02, 0.99, 0.97]`, `shadeFloor = 0.88`, `headGrad = 0.06`, `bodyGrad = 0.16`, `sideTint = [0.92, 0.90, 0.96]`.
  - Real `receiveShadow` on faces/bodies + full silhouette `castShadow = true` (`LIGHTS.noon.card.castShadow = true`, `shadow.radius = 3.0`) onto `KP2_Floor` and `KP2_Whiteboard` / walls.
  - `uLocalLight` (`1.0`) applies Reinhard soft-clamp (`min(x / (1 + x * 0.9), 0.92)`) with scalar headroom (`ceiling = 0.95` on cards, `0.96` on world) so glowing lab PC monitors (`KP2_Lab_PC_1/3`) and `Phone3D` screen (`#7ec8e3`, below `1.0` bloom threshold) warm nearby faces without hue-shift or over-bloom.

---

## 3. Outline Policy & Post-Processing (`POST_HYBRID_25D`)

Mandatory pass order in `PostStack.tsx`:
`RenderPass` → `InkPass` (`NOINK` mask active) → `LensPass` (thin-lens DOF) → `UnrealBloomPass` → `OutputPass` (`NeutralToneMapping`) → `ShaderPass` (`GRADE_PRESETS.noon`).

| Parameter | Exact Value (`POST_HYBRID_25D` + `GRADE_PRESETS.noon`) | Purpose |
|---|---|---|
| **3D World Ink** | `thickness: 1.6`, `widthFar: 0.9`, `creaseScale: 0.48`, `concaveGain: 0.35`, `strength: 0.42`, `color: '#1b1626'` | Thin world outline (`pxScale(outputHeight)` scaled) so bold 2.5D characters pop |
| **2.5D Cast & Text Ink** | `NOINK` layer bypasses `InkPass`; weighted asymmetric canvas ink (`5.5 px` outer, `#1f192d` / `#26182b` / `#24182e`) | Crisp, flicker-free character silhouettes and sharp diegetic text (`BoxSign3D`, `DiegeticNote3D`, `KP2_SignMain_Title`) |
| **Thin-Lens DOF (`LensPass`)** | `blur: 0.42` (`cInf = 5.88 px` @ 1080×1920), `nearScale: 1.6`, `focus: viewAxisFocus(...)` | Separates foreground/background while keeping active speakers & desk props razor-sharp; focus shifts ONLY on hard cuts |
| **Bloom (`UnrealBloomPass`)** | `strength: 0.28`, `radius: 0.55`, `threshold: 1.0` | Only true HDR accents (>1.0) glow softly; `Phone3D` and matte surfaces stay below `1.0` |
| **Color Grade (`noon`)** | `lift: [0.022, 0.012, 0.014]`, `gain: [1.02, 1.01, 1.00]`, `contrast: 1.04`, `saturation: 1.06`, `satZones: [0.98, 1.08, 1.12]`, `vignette: [0.10, 0.45]` | Clean, vibrant daytime interior matching `download.mp4` neutrality |

---

## 4. Lighting Continuity
- **Single Constant Light Setup:** `indoorLight(LIGHTS.noon, azimuth = 36, elevation = 46)` (`shadow.range = 10`, `bias = -0.0004`, `normalBias = 0.02`, `shadow.radius = 3.0`).
- **Key Direction:** Front-upper-right (`azimuth = 36°`, `elevation = 46°`, `cameraRelative: false`), casting soft diagonal shadows down-left onto `KP2_Floor` and `KP2_Whiteboard`.
- **Continuity Rule:** Key light direction, `noon` grade, and `KampusSet` `glowScale = 0.95` never shift mid-shot; because the entire episode takes place during one continuous daytime lab incident, lighting remains locked across all shots.

---

## 5. Typography, Subtitles & Pure Cinema Exclusions

- **ZERO 2D HUD Boxes:** No floating scoreboards, health bars, pop-up icons, or non-diegetic overlays.
- **Diegetic 3D Text Only:**
  - `KP2_SignMain_Title`: `LAB KOMPUTER FIK 2.1` (built into `KampusSet`).
  - `BoxSign3D`: `DILARANG MINUM` / `DENDA 250RB` (`NOINK` `CanvasTexture` plane at `z = +0.022 m` for custom `depth = 0.04 m`).
  - `DiegeticNote3D`: `DENDA LAB` / `Rp250.000` (`NOINK` `CanvasTexture` plane at `z = +0.0048 m`).
  - `Phone3D`: Prompt-level screen detail `"12RB + 250RB = 262RB"` (see §6 Verified vs Assumed Limitation).
- **Subtitles:** Strictly `SUB_STACK = 'label-above'` inside `y = 1485–1690 px` at `1080×1920` (`SUBTITLE_ZONE_NDC_9_16 = [-0.76, -0.52]`). All faces, hands, and hero props remain above `y = 1450 px`.
- **Explicit Exclusions:** Zero plastic specular shine, zero glowing particle sparkles without source, zero 3D cat models, zero reference captions/watermarks.

---

## 6. Redshift §10 — Verified Engine Facts vs Prompt-Level Assumptions

| Item | Classification | Detail & Implementation Impact |
|---|---|---|
| `POST_HYBRID_25D`, `indoorLight(LIGHTS.noon)`, `classifyGlbSurface()`, `uReliefMap`, `NOINK` | **Verified (On Disk)** | Exact constants and shader paths verified in `PostStack.tsx`, `lights.ts`, `GlbSet.tsx`, `shade.ts`, `rig360.ts`. |
| `BoxSign3D` & `DiegeticNote3D` text planes | **Verified (On Disk)** | Both accept `title`, `subtitle`, `bgColor`/`faceColor`, `inkColor`/`textColor` rendered onto `NOINK` `CanvasTexture` (`Props3D.tsx`). |
| `Phone3D` `"12RB + 250RB = 262RB"` screen readout | **Assumed / Prompt-Level Detail** | **Limitation:** `Phone3D` in `engine/props/Props3D.tsx:281–307` currently accepts `bodyColor` and `screenColor` without a built-in text `CanvasTexture` prop. For image/video prompts, describe the screen text diegetically; if later coded in Remotion, add an optional `CanvasTexture` face to `Phone3D` or swap in a `DiegeticNote3D` fallback. |
| `DrinkCup3D` spill puddle | **Assumed / Prompt-Level Detail** | **Limitation:** `DrinkCup3D` (`Props3D.tsx:83–122`) models cup, rim, liquid disc, and straw (`cylinderGeometry` + `torusGeometry`), without a separate spilled liquid puddle mesh. Keep spilled liquid minimal/rim-edge or note optional decal mesh if later coded. |
