# 01 — Creative Brief (`denda-kopi-lab-250rb`)

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Universe:** Kampung Rawa Sari RT 04 — Bang Utoh (`@Bolohoutoh`)  
> **Status:** Milestone 1A — Story & VO Lock  

---

## 1. Redshift Prompt Architecture Header (Redshift §3 & §10)

```text
ROLE:
Executive Showrunner, Creative Director, and Story Architect for MotionForge Atelier (prompt-only package; zero code, zero renders, zero Blender runs, zero git commits).

OBJECTIVE:
Design and lock a 100% original, high-retention standalone 9:16 comedy short (`denda-kopi-lab-250rb`, 69.0 s / TOTAL_FRAMES = 2070 at 30 fps) set in `KampusSet` (Lab Komputer FIK 2.1) that drives strong 0–3 s hook retention, seamless loop replay (`f2069 -> f0`), 1:1 ElevenLabs VO alignment (`CAST_PRESETS` only), and full `engine/core/spatial.ts` + `NO_DEFAULT_PROP` compliance.

CONTEXT:
MotionForge Atelier produces 2.5D volumetric 360° characters inside soft-lit matte Blender 3D sets (`POST_HYBRID_25D`, `LIGHTS.noon`). Viewers on YouTube Shorts, IG Reels, TikTok, and FB Reels respond to concrete Rupiah stakes, fast visual causality, and shortcut schemes backfiring via deadpan logic or cat chaos.

INPUTS:
- Verified studio specs: `docs/SHOWRUNNER_CAMERA_BIBLE.md`, `docs/06-look-bible.md`, `docs/07-originality-policy.md`, `references/reports/motion.md`, `references/reports/showrunner-reference-analysis.md`
- Verified engine truth: `engine/core/spatial.ts`, `engine/core/camera.ts`, `engine/cast/{nusantara,cat}.ts`, `engine/props/Props3D.tsx`, `engine/sets/KampusSet.tsx`, `public/sets/kampus.boxes.json`
- Packaging & voice rules: `prompts/SHOWRUNNER_MASTER_PROMPT.md`, `prompts/HOOK_LIBRARY_4PLATFORM.md`, `.claude/youtube/voice.md`, `productions/charlab/ShortsThumbnailsProduction.tsx`

CONSTRAINTS:
1. Markdown files ONLY inside `prompts/packages/denda-kopi-lab-250rb/`.
2. `TOTAL_FRAMES = 2070` (69.0 s at 30 fps; `2070 = 23 × 90`, `2070 % 90 === 0`).
3. 100% fresh premise, conflict, location, and cast pairing (zero overlap with previous standalone/episodic titles).
4. `NO_DEFAULT_PROP`: suppress all preset `defaultProp`s (`laptop`, `book`, `mic`); track only 5 storytelling 3D props across `f0..f2069` with `actorHandWorldPos` `rawZ` grounding.
5. Zero floating/clipping, separated front/back Z walk corridors, pairwise actor clearance `>= 0.60 m`, zero `armPose: 'rest'` behind `KP2_LectDesk`, `SUB_STACK = 'label-above'` (`1485–1690 px`), zero 2D HUD.
6. Zero emojis, zero episode numbers, zero voting CTAs in packaging.

WORKFLOW:
Audit available vs unavailable references -> Lock original premise & hook -> Lock emotional/causal treatment (Layer A) -> Lock beat-by-beat frame architecture (`f0..f2069`) -> Lock 1:1 ElevenLabs VO script (`220` expanded spoken words, `~3.58 words/s`).

OUTPUT CONTRACT:
Four locked Milestone 1A documents (`01-creative-brief.md`, `02-showrunner-treatment.md`, `03-story-architecture.md`, `ELEVENLABS-VO-SCRIPT.md`) feeding Milestone 1B bibles and Milestone 2 shot prompts.

ACCEPTANCE CRITERIA:
- All frame ranges sum cleanly to `2070` frames (`f0..f2069`) and align to every milestone prop frame in `SPEC.md` §4.3.
- Every spoken VO line maps 1:1 to `bangUtoh`, `arya`, or `rara` (`abu` non-verbal SFX only) with zero unattributed narration.
- Every assumption and unavailable reference is labeled honestly.

UNCERTAINTY / ASSUMPTIONS:
- Word timestamps are estimated at the studio rate of `~3.58 words/s` (`220 / 61.54 s`, within `3.5–3.8 words/s`) until actual ElevenLabs audio / `voice/words.json` is generated.
- `Phone3D` in `engine/props/Props3D.tsx` currently lacks a built-in `CanvasTexture` text face; the `"12RB + 250RB = 262RB"` phone screen readout is a prompt-level diegetic visual detail (requiring a texture prop extension or `DiegeticNote3D` fallback if later coded in Remotion).
```

