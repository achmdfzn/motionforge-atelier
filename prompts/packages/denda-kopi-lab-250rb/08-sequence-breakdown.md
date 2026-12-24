# 08. Sequence Breakdown (Layer B) — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** Layer B (`prompts/SHOWRUNNER_MASTER_PROMPT.md` §2.B) · **Feeds:** `09-scene-breakdown.md`, `10-shot-list.md`, `11-shot-prompts.md`  
> **Total Runtime:** `2070` frames (`69.0 s` at `30 fps`, `2070 = 23 × 90`, `2070 % 90 === 0`)  
> **Timing Source Note:** Frame windows are **estimated** at `~3.58 words/s` (`3.575 words/s` across `220` expanded spoken words / `196` script tokens over `~61.54 s` active speech + `~7.46 s` action/impact/reaction holds, per `ELEVENLABS-VO-SCRIPT.md`); replace with `voice/words.json` if audio is generated later.

---

## 1. Production-Wide Sequence Locks (Lighting, Transitions, Sound & Loop)

- **Lighting Lock (`06-visual-style-bible.md` §4):** Every sequence takes place continuously during a single daytime lab session inside `LOC-kampus-lab-fik21` (`KampusSet`). Lighting is locked to `indoorLight(LIGHTS.noon, azimuth = 36, elevation = 46)` (`shadow.radius = 3.0`, soft directional key from front-upper-right, soft diagonal shadows falling down-left), `POST_HYBRID_25D`, and `GRADE_PRESETS.noon` (`glowScale = 0.95`). Light direction and grade never shift mid-shot; DOF focus (`viewAxisFocus`) shifts **only on hard cuts**.
- **Transition Policy (`07-camera-bible.md` §3):**
  - **`cut` (100% of inter-sequence and inter-shot edits):** Motivates 180° dialogue shot/reverse-shot, flashback entry (`f89 -> f90`), 3D prop insert (`f1739 -> f1740`), and seamless loop return (`f2069 -> f0`). Zero `dissolve` transitions (no time or location jump); zero unmotivated `wipe` or `flash` transitions.
- **Sound Architecture (`02-showrunner-treatment.md` §5):** Every SFX cue is tied strictly to a visible physical event (sneaker tiptoe synced to `computeWalkState()`, cardboard thud/crease, straw slurp, `abu` non-verbal feline trill/meow/purr, `15 Hz` paw-slap + coffee spill, oak-desk paper slap, smartphone chime). Zero random whooshes; zero spoken words for `abu`.
- **Loop Lock:** `SEQ04` (`f2069`) converges camera, all 4 cast positions/expressions, and all 5 prop states cleanly back to `SEQ01` (`f0`), while `bangUtoh`'s `U9` (`"...cuma gara-gara..."`) hands directly into `U1` (`"Kopi 12RB, denda 250RB?!"`).

---

## 2. Sequence Summary Table (`f0–f2069`)

| Sequence | Frames | Duration | Scenes | Shots | Emotional Shift | Pacing Character |
|---|---|---|---|---|---|---|
| **`SEQ01` — Hook: Consequence First** | `f0–f89` | `90f` (`3.0 s`) | `SC01` | `SH001` | Mid-disaster shock & `12RB -> 250RB` math curiosity | Instant visual legibility + crisp `punchIn` emphasis |
| **`SEQ02` — Setup: The Cardboard Smuggle** | `f90–f749` | `660f` (`22.0 s`) | `SC02`, `SC03` | `SH002–SH006` | Sneaky confidence -> smug bluff -> cheeky illicit sip | Brisk stealth travel -> confident desk drop -> covert sip hold |
| **`SEQ03` — Escalation: Inspection & Cat Stalk** | `f750–f1439` | `690f` (`23.0 s`) | `SC04` | `SH007–SH010` | False safety -> dramatic irony -> frantic silent panic | Procedural lecture -> feline sightline reveal -> `0.14%/f` tension push |
| **`SEQ04` — Climax, Payoff & Loop Closure** | `f1440–f2069` | `630f` (`21.0 s`) | `SC05` | `SH011–SH015` | Sudden `15 Hz` collapse -> deadpan penalty -> comedic despair | Snap impact -> sharp hard cuts -> full-circle loop settle |
| **TOTAL** | **`f0–f2069`** | **`2070f` (`69.0 s`)** | **`5` scenes** | **`15` shots** | **Shock -> Bluff -> Irony -> Doom -> Loop** | **`2070 % 90 === 0` PASS** |

