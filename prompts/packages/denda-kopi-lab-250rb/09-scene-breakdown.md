# 09. Scene Breakdown (Layer C) — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** Layer C (`prompts/SHOWRUNNER_MASTER_PROMPT.md` §2.C) · **Reads From:** `05-environment-bible.md`, `08-sequence-breakdown.md` · **Feeds:** `10-shot-list.md`, `11-shot-prompts.md`  
> **Location Lock:** All 5 scenes (`SC01`–`SC05`) occur continuously inside **`LOC-kampus-lab-fik21`** (`KampusSet` — Lab Komputer FIK 2.1, `public/sets/kampus.boxes.json`).

---

## 1. Room-Wide Spatial Safety & Corridor Rules (`engine/core/spatial.ts`)

1. **Ground & Surface Contact:**
   - All human characters (`bangUtoh`, `arya`, `rara`) stand and walk strictly on `KP2_Floor` (`y = 0.000 m`). Locomotion uses `computeWalkState()` (`gait: 'planted'`, zero XZ slide during `stance: 'stand'`).
   - `abu` (2D `<CatBillboard />`, height `0.56 m`) remains grounded on `KP2_LectDesk` at `[2.36, 0.760, -2.65]` (`0.31 m` from `minX = 2.05`, `0.25 m` from `minZ = -2.90`, `0` `checkBillboardSweep` collisions at `margin = 0.04 m` against all desk props and `KP2_LectChair`).
2. **Separated Z Walk Corridors (Zero Head-On Collisions):**
   - **Front Corridor (`z ∈ [-1.80, -0.35]`):** Owned exclusively by `bangUtoh` (`[0.10, 0, -0.35]` -> `[0.95, 0, -0.75]` -> `[1.55, 0, -1.05]` -> `[2.55, 0, -1.60]` hold mark, with `computeWalkState()` step-in to `[3.00, 0, -1.80]` for `f480`, `f570`, `f750`, and `f1800` desk reaches `<= 0.592 m`, then step-back to `[2.55, 0, -1.60]`).
   - **Back/Left Corridor (`z ∈ [-2.55, -1.85]`):** Owned exclusively by `arya` (`[-0.82, 0, -1.85]` -> `[-0.20, 0, -1.95]` -> `[0.40, 0, -2.15]` -> `[0.95, 0, -2.35]` -> `[1.45, 0, -2.35]` hold mark, with `computeWalkState()` step-in to `[1.72, 0, -2.15]` for `f1740` slap and `f1920` pickup `0.569 m` reach, then step-back to `[1.45, 0, -2.35]`). Minimum Z separation during simultaneous movement is `>= 0.75 m`.
   - **Left-Aisle Observer Zone (`x ∈ [-0.85, -0.55], z ∈ [-0.45, 0.25]`):** Owned by `rara` (`[-0.70, 0, -0.25]`), clear of `KP2_Lab_PC_1` (`x <= -1.15, z >= 0.68`) by `>= 0.45 m` in X and `>= 0.93 m` in Z.
3. **Verified Pairwise Actor Clearances (`>= 0.60 m`):**
   - `bangUtoh` `[0.95, 0, -0.75]` ↔ `rara` `[-0.70, 0, -0.25]` = **`1.724 m`** (`>= 0.60 m`)
   - `bangUtoh` `[0.95, 0, -0.75]` ↔ `arya` `[-0.82, 0, -1.85]` = **`2.084 m`** (`>= 0.60 m`)
   - `bangUtoh` `[1.55, 0, -1.05]` ↔ `arya` `[0.40, 0, -2.15]` = **`1.591 m`** (`>= 0.60 m`)
   - `bangUtoh` `[2.55, 0, -1.60]` ↔ `arya` `[1.45, 0, -2.35]` = **`1.331 m`** (`>= 0.60 m`)
   - `bangUtoh` `[2.55, 0, -1.60]` ↔ `abu` `[2.36, 0.760, -2.65]` = **`1.067 m`** horizontal (`>= 0.60 m`)
   - `bangUtoh` `[3.00, 0, -1.80]` ↔ `arya` `[1.45, 0, -2.35]` = **`1.645 m`** (`>= 0.60 m`)
   - `bangUtoh` `[3.00, 0, -1.80]` ↔ `arya` `[1.72, 0, -2.15]` = **`1.327 m`** (`>= 0.60 m`)
   - `bangUtoh` `[3.00, 0, -1.80]` ↔ `abu` `[2.36, 0.760, -2.65]` = **`1.064 m`** horizontal (`>= 0.60 m`)
   - `arya` `[1.45, 0, -2.35]` ↔ `abu` `[2.36, 0.760, -2.65]` = **`0.958 m`** horizontal (`>= 0.60 m`; `1.45 + 0.511 torsoHalfW = 1.961 < 2.05` desk `minX`)
   - `arya` `[1.72, 0, -2.15]` ↔ `abu` `[2.36, 0.760, -2.65]` = **`0.812 m`** horizontal (`>= 0.60 m`, `0` `checkBillboardSweep` collisions)
