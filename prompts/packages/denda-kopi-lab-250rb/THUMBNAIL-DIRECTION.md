# THUMBNAIL DIRECTION — `denda-kopi-lab-250rb`

> **Package:** `prompts/packages/denda-kopi-lab-250rb/` (Prompt-Only Deliverable)  
> **Formats:** **9:16 Vertical Master (`1080×1920 px`)** & **4:5 Feed Crop (`1080×1350 px`, central `y = 285..1635 px` crop)**  
> **Strict 4-Platform Safe Zone:** `9:16 y = 295..1630 px` (`4:5 local y = 10..1345 px`) and **`x < 920 px`** for ALL faces, hands, hero props, and graphic overlays.

---

## 1. Reference Availability & Styling Provenance (Redshift §10)

Per `showrunner-direction` §5 and Redshift §10, exact provenance is logged honestly without fabricating uninspected files:

| Reference Path | Disk Status | Usage Note |
|---|---|---|
| `prompts/packages/standalone-sandal-500rb-satpam/THUMBNAIL-DIRECTION.md` | **UNAVAILABLE** | Not present on disk (removed per studio cleanup policy). Not inspected. |
| `out/standalone-sandal-500rb-satpam/9x16.jpg` | **UNAVAILABLE** | Not present on disk (removed per studio cleanup policy). Not inspected. |
| `prompts/packages/standalone-angkat-galon-balai/THUMBNAIL-DIRECTION.md` | **UNAVAILABLE** | Not present on disk (removed per studio cleanup policy). Not inspected. |
| `ORIGINAL_REQUEST.md` (R3) & `SPEC.md` (§4.5) | **Verified** | Defines the 5 mandatory template elements and `y = 295..1630 px, x < 920 px` safe zone. |
| `CLAUDE.md` | **Verified** | Enforces 4-platform thumbnail safe zone (`y = 295..1630 px, x < 920 px`) and Atelier v4.0 look rules. |
| `productions/charlab/ShortsThumbnailsProduction.tsx` | **Verified** | Ground truth for gold headline gradient (`#FFF270 -> #FFD833 -> #F2A911`), `#21141C` heavy outline, pill callout badge styling, and `y = 285..1635` 4:5 central crop math (`y_4x5 = y_9x16 - 285 px`). |

---

## 2. Coordinate System & 4-Platform Safe-Zone Architecture

- **9:16 Master Canvas (`1080×1920 px`):** Used directly by YouTube Shorts, TikTok, Instagram Reels full-screen, and Facebook Reels full-screen.
- **4:5 Feed Crop (`1080×1350 px`):** Extracted from the vertical center band `y_9x16 ∈ [285, 1635]` (`x_4x5 = x_9x16`, **`y_4x5 = y_9x16 - 285 px`**). Used by Instagram Feed and Facebook Feed thumbnails.
- **3:4 Profile Grid (`1080×1440 px`):** Extracted from `y_9x16 ∈ [240, 1680]` — automatically safe when every graphic and subject stays inside `9:16 y = 295..1630 px`.
- **Reserved Platform UI Dead-Zones (MUST remain free of faces, hero props, and text):**
  - **Top Notch / Header (`9:16 y = 0..294 px` / `4:5 y = 0..9 px`):** Reserved for soft top vignette gradient (`#1B1018` `0.42 -> 0`) and upper ceiling/wall of `KampusSet` (`KP2_SignMain_Title` / `KP2_AC` background).
  - **Right Action-Button Column (`x = 920..1080 px`):** Reserved strictly for background lab wall / desk edge so TikTok, Reels, and Shorts right-edge icons never cover a face, badge, or hero prop.
  - **Bottom Caption / Button Zone (`9:16 y = 1631..1920 px` / `4:5 y = 1346..1350 px`):** Reserved for lower desk/floor framing and subtle `#180F16` bottom vignette (`0 -> 0.42`).

---

## 3. Master Layout Specification — All 5 Mandatory Elements (9:16 & 4:5)

Every coordinate below satisfies **`x < 920 px`** (max `x = 875 px`) and **`9:16 y ∈ [295, 1630]`** (`4:5 y ∈ [10, 1345]`):

### Element 1 — Bold Yellow Stacked Headline (2 Lines)
- **Exact Copy:**
  - Line 1: **`KOPI 12RB`**
  - Line 2: **`DENDA 250RB!`**