---

## 3. Sequence Layer B Specifications

### `SEQ01` — Hook: Consequence First (`f0–f89`, `90f` = `3.0 s`)

```text
SEQUENCE SEQ01 — Hook: Consequence First
Story objective: Establish the absurd 20x Rupiah loss ("Kopi 12RB, denda 250RB?!") and the exact physical crime scene at KP2_LectDesk so viewers stay to discover how the cardboard box and the cat caused it.
Beats covered: B01 (Hook Freeze & Question, f0–f89).
Locations: LOC-kampus-lab-fik21 (KP2_LectDesk hero corner + aisle depth).
Time of day: Noon indoor (indoorLight(LIGHTS.noon), azimuth 36°, elevation 46°, shadow.radius 3.0).
Story colour use: Vivid Iced-Coffee Amber-Orange (#E68A2E) + Red Straw (#E5534B) on the tipped DrinkCup3D beside Penalty Crimson (#D9383A) on BoxSign3D and DiegeticNote3D ("DENDA LAB: Rp250.000") popping immediately against cool navy/ivory lab tones.
Visual objective: Deliver complete muted-autoplay readability on Frame 0 (tipped cup + cat paw + 250RB slip + shocked student clutching empty noodle box) before punching in smoothly onto the hero face/prop triangle.
Camera arc across the sequence: Start on the verified hero 3/4 MWS framing of KP2_LectDesk (pos [-0.05, 1.56, 2.20], look [2.15, 1.18, -2.10], fov 56, roll 0 — identical to SH015 Land at f2069 for zero-seam loop), hold 3f for visual recognition, execute a crisp punchIn (pos [0.22, 1.52, 1.85], look [2.08, 1.18, -2.08], fov 56, roll 0) onto Bang Utoh, the tipped cup, and Mas Arya's fine slip on U1 (f4–f87), then hold for Mpus Abu's smug purr-blink. handheld: 0, DEFAULT_CREEP = 0.
Emotional shift: Instant comedic shock -> burning "how did that happen?" curiosity.
Pacing curve: High-clarity instant hook (f0–f3 establish -> f4–f28 punchIn -> f29–f89 living shock hold + f74–f86 Abu blink/purr).
Sound architecture: Tight comedic pizzicato stop on U1 onset (f4), clean indoor lab room tone, faint smug feline purr-chirp SFX-ABU-1 (f74–f86). Zero spoken narration outside CAST_PRESETS (bangUtoh U1 only).
Rhythm: Immediate impact landing, zero wasted frames.
Entry transition: Hard cut from SEQ04 SH015 (f2069 -> f0 exact visual & spatial loop match).
Exit transition: Hard cut to SEQ02 SH002 (f89 -> f90) jumping back to the chronological origin of the smuggle.
Continuity locks: All 4 cast members grounded (bangUtoh hold [2.55, 0, -1.60] holding KardusMie3D; arya hold [1.45, 0, -2.35] holding DiegeticNote3D; rara [-0.70, 0, -0.25] Phone3D pocketed; abu [2.36, 0.760, -2.65] on catDesk); DrinkCup3D tipped [2.80, 0.809, -2.32] rotZ=+1.45 rad; BoxSign3D [3.15, 0.870, -2.82]; NO_DEFAULT_PROP enforced; noon lighting locked.
```

---

### `SEQ02` — Setup: The Cardboard Smuggle (`f90–f749`, `660f` = `22.0 s`)

