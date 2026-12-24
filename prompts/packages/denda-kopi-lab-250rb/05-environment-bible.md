# 05. Environment Bible — `denda-kopi-lab-250rb`

> **Location ID:** `LOC-kampus-lab-fik21` (`KampusSet` — Lab Komputer & Ruang Kelas S1 Teknik Informatika FIK 2.1)  
> **Set Assets:** `engine/sets/KampusSet.tsx`, `public/sets/kampus.glb`, `public/sets/kampus.boxes.json` (37 named AABBs)  
> **Coordinate System:** Three.js `Y = up`, metres, floor `KP2_Floor` top at `y = 0.000 m` (`minY = 0, maxY = 0.012`), `-Z` toward whiteboard wall, `+Z` toward student workstation rows.

---

## 1. Verbal Top-Down Spatial Map (`public/sets/kampus.boxes.json`)

Standing at the center aisle (`[0, 0, -0.25]`) facing the front teaching wall (`-Z`):
- **North / Teaching Wall (`z ∈ [-3.72, -3.30]`):**
  - Left corner: `KP2_Pot` potted plant (`[-4.2429, 0, -3.6614]` to `[-3.5433, 0.9699, -2.9386]`) and `KP2_Shelf` tall bookcase (`[-3.70, 0, -3.65]` to `[-2.10, 2.00, -3.30]`), with `KP2_Clock` wall clock above (`[-2.97, 2.43, -3.72]` to `[-2.63, 2.77, -3.66]`).
  - Center: `KP2_Whiteboard` (`[-1.90, 1.23, -3.70]` to `[1.90, 2.90, -3.52]`) carrying algorithm flowchart headers `KP2_BoardHead_0..4` (`y = 1.42..2.29`), TI crest `KP2_CrestTxt` (`y = 2.67..2.78`), and header sign `KP2_SignMain_Title` (`[-1.0186, 3.0582, -3.69]` to `[0.9934, 3.1982, -3.67]`).
  - Right corner: `KP2_Flag` (`[2.05, 1.85, -3.7053]` to `[2.45, 2.1553, -3.44]`), `KP2_AC` split unit (`[2.45, 2.80, -3.67]` to `[3.35, 3.10, -3.425]`), and in front of them the **hero action anchor `KP2_LectDesk`** (`[2.05, 0, -2.90]` to `[3.45, 0.80, -2.20]`, writing surface `y = 0.760 m`, edge lip `0.80 m`) backed by `KP2_LectChair` (`[2.5096, 0, -3.5258]` to `[3.042, 0.98, -2.9742]`).
- **Mid-Room & Ceiling (`z ∈ [-2.20, 0.65]`):**
  - Wide unobstructed teaching floor (`x ∈ [-3.20, 3.20]`) split into separated Z walk corridors.
  - Overhead center: `KP2_ProjectorMount` (`[-0.35, 3.10, -0.25]` to `[0.35, 3.40, 0.20]`), flanked by 4 ceiling LED panels `KP2_LedPanel_0..3` (`y ∈ [3.32, 3.38]`) beneath `KP2_Ceiling` (`y ∈ [3.40, 3.50]`).
  - West wall (`x = -4.31..-4.29`): `KP2_WinGlass` corridor window (`y ∈ [1.07, 2.33], z ∈ [-0.73, 2.53]`).
- **South / Student Workstation Rows (`z >= 0.68`):**
  - Front-left PC row: `KP2_Lab_PC_1` (`[-2.35, 0, 0.68]` to `[-1.15, 1.17, 1.32]`) + `KP2_Lab_Chair_1a` (`[-2.342, 0, 1.3442]` to `[-1.8096, 0.98, 1.8958]`) + `KP2_Lab_Chair_1b` (`[-1.742, 0, 1.3442]` to `[-1.2096, 0.98, 1.8958]`).
  - Front-right PC row: `KP2_Lab_PC_3` (`[1.15, 0, 0.68]` to `[2.35, 1.17, 1.32]`) + `KP2_Lab_Chair_3a` (`[1.158, 0, 1.3442]` to `[1.6904, 0.98, 1.8958]`) + `KP2_Lab_Chair_3b` (`[1.758, 0, 1.3442]` to `[2.2904, 0.98, 1.8958]`).
  - Back PC rows: `KP2_Lab_PC_0` & `KP2_Lab_PC_2` (`z ∈ [2.28, 2.92]`) + `KP2_Lab_Chair_0a/0b` & `2a/2b` (`z ∈ [2.9442, 3.4958]`).