- **Colors & Stroke (`ShortsThumbnailsProduction.tsx`):**
  - Fill: Vertical linear gradient `#FFF270` (`0%`) → `#FFD833` (`48%`) → `#F2A911` (`100%`).
  - Outline: `#21141C`, `strokeWidth: 20 px`, `strokeLinejoin: round`, `paintOrder: stroke fill`.
  - Drop Shadow: `#180C14`, `dx: 0`, `dy: 8 px`, `stdDeviation: 3 px`, `opacity: 0.62`.
- **Typography:** `'Arial Black', 'Segoe UI Black', 'Impact', sans-serif`, `fontWeight: 900`, `fontSize: 106 px`, `letterSpacing: -1.2 px`, `textAnchor: middle` at `x = 460 px` (left-shifted from `540` so right edge clears `x = 900 px` comfortably).
- **Exact Bounding Box:**
  - **9:16 (`1080×1920`):** `x = 70..850 px`, `y = 340..520 px` (Line 1 baseline `y = 416 px`, Line 2 baseline `y = 512 px`).
  - **4:5 (`1080×1350`):** `x = 70..850 px`, `y = 55..235 px` (Line 1 baseline `y = 131 px`, Line 2 baseline `y = 227 px`).

### Element 2 — White Pill Callout Badge
- **Exact Copy:** **`GARA-GARA MPUS ABU`**
- **Colors & Styling:**
  - Pill Fill: `#FFFDF5` (warm crisp white).
  - Border: `#21141C`, `strokeWidth: 9 px`, full capsule radius (`rx = 37 px`, `ry = 37 px`).
  - Text Fill: `#7A131C` (deep crimson-maroon for maximum contrast at mobile feed size).
  - Drop Shadow: `#180C14`, `dx: 0`, `dy: 7 px`, `stdDeviation: 4.5 px`, `opacity: 0.52`.
- **Typography:** `'Arial Black', 'Segoe UI Black', 'Montserrat', sans-serif`, `fontWeight: 900`, `fontSize: 38 px`, `letterSpacing: 0.8 px`, `textAnchor: middle` at `x = 460 px`.
- **Exact Bounding Box:**
  - **9:16 (`1080×1920`):** `x = 170..750 px` (`width = 580 px`), `y = 536..610 px` (`height = 74 px`, text baseline `y = 586 px`).
  - **4:5 (`1080×1350`):** `x = 170..750 px`, `y = 251..325 px` (text baseline `y = 301 px`).

### Element 3 — Glowing Focal Highlight + Curved Yellow Arrow to Hero
- **Hero Focal Target:** `Mpus Abu` (`CH-abu`) raised right paw resting beside the tipped amber `DrinkCup3D` (`#E68A2E` + `#E5534B` red straw) on `KP2_LectDesk` (`y = 0.760 m` desk surface / `0.809 m` cup center).
- **Glowing Focal Highlight:**
  - Soft radial aura centered directly behind the tipped `DrinkCup3D` and `abu`'s paw at **`(x = 575 px, 9:16 y = 1095 px)`** (`4:5 y = 810 px`), outer radius `125 px` (`#FFE14D` at `55%` core opacity fading to `0%`), plus a crisp `4 px` `#FFF270` circular focal ring (`r = 82 px`) around the cup-and-paw contact point.
  - **Highlight 9:16 BBox:** `x = 450..700 px`, `y = 970..1220 px`.
  - **Highlight 4:5 BBox:** `x = 450..700 px`, `y = 685..935 px`.
- **Curved Yellow Arrow:**
  - Sweeps in a clean S-free concave arc from mid-left (`start: x = 215 px, 9:16 y = 655 px`) down and right through control point `(x = 195 px, 9:16 y = 935 px)` so the crisp triangular arrowhead terminates at **`(x = 485 px, 9:16 y = 1055 px)`** (`4:5 y = 770 px`), pointing directly at the tipped `DrinkCup3D` and `abu`'s paw without touching `CH-arya`'s face (`y <= 820 px`) or `DiegeticNote3D`.
  - Colors: `#FFF270 → #FFD833 → #F2A911` gradient fill, `#21141C` `10 px` outline, `#180C14` drop shadow (`dy: 6 px`).
  - **Arrow 9:16 BBox:** `x = 185..505 px`, `y = 645..1075 px`.
  - **Arrow 4:5 BBox:** `x = 185..505 px`, `y = 360..790 px`.

