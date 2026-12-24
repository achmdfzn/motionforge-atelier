# 02 — Showrunner Treatment (`denda-kopi-lab-250rb`)

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Feeds:** `03-story-architecture.md`, `06-visual-style-bible.md`, `08–15`  

---

## 1. Layer A — Showrunner Master Prompt (Copy-Ready)

Per `prompts/SHOWRUNNER_MASTER_PROMPT.md` §1, copy this block verbatim as the creative lock for downstream prompt generation:

```text
ROLE
You are the Showrunner and Cinematography Director for an ORIGINAL animated Short 9:16
in the MotionForge Atelier universe (Bang Utoh · Kampung Rawa Sari RT 04).
Deliver production prompts only: no code, no render, no export.

FORMAT
1080×1920, 30 fps. Target 69.0 s (= 2070 frames, a multiple of 90 for a seamless loop).
Durations are estimated at ~3.58 words/s (studio band 3.5–3.8 words/s; 220 expanded spoken words across ~61.54 s active speech).

STORY
Working title: Kopi 12RB Bikin Rugi 250RB di Lab Kampus. Genre: Situational Campus Comedy.
Audience: Indonesian Shorts/Reels/TikTok/FB Reels viewers, students, anak kos, and cat lovers (cold traffic + returning fans).
Premise: Bang Utoh disguises a 12RB iced coffee inside a cardboard noodle box to sneak it into the no-drink computer lab, only for campus cat Mpus Abu to tip the hidden cup onto the assistant's desk and trigger a 250RB lab fine.
Central question: How does a 12RB iced coffee inside a cardboard box turn into a 250RB lab fine?
Takeaway: A shortcut built to dodge a simple rule backfires into a penalty twenty times bigger.
Conflict: Bang Utoh wants to drink his smuggled iced coffee during coding lab; Mas Arya's strict no-drink desk rule (250RB fine) and Mpus Abu's curious paw stand in the way.
Perspective: Ensemble observational framing anchored on Bang Utoh's rising panic, framed against Mas Arya's deadpan authority and Mpus Abu's unbothered curiosity.
Emotional journey: Mid-disaster shock (Hook) -> Sneaky confidence -> Nervous distraction -> 15 Hz catastrophe -> Deadpan fine & math roast -> Loop-back disbelief.
Ending intention: Seamless hard-cut loop from f2069 back to f0 (no spoken CTA, no episode numbers, no voting prompts).
Beats: Hook (f0–f89 tipped cup + 250RB slip + shocked box holder) -> Sneak-in & Promise (f90–f479) -> Setup / Box on Desk & Secret Sip (f480–f749) -> Escalation: Inspection & Cat Stalk (f750–f1439) -> Climax: 15 Hz Paw Strike (f1440–f1559) -> Payoff: Fine Drawn, Slapped & 262RB Math Roast (f1560–f1799) -> Loop Button (f1800–f2069 -> f0).

CHARACTERS (from 04-character-bible)
- CH-bangUtoh (Bolohoutoh, 1.96 m): whole 2.5D volumetric silhouette, navy tech hoodie (#24355c) + cyan #38bdf8, headphones, tech glasses, messy hair, backpack, white sneakers. Default 'laptop' suppressed (NO_DEFAULT_PROP). Holds KardusMie3D (f0–f479, f1800–f2069) and DrinkCup3D (f570–f749). Expression range: smug grin -> sweat-panic -> wide-eyed shock. Walks only via computeWalkState() inside Front Corridor z ∈ [-1.80, -0.35] (hold [2.55, 0, -1.60], step-in [3.00, 0, -1.80]).
- CH-arya (Mas Arya, 1.96 m): whole 2.5D volumetric silhouette, navy/gold batik (#293d6a / #ebb44c), bald + black/gold peci, brown loafers. Default 'book' suppressed (NO_DEFAULT_PROP). Holds DiegeticNote3D (f0–f89, f1560–f1739, f1920–f2069). Expression range: calm procedural -> narrowing suspicion -> razor-deadpan. Walks only via computeWalkState() inside Back/Left Corridor z ∈ [-2.55, -1.85]; stands left of KP2_LectDesk [1.45, 0, -2.35] (step-in [1.72, 0, -2.15]).
- CH-rara (Mbak Rara, 1.90 m): whole 2.5D volumetric silhouette, denim jacket (#4a77cb) + #f2c144 accent, teal hijab (#3b9f94), glasses, lash eyes, sneakers. Default 'mic' suppressed (NO_DEFAULT_PROP). Holds Phone3D (f1770–f1949). Expression range: skeptical side-eye -> amused countdown -> deadpan roast. Anchored in Left-Aisle Observer Zone [-0.70, 0, -0.25].
- CH-abu (Mpus Abu, 0.56 m): ALWAYS 2D cat silhouette (never 3D), silver-grey tabby (#9399a6) + charcoal stripes (#525766), off-white cream muzzle/paws (#eff1f6), lime-gold eyes (#b8d455), no collar. Grounded on catDesk [2.36, 0.760, -2.65] on KP2_LectDesk. Non-verbal SFX only (zero spoken words).
All humans move across y = 0.000 m solely by walking (planted gait, zero sliding feet), keep pairwise distance >= 0.60 m, and use armPose 'hold' | 'point' | 'raise' (handY >= 0.88 m) around KP2_LectDesk.

WORLD (from 05-environment-bible)
Location LOC-kampus-lab (KampusSet: Lab Komputer FIK 2.1): Front Corridor entrance from aisle [0.10, 0, -0.35] to KP2_LectDesk front [2.55, 0, -1.60] (step-in [3.00, 0, -1.80]); Back/Left Corridor [-0.82, 0, -1.85] to desk left [1.45, 0, -2.35] (step-in [1.72, 0, -2.15]); Left-Aisle Observer [-0.70, 0, -0.25]. Landmarks visible across angles: wide KP2_Whiteboard [-1.9..1.9, z=-3.6], oak KP2_LectDesk [2.05..3.45, y=0.76, z=-2.9..-2.2], front lab workstations KP2_Lab_PC_1 & KP2_Lab_PC_3 [z=0.68..1.32], wall clock KP2_Clock.
Foreground: workstation monitor edges or desk front lip (never occluding faces or props). Midground action plane: KP2_LectDesk + Front/Back walk corridors. Background: whiteboard, shelf, wall clock, corridor windows. Time of day: Noon indoor classroom.

LOOK (from 06-visual-style-bible)
Soft-lit matte 3D world (Roughness >= 0.82, zero plastic sheen), thin world ink, bold asymmetric 2.5D character ink, uReliefMap normal/AO/Fresnel shading on characters.
Story colour: Vivid Iced-Coffee Amber-Orange (#E68A2E) + Penalty Crimson (#D9383A) isolated strictly on DrinkCup3D, BoxSign3D, and DiegeticNote3D. Neutral base: matte warm ivory walls, cool slate monitors, soft oak desk.
Key light: indoorLight(LIGHTS.noon) — soft directional daylight from left corridor windows + overhead diffuse ceiling bounce; shadows fall softly screen-right/down (shadow.radius = 3.0). Light changes only on hard cuts (none needed within single noon scene).
No 2D HUD. All numbers appear on diegetic 3D props (BoxSign3D, DiegeticNote3D, Phone3D prompt-level detail). Subtitles only in SUB_STACK = 'label-above' (1485–1690 px).

CAMERA (from 07-camera-bible)
Every shot is Start -> Travel -> Land -> Hold with one primary move and a stated story reason.
handheld: 0 on all shots. DEFAULT_CREEP = 0 on settled dialogue holds; REF_PUSH_CREEP = 0.0014 only on tension push SH010.
Dialogue keeps the 180° axis (arya screen-left/desk-left, bangUtoh screen-right/desk-front, rara left-aisle). Any turnaround uses declared continuous yawDeg. Overhead/high-angle desk inserts target ONLY 3D props on KP2_LectDesk (never 2D character cards) with tiltComp: true.
Holds stay alive through acting, prop motion, blinks, and eye darts. Transitions: hard cuts on rhythmic dialogue/flashback boundaries, with snap15hz impact kicks on f1446 (paw strike) and f1740 (fine slap).

MOTION
One readable pose per beat. 4-frame blinks every 0.5–2.3 s covering expression swaps. Reactions land 2 frames (0–3f) before trigger words. Impacts follow strikeEnvelope (4f wind-up -> 6f hold -> 1f strike -> 8f follow). No sliding feet, no morphing, no flicker, no teleporting props.

SOUND
Every cue is tied to a visible action: muffled sneaker tiptoe, cardboard flap creak, plastic cup clink, rapid straw slurp, Mpus Abu curious trill/meow, 15 Hz paw-slap + cup clatter/coffee splash, crisp paper slap on oak desk, phone notification/calculator chime.

CONTINUITY
Follow 14-continuity-ledger strictly. Zero prop overlap (checkPropOverlap >= 0.03 m on KP2_LectDesk), zero billboard sweep collision, exact pickup/in-hand/set-down frames via actorHandWorldPos rawZ, and exact f2069 -> f0 frame-state loop match.

DELIVER
Sequence -> scene -> shot prompts (20-point camera bible §10 template), image prompts (Layer E), I2V prompts (Layer F), continuity ledger (Layer G), shot-specific negatives, thumbnail & 4-platform packaging, and Redshift prompt quality report. Mark every assumption clearly.
```

