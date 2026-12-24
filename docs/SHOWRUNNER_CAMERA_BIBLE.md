# SHOWRUNNER CAMERA BIBLE — MOTIONFORGE ATELIER

> This is a **prompt-writing standard**: how MotionForge describes a camera to a creative, storyboard, image, or video
> agent. It is not a camera engine. The engine (`engine/core/camera.ts`, `<CameraRig />`) and its data (`shots.ts`)
> belong to the cinematographer and the skill `atelier-shot-plan`. This bible ends at a handoff table (§13).
> Owner: showrunner. Used by: skill `showrunner-direction`. Evidence base: `references/reports/showrunner-reference-analysis.md`
> and `references/reports/motion.md`.

## 1. Camera is a storytelling instrument

A camera move must answer at least one of these questions:
- What should the viewer notice now?
- What hidden information should be revealed?
- What relationship between subject and environment should become clear?
- Whose perspective are we in?
- What scale, danger, intimacy, speed, or consequence should the audience feel?

If the move answers none of them, remove it, or make it a locked-off hold where the subject does the work.

## 2. The camera phrase: Start → Travel → Land → Hold

- **Start:** where the camera is, what it sees, and what anchors the composition.
- **Travel:** how it moves in relation to the subject and the set (path, direction, speed character).
- **Land:** the final composition and the information that has just become readable.
- **Hold:** what action, expression, prop, VFX, or narration beat must register before the next move.

A hold is not a frozen frame. In the reference, holds carry subject action, a prop entering, or an escalating effect
(`showrunner-reference-analysis.md` R-10, R-15, R-27). MotionForge's G3 rule agrees: no fully frozen frame over 12 f.

## 3. Vocabulary

### 3.1 Shot size

| Code | Name | Use it to show | 9:16 note |
|---|---|---|---|
| EWS | Extreme wide | Geography, scale, isolation | Use height: sky, towers, depth corridors |
| WS | Wide | Full-body action, spatial relationships | Full figure in the upper two-thirds |
| FS | Full shot | One full figure and its contact with the floor | Feet must stay in frame |
| MWS | Medium wide | Two or three people interacting, knees up | Common dialogue master |
| MS | Medium | Body language and hands | Hands and prop both in frame |
| MCU | Medium close-up | Expression plus gesture | Face stays clear of the subtitle band |
| CU | Close-up | Expression, or one meaningful object action | Must grow out of an established wide |
| ECU | Extreme close-up | A tiny mechanism or a decisive detail | Keep one context anchor (hand, edge, sound) |
| OTS | Over-the-shoulder | Who is looking at whom | Foreground shoulder must not cover the face |
| INS | Insert | A prop or a mechanism | MotionForge: 3D props only |
| CUT | Cutaway | Parallel information | Must return to the main action |
| POV | Point of view | Experience a mechanism or route | Name the owner of the view |

### 3.2 Angle and height
Eye-level · Low angle · High angle · Bird's-eye · Worm's-eye · Overhead (top-down) · Dutch (rolled) · Three-quarter view ·
Profile · Front-facing · Rear view.

Give the camera height in subject terms ("at Bang Utoh's chest height", "1 m above the counter top"), or in world
metres when the set has a measured map (§5). Do not use eye-level for every shot, or low angle just to make things look
heroic. Use a Dutch angle only while instability lasts, then level the horizon again.

### 3.3 Movement, with its narrative purpose

| Movement | Narrative purpose | Detail the prompt must give |
|---|---|---|
| Static hold | Let an action, expression, or fact register; build tension | Why it stays still and what changes inside the frame |
| Slow push-in | Raise intimacy or tension; lead into a discovery | Start distance, final framing, speed character |
| Dolly-in / out | Approach or leave a subject physically | Path, what is revealed or concealed |
| Tracking / side tracking | Keep a moving subject composed while the world passes | Direction, screen position held, foreground layer |
| Follow / lead camera | Follow from behind, or lead from in front, a moving subject | Lead/follow distance, speed match, obstacles |
| Orbit / arc | Show sides of a subject or the relationship between two subjects | Orbit centre, arc direction, degrees, parallax |
| Crane up / down | Reveal scale or geography; descend into the action | Start and end height, tilt relationship, landing |
| Pedestal up / down | Vertical travel with the lens level | Vertical distance, what enters or leaves frame |
| Tilt up / down | Vertical reveal from a fixed position | Start and end angle, horizon behaviour |
| Pan left / right | Redirect attention across an established space | Start and end target, trigger |
| Truck left / right | Lateral travel with layered parallax | Direction, layer speeds |
| Whip pan | Motivated fast reorientation or a transition | Trigger, direction, blur policy, landing target |
| Snap zoom | Comic or shock emphasis, at most once per sequence | Start and end framing, speed |
| Rack / pull focus | Move attention between depth planes | Near target, far target, timing |
| Parallax move | Depth through different layer speeds | Which layers, relative speed |
| Reveal move | Uncover information behind an occluder | What hides it, what is revealed |
| Portal move | Travel through a door, window, or screen into the next space | The frame, and the space behind it |
| Match-movement transition | Join two shots by shape, direction, or action | The matching element in both shots |