---

## 2. Reference Availability Audit (Honest Provenance Log)

Per `showrunner-direction` §5 and Redshift §10, no unavailable file is fabricated or claimed as inspected:

| Reference Path | Status on Disk | Provenance & Usage Note |
|---|---|---|
| `prompts/packages/standalone-sandal-500rb-satpam/THUMBNAIL-DIRECTION.md` | **UNAVAILABLE** | Not present on disk (cleaned up per studio retention policy). Not inspected. |
| `out/standalone-sandal-500rb-satpam/9x16.jpg` | **UNAVAILABLE** | Not present on disk (cleaned up). Not inspected. |
| `prompts/packages/standalone-angkat-galon-balai/THUMBNAIL-DIRECTION.md` | **UNAVAILABLE** | Not present on disk (cleaned up). Not inspected. |
| `PRODUCTION_LOG.md` (repository root) | **UNAVAILABLE** | Not present at repo root (only `productions/demo-toples-kosong/PRODUCTION_LOG.md` exists). |
| `contohvideo/download.mp4` & `(1).mp4` | **Verified (Private)** | On disk; craft tendencies consumed via `references/reports/showrunner-reference-analysis.md` and `references/reports/motion.md`. Never copied or uploaded. |
| `references/reports/motion.md` & `showrunner-reference-analysis.md` | **Verified** | Primary measured evidence base for camera glide (`23f` median), `handheld: 0`, `0.14%/f` tension push, `15 Hz` snap kicks, and visual causality. |
| `docs/SHOWRUNNER_CAMERA_BIBLE.md` & `docs/06-look-bible.md` | **Verified** | Governs 20-point shot specs, `POST_HYBRID_25D`, `LIGHTS.noon`, and `SUB_STACK = 'label-above'`. |
| `engine/core/{spatial.ts,camera.ts}` | **Verified** | Ground truth for AABB collision, `>= 0.60 m` pairwise clearance, `checkCounterVisibility`, and `CamPose`. |
| `engine/sets/KampusSet.tsx` & `public/sets/kampus.boxes.json` | **Verified** | Exact `KAMPUS_SPOTS` and 37 mesh AABBs (`KP2_LectDesk` top `y = 0.76 m`, edge lip `0.80 m`). |
| `engine/props/Props3D.tsx` | **Verified** | Exact geometry bounds for `KardusMie3D`, `DrinkCup3D`, `BoxSign3D`, `DiegeticNote3D`, `Phone3D`. |
| `productions/charlab/ShortsThumbnailsProduction.tsx` | **Verified** | Ground truth for 9:16 + 4:5 safe-zone overlay styling (`#FFF270`/`#FFD833`/`#F2A911`, `#21141C` stroke) substituting for unavailable thumbnail files. |

---

## 3. Originality Audit (Zero Overlap Guarantee)

Verified distinct from every prior standalone and episodic production:

| Prior Production | Prior Element | `denda-kopi-lab-250rb` Fresh Element |
|---|---|---|
| `standalone-sandal-500rb-satpam` | Pos Ronda / Satpam `pakUjang` / 500RB sandal fine | **Lab Komputer FIK 2.1 (`KampusSet`)** / Lab Assistant `arya` + `rara` + `abu` / **250RB lab drink fine** |
| `standalone-angkat-galon-balai` | Balai RT / `Galon3D` lifting feat | **No `Galon3D`**; decoy `KardusMie3D` concealing `DrinkCup3D` iced coffee (`12RB`) |
| `standalone-ujian-ronda` | Pos Ronda night quiz / exam | **Noon indoor campus lab** (`indoorLight(LIGHTS.noon)`); smuggling scheme vs cat sabotage |
| `standalone-demo-500rb` | Street / protest premise | **Academic computer lab rule enforcement** |
| `ep07-motor-dipegang-mandor` | Voting branch / motorbike / mandor | **100% standalone zero-vote story**; no motorbike or mandor |
| `ep01..ep06` & `demo-toples-kosong` | Warkop / `ToplesKerupuk3D` / kampung street debt | **Zero `ToplesKerupuk3D`**, zero warkop; fresh `bangUtoh + arya + rara + abu` quartet |

