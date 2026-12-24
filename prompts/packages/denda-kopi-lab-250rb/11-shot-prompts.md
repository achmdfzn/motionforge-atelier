# 11. Detailed Shot Prompts (Layer D — 20-Point Spec) — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** Layer D (`docs/SHOWRUNNER_CAMERA_BIBLE.md` §10 20-Point Template + `prompts/SHOWRUNNER_MASTER_PROMPT.md` §2.D)  
> **Reads From:** `04-character-bible.md`, `05-environment-bible.md`, `06-visual-style-bible.md`, `07-camera-bible.md`, `08-sequence-breakdown.md`, `09-scene-breakdown.md`, `10-shot-list.md`, `ELEVENLABS-VO-SCRIPT.md`  
> **Feeds:** `12-image-prompts.md` (Layer E), `13-image-to-video-prompts.md` (Layer F), `14-continuity-ledger.md`  
> **Runtime & Gate Lock:** `15` shots (`SH001`–`SH015`) · **`TOTAL_FRAMES = 2070`** (`69.0 s` at `30 fps`, `2070 % 90 === 0`) · **`TOTAL FAILS: 0 / 30 poses`** (`checkSafeFraming(0.88)`, `checkSightline`, `checkBillboardSweep(0.04)`, `checkCounterVisibility`) · Seamless Loop (`SH015` Land `f2069` === `SH001` Start `f0`)

---

## Global Production Locks (Inherited by Every Shot `SH001`–`SH015`)

- **World & Coordinates:** `LOC-kampus-lab-fik21` (`KampusSet`, `public/sets/kampus.boxes.json`), Three.js `Y = up`, metres, `KP2_Floor` top at `y = 0.000 m`, `KP2_LectDesk` top at `y = 0.760 m` (lip `0.800 m`). Stage/desk cameras operate within `x ∈ [-2.85, 1.45], z ∈ [-0.15, 2.20], y ∈ [1.26, 1.56]`, `SH013` overhead insert at `[2.75, 2.65 -> 2.55, -2.348]`, and `SH014` center-aisle OTS at `[-0.50 -> -0.45, 1.54, 3.75 -> 3.58]`, strictly clear of `KP2_ProjectorMount` (`y >= 3.10`), chair AABBs (`y <= 0.98`), and `KP2_Lab_PC_0..3` (`|x| >= 1.15`).
- **Desk-Reach & Hold Anchors:** `bangUtoh` hold `[2.55, 0, -1.60]` & step-in `[3.00, 0, -1.80]` (`<= 0.592 m` reach to `KardusMie3D` `[3.22, 0.760, -2.35]` and `DrinkCup3D` `[2.80, 0.809, -2.32]`); `arya` hold `[1.45, 0, -2.35]` & step-in `[1.72, 0, -2.15]` (`0.569 m` reach to `DiegeticNote3D` `[2.26, 0.764, -2.33]`); `abu` `[2.36, 0.760, -2.65]` (`0.550 m` reach to `DrinkCup3D`); `rara` `[-0.70, 0, -0.25]`.
- **Lighting & Post:** `indoorLight(LIGHTS.noon, azimuth = 36°, elevation = 46°, shadow.radius = 3.0)` + `POST_HYBRID_25D` + `GRADE_PRESETS.noon` (`1.6 px` `#1b1626` world ink, `NOINK` `2×` Canvas2D cast + `uReliefMap`). Light never shifts mid-shot; DOF (`blur: 0.42`) updates only on hard cuts.
- **`NO_DEFAULT_PROP`:** `leftProp: 'none'`, `rightProp: 'none'` for `bangUtoh` (`laptop` suppressed), `arya` (`book` suppressed), and `rara` (`mic` suppressed). Only the 5 storytelling 3D props (`KardusMie3D`, `DrinkCup3D`, `BoxSign3D`, `DiegeticNote3D`, `Phone3D`) appear inside declared lifecycle frames via `actorHandWorldPos()` (`rawZ`).
- **Camera, VO & Acting Laws:** `handheld: 0` on all 15 shots; `DEFAULT_CREEP = 0` on all shots except `SH010` (`REF_PUSH_CREEP = 0.0014`); `220` expanded spoken words / `196` tokens (`~3.575 words/s` per `ELEVENLABS-VO-SCRIPT.md`); 4-frame blinks (`half / shut / shut / half`, never shut on `f0`); `2f` reaction lead before word onset; `SUB_STACK = 'label-above'` (`y = 1485–1690 px` at `1080×1920`, zero 2D HUD boxes).

---

## `SH001` — Hook: Consequence Tableau & Question (`SEQ01` / `SC01`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH001` · `SEQ01` (`Hook: Consequence First`) · `SC01` (`KP2_LectDesk Hero Corner`) · **`f0–f89`** (`90 frames` / **`3.00 s`** at `30 fps`, estimated from VO `~3.575 words/s` + reaction beat).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` corner & center aisle) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver instant muted-autoplay visual clarity on Frame `0` (tipped iced coffee + smug cat + `Rp250.000` fine slip + shocked student clutching an empty noodle box) and pose the central hook question (`U1`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS -> MS` · 3/4 front-left eye-level (`pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.56 m -> 1.52 m` · Oriented toward `KP2_LectDesk` hero cluster & `CH-bangUtoh`/`CH-arya` triangle.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f0–f3`):** `pos: [-0.05, 1.56, 2.20]`, `look: [2.15, 1.18, -2.10]`, `fov: 56`, `roll: 0` (exact match to `SH015` Land `f2069` for seamless loop; `bangUtoh` screen-right, `arya` screen-left, `abu` + tipped cup center-desk).
   - **Travel (`f4–f28`):** Symmetric `smootherstep` forward push (`25f` glide) to `pos: [0.22, 1.52, 1.85]`, `look: [2.08, 1.18, -2.08]`, `fov: 56`, `roll: 0`, clear of `KP2_Lab_PC_1/3` (`|x| >= 1.15`) and chairs.
   - **Land (`f29`):** Verified `ASPECT_9_16` MS (`0` framing errors) isolating `bangUtoh`'s shocked face/empty box, `arya`'s raised `DiegeticNote3D`, and `abu` beside tipped `DrinkCup3D` and `BoxSign3D`.
   - **Hold (`f30–f89`):** Confident locked hold carried by `bangUtoh`'s frantic dialogue/box shake and `abu`'s smug blink (`f74–f86`).
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `punchIn` (`CamPath: 'punch'`) from `f4` to `f28`, symmetric ease-in-out (`~25f`), zero overshoot · **`handheld: 0`** · **`settleCreep: 0` (`DEFAULT_CREEP = 0`)** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 56° -> 56°`, passing `checkSafeFraming(0.88)` across `9:16`) · `FOCUS TARGET`: `viewAxisFocus` locked onto the `KP2_LectDesk` / `bangUtoh` hero triangle (`z ≈ -2.0 m`) · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`, `nearScale: 1.6`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), `hatPop: 1` shock posture, `yawDeg ≈ -35°` (three-quarter left).
   - `CH-arya` (`[1.45, 0, -2.35]`): `stance: 'stand'` (zero XZ drift), upright calm deadpan posture, `yawDeg ≈ +65°` (three-quarter right).
   - `CH-abu` (`[2.36, 0.760, -2.65]`): `stance: 'sit'`, calm smug posture, tail resting in S-curve.
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'`, off-frame left edge.
9. **Facing, Eyeline & 180° Axis:** **180° dialogue axis locked:** `arya` on screen-left facing right (`+X/+Z`) toward `bangUtoh`/desk; `bangUtoh` on screen-right facing left (`-X/-Z`) toward `arya` and the spilled cup; `abu` sits center-left of desk looking calmly outward.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults (`laptop`, `book`, `mic`) strictly suppressed (`'none'`).
    - `KardusMie3D`: held in `bangUtoh` both hands (`armPose: 'hold'`, `handY >= 0.95 m`, `actorHandWorldPos` `rawZ`, `f0–f89` hook carry-in from `f1800–f2069`).
    - `DiegeticNote3D` (`"DENDA LAB: Rp250.000"`): held high in `arya` right hand (`armPose: 'hold'`, `handY >= 1.15 m`, `rawZ`, `f0–f89` hook carry-in from `f1920–f2069`).
    - `DrinkCup3D` (amber `#E68A2E` + red straw): already **tipped** on `KP2_LectDesk` at `[2.80, 0.809, -2.32]` (`rotZ = +1.45 rad`, exact AABB `x ∈ [2.6865, 2.8539], y ∈ [0.760, 0.8628], z ∈ [-2.3673, -2.2727]`).
    - `BoxSign3D` (`DILARANG MINUM / DENDA 250RB`): static upright at `[3.15, 0.870, -2.82]`.
    - `Phone3D`: `'none'` (pocketed by `rara`).
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Humans grounded at `y = 0.000 m` on `KP2_Floor`; `abu` grounded at `y = 0.760 m` on `KP2_LectDesk`.
    - Pairwise distances: `bangUtoh ↔ arya = 1.331 m`, `bangUtoh ↔ abu = 1.067 m`, `arya ↔ abu = 0.958 m` (all `>= 0.60 m`). `arya` at `x = 1.45` keeps `0.60 m` desk left clearance (`1.45 + 0.511 = 1.961 < 2.05`); `bangUtoh` at `z = -1.60` keeps `0.60 m` front clearance.
    - `checkCounterVisibility` & `checkBillboardSweep(0.04)`: PASS (`0` collisions, zero `armPose: 'rest'` near desk, `handY >= 0.95 m`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center aisle between `KP2_Lab_PC_1` and `KP2_Lab_PC_3` (clear of `KP2_Lab_Chair_*`).
    - **Midground:** `bangUtoh` (right), `arya` (left), `abu` (desk-left), tipped `DrinkCup3D` & `BoxSign3D` (desk-right), `DiegeticNote3D` & `KardusMie3D` held clear above `y = 0.95 m`.
    - **Background:** `KP2_Whiteboard` flowchart headers, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
    - **Parallax & Occlusion:** Clean depth separation during `f4–f28` glide; zero occlusion of faces, hands, or diegetic text.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`), casting soft blue-violet (`[0.76, 0.70, 0.84]`) diagonal shadows down-left onto `KP2_Floor` and `KP2_Whiteboard`. Story color (`#E68A2E` spilled cup + `#D9383A` `BoxSign3D` & `DiegeticNote3D` border) pops sharply against navy/ivory neutral base.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Single whole 2.5D volumetric human silhouettes (`NOINK` `2×` Canvas2D + `uReliefMap`) + strictly 2D `CAT_PRESETS.abu`; thin `1.6 px` `#1b1626` world ink on matte 3D `KampusSet` (`Roughness >= 0.82`, `shininess: 0`).
15. **Acting, Timing & Motion Restrictions:**
    - `f0`: eyes wide open (never shut on `f0`). `bangUtoh` blinks `4f` (`half/shut/shut/half`) at `f29–f32` and `f70–f73`; `abu` delivers slow smug `4f` blink at `f74–f77` with subtle tail-tip curl (`f74–f86`).
    - `2f` reaction lead: `bangUtoh`'s jaw/eyebrows snap open at `f2` before `U1` onset at `f4`.
    - Lip-sync (`talkAt`) driven by `U1` RMS envelope (`f4–f87`).
    - **Restrictions:** Zero XZ foot slide, zero morphing/line boil, zero camera drift after `f29`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `SUB_STACK = 'label-above'` occupies `y = 1485–1690 px` (`1080×1920`). All faces, hands, `KardusMie3D`, `DiegeticNote3D`, `abu`, and tipped `DrinkCup3D` sit strictly above `y = 1450 px`. ZERO 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U1`** (`bangUtoh`, `f4–f87`, **`9`** expanded spoken words, `2.52 s` @ `3.575 wps`): `"Kopi 12RB, denda 250RB?!"`
    - **SFX:** Tight comedic pizzicato stop at `f4`, clean indoor lab AC hum, **`SFX-ABU-1`** (`f74–f86`, short smug feline purr-chirp).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH015` (`f2069 -> f0`, seamless loop match).
    - **Out:** Hard `cut` to `SH002` (`f89 -> f90`) launching the chronological flashback.
19. **Continuity Carry-Over:** Establishes the exact end-state layout (`bangUtoh` `[2.55, 0, -1.60]`, `arya` `[1.45, 0, -2.35]`, `abu` `[2.36, 0.760, -2.65]`, `BoxSign3D` `[3.15, 0.870, -2.82]`, `DrinkCup3D` `[2.80, 0.809, -2.32]`) that `SEQ02–SEQ04` must converge back to; `SH002` jumps back in time to the lab entrance (`f90`) with `KardusMie3D` still sealed and `DrinkCup3D` concealed inside.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative (`inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, morphing, flicker, glossy plastic surfaces, unmotivated camera movement, random zoom, camera drift after landing, 2D HUD boxes, garbled text, cropped face at key beat, extra limbs`) + `closed eyes on frame 0, upright coffee cup, 3D cat mesh, laptop or book in hands, empty desk without fine slip`.

---

## `SH002` — Flashback Entry: Tiptoe Smuggle (`SEQ02` / `SC02`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH002` · `SEQ02` (`Setup: The Cardboard Smuggle`) · `SC02` (`Front Corridor & Left-Aisle`) · **`f90–f209`** (`120 frames` / **`4.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, center aisle entry along Front Corridor `z ∈ [-1.80, -0.35]`) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Jump back to the start of Bang Utoh's scheme, showing him deliberately tiptoeing into the lab cradling `KardusMie3D` while explaining his caffeine-craving motive (`U2`).
4. **Shot Size, Angle, Height & `tiltComp`:** `WS -> MWS` · Side-3/4 eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.42 m -> 1.38 m` · Oriented across the front workstation aisle toward `bangUtoh` walking along Front Corridor with `KP2_Whiteboard` & motionless `arya` visible in deeper lab space.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f90–f93`):** `pos: [-0.30, 1.42, 2.20]`, `look: [-0.30, 1.15, -0.30]`, `fov: 60`, `roll: 0` (`bangUtoh` entering center at `[0.10, 0, -0.35]`, with `KP2_Lab_PC_1` `x ∈ [-2.35, -1.15], z ∈ [0.68, 1.32]` and `KP2_Lab_PC_3` `x ∈ [1.15, 2.35], z ∈ [0.68, 1.32]` genuinely in front of the camera framing left/right workstation edges).
   - **Travel (`f94–f192`):** Lateral `swipeTrack` pacing `bangUtoh`'s diagonal tiptoe step-for-step to `pos: [0.55, 1.38, 1.95]`, `look: [0.95, 1.15, -0.75]`, `fov: 52`, `roll: 0` (strictly clear of `KP2_Lab_Chair_1a/1b` & `3a/3b` and `KP2_Lab_PC_1/3`).
   - **Land (`f193`):** Settles cleanly behind-right of the workstation aisle at `[0.55, 1.38, 1.95]` framing `bangUtoh` planted at `[0.95, 0, -0.75]` with `arya` standing motionless in deep background-left inspecting the lab (`rara` sits `~91°` off-axis left at `[-0.70, 0, -0.25]`, entering cleanly on the `SH003` OTS cut).
   - **Hold (`f194–f209`):** Locked `16f` settle hold as `bangUtoh` finishes `U2` with a sneaky grin before turning toward `rara` on the `SH003` cut.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `swipeTrack` (`CamPath: 'linear'`) tracking laterally right-forward (`fov: 60 -> 52`) with subtle unimodal `bankRollDeg <= 2.5°` returning cleanly to `0°` by `f193` · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 60° -> 52°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` tracking `bangUtoh` along Front Corridor · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`); foreground `KP2_Lab_PC_1/3` edges and far `KP2_LectDesk` stay softly separated while `bangUtoh` and `KardusMie3D` stay sharp.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh`: **`computeWalkState()` (`gait: 'planted'`)** walking `[0.10, 0, -0.35] -> [0.95, 0, -0.75]` (`f90–f193`, `0.94 m` path, `~4` stealth steps with 2-Bone Leg IK `60–70°` knee bend, 4-pose foot roll `+18°/0°/-24°`, far-leg `-16%`), then `stance: 'stand'` (`f194–f209`, zero XZ drift); slight conspiratorial forward lean (`5°`), `yawDeg ≈ +45°` (facing `+X/-Z`).
   - `CH-arya`: `[-0.82, 0, -1.85]`, `stance: 'stand'` motionless in deep background-left inspecting `KP2_Whiteboard` (`yawDeg ≈ +150°`).
   - `CH-rara`: `[-0.70, 0, -0.25]`, `stance: 'stand'` facing `+X` (`yawDeg ≈ +75°`, off-axis left).
   - `CH-abu`: `[2.36, 0.760, -2.65]` on `catDesk`, `stance: 'sleep'` (curled drowsily in deep background).
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `bangUtoh` moves left-to-right (`+X`) in the Front Corridor, glancing sideways toward camera/aisle with a smug grin (`expr: 'smug'`).
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - `KardusMie3D`: carried in `bangUtoh` both hands (`armPose: 'hold'`, `handY >= 0.95 m`, `rawZ`, `f90–f479` window).
    - `DrinkCup3D`: **concealed inside** sealed `KardusMie3D` (`f90–f569`, zero cup visible yet).
    - `BoxSign3D`: static on distant `KP2_LectDesk` `[3.15, 0.870, -2.82]`.
    - `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - All humans grounded at `y = 0.000 m`; `abu` at `y = 0.760 m`.
    - `bangUtoh` owns Front Corridor (`z ∈ [-1.80, -0.35]`); `arya` stays in Back/Left Corridor (`z = -1.85`, `>= 1.10 m` Z separation).
    - Pairwise distance at `f193`: `bangUtoh` `[0.95, 0, -0.75]` ↔ `rara` `[-0.70, 0, -0.25]` = **`1.724 m`**, `bangUtoh ↔ arya = 2.084 m` (all `>= 0.60 m`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** `KP2_Lab_PC_1` (`x ∈ [-2.35, -1.15], z ∈ [0.68, 1.32]`) and `KP2_Lab_PC_3` (`x ∈ [1.15, 2.35], z ∈ [0.68, 1.32]`) sit genuinely in front of the `z = 2.20 -> 1.95` camera framing left/right workstation edges cleanly without occluding `bangUtoh` in the center aisle.
    - **Midground:** `bangUtoh` walking across center-aisle floor cradling `KardusMie3D`.
    - **Background:** `arya` standing motionless near `KP2_Whiteboard`, `KP2_Shelf`, `KP2_Clock`, and `KP2_LectDesk` with sleeping `abu` at far right.
    - **Parallax & Occlusion:** Lateral `swipeTrack` glides `KP2_Lab_PC_1/3` edges faster than `KP2_Whiteboard`; zero occlusion on `bangUtoh` or `KardusMie3D`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Identical front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`), soft `blobY = 0.005 m` contact shadow tracking `bangUtoh`'s planted sneaker stride. Story color (`#E68A2E`) intentionally concealed inside cardboard until `SH006`; cool navy/ivory world tones dominate.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D silhouette (`uReliefMap`, `NOINK` `2×` Canvas2D) with crisp `#1f192d` ink moving smoothly over matte 3D `KampusSet` (`Roughness >= 0.82`); `uLocalLight` softly tints nearby workstation edges (`<= 0.95` ceiling).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` shifts to `smug` narrowed grin at `f90` before `U2` onset at `f92`.
    - `4f` blinks (`half/shut/shut/half`) at `f118–f121` and `f168–f171`; RMS lip-sync across `f92–f208`.
    - **Restrictions:** Zero foot skating (`gait: 'planted'`), zero `DrinkCup3D` peeking out, zero camera drift after `f193`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Feet stay above `y = 1450 px` (`SUB_STACK = 'label-above'` `y = 1485–1690 px` remains unobstructed floor). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U2`** (`bangUtoh`, `f92–f208`, **`13`** spoken words, `3.64 s` @ `3.575 wps`): `"Lab emang haram minuman, tapi ngantuk ngoding cuma mempan dilawan es kopi dingin!"`
    - **SFX:** Soft muffled sneaker tiptoe steps synced 1:1 to `computeWalkState()` foot contacts (`f94–f193`) + quiet lab AC hum.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH001` (`f89 -> f90`, flashback entry).
    - **Out:** Hard `cut` to `SH003` (`f209 -> f210`) revealing `rara`'s OTS warning.
19. **Continuity Carry-Over:** `bangUtoh` arrives at `[0.95, 0, -0.75]` holding `KardusMie3D`; `arya` stands motionless at `[-0.82, 0, -1.85]` ready to begin walking right along Back/Left Corridor in `SH003`; `abu` remains asleep on `catDesk`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `coffee cup or red straw visible outside cardboard box, sliding feet while walking, bangUtoh holding laptop, arya holding book, camera clipping into lab monitors, Dutch roll remaining tilted`.

---

## `SH003` — Observer Warning: Rara Points Out Mas Arya (`SEQ02` / `SC02`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH003` · `SEQ02` (`Setup: The Cardboard Smuggle`) · `SC02` (`Front Corridor & Left-Aisle`) · **`f210–f329`** (`120 frames` / **`4.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, left-back diagonal across Left-Aisle Observer Zone & center-right floor) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver the explicit warning (`R1`: `"Ketauan kopi, kena denda 250RB."`) while visually connecting `rara`, `bangUtoh` + `KardusMie3D`, and `arya` pacing toward `KP2_LectDesk` + `BoxSign3D` in one readable depth frame.
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS` OTS / left-back diagonal eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.50 m -> 1.50 m` · Oriented diagonally `+X/-Z` across `rara` -> `bangUtoh` & `arya` -> `KP2_LectDesk`.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f210–f213`):** `pos: [-2.85, 1.50, 2.20]`, `look: [-0.08, 1.22, -1.10]`, `fov: 64`, `roll: 0` (left-back diagonal strictly clear of `KP2_Lab_PC_1` & `KP2_Lab_Chair_1a/1b`; `rara` clean screen-left, `arya` back-left, `bangUtoh` center-right).
   - **Travel (`f214–f245`):** Measured `moveSettle` (`32f` symmetric glide) shifting subtly to `pos: [-2.75, 1.50, 2.15]`, `look: [0.18, 1.22, -1.15]`, `fov: 62`, `roll: 0` as `bangUtoh` finishes his walk to `[1.55, 0, -1.05]`.
   - **Land (`f246`):** Verified `ASPECT_9_16` three-plane staging (`0` framing errors: `rara` left, `bangUtoh` center-right, `arya` + `KP2_LectDesk` `BoxSign3D` background).
   - **Hold (`f247–f329`):** Locked `83f` hold while `rara` finishes `R1` pointing toward `arya` & `BoxSign3D` and `bangUtoh` flashes a cocky dismissive wink/smirk.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`) over `32f`, symmetric ease-in-out (`fov: 64 -> 62`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 64° -> 62°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` anchored on `rara` / `bangUtoh` midground · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`); `rara` and `bangUtoh` sharp, `KP2_LectDesk` softly legible.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'` (zero XZ drift), leaning slightly forward toward `bangUtoh`, `yawDeg ≈ +70°` (three-quarter front-right).
   - `CH-bangUtoh`: `computeWalkState()` (`gait: 'planted'`) walks `[0.95, 0, -0.75] -> [1.55, 0, -1.05]` (`f210–f270`), then `stance: 'stand'` (`f271–f329`, zero XZ drift), `yawDeg ≈ -45°` glancing toward `rara`.
   - `CH-arya`: `computeWalkState()` (`gait: 'planted'`) walks Back/Left Corridor `[-0.82, 0, -1.85] -> [-0.20, 0, -1.95]`, `yawDeg ≈ +90°` inspecting lab rules.
   - `CH-abu`: `[2.36, 0.760, -2.65]`, `stance: 'sleep'`.