## 4. Complete camera specification (20 points)

Every shot prompt states:
1. Camera start position
2. Camera end position
3. Camera angle
4. Camera height
5. Camera orientation (what it looks at)
6. Subject distance
7. Movement type
8. Movement direction
9. Movement speed (slow drift, measured, brisk, abrupt-motivated)
10. Acceleration
11. Deceleration and landing behaviour
12. Starting framing
13. Ending framing
14. Focus target
15. Depth of field (deep / moderate / shallow, plus what is soft)
16. Perspective / lens character (§5)
17. Foreground movement
18. Background movement
19. Subject-to-camera relationship (lead, follow, orbit, reveal, pass-through, observe)
20. Camera stability (locked, smooth glide, controlled impact shake) and the transition to the next shot

## 5. Perspective, lens, and coordinates

- **Describe perspective first:** *wide and immersive* (strong depth; watch edge distortion on characters), *natural*
  (balanced proportions), or *compressed* (isolates the subject, stacks distant layers).
- **Do not invent focal lengths or distances from a still.** Reference video has no lens metadata (`Unknown`).
- **MotionForge does have a real 3D camera.** When a production has measured set positions (`productions/<slug>/set.tsx`,
  `*_SPOTS`, `public/sets/*.boxes.json`), a shot prompt may give numeric poses in the engine's convention:
  - world **metres**, **Y up**, ground at `y = 0`;
  - `pos: [x, y, z]`, `look: [x, y, z]`, vertical `fov` in degrees, `roll` in **degrees** (`CamPose` in `engine/core/camera.ts`; `CameraRig` applies `rotateZ(roll·π/180)`);
  - name the spot the number came from (for example `WARKOP_SPOTS.laptopTable`). If the number is not taken from the set,
    write it as relative ("1.2 m in front of the counter, at chest height") and mark it as *proposed*.
- For flat 2D reference layers, give layer separation and parallax strength in relative terms only.

## 6. Rhythm: tendency, not quota

- Enter on a motivated move, or on action that is already moving.
- Resolve every move into a readable landing before the next beat.
- Let the action, expression, prop, or effect complete the beat.
- Continue from the established geography.
- Vary the rhythm when the story intensity changes.

**Prompts do not prescribe percentages or fixed shot lengths.** Measured reference tendencies exist and belong to
implementation calibration in `shots.ts`:
- R01: ≈28 camera units in 65.3 s, mean ≈2.3 s (`showrunner-reference-analysis.md`, coarse).
- 20 shorts: median move ≈23 f symmetric ease-in-out; impact shake 6–8 f; ≈0.45 whips per minute (`motion.md`).

A prompt may say "a measured, symmetric glide of about a second that lands on X". The exact frames come from the
cinematographer.

Once `shots.ts` exists, `npm run camstats -- <slug>` measures the implemented camera against those reference tendencies
(skill `atelier-shot-plan`, "Camera Rhythm Check"). The showrunner reads its OK / LOW / HIGH table at G3. The numbers
never go back into the prompt as quotas.

## 7. Environment and parallax

A moving camera needs a world to move through. Define:
- foreground anchors that may pass near the lens, and what they must never cover (face, hand, prop, subtitle band);
- the midground action plane;
- distant silhouettes and atmospheric layers;
- landmarks that stay visible across angles (MotionForge examples: warkop counter, RT 04 gate, kost door);
- physical guides (road, gutter, wall, stairs, counter edge);
- where the camera can travel without passing through geometry (checked later by `engine/core/spatial.ts`).

## 8. Character height and blocking continuity

When a character is the emotional anchor, define: camera height relative to them, facing and eyeline, foot contact and
weight, screen position held during follow shots, object contact through a complete action, and what must not be
cropped at the critical beat (head, hands, feet, prop).

MotionForge specifics the prompt must respect:
- Dialogue cuts keep the **180° axis**. A continuous orbit around a character is a separate, declared move (360° turn).
- Characters move across the ground only by walking. No sliding while standing.
- A character behind a counter shows upper chest, shoulders, and hands above the counter top.
- Overhead inserts are for **3D props only**, never for a 2D character card.

## 9. Transition design

Choose by spatial or story logic, and explain the visual connection every time:
- a continuous move through an occluder or a portal (door, window, screen);
- a match cut on shape, direction, or action;
- a short dissolve for a time or space jump (reference: day → night, R-21 → R-22);
- a hard cut for a new information unit or an impact;
- a whip only when energy or direction justifies it.

Studio transition set: `cut`, `dissolve`, `wipe`, `flash` (lengths owned by the cinematographer). Light and DOF change
only on hard cuts.

## 10. Camera prompt template (mandatory for every shot)