---

## 2. Official `KAMPUS_SPOTS` vs Production Staging Marks

| Spot / Zone | Coordinates (`[x, y, z]`) | Role & Verification Status |
|---|---|---|
| `KAMPUS_SPOTS.presenter` | `[0.08, 0, -1.35]` | Official center presenter mark in front of `KP2_Whiteboard` |
| `KAMPUS_SPOTS.aisle` | `[0, 0, -0.25]` | Official center aisle mark |
| `KAMPUS_SPOTS.lecturer` | `[-0.82, 0, -1.62]` | Official left whiteboard mark |
| `KAMPUS_SPOTS.rightLab` | `[0.76, 0, -0.35]` | Official right-aisle mark clear of `KP2_Lab_PC_3` |
| `KAMPUS_SPOTS.lecturerDesk` | `[1.70, 0, -2.45]` | Official set spot (`0.35 m` left of `KP2_LectDesk`); **superseded in this production by `[1.45, 0, -2.35]` (observation/hold mark, `0.60 m` left of `minX = 2.05`) and `[1.72, 0, -2.15]` (step-in slap/pickup mark, `0.33 m` left of `minX = 2.05`, `0.05 m` front of `maxZ = -2.20`)** so `checkBillboardSweep` passes cleanly (`0` collisions) while maintaining `0.569 m <= 0.60 m` reach to `DiegeticNote3D` |
| `KAMPUS_SPOTS.catDesk` | `[2.30, 0.76, -2.55]` | Official set spot; **shifted in this production to `[2.36, 0.760, -2.65]`** (`0.31 m` from `minX = 2.05`, `0.25 m` from `minZ = -2.90`, `0` `checkBillboardSweep` collisions at `margin = 0.04 m` against all 4 desk props and `KP2_LectChair`) |
| **Front Corridor (`CH-bangUtoh`)** | `z ∈ [-1.80, -0.35]` | Active waypoints: `[0.10, 0, -0.35]` (entry) → `[0.95, 0, -0.75]` → `[1.55, 0, -1.05]` → `[2.55, 0, -1.60]` (hold/standing mark, `0.60 m` front of `maxZ = -2.20`), with `computeWalkState()` (`gait: 'planted'`) step-in to `[3.00, 0, -1.80]` (`0.40 m` front of `maxZ = -2.20`, `<= 0.592 m` reach to `KardusMie3D` & `DrinkCup3D`) and step-back to `[2.55, 0, -1.60]` |
| **Back/Left Corridor (`CH-arya`)** | `z ∈ [-2.55, -1.85]` | Active waypoints: `[-0.82, 0, -1.85]` → `[-0.20, 0, -1.95]` → `[0.40, 0, -2.15]` → `[0.95, 0, -2.35]` → `[1.45, 0, -2.35]` (hold mark), plus `computeWalkState()` step-in to `[1.72, 0, -2.15]` (`0.569 m <= 0.60 m` reach to `DiegeticNote3D`) |
| **Left-Aisle Zone (`CH-rara`)** | `x ∈ [-0.85, -0.55], z ∈ [-0.45, 0.25]` | Primary mark `[-0.70, 0, -0.25]` (`>= 0.45 m` X and `>= 0.93 m` Z clear of `KP2_Lab_PC_1`) |

---

## 3. Spatial Safety Matrix (`engine/core/spatial.ts`)

