# 12. Image Generation Prompts (Layer E — Key Frames) — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** Layer E (`prompts/SHOWRUNNER_MASTER_PROMPT.md` §2.E) · **Format:** `9:16` vertical (`1080×1920`)  
> **Reads From:** `04-character-bible.md`, `05-environment-bible.md`, `06-visual-style-bible.md`, `10-shot-list.md`, `11-shot-prompts.md`  
> **Feeds:** `13-image-to-video-prompts.md` (Layer F)  
> **Prompt Hygiene Locks:** Zero vague quality-filler buzzwords or resolution/render-engine hype terms; explicit `SUB_STACK = 'label-above'` lower-band breathing room (`y = 1485–1690 px` clear; all key faces, hands, and hero props above `y = 1450 px`); `NO_DEFAULT_PROP` strictly enforced (`laptop`, `book`, `mic` absent); `0 / 30` verified `CamPose` alignment.

---

## `SH001` — Key Frame (`f0` / Loop Anchor, `MWS` Hero Tableau)

```text
[SUBJECT] Three-character comedic disaster tableau at the lecturer's desk inside a university computer lab: Bang Utoh [2.55, 0, -1.60] stands grounded on the floor screen-right in wide-eyed shock clutching an empty brown cardboard noodle box with both hands at chest height; Mas Arya [1.45, 0, -2.35] stands grounded on the floor left of the desk in calm deadpan holding a white crimson-bordered fine slip upright in his right hand; Mpus Abu [2.36, 0.760, -2.65], a strictly 2D silver-grey tabby cat, sits serenely on the left half of the desk top beside a tipped amber iced-coffee cup [2.80, 0.809, -2.32] with a red straw and a small upright warning sign [3.15, 0.870, -2.82] on the back-right.
[COMPOSITION] 9:16 vertical medium wide shot (MWS), three-quarter front-left eye-level angle (camera pos [-0.05, 1.56, 2.20] -> look [2.15, 1.18, -2.10], height 1.56 m, fov 56°, level horizon, zero tilt). Bang Utoh fills the right third, Mas Arya the left third, Mpus Abu and the desk props anchor center-midground. All faces, hands, the cat, and the spilled coffee cup stay strictly above y = 1450 px, leaving clean open floor in the lower y = 1485–1690 px SUB_STACK subtitle band.
[CHARACTER DESIGN] Single whole 2.5D volumetric vector silhouettes with crisp dark outlines (#1f192d / #26182b) and subtle 3D normal/AO rim shading: Bang Utoh (1.96 m) wears a navy tech hoodie (#24355c) with cyan trim (#38bdf8), cyan-accent headphones, tech glasses, messy dark hair with crown ahoge tuft, navy backpack, dark pants, and white sneakers; Mas Arya (1.96 m) wears a black peci with gold band (#ebb44c), navy-and-gold Batik Kawung shirt (#293d6a), taupe trousers, and brown loafers; Mpus Abu (0.56 m) is a flat 2D silver-grey tabby (#9399a6) with charcoal stripes, cream muzzle/paws, lime-gold eyes (#b8d455), and NO collar. No laptops, books, or microphones anywhere.
[ENVIRONMENT] LOC-kampus-lab-fik21 (KampusSet): warm ivory plaster walls, natural oak lecturer's desk (top y = 0.76 m), front whiteboard with neat algorithm flowchart headers and lab title sign behind them, Indonesian corner flag, wall AC unit, and lecturer's chair behind the desk.
[LIGHTING] Soft daytime indoor noon key light (LIGHTS.noon, azimuth 36°, elevation 46°) entering from front-upper-right, casting soft blue-violet diagonal contact shadows down-left onto the floor and whiteboard.
[MATERIALS] Completely matte 3D environment and props (oak desk, cardboard box, matte plastic cup, laminated warning sign, paper slip) with zero specular plastic sheen or glare; bold 2.5D character shading with soft contact AO.
[DEPTH] Clear three-plane depth: clean open center aisle between front workstations in foreground; Mas Arya, Mpus Abu, desk props, and Bang Utoh sharp in midground; softly separated whiteboard, flag, and AC in background under thin-lens depth of field.
[COLOR] Neutral cool navy, teal, and ivory classroom palette punctuated strictly by saturated iced-coffee amber-orange (#E68A2E) + red straw (#E5534B) on the tipped cup and penalty crimson (#D9383A) on the warning sign and fine slip border.
[STYLE CONSISTENCY] Whole 2.5D volumetric 360°-capable human silhouettes and a strictly 2D cat inside a soft-lit matte 3D world with thin 1.6 px world ink (POST_HYBRID_25D, GRADE_PRESETS.noon); exact visual anchor for SH015 Land (f2069) loop match.
[TEXT] Diegetic 3D prop text only, razor-sharp: desk warning sign reads "DILARANG MINUM / DENDA 250RB"; slip in Mas Arya's hand reads "DENDA LAB / Rp250.000"; whiteboard header sign reads "LAB KOMPUTER FIK 2.1". Zero floating 2D HUD boxes.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, morphing, flicker, glossy plastic surfaces, 2D HUD boxes, garbled text, cropped face at key beat, extra limbs, closed eyes on frame 0, upright coffee cup, 3D cat mesh, laptop or book in hands
```

---

## `SH002` — Key Frame (`f92`, `WS -> MWS` Tiptoe Lab Entrance)

```text
[SUBJECT] Bang Utoh tiptoes diagonally from left-center into the computer lab along the front floor corridor, both soles firmly stepping through a planted stride while cradling a sealed brown cardboard noodle box (KardusMie3D) cleanly with both hands above waist height, wearing a hushed conspiratorial smirk. Farther back along the rear wall corridor, Mas Arya stands motionless inspecting the whiteboard; Mpus Abu sleeps curled on the distant lecturer's desk.
[COMPOSITION] 9:16 vertical wide-to-medium-wide shot (WS -> MWS), side three-quarter eye-level angle from behind the front workstation aisle (camera pos [-0.30, 1.42, 2.20] -> look [-0.30, 1.15, -0.30], height 1.42 m, fov 60°, level horizon). Bang Utoh anchors center-midground walking left-to-right between the front-left (KP2_Lab_PC_1) and front-right (KP2_Lab_PC_3) workstation edges sitting in front of the camera. Full figure and sneakers stay strictly above y = 1450 px, keeping y = 1485–1690 px clear floor for subtitles.
[CHARACTER DESIGN] Same whole 2.5D volumetric silhouettes and locked palettes as SH001: Bang Utoh in navy/cyan tech hoodie, headphones, tech glasses, ahoge hair, navy backpack, white sneakers holding KardusMie3D (cup completely hidden inside); Mas Arya in black-and-gold peci and Batik Kawung shirt; Mpus Abu curled sleeping as a 2D silver-grey tabby without collar. Zero laptops or books.
[ENVIRONMENT] LOC-kampus-lab-fik21: open center lab aisle framed on foreground left and right by KP2_Lab_PC_1 and KP2_Lab_PC_3 workstation monitors (z ∈ [0.68, 1.32]), looking forward toward the rear whiteboard, wall clock, tall bookcase, and distant oak lecturer's desk right.
[LIGHTING] Identical front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft diagonal contact shadows under Bang Utoh's planted sneakers onto the light matte floor; subtle cool monitor glow warms workstation edges softly.
[MATERIALS] Matte plaster walls, matte cardboard box, matte desk laminate, zero glossy specular highlights on monitors or characters.
[DEPTH] Foreground left/right KP2_Lab_PC_1 and KP2_Lab_PC_3 monitor edges in front of camera, Bang Utoh crisp in midground front corridor, motionless Mas Arya and whiteboard cleanly separated in background rear corridor (zero Z-corridor overlap).
[COLOR] Cool navy, slate, and warm ivory palette; story color (#E68A2E coffee) intentionally hidden inside the sealed cardboard box so the room reads calm before the reveal.
[STYLE CONSISTENCY] Whole 2.5D volumetric silhouettes in a soft-lit matte 3D world with thin world ink; identical style, scale, and noon grade to SH001.
[TEXT] Distant whiteboard header "LAB KOMPUTER FIK 2.1" and distant desk sign "DILARANG MINUM / DENDA 250RB" legible as small set props; zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, coffee cup or straw visible outside cardboard box, bangUtoh holding laptop, arya holding book, glossy plastic monitors, camera inside workstation desk, 2D HUD boxes
```

---

## `SH003` — Key Frame (`f246`, `MWS` OTS Warning from Mbak Rara)

```text
[SUBJECT] Left-back diagonal over-the-shoulder three-quarter view from Mbak Rara standing grounded on the left aisle pointing past Bang Utoh toward Mas Arya and the lecturer's desk warning sign. Bang Utoh stands center-right clutching the sealed cardboard noodle box against his torso, glancing back toward Mbak Rara with a cocky dismissive smirk; Mas Arya paces right along the rear whiteboard corridor in the background.
[COMPOSITION] 9:16 vertical medium wide OTS shot (MWS), eye-level left-back diagonal (camera pos [-2.75, 1.50, 2.15] -> look [0.18, 1.22, -1.15], height 1.50 m, fov 62°, level horizon). Mbak Rara occupies the left third facing right, Bang Utoh occupies center-right facing left, and Mas Arya + the lecturer's desk anchor background depth—180° screen axis preserved with clean clearance between Mbak Rara's pointing hand and Bang Utoh's face. Key heads and hands stay above y = 1450 px, leaving y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric designs: Mbak Rara (1.90 m) wears a teal hijab (#3b9f94), thin round glasses, blue denim jacket (#4a77cb) with warm gold accent (#f2c144) over a cream top, dark blue trousers, and cream sneakers—empty left hand, right hand pointing cleanly (NO microphone); Bang Utoh in navy/cyan hoodie holding KardusMie3D; Mas Arya in peci and Batik Kawung; 2D Mpus Abu sleeping on the distant desk.
[ENVIRONMENT] LOC-kampus-lab-fik21: left-back aisle clear of KP2_Lab_PC_1, looking diagonally across open teaching floor toward the whiteboard, Indonesian corner flag, and lecturer's desk.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft down-left shadows onto the floor.
[MATERIALS] Matte denim, matte hijab fabric, matte cardboard box, matte oak desk and painted plaster walls, zero plastic sheen.
[DEPTH] Soft edge of KP2_Lab_PC_1 in lower-mid foreground clear of faces, Mbak Rara and Bang Utoh sharp in midground, Mas Arya and the distant desk crimson sign softly separated in background.
[COLOR] Cool teal, denim blue, navy, and ivory neutral harmony, with only the distant crimson edge of BoxSign3D hinting at the 250RB penalty.
[STYLE CONSISTENCY] Whole 2.5D volumetric silhouettes in a soft-lit matte 3D world with thin world ink; identical style to SH001–SH002.
[TEXT] Distant desk warning sign "DILARANG MINUM / DENDA 250RB" and whiteboard header "LAB KOMPUTER FIK 2.1" diegetic only; zero 2D HUD boxes.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, rara holding a microphone, rara shoulder or hand covering bangUtoh face, coffee cup visible outside box, 180-degree axis flip, 2D HUD boxes
```

---

## `SH004` — Key Frame (`f375` Mid-Orbit Boast, `MS` Volumetric 360° Turn)

```text
[SUBJECT] Bang Utoh stands grounded in mid-lab rotating smoothly through a proud three-quarter turnaround while cradling the sealed cardboard noodle box under his left arm and patting the top cardboard flap with his right hand, beaming with misplaced smug pride. In the deeper background, Mas Arya walks left-to-right past the whiteboard toward the lecturer's desk.
[COMPOSITION] 9:16 vertical medium shot (MS), eye-level front-left-to-front-right orbit framing (camera height 1.38 m, fov 50°, level horizon, sweeping from [0.25, 1.38, 1.45] toward [1.45, 1.38, 0.95]). Bang Utoh fills center-right from mid-thigh up with generous headroom, keeping his backpack, hoodie silhouette, glasses, and cardboard box clear of the lower y = 1485–1690 px SUB_STACK subtitle band.
[CHARACTER DESIGN] Same locked 2.5D volumetric Bang Utoh (1.96 m): navy tech hoodie with cyan stripe, cyan headphones, tech glasses, messy dark hair with crown ahoge tuft, navy backpack depth-sorted cleanly behind his torso as he turns continuously (yawDeg sweeping smoothly from -45° toward +55°), cradling KardusMie3D (cup still hidden inside, zero laptop). Mas Arya visible in background Batik Kawung and peci.
[ENVIRONMENT] LOC-kampus-lab-fik21: open center floor looking diagonally past the whiteboard flowcharts toward the oak lecturer's desk, Indonesian flag, and AC unit on the right wall.
[LIGHTING] Same constant front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°); per-pixel 3D relief shading smoothly wraps light and Fresnel rim across Bang Utoh's turning hoodie and backpack without light flipping.
[MATERIALS] Matte cotton hoodie, matte cardboard box, matte lab walls and desk, zero plastic gloss.
[DEPTH] Clean unobstructed foreground above workstation height; Bang Utoh sharp in midground; Mas Arya, whiteboard, and lecturer's desk receding cleanly in soft background parallax.
[COLOR] Cool navy hoodie, cyan accents, and ivory classroom tones; amber coffee still hidden inside cardboard.
[STYLE CONSISTENCY] Whole 2.5D volumetric 360° silhouette (zero flat paper layers) inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH003.
[TEXT] Distant whiteboard header "LAB KOMPUTER FIK 2.1" and desk sign "DILARANG MINUM / DENDA 250RB" legible when in view; zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, 1-frame sprite flip or pop during turnaround, detached floating backpack, flat cutout silhouette, coffee cup visible outside box, camera clipping into lab PCs
```

---

## `SH005` — Key Frame (`f508`, `MWS` 2-Shot Box Drop & Suspicion)

```text
[SUBJECT] Bang Utoh [2.55, 0, -1.60] stands grounded in front of the lecturer's desk having just stepped back from setting the sealed cardboard noodle box onto the desk at [3.22, 0.760, -2.35], keeping his hands raised clear above the desk lip in forced casualness. Mas Arya [0.95, 0, -2.35] stands grounded to the left of the desk glaring skeptically at the box; Mpus Abu [2.36, 0.760, -2.65] sits on the left half of the desk, waking with perked ears.
[COMPOSITION] 9:16 vertical medium wide 2-shot (MWS), three-quarter eye-level (camera pos [-0.25, 1.54, 2.15] -> look [1.85, 1.18, -2.05], height 1.54 m, fov 58°, level horizon). Mas Arya anchors the left third facing right, Mpus Abu and the cardboard box + warning sign occupy center-desk, and Bang Utoh anchors the right third facing left. All faces, hands, and desk props sit above y = 1450 px, keeping y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mas Arya in black-and-gold peci and Batik Kawung (NO book); Bang Utoh in navy/cyan hoodie, headphones, tech glasses, and backpack (NO laptop); 2D Mpus Abu silver-grey tabby on desk top (y = 0.76 m) with sleepy-curious eyes and NO collar.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk hero corner framed cleanly from front-left, showing the whiteboard, flag, AC unit, and lecturer's chair behind the desk.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft down-left shadows from the cardboard box and warning sign across the oak desk surface.
[MATERIALS] Matte oak wood grain desk, matte cardboard box, matte laminated sign, matte clothing silhouettes, zero plastic glare.
[DEPTH] Unobstructed center-aisle floor foreground; Mas Arya, Mpus Abu, desk props, and Bang Utoh razor-sharp in midground; whiteboard and wall fixtures softly recessed in background.
[COLOR] Neutral navy, batik gold, oak wood, and ivory base with crimson penalty accents on the standing warning sign behind the cardboard box.
[STYLE CONSISTENCY] Whole 2.5D volumetric human silhouettes and 2D cat inside a soft-lit matte 3D world with thin world ink; identical to SH001–SH004.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; whiteboard header reads "LAB KOMPUTER FIK 2.1". Zero floating 2D HUD boxes.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, bangUtoh arms dropped hidden behind desk, arya occluded behind desk, coffee cup already on desk outside box, arya holding book, 2D HUD boxes
```

---

## `SH006` — Key Frame (`f690` Covert Straw Sip, `MS` Favoring Right)

```text
[SUBJECT] While Mas Arya [0.95, 0, -2.35] stands on the left turned away inspecting the whiteboard, Bang Utoh [2.55, 0, -1.60] stands in front of the lecturer's desk slyly holding the newly extracted amber iced-coffee cup (DrinkCup3D) with its red straw in his right hand at mouth level, sneaking a blissful eyes-half-closed victory sip beside the open-flapped cardboard noodle box resting on the desk at [3.22, 0.760, -2.35]. Mpus Abu [2.36, 0.760, -2.65] sits drowsily on the left half of the desk watching.
[COMPOSITION] 9:16 vertical medium shot (MS) favoring screen-right, three-quarter eye-level (camera pos [0.05, 1.54, 2.15] -> look [1.90, 1.20, -2.02], height 1.54 m, fov 61°, level horizon). Bang Utoh and the glowing amber coffee cup anchor the right/center two-thirds, open KardusMie3D and BoxSign3D sit below on the desk, and Mas Arya's turned-away profile anchors the left frame margin. All faces, cup, and box stay above y = 1450 px, leaving y = 1485–1690 px clear.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Bang Utoh in navy/cyan hoodie, headphones, tech glasses, right hand raised cleanly holding DrinkCup3D (NO laptop); Mas Arya in peci and Batik Kawung turned left toward the whiteboard (NO book); 2D Mpus Abu silver-grey tabby on desk top.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk front-right corner, showing the open-flapped cardboard box on the oak top beside the warning sign, with whiteboard flowcharts and flag behind.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), softly modeling Bang Utoh's raised forearm and the matte amber cup with gentle down-left shadows.
[MATERIALS] Matte plastic iced-coffee cup and matte red straw (zero glossy plastic highlight), matte cardboard flaps, matte oak desk, matte 2.5D characters.
[DEPTH] Open center aisle foreground; Bang Utoh, DrinkCup3D, KardusMie3D, and Mpus Abu sharp in midground; Mas Arya turned toward the whiteboard slightly softer on left-rear plane.
[COLOR] Vivid story-color reveal: iced-coffee amber-orange (#E68A2E) and red straw (#E5534B) pop brightly against Bang Utoh's cool navy hoodie and neutral cardboard/oak tones.
[STYLE CONSISTENCY] Whole 2.5D volumetric human silhouettes and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH005.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, arya looking at bangUtoh during the sip, plastic specular gloss on coffee cup, straw clipping through glasses, bangUtoh holding laptop
```

---

## `SH007` — Key Frame (`f810` Sign Gesture, `MWS` Blind-Spot Tableau)

```text
[SUBJECT] Across the lecturer's desk, Mas Arya [1.45, 0, -2.35] stands grounded to the left pointing firmly with his right hand above the desk lip toward the crimson warning sign ("DILARANG MINUM / DENDA 250RB", [3.15, 0.870, -2.82]) while lecturing Bang Utoh. Bang Utoh [2.55, 0, -1.60] stands front-right snapping a stiff nervous military salute, having secretly set the upright amber iced-coffee cup on the desk at [2.80, 0.809, -2.32] framed from the right by the cardboard noodle box (x = 3.22)—missed by Mas Arya because Mpus Abu's 2D body (0.56 m tall at x = 2.36, z = -2.65) sits directly on Mas Arya's x = 1.45 -> 2.80 sightline while Mas Arya's upward eyeline (y = 1.65 m) locks onto Bang Utoh and BoxSign3D (y = 0.87 m), yet sitting directly in front of Mpus Abu.
[COMPOSITION] 9:16 vertical medium wide 2-shot (MWS), three-quarter eye-level (camera pos [0.15, 1.56, 2.15] -> look [2.20, 1.18, -2.10], height 1.56 m, fov 58°, level horizon). Mas Arya anchors left pointing right, Mpus Abu + upright DrinkCup3D + BoxSign3D + KardusMie3D span the center desk top, and Bang Utoh salutes on the right. All hands, props, and faces stay above y = 1450 px, keeping y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mas Arya (1.96 m) in peci and Batik Kawung with right arm raised above desk level pointing toward BoxSign3D (NO book); Bang Utoh (1.96 m) in navy/cyan hoodie and backpack snapping a rigid right-hand temple salute while keeping his left hand above the desk lip (NO laptop); 2D Mpus Abu (0.56 m) sitting on catDesk turning his head toward the red straw.
[ENVIRONMENT] LOC-kampus-lab-fik21: full KP2_LectDesk 4-corner staging with whiteboard, flag, AC unit, and lecturer's chair in background.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft down-left shadows from the upright coffee cup, cardboard box, and sign onto the oak desk.
[MATERIALS] Matte oak wood, matte cardboard, matte iced-coffee cup, matte laminated sign, zero plastic sheen.
[DEPTH] Clean center aisle foreground; Mas Arya, Mpus Abu, desk props, and Bang Utoh crisp in midground; whiteboard and wall fixtures softly recessed in background.
[COLOR] Amber coffee cup (#E68A2E) with red straw sits beside crimson BoxSign3D (#D9383A) against cool navy/ivory classroom tones.
[STYLE CONSISTENCY] Whole 2.5D volumetric humans and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH006.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; whiteboard header reads "LAB KOMPUTER FIK 2.1". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, cup floating above desk, cup already tipped over, bangUtoh hands hidden behind desk, arya touching cup, 2D HUD popup arrow
```

---

## `SH008` — Key Frame (`f990` Sightline Reveal, `CU` Desk-Level Cat & Straw)