---

## 2. Logline & Creative Identity

- **Logline:** When tech-student Bang Utoh hides a 12RB iced coffee inside an empty noodle box to beat the computer lab's 250RB no-drink fine, his smug bluff survives the lab assistant's inspection—only for campus cat Mpus Abu to smack the concealed cup onto the desk.
- **Story Identity:** A tightly wound single-room *heist-gone-wrong* comedy built around dramatic irony: the audience sees `DrinkCup3D` go behind `KardusMie3D`, sees `arya` stand on the wrong side of the box to notice it, and watches `abu` slowly line up the fatal paw strike from the opposite end of the desk.
- **Visual Identity:** High-clarity institutional lab neutral (`KampusSet` ivory/slate/oak) punctured by just two vivid story hues—the tempting `#E68A2E` amber iced coffee + red straw (`DrinkCup3D`) and `#D9383A` warning crimson (`BoxSign3D`, `DiegeticNote3D`). The viewer's eye always knows where the danger is, even in wide shots or muted autoplay.
- **Cinematic Identity:** Restrained, purposeful camera grammar derived from `references/reports/motion.md`: zero float (`handheld: 0`), symmetric ease-in-out glides into readable landings, strict 180° screen geography across `KP2_LectDesk`, one motivated tension push (`0.14%/f`) before the cat strike, and two crisp `15 Hz` impact kicks (`f1446` paw slap, `f1740` fine slap).