4. **`checkCounterVisibility` & `KP2_LectDesk` Prop Coordinates (`checkPropOverlap >= 0.196 m`):**
   - `KP2_LectDesk` spans `x ∈ [2.05, 3.45], z ∈ [-2.90, -2.20]`, top surface `y = 0.760 m`, lip `maxY = 0.800 m`.
   - Neither `arya` (`x = 1.45` / `1.72 < 2.05`) nor `bangUtoh` (`z = -1.60` / `-1.80 > -2.20`) stands occluded behind `KP2_LectDesk`. All desk-adjacent hand gestures use `armPose: 'hold' | 'point' | 'raise'` with **`handY >= 0.880 m`** (`0.800 + 0.080 m`) — **ZERO `armPose: 'rest'`** behind or beside the desk.
   - `abu` sits at `[2.36, 0.760, -2.65]` (`x ∈ [2.055, 2.665]` billboard, `x ∈ [2.15, 2.57]` body footprint; `0.550 m` reach to `DrinkCup3D`). All 4 desk-placed 3D props keep `>= 0.025 m` edge margin and `>= 0.196 m` pairwise `checkPropOverlap` clearance:
     - `BoxSign3D`: `[3.15, 0.870, -2.82]` (`x ∈ [2.93, 3.37], z ∈ [-2.84, -2.80]`)
     - `KardusMie3D`: `[3.22, 0.760, -2.35]` (`x ∈ [3.05, 3.39], z ∈ [-2.47, -2.23]`)
     - `DrinkCup3D` (upright & tipped `rotZ = +1.45 rad`): `[2.80, 0.809, -2.32]` (upright `x ∈ [2.752, 2.848]`; tipped `x ∈ [2.6865, 2.8539], z ∈ [-2.3673, -2.2727]`)
     - `DiegeticNote3D` (flat): `[2.26, 0.764, -2.33]` (`x ∈ [2.09, 2.43], z ∈ [-2.435, -2.225]`)
5. **Camera-Safe Bounds & Obstacle Avoidance (`0 / 30` Pose Failures):**
   - Stage/desk cameras operate inside `x ∈ [-2.85, 1.45], z ∈ [-0.15, 2.20], y ∈ [1.26, 1.56]`, `SH013` overhead 3D-prop-only insert operates at `[2.75, 2.65 -> 2.55, -2.348]` (`y <= 2.65`, clear of ceiling), and `SH014` wide OTS operates inside the unobstructed center aisle between PC rows (`x ∈ [-0.50, -0.45], z ∈ [3.58, 3.75], y = 1.54`)—strictly above `0.98 m` chairs (`KP2_Lab_Chair_*`, `KP2_LectChair`), clear of `KP2_Lab_PC_0..3` (`|x| >= 1.15`), `KP2_Shelf`, and `KP2_ProjectorMount` (`y >= 3.10 m` near `z ∈ [-0.40, 0.40]`).

---

## 2. Scene Layer C Specifications (`SC01`–`SC05`)

### `SC01` in `SEQ01` — `LOC-kampus-lab-fik21` (`KP2_LectDesk` Hook Tableau, `f0–f89`, `90f` = `3.0 s`)