```text
SEQUENCE SEQ02 — Setup: The Cardboard Smuggle
Story objective: Show Bang Utoh deliberately disguising his 12RB iced coffee inside KardusMie3D to outsmart Mas Arya's 250RB rule, walking it past Mbak Rara's warning, placing the box onto KP2_LectDesk, and sneaking a victorious sip when Mas Arya looks away.
Beats covered: B02 (Flashback Sneak-In, f90–f209), B03 (Rara's Warning, f210–f329), B04 (Decoy Boast & Approach, f330–f479), B05 (Box Set on Desk, f480–f569), B06 (Secret Pull-Out & Sip, f570–f749).
Locations: LOC-kampus-lab-fik21 (Front Walk Corridor z ∈ [-1.80, -0.35], Left-Aisle Observer [-0.70, 0, -0.25], Back/Left Corridor z ∈ [-2.55, -1.85], KP2_LectDesk).
Time of day: Noon indoor (indoorLight(LIGHTS.noon), constant key direction and GRADE_PRESETS.noon).
Story colour use: Story color (#E68A2E / #D9383A) starts completely hidden inside KardusMie3D (except BoxSign3D crimson in background of SH003/SH005) until DrinkCup3D pops out in SH006 (f570)—visually rewarding the audience with the secret reveal.
Visual objective: Establish clear lab geography (workstations KP2_Lab_PC_1/3, whiteboard, desk), prove separated walk corridors, and narrow attention from the aisle entry down to KP2_LectDesk as the stage of the crime.
Camera arc across the sequence: Lateral swipeTrack following Bang Utoh's tiptoe entrance (SH002) -> 180° axis observer MWS from left-back aisle pointing out Mbak Rara, Bang Utoh, and Mas Arya (SH003) -> declared 360° orbitArc around Bang Utoh boasting over KardusMie3D then tracking to desk step-in [3.00, 0, -1.80] (SH004) -> settled 180° desk two-shot on box drop & step-back to [2.55, 0, -1.60] (SH005) -> storyDolly favoring Bang Utoh's step-in sip and step-back while Mas Arya checks the whiteboard and settles at [1.45, 0, -2.35] (SH006). handheld: 0, DEFAULT_CREEP = 0.
Emotional shift: Hushed conspiratorial sneaking -> cocky overconfidence -> brief spike of alarm at Mas Arya's question -> smug covert relief on the sip.
Pacing curve: Steady stealth momentum across SC02 (4.0 s -> 4.0 s -> 5.0 s) tightening abruptly on the desk thud in SC03 (3.0 s) then stretching a cheeky 6.0 s suspenseful sip beat before SEQ03.
Sound architecture: Soft rhythmic sneaker tiptoe steps synced to computeWalkState() footfalls (f90–f479), hollow cardboard thud on oak desk (f480), cardboard flap crease + plastic cup rattle (f570), rapid straw slurp (f681–f715). Spoken VO: bangUtoh U2 (f92–f208), rara R1 (f210–f329), bangUtoh U3 (f330–f479), arya A1 (f480–f569), bangUtoh U4 (f570–f718).
Rhythm: Escalating stealth -> crisp comedic beat drops.
Entry transition: Hard cut from SEQ01 SH001 (f89 -> f90) into chronological flashback entry.
Exit transition: Hard cut from SH006 to SEQ03 SH007 (f749 -> f750) as Bang Utoh steps in to stash the cup onto KP2_LectDesk and Mas Arya holds left of desk.
Continuity locks: NO_DEFAULT_PROP (zero laptops/books/mics); KardusMie3D carried f90–f479 -> set on KP2_LectDesk [3.22, 0.760, -2.35] at f480 from bangUtoh step-in [3.00, 0, -1.80] (0.592 m reach); DrinkCup3D inside box f90–f569 -> Bang Utoh right hand f570–f749; DiegeticNote3D & Phone3D pocketed ('none'); separated Z corridors (>= 0.75 m Z gap during simultaneous movement); noon lighting locked.
```

---

### `SEQ03` — Escalation: Inspection & Cat Stalk (`f750–f1439`, `690f` = `23.0 s`)

