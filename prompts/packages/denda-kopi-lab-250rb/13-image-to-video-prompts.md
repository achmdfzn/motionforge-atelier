# 13. Image-to-Video Motion Prompts (Layer F) — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** Layer F (`prompts/SHOWRUNNER_MASTER_PROMPT.md` §2.F) · **Frame Rate:** `30 fps` (`2070` frames = `69.0 s`, `2070 % 90 === 0`)  
> **Reads From:** `04-character-bible.md`, `07-camera-bible.md`, `10-shot-list.md`, `11-shot-prompts.md`, `12-image-prompts.md`, `ELEVENLABS-VO-SCRIPT.md`, `references/reports/motion.md`  
> **Motion & Gate Locks:** `0 / 30` verified `CamPose` alignment; on-ones animation (zero 2s/3s holds, zero line boil, zero squash/stretch); `handheld: 0` on all 15 shots; `DEFAULT_CREEP = 0` static holds on all shots **except `SH010`** (`REF_PUSH_CREEP = 0.0014` + `rollPush 0° -> 4.5°`); `computeWalkState()` (`gait: 'planted'`) on all locomotion + desk step-in/step-back reaches (`<= 0.592 m`); `4f` blinks (`half/shut/shut/half`); `2f` reaction leads; `strikeEnvelope` (4-6-1-8) + `snap15hz` on `SH011` (`f1446`) & `SH013` (`f1740`); exact `220` expanded spoken words (`~3.575 words/s`).

---

## `SH001` — Motion Prompt (`f0–f89`, `90f` = `3.00 s`)

```text
START STATE: SH001 key frame (f0, identical to SH015 Land f2069): Bang Utoh [2.55, 0, -1.60] stands frozen in shock clutching empty KardusMie3D; Mas Arya [1.45, 0, -2.35] stands deadpan holding DiegeticNote3D ("DENDA LAB: Rp250.000"); 2D Mpus Abu [2.36, 0.760, -2.65] sits calmly beside tipped DrinkCup3D [2.80, 0.809, -2.32] (rotZ=+1.45 rad) and BoxSign3D [3.15, 0.870, -2.82]. All eyes wide open at f0.
SUBJECT ACTION:
  - f0–f1 (0.00–0.07 s): Instant readable still-in-motion opening; Bang Utoh's chest and KardusMie3D stay locked, zero XZ foot drift (stance: 'stand').
  - f2–f3 (0.07–0.13 s, 2f reaction lead): Bang Utoh's eyebrows snap higher (hatPop: 1) and jaw drops open 2 frames before U1 onset.
  - f4–f87 (0.13–2.90 s): Bang Utoh delivers U1 ("Kopi 12RB, denda 250RB?!", 9 expanded spoken words, 2.52 s @ 3.575 wps) with on-ones RMS lip-sync (talkAt) and tight agitated box rattle in both hands (handY >= 0.95 m, rawZ); 4-frame blinks (half/shut/shut/half) at f29–f32 and f70–f73. Mas Arya stays statue-calm holding DiegeticNote3D steady (handY >= 1.15 m), blinking 4f at f48–f51.
  - f74–f86 (2.47–2.87 s): Mpus Abu executes a slow smug 4-frame blink (f74–f77) with a subtle ear twitch, `:3` purr-chirp mouth beat (SFX-ABU-1), and gentle S-curve tail curl.
CAMERA ACTION: Start (f0–f3) locked at pos [-0.05, 1.56, 2.20], look [2.15, 1.18, -2.10], fov 56, roll 0 -> Travel (f4–f28) symmetric smootherstep punchIn (CamPath: 'punch') to pos [0.22, 1.52, 1.85], look [2.08, 1.18, -2.08], fov 56, roll 0 -> Land (f29) -> Hold (f30–f89) dead-steady static camera lock (handheld: 0, DEFAULT_CREEP = 0, zero drift after f29).
ENVIRONMENTAL MOTION: None (clean indoor lab air; zero decorative particles).
MOTION INTENSITY: moderate · DURATION: 3.00 s (90f, estimated @ 3.575 wps)
END STATE: f89 MS framing locked on Bang Utoh's shocked expression, Mas Arya's raised fine slip, and Mpus Abu beside the tipped cup; hard cut into SH002 flashback.
CONTINUITY: Noon light direction fixed (azimuth 36°, elevation 46°); 180° axis locked (Arya left, Bang Utoh right); NO_DEFAULT_PROP enforced; zero XZ slide.
NEGATIVE: morphing, sliding feet, hands clipping props, duplicated objects, camera drift after f29, handheld float, slow zoom during hold, closed eyes on f0, 3D cat mesh, line boil, squash and stretch
```

---

## `SH002` — Motion Prompt (`f90–f209`, `120f` = `4.00 s`)

