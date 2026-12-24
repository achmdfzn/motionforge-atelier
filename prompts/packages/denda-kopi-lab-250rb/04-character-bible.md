# 04. Character Bible — `denda-kopi-lab-250rb`

> **Production:** `denda-kopi-lab-250rb` (*Kopi 12RB Bikin Rugi 250RB di Lab Kampus*)  
> **Format:** 9:16 Short (`1080×1920`, `30 fps`, `69.0 s` = `2070 frames`, `2070 % 90 === 0`)  
> **Authoritative Sources:** `engine/cast/nusantara.ts`, `engine/cast/cat.ts`, `engine/cast/rig360.ts`, `engine/cast/expressions.ts`, `engine/cast/ActorBillboard.tsx`, `engine/cast/CatBillboard.tsx`, `engine/cast/props2d.ts`, `docs/06-look-bible.md`, `references/reports/motion.md`.

---

## 1. Studio 2.5D Volumetric 360° & Walk 2D-Grade Rules (Shared by Entire Cast)

1. **Single Whole Volumetric Silhouette (`NOINK` Layer):** Every human character (`<ActorBillboard />`) and cat (`<CatBillboard />`) renders as one unified supersampled `2×` Canvas2D buffer (`1400×2200` backing for `700×1100` human design space; `1440×1320` backing for `720×660` cat design space) inside the `NOINK` render layer—never stacked flat paper planes along Z.
2. **Continuous 360° Turnaround + `uReliefMap` (`rig360.ts`, `shade.ts`):**
   - `yawDeg ∈ [-180°, 180°]` (`0°` facing camera, `+90°` facing screen-right, `-90°` facing screen-left, `±180°` facing away) drives continuous cylindrical torso/pattern scrolling (`cylSpan`), 3D depth-sorted arms/legs/backpack (`sortByDepthZ`), 2-pass headgear, and `computeEyeGeom360()` spherical face parallax (`smoothstepFace` cosine foreshortening with zero pop).
   - `paintReliefPrimitives()` rasterizes a `0.5×` height + contact-AO map (`350×550` humans, `360×330` cats) into `uReliefMap` (`R` = height, `G` = AO `0.72..1.0`) for per-pixel 3D normal lighting, contact AO, and Fresnel rim shading.
   - Standard dialogue shots preserve the **180° screen axis** (`resolve25DView`); only declared turnaround/orbit beats sweep `yawDeg` continuously (`0%` pop).
3. **2-Bone Analytic Leg IK & 4-Pose Foot Roll (`nusantara.ts`):**
   - All XZ locomotion MUST use `computeWalkState()` (`gait: 'planted'` default, `strideBlend` ease-in/out, zero XZ drift during `stance: 'stand'`).
   - `solveLegIK()` keeps thigh/shin lengths constant with `60–70°` knee bend at Passing; far-leg depth shading darkens by `darkenHex(..., 0.16)` (`16%`).
   - `footRollPitchRad()` drives 4-pose ankle pitch (`+18°` heel-strike `u≈0.00`, `0°` flat contact `u ∈ [0.08, 0.36]`, `-24°` toe-off `u ∈ [0.38, 0.52]`, `-12° → +14°` swing `u ∈ [0.55, 0.92]`).
   - Arms execute opposite counter-swing (`Math.cos(ph)`) when `armPose: 'rest'` during walks (`resolveArmTarget` / `resolveArmTarget360`).
   - Dynamic contact shadow sits at `blobY = 0.005 m` (`groundY - effectivePos[1] + 0.005`), scaling with `walkPhase`.