```text
SEQUENCE SEQ03 — Escalation: Inspection & Cat Stalk
Story objective: Build unbearable dramatic irony: Bang Utoh successfully hides DrinkCup3D behind KardusMie3D from Mas Arya's sightline, only for Mpus Abu on catDesk to lock onto the bright red straw and wind up a fatal paw swipe while Bang Utoh tries to shoo the cat without exposing himself.
Beats covered: B07 (Cup Hidden & Rule Lecture, f750–f929), B08 (Abu Locks Onto the Straw, f930–f1079), B09 (Secret Panic Warning, f1080–f1259), B10 (Tension Push & Paw Wind-Up, f1260–f1439).
Locations: LOC-kampus-lab-fik21 (KP2_LectDesk action zone: arya hold [1.45, 0, -2.35], bangUtoh hold [2.55, 0, -1.60] / step-in [3.00, 0, -1.80] at f750, abu [2.36, 0.760, -2.65], rara [-0.70, 0, -0.25]).
Time of day: Noon indoor (indoorLight(LIGHTS.noon), constant key direction and GRADE_PRESETS.noon).
Story colour use: Upright DrinkCup3D (#E68A2E + red straw) at [2.80, 0.809, -2.32] sits beside KardusMie3D [3.22, 0.760, -2.35] and BoxSign3D (#D9383A) [3.15, 0.870, -2.82]—gleaming directly in Mpus Abu's lime-gold eyeline while hidden behind the box from Mas Arya.
Visual objective: Prove the 3D spatial geometry of the blind spot (box blocks Mas Arya, exposes cup to Mpus Abu), cross-cut between Bang Utoh's silent panic and Mas Arya's narrowing eyes along the 180° axis, then tighten onto Mpus Abu's poised paw.
Camera arc across the sequence: Settled 180° two-shot as cup lands behind box from step-in [3.00, 0, -1.80] and Mas Arya taps BoxSign3D (SH007) -> angled desk-level MS->CU revealing Abu's clear sightline to the red straw (SH008) -> 180° two-shot catching Bang Utoh's clenched-teeth shooing & Mas Arya's suspicion (SH009) -> tension rollPush (0° -> 4.5° Dutch roll + REF_PUSH_CREEP = 0.0014) creeping slowly onto Abu's raised paw as Mbak Rara counts down (SH010). handheld: 0 throughout.
Emotional shift: Sweaty relief ("I got away with it") -> dread ("the cat sees the straw!") -> trapped silent panic -> breathless countdown to disaster.
Pacing curve: Tightening vise across four sustained beats (6.0 s -> 5.0 s -> 6.0 s -> 6.0 s) where internal tension accelerates through faster expression swaps, shorter pauses, and the lone 0.14%/f push-in in SH010 culminating in Abu's 4-frame paw wind-up (f1436–f1439).
Sound architecture: Soft plastic base click as cup lands on oak (f750), crisp acrylic double-tap on BoxSign3D (f810), soft feline curiosity trill SFX-ABU-2 (f960–f990), tense indoor room hush under clenched-teeth whispers and countdown ticks. Spoken VO: arya A2 (f750–f873), bangUtoh U5 (f874–f929), rara R2 (f930–f1079), bangUtoh U6 (f1080–f1197), arya A3 (f1198–f1259), bangUtoh U7 (f1260–f1377), rara R3 (f1378–f1439).
Rhythm: Escalating dramatic irony -> taut countdown coil.
Entry transition: Hard cut from SEQ02 SH006 (f749 -> f750) on DrinkCup3D placement behind KardusMie3D.
Exit transition: Hard cut from SH010 (at end of Abu's 4f wind-up f1439, resetting 4.5° roll cleanly to 0°) into SEQ04 SH011 (f1440) for the 15 Hz strike.
Continuity locks: All 4 actors hold locked ground/desk anchors (arya hold [1.45, 0, -2.35] < 2.05 desk minX, bangUtoh hold [2.55, 0, -1.60] after f750 step-in [3.00, 0, -1.80], zero armPose: 'rest', handY >= 0.88 m); KardusMie3D [3.22, 0.760, -2.35], DrinkCup3D upright [2.80, 0.809, -2.32] rotZ=0, BoxSign3D [3.15, 0.870, -2.82]; DiegeticNote3D & Phone3D 'none'; noon lighting locked.
```

---

### `SEQ04` — Climax, Payoff & Loop Closure (`f1440–f2069`, `630f` = `21.0 s`)