```text
SHOT ID:                SEQUENCE:              SCENE:
STORY PURPOSE:          DURATION: (measured from VO / estimated — say which)

SHOT SIZE:              CAMERA ANGLE:          CAMERA HEIGHT:          CAMERA ORIENTATION:

CAMERA START:
CAMERA END:
CAMERA MOVEMENT:        MOVEMENT DIRECTION:    MOVEMENT SPEED:
ACCELERATION:           DECELERATION:

LENS / PERSPECTIVE:     FOCUS TARGET:          DEPTH OF FIELD:

SUBJECT POSITION:       SUBJECT ORIENTATION:
SUBJECT ACTION:         SUBJECT MOVEMENT:

FOREGROUND:             MIDGROUND:             BACKGROUND:
PARALLAX:               OCCLUSION:
LIGHTING:               COLOR:

ENVIRONMENTAL MOTION:   SECONDARY MOTION:      MOTION RESTRICTIONS:

STARTING COMPOSITION:
ENDING COMPOSITION:

AUDIO CUE:              TRANSITION IN:         TRANSITION OUT:

CONTINUITY REQUIREMENTS:
GENERATION PROMPT:
NEGATIVE PROMPT:
```

A short storyboard card, for rows inside a shot list:

```text
CAMERA: Start · Size/angle · Perspective · Primary move · Subject relationship · Travel path · Speed/easing ·
        Landing · Hold · Focus · Foreground/parallax · Horizon/roll · Transition · Continuity anchors · Avoid
```

## 11. Rules

- **One primary movement per shot.** A compound move (for example a crane out that ends in a tilt) needs a timing order
  and a reason.
- Start where the previous composition left the audience. No camera teleport without a cut.
- Track the subject's screen position and scale across the move.
- Keep at least one stable landmark visible in a complex environment.
- Prefer the subject moving toward, away from, or across the lens over needless camera jumps.
- Do not cut only because a sentence ends. Cut when the visual idea, action, location, or information unit changes.
- A close-up grows out of the established wide and returns to it when useful.
- Do not make every shot a push-in.
- No slow zoom on a dialogue hold just to "keep it alive" (studio rule: `DEFAULT_CREEP = 0`). A deliberate tension
  push is allowed and must be named as one.

## 12. Failure patterns to reject

- "Dynamic camera" with no path or destination.
- Random zooms on every narration line.
- The camera teleporting between neighbouring frames without an edit.
- An orbit that hides the action or breaks geography.
- Many short inserts that chop up one continuous action.
- A close-up that no longer belongs to the established wide.
- A hold where nothing changes and the narration is not carrying the beat.
- A foreground object covering a face, hand, prop, or the subtitle band.
- A tilted horizon that stays after the danger beat has passed.
- A moving camera whose background has no stable anchor.
- Mixing contradictory moves (push-in and pull-out in the same unit with no beat between them).

## 13. Handoff to implementation — Cinema Camera v4.5 (only when implementation is requested)

Showrunner prompts name the move. The cinematographer chooses the helper and the frame numbers (`CamPath = 'linear' | 'dolly' | 'whip' | 'orbit' | 'punch' | 'dive' | 'pullout'`, `DEFAULT_CREEP = 0`, `REF_PUSH_CREEP = 0.0014`, `handheld: 0`). This table helps the translation; it does not tell the prompt to name engine functions.

| Prompt move | Typical engine helper (`engine/core/camera.ts`) |
|---|---|
| Measured move and settle | `moveSettle` |
| Slow tension push | `CamKey.creepRate = REF_PUSH_CREEP` |
| Slow release (quiet pull-out hold) | `CamKey.creepRate = -REF_PUSH_CREEP` |
| Punch-in | `punchIn` |
| Dutch roll + tension push | `rollPush` (`3.5°–8°`, `18–22f`) |
| Lateral track following a stroke | `swipeTrack` |
| Pull-back reveal | `pullOutReveal` |
| Story dolly | `storyDolly` |
| Whip pan | `whipPan` |
| Orbit / arc | `orbitTo`, `orbitArc` (with the cast's continuous yaw) |
| Overhead prop insert | `topDownInsert` (3D props only) |
| Crane down from aerial | `craneDive` |
| Crane pull-out to aerial | `cranePullOut` (`60–90f`) |
| Crane between spaces | `craneTransition` |
| Portal push | `portalPush` |
| Stepped escalation | `steppedEscalate` (`stepGlide >= 12`) |
| Impact shake | `KICKS` + `kickOffset` (`snap15hz` / `harmonic` / `trauma` + `fovPunch`) |
| Static hold (no handheld float) | `handheld: 0` (per `motion.md` §2.1 L71) |

## 14. Source calibration note

Ricks Clips (@RicksClips3000) was used as a craft reference. On 2026-11-30 its Shorts page showed 220K subscribers and
150 videos (read in a browser; no video was watched or downloaded). The local file R01 and the 20 contact sheets match
that channel's explainer Shorts by subject (inferred, high). Community breakdowns of the channel are not official
specifications. The primary evidence for any camera profile is the supplied video and frames, analysed in
`references/reports/showrunner-reference-analysis.md`.