### 3.1 Separated Z Walk Corridors & Pairwise Clearances (`>= 0.60 m`)
- **Corridor Z Separation:** `bangUtoh` Front Corridor (`[0.10, 0, -0.35]` → `[0.95, 0, -0.75]` → `[1.55, 0, -1.05]` → `[2.55, 0, -1.60]` / step-in `[3.00, 0, -1.80]`) and `arya` Back/Left Corridor (`[-0.82, 0, -1.85]` → `[-0.20, 0, -1.95]` → `[0.40, 0, -2.15]` → `[0.95, 0, -2.35]` → `[1.45, 0, -2.35]`) stay cleanly separated in Z (`>= 0.75 m` Z gap during simultaneous movement)—**zero head-on Z collisions**.
- **Verified Pairwise Actor Distances (All `>= 0.60 m`):**
  - `bangUtoh` `[0.95, 0, -0.75]` ↔ `rara` `[-0.70, 0, -0.25]` = **`1.724 m`** (`>= 0.60 m`)
  - `bangUtoh` `[0.95, 0, -0.75]` ↔ `arya` `[-0.82, 0, -1.85]` = **`2.084 m`** (`>= 0.60 m`)
  - `bangUtoh` `[1.55, 0, -1.05]` ↔ `arya` `[0.40, 0, -2.15]` = **`1.591 m`** (`>= 0.60 m`)
  - `bangUtoh` `[2.55, 0, -1.60]` ↔ `arya` `[1.45, 0, -2.35]` = **`1.331 m`** (`>= 0.60 m`)
  - `bangUtoh` `[2.55, 0, -1.60]` ↔ `abu` `[2.36, 0.76, -2.65]` = **`1.067 m`** horizontal (`>= 0.60 m`)
  - `bangUtoh` `[3.00, 0, -1.80]` ↔ `arya` `[1.45, 0, -2.35]` = **`1.645 m`** (`>= 0.60 m`)
  - `bangUtoh` `[3.00, 0, -1.80]` ↔ `arya` `[1.72, 0, -2.15]` = **`1.327 m`** (`>= 0.60 m`)
  - `bangUtoh` `[3.00, 0, -1.80]` ↔ `abu` `[2.36, 0.76, -2.65]` = **`1.064 m`** horizontal (`>= 0.60 m`)
  - `arya` `[1.45, 0, -2.35]` ↔ `abu` `[2.36, 0.76, -2.65]` = **`0.958 m`** horizontal (`>= 0.60 m`)
  - `arya` `[1.72, 0, -2.15]` ↔ `abu` `[2.36, 0.76, -2.65]` = **`0.812 m`** horizontal (`>= 0.60 m`)

### 3.2 Physical Hand-to-Desk Reach (`<= 0.60 m`), `checkCounterVisibility` & `checkBillboardSweep`
- `KP2_LectDesk` spans `x ∈ [2.05, 3.45], z ∈ [-2.90, -2.20]`, writing top `y = 0.760 m`, edge lip `maxY = 0.800 m`.
- **Verified Center-to-Prop Reach (`<= 0.60 m`):**
  - `bangUtoh` step-in `[3.00, 0, -1.80]` → `KardusMie3D` `[3.22, 0.760, -2.35]` = **`0.592 m`** (`<= 0.60 m`)
  - `bangUtoh` step-in `[3.00, 0, -1.80]` → `DrinkCup3D` `[2.80, 0.809, -2.32]` = **`0.557 m`** (`<= 0.60 m`)
  - `arya` step-in `[1.72, 0, -2.15]` → `DiegeticNote3D` `[2.26, 0.764, -2.33]` = **`0.569 m`** (`<= 0.60 m`)
  - `abu` `[2.36, 0.760, -2.65]` → `DrinkCup3D` `[2.80, 0.809, -2.32]` = **`0.550 m`** (`<= 0.60 m`)