---

## 3. Emotional Arc & Pacing Curve

| Phase | Frames | Emotional State (Viewer & Cast) | Pacing Character |
|---|---|---|---|
| **1. Hook (Mid-Disaster)** | `f0–f89` (3.0 s) | **Shock & Curiosity Gap:** Bang Utoh panics over a `12RB -> 250RB` math jump while `abu` sits smugly next to the spilled cup. | Instant clarity, crisp landing |
| **2. Sneak-In & Bluff** | `f90–f569` (16.0 s) | **Cocky Overconfidence:** Bang Utoh smuggles `KardusMie3D` past `rara`'s warning and parks it right under `arya`'s nose. | Brisk stealth walk -> abrupt stop |
| **3. Forbidden Sip** | `f570–f749` (6.0 s) | **Cheeky Relief:** With `arya` turned away, Bang Utoh sneaks a victorious sip and stashes the cup behind the box. | Quick covert action |
| **4. Inspection & Stalk** | `f750–f1439` (23.0 s) | **Tightening Dramatic Irony:** `arya` lectures about the `250RB` sign while `bangUtoh` sweats trying to shoo `abu` away from the red straw without tipping `arya` off. | Escalating back-and-forth -> `0.14%/f` slow tension push |
| **5. Cat Strike & Exposure** | `f1440–f1559` (4.0 s) | **Sudden Collapse:** `abu` bats the cup onto its side (`15 Hz` kick); `arya` drops into icy deadpan. | Snap impact + frozen beat |
| **6. Fine & Math Roast** | `f1560–f1799` (8.0 s) | **Bureaucratic Doom:** `arya` produces and slaps down `DiegeticNote3D` (`250RB`); `rara` displays the brutal `262RB` sum on `Phone3D`. | Sharp hard cuts + `15 Hz` slap |
| **7. Loop Closure** | `f1800–f2069` (9.0 s) | **Comedic Despair -> Replay Trigger:** `bangUtoh` snatches `KardusMie3D`, `arya` lifts `DiegeticNote3D`, and Bang Utoh's lament hard-cuts seamlessly back into `f0`. | Full-circle convergence |

