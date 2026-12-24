# 07. Camera Bible (Production-Specific) — `denda-kopi-lab-250rb`

> **Studio Baseline:** `docs/SHOWRUNNER_CAMERA_BIBLE.md` (20-point template §10, rules §11, Cinema Camera v4.5 handoff §13)  
> **Empirical Motion Baseline:** `references/reports/motion.md` & `references/reports/showrunner-reference-analysis.md` (§J)  
> **Engine Ground Truth:** `engine/core/camera.ts`, `engine/core/spatial.ts`, `engine/post/scale.ts`

---

## 1. Core Camera Laws for This Production

1. **Purposeful 3D Move → Confident Settle (`camera.ts`):**
   - **Zero Handheld Float:** `handheld: 0` on **every** shot (`motion.md` §2.1 L71 `0.08 px` residual = zero organic wobble).
   - **Dialogue & Stage Holds:** `DEFAULT_CREEP = 0` — settled dialogue and wide stage holds sit confidently still while character acting, `blinkLidAt`, lip-sync, `KardusMie3D` unboxing, or `CH-abu`'s tail/paw carry the frame (no slow zoom just to fill a hold).
   - **Tension Pushes:** `REF_PUSH_CREEP = 0.0014` (`0.14%/frame` toward `look`, capped at `35%` initial distance per `camera.ts:83`) is permitted **only** on explicitly declared suspense holds (e.g., `CH-abu` eyeing the uncovered coffee cup).
   - **One Primary Move per Shot:** Every camera unit executes `Start → Travel → Land → Hold` with one named move and a story reason. No camera teleportation between frames without an edit (`cut`).
2. **Symmetric Smootherstep Glides vs Hard Cuts (`motion.md` §2.1 & §5.1):**
   - Glides use symmetric `smootherstep` (`peak = 1.875 × distance / duration`) targeting `<= 25 px/f` at `720×1280` reference scale (`~18–32f` typical glides; `~23f` reference median).
   - Large reframes (`> 0.5 frame width` or `> 40%` zoom) MUST be **hard cuts** (`cut: true`), never unblurred 3-frame fly-snaps.
3. **180° Screen Axis vs Continuous 360° Orbit:**
   - **Standard Dialogue Axis:** `CH-bangUtoh` holds **screen-right / center-right** facing left toward `KP2_LectDesk` and `CH-arya`; `CH-arya` holds **screen-left** facing right; `CH-rara` holds **screen-left** observer lane (`[-0.70, 0, -0.25]`) facing right toward `CH-bangUtoh`/`KP2_LectDesk`. Dialogue cuts NEVER cross this 180° line.
   - **Declared 360° Orbit:** When `CH-bangUtoh` rotates or the camera arcs around his decoy box / desk reveal (`orbitTo` / `orbitArc`, C²-smooth 2-keyframe analytical `path: 'orbit'`), actors use continuous `yawDeg ∈ [-180°, 180°]` + `uReliefMap` (`0%` pop).