```text
SCENE SC01 in SEQ01 — location LOC-kampus-lab-fik21 (KP2_LectDesk Hero Corner)
Spatial map: Open front teaching floor in front of KP2_LectDesk [2.05..3.45, y=0.76, z=-2.90..-2.20]. Camera travels inside open center stage [-0.05, 1.56, 2.20] -> [0.22, 1.52, 1.85] (fov 56, roll 0), clear of KP2_Lab_PC_1/3 (|x| >= 1.15, z ∈ [0.68, 1.32]), chairs (y <= 0.98), and KP2_ProjectorMount (y >= 3.10).
Blocking:
  - CH-bangUtoh: [2.55, 0, -1.60], stance: 'stand' (zero XZ drift), facing three-quarter left toward desk/arya (`yawDeg ~ -35°`), eyes wide in shock, both hands ('hold', handY >= 0.95 m) clutching empty KardusMie3D (actorHandWorldPos rawZ).
  - CH-arya: [1.45, 0, -2.35], stance: 'stand', standing 0.60 m left of KP2_LectDesk (1.331 m clear of bangUtoh, 0.958 m clear of abu), facing screen-right (+X/+Z, yawDeg ~ +65°), deadpan expression, right arm ('hold', handY >= 1.15 m) displaying DiegeticNote3D ("DENDA LAB: Rp250.000").
  - CH-abu: [2.36, 0.760, -2.65] (catDesk), stance: 'sit', calm smug posture, right paw resting innocently beside tipped DrinkCup3D (1.067 m clear of bangUtoh, 0.958 m clear of arya).
  - CH-rara: [-0.70, 0, -0.25] (Left-Aisle Observer Zone, >= 1.9 m clear of all actors), Phone3D pocketed ('none'), watching from off-frame left edge.
Action: Frame 0 opens mid-consequence in exact loop alignment with f2069. At f4, bangUtoh gasps into U1 ("Kopi 12RB, denda 250RB?!") shaking empty KardusMie3D slightly while arya holds the fine slip steady and abu gives a slow smug blink + purr-chirp at f74–f86.
Foreground / midground / background:
  - Foreground: Open center aisle; clean unobstructed view of desk corner.
  - Midground: bangUtoh [2.55, 0, -1.60], arya [1.45, 0, -2.35], abu [2.36, 0.760, -2.65], and KP2_LectDesk props (tipped DrinkCup3D [2.80, 0.809, -2.32] rotZ=+1.45 rad, BoxSign3D [3.15, 0.870, -2.82]).
  - Background: KP2_Whiteboard flowchart headers, KP2_Flag, KP2_AC, and KP2_LectChair.
Lighting: indoorLight(LIGHTS.noon, azimuth=36°, elevation=46°, shadow.radius=3.0); soft front-upper-right key casting soft down-left shadows onto floor and whiteboard; GRADE_PRESETS.noon.
Atmosphere: Crisp noon indoor classroom air, zero decorative dust or particles.
Sound bed: Quiet indoor lab AC hum + pizzicato stop at f4 + bangUtoh U1 + SFX-ABU-1 purr-chirp (f74–f86).
Shots in this scene: SH001 (f0–f89).
```

---

### `SC02` in `SEQ02` — `LOC-kampus-lab-fik21` (Aisle Sneak-In & Approach, `f90–f479`, `390f` = `13.0 s`)