---

## 4. Visual Causality Chain (Show-Before-Tell)

Every beat physically triggers the next—no disconnected talking heads:
1. **`KardusMie3D` enters in `bangUtoh`'s arms (`f90`)** -> justifies why `rara` warns him (`f210`) and why `arya` questions what's on the desk (`f480`).
2. **`bangUtoh` sets `KardusMie3D` on `KP2_LectDesk` (`f480`)** -> creates the physical visual shield behind which `bangUtoh` pulls/sips `DrinkCup3D` (`f570`) and hides it (`f750`).
3. **Setting `DrinkCup3D` at `[2.80, 0.809, -2.32]` (`f750`)** puts the bright red straw inside `abu`'s direct eyeline from `catDesk` (`[2.36, 0.760, -2.65]`), while `KardusMie3D` (`[3.22, 0.760, -2.35]`) shields it from `arya`'s angle (`[1.45, 0, -2.35]`).
4. **`abu`'s ear-twitch and crouch (`f930–f1439`)** triggers `bangUtoh`'s frantic hand signals (`f1080`), which arouses `arya`'s suspicion (`f1194`), trapping `bangUtoh` in a fake smile as the countdown finishes (`f1374`).
5. **`abu`'s `strikeEnvelope` paw swipe (4f wind-up `f1436–f1439` -> 6f hold `f1440–f1445` -> 1f strike `f1446` -> 8f follow `f1447–f1454`)** tips `DrinkCup3D` into `rotZ = 1.45 rad`, exposing the `#E68A2E` iced coffee right beside `BoxSign3D` (`DILARANG MINUM / DENDA 250RB`).
6. **Exposed cup -> `arya` draws (`f1560`) and slaps (`f1740`) `DiegeticNote3D` (`DENDA LAB: Rp250.000`) -> `rara` pulls `Phone3D` (`12RB+250RB = 262RB`, `f1770`) -> `bangUtoh` grabs `KardusMie3D` (`f1800`) and `arya` lifts `DiegeticNote3D` (`f1920`)**, locking the frame back into `f0`.

---

## 5. Sound-Motivated Beats (Zero Random Whooshes)