---

## 4. Production Identity & Specifications

| Field | Locked Value |
|---|---|
| **Slug** | `denda-kopi-lab-250rb` |
| **Working Title** | *Kopi 12RB Bikin Rugi 250RB di Lab Kampus* (Locked Shorts Title in `4PLATFORM-PACKAGING.md`: `Niat Ngirit Malah Tekor 262RB di Lab!`, `37 chars <= 40`) |
| **Format & Canvas** | Vertical Short `9:16`, `1080×1920`, `30 fps` (paired 4:5 thumbnail `1080×1350`) |
| **Runtime & Frame Lock** | **`69.0 s`** = **`TOTAL_FRAMES = 2070`** (`23 × 90`, `2070 % 90 === 0`, seamless hard-cut loop `f2069 -> f0`) |
| **Genre & Tone** | Situational Campus Comedy / Rule-Backfire Sketch — fast, grounded, deadpan contrast, zero slapstick clutter |
| **Target Audience** | Indonesian students, *anak kos*, office/lab workers, and cat-meme viewers (`@Bolohoutoh` Shorts/Reels/TikTok/FB Reels cold & returning traffic) |
| **Set & Lighting** | `KampusSet` (`public/sets/kampus.glb`, `kampus.boxes.json`) · `indoorLight(LIGHTS.noon)` · `POST_HYBRID_25D` |
| **Story Color vs Base** | **Story Color:** Iced-Coffee Amber-Orange (`#E68A2E`) + Penalty Crimson (`#D9383A`) reserved strictly for `DrinkCup3D`, `BoxSign3D`, and `DiegeticNote3D`. **Neutral Base:** Matte warm ivory walls, cool slate lab PCs, soft oak `KP2_LectDesk`. |
| **Cast Pairing (1:1 IDs)** | `bangUtoh` (`1.96 m`, schemer), `arya` (`1.96 m`, deadpan lab assistant), `rara` (`1.90 m`, pragmatic bystander/roaster), `abu` (`0.56 m`, 2D silver-grey cat on `catDesk`) |
| **Active Props (`NO_DEFAULT_PROP`)** | **ONLY 5 storytelling 3D props:** `KardusMie3D`, `DrinkCup3D`, `BoxSign3D` (`DILARANG MINUM / DENDA 250RB`), `DiegeticNote3D` (`DENDA LAB: Rp250.000`), `Phone3D` (`12RB+250RB = 262RB` prompt-level detail). Preset `defaultProp`s (`laptop`, `book`, `mic`) are suppressed (`none`) across all `2070` frames. |
| **VO Budget** | **`220` expanded spoken words** (`196` script tokens with `12RB`/`250RB`/`262RB` shorthand) across `~61.54 s` active speech (`~3.58 words/s`, inside `3.5–3.8 words/s`); `~7.46 s` action/impact/reaction holds. |

---

## 5. Premise, Angle & Hook Rationale