```text
SCENE SC02 in SEQ02 — location LOC-kampus-lab-fik21 (Front Corridor + Left-Aisle Observer)
Spatial map: Entry from center aisle [0.10, 0, -0.35] along Front Corridor (z ∈ [-1.80, -0.35]) toward KP2_LectDesk front hold [2.55, 0, -1.60] / step-in [3.00, 0, -1.80]. Parallel Back/Left Corridor (z ∈ [-2.55, -1.85]) stays >= 0.75 m behind Front Corridor. Left-Aisle Observer [-0.70, 0, -0.25] sits clear of KP2_Lab_PC_1 (x <= -1.15, z >= 0.68). Verified cameras: SH002 [-0.30, 1.42, 2.20] -> [0.55, 1.38, 1.95], SH003 [-2.85, 1.50, 2.20] -> [-2.75, 1.50, 2.15] (left-back diagonal clear of KP2_Lab_PC_1 & chairs), SH004 [0.25, 1.38, 1.45] -> [1.45, 1.38, 0.95].
Blocking:
  - CH-bangUtoh (Front Corridor, y=0.000, computeWalkState() planted):
    - SH002 (f90–f209): walks [0.10, 0, -0.35] -> [0.95, 0, -0.75] carrying KardusMie3D both hands (handY >= 0.95 m, rawZ).
    - SH003 (f210–f329): walks [0.95, 0, -0.75] -> [1.55, 0, -1.05] (f210–f270), then stance: 'stand' at [1.55, 0, -1.05] (f271–f329, zero XZ drift; min dist to rara = 1.724 m).
    - SH004 (f330–f479): stance: 'stand' at [1.55, 0, -1.05] (f330–f409) turning/boasting during declared orbitArc (continuous yawDeg via rig360.ts), right hand taps KardusMie3D flap while left cradles base; walks [1.55, 0, -1.05] -> [2.55, 0, -1.60] -> step-in [3.00, 0, -1.80] (f410–f479) ready to set the box at f480.
  - CH-rara (Left-Aisle Observer): anchored at [-0.70, 0, -0.25], stance: 'stand' (zero XZ drift), Phone3D pocketed ('none'), leans slightly and points ('point', handY >= 1.10 m) past bangUtoh toward arya & BoxSign3D in SH003.
  - CH-arya (Back/Left Corridor, y=0.000, computeWalkState() planted): walks [-0.82, 0, -1.85] -> [-0.20, 0, -1.95] (SH002–SH003) -> [0.40, 0, -2.15] (SH004), checking lab rules/board, maintaining >= 1.591 m pairwise distance from bangUtoh.
  - CH-abu: [2.36, 0.760, -2.65] on catDesk, stance: 'sleep' (curled/drowsy in deep background).
Action: bangUtoh tiptoes into the lab cradling sealed KardusMie3D (DrinkCup3D hidden inside); rara whispers warning R1 pointing out arya and the 250RB sign; bangUtoh smugly pats the box claiming it holds "kabel praktikum" and marches to KP2_LectDesk.
Foreground / midground / background:
  - Foreground: Soft edge of KP2_Lab_PC_1 monitor/desk corner in SH002/SH003 (never covering faces or props); rara's foreground shoulder on screen-left in SH003.
  - Midground: bangUtoh along Front Corridor, rara at Left-Aisle, KardusMie3D held cleanly above waist.
  - Background: arya pacing Back/Left Corridor in front of KP2_Whiteboard, KP2_Shelf, KP2_Clock, and distant KP2_LectDesk with BoxSign3D [3.15, 0.870, -2.82].
Lighting: indoorLight(LIGHTS.noon), constant key from front-upper-right; uLocalLight softly warms edges near KP2_Lab_PC_1 screens without bloom blowout.
Atmosphere: Calm daytime lab routine contrasted against bangUtoh's conspiratorial energy.
Sound bed: Soft sneaker tiptoe steps synced to computeWalkState() footfalls + subtle indoor lab AC hum + bangUtoh U2, rara R1, bangUtoh U3.
Shots in this scene: SH002 (f90–f209), SH003 (f210–f329), SH004 (f330–f479).
```

---

### `SC03` in `SEQ02` — `LOC-kampus-lab-fik21` (`KP2_LectDesk` Drop & Covert Sip, `f480–f749`, `270f` = `9.0 s`)