| Frame | Visible Trigger | Sound Cue (For `atelier-sound-lab`) |
|---|---|---|
| `f6` | `bangUtoh` shock gesture with `KardusMie3D` | Tight percussive comedy pizzicato stop as VO `U1` hits |
| `f90–f479` | `bangUtoh` sneaker steps in Front Corridor | Soft rhythmic sneaker squeak/tiptoe on matte lab tile, synced to `computeWalkState` footfalls |
| `f480` | `KardusMie3D` lands on `KP2_LectDesk` | Hollow cardboard thud on oak wood |
| `f570–f690` | Flap opens + `DrinkCup3D` lifted & sipped | Cardboard crease + plastic cup rattle + rapid straw slurp (`f680–f715`) |
| `f750` | `DrinkCup3D` placed on desk + `arya` taps `BoxSign3D` | Soft plastic base click (`f750`), crisp wood/acrylic double-tap (`f810`) |
| `f960` | `abu` perks ears & locks onto red straw | Soft feline curiosity trill (`[abu: curious trill]`) |
| `f1446` | `abu` paw strikes `DrinkCup3D` (`15 Hz` kick) | Crisp paw *thwack* + hollow plastic cup clatter + liquid spill splash (`f1446–f1462`) + innocent `[abu: short meow]` (`f1460`) |
| `f1560` | `arya` pulls out `DiegeticNote3D` | Crisp paper rustle |
| `f1740` | `arya` slaps `DiegeticNote3D` onto desk (`15 Hz` kick) | Sharp palm-on-paper *slap* against oak desk |
| `f1770` | `rara` raises `Phone3D` | Soft smartphone screen-wake chime + dry calculator *ding* (`f1860`) |
| `f1800 / f1920` | `bangUtoh` snatches box / `arya` lifts slip | Cardboard grab scrape (`f1800`) + paper lift snap (`f1920`) |
| `f2069 -> f0` | Hard cut loop transition | Clean frame-accurate audio tail ducking straight into `f0` ambience + `f4` `U1` attack (zero click) |

---

## 6. Seamless Loop Architecture (`f2069 -> f0`)

| Dimension | State at `f2069` | State at `f0` | Loop Continuity Check |
|---|---|---|---|
| **Camera** | Hero 3/4 wide-medium on `KP2_LectDesk` (`bangUtoh` front-right, `arya` left of desk, `abu` on `catDesk`) | Identical hero 3/4 wide-medium on `KP2_LectDesk` | **Exact visual match** |
| **`bangUtoh`** | `[2.55, 0, -1.60]`, `stance: 'stand'`, holding `KardusMie3D` with both hands, panicked shock | `[2.55, 0, -1.60]`, `stance: 'stand'`, holding `KardusMie3D`, panicked shock | **Exact pose & prop match** |
| **`arya`** | `[1.45, 0, -2.35]`, `stance: 'stand'`, right hand holding `DiegeticNote3D` (`DENDA LAB: Rp250.000`) | `[1.45, 0, -2.35]`, `stance: 'stand'`, right hand holding `DiegeticNote3D` | **Exact pose & prop match** |
| **`rara`** | `[-0.70, 0, -0.25]`, `Phone3D` pocketed (`none`, lowered at `f1950`), amused deadpan | `[-0.70, 0, -0.25]`, `Phone3D` pocketed (`none`) | **Exact pose & prop match** |
| **`abu` & Desk Props** | `abu` on `catDesk` `[2.36, 0.760, -2.65]`; `DrinkCup3D` tipped `[2.80, 0.809, -2.32]`, `rotZ=+1.45`; `BoxSign3D` static `[3.15, 0.870, -2.82]` | Identical desk positions and tipped `DrinkCup3D` (`rotZ=+1.45`) | **Exact desk match** |
| **Spoken Line Bridge** | `U9` trails off: `"...cuma gara-gara..."` (`f2068`) | `U1` answers at `f4`: `"Kopi 12RB, denda 250RB?!"` | **Verbal cause-to-hook closure** |

---

## 7. Originality Note (`docs/07-originality-policy.md`)

- **Principles Borrowed from Reference Studies (`R01 (1).mp4`, `R02 download.mp4`, `motion.md`):** Mid-consequence opening hook, clear silhouette-against-neutral-set contrast (one story color hue family vs matte neutral architecture), `handheld: 0` disciplined gliding camera (`~23f` median move), `0.14%/f` slow tension push, `15 Hz` impact kicks, and physical visual causality where props carry story math.
- **100% Original Elements Invented Here:** Complete Kampung Rawa Sari RT 04 campus lab storyline, original 4-character dynamic (`bangUtoh`, `arya`, `rara`, `abu`), Indonesian *anak kos* dialogue cadence, `KampusSet` spatial choreography, the cardboard-box decoy -> cat-straw sabotage mechanic, and 5-prop `NO_DEFAULT_PROP` diegetic staging.