### Element 4 — Bottom Red Badge + Crossed-Out Red Contrast Badge
- **Badge 4A (Primary Penalty Badge — Top of Bottom Stack):**
  - **Exact Copy:** **`DENDA 250RB`**
  - **Colors & Styling:** `#D9383A → #B11F24` crimson fill, `#21141C` `8 px` border (`rx = 18 px`), `#FFFDF5` white bold text (`fontSize: 54 px`, `fontWeight: 900`) with `#21141C` `8 px` outline + `#180C14` shadow (`dy: 7 px`).
  - **9:16 BBox:** `x = 80..540 px` (`width = 460 px`), `y = 1365..1465 px` (`height = 100 px`, text baseline `y = 1434 px`).
  - **4:5 BBox:** `x = 80..540 px`, `y = 1080..1180 px` (text baseline `y = 1149 px`).
- **Badge 4B (Crossed-Out Contrast Badge — Bottom of Stack):**
  - **Exact Copy:** **`KOPI 12RB`** (struck diagonally by a bold red-and-ink X/slash)
  - **Colors & Styling:** Dark crimson pill `#5C161D` with `#D9383A` `7 px` border (`rx = 16 px`), muted warm-white text `#FFE8E8` (`fontSize: 42 px`, `fontWeight: 900`), crossed end-to-end by a `12 px` diagonal `#FF3B30` slash (`#21141C` `4 px` outer stroke) from `(98, 1562)` to `(392, 1498)` in 9:16 (`(98, 1277)` to `(392, 1213)` in 4:5).
  - **9:16 BBox:** `x = 80..410 px` (`width = 330 px`), `y = 1485..1575 px` (`height = 90 px`, text baseline `y = 1545 px`).
  - **4:5 BBox:** `x = 80..410 px`, `y = 1200..1290 px` (text baseline `y = 1260 px`).
- **Combined Stack Safe-Zone Check:** Entire stack sits inside `x = 80..540 px` (`< 900 px`) and `9:16 y = 1365..1575 px` (`< 1630 px`) / `4:5 y = 1080..1290 px` (`< 1345 px`).

### Element 5 — Grounded Characters & 3D Props (Zero Floating Objects)
All characters and props derive directly from the Episode Hook (`SH001`, `f0`) inside `KampusSet` (`indoorLight(LIGHTS.noon)`, `POST_HYBRID_25D`), with strict `NO_DEFAULT_PROP` compliance (zero laptops, zero books, zero microphones):

| Subject / Prop | 3D World Grounding (`KampusSet` m) | Visual Pose & Story Action | 9:16 Screen BBox (`x, y`) | 4:5 Local BBox (`x, y`) |
|---|---|---|---|---|
| **`CH-bangUtoh`** (`bangUtoh`, `1.96 m`) | Standing on `KP2_Floor` at `[2.55, 0.000, -1.60]` (`0.60 m` front of `KP2_LectDesk`, `y = 0` soles planted) | Wide-eyed `shock`, headphones popped slightly up (`hatPop: 1`), clutching empty `KardusMie3D` (`handY >= 0.95 m`, `rawZ` grounded) | `x: 560..875 px`<br>`y: 635..1350 px`<br>(face `(720, 745)`) | `x: 560..875 px`<br>`y: 350..1065 px`<br>(face `(720, 460)`) |
| **`CH-arya`** (`arya`, `1.96 m`) | Standing on `KP2_Floor` left of desk at `[1.45, 0.000, -2.35]` (`0.60 m` left of `KP2_LectDesk` `minX = 2.05`, `y = 0`) | Calm `smug`/deadpan, right arm raised (`armPose: 'hold'`, `handY >= 1.15 m`) holding `DiegeticNote3D` forward toward viewer | `x: 95..390 px`<br>`y: 650..1345 px`<br>(face `(235, 760)`) | `x: 95..390 px`<br>`y: 365..1060 px`<br>(face `(235, 475)`) |
| **`DiegeticNote3D`** (`0.34×0.21×0.008 m`) | Held in `CH-arya` right hand (`actorHandWorldPos` `rawZ`, no float) | Crisp white/crimson slip reading **`DENDA LAB: Rp250.000`** | `x: 295..445 px`<br>`y: 845..955 px` | `x: 295..445 px`<br>`y: 560..670 px` |
| **`CH-abu`** (`abu`, `0.56 m`, **2D Cat**) | Seated flush on `KP2_LectDesk` at `[2.36, 0.760, -2.65]` (`y = 0.760 m`, contact shadow `0.005 m`) | Silver-grey tabby, lime-gold eyes (`#b8d455`), no collar, smug/innocent expression with raised right paw (`pawRaise: 'right'`) poised beside cup | `x: 425..575 px`<br>`y: 925..1125 px` | `x: 425..575 px`<br>`y: 640..840 px` |
| **Tipped `DrinkCup3D`** (`#E68A2E` + `#E5534B`) | Resting on `KP2_LectDesk` at `[2.80, 0.809, -2.32]`, `rotZ = +1.45 rad` (`0.809 m` cup center resting on `y = 0.760 m` desk) | Vivid amber iced coffee cup lying on its side with red straw sticking out toward `abu`'s paw | `x: 530..640 px`<br>`y: 1055..1145 px` | `x: 530..640 px`<br>`y: 770..860 px` |
| **`BoxSign3D`** (`0.44×0.22×0.04 m`) | Resting upright on `KP2_LectDesk` back-right `[3.15, 0.870, -2.82]` (`minY = 0` on `y = 0.760 m`) | Crimson/white desktop plaque reading **`DILARANG MINUM / DENDA 250RB`** | `x: 615..785 px`<br>`y: 945..1045 px` | `x: 615..785 px`<br>`y: 660..760 px` |
| **`KardusMie3D`** (`0.34×0.25×0.24 m`) | Held with both hands by `CH-bangUtoh` (`actorHandWorldPos` `rawZ`, zero float) | Open-flapped cardboard noodle decoy box held tight against Bang Utoh's chest | `x: 615..810 px`<br>`y: 880..1045 px` | `x: 615..810 px`<br>`y: 595..760 px` |
| **`KP2_LectDesk`** (`KampusSet` oak desk) | Anchored on `KP2_Floor` (`x ∈ [2.05, 3.45], y ∈ [0, 0.80], z ∈ [-2.90, -2.20]`) | Soft-lit matte oak desk supporting `abu`, `DrinkCup3D`, and `BoxSign3D` | `x: 340..900 px`<br>`y: 1125..1360 px` | `x: 340..900 px`<br>`y: 840..1075 px` |

