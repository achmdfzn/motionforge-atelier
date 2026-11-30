# Showrunner Reference Analysis — MotionForge Atelier

> Filled from `docs/REFERENCE_FRAME_ANALYSIS_TEMPLATE.md`. Private study material: describes reference *craft*, never a
> source of story, characters, wording, or shots (`docs/07-originality-policy.md`). Analysis date: 2026-11-30.
> Owner: showrunner. Readers: cinematographer, story-architect, qa-inspector.

Every finding carries one evidence label:

| Label | Meaning | Equivalent in the master task |
|---|---|---|
| **Observed** | Directly visible in a frame/sheet, or present in file metadata | VERIFIED OBSERVATION |
| **Measured** | Computed from timestamps, frame indices, pixel positions, or a tool (`ffprobe`, `scdet`) | VERIFIED OBSERVATION |
| **Inferred** (high / medium / low) | Plausible reading of a sequence, not proven | VISUAL INTERPRETATION |
| **Recommendation** | What MotionForge should do with it | CREATIVE RECOMMENDATION |
| **Unknown** | Not enough evidence | — |

---

## A. Source inventory

| ID | File / URL | Type | Dimensions | Duration / count | Status | Notes |
|---|---|---|---|---|---|---|
| R01 | `contohvideo/Panduan Analisis dan Produksi Video Animasi - Google Gemini (1).mp4` | Source video | 720×1280, 9:16, H.264, 30/1 fps; AAC 44.1 kHz stereo | 65.328 s (≈1960 f), 10.2 MB | **Inspected** | Measured with `ffprobe`. Container tags carry only `encoder=Lavf59.27.100`; no title metadata. |
| R02 | `contohvideo/download.mp4` | Source video | 1080×1920, 30/1 fps | **127.43 s video / 127.50 s audio (3823 frames)** | Metadata only | Measured. **Corrects the "99.9 s" figure** that was in `CLAUDE.md`, `references/reports/CONTEXT.md`, and `atelier-look-match`. Visual content was not re-analysed in this pass (its look is covered by `lighting.md`, `grade.md`, `depth.md`, `outlines.md`). |
| F01 | `references/frames/shortNN_FFFF.jpg` | Frame folder | 540×960 each | 38 files (short01–20 at frame 60 and 180; short15 and short17 have frame 60 only) | **Inspected** (all 38 as one grid) | Naming convention from `references/README.md`. Frames are a subset of the matching sheets. |
| S01 | `references/sheets/shortNN_sheet.jpg` | Contact sheets | 1800×1920 each, 10 columns × 6 rows = 60 thumbnails | 20 files | **Inspected** (all 20, viewed four per composite at 50 % scale) | No burned-in timecodes. Order is row-major (inferred, high: captions read as continuous narration left→right, top→bottom). Sampling interval **Unknown** (sheet labels carry no time). |
| Y01 | https://www.youtube.com/@RicksClips3000/shorts | Channel page | — | — | **Inspected (page text only)** | Read in the built-in browser on 2026-11-30. Videos were **not** watched or downloaded; no video was played. |
| — | `references/motion/sheets/`, `references/motion/scripts/` (cited by `motion.md`) | — | — | — | **Unavailable** | Not present in this checkout. `motion.md` numbers are cited as that report's measurements, not re-verified here. |

### Y01 — channel facts (Observed on the page, 2026-11-30)
- Name **Ricks Clips**, handle **@RicksClips3000**, **220K subscribers**, **150 videos**.
- Description begins: a voice-over hobbyist introducing himself ("Hey I'm Rick! …").
- The Shorts tab lists explainer titles in the form *"Why X…", "How X worked", "The X that Y"*, plus a newer run of
  comedy sketch clips with emoji titles.

### Mapping sheets and R01 to channel titles (Inferred, high)
The 20 sheets match, in the same order, 20 consecutive explainer titles on the Shorts tab, judged by subject matter visible
in the thumbnails and captions. R01 matches the title about a pink prison-cell experiment, even though its local file name
says "Google Gemini". **No metadata proves either mapping**; treat as inferred.