- **Premise (1 Sentence):** Bang Utoh disguises a 12RB iced coffee inside a cardboard noodle box (`KardusMie3D`) to sneak it into the no-drink computer lab, only for campus cat Mpus Abu to tip the hidden cup onto the assistant's desk and trigger a 250RB lab fine.
- **Central Question:** How does a cheap 12RB cup of coffee turn into a 250RB lab disaster inside a cardboard box?
- **Takeaway:** A shortcut designed to dodge a simple rule only makes the eventual penalty twenty times worse.
- **Original Angle:** Instead of a generic "caught red-handed at the door" sketch, Bang Utoh actually *succeeds* in fooling Mas Arya with the decoy box—only to get undone by a completely indifferent cat (`abu`) perched on the very desk (`KP2_LectDesk`) where the hidden cup was stashed.
- **Hook Rationale (`HOOK_LIBRARY_4PLATFORM.md` §1–§2):**
  - **Pattern Combination:** **Pattern #1 (A win/cheap treat turns into a huge loss)** + **Pattern #6/Diegetic Contrast (concrete Rupiah numbers visible immediately)**.
  - **First-Frame Image (`f0`):** Starts **mid-consequence**—tipped `DrinkCup3D` on `KP2_LectDesk` next to `abu`'s paw, `arya` holding `DiegeticNote3D` (`DENDA LAB: Rp250.000`), and `bangUtoh` clutching empty `KardusMie3D` in shock.
  - **Opening Line (`U1` at `f4`, `4` script tokens / `9` expanded spoken words):** `"Kopi 12RB, denda 250RB?!"` — immediately presents an absurd `20×` price gap (`12RB` vs `250RB`), readable even muted on IG/FB Reels via `DiegeticNote3D` + `BoxSign3D` + tipped `DrinkCup3D`.
  - **Zero-Spoiler Payoff Loop:** Viewers stay to discover *how* the box and the cat caused the spill, and the closing line (`f2064`) cuts directly into `f0` as the answer to itself.

---

## 6. Spatial, Camera & Packaging Boundaries (Locked for Downstream)

1. **Separated Z Corridors (`engine/core/spatial.ts`):**
   - `bangUtoh` owns **Front Corridor (`z ∈ [-1.80, -0.35]`)**, walking via `computeWalkState()` (`gait: 'planted'`, zero XZ drift during `stance: 'stand'`), holding at `[2.55, 0, -1.60]` with step-in to `[3.00, 0, -1.80]` (`f480`, `f570`, `f750`, `f1800`).
   - `arya` owns **Back/Left Corridor (`z ∈ [-2.55, -1.85]`)**, maintaining `>= 0.75 m` Z separation during simultaneous movement and standing left of `KP2_LectDesk` at `[1.45, 0, -2.35]` (`1.45 + 0.511 = 1.961 < 2.05`), with step-in `[1.72, 0, -2.15]` (`f1740`, `f1920`).
   - `rara` owns **Left-Aisle Observer Zone (`[-0.70, 0, -0.25]`)**, clear of `KP2_Lab_PC_1` (`x <= -1.15, z >= 0.68`).
   - `abu` stays grounded at `catDesk: [2.36, 0.760, -2.65]`, clear of all 4 desk props (`x ∈ [2.09, 3.39]`: `DiegeticNote3D` `[2.26, 0.764, -2.33]`, `DrinkCup3D` `[2.80, 0.809, -2.32]`, `KardusMie3D` `[3.22, 0.760, -2.35]`, `BoxSign3D` `[3.15, 0.870, -2.82]`, `>= 0.196 m` pairwise `checkPropOverlap`).
   - Pairwise actor clearance is strictly `>= 0.60 m` (actual minimum `0.812 m`) in every shot.
2. **Desk Visibility & Camera Ceiling:**
   - Zero `armPose: 'rest'` behind `KP2_LectDesk`; desk interactions use `armPose: 'hold' | 'point' | 'raise'` (`handY >= 0.88 m`).
   - Cameras stay inside `x ∈ [-3.2, 3.2], z ∈ [-3.2, 2.2], y ∈ [0.65, 2.65]`, clear of `KP2_ProjectorMount` (`y >= 3.10`) and lab chairs (`y <= 0.98`).
3. **Subtitles & Safe Zones:**
   - Subtitles strictly in `SUB_STACK = 'label-above'` (`y = 1485–1690 px`); all faces and hero props stay above `y = 1450 px`.
   - Thumbnail safe zone (`9:16 y = 295..1630 px`, `x < 920 px`, mapped cleanly to `4:5 y = 10..1345 px`).
4. **CTA & Packaging Rule:**
   - **ZERO** emojis, **ZERO** episode numbers (`#`, `EP`, `Part`), and **ZERO** voting CTAs anywhere in spoken audio or 4-platform metadata.