```text
SCENE SC03 in SEQ02 — location LOC-kampus-lab-fik21 (KP2_LectDesk Front & Left)
Spatial map: Hero action tightens onto KP2_LectDesk [2.05..3.45, y=0.76, z=-2.90..-2.20]. Verified cameras: SH005 [-0.95, 1.54, 2.20] -> [-0.25, 1.54, 2.15]; SH006 [-0.25, 1.54, 2.15] -> [0.05, 1.54, 2.15] (look [1.90, 1.20, -2.02], fov 61, roll 0; clear of chairs, monitors, and KP2_ProjectorMount).
Blocking:
  - CH-bangUtoh: starts SH005 at step-in [3.00, 0, -1.80] (`armPose: 'hold'`, `handY >= 0.88 m`, zero `'rest'`), sets KardusMie3D onto KP2_LectDesk [3.22, 0.760, -2.35] at f480 (0.592 m reach <= 0.60 m), and steps back to hold [2.55, 0, -1.60]. In SH006, steps in to [3.00, 0, -1.80] at f570, pulls DrinkCup3D out of KardusMie3D ('hold', handY >= 0.95 m, actorHandWorldPos rawZ), and steps back to [2.55, 0, -1.60] for the covert straw sip (f681–f740) while arya looks away.
  - CH-arya: walks Back/Left Corridor [0.40, 0, -2.15] -> [0.95, 0, -2.35] (SH005, dist >= 1.58 m from bangUtoh), pauses looking left toward KP2_Whiteboard during f570–f719 (SH006), then walks to hold mark [1.45, 0, -2.35] at f720–f749 (1.331 m from bangUtoh, 0.958 m from abu, 1.45 + 0.511 = 1.961 < 2.05 desk minX).
  - CH-abu: [2.36, 0.760, -2.65] on catDesk, wakes slightly (tired -> alert ear twitch) as KardusMie3D thuds onto desk at f480.
  - CH-rara: [-0.70, 0, -0.25], observing silently (out of tight desk frame).
Action: bangUtoh drops KardusMie3D onto KP2_LectDesk (f480); arya questions the giant box (A1); bangUtoh bluffs ("kabel praktikum", U4) and, the instant arya glances at KP2_Whiteboard, pulls DrinkCup3D out and steals a victorious iced-coffee sip before arya steps up to the desk.
Foreground / midground / background:
  - Foreground: Clean open desk front; no occluders blocking faces or hands.
  - Midground: arya screen-left, bangUtoh screen-right, abu on catDesk, KardusMie3D [3.22, 0.760, -2.35], DrinkCup3D in bangUtoh right hand (f570–f749), static BoxSign3D [3.15, 0.870, -2.82].
  - Background: KP2_Whiteboard, KP2_Flag, KP2_AC, KP2_LectChair.
Lighting: indoorLight(LIGHTS.noon) unchanged; amber #E68A2E DrinkCup3D + red straw pop cleanly once pulled from the matte cardboard box.
Atmosphere: Crisp indoor daylight; heightened comedic timing around arya's head turn.
Sound bed: Hollow cardboard thud on oak (f480) + cardboard flap crease + cup rattle (f570) + rapid straw slurp (f681–f715) + arya A1, bangUtoh U4.
Shots in this scene: SH005 (f480–f569), SH006 (f570–f749).
```

---

### `SC04` in `SEQ03` — `LOC-kampus-lab-fik21` (`KP2_LectDesk` Inspection & Cat Stalk, `f750–f1439`, `690f` = `23.0 s`)

