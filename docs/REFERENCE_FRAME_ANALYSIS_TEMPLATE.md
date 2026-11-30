# REFERENCE FRAME & SHEET ANALYSIS — TEMPLATE

> Fill this in only after you have opened and inspected the source MP4, the extracted frames, and the sheets. Never fill
> an unknown value with a guess. Save filled copies as `references/reports/<topic>-reference-analysis.md`. The worked
> example is `references/reports/showrunner-reference-analysis.md`.
> Owner: showrunner (skill `showrunner-direction`). Measurement method for numbers: `references/measure-template.md`.

## Evidence labels (use exactly one per finding)

| Label | Meaning | Master-task equivalent |
|---|---|---|
| **Observed** | Directly visible, or present in metadata | VERIFIED OBSERVATION |
| **Measured** | Computed from timestamps, frame indices, pixel positions, or a named tool | VERIFIED OBSERVATION |
| **Inferred** (high/medium/low) | Plausible interpretation, not proven | VISUAL INTERPRETATION |
| **Recommendation** | What the new production should do with it | CREATIVE RECOMMENDATION |
| **Unknown** | Not enough evidence | — |

## Tooling that is safe to use (no render)

```bash
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of compact "<video>"
ffmpeg -i "<video>" -vf "scale=180:-1,scdet=threshold=6" -an -f null -                    # hard cuts
ffmpeg -i "<video>" -vf "fps=3,scale=110:-1,tile=12x6:padding=2:color=white" -frames:v 3 <scratch>/s3fps_%02d.jpg
```

Write contact sheets to the session scratchpad, never into `references/` or `out/`. Scene scoring misses dissolves and
continuous moves, so read the 3 fps sheets for those.

## A. Source inventory

| ID | Filename / URL | Type | Dimensions | Duration / page count | Status | Notes |
|---|---|---|---|---|---|---|
| R01 |  | Source video |  |  | Pending / inspected / unavailable |  |
| F01 |  | Frame folder |  |  | Pending / inspected / unavailable |  |
| S01 |  | Contact sheet / storyboard sheet |  |  | Pending / inspected / unavailable |  |
| Y01 |  | Channel / video URL |  |  | Page text only / watched / unavailable |  |

## B. Analysis conventions

- Frame ordering rule:
- Timestamp source:
- Sampling interval:
- FPS / timebase source:
- Whether image labels are verified:
- Missing or duplicate frame handling:
- Cut-detection tool and threshold:

## C. Visual grammar

### Character language
- Silhouette and proportion:
- Face / expression language:
- Pose and gesture language:
- Wardrobe / prop language:
- Character-to-world contrast:

### Environment language
- World type:
- Foreground elements:
- Midground action plane:
- Background / horizon:
- Recurring landmarks:
- Geometry / construction detail:
- Materials / texture:
- Spatial continuity:

### Image treatment
- Palette:
- Contrast:
- Saturation:
- Line / edge treatment:
- Depth / parallax:
- Lighting direction and softness:
- Shadow behavior:
- Atmosphere:
- Caption position and style (record only; never copy):

## D. Shot-by-shot camera ledger

| Unit | Start / end time | Start frame | End frame | Shot size | Angle / height | Subject action | Camera path | Speed / easing | Landing / hold | Foreground / parallax | Transition | Evidence label | Confidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R-01 |  |  |  |  |  |  |  |  |  |  |  | Observed / Measured / Inferred / Unknown |  |

## E. Sequence continuity tracker

| Anchor | First appearance | Later appearances | Position / screen direction | Continuity result | Notes |
|---|---|---|---|---|---|
|  |  |  |  | Pass / Issue / Unknown |  |

## F. Story and pacing map

Record structure, not wording. Do not transcribe the narration.

| Timecode | Story beat | What the viewer must understand | Visual proof / action | Sound cue | Change from previous beat |
|---|---|---|---|---|---|
|  | Hook / Setup / Escalation / Payoff / CTA |  |  |  |  |

## G. Findings and confidence

### Observed
-

### Measured
-

### Inferred
-

### Unknown / requires source review
-

## H. Reusable creative principles

1.
2.
3.

## I. Do not copy

- The original channel's characters, exact story beats, wording, logo, branded elements, thumbnails, caption style, and
  signature compositions.
- Any other identifiable protected element found in the supplied reference.
- See `docs/07-originality-policy.md`.

## J. Project-specific rules approved for the new video

- Camera movement profile:
- Shot-length tendency (measured / provisional):
- Typical composition approach:
- World-continuity approach:
- Character performance approach:
- Lighting and palette:
- Caption behavior (studio contract: `SUB_STACK = 'label-above'`, 1485–1690 px):
- Sound behavior:
- Intentional departures from reference:
