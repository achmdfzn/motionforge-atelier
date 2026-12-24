# 15. Negative Prompt Library — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Layer:** §5 Negative Prompt Library (`prompts/SHOWRUNNER_MASTER_PROMPT.md` §5)  
> **Derived From:** Failure modes audited in `14-continuity-ledger.md`, `04-character-bible.md`, `05-environment-bible.md`, `06-visual-style-bible.md`, and `07-camera-bible.md`  
> **Rule:** Negatives back up precise positive instructions; they never replace them. Always include the Global Studio Base plus the relevant Character, `KampusSet`, Sequence/Shot, or Thumbnail block.

---

## 1. Global Atelier v4.0 Negatives (All Shots `SH001`–`SH015`)

### 1.1 Studio Failure-to-Positive Prevention Matrix

| Group | Failure Mode | Positive Instruction That Prevents It | Negative Tokens |
|---|---|---|---|
| **Material / GLB** | Glossy plastic sheen, specular glare, wet-looking walls/desk/cup | `"Matte 3D surfaces (Roughness >= 0.82, shininess: 0), clampAlbedoForBloom, soft-lit noon interior"` | `glossy plastic surfaces, shiny specular glare, wet metallic sheen, over-bright blown-out white walls` |
| **Grounding** | Floating characters, floating props, soles sinking through `y = 0` or `y = 0.76` | `"Both soles planted flush at y = 0.000 m on KP2_Floor; Mpus Abu & desk props flush on y = 0.760 m"` | `floating feet, levitating props, soles sunk through floor, floating fine slip above desk` |
| **2.5D Structure** | Stacked flat-board Z-splitting, layered cardboard cutout look | `"Single whole 2.5D volumetric vector silhouette in NOINK with uReliefMap normal/AO shading"` | `stacked flat paper planes, Z-split cutout layers, paper-doll depth gaps, 3D polygonal human mesh` |
| **Pure Cinema / HUD** | 2D HUD boxes, floating scoreboards, pop-up arrows, emoji callouts | `"ZERO 2D HUD boxes; diegetic information shown strictly on BoxSign3D, DiegeticNote3D, Phone3D"` | `2D HUD boxes, floating UI arrows, pop-up text bubbles, health bars, scoreboards, floating emojis` |
| **Subtitle Band** | Faces, hands, or hero props dropping into `SUB_STACK = 'label-above'` | `"Keep all key faces, hands, and hero desk props above y = 1450 px (1485–1690 px clear)"` | `cropped face at key beat, key props inside lower subtitle band, cluttered lower floor under subtitles` |
| **Camera Motion** | `handheld` organic float, unmotivated zoom during static holds, camera drift | `"handheld: 0; DEFAULT_CREEP = 0 on settled holds (except SH010 REF_PUSH_CREEP); symmetric smootherstep"` | `handheld camera float, random slow zoom during hold, camera drift after landing, erratic camera shake` |
| **Lighting & Post** | Mid-shot light direction flip, over-blooming screens, thick world ink | `"Constant indoorLight(LIGHTS.noon) 36°/46° key; 1.6 px #1b1626 world ink; bloom threshold 1.0"` | `light direction flipping between cuts, heavy thick black 3D outlines, overbloom blowout, neon night lighting` |
| **Animation & Rig** | On-twos/threes hold jitter, line boil, squash-and-stretch, morphing, foot skating | `"On-ones motion, computeWalkState(gait: 'planted'), 4f blinks, zero line boil, zero squash/stretch"` | `sliding feet, morphing limbs, flicker, line boil, squash and stretch, 1-frame pops, extra limbs` |

### 1.2 Copy-Ready Global Base Line (Append to Every Image / Video Prompt)

```text
inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects, morphing, flicker, line boil, squash and stretch, glossy plastic surfaces, specular glare, stacked flat paper planes, 2D HUD boxes, garbled text, cropped face at key beat, key props in subtitle band, unmotivated camera movement, random zoom, camera drift after landing, handheld float, light direction flip, extra limbs
```