4. **Acting Timing, Blinks & Impact Grammar (`expressions.ts`, `motion.md`):**
   - **On-Ones Animation:** Zero 2s/3s pose holds during motion, zero line boil, zero squash/stretch, zero smears, zero idle loops.
   - **4-Frame Blinks (`blinkLidAt`):** `[0.5, 1, 1, 0.5]` (`half / shut / shut / half`) at irregular `0.5–2.3 s` intervals, never shut on Frame `0`, and automatically firing across every expression swap.
   - **2f Reaction Lead:** Expression and posture swaps land `2 frames` (`0–3f` reference band) **before** the trigger word onset.
   - **Impact Envelope (`strikeEnvelope`):** `4f wind-up → 6f tense hold → 1f strike → 8f damped follow-through` (used for `CH-abu` cup-tip and `CH-arya` fine-slip slap).
   - **Lip-Sync:** Driven by voice RMS (`talkAt` / `talkGated`) across `closed | small | mid | wide | o` shapes.
5. **Strict `NO_DEFAULT_PROP` & `actorHandWorldPos` `rawZ` Policy:**
   - Every actor initializes with `leftProp: 'none'`, `rightProp: 'none'` (all preset `defaultProp`s—`laptop`, `book`, `mic`—are **strictly suppressed**).
   - Pure 3D props (`KardusMie3D`, `DrinkCup3D`, `DiegeticNote3D`, `Phone3D`) attach to 2D hands exclusively during explicit storytelling frame windows via `actorHandWorldPos()` (`rawZ` 3D depth offset + `0.02 m` default forward offset, `tiltComp: true`).
6. **High-Angle Compensation (`tiltComp: true`):** `computeBillboardTiltX()` pivots at the soles (`y = 0`) when camera pitch `> 12°` (up to `24°` max tilt) and returns `0` on eye-level shots (`|pitch| <= 12°`).

---

## 2. Character Cards

### 2.1 `CH-bangUtoh` — Bolohoutoh (Bang Utoh)

| Field | Verified Specification (`CAST_PRESETS.bangUtoh`) |
|---|---|
| **Preset ID & Role** | `bangUtoh` · *Pemeran Utama #1 · Mahasiswa S1 Teknik Informatika* |
| **World Dimensions** | Height `1.96 m` · Billboard Width `1.247 m` (`halfW = 0.624 m`) · Tiered half-widths: `legs = 0.387 m`, `torso = 0.511 m`, `shoulders = 0.624 m..0.811 m` (`hold`/`point`) |
| **Design Canvas** | `ACTOR_W = 700, ACTOR_H = 1100, ACTOR_SOLE_Y = 1040` (`build: 'regular'`) |
| **Silhouette & Head** | `headShape: 'sculpted'`, `hairStyle: 'messy'` with signature crown `ahoge` tuft (`drawClassicAhoge360`), `backpack: true`, `headgear: 'headphones'`, `glasses: true` (`glassesStyle: 'tech'`) |
| **Exact Palette** | Skin `#efc29b` (highlight `#f7d6ba`, shadow `#d8aa9e`) · Ink `#1f192d` · Mouth `#4c1b24`, Tongue `#e07a78` · Hair `#221f30` (highlight `#3d3959`) · Headphones `#1f2638` + cyan accent `#38bdf8` · Outfit `hoodieTech`: primary `#24355c`, shade `#192542`, secondary `#314778`, accent `#38bdf8` · Pants `#2b3142` · Sneakers `#f5f7fb` · Backpack `#26334d` |
| **Face & Eye Specs** | `eyeStyle: 'classic'`, `eyeShine: true`, `earDetail: true`, `nose: true`, `browThick: 10.5` |
| **Prop Suppression** | `defaultProp: 'laptop'` **SUPPRESSED** (`leftProp: 'none'`, `rightProp: 'none'`). **Zero laptops in this episode.** |
| **Storytelling 3D Props** | 1) `KardusMie3D` (two-hand/right `'hold'` via `actorHandWorldPos` `rawZ` during `f0–f479` and `f1800–f2069`; placed/picked up at `[3.22, 0.760, -2.35]` from close-desk step-in `[3.00, 0, -1.80]`, reach `0.592 m <= 0.60 m`).<br>2) `DrinkCup3D` (right `'hold'` via `actorHandWorldPos` `rawZ` during `f570–f749`; lifted/set upright at `[2.80, 0.809, -2.32]` from `[3.00, 0, -1.80]`, reach `0.557 m <= 0.60 m`). |
| **Expression Range** | `smug` (smuggling entry) → `idea` (unboxing boast) → `focus` (sip anticipation) → `nervous` (caught/watching `abu`) → `shock` (cup tipped / `hatPop: 1` lifts headphones slightly) → `strain` (calculating 262RB loss) → `sad` (defeat) |
| **Pose & Walk Limits** | Grounded `y = 0.000 m` on `KP2_Floor`. Owns Front Walk Corridor `z ∈ [-1.50, -0.35]` (`[0.10, 0, -0.35]` → `[0.95, 0, -0.75]` → `[1.55, 0, -1.05]` → `[2.55, 0, -1.60]` dialogue/hold mark), with `computeWalkState()` (`gait: 'planted'`) step-in to `[3.00, 0, -1.80]` (`0.40 m` clear of `KP2_LectDesk` front `maxZ = -2.20`) for desk prop placement/pickup and step-back to `[2.55, 0, -1.60]` for reaction holds. Never stands with `armPose: 'rest'` behind/beside `KP2_LectDesk`. |
| **Voice Register** | ElevenLabs slot `bangUtoh` — fast, scheme-confident Jakarta/kampus vernacular (`gue`/`lo`) snapping into rapid panic. |
| **Never-Change Locks** | Navy hoodie + cyan `#38bdf8` stripe/headphones, tech glasses, `ahoge` tuft, navy backpack, white sneakers, `1.96 m` height, `leftProp/rightProp: 'none'` outside listed prop frames. |