| Sheet | Subject read from frames | Sheet | Subject read from frames |
|---|---|---|---|
| short01 | Ship's cook, storm, oil on waves | short11 | Imperial court, bronze dragon jar |
| short02 | Racetrack, betting hall, mirror | short12 | Pirate ship, cannonballs, furnace |
| short03 | Town around a glass-domed button | short13 | Medieval market, pardon scroll, knight |
| short04 | Western street duel | short14 | Two armies, spear vs shield |
| short05 | Night city, memory/happiness meter | short15 | A pill's journey inside the body |
| short06 | Scratch-ticket expert | short16 | Pachinko prize hall |
| short07 | Graveyard bell, coffin | short17 | Slot machine internals |
| short08 | Lottery store "winners" wall | short18 | Free-fall tower, time perception |
| short09 | Office "banishment room" | short19 | Picking random numbers, elevator |
| short10 | Burglar moving furniture | short20 | Sleep onset, steel balls, idea zone |

---

## B. Analysis conventions

- **Frame ordering:** R01 by decoder timestamps. Sheets row-major (inferred, high).
- **Timestamp source:** R01 decoder PTS. Contact sheets made for this pass at **1 fps** (6×4 tiles) and **3 fps**
  (12×6 tiles, 24 s per sheet) with `ffmpeg fps=…,tile=…`. Times below are **±0.33 s** unless marked frame-accurate.
- **Cut detection:** `ffmpeg scdet` (threshold 6, 180 px wide) and `select=gt(scene,0.12)`. Detected hard changes,
  frame-accurate: **34.83, 38.93, 38.97, 51.50, 64.33 s** (scdet). With the 0.12 scene filter also 39.07, 41.30, 46.33,
  46.37, 46.67, 51.77 s.
- **Missing/duplicate handling:** most location changes in R01 are dissolves or continuous moves that scene scoring does not
  flag. Those boundaries are read from the 3 fps sheets and labelled *Observed (sampled)*. The cause of the 3.4–3.7 s
  change (cut or very fast move) is **Unknown**.
- **What a still cannot prove:** camera direction is only named where at least three successive samples show it.

---

## C. Visual grammar (R01 + 20 sheets)

### Character language
- **Silhouette and proportion (Observed):** oversized round head (≈ ⅓ of body height), single-line stick limbs, small torso
  "garment" shape. Flat fills, thick black outline, no visible texture on characters.
- **Face (Observed):** dot or ring eyes, brows carry most of the emotion, mouth as a single shape. Big expression swaps
  between beats (calm → grinning → clenched teeth) rather than gradual blends.
- **Pose and gesture (Observed):** one clear pose per beat (holding a swatch up to camera, presenting a stopwatch, arms
  bracing). Hands always contact a prop on the beat that names it.