```text
[SUBJECT] Desk-level close-up across the top of the oak lecturer's desk: 2D silver-grey tabby cat Mpus Abu [2.36, 0.760, -2.65] sits crouched slightly forward on the left half of the desk, lime-gold eyes wide and locked onto the bright red straw of the upright amber iced-coffee cup [2.80, 0.809, -2.32] standing in front of the warning sign [3.15, 0.870, -2.82] and framed right by the cardboard box [3.22, 0.760, -2.35]. No human bodies intrude into the tight tabletop frame.
[COMPOSITION] 9:16 vertical close-up (CU) at desk-level three-quarter angle (camera pos [1.35, 1.26, -0.15] -> look [2.56, 0.88, -2.45], height 1.26 m, fov 50°, level horizon). Mpus Abu anchors the left half facing forward-right toward the upright amber cup and crimson sign on the right half, with the cardboard box framing the far-right border. Cat head, ears, cup, and straw sit cleanly above y = 1450 px, well above the y = 1485–1690 px SUB_STACK subtitle band.
[CHARACTER DESIGN] Strictly 2D Mpus Abu (CAT_PRESETS.abu, 0.56 m): silver-grey fur (#9399a6) with forehead "M" and dark charcoal tabby stripes (#525766), crisp dark ink outline (#1f192d), cream muzzle and paws resting on the oak desk, lime-gold eyes (#b8d455) dilated in sharp focus, ears perked forward, NO collar.
[ENVIRONMENT] LOC-kampus-lab-fik21: tight tabletop view of KP2_LectDesk oak surface (y = 0.76 m) with blurred classroom flag, lecturer's chair back, and ivory wall behind.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), glinting softly across Mpus Abu's 2D relief rim and casting soft down-left shadows from the upright cup and box onto the oak wood.
[MATERIALS] Matte oak desk grain, matte iced-coffee cup with matte red straw, matte laminated sign, matte cardboard, zero glossy plastic speculars.
[DEPTH] Softly grazing front desk rim in immediate foreground; Mpus Abu, DrinkCup3D, and BoxSign3D razor-sharp in midground; classroom chair and flag smoothly blurred in background.
[COLOR] Amber iced-coffee (#E68A2E), red straw (#E5534B), and crimson sign (#D9383A) ignite against Mpus Abu's cool silver-grey fur and lime-gold gaze.
[STYLE CONSISTENCY] Strictly 2D volumetric-shaded cat card interacting visually with pure matte 3D props inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH007.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB" sharply behind the cup; zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, hands clipping props, duplicated objects, 3D furry cat model, collar or bell on grey tabby cat, cat paw touching or tipping cup yet, human faces blocking desktop, glossy plastic cup sheen, 2D HUD boxes
```

---

## `SH009` — Key Frame (`f1135`, `MS` Clenched-Teeth Shoo vs Arya Squint)

```text
[SUBJECT] Medium 2-shot across the lecturer's desk: Bang Utoh [2.55, 0, -1.60] stands grounded front-right wearing a strained clenched-teeth nervous grin while sneaking a tight, low left-hand shooing wave clearly above the desk lip toward Mpus Abu; Mpus Abu [2.36, 0.760, -2.65] crouches lower on the desk top glaring at the upright iced coffee [2.80, 0.809, -2.32]; Mas Arya [1.45, 0, -2.35] stands grounded to the left of the desk squinting suspiciously straight at Bang Utoh.
[COMPOSITION] 9:16 vertical medium 2-shot (MS), three-quarter eye-level (camera pos [0.25, 1.52, 1.95] -> look [2.05, 1.24, -1.95], height 1.52 m, fov 56°, level horizon). Mas Arya fills the left third facing right, crouched Mpus Abu and the upright cup + cardboard box + warning sign sit in center midground, and Bang Utoh fills the right third facing left. All faces, hands, and props stay above y = 1450 px, leaving y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mas Arya in black-and-gold peci and Batik Kawung squinting skeptically (NO book); Bang Utoh in navy/cyan hoodie, headphones, tech glasses, left hand raised clear above desk edge shooing secretly (NO laptop); 2D Mpus Abu silver-grey tabby crouched low on desk top with NO collar.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk 4-corner staging with whiteboard, flag, AC unit, and lecturer's chair in background.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft down-left shadows onto the desk and floor.
[MATERIALS] Matte oak desk, matte cardboard, matte plastic coffee cup, matte sign, zero plastic gloss.
[DEPTH] Clean open center-aisle foreground; Mas Arya, crouched Mpus Abu, desk props, and Bang Utoh crisp in midground; whiteboard and wall fixtures softly recessed in background.
[COLOR] Neutral navy/batik/ivory classroom palette framing the amber DrinkCup3D and crimson BoxSign3D at center-desk.
[STYLE CONSISTENCY] Whole 2.5D volumetric humans and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH008.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; whiteboard header reads "LAB KOMPUTER FIK 2.1". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, bangUtoh hands dropped below desk lip, arya smiling or distracted, cup already tipped, 3D cat mesh, 2D HUD boxes
```

---

## `SH010` — Key Frame (`f1436` Top of Wind-Up, `CU` Dutch Tension Hold)