```text
START STATE: SH002 key frame (f92): Flashback start inside LOC-kampus-lab-fik21 from behind the front workstation aisle (KP2_Lab_PC_1 & KP2_Lab_PC_3 in front of camera). Bang Utoh [0.10, 0, -0.35] enters the front walk corridor clutching sealed KardusMie3D (DrinkCup3D concealed inside); Mas Arya stands motionless in deep Back/Left Corridor [-0.82, 0, -1.85]; Mpus Abu sleeps curled on distant catDesk [2.36, 0.760, -2.65].
SUBJECT ACTION:
  - f90–f91 (0.00–0.07 s, 2f reaction lead): Bang Utoh narrows eyes into a smug conspiratorial grin before U2 onset.
  - f90–f193 (0.00–3.43 s): Bang Utoh executes computeWalkState() (gait: 'planted', 2-Bone Leg IK 60–70° knee bend, 4-pose foot roll +18° heel-strike / 0° flat / -24° toe-off, far-leg darkened 16%, zero foot skating) walking diagonally from [0.10, 0, -0.35] to [0.95, 0, -0.75] while holding KardusMie3D steadily with both hands (handY >= 0.95 m, rawZ). On-ones RMS lip-sync across U2 ("Lab emang haram minuman, tapi ngantuk ngoding cuma mempan dilawan es kopi dingin!", f92–f208, 13 spoken words, 3.64 s); 4-frame blinks (half/shut/shut/half) at f118–f121 and f168–f171.
  - f194–f209 (3.47–4.00 s): Bang Utoh plants both white sneakers cleanly at [0.95, 0, -0.75] (stance: 'stand', zero XZ drift), glancing left with a cheeky smirk as U2 lands. Mas Arya stands motionless at [-0.82, 0, -1.85] inspecting the whiteboard; Mpus Abu breathes softly asleep (breathPhase).
CAMERA ACTION: Start (f90–f93) at pos [-0.30, 1.42, 2.20], look [-0.30, 1.15, -0.30], fov 60, roll 0 -> Travel (f94–f192) lateral swipeTrack (CamPath: 'linear') pacing Bang Utoh's diagonal walk with subtle unimodal bankRollDeg <= 2.5° returning cleanly to 0° -> Land (f193) at pos [0.55, 1.38, 1.95], look [0.95, 1.15, -0.75], fov 52, roll 0 -> Hold (f194–f209) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: Subtle monitor screen glow on foreground KP2_Lab_PC_1 & KP2_Lab_PC_3 edges; zero dust/particles.
MOTION INTENSITY: moderate · DURATION: 4.00 s (120f, estimated)
END STATE: f209 MWS framing Bang Utoh planted at [0.95, 0, -0.75] cradling sealed KardusMie3D, ready for Mbak Rara's OTS cut.
CONTINUITY: Noon light direction fixed; Front Corridor vs Back/Left Corridor >= 1.10 m Z gap; DrinkCup3D completely concealed inside KardusMie3D.
NEGATIVE: morphing, sliding feet while walking, feet sliding after f193, camera drift after f193, handheld float, bank roll failing to level to 0°, coffee cup peeking out of box, bangUtoh holding laptop
```

---

## `SH003` — Motion Prompt (`f210–f329`, `120f` = `4.00 s`)

```text
START STATE: SH003 key frame (f246): Left-back diagonal OTS MWS with Mbak Rara [-0.70, 0, -0.25] screen-left, Bang Utoh [0.95, 0, -0.75] moving center-right cradling KardusMie3D, and Mas Arya [-0.82, 0, -1.85] walking right along Back/Left Corridor.
SUBJECT ACTION:
  - f210–f211 (0.00–0.07 s, 2f reaction lead): Mbak Rara lifts her warning eyebrow (skeptical) on R1 onset (f210–f329).
  - f210–f270 (0.00–2.03 s): Bang Utoh completes 3 planted tiptoe steps via computeWalkState() (gait: 'planted', 4-pose foot roll, zero skating) from [0.95, 0, -0.75] to [1.55, 0, -1.05], glancing back left toward Mbak Rara. Simultaneously Mbak Rara (stance: 'stand', zero XZ drift) raises her empty right hand (armPose: 'point', handY >= 1.10 m at f235–f310) past Bang Utoh toward Mas Arya and the distant BoxSign3D while delivering R1 ("Toh, ada Mas Arya! Ketauan kopi, kena denda 250RB.", f210–f329, 13 expanded spoken words, 3.64 s) with on-ones RMS lip-sync.
  - f271–f329 (2.03–4.00 s): Bang Utoh plants firmly at [1.55, 0, -1.05] (stance: 'stand', zero XZ drift), blinking 4f at f272–f275 and shifting at f318 into a cocky dismissive smirk (smug). Mbak Rara blinks 4f at f248–f251 and f298–f301. Mas Arya walks steadily via computeWalkState() from [-0.82, 0, -1.85] to [-0.20, 0, -1.95] in background.
CAMERA ACTION: Start (f210–f213) at pos [-2.85, 1.50, 2.20], look [-0.08, 1.22, -1.10], fov 64, roll 0 -> Travel (f214–f245) measured 32f symmetric moveSettle (CamPath: 'linear') to pos [-2.75, 1.50, 2.15], look [0.18, 1.22, -1.15], fov 62, roll 0 -> Land (f246) -> Hold (f247–f329) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None (quiet indoor lab).
MOTION INTENSITY: subtle-to-moderate · DURATION: 4.00 s (120f, estimated)
END STATE: f329 MWS with Bang Utoh planted at [1.55, 0, -1.05] smirking dismissively over KardusMie3D, Mbak Rara lowering her pointing arm, Mas Arya at [-0.20, 0, -1.95].
CONTINUITY: 180° screen axis preserved (Rara left, Bang Utoh right); noon lighting fixed; zero microphones or laptops.
NEGATIVE: morphing, sliding feet after f270, camera drift after f246, handheld float, rara holding microphone, rara hand blocking bangUtoh face, 180-degree axis flip
```

---

## `SH004` — Motion Prompt (`f330–f479`, `150f` = `5.00 s`)

