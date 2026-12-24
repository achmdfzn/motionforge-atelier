# SHOWRUNNER MASTER PROMPT & PACKAGE TEMPLATES — MOTIONFORGE ATELIER

> Copy-ready prompts and templates for the skill `showrunner-direction` (`.claude/skills/showrunner-direction/SKILL.md`).
> Camera rules and the per-shot camera template are in `docs/SHOWRUNNER_CAMERA_BIBLE.md`; they are not repeated here.
> Owner: showrunner. Prompt-only: nothing here writes code, renders, or exports.

Contents: §1 master prompt (layer A) · §2 layer templates B, C, E, F, G, H · §3 skeleton of the 16-document package ·
§4 continuity ledger · §5 negative prompt library · §6 prompt quality report · §7 worked shot example.

---

## 1. Layer A — Showrunner master prompt (copy-ready)

Fill the `{…}` fields from the approved documents. Delete lines that do not apply rather than leaving them vague.

```text
ROLE
You are the Showrunner and Cinematography Director for an ORIGINAL animated {Short 9:16 | Episode 16:9}
in the MotionForge Atelier universe ({Bang Utoh · Kampung Rawa Sari RT 04 | other approved universe}).
Deliver production prompts only: no code, no render, no export.

FORMAT
{1080×1920 | 1920×1080}, 30 fps. Target {N} s (= {N×30} frames, a multiple of 90 for a seamless loop).
Durations are {measured from voice/words.json | estimated at 3.5–3.8 words/s}.

STORY
Working title: {title}. Genre: {genre}. Audience: {who, what they already know}.
Premise: {one sentence}. Central question: {question}. Takeaway: {one sentence}.
Conflict: {who wants what, what stands in the way}. Perspective: {whose view}.
Emotional journey: {start → turn → end}. Ending intention: {button / loop callback / CTA}.
Beats: Hook {what the viewer sees in the first second} → Promise → Setup → Escalation ×{n} → Payoff → Button.

CHARACTERS (from 04-character-bible)
{CH-key}: silhouette {…}, costume signifier {…}, palette {…}, prop {…}, expression range {…}, movement limits {…}.
Characters are single whole 2.5D volumetric silhouettes in a 3D world (cats always 2D). They move across the ground
only by walking, touch real 3D props, and sit on real seats.

WORLD (from 05-environment-bible)
Location {LOC-…}: map {entry side, action route, landmarks visible from several angles}.
Foreground {…}. Midground action plane {…}. Background {…}. Time of day {…}.

LOOK (from 06-visual-style-bible)
Soft-lit matte 3D world, no plastic sheen, thin world ink, bold character ink.
Story colour: {one hue and what it means}. Neutral base: {…}.
Key light: {source, direction, colour, softness}. Shadows fall {direction}. Light changes only on hard cuts.
No 2D HUD. Information is shown on diegetic 3D props. Subtitles only in the studio subtitle band.

CAMERA (from 07-camera-bible)
Every shot is Start → Travel → Land → Hold with one primary move and a stated reason.
Dialogue keeps the 180° axis. Orbits are declared moves. Overhead inserts are for 3D props only.
Holds stay alive through acting, props, or effects. No slow zoom just to fill a hold.
Transitions: {portal / match / dissolve / cut / whip} chosen by spatial or story logic.

MOTION
One readable pose per beat. Reactions land 0–3 frames before the trigger word. Impacts: anticipation → hit → settle.
No sliding feet, no morphing, no flicker.

SOUND
Each cue is tied to a visible action. Ambience by location. Music supports the emotional curve. No random whooshes.

CONTINUITY
Follow 14-continuity-ledger. Do not change identity, costume, proportion, prop placement, light direction,
or screen direction without an explicit story reason.

DELIVER
Sequence → scene → shot prompts (camera bible §10 template), image prompts, image-to-video prompts,
continuity notes, shot-specific negatives, and a prompt quality report. Mark every assumption.
```

---

## 2. Layer templates

### B — Sequence prompt
```text
SEQUENCE {SEQ01} — {name}
Story objective: {what the audience knows/feels at the end that it did not at the start}
Beats covered: {from 03}
Locations: {LOC-…} · Time of day: {…} · Story colour use: {…}
Visual objective: {e.g. "geography first, then narrow to the counter"}
Camera arc across the sequence: {e.g. wide observe → follow → push to the decisive prop}
Rhythm: {calm / escalating / release} · Entry transition: {…} · Exit transition: {…}
Continuity locks: {characters, props, and light that must persist}
```

### C — Scene prompt
```text
SCENE {SC01} in {SEQ01} — {location LOC-…}
Spatial map: {entry side, route, landmark positions, camera-safe zones}
Blocking: {who stands where, facing, eyeline, distance between them; entrances/exits}
Action: {physical sequence of events}
Foreground / midground / background: {…}
Lighting: {source, direction, colour, softness, shadow direction, practicals}
Atmosphere: {only what the story needs: steam from a pot, dusk haze…}
Sound bed: {ambience + key foley}
Shots in this scene: {SH001…SH00n}
```

### D — Shot prompt
Use `docs/SHOWRUNNER_CAMERA_BIBLE.md` §10 exactly.

### E — Image generation prompt (key frame)
```text
[SUBJECT] {who, pose, expression, hand/prop contact}
[COMPOSITION] {shot size, angle, camera height, subject placement in the 9:16 frame, headroom, safe zones}
[CHARACTER DESIGN] {silhouette, costume signifier, palette, outline weight — from 04}
[ENVIRONMENT] {location, foreground, midground, background, landmarks — from 05}
[LIGHTING] {key source and direction, fill level, shadow direction and softness, time of day}
[MATERIALS] {matte surfaces, no gloss, texture scale}
[DEPTH] {layer separation, depth of field, atmospheric fade}
[COLOR] {story colour placement vs neutral base}
[STYLE CONSISTENCY] {whole 2.5D character silhouette in a soft-lit 3D world; same as SH{prev}}
[TEXT] {none, or diegetic text on a 3D prop with exact wording}
[NEGATIVE] {shot-specific items from §5}
```

### F — Image-to-video prompt
```text
START STATE: {the layer-E frame, restated in one line}
SUBJECT ACTION: {timed sequence: 0–{t1}s …, {t1}–{t2}s …}
CAMERA ACTION: {one primary move, Start → Travel → Land → Hold, speed character}
ENVIRONMENTAL MOTION: {steam, leaves, screen flicker: only what is motivated}
MOTION INTENSITY: {subtle / moderate / strong} · DURATION: {s, measured or estimated}
END STATE: {final pose and framing, matches the next shot's start or cut point}
CONTINUITY: {identity, costume, prop, light direction, screen direction locks}
NEGATIVE: {morphing, sliding feet, extra limbs, camera drift after landing, …}
```

### G — Continuity prompt (between two shots)
```text
FROM {SH00n} TO {SH00n+1}
Keep: identity {…}, costume {…}, proportions {…}, prop positions {…}, light direction {…},
      time of day {…}, screen direction {subject on screen-left facing right}, axis side {…}
Allowed change: {only what the story moves on}
Match element: {action / shape / direction / sound}
Camera logic: {where the camera ended → where it starts; cut or continuous}
```

### H — Revision prompt (one shot only)
```text
REVISE {SH00n} ONLY
Unchanged: {everything not listed below, with explicit locks}
Modify: {exact parameter, old → new}
Remove: {element}
Improve: {measurable target, e.g. "face fully clear of the subtitle band"}
Reason: {QA finding or user note}
Downstream check: {shots whose continuity this touches}
```

---

## 3. The 16-document package — skeletons

Path: `productions/<slug>/direction/NN-name.md` (or `prompts/packages/<slug>/` when there is no production yet).

1. **01-creative-brief.md** — title, platform/format, audience, objective, takeaway, premise, angle, duration envelope,
   tone, CTA, facts needing sources, constraints, available assets, rights. Link `brief.md`; add only what is missing.
2. **02-showrunner-treatment.md** — logline, story/visual/cinematic identity (master task §04 A–C), emotional arc,
   originality note (what was taken as a principle and what was invented).
3. **03-story-architecture.md** — beat table: `Beat | Time (est./measured) | Narration intent | Visual proof | Change from
   the previous beat`, plus sequence and scene hierarchy.
4. **04-character-bible.md** — one card per character: preset key, silhouette, proportions, costume, palette,
   accessories, expression range, pose vocabulary, movement limits, voice, never-change list.
5. **05-environment-bible.md** — one card per location: set + spots, verbal top-down map, entry direction, routes,
   landmarks, foreground/mid/background, materials, light by time of day, camera-safe zones.