```text
[SUBJECT] Tight slightly tilted tension close-up across the lecturer's desk: 2D silver-grey tabby cat Mpus Abu [2.36, 0.760, -2.65] sits crouched on the desk foreground-left with his right paw lifted high at peak strike wind-up right beside the red straw of the upright amber iced-coffee cup [2.80, 0.809, -2.32]; in the soft-depth right background, Bang Utoh [2.55, 0, -1.60] stands frozen in sweaty fake cheer holding up a stiff forced thumbs-up.
[COMPOSITION] 9:16 vertical close-up (CU) with a deliberate +4.5° clockwise Dutch horizon roll (camera pos [1.05, 1.38, 0.65] -> look [2.48, 1.12, -2.25], height 1.38 m, fov 54°, roll 4.5°). Mpus Abu's poised paw and the red straw command the center-left focus plane, the warning sign and cardboard box anchor center-right, and Bang Utoh's horrified-yet-smiling face reads clearly on upper-right—all above y = 1450 px, keeping y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked designs: 2D Mpus Abu silver-grey tabby with lime-gold eyes fixed on the red straw, right paw raised cleanly with pink-grey toe-pad detail visible, NO collar; Bang Utoh in navy/cyan hoodie, cyan headphones, tech glasses, sweat drop at temple, forced thumbs-up hand raised above desk height (NO laptop).
[ENVIRONMENT] LOC-kampus-lab-fik21: tight KP2_LectDesk tabletop corner tilting slightly under the 4.5° Dutch roll, with classroom flag and whiteboard edge in soft background.
[LIGHTING] Same constant front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), keeping light direction identical to SH009 despite the camera angle and Dutch roll.
[MATERIALS] Matte oak desk, matte iced-coffee cup and red straw, matte cardboard, matte warning sign, zero plastic sheen.
[DEPTH] Open aisle foreground; Mpus Abu's raised paw and DrinkCup3D razor-sharp in focal plane; Bang Utoh and background wall smoothly softened under shallow-moderate LensPass DOF.
[COLOR] Amber iced coffee (#E68A2E), red straw (#E5534B), and crimson warning sign (#D9383A) dominate the tilted tension frame against cool grey fur and navy hoodie.
[STYLE CONSISTENCY] Strictly 2D cat card and whole 2.5D volumetric human inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH009.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB" behind the upright cup; zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, hands clipping props, duplicated objects, cup already spilled, cat paw still resting down on desk, Dutch roll exceeding 8 degrees, 3D cat mesh, glossy plastic surfaces, 2D HUD boxes
```

---

## `SH011` — Key Frame (`f1448` Immediate Impact Aftermath, `MS` Level Horizon)

```text
[SUBJECT] Level-horizon comedic disaster moment right after impact: on the oak lecturer's desk, the amber iced-coffee cup [2.80, 0.809, -2.32] lies tipped over on its side (rotZ = +1.45 rad) beside a small rim-edge coffee spill while 2D Mpus Abu [2.36, 0.760, -2.65] sits back serenely with innocent smug eyes and lowered paw. Bang Utoh [2.55, 0, -1.60] stands grounded front-right frozen rigid in wide-eyed shock with headphones slightly popped upward and hands raised in horror; Mas Arya [1.45, 0, -2.35] stands grounded left of the desk glaring in ice-cold deadpan sarcasm.
[COMPOSITION] 9:16 vertical medium shot (MS), three-quarter eye-level with level 0° horizon (camera pos [0.35, 1.50, 1.75] -> look [2.15, 1.18, -2.10], height 1.50 m, fov 56°, roll 0°). Mas Arya anchors left facing right, Mpus Abu + newly tipped DrinkCup3D + BoxSign3D + KardusMie3D occupy center desk, and Bang Utoh anchors right facing left. All faces, hands, and tipped cup stay above y = 1450 px, leaving y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mas Arya in peci and Batik Kawung with deadpan half-lidded stare (NO book); Bang Utoh in navy/cyan hoodie with wide shock eyes, mouth agape, and raised horror hands above desk lip (NO laptop); 2D Mpus Abu silver-grey tabby sitting calmly innocent with NO collar.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk 4-corner tableau with whiteboard, flag, AC unit, and lecturer's chair in background.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), casting soft down-left shadows from the newly tipped coffee cup across the oak surface.
[MATERIALS] Matte oak wood, matte plastic tipped cup, matte cardboard, matte sign, zero specular plastic glare.
[DEPTH] Clean center aisle foreground; Mas Arya, Mpus Abu, tipped DrinkCup3D, and Bang Utoh sharp in midground; whiteboard and wall fixtures softly recessed in background.
[COLOR] Tipped iced-coffee amber (#E68A2E) + red straw (#E5534B) lie horizontally near crimson BoxSign3D (#D9383A), visually linking violation and penalty.
[STYLE CONSISTENCY] Whole 2.5D volumetric humans and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH010.
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; whiteboard header reads "LAB KOMPUTER FIK 2.1". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, Dutch roll still tilted, cup remaining upright, massive flooded coffee puddle covering floor, arya laughing, 2D HUD boxes
```

---

## `SH012` — Key Frame (`f1620`, `MWS/MS` Fine Slip Drawn vs Pleading)

```text
[SUBJECT] Confrontation two-shot across the lecturer's desk: Bang Utoh [2.55, 0, -1.60] stands grounded front-right leaning slightly forward in desperate panic, waving his empty left hand toward innocent Mpus Abu while pleading; Mas Arya [1.45, 0, -2.35] stands grounded left of the desk completely unbothered, holding a crisp white crimson-bordered fine slip (DiegeticNote3D, "DENDA LAB / Rp250.000") upright in his right hand at chest height. On the desk between them sit the tipped amber coffee cup [2.80, 0.809, -2.32], cardboard box [3.22, 0.760, -2.35], and warning sign [3.15, 0.870, -2.82].
[COMPOSITION] 9:16 vertical medium-wide / medium 2-shot (MWS/MS), three-quarter eye-level (camera pos [0.35, 1.52, 1.85] -> look [2.15, 1.25, -1.90], height 1.52 m, fov 54°, level horizon). Mas Arya and the raised fine slip anchor left, Mpus Abu + tipped cup + box sit center, and pleading Bang Utoh anchors right. All faces, hands, fine slip, and desk props sit above y = 1450 px, leaving y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mas Arya (1.96 m) in peci and Batik Kawung holding DiegeticNote3D cleanly in his right hand (NO book); Bang Utoh (1.96 m) in navy/cyan hoodie pleading with empty hands raised above desk lip (NO laptop); 2D Mpus Abu silver-grey tabby sitting serenely with happy curved eyes (^ ^) and NO collar.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk 4-corner staging with whiteboard, flag, AC unit, and lecturer's chair behind.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), illuminating the white fine slip cleanly without blowing out its crimson border or text.
[MATERIALS] Crisp matte paper fine slip, matte oak desk, matte cardboard, matte plastic cup, matte character silhouettes, zero plastic glare.
[DEPTH] Open aisle foreground; Mas Arya + fine slip, Mpus Abu + tipped cup, and Bang Utoh sharp in midground; whiteboard and wall fixtures softly recessed in background.
[COLOR] Crimson penalty hue (#D9383A) now doubles—on both the desk BoxSign3D and the raised DiegeticNote3D in Mas Arya's hand—alongside the tipped amber cup (#E68A2E).
[STYLE CONSISTENCY] Whole 2.5D volumetric humans and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH011.
[TEXT] Fine slip in Mas Arya's hand clearly reads "DENDA LAB / Rp250.000"; desk sign reads "DILARANG MINUM / DENDA 250RB". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, garbled or unreadable fine slip text, multiple fine slips, bangUtoh holding cardboard box yet, arya sitting down, 2D HUD boxes
```