---

## 2. Character & `NO_DEFAULT_PROP` Negatives

| Target | Specific Failure Mode | Targeted Negative Tokens |
|---|---|---|
| **`NO_DEFAULT_PROP` Lock** | Model hallucinates preset `defaultProp`s (`laptop`, `book`, `mic`) or unused RT 04 props | `bangUtoh holding laptop, Laptop3D on desk, arya holding book, rara holding microphone, megaphone, galon, sandal jepit, bakmie bowl` |
| **`CH-bangUtoh` (`bangUtoh`)** | Missing cyan `#38bdf8` trim/headphones/glasses/`ahoge`, detached backpack, closed eyes on `f0`/`f2069`, 8-way turnaround pop | `missing cyan headphones, missing tech glasses, missing ahoge hair tuft, detached floating backpack, closed eyes on frame 0, closed eyes at f2069, 1-frame sprite flip during turnaround` |
| **`CH-arya` (`arya`)** | Missing black-and-gold peci or Batik Kawung, wrong height, sitting down behind desk, smiling/laughing at the spill | `missing peci, missing gold peci trim, plain t-shirt instead of batik, arya sitting in chair, arya laughing at spill, arya holding book or clipboard` |
| **`CH-rara` (`rara`)** | Missing teal `#3b9f94` hijab or round glasses, holding microphone, shoulder/hand blocking `bangUtoh`'s face | `missing teal hijab, missing round glasses, rara holding microphone, rara shoulder blocking bangUtoh face, wrong outfit color` |
| **`CH-abu` (`abu`, Strictly 2D)** | Rendered as a 3D furry cat mesh, wrong cat preset (`oyen` orange or `belang` calico + red collar/bell), human speech | `3D furry cat mesh, 3D polygonal cat, orange tabby Si Oyen, calico cat Si Belang, red collar or gold bell on cat, cat speaking human words` |

---

## 3. `KampusSet` Spatial, `KP2_LectDesk` & Prop Negatives

| Spatial / Prop Risk | Failure Mode | Targeted Negative Tokens |
|---|---|---|
| **`KP2_LectDesk` Visibility** | `bangUtoh` or `arya` occluded behind desk (`y <= 0.80`), `armPose: 'rest'` dropped below desk lip (`handY < 0.88 m`) | `arms dropped hidden behind desk lip, arya standing behind desk occluded, bangUtoh torso sunk behind desk` |
| **Desk Prop Overlap & `abu`** | `abu` (`[2.36, 0.760, -2.65]`, billboard `x ∈ [2.055, 2.665]`) clipping into `DrinkCup3D` / `DiegeticNote3D` / `KardusMie3D`; props touching (`< 0.03 m`) | `cat overlapping coffee cup, cat overlapping fine slip, stacked overlapping desk props, BoxSign3D knocked over` |
| **3D-Prop-Only `topDownInsert`** | `SH013` overhead camera showing 2D character billboards (`ActorBillboard` or `CatBillboard`) or human hands | `any 2D character billboard or cat card in overhead view, human hands or bodies inside top-down frame, flat 2D card warped under overhead lens` |
| **Camera & Set Obstacles** | Camera clipping into `KP2_ProjectorMount` (`y >= 3.10`), `KP2_Lab_PC_1/3` (`z >= 0.68`), `KP2_Shelf`, or chair AABBs (`y <= 0.98`) | `camera clipping into computer monitor, camera inside desk or chair, ceiling projector mount blocking frame` |
| **Corridor & 180° Axis** | `bangUtoh` and `arya` colliding in same Z corridor; dialogue cuts swapping left/right screen sides | `bangUtoh and arya colliding in same lane, 180-degree axis flip, arya on screen-right, bangUtoh on screen-left` |
| **Story Prop Lifecycle & Spill** | `DrinkCup3D` visible before `f570` or tipped before `f1446`; flooded floor puddle; `Phone3D` blooming; multiple slips | `coffee cup visible outside box before f570, cup tipped before f1446, cup upright after f1446, massive flooded coffee puddle covering floor, Phone3D bloom blowout, multiple fine slips, misspelled Rp250.000 or 250RB text` |

---

## 4. Per-Sequence (`SEQ01`–`SEQ04`) & Per-Shot (`SH001`–`SH015`) Targeted Negatives

### 4.1 Sequence-Level Negative Profiles

- **`SEQ01` (`SH001`, Hook):** Prevent unmotivated ambiguity on `f0` — forbid upright coffee cup, empty desk without `DiegeticNote3D`, closed eyes on `f0`, or missing `KardusMie3D` in `bangUtoh`'s hands.
- **`SEQ02` (`SH002`–`SH006`, Setup):** Prevent premature story-color leak — forbid `DrinkCup3D` or red straw appearing before `f570`, forbid `1-frame` turnaround snap in `SH004`, forbid `arya` watching `bangUtoh`'s sip before `f720`, and forbid `bangUtoh` dropping arms behind `KP2_LectDesk` at `f480`.
- **`SEQ03` (`SH007`–`SH010`, Escalation):** Prevent premature payoff — forbid `DrinkCup3D` tipping before `f1446`, forbid `abu` touching the cup in `SH008`–`SH009`, forbid `REF_PUSH_CREEP` on static dialogue hold `SH009`, and forbid Dutch roll exceeding `8°` in `SH010`.
- **`SEQ04` (`SH011`–`SH015`, Climax & Loop):** Prevent broken physics/loop — forbid lingering Dutch tilt after `f1440`, forbid 15f slow camera wobble instead of crisp `7f` `snap15hz` (`f1446` & `f1740`), forbid 2D character cards inside `SH013` `topDownInsert`, forbid `Phone3D` bloom blowout in `SH014`, and forbid any `f2069` mismatch with `SH001` `f0`.

### 4.2 Copy-Ready Per-Shot Negative Additions (`Global Base + Shot Tokens`)

| Shot | Frames | Ready-to-Append Shot-Specific Negative Tokens |
|---|---|---|
| **`SH001`** | `f0–f89` | `Global Base + closed eyes on frame 0, upright coffee cup, empty desk without fine slip, 3D cat mesh, laptop or book in hands, rara blocking desk` |
| **`SH002`** | `f90–f209` | `Global Base + coffee cup or red straw visible outside cardboard box, sliding feet during walk, bangUtoh holding laptop, arya holding book, camera clipping into lab monitors, Dutch roll tilted` |
| **`SH003`** | `f210–f329` | `Global Base + rara holding a microphone, rara shoulder or pointing hand blocking bangUtoh face, bangUtoh sliding after f270, coffee cup visible outside box, 180-degree axis flip` |
| **`SH004`** | `f330–f479` | `Global Base + 1-frame sprite flip or pop during turnaround, detached floating backpack, flat paper cutout silhouette, coffee cup visible outside box, camera clipping into lab PCs` |
| **`SH005`** | `f480–f569` | `Global Base + bangUtoh arms dropped hidden behind desk, arya standing behind desk occluded, coffee cup already on desk outside box, arya holding book` |
| **`SH006`** | `f570–f749` | `Global Base + arya looking at bangUtoh before f720, plastic specular gloss on coffee cup, red straw clipping through glasses, bangUtoh holding laptop` |
| **`SH007`** | `f750–f929` | `Global Base + cup floating above desk, cup already tipped over, bangUtoh hands hidden behind desk, arya touching cup, 2D HUD popup arrow` |
| **`SH008`** | `f930–f1079` | `Global Base + 3D furry cat model, collar or bell on grey tabby cat, cat paw touching or tipping cup yet, human faces blocking desktop, glossy plastic cup sheen` |
| **`SH009`** | `f1080–f1259` | `Global Base + bangUtoh hands dropped below desk lip, arya smiling or distracted, cup already tipped, camera creeping during dialogue hold, 3D cat mesh` |
| **`SH010`** | `f1260–f1439` | `Global Base + cup already spilled, cat paw still resting on desk at f1439, Dutch roll exceeding 8 degrees, handheld camera shake, 3D cat mesh` |
| **`SH011`** | `f1440–f1559` | `Global Base + Dutch roll still tilted, cup remaining upright after f1446, massive flooded coffee puddle covering whole floor, slow 15-frame sine wobble instead of crisp 7f snap15hz, arya laughing` |
| **`SH012`** | `f1560–f1739` | `Global Base + garbled or unreadable fine slip text, multiple fine slips, bangUtoh holding cardboard box yet, arya sitting down` |
| **`SH013`** | `f1740–f1799` | `Global Base + any 2D character billboard or cat card in overhead view, human hands or bodies inside top-down frame, fine slip floating above desk, overlapping props, unreadable or misspelled DENDA LAB Rp250.000 text, slow wobble instead of 7f snap15hz` |
| **`SH014`** | `f1800–f1919` | `Global Base + rara holding a microphone, Phone3D screen glowing with bloom blowout, Phone3D covering rara face or bangUtoh face, bangUtoh sliding across floor without planted steps, 180-degree screen side swap` |
| **`SH015`** | `f1920–f2069` | `Global Base + closed eyes at f2069 breaking f0 loop, Phone3D still held at f2069, DiegeticNote3D still lying on desk at f2069, camera position mismatched from [-0.05, 1.56, 2.20]` |