---

### 2.2 `CH-arya` — Mas Arya

| Field | Verified Specification (`CAST_PRESETS.arya`) |
|---|---|
| **Preset ID & Role** | `arya` · *Asisten Lab & Host Edutainment Kampus* |
| **World Dimensions** | Height `1.96 m` · Billboard Width `1.247 m` (`halfW = 0.624 m`) · Tiered half-widths: `legs = 0.387 m`, `torso = 0.511 m`, `shoulders = 0.624 m..0.811 m` |
| **Design Canvas** | `ACTOR_W = 700, ACTOR_H = 1100, ACTOR_SOLE_Y = 1040` (`build: 'regular'`) |
| **Silhouette & Head** | `headShape: 'sculpted'`, `hairStyle: 'bald'` + `headgear: 'peci'`, crisp Batik Kawung long-sleeve silhouette, brown loafers |
| **Exact Palette** | Skin `#eec39d` (highlight `#f7d8bb`, shadow `#d9ae9f`) · Ink `#26182b` · Mouth `#4d1c26`, Tongue `#e27d7b` · Peci `#231e2f` + gold trim `#ebb44c` · Outfit `batik` (Kawung): primary `#293d6a`, shade `#1d2b4e`, gold accent `#ebb44c` · Pants `#4a403c` · Loafers `#743d2a` |
| **Face & Eye Specs** | `eyeStyle: 'classic'`, `eyeShine: true`, `earDetail: true`, `nose: true` |
| **Prop Suppression** | `defaultProp: 'book'` **SUPPRESSED** (`leftProp: 'none'`, `rightProp: 'none'`). **Zero books in this episode.** |
| **Storytelling 3D Props** | `DiegeticNote3D` (`"DENDA LAB: Rp250.000"`, right `'hold'` via `actorHandWorldPos` `rawZ` during `f0–f89`, `f1560–f1739`, and `f1920–f2069`; slapped flat onto `KP2_LectDesk` `[2.26, 0.764, -2.33]` at `f1740–f1919` from step-in mark `[1.72, 0, -2.15]` using `strikeEnvelope` 4-6-1-8, horizontal reach `0.569 m <= 0.60 m`). |
| **Expression Range** | `neutral` (lab monitoring) → `skeptical` (inspecting decoy box) → `focus` (pointing to `BoxSign3D`) → `smug` (deadpan fine delivery) → `angry` (strict rule enforcement, brows ±20°) |
| **Pose & Walk Limits** | Grounded `y = 0.000 m` on `KP2_Floor`. Owns Back/Left Corridor `z ∈ [-2.55, -1.85]` (`[-0.82, 0, -1.85]` → `[-0.20, 0, -1.95]` → `[0.40, 0, -2.15]` → `[0.95, 0, -2.35]` → `[1.45, 0, -2.35]` left-of-desk observation mark, `0.60 m` clear of `KP2_LectDesk` `minX = 2.05`), with `computeWalkState()` (`gait: 'planted'`) step-in to `[1.72, 0, -2.15]` (`0.33 m` left of `minX = 2.05`, `0.05 m` front of `maxZ = -2.20`, `0` `checkBillboardSweep` collisions) for slapping/lifting `DiegeticNote3D`. Any desk hand gesture keeps `handY >= 0.88 m` (`armPose: 'point' | 'hold' | 'raise'`, NEVER `'rest'`). |
| **Voice Register** | ElevenLabs slot `arya` — calm, procedural, unbothered deadpan authority (`Mas`/`To`, dry comedic understatement). |
| **Never-Change Locks** | Black peci with gold `#ebb44c` band, navy/gold Batik Kawung shirt, dark taupe trousers, brown loafers, `1.96 m` height, `leftProp/rightProp: 'none'` outside fine-slip frames. |