4. **Hard Cuts Only for Light & DOF Shifts:**
   - `indoorLight(LIGHTS.noon)` stays constant, and `POST_HYBRID_25D` `focus` (`viewAxisFocus(camPos, camLook, target)`) updates only on **hard cuts** (or smoothly tracks along the camera's own planned `dolly` travel).
5. **High-Angle `tiltComp` & Overhead Prop Rule:**
   - Any high-angle shot with `pitch > 12°` explicitly enables `tiltComp: true` (`computeBillboardTiltX` pivots at soles `y = 0`, max `24°`).
   - **`topDownInsert` (90° overhead, `+0.002 m` Z gimbal-safe offset) is restricted STRICTLY to pure 3D props on `KP2_LectDesk`** (`KardusMie3D`, `DrinkCup3D`, `BoxSign3D`, `DiegeticNote3D`)—**NEVER aimed downward onto a 2D character card** (`CH-bangUtoh`, `CH-arya`, `CH-rara`, `CH-abu`).
6. **Impact Kicks (`KICKS` & `kickOffset`):**
   - Comedic impacts (`CH-abu` paw-tip of `DrinkCup3D`, `CH-arya` slapping `DiegeticNote3D` onto `KP2_LectDesk`) stop any push-in on the hit frame and fire camera-local **`snap15hz`** (`d % 2 ? -1 : 1` frame-alternating sign flip over `6–8f`, `fovPunch` optional).
7. **Resolution, `ASPECT_9_16` Horizontal FOV & `checkSafeFraming(margin = 0.88)`:**
   - All pixel-space post parameters scale by `pxScale(outputHeight) = outputHeight / 1920` (`engine/post/scale.ts`).
   - **Vertical 9:16 Horizontal FOV Constraint (`engine/core/camera.ts`, `ASPECT_9_16 = 9/16`):** Because `fov` in `CamPose` is **vertical** FOV, the effective horizontal FOV is **`hfov = 2 * atan(tan(vfov / 2) * 9 / 16)`** (e.g., at `vfov = 44°`, `hfov = 25.49°`; at `vfov = 50°`, `hfov = 29.27°`). Every multi-subject shot MUST pull the camera far enough back along `+Z` (typically `~3.2–4.2 m` distance or `vfov = 48–52°`) so **`checkSafeFraming(camPose, subjects, ASPECT_9_16, 0.88, 0.88)`** passes with zero `croppedX`, `croppedY`, `behindCamera`, or `subtitleOverlap` violations.
   - Every shot framing keeps all key faces, hands, and story props above `y = 1450 px` (`SUB_STACK = 'label-above'` band `1485–1690 px`, `SUBTITLE_ZONE_NDC_9_16 = [-0.76, -0.52]`) and clear of `KP2_ProjectorMount` (`y <= 2.85 m` near `z ∈ [-0.4, 0.4]`) and chair AABBs (`y >= 1.00 m` or inside open front stage).

---

## 2. Production Shot-Grammar & `CamPath` Palette

| Story Function in `denda-kopi-lab-250rb` | Prompt Move Name | `camera.ts` Helper & `CamPath` | Rules / Constraints |
|---|---|---|---|
| **Hook & Desk Chaos Reveal (`f0–f89`)** | Pull-back reveal / tight-to-medium settle | `pullOutReveal` (`path: 'dolly'`) or `punchIn` (`path: 'punch'`) | Opens directly on `CH-abu` paw + tipped `DrinkCup3D` + `BoxSign3D`, pulling back to reveal `CH-bangUtoh` clutching empty `KardusMie3D` & `CH-arya` holding `DiegeticNote3D` (`f0` loops from `f2069`). |
| **Walking Entrance & Smuggling Patrol** | Lateral track / follow with subtle banking | `swipeTrack` (`bankRollDeg` unimodal `<= 3.5°`) or `moveSettle` (`path: 'linear'`) | Follows `CH-bangUtoh` walking along Front Corridor (`z ∈ [-1.50, -0.35]`) with `computeWalkState()` (`gait: 'planted'`). Zero `KP2_Lab_PC` obstruction. |
| **Dialogue & Deadpan Exchanges** | Locked hold or measured move-and-settle | `moveSettle` (`DEFAULT_CREEP = 0`, `handheld: 0`) | 180° axis locked. Living holds via blinks, lip-sync, and prop gestures—no artificial camera drift. |
| **3D Prop Inspection on `KP2_LectDesk`** | Overhead 3D prop insert / stepped push | `topDownInsert` (3D props only) / `steppedEscalate` (`stepGlide >= 12`) | Targets 3D props on `KP2_LectDesk` (`DrinkCup3D`, `KardusMie3D`, `BoxSign3D`, `DiegeticNote3D`). Never aims straight down at `CH-abu` or human cards. |
| **Suspicion & Cat-Stalking Tension** | Tension push / subtle Dutch roll-push | `creepRate: REF_PUSH_CREEP` (`0.0014`) or `rollPush` (`3.5°–6°` over `18–22f`) | Level horizon (`roll: 0°`) restored via hard cut once tension resolves. |
| **360° Box-Hiding / Reveal Turn** | Analytical 2-keyframe arc orbit | `orbitTo` / `orbitArc` (`path: 'orbit'`) | Continuous `yawDeg` + `uReliefMap`; `checkSightline` clear of `KP2_Shelf`, `KP2_Lab_PC_1/3`, and `KP2_LectChair`. |
| **Comedic Shock / Cup Spill / Fine Slap** | Punch-in + 15 Hz frame-alternating kick | `punchIn` (`path: 'punch'`) + `kickOffset` (`mode: 'snap15hz'`, `6–8f`) | Synced to `strikeEnvelope` 1-frame hit (**`f1446` spill** after `f1436–f1439` wind-up and `f1440–f1445` hold; **`f1740` fine slap**). Push stops at impact. |
| **Fast Comedic Reaction Reorient** | Motivated whip pan (max 1 in episode) | `whipPan` (`path: 'whip'`, `8–14f` spring settle) | Only if triggered by a sharp head turn or pointing gesture toward `BoxSign3D` / `CH-rara`. |

---

## 3. Sequence Rhythm & Transition Plan

- **Pacing Target:** Reference shorts average `~2.3 s` per camera unit (`showrunner-reference-analysis.md` §D; `motion.md` `6.0` moves per `10 s`). Across `69.0 s` (`2070 frames`), this production uses **`15` shots (`SH001–SH015` in `10-shot-list.md`)** (`2.0–6.0 s` per shot, `~4.6 s` mean)—combining `2.0–3.0 s` snap-cuts on hook (`SH001`), desk drop (`SH005`), and prop insert (`SH013`) with `4.0–6.0 s` readable dialogue/action beats carried by `computeWalkState()` moves, `orbitArc`, `storyDolly`, and `rollPush`.
- **Approved Studio Transitions (`cut | dissolve | wipe | flash`):**
  - **`cut` (Primary — >85% of edits):** Used for 180° dialogue shot/reverse-shot, impact beats, overhead 3D prop inserts, and the seamless **`f2069 → f0` loop cut**.
  - **`wipe` / `flash`:** Reserved strictly if a comedic flash/shock transition motivates the payoff (`Phone3D` total calculation or fine-slap punctuation); zero `dissolve` needed because time and location remain continuously inside daytime `LOC-kampus-lab-fik21`.
- **Implementation Handoff Note:** As per `docs/SHOWRUNNER_CAMERA_BIBLE.md` §6 & §13, shot prompts in `11-shot-prompts.md` describe camera geometry, perspective (*wide*, *natural*, *compressed*), Start → Travel → Land → Hold, and relative easing—never hardcoding `camstats.py` quotas. After `shots.ts` is ever built, `npm run camstats -- denda-kopi-lab-250rb` validates against `references/reports/motion.md`.