```text
START STATE: SH004 key frame (f375 mid-orbit): Bang Utoh [1.55, 0, -1.05] stands front-left of camera (yawDeg = -45°) holding KardusMie3D; Mas Arya walks background Back/Left Corridor [-0.20, 0, -1.95].
SUBJECT ACTION:
  - f330–f331 (0.00–0.07 s, 2f reaction lead): Bang Utoh pops into proud idea/smug expression on U3 onset (f330–f479).
  - f330–f409 (0.00–2.67 s): Bang Utoh stands planted (stance: 'stand', zero XZ drift) at [1.55, 0, -1.05] executing a smooth continuous volumetric 360°-rig turnaround across yawDeg ∈ [-45°, +55°] (rig360.ts cylindrical torso scroll, depth-sorted backpack, computeEyeGeom360 spherical face parallax, uReliefMap rim wrap, 0% pop) while cradling KardusMie3D under his left hand (rawZ) and patting the top flap twice with his right hand (f368, f382; handY >= 1.12 m). 4-frame blink at f362–f365; RMS lip-sync across U3 ("Santai aja, Ra! Gue umpetin di dalem kardus mie ini, dijamin Mas Arya ngira ini kotak kabel!", 17 spoken words, 4.76 s).
  - f410–f479 (2.67–5.00 s): Bang Utoh strides forward via computeWalkState() (gait: 'planted', 2-Bone Leg IK 60–70°, 4-pose foot roll, Math.cos(ph) minor shoulder/box sway) from [1.55, 0, -1.05] through [2.55, 0, -1.60] to the close-desk step-in mark [3.00, 0, -1.80] (0.40 m clear of KP2_LectDesk maxZ = -2.20); 4-frame blink at f422–f425. Mas Arya walks background [-0.20, 0, -1.95] -> [0.40, 0, -2.15].
CAMERA ACTION: Start (f330–f333) at pos [0.25, 1.38, 1.45], look [1.55, 1.22, -1.05], fov 50, roll 0 -> Travel (f334–f450) C²-smooth analytical orbitArc (CamPath: 'orbit') sweeping around Bang Utoh to pos [1.45, 1.38, 0.95], look [2.85, 1.20, -1.85], fov 50, roll 0 -> Land (f451) -> Hold (f452–f479) static lock as Bang Utoh finishes his step-in stride (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: moderate · DURATION: 5.00 s (150f, estimated)
END STATE: f479 MS framing Bang Utoh arriving at step-in [3.00, 0, -1.80] directly in front of KP2_LectDesk ready to set KardusMie3D onto [3.22, 0.760, -2.35].
CONTINUITY: Continuous yawDeg turnaround with zero 1-frame snap; noon key light stays fixed front-upper-right as Bang Utoh turns; KardusMie3D sealed.
NEGATIVE: morphing, 1-frame sprite pop or flip during orbit, detached floating backpack, sliding feet, camera drift after f451, handheld float, coffee cup visible outside box
```

---

## `SH005` — Motion Prompt (`f480–f569`, `90f` = `3.00 s`)

```text
START STATE: SH005 entry (f480; key frame f508 after step-back): KP2_LectDesk MWS 2-shot with Bang Utoh at step-in [3.00, 0, -1.80] setting KardusMie3D onto [3.22, 0.760, -2.35], Mas Arya walking along Back/Left Corridor [0.40, 0, -2.15], and Mpus Abu [2.36, 0.760, -2.65] waking on catDesk.
SUBJECT ACTION:
  - f480–f508 (0.00–0.97 s): KardusMie3D SET-DOWN (f480): From step-in [3.00, 0, -1.80] (0.592 m <= 0.60 m reach), Bang Utoh lowers KardusMie3D cleanly onto KP2_LectDesk [3.22, 0.760, -2.35] (minY = 0 flush on y = 0.76 m) at f480–f486, then steps back via computeWalkState() (gait: 'planted') to hold mark [2.55, 0, -1.60] (f487–f508) keeping his hands raised above the desk lip (armPose: 'hold' -> 'raise', handY >= 0.88 m, ZERO 'rest').
  - f480–f481 (0.00–0.07 s, 2f reaction lead): Mas Arya narrows his brow into skeptical suspicion on A1 onset (f480–f569); Mpus Abu lifts head with an ear twitch at f482 (sleep -> tired) reacting to the cardboard thud.
  - f480–f520 (0.00–1.37 s): Mas Arya walks smoothly via computeWalkState() (gait: 'planted', 4-pose foot roll) from [0.40, 0, -2.15] to [0.95, 0, -2.35], then plants cleanly (stance: 'stand', f521–f569).
  - f480–f569 (0.00–3.00 s): Mas Arya delivers A1 ("Toh, kardus gede apaan tuh lo taruh di meja dosen?", 10 spoken words, 2.80 s) with calm RMS lip-sync and 4-frame blink at f524–f527; Bang Utoh blinks nervously 4f at f502–f505 and f552–f555.
CAMERA ACTION: Start (f480–f483) at pos [-0.95, 1.54, 2.20], look [1.56, 1.18, -2.05], fov 66, roll 0 -> Travel (f484–f507) measured 24f symmetric moveSettle (CamPath: 'linear') to pos [-0.25, 1.54, 2.15], look [1.85, 1.18, -2.05], fov 58, roll 0 -> Land (f508) -> Hold (f509–f569) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: subtle-to-moderate · DURATION: 3.00 s (90f, estimated)
END STATE: f569 MWS 2-shot with KardusMie3D resting at [3.22, 0.760, -2.35], Mas Arya anchored at [0.95, 0, -2.35], Bang Utoh holding [2.55, 0, -1.60] ready to step in at f570.
CONTINUITY: Noon light fixed; Bang Utoh & Mas Arya >= 1.645 m apart; zero armPose: 'rest' behind desk; DrinkCup3D still concealed inside KardusMie3D.
NEGATIVE: morphing, sliding feet after f520, camera drift after f508, handheld float, arms dropping behind desk edge, cup visible outside box, arya holding book
```

---

## `SH006` — Motion Prompt (`f570–f749`, `180f` = `6.00 s`)