- **Wardrobe/props (Observed):** each role is identified by one costume signifier (cap and badge, tie, striped uniform,
  chef's hat). Props are 3D-rendered objects (bucket, stopwatch, CRT monitor, truck).
- **Character vs world (Observed):** flat 2D characters inside fully lit 3D sets. Characters cast soft floor shadows
  that follow the set's key light (e.g. window shafts in the cafeteria, 12–14 s). One shot projects a giant character
  shadow on the back wall (R01 50.7–51.3 s).

### Environment language
- **World type (Observed):** stylised 3D interiors/exteriors with readable architecture (cell blocks, workshop, cafeteria,
  guard booth, aerial farmland).
- **Foreground (Observed):** used sparingly. Door frames, the guard booth window, a guard's shoulder at frame edge
  (R01 52–57 s), a stopwatch entering frame-left (R01 60–63 s).
- **Midground (Observed):** the acting plane. Characters stand on a visible floor with contact shadows.
- **Background (Observed):** architecture with signage, upper-tier railings, windows as light sources.
- **Recurring landmarks (Observed):** the pink cell door ("C-4" plate), the pod signage, the steel bench. They return in
  at least five separate shots of R01, so the viewer always knows where the cell is.
- **Spatial continuity (Inferred, high):** the cell door is approached from the pod side, then entered (portal move),
  then seen again from the pod side. The same route is reused rather than cutting to an unrelated backdrop.

### Image treatment
- **Palette (Observed):** cool teal/grey institutional base vs one saturated story colour (magenta/pink) that marks the
  subject of the video. Across the 20 sheets each video has one dominant story hue (night blue, casino red, desert ochre).
- **Contrast/saturation (Observed):** mid-contrast, high saturation on the story colour only.
- **Line treatment (Observed):** thick outlines on characters; thin or absent outlines on the 3D world.
- **Depth (Observed):** atmospheric fade on aerials; soft depth-of-field on some inserts (short13, short05).
- **Light (Observed):** motivated window key with visible shafts and floor patterns (cafeteria, cell), top light in the
  pink cell, a dusk/night grade on the exterior (R01 43–45 s).
- **Captions (Measured, approximate):** one or two burned-in words at a time, white bold with dark outline, centred at
  about **70 % of frame height** (y ≈ 250 of a 356 px tile). **Recommendation:** keep the project's own subtitle
  contract (`SUB_STACK = 'label-above'`, 1485–1690 px). Do not copy the reference caption position or style.

---

## D. Shot-by-shot camera ledger — R01 (65.3 s)

Times from 3 fps samples (±0.33 s) unless marked *(frame-accurate)*. "Unit" = a camera idea (Start → Travel → Land → Hold),
not necessarily a hard cut.

| Unit | Time (s) | Shot size / angle | Subject action | Camera path | Landing / hold | Transition out | Evidence |
|---|---|---|---|---|---|---|---|
| R-01 | 0.0–2.3 | MWS, slightly low, rolled horizon | Guard paints a pink stripe with a roller | Lateral move right with the stroke; guard leaves frame-left | Lands on the painted stripe and a note on the wall | continuous | Observed (sampled); direction Inferred high |
| R-02 | 2.3–3.4 | Wall → insert | — | Push-in to the note until it fills the frame | Readable note | **Unknown** (cut or fast move) | Observed |
| R-03 | 3.7–5.3 | WS, eye-level | Scientist at a workbench | Near-static | Workshop geography | push | Observed |
| R-04 | 5.3–5.7 | MS | Scientist lifts a can | Short punch-in | MS of scientist | cut | Inferred medium |
| R-05 | 6.0–8.0 | Top-down insert | Paint pours into a bucket on a scale | Overhead with slow rotate/drift | Mixing reads | **dissolve** ≈8.0 | Observed |
| R-06 | 8.3–9.7 | WS, eye-level, one-point symmetry | Two guards flank the scientist in a pink cell | Slight forward push | Symmetric tableau | cut | Observed |
| R-07 | 10.0–11.0 | MCU, eye-level | Scientist holds a colour swatch to camera | Hold | Swatch and face | **dissolve** ≈11.3 | Observed |
| R-08 | 11.5–13.7 | MWS | Two guards eat and react | Hold with acting | Expressions | move | Observed |
| R-09 | 13.7–15.0 | WS | — | Fast move right toward the cell door (guard smears at frame edge), exposure blooms | Cell door | **dissolve-in** of scientist ≈15.0 | Inferred medium |
| R-10 | 15.0–19.0 | MWS, locked | A prisoner walks in from frame-left, enters, the door cycles | **Locked-off; all motion is in the subject** | Door + scientist | push | Observed |
| R-11 | 19.0–20.3 | CU, low angle, wide perspective | Scientist presents a stopwatch | Fast push to the CU | Stopwatch beside face | **dissolve** ≈20.3 | Observed; push vs cut Unknown |
| R-12 | 20.3–21.7 | MS | Scientist waits at the door | Slow push | — | cut | Observed |
| R-13 | 22.0–23.7 | WS, slightly high | Guards drag a huge inmate toward the door | Travel forward with the group | Doorway | continuous | Observed |
| R-14 | 23.7–24.3 | Doorway → interior | — | **Push through the door frame** into the cell | Inside the cell | continuous | Observed |
| R-15 | 24.3–28.3 | WS, low angle, rolled ceiling light | Inmate flexes; cracks spread on floor then walls | **Locked-off; VFX escalates in the hold** | Full figure | cut | Observed |
| R-16 | 28.7–30.3 | MS → MCU | Scientist beside the now-calm inmate at the door | Push-in | Calm face MCU | **dissolve** ≈30.6 | Observed |
| R-17 | 31.0–34.8 | MWS → MS | Cafeteria arm-wrestle set-up | **Stepped push-ins**, each tighter | Grip + faces | impact at **34.83** *(frame-accurate)* | Observed; impact shake Inferred medium |
| R-18 | 34.8–38.0 | MS | Reactions after the slam | Hold | Group reaction | move | Observed |
| R-19 | 38.0–38.9 | High → top-down | — | Crane up to overhead | Overhead of the table | cut **38.93** *(frame-accurate)* | Observed |
| R-20 | 38.9–41.3 | Aerial EWS | Prison yard → farmland | Pull-out / climb to map scale | Countryside | change **41.30** *(frame-accurate)* | Observed |
| R-21 | 41.3–43.3 | Aerial → ground WS | Pink delivery truck at the prison | **Crane down** to ground level | Truck + building | **dissolve to night** ≈43.3 | Observed |
| R-22 | 43.3–46.3 | Exterior high angle → interior MS | Night guard in a booth | **Push through the booth window**, land on guard + CRT monitor | Guard at desk | push | Observed |
| R-23 | 46.3–46.7 | Insert | CRT monitor shows the cell | **Push into the monitor** (frame-within-a-frame) | Monitor fills frame | change **46.67** *(frame-accurate)* | Observed |
| R-24 | 46.7–51.3 | WS → MCU | Prisoner on the bench grows agitated; huge shadow on the wall | **Stepped push-ins**, then a shadow reveal | Shadow-on-wall | cut **51.50** *(frame-accurate)* | Observed |
| R-25 | 51.5–57.0 | WS from the pod side, guard foreground-left | Prisoner trapped in a pink haze | Hold, then a closer framing with a foreground occluder | Door + witnesses | cut | Observed |
| R-26 | 57.3–59.7 | CU low → WS | Calm inmate knitting | **Pull-back reveal** | Knitting in a full shot | continuous | Observed |
| R-27 | 59.7–64.0 | WS → MCU | Stopwatch enters frame-left (foreground) | Slow push-in | Face + stopwatch | cut **64.33** *(frame-accurate)* | Observed |
| R-28 | 64.33–65.3 | ECU → WS | Calm turns to rage; red cracks | Hard cuts | End frame | end | Observed |

**Measured (coarse) from the ledger:** 28 camera units in 65.3 s, a mean of ≈2.3 s per unit. 5 frame-accurate hard changes
by scdet; at least 6 dissolves observed. Every unit lands on a readable composition before the next one starts.

**Cross-check with `motion.md` (Measured there across 20 shorts, 32,337 f):** median move ≈23 f symmetric ease-in-out; 65 %
of frames moving; 0.14 %/f push-in in quiet frames; impact shake 6–8 f with a sign flip every frame; ≈0.45 whips per minute.
These are **studio calibration numbers for implementation** (`shots.ts`), not universal prompt rules (see the camera bible §6).

---

## E. Sequence continuity tracker — R01

| Anchor | First | Later | Position / direction | Result | Notes |
|---|---|---|---|---|---|
| Pink cell door with plate | 14.3 s | 15–24, 28–30, 52–57 | Door centre-left, pod side always screen-right of the door | Pass | Approach side never flips |
| Scientist (tie, stopwatch) | 3.7 s | 10, 15–21, 29, 31, 52–57 | Stays screen-right of the door | Pass | Stopwatch reintroduced by its hand |
| Story colour (pink) | 0.0 s | every cell shot | Always on the cell surfaces | Pass | Colour = subject |
| Cafeteria geography | 11.5 s | 31–38 | Same tables, same window light direction (from upper-left) | Pass | Light shafts consistent |
| Steel bench | 24.3 s | 47–51, 57–65 | Right of cell centre | Pass | Bench used as an action prop |
| Night grade | 43.3 s | 43–46 only | — | Pass | Time change marked by a dissolve |

---

## F. Story and pacing map — R01 (structure only, no wording)

| Time (s) | Beat | What the viewer must understand | Visual proof |
|---|---|---|---|
| 0–3.4 | Hook | Something unusual is being done to a prison | A guard paints a cell an odd colour; the specification is visible |
| 3.7–11 | Setup | The colour is exact and deliberate | Mixing insert; swatch held to camera |
| 11.5–21.7 | Rule | There is a timed protocol | Door + stopwatch, a prisoner goes in and out |
| 22–30.6 | Proof 1 | The effect works on the strongest subject | Rage VFX in the hold, then calm at the door |
| 31–38.9 | Proof 2 | The effect has a measurable aftereffect | Arm-wrestle with a stepped push to impact |
| 38.9–43.3 | Scale | The idea spread widely | Crane out to map scale, crane down to delivery |
| 43.3–57 | Twist | Overexposure reverses the effect | Night guard forgets; monitor portal; shadow on wall; trapped prisoner |
| 57–65.3 | Payoff / button | The rule has a time limit | Calm knitting reveal → stopwatch → rage reprise |

**Observed pattern:** one location returns (the cell) and every beat has a single visual proof. Every move lands before the
next beat. The ending reprises an earlier image (rage cracks) as the button.

---

## G. Findings and confidence

### Observed
- 9:16, 720×1280, 30 fps, 65.3 s; one burned-in caption word at a time.
- Flat 2D characters in lit 3D sets with real floor shadows and one shadow-on-wall moment.
- Portal moves through a doorway, a booth window, and a CRT monitor; overhead prop inserts; aerial crane out and down.
- Holds are never dead: subject action, VFX, or an entering prop changes the frame.

### Measured
- R01 and R02 metadata above. 5 frame-accurate hard changes in R01; about 28 camera units (mean ≈2.3 s).
- Caption centre at about 70 % of frame height in R01.

### Inferred
- Direction of R-01 (lateral with the stroke) — high. R-09 fast move — medium. R-17 impact shake — medium.
- Sheet order and title mapping — high.

### Unknown / requires source review
- Exact easing curves, lens values, and focal length of any shot (no camera metadata exists; do not invent them).
- Transition type at 3.4–3.7 s.
- Audio timing of SFX relative to cuts (audio was not analysed in this pass).
- Sampling interval of `references/sheets/*`.
- Visual content of `download.mp4` in this pass (metadata only).

---

## H. Reusable creative principles (Recommendations)

1. **One story colour.** Give each episode one saturated hue that marks the subject; keep the rest of the world neutral.
2. **Return to one anchor location.** A recurring landmark (door, counter, gate) visited from a consistent side keeps
   geography readable through many cuts.
3. **Portal moves for scene changes.** Travel through a frame that already exists in the set (door, window, screen)
   instead of an abstract wipe.
4. **Holds carry action.** Lock the camera when the subject, a prop, or a VFX change is doing the work.
5. **Stepped push toward an impact,** then stop the camera on the hit.
6. **Scale beats get a crane** (out to map scale, down to a landing), used once per video.
7. **Prop inserts are overhead or near-overhead on 3D props only**, and are entered and exited with a dissolve or a cut.
8. **Proof per line.** Every narration beat has one concrete visible proof that lands before or on the key word.

## I. Do not copy

- The channel's characters, faces, costumes, caption style, title formulas, thumbnails, and recurring gags.
- R01's specific story (colour experiment in a prison), its locations (cell block, pod, guard booth), the stopwatch protocol,
  and its shot order.
- Any sheet's subject matter as an episode premise.
- MotionForge already has its own universe (Bang Utoh · Kampung Rawa Sari RT 04), cast (`CAST_PRESETS`, `CAT_PRESETS`),
  and sets (`kampung`, `warkop`, `kost`, `kampus`). Principles transfer; content does not.

## J. Project-specific rules approved for new videos

| Topic | Rule | Source |
|---|---|---|
| Camera movement profile | Purposeful move → confident land → living hold; prompts name the move and its reason, and `shots.ts` implements the calibrated speeds | camera bible + `motion.md` |
| Shot-length tendency | Provisional: about 2–3 s per camera unit for explainers (R01 mean ≈2.3 s); story decides | Measured, one video |
| Composition | 9:16 centre-weighted, subject in the upper two-thirds, captions in the studio band | `CLAUDE.md` Pillar 5 |
| World continuity | One anchor location per episode, approached from a consistent side | §H.2 |
| Character performance | One readable pose per beat; reactions land 0–3 f before the word | `motion.md`, `CLAUDE.md` |
| Lighting and palette | Soft-lit matte world, one story colour, light changes only on hard cuts | `CLAUDE.md` Pillar 4 |
| Captions | `SUB_STACK = 'label-above'`, 1485–1690 px; never the reference caption style | `CLAUDE.md` |
| Sound | Cue tied to a visible action; no generic whooshes | showrunner skill §Sound |
| Intentional departures | 1080×1920 at 30 fps (not 720p); Indonesian original cast and universe; zero 2D HUD; seamless 90-frame loop | `CLAUDE.md` |