```text
SCENE SC04 in SEQ03 — location LOC-kampus-lab-fik21 (KP2_LectDesk Blind-Spot & Cat Desk)
Spatial map: Locked 4-corner desk geometry: arya hold [1.45, 0, -2.35] (0.60 m left of desk), bangUtoh hold [2.55, 0, -1.60] / f750 step-in [3.00, 0, -1.80], abu [2.36, 0.760, -2.65], and desk props (BoxSign3D [3.15, 0.870, -2.82], KardusMie3D [3.22, 0.760, -2.35], DrinkCup3D [2.80, 0.809, -2.32]). Verified cameras: SH007 [0.20, 1.56, 2.20] -> [0.15, 1.56, 2.15]; SH008 [1.05, 1.34, 0.25] -> [1.35, 1.26, -0.15]; SH009 [0.15, 1.54, 2.15] -> [0.25, 1.52, 1.95]; SH010 [0.95, 1.42, 0.95] -> [1.05, 1.38, 0.65] (always y >= 1.26 clear of chairs, z >= -0.15 clear of KP2_LectChair).
Blocking:
  - CH-arya: [1.45, 0, -2.35], stance: 'stand' (zero XZ drift), raises right hand ('point', handY >= 0.90 m) to gesture toward BoxSign3D at f810 (SH007), then squints suspiciously toward bangUtoh in SH009–SH010.
  - CH-bangUtoh: steps in to [3.00, 0, -1.80] at f750 (SH007) to set DrinkCup3D upright at [2.80, 0.809, -2.32] (0.557 m reach <= 0.60 m, hidden behind KardusMie3D [3.22, 0.760, -2.35] from arya's X=1.45 view) and steps back to [2.55, 0, -1.60] snapping a stiff salute ('raise', handY >= 1.15 m) on U5; holds [2.55, 0, -1.60] waving left hand low ('raise', handY >= 0.88 m) shooing abu in SH009; switches to forced thumbs-up ('raise', handY >= 0.92 m) with sweat drop in SH010.
  - CH-abu: [2.36, 0.760, -2.65], stance: 'sit' -> crouch; turns head toward +X/+Z in SH008 locking lime-gold eyes onto DrinkCup3D's red straw (0.550 m center distance), crouches lower in SH009, swishes tail and executes 4f paw wind-up (f1436–f1439, strikeEnvelope start) in SH010.
  - CH-rara: [-0.70, 0, -0.25], Phone3D pocketed ('none'), delivers amused dry commentary R2 (SH008) and calm countdown R3 (SH010).
Action: bangUtoh plants the cup behind KardusMie3D right as arya lectures on the 250RB rule (SH007); desk-level sightline reveals abu locking onto the exposed red straw (SH008); bangUtoh desperately whispers to shoo abu away, triggering arya's suspicion (SH009); camera creeps in with a 4.5° Dutch roll as abu lifts his paw to strike (SH010).
Foreground / midground / background:
  - Foreground: In SH008/SH010, KP2_LectDesk front corner anchors depth without covering abu's face or DrinkCup3D's red straw.
  - Midground: Desk props (BoxSign3D [3.15, 0.870, -2.82], upright DrinkCup3D [2.80, 0.809, -2.32], KardusMie3D [3.22, 0.760, -2.35]), abu [2.36, 0.760, -2.65], bangUtoh [2.55, 0, -1.60], arya [1.45, 0, -2.35].
  - Background: KP2_Whiteboard, KP2_Flag, KP2_AC, KP2_Clock.
Lighting: indoorLight(LIGHTS.noon) locked; hard cut into SH010 allows tighter DOF on abu's paw and red straw; hard cut out of SH010 resets Dutch roll cleanly.
Atmosphere: Static tense indoor hush amplifying every whisper and ear twitch.
Sound bed: Plastic cup click (f750) + acrylic sign double-tap (f810) + SFX-ABU-2 curious cat trill (f960–f990) + quiet tense room tone + arya A2, bangUtoh U5, rara R2, bangUtoh U6, arya A3, bangUtoh U7, rara R3.
Shots in this scene: SH007 (f750–f929), SH008 (f930–f1079), SH009 (f1080–f1259), SH010 (f1260–f1439).
```

---

### `SC05` in `SEQ04` — `LOC-kampus-lab-fik21` (`KP2_LectDesk` Impact, Fine & Loop Reset, `f1440–f2069`, `630f` = `21.0 s`)

