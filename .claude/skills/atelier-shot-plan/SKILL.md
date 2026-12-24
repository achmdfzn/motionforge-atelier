---
name: atelier-shot-plan
description: Design the shot list, canonical `<CameraRig />` choreography, 180° screen geography vs 360° orbit yaw continuity, transitions (dissolve/wipe/flash), camera-local 15 Hz snap/harmonic kicks, and depth-of-field following Cinema Camera v4.5 (`(1).mp4`, `download.mp4`, & `references/reports/motion.md`). Use for any camera, framing, angle, staging, transition, or shots.ts task.
---

# Shot Plan — Cinema Camera v4.5 (Atelier v4.0)

Camera language follows the two primary studio references: `contohvideo/Panduan Analisis dan Produksi Video Animasi - Google Gemini (1).mp4` (dynamic impact grammar, 3D prop inserts, shadow reveals) and `contohvideo/download.mp4` (soft-lit 3D atmospheric staging, *frame-within-a-frame*, motivated dollies): **Purposeful 3D Move → Confident Settle**.

## Canonical Engine Rig & Data Model
- Always import **`<CameraRig pose={pose} shake={shake} />`** and **`viewAxisFocus(pose.pos, pose.look, target)`** from `engine` — never duplicate CameraRig in productions!
- `SHOTS`: `{ id, from, to, light, note?, transition?: 'cut' | 'flash' | 'dissolve' | 'wipe', transitionFrames?: number }`.
- `CAMS`: `{ frame, pose: { pos, look, fov, roll }, glide?, cut?, creepRate?, path?: 'linear' | 'dolly' | 'whip' | 'orbit' | 'punch' | 'dive' | 'pullout', orbitCenter?, orbitDeltaDeg?, bankRollDeg?, handheld? }`.
- `KICKS`: `{ frame, strength, length?, mode?: 'harmonic' | 'snap15hz' | 'trauma', fovPunch? }` — use **`kickOffset(KICKS, frame, pose)`** for **camera-local impact shake** (`right`, `up`, `roll`, `dfov`) so desk/wall impacts (`strikeEnvelope`) stay accurate at every camera yaw!

## Cinema Camera v4.5 Grammar (Synced with `contohvideo/(1).mp4`)
- **180° Screen Geography vs 360° Continuous Orbit**: Keep hard dialogue shot/reverse-shot cuts strictly on one side of the 180° action axis (`view` + `facing`). During continuous `orbitTo` / `orbitArc` moves around characters, drive poses with `yawDeg: v25.yawDeg` (`resolve25DView`) so characters turn smoothly through `0° → 360°` without popping!
- **Confident Holds vs Living Reference Push (`DEFAULT_CREEP = 0`, `REF_PUSH_CREEP = 0.0014`)**: Deadpan holds stay rock-steady (`creepRate: 0`, `roll: 0`); for living `(1).mp4`-style tension/narrative frames pass `settleCreep = REF_PUSH_CREEP` (`0.14%/f` exponential constant-rate push-in, matching `motion.md` §2.1 & §5.1b).
- **Zero Hand-Held Float (per `references/reports/motion.md` §2.1 L71)**: Reference measured `0.08 px` residual (no handheld float). Keep `handheld: 0` (default); do not enable synthetic handheld sway to mimic `(1).mp4`.
- **Purposeful 3D Camera Helpers (`engine/core/camera.ts` — all support optional trailing `settleCreep = DEFAULT_CREEP`)**:
  - `moveSettle(fromFrame, startPose, endPose, glideFrames, path?, settleCreep?)`: smooth `smootherstep` 18–32f → settle.
  - **`punchIn(fromFrame, basePose, targetLook, zoomFactor, glideFrames, rollDeg?, settleCreep?)`** (`path: 'punch'`): snappy symmetrical punch-in with ~4.5% settle (`(1).mp4` `00:02`, `00:08`, `00:19`).
  - **`rollPush(fromFrame, startPose, rollToDeg, zoomFactor, glideFrames, settleCreep?)`**: smooth Dutch roll (`3.5°–8°` over `18–22f`) + dolly push-in matching `motion.md` §2.1 (`3.2 roll/10s`, `(1).mp4` `00:00`, `00:30`, `00:50`).
  - **`swipeTrack(fromFrame, startPose, endPose, rollDeg, glideFrames, settleCreep?)`**: continuous single-glide lateral pan/track with smooth `bankRollDeg` peaking mid-move (`(1).mp4` `00:00–00:02`, zero midpoint stop).
  - **`craneDive(fromFrame, aerialPose, groundPose, glideFrames, settleCreep?)`** (`path: 'dive'`): exponential aerial altitude dive (`(1).mp4` `00:39–00:44`).
  - **`cranePullOut(fromFrame, groundPose, aerialPose, glideFrames, settleCreep?)`** (`path: 'pullout'`): inverse of `craneDive` — 60–90f logarithmic lift to aerial overview (`(1).mp4` `country` reveal & `motion.md` §2.1).
  - **`portalPush(fromFrame, framePose, interiorPose, glideFrames, holdBeforeFrames?, settleCreep?)`**: push straight through doorway/window/monitor frame into interior (`(1).mp4` `00:44–00:47`).
  - **`steppedEscalate(fromFrame, poses, stepHold, stepGlide = 12, settleCreep?)`**: rhythmic multi-beat escalation push (`stepGlide >= 12` so moves read as glides, not snaps).
  - `pullOutReveal` (`path: 'dolly'`), **`whipPan`** (`path: 'whip'`), **analytical `orbitTo` / `orbitArc`** (`path: 'orbit'`), `storyDolly`, `topDownInsert` (**STRICTLY for pure 3D props on tables/counters!**), and `craneTransition`.