*(Optional Note: `CH-rara` is omitted from the primary thumbnail foreground to preserve feed-size silhouette clarity at 180 px width, keeping the composition strictly to 2 humans + 1 cat + 4 grounded story props.)*

---

## 4. Safe-Zone Pixel Audit Summary Table

| Element | 9:16 X Range (`< 920`) | 9:16 Y Range (`295..1630`) | 4:5 Local Y Range (`10..1345`) | Status |
|---|---|---|---|---|
| 1. Yellow Stacked Headline (`KOPI 12RB / DENDA 250RB!`) | `70..850 px` | `340..520 px` | `55..235 px` | **PASS** |
| 2. White Pill Callout (`GARA-GARA MPUS ABU`) | `170..750 px` | `536..610 px` | `251..325 px` | **PASS** |
| 3A. Glowing Focal Highlight (`abu` paw + `DrinkCup3D`) | `450..700 px` | `970..1220 px` | `685..935 px` | **PASS** |
| 3B. Curved Yellow Arrow | `185..505 px` | `645..1075 px` | `360..790 px` | **PASS** |
| 4A. Bottom Red Badge (`DENDA 250RB`) | `80..540 px` | `1365..1465 px` | `1080..1180 px` | **PASS** |
| 4B. Crossed-Out Contrast Badge (`KOPI 12RB`) | `80..410 px` | `1485..1575 px` | `1200..1290 px` | **PASS** |
| 5A. `CH-bangUtoh` + `KardusMie3D` | `560..875 px` | `635..1350 px` | `350..1065 px` | **PASS** |
| 5B. `CH-arya` + `DiegeticNote3D` | `95..445 px` | `650..1345 px` | `365..1060 px` | **PASS** |
| 5C. `CH-abu` + `DrinkCup3D` + `BoxSign3D` on `KP2_LectDesk` | `425..785 px` | `925..1145 px` | `640..860 px` | **PASS** |

---

## 5. Copy-Paste Image-Generation Prompts (9:16 & 4:5)

### 5.1 Master Thumbnail Image Prompt (9:16 `1080×1920`, Center-Safe for 4:5 `1080×1350` Crop)