```text
SCENE SC05 in SEQ04 — location LOC-kampus-lab-fik21 (KP2_LectDesk + Left-Aisle Payoff)
Spatial map: Anchored around KP2_LectDesk (x ∈ [2.05, 3.45], z ∈ [-2.90, -2.20]) and Left-Aisle Observer Zone ([-0.70, 0, -0.25]). SH013 places camera high above KP2_LectDesk ([2.75, 2.65, -2.348] -> [2.75, 2.55, -2.348], look [2.75, 0.78, -2.35], fov 74 -> 76, tiltComp: true, strictly framing the 4 3D props—zero 2D character cards inside the overhead insert cone). SH014 frames from the open center aisle between PC rows ([-0.50, 1.54, 3.75] -> [-0.45, 1.54, 3.58], fov 78 -> 76) keeping 180° screen order (rara left, arya center, bangUtoh right). SH015 settles back to [-0.05, 1.56, 2.20] (look [2.15, 1.18, -2.10], fov 56, roll 0) matching SH001 Start at f0 identically.
Blocking:
  - CH-abu: [2.36, 0.760, -2.65], completes strikeEnvelope (f1440–1445 hold -> f1446 1f right paw strike -> f1447–1454 follow) tipping DrinkCup3D into rotZ=+1.45 rad ([2.80, 0.809, -2.32]); sits innocently from f1455 onward, licking right paw in SH015 (f1990–2025) and settling into exact f0 pose by f2069.
  - CH-arya: holds [1.45, 0, -2.35], stance: 'stand'. Drops to icy deadpan 2f early (f1463) in SH011; draws DiegeticNote3D ("DENDA LAB: Rp250.000", 'hold', handY >= 1.15 m, rawZ) at f1560 and steps in [1.45, 0, -2.35] -> [1.72, 0, -2.15] (f1722–f1739) in SH012; slaps DiegeticNote3D flat onto [2.26, 0.764, -2.33] via strikeEnvelope (4-6-1-8) at f1740 (0.569 m reach <= 0.60 m) and steps back to [1.45, 0, -2.35] in SH013; steps in to [1.72, 0, -2.15] for f1920 DiegeticNote3D pickup ('hold', handY >= 1.15 m, rawZ) and steps back to [1.45, 0, -2.35] in SH015 matching f0 pose.
  - CH-bangUtoh: holds [2.55, 0, -1.60], stance: 'stand' (zero XZ drift in SH011–SH012, SH015). Freezes in shock (SH011); pleads waving empty hands ('raise', handY >= 1.00 m) pointing at abu (SH012); steps in to [3.00, 0, -1.80] at f1800 to snatch KardusMie3D off the desk ('hold', handY >= 0.95 m, rawZ, 0.592 m reach) and steps back to [2.55, 0, -1.60] in SH014; clutches empty box in full f0 shock pose through SH015 (f1920–f2069).
  - CH-rara: [-0.70, 0, -0.25], stance: 'stand'. Lifts Phone3D ("12RB+250RB = 262RB" prompt-level detail, 'hold', handY >= 1.18 m, rawZ) at f1770 (SH013 tail), holds Phone3D forward in SH014 delivering R4 math roast, then lowers/pockets Phone3D ('none') at f1950 (SH015) matching f0.
Action: abu swats DrinkCup3D onto its side (f1446, 15 Hz kick); arya drops deadpan sarcasm (A4); bangUtoh tries to blame abu (U8), so arya draws DiegeticNote3D (f1560), steps in, and slams it beside the spilled cup (f1740, 15 Hz kick); rara displays the 262RB sum on Phone3D while bangUtoh snatches his useless box (f1800); arya lifts the fine slip (f1920) and bangUtoh's lament (U9) loops seamlessly into Frame 0.
Foreground / midground / background:
  - Foreground: Open center aisle between PC rows in SH014 (rara clear at left-midground); clean unobstructed foreground in SH011–SH013 & SH015.
  - Midground: KP2_LectDesk prop cluster (tipped DrinkCup3D [2.80, 0.809, -2.32], BoxSign3D [3.15, 0.870, -2.82], KardusMie3D [3.22, 0.760, -2.35] until f1799, DiegeticNote3D flat [2.26, 0.764, -2.33] f1740–f1919), plus arya, bangUtoh, and abu.
  - Background: KP2_Whiteboard, KP2_Flag, KP2_AC, KP2_LectChair (and bangUtoh/arya behind rara in SH014).
Lighting: indoorLight(LIGHTS.noon) locked; hard cuts into SH013 and SH014 shift DOF cleanly onto the desk props and rara's Phone3D respectively.
Atmosphere: Crisp indoor daylight; comedic deflation.
Sound bed: SFX-ABU-3 paw thwack + cup clatter + spill + innocent meow (f1446–f1465), paper rustle (f1560), oak-desk paper slap (f1740), smartphone chime + calculator ding (f1770/f1860), cardboard grab (f1800), paper lift (f1920), SFX-ABU-4 faint purr (f1990–f2025), arya A4, bangUtoh U8, arya A5, arya A6, rara R4, bangUtoh U9.
Shots in this scene: SH011 (f1440–f1559), SH012 (f1560–f1739), SH013 (f1740–f1799), SH014 (f1800–f1919), SH015 (f1920–f2069).
```