---

## `SH013` — Key Frame (`f1760`, `INS` High-Angle 3D-Prop-Only Desk Insert)

```text
[SUBJECT] Pure 3D-prop overhead tabletop insert framing strictly the 4 storytelling 3D props on the oak lecturer's desk (x ∈ [2.09, 3.39], z ∈ [-2.84, -2.225]): the white crimson-bordered fine slip (DiegeticNote3D, "DENDA LAB / Rp250.000") lies flat on the lower-left [2.26, 0.764, -2.33], the tipped amber iced-coffee cup (DrinkCup3D, rotZ = +1.45 rad) with its red straw and minimal rim-edge spill lies lower-center [2.80, 0.809, -2.32], the brown cardboard noodle box (KardusMie3D) rests lower-right [3.22, 0.760, -2.35], and the upright crimson warning sign (BoxSign3D, "DILARANG MINUM / DENDA 250RB") stands upper-right [3.15, 0.870, -2.82]. Strictly ZERO characters, ZERO hands, and ZERO 2D billboards appear anywhere inside the frame.
[COMPOSITION] 9:16 vertical high-angle top-down insert (INS, pitch ~89°, camera pos [2.75, 2.55, -2.348] -> look [2.75, 0.78, -2.35], height 2.55 m, fov 76°, +0.002 m Z gimbal-safe offset). All 4 separated 3D props sit cleanly inside y = 320–1320 px on the oak desk surface, leaving y = 1485–1690 px unobstructed oak/floor margin for subtitles.
[CHARACTER DESIGN] NONE in frame—zero 2D human or cat billboards inside the overhead insert cone (enforced by MotionForge 3D-props-only overhead insert rule).
[ENVIRONMENT] LOC-kampus-lab-fik21: tight top-down view of the natural oak KP2_LectDesk writing surface (y = 0.76 m) with a narrow margin of matte lab floor along the desk edges.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°), raking diagonally across the oak wood grain and casting crisp soft down-left shadows beneath the cardboard box, upright sign, and tipped cup.
[MATERIALS] Matte oak wood grain, matte paper slip, matte cardboard box, matte iced-coffee cup with matte red straw, matte laminated sign, zero plastic sheen or specular glare.
[DEPTH] Unobstructed overhead air below ceiling; all 4 matte 3D desk props razor-sharp across the desk focal plane; subtle floor sliver along the desk edge softly out of focus.
[COLOR] Neutral warm oak and cardboard base dramatically anchored by the story-color triad: amber coffee (#E68A2E), red straw (#E5534B), and dual crimson penalty borders (#D9383A) on the sign and fine slip.
[STYLE CONSISTENCY] Pure soft-lit matte 3D props with thin 1.6 px world ink (#1b1626) and NOINK crisp diegetic text textures; exact lighting and color match to SH001–SH012.
[TEXT] Diegetic 3D prop text razor-sharp and undistorted: flat fine slip reads "DENDA LAB / Rp250.000"; standing warning sign reads "DILARANG MINUM / DENDA 250RB". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, duplicated objects, glossy plastic surfaces, garbled text, 2D HUD boxes, any 2D character billboard or cat card in overhead view, human hands or bodies inside top-down frame, fine slip floating above desk, overlapping props, misspelled Rp250.000 text
```

---

## `SH014` — Key Frame (`f1860`, `WS/MWS` Center-Aisle Phone3D Roast & Box Grab)