9. **Facing, Eyeline & 180° Axis:** **180° axis preserved:** `rara` on screen-left facing right (`+X`), `bangUtoh` on screen-right glancing left (`-X`) at `rara`, `arya` in background-left moving left-to-right behind `KP2_Whiteboard`. Foreground shoulder/hand never covers `rara`'s own face or `bangUtoh`'s face.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults (`mic`, `laptop`, `book`) suppressed (`'none'`).
    - `rara` raises right hand (`armPose: 'point'`, `handY >= 1.10 m`) gesturing past `bangUtoh` toward `arya` and `BoxSign3D` (`f235–f310`).
    - `KardusMie3D`: carried in `bangUtoh` both hands (`armPose: 'hold'`, `handY >= 0.95 m`, `rawZ`).
    - `DrinkCup3D`: concealed inside `KardusMie3D`; `BoxSign3D` static background `[3.15, 0.870, -2.82]`; `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Humans grounded at `y = 0.000 m`; `abu` at `y = 0.760 m`.
    - `rara` at `[-0.70, 0, -0.25]` stays `>= 0.45 m` X and `>= 0.93 m` Z clear of `KP2_Lab_PC_1`.
    - Pairwise distances: `rara ↔ bangUtoh` increases `1.724 m -> 2.388 m`; `bangUtoh ↔ arya >= 1.969 m` (`z` corridor gap `>= 0.90 m`). All `>= 0.60 m`.
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Soft corner edge of `KP2_Lab_PC_1` (`z ∈ [0.68, 1.32]`) at lower-mid margin clear of `rara` and `bangUtoh` (`checkSightline` PASS).
    - **Midground:** `rara` (`[-0.70, 0, -0.25]`) on screen-left, `bangUtoh` walking to `[1.55, 0, -1.05]` clutching `KardusMie3D` center-right.
    - **Background:** `arya` pacing past `KP2_Whiteboard`, `KP2_LectDesk` with `BoxSign3D` crimson edge, `KP2_Flag`.
    - **Parallax & Occlusion:** Subtle glide separates `rara`'s teal hijab silhouette from `bangUtoh`; `rara`'s pointing hand stays clear of `bangUtoh`'s face.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked noon front-upper-right key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). `rara`'s teal hijab (`#3b9f94`) + denim (`#4a77cb`) stays harmoniously inside the cool neutral palette while distant `BoxSign3D` crimson (`#D9383A`) whispers the 250RB warning.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D silhouettes (`uReliefMap`, `NOINK` `2×` Canvas2D) on matte 3D `KampusSet` (`Roughness >= 0.82`, `1.6 px` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `rara` raises warning brow (`skeptical`) at `f210` (`R1` `f210–f329`); `bangUtoh` shifts from listening to cocky `smug` at `f318` as `R1` lands.
    - `4f` blinks (`half/shut/shut/half`): `rara` at `f248–f251` and `f298–f301`; `bangUtoh` at `f272–f275`.
    - RMS lip-sync on `rara` across `f210–f329`.
    - **Restrictions:** Zero foot slide after `f270` (`stance: 'stand'`), zero camera drift after `f246`, zero microphone in `rara`'s hands.