```text
Vertical 9:16 animated key-art thumbnail (1080x1920, with all critical subjects and graphics strictly inside the central 4:5 band y=295..1630 px and x<920 px) in MotionForge Atelier v4.0 2.5D-in-3D style.
SCENE: Daytime Indonesian university computer lab (soft-lit matte 3D environment: warm ivory plaster walls, slate-grey lab PC monitors in soft background blur, pale whiteboard behind, natural matte oak lecturer desk across mid-lower frame, zero plastic specular shine, soft noon daylight from upper-left).
GROUNDED SUBJECTS (zero floating):
- On the right side (x=560..875, y=635..1350), young Indonesian male tech student (Bang Utoh: navy tech hoodie with cyan stripe, cyan-accent headphones popped slightly off messy black hair, tech glasses, white sneakers planted firmly on the floor) in wide-eyed comedic shock, clutching an open matte brown cardboard instant-noodle box tightly against his chest with both hands (NO laptop).
- On the left side (x=95..390, y=650..1345), calm deadpan Indonesian male lab assistant (Mas Arya: black peci with gold trim, navy/gold Kawung batik long-sleeve shirt, standing firmly on the floor to the left of the desk) holding up a crisp white-and-crimson paper fine slip reading "DENDA LAB: Rp250.000" (NO book).
- Grounded flush on top of the matte oak lecturer desk between them (x=425..575, y=925..1125), a clean 2D-illustrated silver-grey tabby cat with charcoal stripes, cream muzzle/paws, lime-gold eyes, and NO collar (Mpus Abu) sits innocently with its right paw raised right next to a tipped amber iced-coffee plastic cup with a red straw lying sideways on the oak desk surface (x=530..640, y=1055..1145), beside a small upright crimson-and-white desk sign reading "DILARANG MINUM / DENDA 250RB".
GRAPHIC OVERLAYS (bold, sharp vector finish, all within x<900 px and y=340..1575 px):
- Upper headline (y=340..520, centered at x=460): two stacked lines in heavy bold Impact/Arial Black gold gradient (#FFF270 to #F2A911) with thick dark plum-black (#21141C) outline and crisp drop shadow: "KOPI 12RB" over "DENDA 250RB!".
- Directly beneath headline (y=536..610, x=170..750): rounded white pill badge (#FFFDF5) with thick #21141C border and bold dark-crimson text "GARA-GARA MPUS ABU".
- Warm golden radial glow highlight around the tipped amber coffee cup and cat paw, with a thick curved bright-yellow arrow with #21141C outline sweeping down from left (x=215, y=655) to point directly at the tipped coffee cup and cat paw (x=485, y=1055).
- Bottom-left stacked badges (x=80..540, y=1365..1575): bold crimson rounded rectangle badge reading "DENDA 250RB" in white text above a smaller dark-crimson badge reading "KOPI 12RB" crossed out cleanly with a bold diagonal red-and-black slash.
Leave x>=920 px and top/bottom outer margins free of faces, props, and text so 4:5 (1080x1350) central crop keeps every element intact.
```

### 5.2 Dedicated 4:5 Adaptation Note (`1080×1350`)
When generating or cropping directly for **4:5 (`1080×1350`)**:
- Crop the 9:16 master cleanly at `y = 285..1635 px` (`x = 0..1080 px`), or prompt a `4:5` (`1080×1350`) frame using the exact `4:5` local coordinates from §3–§4 (`headline y = 55..235 px`, `pill y = 251..325 px`, `arrow y = 360..790 px`, `bottom badges y = 1080..1290 px`, `x < 920 px`).
- Because `Bang Utoh` and `Mas Arya` are framed from waist/mid-thigh up in the 4:5 crop (`y = 350..1065 px`) with `KP2_LectDesk` anchoring `Mpus Abu`, `DrinkCup3D`, and `BoxSign3D` (`y = 640..1075 px`), **zero heads, hands, props, or badges are clipped** in either aspect ratio.

### 5.3 Thumbnail Negative Prompt

```text
floating props, floating characters, disconnected hands, laptop, textbook, microphone, glossy plastic 3D materials, specular plastic shine, realistic 3D CGI cat, collar or bell on grey tabby cat, orange tabby cat, text outside x=920 px, text or faces in top 294 px or bottom 290 px of 9:16 frame, clipped headline, blurry or illegible typography, misspelled Rupiah numbers, extra limbs, duplicate characters, dark muddy shadows, watermarks, platform UI icons baked into image, emojis
```

---

## 6. Feed-Size Contrast & Readability Check (`180 px` Width Simulation)
- **Figure-Ground Separation:** Cool navy/batik wardrobes (`#24355c`, `#293d6a`) and warm-ivory lab background (`#d9d2c5`) separate sharply from the vivid `#FFF270` gold typography, `#E68A2E` amber coffee cup, and `#D9383A` crimson penalty badges.
- **Word Economy:** Headline uses **4 short tokens** (`KOPI 12RB / DENDA 250RB!`), pill uses **3 tokens** (`GARA-GARA MPUS ABU`), bottom stack uses **4 tokens** (`DENDA 250RB` / `KOPI 12RB`), keeping every glyph legible down to a `180 px` mobile feed tile.