- **15 Hz Snap Impact & Trauma Shake (`kickOffset`)**: Supports `mode: 'harmonic' | 'snap15hz' | 'trauma'` (`(-1)^d` alternating-sign 15 Hz snap per `motion.md` L72) plus `fovPunch` wired into `<CameraRig />` (`dfov`)!
- **Frame-within-a-Frame & Transitions**: Frame subjects through doorways, warung canopies, or windows (`download.mp4`); use `Shot.transition` (`cut`, `dissolve` 8–14f, `wipe` 8–12f, `flash` 4–6f). Light, DOF, and focus change ONLY on hard cuts.

## Camera Rhythm Check (`engine/core/camstats.ts`, `npm run camstats -- <slug>`)
- Measures `CAMS` with the same definitions as `references/reports/motion.md` §2.1: hold/drift/move %, median and p90
  screen speed (px/f at 720×1280), moves per 10 s, move peak, burst attack/release, quiet push rate, and the longest
  dead-still hold. Prints OK / LOW / HIGH against the reference band. `--csv` writes the per-frame curve to
  `out/<slug>/camstats.csv`.
- Read it before G3. Out-of-band values are warnings, not auto-rejects: a story reason can justify them, but name the
  reason in `shots.ts`.
- Typical fixes: many dead-still frames → `creepRate: REF_PUSH_CREEP` on holds (`-REF_PUSH_CREEP` for a slow pull-out). Move peak far above ~14–25 px/f with a
  short attack → lengthen the glide (≈ 20–30 f) or turn a big reframe into a hard cut. Stepped punches with 7 f glides
  read as snaps → use ≥ 10 f.
- Base camera only: `KICKS` impact shake is not included.

## Sync, Loop, & Spatial Audit 2.5D (`engine/core/spatial.ts`)
- Land visual reactions **2 frames early** via `reactionFrame(words, index, fps, 2)`.
- Seamless Short loop: `TOTAL_FRAMES % 90 === 0`, `sampleCamera(CAMS, TOTAL_FRAMES - 1)` matches `sampleCamera(CAMS, 0)`.
- Mandatory pre-G2 checks:
  - `checkSafeFraming` (`actorFramingSubjects`) + **`checkScreenOcclusion`** (0 cropped faces/signs, 0 foreground prop blocking speaker face, clear of `SUB_STACK = 'label-above'` zone `1485–1690 px`).
  - `checkBillboardSweep` (tiered + 3D tilted quad) + perspective `checkCounterVisibility(pos, h, counterTopY, 0.32, camPos, counterFrontZ)` + 5-ray `checkSightline` (`targetRadius`, glass auto-ignored).
- **ZERO 2D HUD boxes/banners**: tell everything diegetically in 3D!