```text
START STATE: SH006 entry (f570; key frame f690 covert sip): MS 2-shot favoring screen-right with Mas Arya [0.95, 0, -2.35] turned left inspecting KP2_Whiteboard and Bang Utoh stepping in from [2.55, 0, -1.60] to [3.00, 0, -1.80] beside KardusMie3D [3.22, 0.760, -2.35].
SUBJECT ACTION:
  - f570–f586 (0.00–0.57 s, prop pickup + step-back): DrinkCup3D PICKUP (f570): At step-in [3.00, 0, -1.80] (0.592 m reach to KardusMie3D), Bang Utoh flashes a bright fake-innocent smile, flips open KardusMie3D's top flap, lifts the amber iced-coffee cup + red straw into his right hand (armPose: 'hold', handY >= 0.95 m, actorHandWorldPos rawZ, f570–f749 window), and steps back via computeWalkState() (gait: 'planted') to hold mark [2.55, 0, -1.60].
  - f570–f718 (0.00–4.97 s): While Mas Arya stays turned left facing the whiteboard (f570–f719, 4f blink f645–f648), Bang Utoh delivers U4 ("Cuma kabel praktikum buat tugas nanti, Mas! Baru aja gue ambil dari gudang lab bawah, aman kok!", 17 spoken words, 4.76 s) fast and cheerfully with RMS lip-sync and 4-frame blink at f612–f615, hiding the amber cup slightly right of his torso.
  - f681–f715 (3.70–4.83 s): Bang Utoh lifts DrinkCup3D to his lips (handY ~ 1.38 m), switches to blissed-out eyes-half-closed sip (`o` mouth shape, 4f blink f680–f683), and takes a rapid straw slurp.
  - f718–f749 (4.93–6.00 s): Mas Arya turns right and walks via computeWalkState() (gait: 'planted') from [0.95, 0, -2.35] to final hold mark [1.45, 0, -2.35] (f720–f749). Reacting 2f early at f718 (4f blink f718–f721 -> nervous wide eyes), Bang Utoh steps in via computeWalkState() from [2.55, 0, -1.60] to [3.00, 0, -1.80] (f735–f749) lowering DrinkCup3D beside KardusMie3D toward the desk top.
CAMERA ACTION: Start (f570–f573) at pos [-0.25, 1.54, 2.15], look [1.95, 1.20, -2.05], fov 62, roll 0 -> Travel (f574–f660) smooth storyDolly (CamPath: 'dolly') favoring Bang Utoh right to pos [0.05, 1.54, 2.15], look [1.90, 1.20, -2.02], fov 61, roll 0 -> Land (f661) -> Hold (f662–f749) static camera lock carrying the sip and step-in drop (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: moderate · DURATION: 6.00 s (180f, estimated)
END STATE: f749 MS with Bang Utoh at step-in [3.00, 0, -1.80] lowering DrinkCup3D onto [2.80, 0.809, -2.32] beside KardusMie3D as Mas Arya arrives at [1.45, 0, -2.35].
CONTINUITY: Noon lighting fixed; 180° axis locked; Mas Arya finishes 0.60 m left of KP2_LectDesk (1.331 m from Bang Utoh hold, 0.958 m from Mpus Abu).
NEGATIVE: morphing, sliding feet on bangUtoh, arya turning toward bangUtoh before f720, camera drift after f661, handheld float, glossy cup, straw clipping glasses
```

---

## `SH007` — Motion Prompt (`f750–f929`, `180f` = `6.00 s`)

```text
START STATE: SH007 entry (f750; key frame f810 sign gesture): MWS 2-shot across KP2_LectDesk with Mas Arya [1.45, 0, -2.35] screen-left, Mpus Abu [2.36, 0.760, -2.65] center-left of desk, and Bang Utoh at step-in [3.00, 0, -1.80] setting DrinkCup3D onto [2.80, 0.809, -2.32].
SUBJECT ACTION:
  - f750–f775 (0.00–0.87 s, prop set-down + step-back + 2f lead): DrinkCup3D SET-DOWN (f750): From step-in [3.00, 0, -1.80] (0.557 m <= 0.60 m reach), Bang Utoh sets DrinkCup3D upright on KP2_LectDesk at [2.80, 0.809, -2.32] (rotZ = 0, unseen by Mas Arya because Mpus Abu's 0.56 m body at x = 2.36, z = -2.65 sits directly on the x = 1.45 -> 2.80 sightline while Mas Arya's upward eyeline y = 1.65 m locks onto Bang Utoh and BoxSign3D, framed from the right by KardusMie3D at x = 3.22) and steps back via computeWalkState() (gait: 'planted') to [2.55, 0, -1.60] keeping hands above desk lip (handY >= 0.90 m, ZERO 'rest'). Mas Arya shifts to focus on A2 onset (f750).
  - f750–f873 (0.00–4.13 s): Mas Arya delivers A2 ("Inget aturan lab, Toh. Bawa minuman ke meja, denda 250RB.", 14 expanded spoken words, 3.92 s) with calm RMS lip-sync, extending his right hand above the desk (armPose: 'point', handY >= 0.90 m) to gesture/tap toward BoxSign3D at f810; 4-frame blinks at f795–f798 and f868–f871. Bang Utoh blinks nervously 4f at f812–f815.
  - f872–f929 (4.07–6.00 s): Reacting 2f early at f872 (4f blink f870–f873), Bang Utoh snaps a stiff military temple salute (armPose: 'raise', handY >= 1.15 m, left hand >= 0.88 m) delivering U5 ("Siap, Mas! Meja lab aman bersih!", f874–f929, 6 spoken words, 1.68 s). At f890–f929, Mpus Abu blinks 4f (f890–f893) and turns his head toward +X/+Z locking onto the red straw.
CAMERA ACTION: Start (f750–f753) at pos [0.20, 1.56, 2.20], look [2.25, 1.18, -2.12], fov 58, roll 0 -> Travel (f754–f779) measured 26f symmetric moveSettle (CamPath: 'linear') to pos [0.15, 1.56, 2.15], look [2.20, 1.18, -2.10], fov 58, roll 0 -> Land (f780) -> Hold (f781–f929) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: subtle-to-moderate · DURATION: 6.00 s (180f, estimated)
END STATE: f929 MWS with Bang Utoh holding his stiff salute at [2.55, 0, -1.60], Mas Arya stern left at [1.45, 0, -2.35], upright DrinkCup3D [2.80, 0.809, -2.32] framed right by KardusMie3D and unseen past Mpus Abu, and Mpus Abu staring straight at the red straw.
CONTINUITY: Noon light fixed; zero armPose: 'rest' behind desk; upright DrinkCup3D at [2.80, 0.809, -2.32] with 0.202 m clearance to KardusMie3D.
NEGATIVE: morphing, sliding feet, camera drift after f780, handheld float, cup floating above desk, cup already tipped, bangUtoh hands hidden behind desk
```

---

## `SH008` — Motion Prompt (`f930–f1079`, `150f` = `5.00 s`)

