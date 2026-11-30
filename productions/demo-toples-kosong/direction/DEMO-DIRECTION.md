# Showrunner Direction — `demo-toples-kosong` (condensed demo package)

> Demo of the `showrunner-direction` workflow → engine → video. Condensed: one file instead of the 16-document package,
> because it covers one shot plus a one-second button. Gates were compressed at the user's request (2026-11-30).
> Before the render, framing was checked by eye on stills (f0, 30, 45, 75, 104, 155/160). The automated
> `engine/core/spatial.ts` checks were not run for this demo.
>
> **Changes after the stills (layer H):** the start camera moved back and right (pos [0.05, 1.40, 2.20], look
> [-0.45, 1.15, -1.00], fov 36) so the jar is not cropped at the right edge. The landing moved to [-0.20, 1.85, -0.68]
> so the path passes to the right of Bang Utoh's head. SH005 was widened (pos [-0.45, 1.60, 1.05], look
> [-0.62, 1.48, -0.80], fov 40) so the raised arms and the lid fit in frame.

> **Revision v2 (layer H, rhythm matched to the reference):** the camera now moves in about 50% of frames, up from 30%.
> - **Open:** wide on the whole warkop, with the reference's gentle push (`REF_PUSH_CREEP`, 0.14%/f) from f0.
> - **Move:** one 26 f move (f50–76), down from 54 f.
> - **Insert:** near top-down (~77°, fov 30), with the counter edge out of frame. Hold f76–112 with a gentle push.
> - **Reaction:** a hard cut back to Bang Utoh at f112, then a 3-step stepped push-in (f112 → f129 → f146) with the face
>   escalating skeptical → nervous → shock. The `snap15hz` kick and the snap SFX land at f146, when the camera stops.
> - **SFX:** retimed to lid f40, landing f77, cricket f84, impact f146.
> - SH004/SH005 below describe v1, kept for comparison. The values in force are in `shots.ts`.

> **Revision v3 (layer H, measured with `npm run camstats`):** 7 of 9 banded metrics are now inside the reference
> band, up from 2.
> - **Open:** a slow 46 f truck-in instead of a hold.
> - **Cut:** the 4 m reframe to the jar became a hard cut on action (f50) to a high three-quarter angle, then one
>   symmetric 30 f glide to a centred top-down insert (f80, SFX moved to f80).
> - **Reaction:** the push steps use 16 f `dolly` glides instead of 7 f `punch`. The camera resumes a gentle push 8 f
>   after the hit.
> - **Result:** move peak 20 px/f (was 71–101), attack/release 7/6 f (was 3/2), longest dead-still hold 8 f (was 33).
> - **Still outside the band:** drift 48 % (ref 4–38) and median speed 1.1 px/f (ref 1.3–12.9), because the holds use a
>   gentle push rather than continuous travel.

## 01 · Creative brief
- **Format:** 9:16, 1080×1920, 30 fps, **180 frames (6.0 s)**, a multiple of 90. Not a loop.
- **Takeaway:** Bang Utoh learns, before he says anything, that the warkop's kerupuk jar is empty.
- **Audio:** synthetic SFX + warkop ambience only (no VO, so no subtitles). Durations are measured in frames, not estimated
  from words.
- **Original content:** RT 04 universe, preset `bangUtoh`, set `warkop.glb`. Nothing is taken from the reference videos.

## 04 · Character card — `CH-bangUtoh`
Preset `bangUtoh`, height 1.96 m (studio scale), default costume. Starts neutral, then `skeptical`, then `shock`.
Feet stay planted the whole time (no XZ movement). The lid travels from the jar to his right hand and stays there.

## 05 · Environment card — `LOC-warkop-counter`
- Counter top **y = 0.97 m**, front edge **z = −1.09**.
- The built-in jar (`WK_KerupukJar`, `WK_KerupukLid`, `WK_Kerupuk_1.*`) is hidden. An **empty** `ToplesKerupuk3D`
  stands at **J = [−0.36, 0.97, −1.22]**, near the front edge so it is within reach.