```text
SEQUENCE SEQ04 — Climax, Payoff & Loop Closure
Story objective: Deliver the instantaneous 15 Hz cat-slap catastrophe, Mas Arya's unbothered bureaucratic fine enforcement (250RB), Mbak Rara's ruthless 262RB math roast on Phone3D, and converge every character and prop back into Frame 0 for a seamless replay loop.
Beats covered: B11 (15 Hz Paw Strike & Spill, f1440–f1559), B12 (Fine Drawn & Excuse Refuted, f1560–f1739), B13 (Fine Slap & Phone3D Draw, f1740–f1799), B14 (Math Roast & Box Grab, f1800–f1919), B15 (Loop Convergence, f1920–f2069).
Locations: LOC-kampus-lab-fik21 (KP2_LectDesk hero corner + Left-Aisle foreground).
Time of day: Noon indoor (indoorLight(LIGHTS.noon), constant key direction and GRADE_PRESETS.noon).
Story colour use: Full saturation payoff on KP2_LectDesk: tipped amber DrinkCup3D (#E68A2E) at [2.80, 0.809, -2.32] (rotZ=+1.45 rad), crimson BoxSign3D (#D9383A) at [3.15, 0.870, -2.82], and newly introduced crimson-bordered DiegeticNote3D ("DENDA LAB: Rp250.000") slapped onto [2.26, 0.764, -2.33], echoed by Mbak Rara's Phone3D prompt-level readout ("12RB + 250RB = 262RB").
Visual objective: Impact clarity first (15 Hz cup-tip reveal), sharp 180° power confrontation (fine slip vs empty plea + arya step-in to [1.72, 0, -2.15]), pure 3D prop desk insert (fine slap beside cup and sign), center-aisle framing of Phone3D math punchline with background box retrieval, and exact convergence onto the Frame 0 tableau.
Camera arc across the sequence: Punch-in + snap15hz kick on paw strike (SH011, horizon reset to 0°) -> 180° two-shot as fine slip is drawn & arya steps in to [1.72, 0, -2.15] (SH012) -> high-angle 3D-prop-only topDownInsert ([2.75, 2.65, -2.348] -> [2.75, 2.55, -2.348], fov 74 -> 76, tiltComp: true) + snap15hz kick on fine slap (SH013) -> open center-aisle wide-medium framing (pos [-0.50, 1.54, 3.75] -> [-0.45, 1.54, 3.58], fov 78 -> 76) preserving 180° order across rara, arya, and bangUtoh snatching KardusMie3D (SH014) -> settled moveSettle back to exact f0 SH001 Start coordinates (pos [-0.05, 1.56, 2.20], look [2.15, 1.18, -2.10], fov 56, roll 0) (SH015). handheld: 0, DEFAULT_CREEP = 0.
Emotional shift: Sudden collapse -> desperate bargaining -> bureaucratic finality -> stinging mathematical humiliation -> broken loop despair.
Pacing curve: Snap climax (4.0 s) -> rising argument (6.0 s) -> razor-short 2.0 s impact insert -> crisp 4.0 s roast -> 5.0 s circular lament settling cleanly into Frame 0.
Sound architecture: Sharp paw thwack + hollow plastic cup clatter + coffee spill + innocent high meow SFX-ABU-3 (f1446–f1465), crisp paper rustle (f1560), sharp palm-on-paper oak desk slap (f1740), smartphone wake chime + dry calculator ding (f1770 / f1860), cardboard snatch scrape (f1800), paper lift snap (f1920), faint contented purr SFX-ABU-4 (f1990–f2025), clean loop-tail duck at f2064–f2069. Spoken VO: arya A4 (f1465–f1559), bangUtoh U8 (f1560–f1674), arya A5 (f1675–f1739), arya A6 (f1740–f1799), rara R4 (f1802–f1918), bangUtoh U9 (f1920–f2068).
Rhythm: Staccato comedic punch -> symmetrical loop resolution.
Entry transition: Hard cut from SEQ03 SH010 (f1439 -> f1440) resetting Dutch roll to 0° right as Abu enters the 6f pre-strike hold.
Exit transition: Seamless hard cut loop from SH015 (f2069) back to SEQ01 SH001 (f0) with exact camera, pose, and prop convergence.
Continuity locks: DrinkCup3D tipped [2.80, 0.809, -2.32] rotZ=+1.45 rad from f1446 onward; DiegeticNote3D arya RH f1560–f1739 -> desk [2.26, 0.764, -2.33] (slapped at f1740 from arya step-in [1.72, 0, -2.15], 0.569 m reach) f1740–f1919 -> arya RH (lifted at f1920 from [1.72, 0, -2.15], returning to hold [1.45, 0, -2.35]) f1920–f2069; KardusMie3D desk [3.22, 0.760, -2.35] f480–f1799 -> bangUtoh hands (snatched at f1800 from step-in [3.00, 0, -1.80], 0.592 m reach, returning to hold [2.55, 0, -1.60]) f1800–f2069; Phone3D rara RH f1770–f1949 -> pocketed 'none' f1950–f2069; noon lighting locked.
```