```text
START STATE: SH008 key frame (f990): Desk-level sightline reveal showing 2D Mpus Abu [2.36, 0.760, -2.65] on left half of KP2_LectDesk locked visually onto upright DrinkCup3D [2.80, 0.809, -2.32] and its red straw in front of BoxSign3D [3.15, 0.870, -2.82] and framed right by KardusMie3D [3.22, 0.760, -2.35].
SUBJECT ACTION:
  - f930–f931 (0.00–0.07 s, 2f reaction lead): Mpus Abu's ears perk forward sharply (+X/+Z) and lime-gold pupils widen on Mbak Rara's off-screen R2 onset (f930–f1079).
  - f930–f1079 (0.00–5.00 s): While Mbak Rara delivers R2 ("Mas Arya sih emang nggak liat, tapi Mpus Abu udah ngincer sedotan merahnya dari atas meja lab!", 17 spoken words, 4.76 s) off-camera from Left-Aisle, Mpus Abu shifts weight forward slightly onto his front paws (stance: 'sit' -> alert crouch, strictly at y = 0.760 m with 0.550 m center distance to cup), opens `:3 -> meow` mouth cleanly for SFX-ABU-2 trill (f960–f990), executes one slow predator 4-frame blink (half/shut/shut/half) at f1024–f1027, and begins a slow rhythmic S-curve tail swish (tailPhase). DrinkCup3D remains completely untouched and upright.
CAMERA ACTION: Start (f930–f933) at pos [1.05, 1.34, 0.25], look [2.72, 0.90, -2.42], fov 48, roll 0 -> Travel (f934–f978) slow 45f symmetric moveSettle (CamPath: 'linear') to pos [1.35, 1.26, -0.15], look [2.56, 0.88, -2.45], fov 50, roll 0 -> Land (f979) -> Hold (f980–f1079) dead-steady static tabletop lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: subtle · DURATION: 5.00 s (150f, estimated)
END STATE: f1079 tight tabletop CU with Mpus Abu crouched in predator lock on the untouched red straw.
CONTINUITY: Noon light fixed; strictly 2D CatBillboard (no 3D cat mesh); zero cup movement yet; camera clear of Bang Utoh (>= 1.88 m) and Mas Arya (>= 2.20 m).
NEGATIVE: morphing, 3D cat mesh, cat touching or tipping cup before SH011, camera drift after f979, handheld float, collar on cat, human faces blocking desk
```

---

## `SH009` — Motion Prompt (`f1080–f1259`, `180f` = `6.00 s`)

```text
START STATE: SH009 key frame (f1135): MS 2-shot across KP2_LectDesk with Mas Arya [1.45, 0, -2.35] left, crouched Mpus Abu [2.36, 0.760, -2.65] + upright DrinkCup3D [2.80, 0.809, -2.32] center, and Bang Utoh [2.55, 0, -1.60] right.
SUBJECT ACTION:
  - f1078–f1080 (2f reaction lead): Bang Utoh snaps into a tight clenched-teeth nervous grin before U6 onset (f1080–f1197).
  - f1080–f1197 (0.00–3.93 s): Bang Utoh (stance: 'stand', zero XZ drift) whispers U6 through clenched teeth ("Heh Mpus, awas ya! Itu bukan mainan buat lo, jangan deket-deket ke situ!", 13 spoken words, 3.64 s) while sneaking rapid, tight left-hand shooing waves cleanly above the desk lip (armPose: 'raise', handY >= 0.88 m, ZERO 'rest'), darting eyes between Mpus Abu and Mas Arya; 4-frame nervous blinks at f1130–f1133 and f1194–f1197. Mpus Abu crouches lower on catDesk swishing his tail steadily.
  - f1196–f1259 (3.87–6.00 s): Reacting 2f early at f1196, Mas Arya narrows his eyes into a razor-sharp skeptical squint and delivers A3 ("Lo bisik-bisik sama siapa barusan, Toh?", f1198–f1259, 6 spoken words, 1.68 s) unblinkingly (4f blink after line at f1244–f1247), while Bang Utoh freezes dead still in mid-wave panic.
CAMERA ACTION: Start (f1080–f1083) at pos [0.15, 1.54, 2.15], look [2.05, 1.24, -1.95], fov 56, roll 0 -> Travel (f1084–f1111) measured 28f symmetric moveSettle (CamPath: 'linear') to pos [0.25, 1.52, 1.95], look [2.05, 1.24, -1.95], fov 56, roll 0 -> Land (f1112) -> Hold (f1113–f1259) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: moderate · DURATION: 6.00 s (180f, estimated)
END STATE: f1259 MS 2-shot with Mas Arya glaring suspiciously and Bang Utoh frozen in panicked sweat.
CONTINUITY: Noon light fixed; 180° axis locked; zero armPose: 'rest' behind desk; DrinkCup3D untouched upright at [2.80, 0.809, -2.32].
NEGATIVE: morphing, sliding feet, camera drift after f1112, handheld float, slow creep zoom on dialogue hold, hands hidden behind desk lip, cup tipped early
```

---

## `SH010` — Motion Prompt (`f1260–f1439`, `180f` = `6.00 s`)

```text
START STATE: SH010 key frame (f1436 wind-up peak; f1260 enters level): Mpus Abu crouched foreground-left on catDesk [2.36, 0.760, -2.65] beside upright DrinkCup3D [2.80, 0.809, -2.32], with Bang Utoh [2.55, 0, -1.60] on background-right.
SUBJECT ACTION:
  - f1260–f1377 (0.00–3.93 s): Bang Utoh (stance: 'stand', zero XZ drift) forces a high-pitched strained smile and raises a stiff right-hand thumbs-up (armPose: 'raise', handY >= 0.92 m) delivering U7 ("Eh nggak, Mas! Cuma nyemangatin si kucing biar nggak tidur terus di meja!", 13 spoken words, 3.64 s) with nervous 4-frame blinks at f1310–f1313 and f1376–f1379.
  - f1302–f1435 (1.40–5.83 s): Mpus Abu blinks once 4f at f1302–f1305, then locks an unblinking predator stare onto the red straw as tail swishes sharpen and Mbak Rara delivers R3 off-camera ("Tuh, kakinya udah siap... tiga, dua...", f1378–f1439, 6 spoken words, 1.68 s). Bang Utoh freezes horrified at f1376 (2f before R3).
  - f1436–f1439 (5.87–6.00 s): Mpus Abu executes strikeEnvelope Phase 1 (4-frame wind-up raise): right paw lifts smoothly upward and back (pawRaise: 'right'), poised right above the red straw at f1439.
CAMERA ACTION: Start (f1260) at pos [0.95, 1.42, 0.95], look [2.52, 1.12, -2.25], fov 54, roll 0 -> Travel (f1260–f1279 rollPush) tilts smoothly 0° -> +4.5° clockwise over 20f while continuous REF_PUSH_CREEP (settleCreep: 0.0014, 0.14%/frame toward look) creeps steadily across the full 180f shot -> Land/Stop (f1439) at pos [1.05, 1.38, 0.65], look [2.48, 1.12, -2.25], fov 54, roll 4.5 (push stops cleanly right before impact cut; handheld: 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: subtle-accelerating-tension · DURATION: 6.00 s (180f, estimated)
END STATE: f1439 tilted CU with Mpus Abu's right paw cocked at peak wind-up over the untouched red straw, cutting directly into SH011.
CONTINUITY: Noon light fixed; only shot in episode using REF_PUSH_CREEP = 0.0014 and 4.5° Dutch roll; hard cut at f1440 resets roll to 0°.
NEGATIVE: morphing, handheld float, Dutch roll exceeding 8 degrees, cup already spilled, cat paw resting down at f1439, sliding feet
```