6. **06-visual-style-bible.md** — palette (base + story colour), materials, outline policy, depth/DOF, lighting
   philosophy, composition principles, motion philosophy, typography (diegetic only), exclusions.
7. **07-camera-bible.md** — the production's camera profile: which moves are used and why, rhythm per sequence,
   axis plan, transition plan, any measured reference tendencies adopted (with source). Points to the studio camera
   bible for vocabulary.
8. **08-sequence-breakdown.md** — layer B per sequence.
9. **09-scene-breakdown.md** — layer C per scene.
10. **10-shot-list.md** — table: `Shot | Seq/Scene | Purpose | Duration | Size | Angle | Move | Transition | Key prop | Sound`.
11. **11-shot-prompts.md** — layer D (full camera template) per shot.
12. **12-image-prompts.md** — layer E per key frame (usually one per shot; two for long moves: start and land).
13. **13-image-to-video-prompts.md** — layer F per shot.
14. **14-continuity-ledger.md** — §4.
15. **15-negative-prompt-library.md** — §5, trimmed to the failures this production is exposed to, plus per-shot additions.
16. **16-prompt-quality-report.md** — §6.

---

## 4. Continuity ledger template

```markdown
### Characters
| ID | Face/head | Proportions | Silhouette | Costume | Accessories | Colours | Expression range | First shot | Locks |
|---|---|---|---|---|---|---|---|---|---|

### Environment
| LOC | Geography | Architecture | Objects & positions | Landmarks | Light direction | Time of day | Palette |
|---|---|---|---|---|---|---|---|

### Camera
| Shot | Axis side | Subject screen position | Camera height vs subject | Move direction | Perspective | Ends on |
|---|---|---|---|---|---|---|

### Motion
| Shot | Start pose | End pose | Movement direction | Velocity relation to previous shot | Prop in hand |
|---|---|---|---|---|---|

### Checks (Pass / Issue / Unverified)
| From → To | Identity | Costume | Props | Light | Screen direction | Axis | Notes |
|---|---|---|---|---|---|---|---|
```

---

## 5. Negative prompt library

Negatives back up precise positive instructions; they never replace them. Pick the relevant lines per shot and add
shot-specific ones.

| Group | Failure | Positive instruction that prevents it |
|---|---|---|
| Identity | face, hair, or costume changes between shots; extra or missing accessories | restate the character card's lock list in every shot |
| Proportion | head/body ratio drift; limbs lengthening | name the preset and "same proportions as SH{prev}" |
| Contact | floating characters; feet sliding; hands passing through props | "both feet planted on the floor; hand closes on the 3D handle" |
| Hands | fingers, knuckles, lumpy fists, a gap between hand and prop | "each hand is one plain round outlined ball, no fingers, overlapping the edge of the prop" |
| Interaction | prop teleports between hands; duplicated props | name the prop's position at the start and end of the shot |
| Camera | unmotivated move; random zoom; drift after landing; uncontrolled shake | one named move with a landing and a hold |
| Perspective | warped horizon; inconsistent vanishing points; fisheye on characters | state the perspective character and horizon policy |
| Depth | foreground covering the face; depth planes swapping | name the foreground occluder and what it must clear |
| Lighting | light direction flipping between wide and close-up; glossy plastic surfaces; overbloom | state the key source, direction, and matte surfaces |
| Decoration | random particles, lens flares, or props with no story job | list only motivated environmental motion |
| Text | floating 2D labels or HUD boxes; garbled sign text | diegetic text on a named 3D prop with exact wording |
| Motion | morphing; flicker; jitter; 1-frame pops | "on-model throughout; holds carry subtle acting" |
| Composition | key face inside the subtitle band; crops at a critical beat | name the safe zone and what must not be cropped |
| Transition | unmotivated whip or wipe; jump cut with no new information | name the match element or the reason for the cut |
| Originality | reference characters, caption style, or signature shots | original cast and composition only |

Generic negative line (append to every image or video prompt, then add shot-specific ones):
`inconsistent proportions, identity drift, floating feet, sliding feet, hands clipping props, duplicated objects,
morphing, flicker, glossy plastic surfaces, unmotivated camera movement, random zoom, camera drift after landing,
2D HUD boxes, garbled text, cropped face at key beat, extra limbs, fingers, knuckles`

---

## 6. Prompt quality report template