- **`checkBillboardSweep` (`margin = 0.04 m`):**
  - `bangUtoh` hold `[2.55, 0, -1.60]` & `arya` hold `[1.45, 0, -2.35]` pass `checkBillboardSweep` (`0` collisions) across all stage/desk cameras.
  - `bangUtoh` step-in `[3.00, 0, -1.80]` & `arya` step-in `[1.72, 0, -2.15]` pass `checkBillboardSweep` (`0` collisions) whenever the camera views from the front-center/right desk aisle (`x ∈ [1.45, 2.05], z ∈ [-0.35, +0.65]` or wider front stage; extreme left-aisle `x < 0` cameras require `bangUtoh` at `[2.55, 0, -1.60]` or `[2.80, 0, -1.70]` to prevent oblique billboard yaw rotation from grazing `KP2_LectDesk`).
  - `abu` `[2.36, 0.760, -2.65]` passes `checkBillboardSweep` (`0` collisions at `margin = 0.04 m`) against all 4 desk props AND all `kampus.boxes.json` obstacles (excluding `KP2_LectDesk` surface).
- **`checkCounterVisibility`:** Neither `arya` (left/front-left of desk) nor `bangUtoh` (in front of desk) is occluded behind `KP2_LectDesk` (`torsoAboveCounter = 1.10 m >= 0.32 m` min). During every desk interaction, hands use `armPose: 'hold' | 'point' | 'raise'` with **`handY >= 0.880 m`** (`0.800 + 0.080 m`). **`armPose: 'rest'` is strictly forbidden behind or beside `KP2_LectDesk`.**

### 3.3 `KP2_LectDesk` Prop Layout & `checkPropOverlap` (`minGap >= 0.030 m`, Desk Edge Margin `>= 0.025 m`)
`CH-abu` sits at `[2.36, 0.760, -2.65]` (billboard width `0.611 m`, `x ∈ [2.055, 2.665]`). All 4 desk-mounted 3D props keep `>= 0.025 m` margin inside `KP2_LectDesk` (`x ∈ [2.05, 3.45], z ∈ [-2.90, -2.20]`) and `>= 0.196 m` pairwise `checkPropOverlap` clearance:

| Prop (`engine/props/`) | Center Pose `[x, y, z]` | Exact Desk AABB (`[minX..maxX, minY..maxY, minZ..maxZ]`) | Desk Margins & Pairwise `checkPropOverlap` Clearances |
|---|---|---|---|
| `BoxSign3D` (`0.44×0.22×0.04`) | `[3.15, 0.870, -2.82]` (`0.76 + 0.11`) | `x ∈ [2.93, 3.37], y ∈ [0.760, 0.980], z ∈ [-2.84, -2.80]` | Desk margins `L=0.880, R=0.080, B=0.060, F=0.600 m` (`>= 0.025 m`); `0.330 m` to `KardusMie3D`, `0.439 m` to tipped cup, `0.619 m` to note |
| `KardusMie3D` (`0.34×0.253×0.24`) | `[3.22, 0.760, -2.35]` (`minY = 0`) | `x ∈ [3.05, 3.39], y ∈ [0.760, 1.013], z ∈ [-2.47, -2.23]` | Desk margins `L=1.000, R=0.060, B=0.430, F=0.030 m` (`>= 0.025 m`); `0.196 m` to tipped cup, `0.330 m` to sign, `0.620 m` to note |
| `DrinkCup3D` (upright, w/ straw) | `[2.80, 0.809, -2.32]` (`0.76 + 0.049`) | `x ∈ [2.752, 2.848], y ∈ [0.760, 0.926], z ∈ [-2.367, -2.273]` | Desk margins `L=0.702, R=0.602, B=0.533, F=0.073 m`; `0.202 m` to `KardusMie3D` |
| `DrinkCup3D` (**tipped `rotZ = +1.45 rad` w/ straw**) | `[2.80, 0.809, -2.32]` (`0.760 + 0.0489`) | `x ∈ [2.6865, 2.8539], y ∈ [0.760, 0.8628], z ∈ [-2.3673, -2.2727]` | Exact `THREE.Box3` local `min=[-0.1135, -0.0489, -0.0473]`, `max=[+0.0539, +0.0539, +0.0473]`; desk margins `L=0.636, R=0.596, B=0.533, F=0.073 m`; `0.196 m` to box, `0.257 m` to note, `0.439 m` to sign |
| `DiegeticNote3D` (flat `0.34×0.21×0.008`) | `[2.26, 0.764, -2.33]` (`0.76 + 0.004`) | `x ∈ [2.09, 2.43], y ∈ [0.760, 0.768], z ∈ [-2.435, -2.225]` | Desk margins `L=0.040, R=1.020, B=0.465, F=0.025 m` (`>= 0.025 m`); `0.257 m` to tipped cup, `0.619 m` to sign, `0.620 m` to box |