---

## `SH011` — Motion Prompt (`f1440–f1559`, `120f` = `4.00 s`)

```text
START STATE: SH011 entry (f1440, level 0° horizon reset on cut): MS 3/4 view across KP2_LectDesk with Mpus Abu's [2.36, 0.760, -2.65] right paw cocked high at peak wind-up above upright DrinkCup3D [2.80, 0.809, -2.32], Mas Arya [1.45, 0, -2.35] left, Bang Utoh [2.55, 0, -1.60] right.
SUBJECT ACTION:
  - f1440–f1445 (0.00–0.20 s): strikeEnvelope Phase 2 (6-frame tense hold): Mpus Abu holds paw poised cleanly in mid-air; Bang Utoh holds breath in wide-eyed dread.
  - f1446 (0.20 s, 1-frame impact): strikeEnvelope Phase 3 (1f strike): Mpus Abu whips right paw down cleanly into DrinkCup3D's red straw/rim, tipping DrinkCup3D onto its side at [2.80, 0.809, -2.32] (rotZ = +1.45 rad, exact AABB x ∈ [2.6865, 2.8539], y ∈ [0.760, 0.8628], z ∈ [-2.3673, -2.2727], minimal rim-edge spill); Bang Utoh snaps immediately into frozen shock (hatPop: 1, hands raised >= 0.96 m).
  - f1447–f1464 (0.23–0.83 s): strikeEnvelope Phase 4 (8f damped follow-through f1447–f1454) settles Mpus Abu back into an innocent upright sit (expr: 'smug') as he lets out an innocent meow (`:3 -> meow`, SFX-ABU-3, f1446–f1464). At f1463 (2f reaction lead before A4), Mas Arya drops into icy deadpan stare.
  - f1465–f1559 (0.83–4.00 s): Mas Arya delivers A4 ("Wah. Kabel praktikum lo sekarang rasa es kopi susu ya?", 10 spoken words, 2.80 s) unblinkingly with calm RMS lip-sync (4f blink at f1554–f1557). Mpus Abu blinks innocently 4f at f1482–f1485; Bang Utoh stays frozen in shock (4f blink f1512–f1515, zero XZ drift).
CAMERA ACTION: Start (f1440) at pos [0.15, 1.54, 2.15], look [2.15, 1.18, -2.10], fov 56, roll 0 -> Travel (f1440–f1446) brisk punchIn (CamPath: 'punch') stopping sharply on f1446 hit -> KICK (f1446–f1452) camera-local snap15hz (7f frame-alternating sign flip d % 2 ? -1 : 1 + subtle fovPunch) -> Land (f1453) at pos [0.35, 1.50, 1.75], look [2.15, 1.18, -2.10], fov 56, roll 0 -> Hold (f1454–f1559) dead-steady static lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: Minimal rim-edge coffee spill settling cleanly on desk oak at f1446–f1452; zero floor flood.
MOTION INTENSITY: strong-impact -> static-comedy-hold · DURATION: 4.00 s (120f, estimated)
END STATE: f1559 MS with DrinkCup3D tipped on its side, Mpus Abu sitting innocently, Bang Utoh shell-shocked, and Mas Arya staring coldly.
CONTINUITY: Noon light fixed; 0° level horizon restored on cut; DrinkCup3D remains tipped rotZ=+1.45 rad from f1446 onward through f2069.
NEGATIVE: morphing, Dutch roll still tilted, slow 15-frame sine wobble instead of crisp 7f snap15hz, camera drift after f1453, handheld float, cup remaining upright, massive liquid flood
```

---

## `SH012` — Motion Prompt (`f1560–f1739`, `180f` = `6.00 s`)