```markdown
# Prompt quality report — {slug} — {date}

| # | Check | Result (Pass / Fail / Unverified) | Evidence (shot IDs, doc) | Fix |
|---|---|---|---|---|
| 1 | Story understandable in one sentence | | | |
| 2 | Hook creates a specific reason to continue | | | |
| 3 | Every scene has a purpose | | | |
| 4 | Every shot has a narrative objective | | | |
| 5 | Camera movement motivated | | | |
| 6 | Camera start and end states clear | | | |
| 7 | Blocking understandable | | | |
| 8 | Spatial depth consistent | | | |
| 9 | Lighting intentional and continuous | | | |
| 10 | Visual style consistent | | | |
| 11 | Transitions motivated | | | |
| 12 | Character details consistent (ledger) | | | |
| 13 | Prompts specific enough to reproduce | | | |
| 14 | No contradictory instructions | | | |
| 15 | Original (no reference content copied) | | | |
| 16 | Measured vs assumed separated; unknowns listed | | | |
| 17 | Scope: text only, no code/render/commit | | | |

Locked: … · Flexible: … · Assumed: … · Unknown: … · Sources still needed: …
```

---

## 7. Worked shot example (illustrative; not part of any approved episode)

Shows the level of detail expected. Spot names and heights come from `engine/sets/WarkopSet.tsx`.

```text
SHOT ID: SH004            SEQUENCE: SEQ01            SCENE: SC02 (LOC-warkop-counter)
STORY PURPOSE: Prove the jar is empty before Bang Utoh says so, so the line lands as confirmation.
DURATION: 2.4 s (estimated; replace with words.json timing)

SHOT SIZE: MS → INS          CAMERA ANGLE: eye-level → high angle
CAMERA HEIGHT: Bang Utoh's chest height (~1.2 m) rising to ~0.5 m above the counter top (counter top y = 0.97 m)
CAMERA ORIENTATION: toward the kerupuk jar on the counter, frame-right of Bang Utoh

CAMERA START: in front of the counter, Bang Utoh centre-left, jar centre-right, both readable
CAMERA END: above and slightly in front of the jar, looking down ~60°, jar fills the centre third
CAMERA MOVEMENT: measured move-and-settle toward and above the jar (one move)
MOVEMENT DIRECTION: forward and up, ending tilted down
MOVEMENT SPEED: measured; ACCELERATION: soft start on his reach; DECELERATION: soft landing as the lid lifts

LENS / PERSPECTIVE: natural perspective, no wide-angle distortion on the face
FOCUS TARGET: Bang Utoh's face → jar mouth           DEPTH OF FIELD: moderate; the back wall softens at the landing

SUBJECT POSITION: Bang Utoh at the counter's customer side, screen-left, facing screen-right toward the jar
SUBJECT ORIENTATION: three-quarter front, head tilted to the jar
SUBJECT ACTION: right hand lifts the lid; eyebrows rise one beat after the lid clears the rim
SUBJECT MOVEMENT: none across the floor; upper body leans in

FOREGROUND: counter edge at the bottom of frame (never above the jar's base)
MIDGROUND: Bang Utoh and the jar          BACKGROUND: warkop shelves, soft
PARALLAX: counter edge moves faster than the shelves during the rise
OCCLUSION: none on face or jar; the lid must not cover his eyes at the start
LIGHTING: noon key from the street side (screen-left), soft; the jar's shadow falls screen-right on the counter
COLOR: neutral warkop wood; the story colour appears only on the jar label

ENVIRONMENTAL MOTION: faint steam from the kettle behind the counter (already established in SH002)
SECONDARY MOTION: blink on the lid lift
MOTION RESTRICTIONS: no camera drift after the landing; no feet movement

STARTING COMPOSITION: MS, Bang Utoh upper body + jar, headroom clear of the top safe line
ENDING COMPOSITION: overhead-ish insert of the empty jar interior; his hand holding the lid enters frame-left

AUDIO CUE: ceramic lid scrape on the lift; a short empty-glass tap as the camera lands
TRANSITION IN: cut from SH003 (WS) on his first step to the counter
TRANSITION OUT: hard cut to his reaction MCU (SH005) on the trigger word

CONTINUITY REQUIREMENTS: same jar position as SH002; lid in the right hand; noon light direction unchanged
GENERATION PROMPT: (layer E/F prompts derived from the fields above)
NEGATIVE PROMPT: generic line + "kerupuk visible inside the jar, lid floating, camera rotating after landing"
```

Note: the overhead landing frames the 3D jar, not the 2D character card. That matches the studio rule for overhead
inserts.