---

### 2.3 `CH-rara` — Mbak Rara

| Field | Verified Specification (`CAST_PRESETS.rara`) |
|---|---|
| **Preset ID & Role** | `rara` · *Mahasiswi & Kreator Konten Kampus* |
| **World Dimensions** | Height `1.90 m` · Billboard Width `1.209 m` (`halfW = 0.605 m`) · Tiered half-widths: `legs = 0.375 m`, `torso = 0.496 m`, `shoulders = 0.605 m..0.786 m` |
| **Design Canvas** | `ACTOR_W = 700, ACTOR_H = 1100, ACTOR_SOLE_Y = 1040` (`build: 'regular'`) |
| **Silhouette & Head** | `headShape: 'round'`, `hairStyle: 'hijab'` (teal wrap, `headgear: 'none'`), `glasses: true` (`round` default thin gold frame), denim jacket over cream inner top, sneakers |
| **Exact Palette** | Skin `#f7d4b8` (highlight `#ffe5cf`, shadow `#e3bfc4`) · Ink `#24182e` · Mouth `#4e1d29`, Tongue `#e67f7d`, Lip `#db8f8c`, Blush `rgba(235, 134, 134, 0.34)` · Hijab `#3b9f94` (highlight/shade `#297a74`) · Outfit `denim`: jacket `#4a77cb`, shade `#3358a3`, inner `#fff7ec`, accent `#f2c144` · Pants `#2c3558` · Sneakers `#fff5e6` |
| **Face & Eye Specs** | `eyeStyle: 'lash'`, `eyeShine: true`, `browThick: 9`, round glasses |
| **Prop Suppression** | `defaultProp: 'mic'` **SUPPRESSED** (`leftProp: 'none'`, `rightProp: 'none'`). **Zero microphones in this episode.** |
| **Storytelling 3D Props** | `Phone3D` (calculator readout `"12RB + 250RB = 262RB"` prompt-level detail, right `'hold'` via `actorHandWorldPos` `rawZ` during `f1770–f1949`; stored/pocketed `'none'` on `f0–f1769` and `f1950–f2069`). |
| **Expression Range** | `skeptical` (watching Bang Utoh's scheme) → `smug` (dry roast) → `happy` / `laugh` (watching Mpus Abu) → `neutral` (presenting total `262RB` on `Phone3D`) |
| **Pose & Walk Limits** | Grounded `y = 0.000 m` on `KP2_Floor`. Anchored in Left-Aisle Observer Zone (`x ∈ [-0.85, -0.55], z ∈ [-0.45, 0.25]`, primary mark `[-0.70, 0, -0.25]`), clear of `KP2_Lab_PC_1` (`>= 0.45 m` X, `>= 0.93 m` Z) and `>= 1.26 m` from `bangUtoh`. |
| **Voice Register** | ElevenLabs slot `rara` — crisp, witty, deadpan roast delivery. |
| **Never-Change Locks** | Teal hijab `#3b9f94`, round glasses, blue denim jacket with `#f2c144` accent, cream inner top, cream sneakers, `1.90 m` height, `leftProp/rightProp: 'none'` outside `Phone3D` window. |

---

### 2.4 `CH-abu` — Mpus Abu (Tabby Perak) · Strictly 2D Cat Card

| Field | Verified Specification (`CAT_PRESETS.abu`) |
|---|---|
| **Preset ID & Role** | `abu` · *Kucing Kost & Kampus · Tabby Abu-Abu* (Always 2D `<CatBillboard />` — **NEVER 3D**) |
| **World Dimensions** | Height `0.56 m` · Billboard Width `0.611 m` (`halfW = 0.3055 m`) · Physical desk body footprint `x ∈ [2.09, 2.51]` (`0.42 m` wide) |
| **Design Canvas** | `CAT_W = 720, CAT_H = 660, CAT_SOLE_Y = 595` (`catWalkCycleMeters(0.56) = 0.163 m`) |
| **Silhouette & Signifiers** | Silver-grey tabby with forehead `"M"` stripe, cheek stripes, ring-striped S-curve tabby tail, off-white cream muzzle/chest/paws, **NO collar** (`collarColor: undefined`, `bellColor: undefined`) |
| **Exact Palette** | Fur base `#9399a6` (highlight `#b7bdc9`, shadow `#6d7382`) · Tabby stripes `#525766` (dark `#383c48`) · Cream `#eff1f6` · Inner ear `#c29ea3` · Nose `#c4838a` · Iris `#b8d455` (lime-gold) with rim `#4a5534` · Toe-beans `pawPad: '#5c535b'` · Ink `#1f192d` |
| **Stance & Paw Rig** | `stance: 'sit' | 'stand' | 'sleep'` on desk anchor `[2.36, 0.760, -2.65]` (`0.31 m` from `minX = 2.05`, `0.25 m` from `minZ = -2.90`). Uses `pawRaise: 'right'`, `pawAngle`, `pawReach` (`0..1.8`, smooth blend `< 0.5`) + `strikeEnvelope` (4-6-1-8: `f1436–f1439` 4f wind-up → `f1440–f1445` 6f tense hold → **`f1446` 1f strike** → `f1447–f1454` 8f follow-through) to bat `DrinkCup3D` (`[2.80, 0.809, -2.32]`, `0.550 m` center distance, tipped `rotZ = +1.45 rad`). Uses `tailPhase`, `earTwitch`, and `breathPhase` for living holds. |
| **Expression Range** | `tired` / `sleep` (innocent nap before coffee) → `focus` (locks onto amber cup & red straw) → `smug` (unapologetic slow blink after tipping cup) → `happy` (`^ ^` eyes while `bangUtoh` panics) |
| **Spatial & Desk Locks** | Grounded on `KP2_LectDesk` top surface `groundY = 0.760 m` (`y = 0.760 m`, `0` `checkBillboardSweep` collisions at `margin = 0.04 m` against all desk props and `kampus.boxes.json`). Keeps `>= 0.25 m` clearance from `KP2_LectDesk` back/left edges and `>= 0.812 m` horizontal distance from `arya` (`[1.72, 0, -2.15]`, `0.958 m` from `[1.45, 0, -2.35]`) and `>= 1.064 m` from `bangUtoh`. |
| **Audio Policy (1:1 VO Lock)** | **ZERO spoken words.** `ELEVENLABS-VO-SCRIPT.md` contains `[non-verbal meow/purr SFX]` cues only, handled by `sound-designer`. `talk` mouth animation may open (`:3` → `meow`) solely for synced foley meows. |
| **Never-Change Locks** | Silver-grey tabby `#9399a6`, lime-gold eyes `#b8d455`, no collar, `0.56 m` height, strictly 2D `<CatBillboard />`, anchored at `y = 0.760 m` on `KP2_LectDesk`. |