---

## 5. Thumbnail (`9:16` & `4:5`) Safe-Zone & Packaging Negatives

For `THUMBNAIL-DIRECTION.md` (`1080×1920` `9:16` and central `1080×1350` `4:5` crop):

| Thumbnail Risk | Failure Mode | Positive Prevention | Thumbnail Negative Tokens |
|---|---|---|---|
| **Platform UI Collision** | Headline, badges, or faces placed at `x >= 920 px`, `9:16 y < 295 px`, or `9:16 y > 1630 px` (`4:5 y > 1345 px`) | `"Place all 5 graphic elements, faces, and hero desk props strictly inside 9:16 y = 295..1630 px (4:5 y = 10..1345 px) and x < 920 px"` | `text covered by right-side like/comment UI icons, badges below y=1630 px, headline cropped by 4:5 top edge, subject cut off outside safe zone` |
| **Missing 5 Mandatory Elements** | Omitting yellow headline, white pill badge, glowing highlight + curved arrow, bottom red badge, or crossed-out red contrast badge | `"Include all 5 R3 graphic layers clearly separated without overlapping key eyes or the tipped cup"` | `missing yellow stacked headline, missing white pill badge, missing curved yellow arrow, missing crossed-out contrast badge, badges overlapping faces` |
| **Floating Cutout Collage** | Detaching `DrinkCup3D`, `KardusMie3D`, or `Mpus Abu` in mid-air without `KP2_LectDesk` or `KP2_Floor` grounding | `"Ground Bang Utoh & Mas Arya on KP2_Floor (y = 0), Mpus Abu & tipped cup on KP2_LectDesk (y = 0.76)"` | `floating coffee cup in empty air, floating disembodied cat head, floating coins or sparkles, sticker-collage cut-and-paste background` |
| **Packaging Policy Violations** | Emojis, episode numbers (`EP08`, `#1`, `Part 1`), voting CTAs, or duplicated title/thumbnail wording | `"ZERO emojis, ZERO episode numbers, ZERO voting CTAs, distinct Shorts title vs thumbnail text"` | `emojis in headline or badge, episode number badge, voting prompt A or B, exact duplicate wording of video title` |