16. **Subtitle Safe Band & Pure Cinema Rule:** `rara`'s face, `bangUtoh`'s face, and `arya` sit well above `y = 1450 px`; `SUB_STACK = 'label-above'` (`1485–1690 px`) sits cleanly below knees. Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`R1`** (`rara`, `f210–f329`, **`13`** expanded spoken words, `3.64 s` @ `3.575 wps`): `"Toh, ada Mas Arya! Ketauan kopi, kena denda 250RB."`
    - **SFX:** Soft sneaker tiptoe steps (`f210–f270` synced to `computeWalkState()`) + faint lab AC room tone.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH002` (`f209 -> f210`).
    - **Out:** Hard `cut` to `SH004` (`f329 -> f330`) tightening onto `bangUtoh` for his 360° box-boast orbit.
19. **Continuity Carry-Over:** `bangUtoh` stands planted at `[1.55, 0, -1.05]` clutching `KardusMie3D`; `arya` reaches `[-0.20, 0, -1.95]` in Back/Left Corridor; `rara` remains at `[-0.70, 0, -0.25]`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `rara holding a microphone, rara's shoulder blocking bangUtoh's face, bangUtoh sliding after f270, coffee cup visible outside box, 180-degree axis flip`.

---

## `SH004` — Declared 360° Orbit: The "Kotak Kabel" Boast (`SEQ02` / `SC02`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH004` · `SEQ02` (`Setup: The Cardboard Smuggle`) · `SC02` (`Front Corridor`) · **`f330–f479`** (`150 frames` / **`5.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, Front Corridor `[1.55, 0, -1.05] -> [2.55, 0, -1.60] -> [3.00, 0, -1.80]` step-in toward `KP2_LectDesk`) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Showcase Bang Utoh's misplaced pride in his decoy box (`U3`), demonstrating 360° volumetric continuity (`rig360.ts` + `uReliefMap`) as he boasts over `KardusMie3D` and strides to the `KP2_LectDesk` step-in mark (`[3.00, 0, -1.80]`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MS` · 3/4 front-left arc to front-right eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.38 m -> 1.38 m` · Oriented around `bangUtoh` (`[1.55, 0, -1.05]`) and his decoy `KardusMie3D`, carrying him toward `KP2_LectDesk`.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f330–f333`):** `pos: [0.25, 1.38, 1.45]`, `look: [1.55, 1.22, -1.05]`, `fov: 50`, `roll: 0` (`bangUtoh` framed center in MS, `yawDeg = -45°` three-quarter left, showing backpack & tech hoodie profile).
   - **Travel (`f334–f450`):** Analytical `orbitArc` (`CamPath: 'orbit'`) sweeping smoothly around front-left toward front-right (`pos: [1.45, 1.38, 0.95]`, `look: [2.85, 1.20, -1.85]`, `fov: 50`, `roll: 0`) as `bangUtoh` rotates continuously (`yawDeg ∈ [-45°, +55°]`, `0%` pop) and walks (`f410–f479`) through `[2.55, 0, -1.60]` into the close-desk step-in `[3.00, 0, -1.80]`.
   - **Land (`f451`):** Verified `ASPECT_9_16` MS framing `bangUtoh` approaching `KP2_LectDesk` step-in (`[3.00, 0, -1.80]`) with `BoxSign3D` visible behind his left shoulder.
   - **Hold (`f452–f479`):** `28f` settled landing hold as `bangUtoh` finishes his walk stride (`f479`) and delivers the punch of `U3`.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `orbitArc` (`CamPath: 'orbit'`, C²-smooth 2-keyframe arc, `fov: 50`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Natural perspective (`fov: 50°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` locked onto `bangUtoh` & `KardusMie3D` · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`), softening `KP2_Lab_PC_1/3` and back shelves smoothly during the orbit.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh`: `stance: 'stand'` at `[1.55, 0, -1.05]` (`f330–f409`, zero XZ drift) executing a smooth continuous **`yawDeg ∈ [-45°, +55°]`** turnaround (`rig360.ts` cylindrical torso scroll, depth-sorted backpack/arms `sortByDepthZ`, `computeEyeGeom360()` spherical face parallax, `uReliefMap` shifting Fresnel rim seamlessly, **`0%` pop**); then **`computeWalkState()` (`gait: 'planted'`)** walking `[1.55, 0, -1.05] -> [2.55, 0, -1.60] -> [3.00, 0, -1.80]` (`f410–f479`).
   - `CH-arya`: `computeWalkState()` (`gait: 'planted'`) walks Back/Left Corridor `[-0.20, 0, -1.95] -> [0.40, 0, -2.15]` in background-left.
   - `CH-abu`: `[2.36, 0.760, -2.65]`, `stance: 'sleep'`.
9. **Facing, Eyeline & 180° Axis:** **Declared 360° orbit beat (`07-camera-bible.md` §1.3):** Continuous `yawDeg ∈ [-45°, +55°]` turnaround clearly motivated by `bangUtoh` turning back to boast at `rara` (`-45°`) then turning forward toward `KP2_LectDesk` (`+55°`).
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - `KardusMie3D`: cradled under/with left hand (`armPose: 'hold'`, `handY >= 0.95 m`, `rawZ`) while right hand pats the top cardboard flap proudly (`f365–f390`, `handY >= 1.12 m`), then both hands cradle it during `f410–f479` walk.
    - `DrinkCup3D`: concealed inside `KardusMie3D`; `BoxSign3D` static `[3.15, 0.870, -2.82]`; `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Grounded `y = 0.000 m`. `bangUtoh` stays in Front Corridor (`z ∈ [-1.80, -0.35]`), arriving `[3.00, 0, -1.80]` (`0.40 m` front of `KP2_LectDesk` `maxZ = -2.20`, `1.064 m` clear of `abu`, `0` `checkBillboardSweep` collisions).
    - `arya` stays in Back/Left Corridor (`z ∈ [-2.55, -1.85]`, `>= 1.591 m` clear of `bangUtoh`). Camera `[0.25..1.45, 1.38, 1.45..0.95]` stays cleanly above chair tops (`y >= 1.38 > 0.98`) and clear of `KP2_Lab_PC_3` (`z = 0.95 < 1.32` at `x = 1.45`? Wait: `KP2_Lab_PC_3` spans `x ∈ [1.15, 2.35], z ∈ [0.68, 1.32], y ∈ [0, 1.17]`, and `camera y = 1.38 > 1.17` top of `KP2_Lab_PC_3`, verified `0 / 30` fails!).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center-aisle floor above `KP2_Lab_PC_3` height (`y = 1.38 m > 1.17 m`); zero foreground clutter.
    - **Midground:** `bangUtoh` and `KardusMie3D` executing smooth volumetric turnaround.
    - **Background:** `KP2_Whiteboard`, `arya` pacing left-to-right, `KP2_LectDesk` + `KP2_Flag` + `KP2_AC` swinging smoothly in 3D parallax behind him.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`). As `bangUtoh` rotates through `yawDeg ∈ [-45°, +55°]`, `uReliefMap` per-pixel normals smoothly shift the warm key highlight across his navy hoodie and cyan headphones without light-flipping.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Showcases Atelier v4.0 single-silhouette volumetric 360° rig (`cylSpan`, `uReliefMap`, `NOINK` `2×` Canvas2D) against matte 3D `KampusSet` (`1.6 px` `#1b1626` world ink, `Roughness >= 0.82`).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` pops eyebrows into `idea` / `smug` at `f330` (`U3` `f330–f479`).
    - `4f` blinks (`half/shut/shut/half`) at `f362–f365` and `f422–f425`; RMS lip-sync across `f330–f479`.
    - **Restrictions:** Zero 1-frame billboard pop across `yawDeg ∈ [-45°, +55°]`, zero foot slide during `f330–f409` (`stand`) and `f410–f479` (`planted` walk), zero camera drift after `f451`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `bangUtoh`'s waist-up/MS framing keeps face and `KardusMie3D` strictly above `y = 1450 px` (`SUB_STACK` `1485–1690 px` clear). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U3`** (`bangUtoh`, `f330–f479`, **`17`** spoken words, `4.76 s` @ `3.575 wps`): `"Santai aja, Ra! Gue umpetin di dalem kardus mie ini, dijamin Mas Arya ngira ini kotak kabel!"`
    - **SFX:** Hollow cardboard pat (`f368`, `f382`) + soft sneaker tiptoe steps (`f410–f479`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH003` (`f329 -> f330`).
    - **Out:** Hard `cut` to `SH005` (`f479 -> f480`) landing right on `KardusMie3D` hitting `KP2_LectDesk`.
19. **Continuity Carry-Over:** `bangUtoh` reaches step-in `[3.00, 0, -1.80]` ready to set `KardusMie3D` onto `KP2_LectDesk` `[3.22, 0.760, -2.35]` (`0.592 m` reach); `arya` reaches `[0.40, 0, -2.15]` approaching the desk's left flank.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `1-frame sprite flip or pop during turnaround, detached floating backpack, flat paper cutout silhouette, coffee cup visible outside box, sliding feet, camera clipping into lab PCs`.

---

## `SH005` — Desk Drop: Box Thud & Arya's Question (`SEQ02` / `SC03`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH005` · `SEQ02` (`Setup: The Cardboard Smuggle`) · `SC03` (`KP2_LectDesk Drop & Covert Sip`) · **`f480–f569`** (`90 frames` / **`3.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` front & left) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Plant `KardusMie3D` physically onto `KP2_LectDesk` (`[3.22, 0.760, -2.35]` at `f480` from `bangUtoh` step-in `[3.00, 0, -1.80]`), wake `abu`, and establish Mas Arya's immediate procedural suspicion (`A1`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS` 2-shot · Front-left 3/4 eye-level (`pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.54 m` · Oriented across `KP2_LectDesk` showing `arya` screen-left and `bangUtoh` screen-right.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f480–f483`):** `pos: [-0.95, 1.54, 2.20]`, `look: [1.56, 1.18, -2.05]`, `fov: 66`, `roll: 0` (`KardusMie3D` touching down onto `[3.22, 0.760, -2.35]`, `arya` walking in from left `[0.40, 0, -2.15]`).
   - **Travel (`f484–f507`):** Measured `moveSettle` (`24f` symmetric glide) to `pos: [-0.25, 1.54, 2.15]`, `look: [1.85, 1.18, -2.05]`, `fov: 58`, `roll: 0` tightening cleanly onto the desk two-shot as `bangUtoh` steps back to hold `[2.55, 0, -1.60]`.
   - **Land (`f508`):** Verified `ASPECT_9_16` MWS framing `arya` (`[0.95, 0, -2.35]`) left, `abu` waking on `catDesk` (`[2.36, 0.760, -2.65]`) center-left, `KardusMie3D` & `BoxSign3D` center-desk, and `bangUtoh` (`[2.55, 0, -1.60]`) right.
   - **Hold (`f509–f569`):** `61f` settled hold as `arya` delivers `A1` while `bangUtoh` sweats slightly and shifts into fake innocence.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `24f` symmetric ease-in-out, `fov: 66 -> 58`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 66° -> 58°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` anchored on `KP2_LectDesk` & `arya`/`bangUtoh` plane (`z ≈ -2.0 m`) · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh`: starts at step-in `[3.00, 0, -1.80]` (`f480–f486`, leaning slightly to set box down, `0.592 m <= 0.60 m` reach), then steps back via `computeWalkState()` (`gait: 'planted'`) to hold `[2.55, 0, -1.60]` (`f487–f508`) and holds `stance: 'stand'` (`f509–f569`), `yawDeg ≈ -35°`.
   - `CH-arya`: `computeWalkState()` (`gait: 'planted'`) walks Back/Left Corridor `[0.40, 0, -2.15] -> [0.95, 0, -2.35]` (`f480–f520`), then `stance: 'stand'` (`f521–f569`, zero XZ drift), `yawDeg ≈ +65°` (facing right toward desk & `bangUtoh`).
   - `CH-abu` (`[2.36, 0.760, -2.65]`): transitions `sleep -> tired` ear-twitch lift (`f482`) at the box thud.
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left facing right (`+X`) at `KardusMie3D` & `bangUtoh`; `bangUtoh` screen-right facing left (`-X`) toward `arya`.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`KardusMie3D` SET-DOWN (`f480`):** From step-in `[3.00, 0, -1.80]` (`0.592 m <= 0.60 m` reach), `bangUtoh` places box onto `KP2_LectDesk` at **`[3.22, 0.760, -2.35]`** (`minY = 0` flush on `y = 0.760 m`; remains resting there `f480–f1799`). `bangUtoh` keeps hands raised clearly above desk lip (`armPose: 'hold'`/`'raise'`, `handY >= 0.88 m`, **zero `'rest'`**).
    - `DrinkCup3D`: still concealed inside `KardusMie3D`; `BoxSign3D` static `[3.15, 0.870, -2.82]`; `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `bangUtoh` (`[3.00, 0, -1.80] -> [2.55, 0, -1.60]`), `arya` (`[0.40, 0, -2.15] -> [0.95, 0, -2.35]`), `abu` (`[2.36, 0.760, -2.65]`).
    - Pairwise distances: `bangUtoh ↔ arya >= 1.645 m`; `bangUtoh ↔ abu >= 1.064 m`; `arya ↔ abu >= 1.442 m` (all `>= 0.60 m`).
    - `checkCounterVisibility` & `checkBillboardSweep(0.04)`: PASS (`0` collisions, `handY >= 0.88 m`). `KardusMie3D` (`x ∈ [3.05, 3.39], z ∈ [-2.47, -2.23]`) keeps `>= 0.330 m` clearance from `BoxSign3D` and `>= 0.030 m` desk-edge margin.
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center-front aisle (`KP2_Lab_PC_1/3` edges well clear outside center framing).
    - **Midground:** `arya` left, `abu` on `catDesk`, `KardusMie3D` & `BoxSign3D` on `KP2_LectDesk`, `bangUtoh` right.
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). `KardusMie3D` casts soft down-left shadow across `KP2_LectDesk` oak surface.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`NOINK` `2×` Canvas2D + `uReliefMap`), 2D cat `abu`, matte 3D `KardusMie3D` (`Roughness >= 0.82`) and `BoxSign3D` (`NOINK` crisp `DILARANG MINUM / DENDA 250RB`).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `arya` shifts to `skeptical` narrowed eyes at `f480` (`A1` `f480–f569`); `abu` twitches ears at `f482` reacting to the `f480` thud.
    - `4f` blinks: `arya` at `f524–f527`, `bangUtoh` at `f502–f505` and `f552–f555`. RMS lip-sync on `arya` (`f480–f569`).
    - **Restrictions:** Zero `armPose: 'rest'` behind desk, zero foot slide after `f520`, zero camera drift after `f508`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Desk surface sits cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`); both faces stay in upper-mid frame. Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`A1`** (`arya`, `f480–f569`, **`10`** spoken words, `2.80 s` @ `3.575 wps`): `"Toh, kardus gede apaan tuh lo taruh di meja dosen?"`
    - **SFX:** Hollow cardboard thud on oak desk (`f480`) + soft sneaker/loafer steps (`f480–f520`) + lab AC hum.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH004` (`f479 -> f480`).
    - **Out:** Hard `cut` to `SH006` (`f569 -> f570`) reframing toward `bangUtoh` as he steps in to pull the cup out.
19. **Continuity Carry-Over:** `KardusMie3D` stays on `KP2_LectDesk` `[3.22, 0.760, -2.35]`; `arya` pauses at `[0.95, 0, -2.35]` ready to glance left at `KP2_Whiteboard`; `bangUtoh` holds `[2.55, 0, -1.60]` ready to step in at `f570`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `bangUtoh arms dropped hidden behind desk, arya standing behind desk occluded, coffee cup already on desk outside box, arya holding book`.

---

## `SH006` — Secret Pull-Out & Victory Sip (`SEQ02` / `SC03`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH006` · `SEQ02` (`Setup: The Cardboard Smuggle`) · `SC03` (`KP2_LectDesk Drop & Covert Sip`) · **`f570–f749`** (`180 frames` / **`6.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` front-right & left) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver Bang Utoh's smooth "kabel praktikum" bluff (`U4`), reveal the amber `DrinkCup3D` pulled from `KardusMie3D`, and land the cheeky secret sip while Mas Arya checks `KP2_Whiteboard`.
4. **Shot Size, Angle, Height & `tiltComp`:** `MS` 2-shot favoring right · 3/4 front eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.54 m` · Oriented toward `bangUtoh` & `KardusMie3D` with `arya` kept readable on screen-left.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f570–f573`):** `pos: [-0.25, 1.54, 2.15]`, `look: [1.95, 1.20, -2.05]`, `fov: 62`, `roll: 0` (`arya` screen-left turning his head toward `KP2_Whiteboard`, `bangUtoh` stepping in to `[3.00, 0, -1.80]` to reach into `KardusMie3D`).
   - **Travel (`f574–f660`):** Story-motivated `storyDolly` (`CamPath: 'dolly'`) easing smoothly right to `pos: [0.05, 1.54, 2.15]`, `look: [1.90, 1.20, -2.02]`, `fov: 61`, `roll: 0` as `bangUtoh` steps back to `[2.55, 0, -1.60]` with the cup.
   - **Land (`f661`):** Verified `ASPECT_9_16` MS framing `bangUtoh` lifting `DrinkCup3D` toward his mouth while `arya` still faces left toward `KP2_Whiteboard` (`f570–f719`).
   - **Hold (`f662–f749`):** `88f` living comedy hold: `bangUtoh` takes a blissful `35f` straw slurp (`f681–f715`), hears `arya` walk to `[1.45, 0, -2.35]` (`f720–f749`), and lowers the cup toward the desk beside `KardusMie3D` while stepping in to `[3.00, 0, -1.80]` right at `f749 -> f750`.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `storyDolly` (`CamPath: 'dolly'`, `fov: 62 -> 61`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 62° -> 61°`, passing `checkSafeFraming(0.88)` across `f570`, `f661`, and `f749`) · `FOCUS TARGET`: `viewAxisFocus` locked on `bangUtoh` and `DrinkCup3D` · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`), softening `KP2_Whiteboard` slightly behind `arya`.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh`: steps in `[2.55, 0, -1.60] -> [3.00, 0, -1.80]` at `f570` (`0.557 m` reach to cup), steps back to hold `[2.55, 0, -1.60]` (`f586–f735`), `yawDeg ≈ -28°` glancing left toward `arya` during `U4` (`f570–f718`), tipping head back slightly during sip (`f681–f715`), then snapping `nervous` at `f718` and stepping into `[3.00, 0, -1.80]` (`f736–f749`) to set the cup at `f750`.
   - `CH-arya`: `stance: 'stand'` at `[0.95, 0, -2.35]` facing `-X` toward `KP2_Whiteboard` (`f570–f719`, `yawDeg ≈ -115°`), then **`computeWalkState()` (`gait: 'planted'`)** walking `[0.95, 0, -2.35] -> [1.45, 0, -2.35]` (`f720–f749`) turning right (`yawDeg ≈ +65°`).
   - `CH-abu` (`[2.36, 0.760, -2.65]`): `stance: 'sit'`, blinking drowsily as amber cup emerges.
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left (back-turned/three-quarter left toward `KP2_Whiteboard` until `f719`, then turning right `+X` at `f720`), `bangUtoh` screen-right facing left/front-left.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DrinkCup3D` PICKUP (`f570`):** From step-in `[3.00, 0, -1.80]` (`0.592 m` reach to `KardusMie3D`), `bangUtoh` lifts `DrinkCup3D` (amber `#E68A2E` + red straw) into his right hand (`armPose: 'hold'`, `handY >= 0.95 m` -> `1.38 m` mouth level during `f681–f715`, `actorHandWorldPos` `rawZ`, **`f570–f749` in-hand window**).
    - `KardusMie3D`: remains resting on `KP2_LectDesk` `[3.22, 0.760, -2.35]`; `BoxSign3D` static `[3.15, 0.870, -2.82]`; `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Humans grounded `y = 0.000 m`; `abu` `y = 0.760 m`.
    - `arya` remains inside Back/Left Corridor (`[0.95, 0, -2.35] -> [1.45, 0, -2.35]`), finishing `0.60 m` left of `KP2_LectDesk` (`1.45 + 0.511 = 1.961 < 2.05`), `1.331 m` clear of `bangUtoh` hold and `0.958 m` clear of `abu`.
    - `checkCounterVisibility` & `checkBillboardSweep(0.04)`: PASS (`handY >= 0.95 m`, zero `'rest'`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Clean open desk front & center aisle; zero foreground props blocking `DrinkCup3D`.
    - **Midground:** `bangUtoh` holding glowing amber `DrinkCup3D` with red straw, `KardusMie3D` open-flapped on `KP2_LectDesk`, `abu` on `catDesk`, `arya` screen-left.
    - **Background:** `KP2_Whiteboard` flowcharts, `KP2_Flag`, `KP2_AC`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). **Visual Payoff:** Amber `#E68A2E` + red straw `#E5534B` of `DrinkCup3D` bursts cleanly out of the neutral cardboard box for the first time in the flashback.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D characters (`uReliefMap`, `NOINK` `2×` Canvas2D), matte `DrinkCup3D` (`Roughness >= 0.82`, zero glossy plastic highlight), `1.6 px` `#1b1626` world ink.
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` flashes fake-innocent wide grin at `f570` (`U4` `f570–f718`), switches to panicked wide-eyed `nervous` at `f718` (`2f` before `arya`'s `f720` step).
    - `4f` blinks: `bangUtoh` at `f612–f615`, `f680–f683` (blissful eyes-closed sip beat), and `f718–f721`; `arya` at `f645–f648`.
    - RMS lip-sync on `U4` (`f570–f718`), with `o` straw-sip mouth (`f681–f715` overlapping tail beat).
    - **Restrictions:** Zero XZ slide during stationary poses, zero camera drift after `f661`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `bangUtoh`'s hand/cup stay near chest/chin (`y ≈ 640–920 px`), well above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U4`** (`bangUtoh`, `f570–f718`, **`17`** spoken words, `4.76 s` @ `3.575 wps`): `"Cuma kabel praktikum buat tugas nanti, Mas! Baru aja gue ambil dari gudang lab bawah, aman kok!"`
    - **SFX:** Cardboard flap crease + light cup rattle (`f570`), brisk comedic straw slurp (`f681–f715`), soft loafer steps (`f720–f749`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH005` (`f569 -> f570`).
    - **Out:** Hard `cut` to `SH007` (`f749 -> f750`) on the cup touching down beside `KardusMie3D`.
19. **Continuity Carry-Over:** `bangUtoh` at step-in `[3.00, 0, -1.80]` sets `DrinkCup3D` onto `[2.80, 0.809, -2.32]` (`0.557 m` reach) between `abu` and `KardusMie3D` at `f750`; `arya` arrives at `[1.45, 0, -2.35]` facing `+X`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `arya looking at bangUtoh before f720, plastic specular gloss on coffee cup, straw clipping through glasses, bangUtoh holding laptop`.

---

## `SH007` — Blind-Spot Concealment & Rule Lecture (`SEQ03` / `SC04`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH007` · `SEQ03` (`Escalation: Inspection & Cat Stalk`) · `SC04` (`KP2_LectDesk Blind-Spot & Cat Desk`) · **`f750–f929`** (`180 frames` / **`6.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` 4-corner staging) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Show Bang Utoh concealing `DrinkCup3D` at `[2.80, 0.809, -2.32]`: Mas Arya (`x = 1.45`) misses the cup because `abu`'s 2D body (`0.56 m` tall at `x = 2.36, z = -2.65`) sits directly on the `x = 1.45 -> 2.80` sightline while `arya`'s upward eyeline (`y = 1.65 m`) locks onto `bangUtoh` and `BoxSign3D` (`y = 0.87 m`), as `KardusMie3D` frames the cup from the right (`x = 3.22`) while `arya` lectures (`A2`) and `bangUtoh` overacts a stiff salute (`U5`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS` 2-shot across desk · Front-left 3/4 eye-level (`pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.56 m -> 1.56 m` · Oriented across `KP2_LectDesk` framing `arya` left, `abu` + desk props center, `bangUtoh` front-right.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f750–f753`):** `pos: [0.20, 1.56, 2.20]`, `look: [2.25, 1.18, -2.12]`, `fov: 58`, `roll: 0` (captures `bangUtoh` at `[3.00, 0, -1.80]` setting `DrinkCup3D` upright at `[2.80, 0.809, -2.32]` on `f750`).
   - **Travel (`f754–f779`):** Measured `moveSettle` (`26f` symmetric glide) creeping subtly to `pos: [0.15, 1.56, 2.15]`, `look: [2.20, 1.18, -2.10]`, `fov: 58`, `roll: 0` as `bangUtoh` steps back to `[2.55, 0, -1.60]`.
   - **Land (`f780`):** Balanced MWS tableau (`0` framing errors) showing the spatial irony: `abu`'s 2D body (`0.56 m` tall at `x = 2.36, z = -2.65`) sits directly on `arya`'s `x = 1.45 -> 2.80` sightline while `arya`'s upward eyeline (`y = 1.65 m`) locks onto `bangUtoh` and `BoxSign3D` (`y = 0.87 m`), and `KardusMie3D` frames the cup from the right (`x = 3.22`).
   - **Hold (`f781–f929`):** `149f` living dialogue hold: `arya` gestures toward `BoxSign3D` (`f810`) delivering `A2`, then `bangUtoh` snaps a stiff salute on `U5` (`f874–f929`).
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `26f` symmetric ease-in-out, `fov: 58`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 58°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` on `KP2_LectDesk` & `arya`/`bangUtoh` plane · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-arya` (`[1.45, 0, -2.35]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ +65°` facing `+X` toward `BoxSign3D` and `bangUtoh`.
   - `CH-bangUtoh`: starts at step-in `[3.00, 0, -1.80]` (`f750` set-down, `0.557 m <= 0.60 m` reach), steps back via `computeWalkState()` (`gait: 'planted'`) to `[2.55, 0, -1.60]` (`f754–f775`), then `stance: 'stand'` straightening into rigid military salute (`f872–f929`), `yawDeg ≈ -35°`.
   - `CH-abu` (`[2.36, 0.760, -2.65]`): `stance: 'sit'`, head rotates gently toward `+X/+Z` (`f890–f929`) noticing the red straw.
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left facing right (`+X`), `bangUtoh` screen-right facing left (`-X`), `abu` center-desk turning head right (`+X/+Z`).
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DrinkCup3D` SET-DOWN (`f750`):** Placed upright on `KP2_LectDesk` from `[3.00, 0, -1.80]` (`0.557 m` reach) at **`[2.80, 0.809, -2.32]`** (`0.76 + 0.049`, `rotZ = 0`, `f750–f1439` upright window; unseen by `arya` due to `abu`'s `0.56 m` body at `x = 2.36, z = -2.65` on the `x = 1.45 -> 2.80` sightline and `arya`'s `y = 1.65 m` eyeline locked up on `bangUtoh`/`BoxSign3D`, framed on the right by `KardusMie3D` at `x = 3.22`).
    - `arya` right hand uses `armPose: 'point'` (`handY >= 0.90 m`, `> 0.88 m`, zero `'rest'`) gesturing toward `BoxSign3D` at `f810`.
    - `bangUtoh` snaps right hand up into `'raise'` temple salute (`handY >= 1.15 m`, `f872–f929`), left hand stiff at upper thigh/waist above desk line (`handY >= 0.88 m`, zero `'rest'`).
    - `KardusMie3D` at `[3.22, 0.760, -2.35]`, `BoxSign3D` at `[3.15, 0.870, -2.82]`, `DiegeticNote3D` & `Phone3D` `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Pairwise clearances: `arya ↔ bangUtoh = 1.331 m` (`1.645 m` at step-in), `bangUtoh ↔ abu = 1.067 m` (`1.064 m` at step-in), `arya ↔ abu = 0.958 m` (all `>= 0.60 m`).
    - `arya` at `x = 1.45 < 2.05` (`0.60 m` clear of desk); `bangUtoh` at `z = -1.60 > -2.20` (`0.60 m` clear of desk). Zero `armPose: 'rest'` behind desk (`checkCounterVisibility` & `checkBillboardSweep` PASS).
    - Desk props keep `>= 0.202 m` pairwise `checkPropOverlap` clearance (`DrinkCup3D` ↔ `KardusMie3D` = `0.202 m`, upright `DrinkCup3D` ↔ `abu` center = `0.550 m`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center-front aisle.
    - **Midground:** `arya` left, `abu` on `catDesk`, `DrinkCup3D` + `BoxSign3D` + `KardusMie3D` on `KP2_LectDesk`, `bangUtoh` right.
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Crimson `BoxSign3D` (`#D9383A`) and amber `DrinkCup3D` (`#E68A2E`) anchor the visual stakes on the desk.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`uReliefMap`, `NOINK` `2×` Canvas2D) + 2D `abu` on matte 3D `KampusSet` (`Roughness >= 0.82`, `1.6 px` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `arya` shifts to `focus` at `f750` (`A2` `f750–f873`); `bangUtoh` snaps into `nervous` salute at `f872` (`2f` before `U5` at `f874`).
    - `4f` blinks (`half/shut/shut/half`): `arya` at `f795–f798` and `f868–f871`; `bangUtoh` at `f812–f815` and `f870–f873`; `abu` at `f890–f893` as he spots the red straw.
    - RMS lip-sync: `arya` `A2` (`f750–f873`), `bangUtoh` `U5` (`f874–f929`).
    - **Restrictions:** Zero XZ slide after `f775`, zero `armPose: 'rest'` behind desk, zero camera drift after `f780`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Faces and desk props remain cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`A2`** (`arya`, `f750–f873`, **`14`** expanded spoken words, `3.92 s` @ `3.575 wps`): `"Inget aturan lab, Toh. Bawa minuman ke meja, denda 250RB."`
    - **`U5`** (`bangUtoh`, `f874–f929`, **`6`** spoken words, `1.68 s` @ `3.575 wps`): `"Siap, Mas! Meja lab aman bersih!"`
    - **SFX:** Light plastic cup base click on oak (`f750`), crisp acrylic double-tap/gesture cue on `BoxSign3D` (`f810`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH006` (`f749 -> f750`).
    - **Out:** Hard `cut` to `SH008` (`f929 -> f930`) dropping down to desk-level for `abu`'s sightline reveal.
19. **Continuity Carry-Over:** `DrinkCup3D` sits upright at `[2.80, 0.809, -2.32]`, `KardusMie3D` at `[3.22, 0.760, -2.35]`, `BoxSign3D` at `[3.15, 0.870, -2.82]`; `abu` has just spotted the red straw.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `cup floating above desk, cup already tipped over, bangUtoh hands hidden behind desk, arya touching cup, 2D HUD popup arrow`.

---

## `SH008` — Desk-Level Sightline Reveal: Mpus Abu Locks On (`SEQ03` / `SC04`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH008` · `SEQ03` (`Escalation: Inspection & Cat Stalk`) · `SC04` (`KP2_LectDesk Blind-Spot & Cat Desk`) · **`f930–f1079`** (`150 frames` / **`5.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` tabletop plane `y = 0.760 m`) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Visually prove the comedic dramatic irony over Mbak Rara's commentary (`R2`): while `abu`'s 2D body (`x = 2.36`) and `arya`'s upward eyeline kept `DrinkCup3D` unnoticed by `arya` and `KardusMie3D` frames it from the right (`x = 3.22`), the bright red straw sits completely exposed straight in front of `abu`'s lime-gold eyes.
4. **Shot Size, Angle, Height & `tiltComp`:** `MS -> CU` · Desk-level 3/4 eye-level (`pitch ~ 8° <= 12°`, **`tiltComp: false`**) · Camera height `1.34 m -> 1.26 m` (`>= 1.26 m` clear of all chairs) · Oriented across `abu` `[2.36, 0.760, -2.65]` toward `DrinkCup3D` `[2.80, 0.809, -2.32]`.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f930–f933`):** `pos: [1.05, 1.34, 0.25]`, `look: [2.72, 0.90, -2.42]`, `fov: 48`, `roll: 0` (clear of `bangUtoh` `[2.55, 0, -1.60]` and `arya` `[1.45, 0, -2.35]`; frames `abu` screen-left and `DrinkCup3D` + `BoxSign3D` + `KardusMie3D` screen-right).
   - **Travel (`f934–f978`):** Measured `moveSettle` (`45f` slow symmetric glide) forward-right to `pos: [1.35, 1.26, -0.15]`, `look: [2.56, 0.88, -2.45]`, `fov: 50`, `roll: 0` (verified `0` `checkSafeFraming` & `checkSightline` issues, narrowing cleanly onto `abu` and the red straw).
   - **Land (`f979`):** Crisp CU pairing `abu`'s lime-gold predator eyes with the amber `DrinkCup3D` and red straw (`BoxSign3D` crimson behind).
   - **Hold (`f980–f1079`):** `100f` tense hold as `abu` chirps (`SFX-ABU-2`), pupils dilate, and whiskers/ears lock onto the straw while `rara` delivers `R2` off-camera from Left-Aisle.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `45f` symmetric ease-in-out, `fov: 48 -> 50`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Natural perspective (`fov: 48° -> 50°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` locked on `abu` & `DrinkCup3D` · `DEPTH OF FIELD`: `LensPass` (`blur: 0.42`, `nearScale: 1.6`), softening `KP2_Whiteboard`/`KP2_Flag` behind the desk.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-abu` (`[2.36, 0.760, -2.65]` on `catDesk`): `stance: 'sit'` shifting weight forward slightly onto front paws (`expr: 'focus'`), tail tip twitching, `0.56 m` 2D `<CatBillboard />`.
   - `CH-arya` (`[1.45, 0, -2.35]`) & `CH-bangUtoh` (`[2.55, 0, -1.60]`): hold `stance: 'stand'` outside tight tabletop framing.
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'`, delivers VO `R2` from Left-Aisle.
9. **Facing, Eyeline & 180° Axis:** **Axis consistent:** `abu` on desk screen-left looking `+X/+Z` (screen-right/front) straight at the red straw of `DrinkCup3D`; `KardusMie3D` frames the cup from the right (`x = 3.22`), leaving the red straw unobstructed in `abu`'s sightline.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - All 3 desk props resting cleanly on `KP2_LectDesk`: `DrinkCup3D` upright `[2.80, 0.809, -2.32]`, `BoxSign3D` `[3.15, 0.870, -2.82]`, `KardusMie3D` `[3.22, 0.760, -2.35]`.
    - `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `abu` grounded flush on `y = 0.760 m` (`0.550 m` center distance to `DrinkCup3D`, `0` `checkBillboardSweep` hits).
    - Camera stays at `y >= 1.26 m` and `>= 1.88 m` clear of `bangUtoh` and `>= 2.20 m` clear of `arya`, with zero obstacle intersections (`checkSightline` PASS).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Soft oak desk front-left edge at bottom margin (well clear of `abu`'s paws and cup base).
    - **Midground:** `abu` (`[2.36, 0.760, -2.65]`), upright `DrinkCup3D` (`[2.80, 0.809, -2.32]`), `BoxSign3D` (`[3.15, 0.870, -2.82]`), `KardusMie3D` (`[3.22, 0.760, -2.35]`).
    - **Background:** Soft-focus `KP2_LectChair`, `KP2_Flag`, `KP2_AC`, and wall plaster.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Amber `#E68A2E` coffee + bright red straw `#E5534B` reflect warmly in `abu`'s lime-gold (`#b8d455`) gaze.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Strictly 2D `CAT_PRESETS.abu` (`NOINK` `2×` Canvas2D `720×660` + `uReliefMap` rim/AO) interacting visually with pure matte 3D props (`Roughness >= 0.82`, `1.6 px` `#1b1626` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `abu`'s ears perk sharply forward at `f930` (`R2` `f930–f1079`).
    - `4f` blink (`half/shut/shut/half`): `abu` blinks slowly at `f1024–f1027` while locking eyes on the straw; `talk` (`:3 -> meow` shape) opens cleanly for `SFX-ABU-2` at `f960–f990`.
    - **Restrictions:** Zero 3D cat mesh, zero paw touch yet (`abu` stays seated until `SH010` wind-up), zero camera drift after `f979`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Desk surface, `abu`, and `DrinkCup3D` sit cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`R2`** (`rara` off-screen VO, `f930–f1079`, **`17`** spoken words, `4.76 s` @ `3.575 wps`): `"Mas Arya sih emang nggak liat, tapi Mpus Abu udah ngincer sedotan merahnya dari atas meja lab!"`
    - **SFX:** **`SFX-ABU-2`** (`f960–f990`, soft curious cat trill / `mrrp`) + quiet lab room tone.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH007` (`f929 -> f930`).
    - **Out:** Hard `cut` to `SH009` (`f1079 -> f1080`) pulling back to the 180° two-shot as `bangUtoh` tries to shoo the cat silently.
19. **Continuity Carry-Over:** `abu` stays focused and crouches lower at `[2.36, 0.760, -2.65]`; upright `DrinkCup3D` untouched at `[2.80, 0.809, -2.32]`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `3D furry cat model, collar or bell on grey tabby cat, cat touching or tipping cup yet, human faces blocking desktop, glossy plastic cup sheen`.

---

## `SH009` — Secret Panic Warning & Arya's Suspicion (`SEQ03` / `SC04`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH009` · `SEQ03` (`Escalation: Inspection & Cat Stalk`) · `SC04` (`KP2_LectDesk Blind-Spot & Cat Desk`) · **`f1080–f1259`** (`180 frames` / **`6.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` 4-corner staging) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Show Bang Utoh desperately whispering and waving low to shoo `abu` away (`U6`) without alerting `arya`, only to trigger Mas Arya's laser-focused suspicion (`A3`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MS` 2-shot · Front-left 3/4 eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.52 m` · Oriented cleanly across `arya` (left), `abu` (desk-center), and `bangUtoh` (right).
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1080–f1083`):** `pos: [0.15, 1.54, 2.15]`, `look: [2.05, 1.24, -1.95]`, `fov: 56`, `roll: 0` (wide enough for both `arya` `[1.45, 0, -2.35]` and `bangUtoh` `[2.55, 0, -1.60]` plus `abu` crouched on `catDesk`).
   - **Travel (`f1084–f1111`):** Measured `moveSettle` (`28f` symmetric glide) pushing subtly to `pos: [0.25, 1.52, 1.95]`, `look: [2.05, 1.24, -1.95]`, `fov: 56`, `roll: 0` to frame expressions tightly.
   - **Land (`f1112`):** Verified `ASPECT_9_16` MS 2-shot (`0` framing errors) reading `bangUtoh`'s clenched-teeth panic wave, `abu`'s predator crouch, and `arya`'s narrowing eyes.
   - **Hold (`f1113–f1259`):** `147f` comedic tension hold carrying `U6` (`f1080–f1197`) straight into `arya`'s dry `A3` (`f1198–f1259`).
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `28f` symmetric ease-in-out, `fov: 56`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 56°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` locked on `bangUtoh`/`arya` dialogue plane · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), stiff torso facing front-left (`yawDeg ≈ -35°`), clenched teeth `nervous` grin while sneaking a low left-hand shooing wave (`f1080–f1197`), freezing stiff on `A3` (`f1196–f1259`).
   - `CH-arya` (`[1.45, 0, -2.35]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ +65°`, shifts from `neutral` to tight `skeptical` squint at `f1196` (`2f` before `A3`).
   - `CH-abu` (`[2.36, 0.760, -2.65]`): crouches lower on `catDesk`, ears flat forward, tail beginning slow predator swish.
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left staring right (`+X`) straight at `bangUtoh`; `bangUtoh` screen-right darting eyes between `abu` (desk-left) and `arya` (left).
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - `bangUtoh` left hand performs tight shooing flick (`armPose: 'raise'`, `handY >= 0.88 m`, strictly above `KP2_LectDesk` `0.80 m` lip, zero `'rest'`), right hand held tense near chest/waist (`>= 0.90 m`).
    - All desk props unchanged: `DrinkCup3D` upright `[2.80, 0.809, -2.32]`, `KardusMie3D` `[3.22, 0.760, -2.35]`, `BoxSign3D` `[3.15, 0.870, -2.82]`. `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `arya ↔ bangUtoh = 1.331 m`, `bangUtoh ↔ abu = 1.067 m`, `arya ↔ abu = 0.958 m` (all `>= 0.60 m`).
    - Zero `armPose: 'rest'` behind desk; `handY >= 0.88 m` (`checkCounterVisibility` & `checkBillboardSweep` PASS).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center aisle.
    - **Midground:** `arya` left, `abu` crouching on `catDesk` + desk props center, `bangUtoh` right.
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Story color remains anchored on the desk (`#E68A2E` + `#D9383A`).
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`NOINK` `2×` Canvas2D + `uReliefMap`), 2D `abu`, matte 3D `KampusSet` (`1.6 px` `#1b1626` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` snaps clenched-teeth `nervous` grin at `f1078–f1080` (`U6` `f1080–f1197`); `arya` squints (`skeptical`) at `f1196` (`2f` before `A3` at `f1198`).
    - `4f` blinks: `bangUtoh` rapid nervous blinks at `f1130–f1133` and `f1194–f1197`; `arya` unblinking stare through `A3`, blinking once at `f1244–f1247`.
    - RMS lip-sync: `bangUtoh` clenched `U6` (`f1080–f1197`), `arya` `A3` (`f1198–f1259`).
    - **Restrictions:** Zero XZ drift, zero `armPose: 'rest'`, zero camera drift after `f1112`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Faces and `bangUtoh`'s shooing hand stay cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U6`** (`bangUtoh`, `f1080–f1197`, **`13`** spoken words, `3.64 s` @ `3.575 wps`): `"Heh Mpus, awas ya! Itu bukan mainan buat lo, jangan deket-deket ke situ!"`
    - **`A3`** (`arya`, `f1198–f1259`, **`6`** spoken words, `1.68 s` @ `3.575 wps`): `"Lo bisik-bisik sama siapa barusan, Toh?"`
    - **SFX:** Tense quiet lab room tone accentuating the stage whisper.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH008` (`f1079 -> f1080`).
    - **Out:** Hard `cut` to `SH010` (`f1259 -> f1260`) tightening onto `abu`'s poised paw with the lone `rollPush` tension creep.
19. **Continuity Carry-Over:** `bangUtoh` caught mid-freeze on `A3`, ready to pivot straight into his fake thumbs-up (`U7`); `abu` crouched on `catDesk` locking onto the red straw.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `bangUtoh hands dropped below desk lip, arya smiling or distracted, cup already tipped, camera creeping during dialogue hold`.

---

## `SH010` — Tension Push & Countdown: Paw Wind-Up (`SEQ03` / `SC04`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH010` · `SEQ03` (`Escalation: Inspection & Cat Stalk`) · `SC04` (`KP2_LectDesk Blind-Spot & Cat Desk`) · **`f1260–f1439`** (`180 frames` / **`6.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `catDesk` & `KP2_LectDesk` + `bangUtoh` on right) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Coil comedic doom to breaking point: while Bang Utoh desperately lies with a sweaty thumbs-up (`U7`), the camera executes the episode's **only** `0.14%/f` tension push + `4.5°` Dutch roll onto `abu`'s raising paw as Mbak Rara counts down (`R3`), ending at the top of `strikeEnvelope` (`f1436–f1439`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MCU -> CU` · Slight Dutch tension (`roll: 0° -> +4.5°`, `pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.42 m -> 1.38 m` (`>= 1.38 m` clear of all chairs) · Oriented diagonally across `abu` & `DrinkCup3D` toward `bangUtoh` on background-right.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1260`):** `pos: [0.95, 1.42, 0.95]`, `look: [2.52, 1.12, -2.25]`, `fov: 54`, `roll: 0` (`abu` + `DrinkCup3D` foreground-left/center of desk, `bangUtoh` sweating on right).
   - **Travel (`f1260–f1279` roll + `f1260–f1439` push):** `rollPush` tilts smoothly `0° -> +4.5°` over `20f` (`f1260–f1279`), while **`settleCreep: 0.0014` (`REF_PUSH_CREEP`)** creeps toward `look` reaching verified Land pose `pos: [1.05, 1.38, 0.65]`, `look: [2.48, 1.12, -2.25]`, `fov: 54`, `roll: 4.5` (`0` framing or chair-AABB failures).
   - **Land (`f1439`):** Push stops cleanly right on frame `f1439` as `abu`'s right paw finishes its `4f` wind-up (`f1436–f1439`) poised high above the red straw!
   - **Hold:** Continuous `0.14%/f` tension creep carries the buildup; NO frozen pause before the hard cut to impact.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `rollPush` (`CamPath: 'dolly'`, `roll: 0° -> +4.5°` over `20f`, `fov: 54`) + **`settleCreep: 0.0014` (`REF_PUSH_CREEP`)** · **`handheld: 0`** · `KICKS`: None (`0`, push stops at `f1439` just before the `SH011` hit).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Natural perspective (`fov: 54°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` locked onto `abu`'s paw & `DrinkCup3D` red straw · `DEPTH OF FIELD`: `LensPass` (`blur: 0.42`, `nearScale: 1.6`); `bangUtoh` on background-right remains readable in soft tension context.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-abu` (`[2.36, 0.760, -2.65]` on `catDesk`): `stance: 'sit'` crouched tense, `pawRaise: 'right'`, tail swishing sharply; executes **`strikeEnvelope` Phase 1 (`4f` wind-up `f1436–f1439`)** lifting right paw cleanly above desk lip (`pawReach` smooth).
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), stiff strained grin (`strain` / `nervous` sweat drop), right arm raised in forced thumbs-up, `yawDeg ≈ -35°`.
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'`, delivers `R3` off-screen.
9. **Facing, Eyeline & 180° Axis:** **180° axis preserved:** `abu` left-center facing `+X/+Z` toward the red straw; `bangUtoh` right-background glancing nervously down-left toward `abu` and left toward `arya`.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - `bangUtoh` right hand executes `'raise'` forced thumbs-up (`handY >= 0.92 m`, zero `'rest'`).
    - `DrinkCup3D` upright `[2.80, 0.809, -2.32]`, `KardusMie3D` `[3.22, 0.760, -2.35]`, `BoxSign3D` `[3.15, 0.870, -2.82]`. `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `abu` grounded at `y = 0.760 m` (`0.550 m` center distance to `DrinkCup3D`); `bangUtoh` at `[2.55, 0, -1.60]` (`1.067 m` clear of `abu`, `handY >= 0.92 m`).
    - Camera `[0.95..1.05, 1.42..1.38, 0.95..0.65]` stays `y >= 1.38 m` (`> 0.98 m` chair tops) and clear of `KP2_Lab_PC_3` (`x < 1.15`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open aisle floor; desk front corner clear of `abu`'s paw and `DrinkCup3D`.
    - **Midground:** `abu` (`catDesk`), upright `DrinkCup3D` with red straw, `BoxSign3D`, `KardusMie3D`.
    - **Background:** `bangUtoh` in nervous thumbs-up pose on right, `KP2_Flag` & `KP2_Whiteboard` edge.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Amber cup `#E68A2E` + crimson sign `#D9383A` dominate the encroaching center frame.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** 2D `CAT_PRESETS.abu` + 2.5D volumetric `bangUtoh` (`NOINK` `2×` Canvas2D + `uReliefMap`) on matte 3D `KampusSet` (`Roughness >= 0.82`, `1.6 px` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` snaps forced grin & thumbs-up at `f1260` (`U7` `f1260–f1377`), then freezes horrified at `f1376` (`2f` before `R3` at `f1378`).
    - `4f` blinks: `bangUtoh` rapid sweat-blinks at `f1310–f1313` and `f1376–f1379`; `abu` locks an unblinking predator stare (`f1320–f1439`) after one blink at `f1302–f1305`.
    - `strikeEnvelope` starts at `f1436–f1439` (`4f` wind-up raise).
    - **Restrictions:** Zero handheld float (`handheld: 0`), `roll` caps strictly at `+4.5°`, zero premature cup movement before `f1446`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `abu`'s raised paw, `DrinkCup3D`, and `bangUtoh`'s face sit cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U7`** (`bangUtoh`, `f1260–f1377`, **`13`** spoken words, `3.64 s` @ `3.575 wps`): `"Eh nggak, Mas! Cuma nyemangatin si kucing biar nggak tidur terus di meja!"`
    - **`R3`** (`rara` off-screen VO, `f1378–f1439`, **`6`** spoken words, `1.68 s` @ `3.575 wps`): `"Tuh, kakinya udah siap... tiga, dua..."`
    - **SFX:** Tense quiet lab hush under `R3` countdown (no artificial whoosh).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH009` (`f1259 -> f1260`).
    - **Out:** Hard `cut` to `SH011` (`f1439 -> f1440`), **immediately resetting Dutch `roll` from `+4.5°` back to `0°`** and shifting DOF back to the wide desk impact plane.
19. **Continuity Carry-Over:** `abu`'s right paw sits coiled at peak wind-up (`f1439`) directly entering the `6f` tense hold (`f1440–f1445`) and `1f` strike (`f1446`) in `SH011`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `cup already spilled, cat paw still resting on desk at f1439, Dutch roll exceeding 8 degrees, handheld camera shake, 3D cat mesh`.

---

## `SH011` — Climax Impact: 15 Hz Paw Strike & Spill (`SEQ04` / `SC05`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH011` · `SEQ04` (`Climax, Payoff & Loop Closure`) · `SC05` (`KP2_LectDesk Impact, Fine & Loop Reset`) · **`f1440–f1559`** (`120 frames` / **`4.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` 4-corner tableau) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver the instantaneous comedic catastrophe (`abu` bats `DrinkCup3D` onto its side with a `15 Hz` camera kick at `f1446`), followed by Bang Utoh's frozen horror and Mas Arya's ice-cold deadpan punchline (`A4`).
4. **Shot Size, Angle, Height & `tiltComp`:** `MS` 3/4 eye-level (horizon cleanly leveled to **`roll: 0°`**, `pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.50 m` · Oriented across `arya` (left), `abu` + desk props (center), `bangUtoh` (right).
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1440–f1445`):** `pos: [0.15, 1.54, 2.15]`, `look: [2.15, 1.18, -2.10]`, `fov: 56`, `roll: 0` (`abu` poised in `6f` wind-up hold above `DrinkCup3D`).
   - **Travel (`f1440–f1446` -> settle `f1454`):** Brisk `punchIn` (`CamPath: 'punch'`) pushing inward to `pos: [0.35, 1.50, 1.75]`, `look: [2.15, 1.18, -2.10]`, `fov: 56`, `roll: 0` and **stopping cleanly on the `f1446` strike**, where `snap15hz` fires for `7f` (`f1446–f1452`).
   - **Land (`f1453`):** Clean `0°` level MS (`0` framing errors) framing tipped amber `DrinkCup3D` (`rotZ = +1.45 rad`), innocent `abu`, frozen `bangUtoh`, and deadpan `arya`.
   - **Hold (`f1454–f1559`):** `106f` comedic aftermath hold as `arya` delivers `A4` completely deadpan while `bangUtoh` stays shell-shocked.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `punchIn` (`CamPath: 'punch'`, `fov: 56`, `roll: 0`) stopping on hit (`f1446`) · **`handheld: 0`** · **`settleCreep: 0`** · **`KICKS`:** **`snap15hz`** (`7f` frame-alternating sign flip `d % 2 ? -1 : 1` at `f1446–f1452` + optional `fovPunch`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 56°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` reset on the hard cut onto `KP2_LectDesk` & `arya`/`bangUtoh` (`z ≈ -2.1 m`) · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-abu` (`[2.36, 0.760, -2.65]`): completes **`strikeEnvelope` (`f1440–f1445` 6f tense hold -> `f1446` 1f right paw swipe -> `f1447–f1454` 8f follow-through)**, then sits completely innocent (`stance: 'sit'`, `expr: 'smug'`).
   - `CH-arya` (`[1.45, 0, -2.35]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ +65°`, shifts `2f` early (`f1463`) to icy `smug`/deadpan staring right at `KardusMie3D` & `bangUtoh`.
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ -35°`, freezes in `shock` (`hatPop: 1`, mouth wide, shoulders rigid).
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left facing right (`+X`) toward the spilled cup and `bangUtoh`; `bangUtoh` screen-right staring down-left in horror at the tipped cup.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DrinkCup3D` TIPPED (`f1446`):** Knocked onto its side at **`[2.80, 0.809, -2.32]`** (`rotZ = +1.45 rad`, exact AABB `x ∈ [2.6865, 2.8539], y ∈ [0.760, 0.8628], z ∈ [-2.3673, -2.2727]`, `f1446–f2069` tipped state; minimal rim-edge spill detail).
    - `bangUtoh` hands freeze hovering in shock above desk lip (`armPose: 'raise'`, `handY >= 0.96 m`, zero `'rest'`); `arya` arms held calm beside torso (`handY >= 0.90 m`, zero `'rest'`).
    - `KardusMie3D` `[3.22, 0.760, -2.35]`, `BoxSign3D` `[3.15, 0.870, -2.82]`. `DiegeticNote3D` & `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `arya ↔ bangUtoh = 1.331 m`, `bangUtoh ↔ abu = 1.067 m`, `arya ↔ abu = 0.958 m` (all `>= 0.60 m`).
    - Tipped `DrinkCup3D` keeps `0.196 m` clearance from `KardusMie3D`, `0.439 m` from `BoxSign3D` (`checkPropOverlap` PASS). Zero `armPose: 'rest'` behind desk.
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Clean open center aisle.
    - **Midground:** `arya` left, `abu` on `catDesk`, newly tipped `DrinkCup3D` + `BoxSign3D` + `KardusMie3D` center-desk, shocked `bangUtoh` right.
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Tipped `#E68A2E` coffee cup + red straw visually ignite right next to `#D9383A` `BoxSign3D`.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`uReliefMap`, `NOINK` `2×` Canvas2D) + 2D `abu` on matte 3D `KampusSet` (`Roughness >= 0.82`, `1.6 px` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `strikeEnvelope`: `6f` tense hold (`f1440–f1445`) -> `1f` paw strike (`f1446`) -> `8f` damped follow (`f1447–f1454`).
    - `2f` reaction lead: `bangUtoh` snaps to `shock` at `f1446` on contact; `arya` drops to icy deadpan at `f1463` (`2f` before `A4` at `f1465`).
    - `4f` blinks: `abu` innocent slow blink at `f1482–f1485`; `bangUtoh` shocked blink at `f1512–f1515`; `arya` delivers `A4` (`f1465–f1559`) completely unblinking until `f1554–f1557`.
    - **Restrictions:** Zero 15f slow wobble (strictly `7f` alternating-sign `snap15hz` kick), zero foot slide, zero camera drift after `f1453`.
16. **Subtitle Safe Band & Pure Cinema Rule:** Desk props and faces stay cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`SFX-ABU-3`** (`f1446–f1464`): sharp paw thwack + hollow plastic cup clatter + coffee splash + innocent high meow (`abu` mouth opens `:3 -> meow`, zero spoken words).
    - **`A4`** (`arya`, `f1465–f1559`, **`10`** spoken words, `2.80 s` @ `3.575 wps`): `"Wah. Kabel praktikum lo sekarang rasa es kopi susu ya?"`
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH010` (`f1439 -> f1440`), resetting `4.5°` Dutch roll to `0°`.
    - **Out:** Hard `cut` to `SH012` (`f1559 -> f1560`) as `bangUtoh` pleads and `arya` draws `DiegeticNote3D`.
19. **Continuity Carry-Over:** `DrinkCup3D` stays tipped (`rotZ = +1.45 rad`) at `[2.80, 0.809, -2.32]` for the remainder of the episode; `abu` sits innocently at `[2.36, 0.760, -2.65]`; `arya` reaches for `DiegeticNote3D` at `f1560`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `Dutch roll still tilted, cup remaining upright after f1446, massive flooded coffee puddle covering whole floor, slow 15-frame sine wobble instead of crisp impact, arya laughing`.

---

## `SH012` — Bargaining Refuted & Fine Slip Drawn (`SEQ04` / `SC05`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH012` · `SEQ04` (`Climax, Payoff & Loop Closure`) · `SC05` (`KP2_LectDesk Impact, Fine & Loop Reset`) · **`f1560–f1739`** (`180 frames` / **`6.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` 4-corner confrontation) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver Bang Utoh's desperate excuse blaming Mpus Abu (`U8`) while Mas Arya calmly produces `DiegeticNote3D` (`"DENDA LAB: Rp250.000"`), shuts down the excuse in one deadpan line (`A5`), and steps in to `[1.72, 0, -2.15]` to slap the slip onto the desk.
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS / MS` 2-shot · Front-left 3/4 eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.52 m` · Oriented across `arya` (left) and `bangUtoh` (right) with `abu` + tipped cup visible between them.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1560–f1563`):** `pos: [0.10, 1.54, 2.20]`, `look: [2.05, 1.25, -1.98]`, `fov: 56`, `roll: 0` (`bangUtoh` throwing empty hands up pleadingly, `arya` drawing `DiegeticNote3D` at `f1560`).
   - **Travel (`f1564–f1591`):** Measured `moveSettle` (`28f` symmetric glide) settling subtly closer to `pos: [0.35, 1.52, 1.85]`, `look: [2.15, 1.25, -1.90]`, `fov: 54`, `roll: 0`.
   - **Land (`f1592`):** Clean 2-shot (`0` framing errors) centering the confrontation between `bangUtoh`'s frantic pointing at `abu` and `arya`'s steady presentation of `DiegeticNote3D`.
   - **Hold (`f1593–f1739`):** `147f` dialogue hold: `bangUtoh` finishes `U8` (`f1560–f1674`), then `arya` delivers `A5` (`f1675–f1739`) while stepping in `[1.45, 0, -2.35] -> [1.72, 0, -2.15]` (`f1722–f1739`, `0.569 m` reach) and raising `DiegeticNote3D` (`f1730–f1739`) right before the desk-slap cut.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `28f` symmetric ease-in-out, `fov: 56 -> 54`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 56° -> 54°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` locked on `arya`, `DiegeticNote3D`, and `bangUtoh` · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-arya`: `stance: 'stand'` at `[1.45, 0, -2.35]` (`f1560–f1721`), `yawDeg ≈ +65°`, `smug` -> `angry`/stern authority (`f1673`), then walks via `computeWalkState()` (`gait: 'planted'`) to step-in `[1.72, 0, -2.15]` (`f1722–f1739`) while raising `DiegeticNote3D` smoothly (`f1730–f1739`, `strikeEnvelope` wind-up/hold).
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ -35°`, gesturing with open pleading hands pointing left toward `abu` (`f1560–f1674`), then deflating at `f1673`.
   - `CH-abu` (`[2.36, 0.760, -2.65]`): `stance: 'sit'`, serene blinking (`expr: 'happy'` `^ ^` eyes as `bangUtoh` panics).
9. **Facing, Eyeline & 180° Axis:** **180° axis locked:** `arya` screen-left facing right (`+X`), `bangUtoh` screen-right facing left (`-X`), `abu` centered on desk between them.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DiegeticNote3D` PICKUP (`f1560`):** `arya` draws `"DENDA LAB: Rp250.000"` cleanly into his right hand (`armPose: 'hold'`, `handY >= 1.15 m`, `actorHandWorldPos` `rawZ`, **`f1560–f1739` in-hand window**).
    - `bangUtoh` uses `'raise'` pleading palms & left-index point toward `abu` (`handY >= 1.00 m`, zero `'rest'`).
    - Desk cluster unchanged: `DrinkCup3D` tipped `[2.80, 0.809, -2.32]`, `KardusMie3D` `[3.22, 0.760, -2.35]`, `BoxSign3D` `[3.15, 0.870, -2.82]`. `Phone3D`: `'none'`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - `arya ↔ bangUtoh = 1.331 m` (`1.327 m` at step-in), `bangUtoh ↔ abu = 1.067 m`, `arya ↔ abu = 0.958 m -> 0.812 m` (all `>= 0.60 m`).
    - `arya` step-in `[1.72, 0, -2.15]` keeps `0.33 m` left of `minX = 2.05` and `0.05 m` front of `maxZ = -2.20` (`0` `checkBillboardSweep` collisions). Zero `'rest'` behind desk.
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Clean open center aisle.
    - **Midground:** `arya` holding crimson-bordered `DiegeticNote3D`, `abu` + tipped cup + `KardusMie3D` + `BoxSign3D` on desk, `bangUtoh` pleading right.
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Locked front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). Crimson `#D9383A` on `DiegeticNote3D` echoes `BoxSign3D` and intensifies the penalty visual motif.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`NOINK` `2×` Canvas2D + `uReliefMap`), 2D `abu`, `DiegeticNote3D` `NOINK` crisp text (`DENDA LAB / Rp250.000`), matte 3D `KampusSet` (`1.6 px` `#1b1626` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` launches pleading wave at `f1560` (`U8` `f1560–f1674`); `arya` hardens brow at `f1673` (`2f` before `A5` at `f1675`).
    - `4f` blinks: `bangUtoh` at `f1608–f1611` and `f1666–f1669`; `arya` at `f1620–f1623`; `abu` happy squint-blink at `f1645–f1648`.
    - `arya` steps in (`f1722–f1739`) and raises `DiegeticNote3D` (`f1730–f1739`) priming `strikeEnvelope` for the `f1740` desk slap.
    - **Restrictions:** Zero XZ foot slide during stationary segments, zero garbled text on `DiegeticNote3D`, zero camera drift after `f1592`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `DiegeticNote3D` and both faces sit high above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U8`** (`bangUtoh`, `f1560–f1674`, **`13`** spoken words, `3.64 s` @ `3.575 wps`): `"Bentar Mas, yang nyenggol kan Mpus Abu! Masa gue juga yang bayar dendanya?!"`
    - **`A5`** (`arya`, `f1675–f1739`, **`7`** spoken words, `1.96 s` @ `3.575 wps`): `"Yang nyelundupin ke meja lab emang siapa?"`
    - **SFX:** Crisp paper slip rustle (`f1560`) + loafer step-in (`f1722–f1739`) + indoor lab AC hum.
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH011` (`f1559 -> f1560`).
    - **Out:** Hard `cut` to `SH013` (`f1739 -> f1740`), shifting DOF cleanly onto the 3D desk prop cluster for the overhead slap insert.
19. **Continuity Carry-Over:** `arya` at step-in `[1.72, 0, -2.15]` slaps `DiegeticNote3D` at `f1740` onto `[2.26, 0.764, -2.33]` (`0.569 m` reach) right beside tipped `DrinkCup3D`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `garbled or unreadable fine slip text, multiple fine slips, bangUtoh holding cardboard box yet, arya sitting down`.

---

## `SH013` — 3D-Prop-Only Top-Down Insert: 250RB Desk Slap (`SEQ04` / `SC05`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH013` · `SEQ04` (`Climax, Payoff & Loop Closure`) · `SC05` (`KP2_LectDesk Impact, Fine & Loop Reset`) · **`f1740–f1799`** (`60 frames` / **`2.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, strictly the 3D prop layout on `KP2_LectDesk` `x ∈ [2.09, 3.39], z ∈ [-2.84, -2.225]`) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Punctuate the legal finality (`A6`: `"Denda 250RB!"`) with a crisp **3D-prop-only** overhead insert slamming `DiegeticNote3D` (`[2.26, 0.764, -2.33]`) onto `KP2_LectDesk` beside tipped `DrinkCup3D` (`[2.80, 0.809, -2.32]`), `KardusMie3D` (`[3.22, 0.760, -2.35]`), and `BoxSign3D` (`[3.15, 0.870, -2.82]`).
4. **Shot Size, Angle, Height & `tiltComp`:** `INS` · High-angle overhead top-down (`pitch ~ 89° > 12°`, **`tiltComp: true`**) · Camera height `2.65 m -> 2.55 m` (`1.89 m -> 1.79 m` above desk top `y = 0.760 m`, `+0.002 m` Z gimbal-safe offset `z = -2.348` vs `look z = -2.35`) · Oriented straight down onto the 4 pure 3D props on `KP2_LectDesk`—**STRICTLY ZERO 2D character billboards inside the overhead view**.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1740`):** `pos: [2.75, 2.65, -2.348]`, `look: [2.75, 0.78, -2.35]`, `fov: 74`, `roll: 0` (covers the entire 4-prop cluster `x ∈ [2.09, 3.39], z ∈ [-2.84, -2.225]` cleanly with zero 2D characters in frame; `abu` at `[2.36, 0.760, -2.65]` is excluded/masked from the 3D-props-only insert cone).
   - **Travel (`f1740–f1754`):** Crisp `topDownInsert` (`CamPath: 'punch'`) descending `0.10 m` to `pos: [2.75, 2.55, -2.348]`, `look: [2.75, 0.78, -2.35]`, `fov: 76`, `roll: 0` (`+0.002 m` Z gimbal-safe offset preserved) while **`snap15hz` (`f1740–f1746`)** fires on the `f1740` desk slap.
   - **Land (`f1755`):** Razor-sharp overhead still life (`0` framing errors) of all 4 storytelling 3D props (`BoxSign3D`, tipped `DrinkCup3D`, `KardusMie3D`, and flat `DiegeticNote3D`).
   - **Hold (`f1756–f1799`):** `44f` graphic hold letting `"DENDA LAB: Rp250.000"` + `"DILARANG MINUM / DENDA 250RB"` + tipped amber cup register completely while `A6` echoes, `arya` steps back to `[1.45, 0, -2.35]` off-insert, and `rara` (off-insert) lifts `Phone3D` at `f1770`.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `topDownInsert` (`CamPath: 'punch'`, `+0.002 m` Z gimbal-safe offset, `fov: 74 -> 76`, `tiltComp: true`) · **`handheld: 0`** · **`settleCreep: 0`** · **`KICKS`:** **`snap15hz`** (`7f` alternating-sign frame kick `f1740–f1746` on the `f1740` oak slap + optional `fovPunch`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide overhead perspective (`fov: 74° -> 76°`, `0` edge clipping across `9:16`) · `FOCUS TARGET`: `viewAxisFocus` updated on hard cut to `KP2_LectDesk` surface (`y = 0.764 m`) · `DEPTH OF FIELD`: `LensPass` (`blur: 0.42`), crisp across all 4 3D props on the desk plane while `KP2_Floor` far below softens.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - **Overhead Insert Frame:** Pure 3D props ONLY (**zero 2D character cards inside the overhead camera view**).
   - Off-camera cast: `CH-arya` at step-in `[1.72, 0, -2.15]` completes the `1f` `strikeEnvelope` slap at `f1740` (`0.569 m` reach) then steps back via `computeWalkState()` (`gait: 'planted'`) to `[1.45, 0, -2.35]`; `CH-abu` `[2.36, 0.760, -2.65]`; `CH-bangUtoh` `[2.55, 0, -1.60]`; `CH-rara` `[-0.70, 0, -0.25]` lifts `Phone3D` off-camera at `f1770`.
9. **Facing, Eyeline & 180° Axis:** **Pure 3D-Prop Overhead Insert (`07-camera-bible.md` §1.5):** Upright text orientation readable cleanly (`-Z` top of frame toward `BoxSign3D`, `+Z` bottom of frame toward `DiegeticNote3D`/`DrinkCup3D`/`KardusMie3D`), preserving screen-left = `DiegeticNote3D` (`x = 2.26`) and screen-right = `KardusMie3D` (`x = 3.22`).
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DiegeticNote3D` SET-DOWN (`f1740`):** Slapped flat onto `KP2_LectDesk` at **`[2.26, 0.764, -2.33]`** (`0.76 + 0.004 m`, AABB `x ∈ [2.09, 2.43], z ∈ [-2.435, -2.225]`, `f1740–f1919` flat window). No 2D character billboard enters the overhead insert view.
    - `DrinkCup3D` tipped `[2.80, 0.809, -2.32]` (`rotZ = +1.45 rad`); `KardusMie3D` `[3.22, 0.760, -2.35]`; `BoxSign3D` `[3.15, 0.870, -2.82]`.
    - **`Phone3D` PICKUP (`f1770`):** Off-camera `rara` (`[-0.70, 0, -0.25]`) lifts `Phone3D` into right hand (`handY >= 1.18 m`, `rawZ`, `f1770–f1949`), preparing `SH014`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - All 4 desk props strictly inside `KP2_LectDesk` (`x ∈ [2.09, 3.39], z ∈ [-2.84, -2.225], y = 0.760..0.980 m`) with `>= 0.025 m` edge margin.
    - Verified `checkPropOverlap` gaps (`>= 0.030 m`): `DiegeticNote3D ↔ DrinkCup3D = 0.257 m`, `DrinkCup3D ↔ KardusMie3D = 0.196 m`, `KardusMie3D ↔ BoxSign3D = 0.330 m`, `DrinkCup3D ↔ BoxSign3D = 0.439 m`, `DiegeticNote3D ↔ BoxSign3D = 0.619 m` (minimum gap `0.196 m`, **zero overlaps**).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Clean unobstructed overhead air (`y = 2.65 -> 2.55 m`, strictly below `KP2_Ceiling` `3.40 m`).
    - **Midground (Primary Plane):** Natural oak `KP2_LectDesk` top (`y = 0.760 m`) carrying `BoxSign3D` (upper-right), `DiegeticNote3D` (lower-left), tipped `DrinkCup3D` (lower-center), and `KardusMie3D` (lower-right).
    - **Background:** Narrow margin of `KP2_Floor` surrounding the desk edge.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`) raking softly across the oak desk grain (`Roughness >= 0.82`), casting crisp soft down-left shadows from `KardusMie3D`, `BoxSign3D`, and tipped `DrinkCup3D`. Full story-color triad (`#E68A2E` + `#D9383A`) fills the frame.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Pure matte 3D props (`Roughness >= 0.82`, `shininess: 0`) with thin `1.6 px` `#1b1626` world ink + sharp `NOINK` `CanvasTexture` lettering on `DiegeticNote3D` and `BoxSign3D`. **Zero 2D character billboards rendered in frame.**
15. **Acting, Timing & Motion Restrictions:**
    - `strikeEnvelope` `1f` desk slap impact lands at `f1740`, accompanied by `7f` `snap15hz` (`f1740–f1746`).
    - **Restrictions:** **STRICTLY ZERO 2D character cards (`ActorBillboard` or `CatBillboard`) visible in overhead view**, zero floating paper above `y = 0.764 m`, zero garbled text, zero camera drift after `f1755`.
16. **Subtitle Safe Band & Pure Cinema Rule:** All 4 3D props sit inside `y = 320–1320 px` (`1080×1920`), keeping `SUB_STACK = 'label-above'` (`1485–1690 px`) clean oak desk / floor margin. Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`A6`** (`arya` off-insert VO, `f1740–f1799`, **`6`** expanded spoken words, `1.68 s` @ `3.575 wps`): `"Denda 250RB!"`
    - **SFX:** Crisp flat palm-on-paper oak desk slap (`f1740`) + subtle off-camera smartphone wake chime (`f1770`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH012` (`f1739 -> f1740`, DOF + angle jump onto desk props).
    - **Out:** Hard `cut` to `SH014` (`f1799 -> f1800`) jumping to center-aisle OTS as `rara` displays the math roast on `Phone3D`.
19. **Continuity Carry-Over:** `DiegeticNote3D` rests flat at `[2.26, 0.764, -2.33]`, tipped `DrinkCup3D` at `[2.80, 0.809, -2.32]`, `BoxSign3D` at `[3.15, 0.870, -2.82]`, `KardusMie3D` at `[3.22, 0.760, -2.35]` (ready for `bangUtoh`'s `f1800` grab); `rara` already holds `Phone3D` ready for `SH014`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `any 2D character billboard or cat card in overhead view, human body inside top-down frame, fine slip floating above desk, overlapping props, unreadable or misspelled DENDA LAB Rp250.000 text, glossy plastic desk`.

---

## `SH014` — Center-Aisle OTS: Rara's 262RB Roast & Box Grab (`SEQ04` / `SC05`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH014` · `SEQ04` (`Climax, Payoff & Loop Closure`) · `SC05` (`KP2_LectDesk Impact, Fine & Loop Reset`) · **`f1800–f1919`** (`120 frames` / **`4.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, open center aisle between back PC rows looking across `rara` `[-0.70, 0, -0.25]` to `KP2_LectDesk`) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver Mbak Rara's razor-sharp mathematical roast (`R4`: `"Hemat 12RB, malah tekor 262RB. Jenius."`) via `Phone3D` on screen-left while `bangUtoh` steps in to `[3.00, 0, -1.80]` to snatch empty `KardusMie3D` off the desk (`f1800`) and steps back to `[2.55, 0, -1.60]` in the background.
4. **Shot Size, Angle, Height & `tiltComp`:** `WS / MWS` center-aisle OTS · Eye-level (`pitch ~ 4° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.54 m` · Oriented from the open center aisle `+X/-Z` across `rara`'s raised `Phone3D` toward `arya` and `bangUtoh` at `KP2_LectDesk`.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1800–f1803`):** `pos: [-0.50, 1.54, 3.75]`, `look: [0.68, 1.22, -1.25]`, `fov: 78`, `roll: 0` (open center aisle between PC rows `|x| >= 1.15`; `rara` `[-0.70, 0, -0.25]` holds `Phone3D` clear on screen-left, `arya` visible center-left background, `bangUtoh` at step-in `[3.00, 0, -1.80]` grabbing `KardusMie3D`).
   - **Travel (`f1804–f1829`):** Measured `moveSettle` (`26f` symmetric glide) easing forward-right to `pos: [-0.45, 1.54, 3.58]`, `look: [0.64, 1.22, -1.25]`, `fov: 76`, `roll: 0`, tightening cleanly while keeping all 4 characters safely inside `checkSafeFraming(0.88)`.
   - **Land (`f1830`):** Verified `ASPECT_9_16` OTS composition (`0` framing errors): `rara` + `Phone3D` sharp screen-left, `arya` & `bangUtoh` (back at hold `[2.55, 0, -1.60]`) + `KP2_LectDesk` readable in background-right.
   - **Hold (`f1831–f1919`):** `89f` comedic hold as `rara` taps/tilts `Phone3D` (`f1860` calculator ding) delivering the punch of `R4` while `bangUtoh` clutches his useless cardboard box in defeat and `arya` steps in `[1.45, 0, -2.35] -> [1.72, 0, -2.15]` at the tail (`f1905–f1919`) ready to lift `DiegeticNote3D` at `f1920`.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `26f` symmetric ease-in-out, `fov: 78 -> 76`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide perspective (`fov: 78° -> 76°`, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` shifted on the hard cut onto `rara` & `Phone3D` (`~4.0 m`) · `DEPTH OF FIELD`: `LensPass` (`blur: 0.42`, `nearScale: 1.6`); `rara` + `Phone3D` sharp while `bangUtoh` snatching `KardusMie3D` remains clearly readable in background depth.
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ +55°` (three-quarter front-right facing camera/desk), deadpan smirk (`smug`).
   - `CH-bangUtoh`: starts at step-in `[3.00, 0, -1.80]` (`f1800` snatching `KardusMie3D`, `0.592 m` reach), steps back via `computeWalkState()` (`gait: 'planted'`) to hold `[2.55, 0, -1.60]` (`f1812–f1829`), then holds `stance: 'stand'` in `strain`/`shock`, `yawDeg ≈ -35°`.
   - `CH-arya`: holds `[1.45, 0, -2.35]` (`f1800–f1904`), then walks via `computeWalkState()` (`gait: 'planted'`) to step-in `[1.72, 0, -2.15]` (`f1905–f1919`) ready for `f1920` pickup.
   - `CH-abu` (`[2.36, 0.760, -2.65]`): `stance: 'sit'`, serene on desk.
9. **Facing, Eyeline & 180° Axis:** **180° axis strictly preserved (`07-camera-bible.md` §1.3):** `rara` on **screen-left** facing right/camera; `arya` in **center-left** background; `bangUtoh` on **screen-right** facing left toward `arya`/desk. Zero screen-side flip!
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults (`mic`, `laptop`, `book`) suppressed (`'none'`).
    - **`Phone3D` (`f1770–f1949`):** Held clearly in `rara`'s right hand (`armPose: 'hold'`, `handY >= 1.18 m`, `actorHandWorldPos` `rawZ`). *Prompt-level visual detail:* screen displays `"12RB + 250RB = 262RB"` (`#7ec8e3` + crisp dark digits, below `1.0` bloom threshold; see `06-visual-style-bible.md` §6 assumption note).
    - **`KardusMie3D` PICKUP (`f1800`):** From step-in `[3.00, 0, -1.80]` (`0.592 m <= 0.60 m` reach), `bangUtoh` snatches `KardusMie3D` off `KP2_LectDesk` (`[3.22, 0.760, -2.35]`) into both hands (`armPose: 'hold'`, `handY >= 0.95 m`, `rawZ`, **`f1800–f2069` held window**).
    - `DiegeticNote3D` remains flat on desk `[2.26, 0.764, -2.33]` (`f1740–f1919`); `DrinkCup3D` tipped `[2.80, 0.809, -2.32]`; `BoxSign3D` `[3.15, 0.870, -2.82]`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - Humans grounded `y = 0.000 m`; `abu` `y = 0.760 m`.
    - `rara` at `[-0.70, 0, -0.25]` maintains `>= 0.45 m` X / `>= 0.93 m` Z clearance from `KP2_Lab_PC_1`, and `>= 2.98 m` from `arya` / `>= 3.52 m` from `bangUtoh`.
    - Camera `[-0.50..-0.45, 1.54, 3.75..3.58]` stays strictly inside the open center aisle between back PC rows (`|x| >= 1.15`, `y = 1.54 > 0.98` chair tops). Zero `armPose: 'rest'` behind desk (`bangUtoh` `handY >= 0.95 m`).
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center aisle between workstation rows (`KP2_Lab_PC_0..3` edges clear outside center corridor).
    - **Midground:** `rara` (`[-0.70, 0, -0.25]`) + raised `Phone3D` on screen-left (`Phone3D` never covers `rara`'s glasses/eyes or `bangUtoh`'s upper body).
    - **Background:** `arya` center-left, `abu` + tipped cup + `DiegeticNote3D` on `KP2_LectDesk`, `bangUtoh` right clutching empty `KardusMie3D`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Constant front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`). `Phone3D` screen (`#7ec8e3`, `< 1.0` bloom threshold) casts faint `uLocalLight` Reinhard-clamped fill onto `rara`'s hand without over-bloom.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`NOINK` `2×` Canvas2D + `uReliefMap`) on matte 3D `KampusSet` (`1.6 px` `#1b1626` world ink). `Phone3D` uses `NOINK` screen plane (`z = +0.0052 m`).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `rara` flashes dry `smug` brow lift at `f1800` (`2f` before `R4` at `f1802`).
    - `4f` blinks: `rara` at `f1838–f1841` and `f1892–f1895`; `bangUtoh` rapid shock-blink at `f1860–f1863` on the calculator ding.
    - RMS lip-sync on `rara` (`f1802–f1918`).
    - **Restrictions:** Zero XZ foot slide during stationary poses, zero camera drift after `f1830`, zero microphone in `rara`'s hand.
16. **Subtitle Safe Band & Pure Cinema Rule:** `rara`'s face, `Phone3D`, and `bangUtoh` stay cleanly above `SUB_STACK = 'label-above'` (`1485–1690 px`). Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`R4`** (`rara`, `f1802–f1918`, **`13`** expanded spoken words, `3.64 s` @ `3.575 wps`): `"Hemat 12RB, malah tekor 262RB. Jenius."`
    - **SFX:** Brisk cardboard snatch scrape off oak (`f1800`), dry smartphone calculator ding (`f1860`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH013` (`f1799 -> f1800`).
    - **Out:** Hard `cut` to `SH015` (`f1919 -> f1920`) shifting focus back to the Hero 3/4 MWS desk convergence.
19. **Continuity Carry-Over:** `bangUtoh` holds empty `KardusMie3D` in both hands at `[2.55, 0, -1.60]`; `arya` stands at step-in `[1.72, 0, -2.15]` ready to lift `DiegeticNote3D` from the desk at `f1920`; `rara` prepares to lower `Phone3D` at `f1950`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `rara holding a microphone, Phone3D screen glowing with bloom blowout, Phone3D covering rara face or bangUtoh face, bangUtoh sliding across floor without planted steps, 180-degree screen side swap`.

---

## `SH015` — Loop Convergence: Broken Disbelief (`SEQ04` / `SC05`)

1. **Shot ID, Sequence, Scene & Runtime/Frames:** `SH015` · `SEQ04` (`Climax, Payoff & Loop Closure`) · `SC05` (`KP2_LectDesk Impact, Fine & Loop Reset`) · **`f1920–f2069`** (`150 frames` / **`5.00 s`** at `30 fps`, estimated).
2. **Location & Time of Day:** `LOC-kampus-lab-fik21` (`KampusSet`, `KP2_LectDesk` hero corner & center aisle) · Continuous noon indoor (`indoorLight(LIGHTS.noon)`).
3. **Story Purpose:** Deliver Bang Utoh's deflated closing lament (`U9`: `"...cuma gara-gara..."`) while returning every camera coordinate, character pose, and 3D prop state into **exact 1:1 convergence** with `SH001` Start (`f0`) for an invisible `2070f` replay loop.
4. **Shot Size, Angle, Height & `tiltComp`:** `MWS` · 3/4 front-left eye-level (`pitch ~ 5° <= 12°`, **`tiltComp: false`**) · Camera height `1.54 m -> 1.56 m` · Oriented identically to `SH001` `f0` across `arya`, `abu` + tipped cup, `BoxSign3D`, and `bangUtoh`.
5. **Camera Position & Start → Travel → Land → Hold:**
   - **Start (`f1920–f1923`):** `pos: [0.25, 1.54, 1.85]`, `look: [2.15, 1.18, -2.05]`, `fov: 56`, `roll: 0` (framing the desk confrontation cleanly as `arya` lifts `DiegeticNote3D` at `f1920`).
   - **Travel (`f1924–f1965`):** Measured `moveSettle` (`42f` gentle symmetric glide) easing back-left to **`pos: [-0.05, 1.56, 2.20]`, `look: [2.15, 1.18, -2.10]`, `fov: 56`, `roll: 0`** — **exact pixel match to `SH001` Start (`f0`)**.
   - **Land (`f1966`):** Exact `SH001` `f0` Hero 3/4 MWS tableau (`bangUtoh` right clutching `KardusMie3D`, `arya` left holding `DiegeticNote3D`, `abu` sitting calmly beside tipped `DrinkCup3D` & `BoxSign3D`).
   - **Hold (`f1967–f2069`):** `103f` living resolution hold: `abu` licks his right paw (`f1990–f2025`, `SFX-ABU-4`) then rests it calmly beside the tipped cup (`f2050–f2069`), `rara` pockets `Phone3D` (`f1950`), and `bangUtoh` finishes `U9` (`f2068`) settling at `f2069` with eyes open (`shock`) matching `f0` identically.
6. **Primary Camera Move, `CamPath`, `handheld: 0`, `settleCreep` & `KICKS`:** One primary move: `moveSettle` (`CamPath: 'linear'`, `42f` symmetric ease-in-out landing at `[-0.05, 1.56, 2.20]`, `fov: 56`, `roll: 0`) · **`handheld: 0`** · **`settleCreep: 0`** · `KICKS`: None (`0`).
7. **Lens / Perspective, FOV, DOF & `viewAxisFocus`:** Wide-natural perspective (`fov: 56°`, exact `SH001` `f0` FOV, passing `checkSafeFraming(0.88)`) · `FOCUS TARGET`: `viewAxisFocus` updated on the hard cut onto the `KP2_LectDesk` / `bangUtoh` hero triangle (`z ≈ -2.1 m`) · `DEPTH OF FIELD`: `LensPass` moderate (`blur: 0.42`).
8. **Subject, Posture, `computeWalkState()` & `yawDeg`:**
   - `CH-bangUtoh` (`[2.55, 0, -1.60]`): `stance: 'stand'` (zero XZ drift), `yawDeg ≈ -35°`, shifts from `sad` disbelief (`f1920–f2055`) back into wide-eyed `shock` (`hatPop: 1`) by `f2065–f2069` matching `f0`.
   - `CH-arya`: starts at step-in `[1.72, 0, -2.15]` lifting `DiegeticNote3D` (`f1920`, `0.569 m` reach), steps back via `computeWalkState()` (`gait: 'planted'`) to hold `[1.45, 0, -2.35]` (`f1930–f1950`), then holds `stance: 'stand'` deadpan (`yawDeg ≈ +65°`) matching `f0`.
   - `CH-abu` (`[2.36, 0.760, -2.65]` on `catDesk`): `stance: 'sit'`, licks right paw (`f1990–f2025`), then places paw calmly beside the tipped cup (`f2050–f2069`) matching `f0`.
   - `CH-rara` (`[-0.70, 0, -0.25]`): `stance: 'stand'`, lowers/pockets `Phone3D` (`f1950`), off-frame left edge matching `f0`.
9. **Facing, Eyeline & 180° Axis:** **180° axis locked identically to `SH001` `f0`:** `arya` screen-left facing right (`+X/+Z`); `bangUtoh` screen-right facing left (`-X/-Z`); `abu` center-desk looking calmly outward.
10. **Hands, `NO_DEFAULT_PROP`, `actorHandWorldPos` `rawZ` & Prop Lifecycle:**
    - Preset defaults suppressed (`'none'`).
    - **`DiegeticNote3D` PICKUP (`f1920`):** From step-in `[1.72, 0, -2.15]` (`0.569 m <= 0.60 m` reach), `arya` lifts `"DENDA LAB: Rp250.000"` off `KP2_LectDesk` (`[2.26, 0.764, -2.33]`) back into his right display pose (`armPose: 'hold'`, `handY >= 1.15 m`, `rawZ`, **`f1920–f2069`**, loops into `f0–f89`).
    - **`Phone3D` LOWERED (`f1950`):** `rara` pockets `Phone3D` back to **`'none'`** (`f1950–f2069`, loops into `f0`).
    - `KardusMie3D`: held by `bangUtoh` both hands (`armPose: 'hold'`, `handY >= 0.95 m`, `rawZ`, `f1800–f2069`, loops into `f0`).
    - `DrinkCup3D` tipped `[2.80, 0.809, -2.32]` (`rotZ = +1.45 rad`); `BoxSign3D` static `[3.15, 0.870, -2.82]`.
11. **Spatial Grounding, Corridors, Clearances & `checkCounterVisibility`:**
    - All final clearances identical to `SH001`: `bangUtoh ↔ arya = 1.331 m`, `bangUtoh ↔ abu = 1.067 m`, `arya ↔ abu = 0.958 m` (all `>= 0.60 m`).
    - Camera `[0.25..-0.05, 1.54..1.56, 1.85..2.20]` stays strictly inside open center aisle clear of `KP2_Lab_PC_1/3` (`|x| >= 1.15`) and chairs (`y >= 1.54 > 0.98`). Zero `armPose: 'rest'` behind desk.
12. **Foreground, Midground, Background, Parallax & Occlusion:**
    - **Foreground:** Open center-aisle floor.
    - **Midground:** Exact `SH001` tableau (`arya`, `abu`, tipped `DrinkCup3D`, `BoxSign3D`, `bangUtoh` + `KardusMie3D`, `DiegeticNote3D`).
    - **Background:** `KP2_Whiteboard`, `KP2_Flag`, `KP2_AC`, `KP2_LectChair`.
13. **Lighting & Color (`indoorLight(LIGHTS.noon)`):** Identical front-upper-right noon key (`azimuth = 36°`, `elevation = 46°`, `shadow.radius = 3.0`), guaranteeing zero luminance or shadow jump across `f2069 -> f0`.
14. **Visual Style (`POST_HYBRID_25D` & `NOINK`):** Volumetric 2.5D humans (`NOINK` `2×` Canvas2D + `uReliefMap`) + 2D `abu` on matte 3D `KampusSet` (`Roughness >= 0.82`, `1.6 px` world ink).
15. **Acting, Timing & Motion Restrictions:**
    - `2f` reaction lead: `bangUtoh` slumps into `sad` disbelief at `f1920` (`U9` `f1920–f2068`), then widens eyes into `shock` at `f2065` as `U9` trails off.
    - `4f` blinks (`half/shut/shut/half`): `bangUtoh` at `f1962–f1965` and `f2018–f2021` (eyes strictly **open** on `f2060–f2069` so `f0` is open!); `arya` at `f1985–f1988`; `abu` contented squint-blink at `f2028–f2031`.
    - **Restrictions:** Zero XZ drift after `f1950`, zero closed eyes in `f2065–f2069`, zero camera drift after `f1966`.
16. **Subtitle Safe Band & Pure Cinema Rule:** `SUB_STACK = 'label-above'` (`1485–1690 px`) clears cleanly as `bangUtoh`'s `U9` hands straight into `U1`. Zero 2D HUD boxes.
17. **VO Line ID & SFX Cues (`AUDIO CUE`):**
    - **`U9`** (`bangUtoh`, `f1920–f2068`, **`17`** spoken words, `4.76 s` @ `3.575 wps`): `"Jatah uang makan seminggu anak kos langsung ludes tak bersisa di atas meja lab ini cuma gara-gara..."`
    - **SFX:** Crisp paper lift snap (`f1920`), **`SFX-ABU-4`** (`f1990–f2025`, faint contented purr), clean loop cut (`f2069 -> f0`) ready for `U1` (`f4`).
18. **Transition In / Out:**
    - **In:** Hard `cut` from `SH014` (`f1919 -> f1920`).
    - **Out:** **Seamless hard `cut` loop back to `SH001` (`f2069 -> f0`)** with 100% identical camera pose, cast positions/expressions, and prop states.
19. **Continuity Carry-Over (Loop Convergence Lock -> `SH001` `f0`):**
    - Camera: `pos [-0.05, 1.56, 2.20]`, `look [2.15, 1.18, -2.10]`, `fov 56°`, `roll 0°`, `handheld: 0`, `DEFAULT_CREEP = 0`.
    - Cast: `bangUtoh` `[2.55, 0, -1.60]` (`shock`, holding `KardusMie3D`), `arya` `[1.45, 0, -2.35]` (`deadpan`, holding `DiegeticNote3D`), `rara` `[-0.70, 0, -0.25]` (`Phone3D: 'none'`), `abu` `[2.36, 0.760, -2.65]` (`sit`, paw beside tipped `DrinkCup3D`).
    - Desk Props: `DrinkCup3D` tipped `[2.80, 0.809, -2.32]` (`rotZ = +1.45 rad`), `BoxSign3D` `[3.15, 0.870, -2.82]`.
20. **Generation & Shot-Specific Negative Prompt:**
    - *Summary:* Derive Layer E/F from fields 1–19.
    - *Negative Prompt:* Generic studio negative + `closed eyes at f2069 breaking f0 loop, Phone3D still held at f2069, DiegeticNote3D still lying on desk at f2069, camera position mismatched from [-0.05, 1.56, 2.20]`.