```text
START STATE: SH012 key frame (f1620): MWS/MS 2-shot with Mas Arya [1.45, 0, -2.35] screen-left, Mpus Abu + tipped DrinkCup3D [2.80, 0.809, -2.32] + KardusMie3D [3.22, 0.760, -2.35] + BoxSign3D [3.15, 0.870, -2.82] center-desk, and Bang Utoh [2.55, 0, -1.60] screen-right.
SUBJECT ACTION:
  - f1560–f1561 (0.00–0.07 s, prop pickup + 2f lead): DiegeticNote3D PICKUP (f1560): Mas Arya draws white crimson-bordered DiegeticNote3D ("DENDA LAB / Rp250.000") cleanly into his right hand at chest height (armPose: 'hold', handY >= 1.15 m, actorHandWorldPos rawZ, f1560–f1739). Bang Utoh throws empty hands up (armPose: 'raise', handY >= 1.00 m, ZERO 'rest') on U8 onset (f1560).
  - f1560–f1674 (0.00–3.83 s): Bang Utoh (stance: 'stand', zero XZ drift) pleads frantically pointing left toward Mpus Abu during U8 ("Bentar Mas, yang nyenggol kan Mpus Abu! Masa gue juga yang bayar dendanya?!", 13 spoken words, 3.64 s) with animated RMS lip-sync and 4-frame blinks at f1608–f1611 and f1666–f1669. Mpus Abu blinks serenely with happy curved eyes (^ ^) at f1645–f1648.
  - f1673–f1739 (3.77–6.00 s): Reacting 2f early at f1673 (4f blink f1620–f1623 earlier), Mas Arya hardens his brow into strict authority and delivers A5 ("Yang nyelundupin ke meja lab emang siapa?", f1675–f1739, 7 spoken words, 1.96 s) cleanly while Bang Utoh deflates. At f1722–f1739, Mas Arya walks via computeWalkState() (gait: 'planted') from [1.45, 0, -2.35] to step-in [1.72, 0, -2.15] while raising DiegeticNote3D smoothly (f1730–f1739, strikeEnvelope wind-up/hold) priming the f1740 desk slap.
CAMERA ACTION: Start (f1560–f1563) at pos [0.10, 1.54, 2.20], look [2.05, 1.25, -1.98], fov 56, roll 0 -> Travel (f1564–f1591) measured 28f symmetric moveSettle (CamPath: 'linear') to pos [0.35, 1.52, 1.85], look [2.15, 1.25, -1.90], fov 54, roll 0 -> Land (f1592) -> Hold (f1593–f1739) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: moderate · DURATION: 6.00 s (180f, estimated)
END STATE: f1739 MS with Mas Arya at step-in [1.72, 0, -2.15] poised to slap DiegeticNote3D down onto [2.26, 0.764, -2.33] and Bang Utoh deflated.
CONTINUITY: Noon light fixed; 180° axis locked; DiegeticNote3D clearly legible throughout.
NEGATIVE: morphing, sliding feet during hold, camera drift after f1592, handheld float, garbled fine slip text, multiple slips, bangUtoh holding cardboard box yet
```

---

## `SH013` — Motion Prompt (`f1740–f1799`, `60f` = `2.00 s`)

```text
START STATE: SH013 key frame (f1760): Pure 3D-prop high-angle top-down insert (pitch ~89°, tiltComp: true) framed strictly over the 4 pure 3D props on KP2_LectDesk (x ∈ [2.09, 3.39], z ∈ [-2.84, -2.225]): BoxSign3D [3.15, 0.870, -2.82], tipped DrinkCup3D [2.80, 0.809, -2.32], and KardusMie3D [3.22, 0.760, -2.35]. ZERO 2D character billboards anywhere inside the overhead view.
SUBJECT ACTION:
  - f1740 (0.00 s, 1-frame impact + prop set-down): Completing strikeEnvelope (4-6-1-8) from Mas Arya's step-in [1.72, 0, -2.15] (0.569 m <= 0.60 m reach), DiegeticNote3D ("DENDA LAB / Rp250.000") slaps flat and crisp onto the oak desk at [2.26, 0.764, -2.33] (0.76 + 0.004 m, f1740–f1919 resting window) without any 2D human or cat billboard entering the overhead camera cone.
  - f1741–f1799 (0.03–2.00 s): All 4 pure 3D props rest motionless and grounded on the oak desk top (zero overlap, >= 0.196 m gaps) while Mas Arya's final A6 punchline ("Denda 250RB!", f1740–f1799, 6 expanded spoken words, 1.68 s) lands over the graphic tableau. Off-camera, Mas Arya steps back to [1.45, 0, -2.35], and at f1770 Mbak Rara lifts Phone3D into her right hand ready for SH014.
CAMERA ACTION: Start (f1740) at pos [2.75, 2.65, -2.348], look [2.75, 0.78, -2.35], fov 74, roll 0 (+0.002 m Z gimbal-safe offset) -> KICK (f1740–f1746) camera-local snap15hz (7f alternating-sign frame kick on the oak slap) + Travel (f1740–f1754) crisp topDownInsert (CamPath: 'punch', tiltComp: true) descending 0.10 m to pos [2.75, 2.55, -2.348], look [2.75, 0.78, -2.35], fov 76, roll 0 -> Land (f1755) -> Hold (f1756–f1799) razor-sharp static overhead lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: strong-impact -> crisp-graphic-hold · DURATION: 2.00 s (60f, estimated)
END STATE: f1799 razor-sharp 3D-props-only overhead still life of BoxSign3D, tipped DrinkCup3D, KardusMie3D, and flat DiegeticNote3D.
CONTINUITY: Noon light fixed; strictly 3D props in frame; DiegeticNote3D remains flat at [2.26, 0.764, -2.33] through SH014.
NEGATIVE: morphing, any 2D character billboard or cat card in overhead view, human hands or body inside top-down frame, floating fine slip, camera drift after f1755, handheld float, slow wobble instead of 7f snap15hz, overlapping props
```

---

## `SH014` — Motion Prompt (`f1800–f1919`, `120f` = `4.00 s`)