- Bang Utoh stands on the customer side at **U = [−0.66, 0, −0.80]**, three-quarter toward screen-right (world yaw 55°).
- Landmarks visible at the start: the counter, the cups at x 0.18/0.42/0.66, and the back shelf.

## 06 · Look
`noon` preset, soft key from the street side, matte surfaces. Story colour: the jar's blue lid against warm wood.

## 11 · Shot prompts

```text
SHOT ID: SH004            SEQUENCE: SEQ01            SCENE: SC02 (LOC-warkop-counter)
STORY PURPOSE: Prove the jar is empty before Bang Utoh reacts.
DURATION: f0–f149 (5.0 s, measured in frames)

SHOT SIZE: MS → INS          CAMERA ANGLE: eye-level → high angle (~57° down)
CAMERA HEIGHT: 1.45 m → 1.85 m (0.88 m above the counter top)
CAMERA ORIENTATION: toward the midpoint of Bang Utoh's chest and the jar → the jar mouth

CAMERA START: pos [-0.30, 1.45, 1.65], look [-0.52, 1.20, -1.00], fov 38 (Bang Utoh centre-left, jar centre-right)
CAMERA END:   pos [-0.38, 1.85, -0.66], look [-0.36, 1.10, -1.22], fov 40 (jar in the centre third)
CAMERA MOVEMENT: one measured move-and-settle, forward + up, ending tilted down
MOVEMENT DIRECTION: toward and above the jar
MOVEMENT SPEED: measured; ACCELERATION: starts as the lid clears the rim (f50); DECELERATION: soft landing at f104

LENS / PERSPECTIVE: natural; FOCUS TARGET: Bang Utoh's face → jar mouth; DEPTH OF FIELD: moderate (back shelf softens)

SUBJECT POSITION: U, three-quarter toward the jar, screen-left of it
SUBJECT ACTION: f0–f27 looks at the jar · f28 right hand reaches (point) · f38 grips the lid ·
                f38–f50 lifts the lid toward his chest (hold) · brows tighten to skeptical at f60
SUBJECT MOVEMENT: none across the floor

FOREGROUND: counter edge at the bottom of the frame; MIDGROUND: Bang Utoh + jar; BACKGROUND: shelves, cups
OCCLUSION: none on face or jar mouth
LIGHTING: noon key, jar shadow falls on the counter top
ENVIRONMENTAL MOTION: none needed (ambience carries the life)
MOTION RESTRICTIONS: no camera drift after f104; no foot sliding

STARTING COMPOSITION: MS, upper body + jar, head clear of the top edge
ENDING COMPOSITION: high-angle insert into the empty glass jar

AUDIO CUE: f40 ceramic lid lift (cup); f106 hollow tap as the camera lands (pop, soft); f118 cricket = empty silence
TRANSITION IN: open on the image (demo start)   TRANSITION OUT: hard cut to SH005 at f150
CONTINUITY: jar at J the whole time; lid in the right hand from f50; noon light direction unchanged
NEGATIVE: kerupuk visible inside the jar, lid floating free of the hand, camera rotating after landing
```

```text
SHOT ID: SH005 (button)   STORY PURPOSE: Reaction lands after the proof.   DURATION: f150–f179 (1.0 s)
SHOT SIZE: MCU            CAMERA ANGLE: eye-level, slightly to his front-right
CAMERA: locked, pos [-0.52, 1.62, 0.50], look [-0.66, 1.58, -0.80], fov 36; impact kick at f150 (one, short)
SUBJECT ACTION: shock face, both arms raise; lid still in his right hand
AUDIO CUE: f150 snap on the cut
TRANSITION IN: hard cut on the reaction   TRANSITION OUT: end
NEGATIVE: face inside the subtitle band, lid detached from the hand
```

## 14 · Continuity ledger (2 shots)
| From → To | Identity | Costume | Props | Light | Screen direction | Notes |
|---|---|---|---|---|---|---|
| SH004 → SH005 | Pass | Pass | lid in the right hand in both | noon in both | Bang Utoh stays screen-left of the jar | The cut is motivated by the reaction |

## 16 · Prompt QA
All items Pass except **Unverified**: final framing (checked on stills before the render).