```text
[SUBJECT] Wide center-aisle over-the-shoulder shot from between the back workstation rows: Mbak Rara [-0.70, 0, -0.25] stands grounded screen-left holding a dark slate smartphone (Phone3D) upright in her right hand showing a crisp pale-blue calculator readout ("12RB + 250RB = 262RB", prompt-level screen detail) while delivering a deadpan smirk toward the camera/desk. In the background across the room, Bang Utoh [2.55, 0, -1.60] stands in front of the lecturer's desk having snatched his empty cardboard noodle box back into both hands in dismay, while Mas Arya [1.45, 0, -2.35] watches calmly left of the desk and Mpus Abu [2.36, 0.760, -2.65] sits serenely beside the tipped coffee cup and flat fine slip.
[COMPOSITION] 9:16 vertical wide-medium OTS shot (WS/MWS), eye-level from open center aisle (camera pos [-0.45, 1.54, 3.58] -> look [0.64, 1.22, -1.25], height 1.54 m, fov 76°, level horizon). Mbak Rara and her raised Phone3D anchor screen-left without covering her glasses or Bang Utoh's face; Mas Arya sits center-left background; Bang Utoh clutching KardusMie3D fills right background—preserving 180° screen order. All faces, Phone3D, and box stay above y = 1450 px, keeping y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Same locked 2.5D volumetric silhouettes: Mbak Rara (1.90 m) in teal hijab, round glasses, blue denim jacket with gold trim, holding Phone3D cleanly in her right hand (NO microphone); Mas Arya (1.96 m) in peci and Batik Kawung (NO book); Bang Utoh (1.96 m) in navy/cyan hoodie clutching KardusMie3D (NO laptop); 2D Mpus Abu sitting on desk top.
[ENVIRONMENT] LOC-kampus-lab-fik21: diagonal view from open center aisle between PC rows across the teaching floor toward KP2_LectDesk, whiteboard, Indonesian flag, and AC unit.
[LIGHTING] Same front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°); Phone3D's matte-clamped pale-blue screen (#7ec8e3, below bloom threshold) casts gentle soft fill onto Mbak Rara's fingertips without bloom blowout.
[MATERIALS] Matte denim, matte hijab, matte smartphone body with crisp non-blooming screen, matte cardboard box, matte oak desk, zero plastic sheen.
[DEPTH] Open center aisle foreground between back PC rows; Mbak Rara and Phone3D sharp screen-left midground; Mas Arya, Mpus Abu, desk props, and Bang Utoh clearly readable in softer background depth under moderate LensPass DOF.
[COLOR] Cool teal, denim, and navy frame Mbak Rara's pale-blue calculator screen, echoing the amber tipped cup and crimson fine slip resting on the background desk.
[STYLE CONSISTENCY] Whole 2.5D volumetric humans and 2D cat inside a soft-lit matte 3D world with thin world ink; identical style to SH001–SH013.
[TEXT] Phone3D screen displays crisp diegetic calculator math "12RB + 250RB = 262RB" (prompt-level texture detail per Visual Style Bible §6); background desk sign reads "DILARANG MINUM / DENDA 250RB". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, rara holding a microphone, Phone3D screen glowing with bloom blowout, Phone3D covering rara face or bangUtoh face, bangUtoh sliding across floor, 180-degree screen side swap, 2D HUD boxes
```

---

## `SH015` — Key Frame (`f2069` Loop Landing, `MWS` Exact `SH001` `f0` Convergence)

```text
[SUBJECT] Identical full-circle convergence with SH001 Frame 0: Bang Utoh [2.55, 0, -1.60] stands grounded front-right in wide-eyed shock clutching the empty brown cardboard noodle box with both hands at chest height; Mas Arya [1.45, 0, -2.35] stands grounded left of the desk in calm deadpan holding the white crimson-bordered fine slip ("DENDA LAB / Rp250.000") upright in his right hand; 2D Mpus Abu [2.36, 0.760, -2.65] sits serenely on the left half of the desk top with right paw resting calmly beside the tipped amber iced-coffee cup [2.80, 0.809, -2.32] and upright crimson warning sign [3.15, 0.870, -2.82]. Mbak Rara has already lowered her phone to 'none'.
[COMPOSITION] 9:16 vertical medium wide shot (MWS), three-quarter front-left eye-level angle (camera pos [-0.05, 1.56, 2.20] -> look [2.15, 1.18, -2.10], height 1.56 m, fov 56°, level 0° horizon—exact match to SH001 Start f0 pixel-for-pixel). All faces, hands, cat, and spilled cup sit strictly above y = 1450 px, leaving y = 1485–1690 px clear for subtitles.
[CHARACTER DESIGN] Identical locked 2.5D volumetric silhouettes, outfits, palettes, and 2D Mpus Abu design to SH001 f0: Bang Utoh in navy/cyan tech hoodie, headphones, tech glasses, ahoge hair, navy backpack, white sneakers holding KardusMie3D; Mas Arya in black-and-gold peci and Batik Kawung holding DiegeticNote3D; 2D Mpus Abu silver-grey tabby with lime-gold eyes open and NO collar. Zero laptops, books, phones, or mics visible.
[ENVIRONMENT] LOC-kampus-lab-fik21: KP2_LectDesk hero corner with whiteboard, Indonesian corner flag, wall AC unit, and lecturer's chair matching SH001 f0 identically.
[LIGHTING] Identical front-upper-right noon key light (LIGHTS.noon, azimuth 36°, elevation 46°, shadow.radius 3.0), ensuring zero luminance or shadow jump across the f2069 -> f0 hard cut loop.
[MATERIALS] Matte oak desk, matte cardboard box, matte tipped plastic cup, matte paper slip, matte laminated sign, zero plastic sheen.
[DEPTH] Identical three-plane separation and LensPass DOF to SH001 f0.
[COLOR] Identical neutral navy/ivory base punctuated by amber coffee (#E68A2E), red straw (#E5534B), and crimson fine slip/sign (#D9383A).
[STYLE CONSISTENCY] Exact visual, lighting, pose, and framing convergence with SH001 f0 (whole 2.5D volumetric silhouettes + 2D cat in soft-lit matte 3D world, POST_HYBRID_25D).
[TEXT] Desk warning sign reads "DILARANG MINUM / DENDA 250RB"; slip in Mas Arya's hand reads "DENDA LAB / Rp250.000"; whiteboard header reads "LAB KOMPUTER FIK 2.1". Zero 2D HUD overlays.
[NEGATIVE] inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, closed eyes at f2069 breaking f0 loop, Phone3D still held at f2069, DiegeticNote3D still lying on desk at f2069, camera position mismatched from [-0.05, 1.56, 2.20], 2D HUD boxes
```