```text
START STATE: SH014 entry (f1800; key frame f1860): Center-aisle OTS with Mbak Rara [-0.70, 0, -0.25] screen-left holding Phone3D ("12RB + 250RB = 262RB" prompt-level detail, handY >= 1.18 m, rawZ), Mas Arya [1.45, 0, -2.35] center-left background, Mpus Abu [2.36, 0.760, -2.65] + tipped cup + flat fine slip on desk, and Bang Utoh at step-in [3.00, 0, -1.80] right.
SUBJECT ACTION:
  - f1800–f1829 (0.00–0.97 s, prop pickup + step-back + 2f lead): KardusMie3D PICKUP (f1800): From step-in [3.00, 0, -1.80] (0.592 m <= 0.60 m reach), Bang Utoh snatches empty KardusMie3D off [3.22, 0.760, -2.35] into both hands (armPose: 'hold', handY >= 0.95 m, rawZ, f1800–f2069) and steps back via computeWalkState() (gait: 'planted') to hold mark [2.55, 0, -1.60]. Simultaneously at f1800 (2f before R4), Mbak Rara lifts her deadpan smug brow.
  - f1802–f1918 (0.07–3.97 s): Mbak Rara (stance: 'stand', zero XZ drift) delivers R4 ("Hemat 12RB, malah tekor 262RB. Jenius.", 13 expanded spoken words, 3.64 s) with crisp RMS lip-sync, subtly tilting Phone3D forward on the calculator ding (f1860) while keeping the screen clear of her glasses and Bang Utoh's face; 4-frame blinks at f1838–f1841 and f1892–f1895. In the background, Bang Utoh blinks in crushed shock at f1860–f1863 clutching the useless box; Mas Arya watches calmly then steps in via computeWalkState() from [1.45, 0, -2.35] to [1.72, 0, -2.15] at f1905–f1919 ready for f1920 pickup; Mpus Abu sits serenely on catDesk.
CAMERA ACTION: Start (f1800–f1803) at pos [-0.50, 1.54, 3.75], look [0.68, 1.22, -1.25], fov 78, roll 0 -> Travel (f1804–f1829) measured 26f symmetric moveSettle (CamPath: 'linear') to pos [-0.45, 1.54, 3.58], look [0.64, 1.22, -1.25], fov 76, roll 0 -> Land (f1830) -> Hold (f1831–f1919) static camera lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: Subtle non-blooming Phone3D screen glow (#7ec8e3, < 1.0 threshold).
MOTION INTENSITY: subtle-to-moderate · DURATION: 4.00 s (120f, estimated)
END STATE: f1919 OTS with Mbak Rara holding Phone3D smugly left, Mas Arya at step-in [1.72, 0, -2.15], and Bang Utoh clutching empty KardusMie3D at [2.55, 0, -1.60].
CONTINUITY: Noon light fixed; 180° screen order preserved (Rara left, Arya center-left, Bang Utoh right); zero microphones or books.
NEGATIVE: morphing, sliding feet during holds, camera drift after f1830, handheld float, Phone3D blooming over threshold, Phone3D covering faces, rara holding microphone, 180-degree side swap
```

---

## `SH015` — Motion Prompt (`f1920–f2069`, `150f` = `5.00 s` → Seamless Loop to `SH001` `f0`)

```text
START STATE: SH015 entry (f1920): MWS from pos [0.25, 1.54, 1.85], look [2.15, 1.18, -2.05], fov 56, roll 0 framing the desk corner as Bang Utoh [2.55, 0, -1.60] holds empty KardusMie3D, Mas Arya at step-in [1.72, 0, -2.15] reaches for flat DiegeticNote3D [2.26, 0.764, -2.33], and Mbak Rara [-0.70, 0, -0.25] prepares to pocket Phone3D.
SUBJECT ACTION:
  - f1920–f1950 (0.00–1.03 s, prop pickup + step-back + Phone3D lowered): DiegeticNote3D PICKUP (f1920): From step-in [1.72, 0, -2.15] (0.569 m <= 0.60 m reach), Mas Arya lifts DiegeticNote3D ("DENDA LAB / Rp250.000") off the desk [2.26, 0.764, -2.33] straight back into his right upright display pose (armPose: 'hold', handY >= 1.15 m, rawZ, f1920–f2069 -> loops to f0) and steps back via computeWalkState() (gait: 'planted') to hold [1.45, 0, -2.35]; 4-frame blink at f1985–f1988. Simultaneously at f1920, Bang Utoh slumps into sad disbelief. At f1950, Mbak Rara lowers and pockets Phone3D ('none', f1950–f2069 -> loops to f0).
  - f1920–f2068 (0.00–4.93 s): Bang Utoh delivers U9 ("Jatah uang makan seminggu anak kos langsung ludes tak bersisa di atas meja lab ini cuma gara-gara...", 17 spoken words, 4.76 s) with RMS lip-sync and 4-frame blinks at f1962–f1965 and f2018–f2021. At f1990–f2025, Mpus Abu [2.36, 0.760, -2.65] licks his right paw calmly (SFX-ABU-4, 4f blink f2028–f2031), then places the paw cleanly back onto catDesk beside tipped DrinkCup3D (f2050–f2069).
  - f2065–f2069 (4.87–5.00 s): Bang Utoh's eyes snap wide open into exact SH001 f0 shock pose (hatPop: 1, eyes open, zero blink on f2065–f2069) as U9 trails cleanly into the f2069 -> f0 loop cut.
CAMERA ACTION: Start (f1920–f1923) at pos [0.25, 1.54, 1.85], look [2.15, 1.18, -2.05], fov 56, roll 0 -> Travel (f1924–f1965) measured 42f symmetric moveSettle (CamPath: 'linear') landing at exact SH001 f0 coordinates pos [-0.05, 1.56, 2.20], look [2.15, 1.18, -2.10], fov 56, roll 0 -> Land (f1966) -> Hold (f1967–f2069) dead-steady static lock (handheld: 0, DEFAULT_CREEP = 0).
ENVIRONMENTAL MOTION: None.
MOTION INTENSITY: moderate -> settled-loop-convergence · DURATION: 5.00 s (150f, estimated)
END STATE: f2069 exact 1:1 pixel, camera, lighting, cast-pose, and prop match to SH001 Start f0 (pos [-0.05, 1.56, 2.20], look [2.15, 1.18, -2.10], fov 56, roll 0; Bang Utoh [2.55, 0, -1.60] holding KardusMie3D in shock; Mas Arya [1.45, 0, -2.35] deadpan holding DiegeticNote3D; Mpus Abu [2.36, 0.760, -2.65] sitting beside tipped DrinkCup3D [2.80, 0.809, -2.32] & BoxSign3D [3.15, 0.870, -2.82]; Phone3D 'none').
CONTINUITY: Noon light fixed; 180° axis locked; seamless hard-cut loop from f2069 into f0 (TOTAL_FRAMES = 2070, 2070 % 90 === 0).
NEGATIVE: morphing, sliding feet, camera drift after f1966, handheld float, closed eyes at f2069 breaking f0 loop, Phone3D still visible at f2069, DiegeticNote3D still lying on desk at f2069, camera position mismatched from [-0.05, 1.56, 2.20]
```