Minimum pairwise prop gap across all states is **`0.196 m`** (`>= 6.5×` the `0.030 m` `checkPropOverlap` threshold), and minimum desk-edge margin is **`0.025 m`**.

### 3.4 Camera-Safe Zones, Chair AABBs & Sightline (`checkSightline`)
- **Primary Camera Envelope:** `x ∈ [-3.20, 3.20], z ∈ [-3.20, 2.20], y ∈ [0.65, 2.65]`.
- **Ceiling / Projector Clearance:** Stay at `y <= 2.85 m` whenever `z ∈ [-0.40, 0.40]` to remain strictly clear of `KP2_ProjectorMount` (`y ∈ [3.10, 3.40]`).
- **Chair AABB Clearance (`y <= 0.98 m`):**
  - `KP2_Lab_Chair_1a/1b`: `x ∈ [-2.342, -1.2096], z ∈ [1.3442, 1.8958], y ∈ [0, 0.98]`
  - `KP2_Lab_Chair_3a/3b`: `x ∈ [1.158, 2.2904], z ∈ [1.3442, 1.8958], y ∈ [0, 0.98]`
  - `KP2_LectChair`: `x ∈ [2.5096, 3.042], z ∈ [-3.5258, -2.9742], y ∈ [0, 0.98]`
  - **Rule:** Any camera with `y < 1.00 m` MUST remain outside all chair AABBs (operate inside the open center/front stage `x ∈ [-1.05, 1.05]` or `z ∈ [-2.15, 0.65]`) or raise to `y >= 1.00 m` when positioned behind row-1/desk chairs.
- **Recurring Landmarks (Visible Across Angles):** `KP2_Whiteboard` + `KP2_SignMain_Title` (*LAB KOMPUTER FIK 2.1*), `KP2_LectDesk`, `KP2_Clock`, `KP2_Lab_PC_1`/`3` glowing monitors, and `KP2_WinGlass` daylight corridor.

---

## 4. Foreground / Midground / Background & Atmosphere
- **Foreground:** Desk corner/edge (`KP2_LectDesk`), `CH-rara`'s shoulder in OTS frames (outside face safe zone), or `KardusMie3D` flap/edge (never occluding faces >20% per `checkScreenOcclusion`).
- **Midground Action Plane:** `CH-bangUtoh` (`z ∈ [-1.80, -0.35]`), `CH-arya` (`z ∈ [-2.55, -1.85]`, step-in `[1.72, 0, -2.15]`), `CH-abu` (`[2.36, 0.760, -2.65]`), and `KP2_LectDesk` props (`x ∈ [2.09, 3.39]`).
- **Background:** `KP2_Whiteboard`, `KP2_Shelf`, `KP2_Lab_PC_1/3` glowing screens, `KP2_WinGlass`.
- **Atmosphere & Lighting:** `indoorLight(LIGHTS.noon)` (`azimuth = 36°`, `elevation = 46°`, `shadow.range = 10`). Clean indoor air—zero decorative dust/particles.
