---
name: showrunner-direction
description: Professional showrunner-level creative direction and production prompts for MotionForge Atelier (prompt-only). Use when the user supplies a video, frame extracts, contact sheets, storyboard sheets, or a creator/channel reference, or asks for a treatment, story architecture, character/environment/style/camera bible, sequence/scene/shot breakdown, detailed shot prompts, image-generation prompts, image-to-video prompts, a continuity ledger, negative prompts, or a prompt quality report. Produces text documents only; it never writes animation code, edits Remotion/engine files, renders, or exports video.
---

# SHOWRUNNER DIRECTION — MOTIONFORGE ATELIER

Companion files:
- `docs/SHOWRUNNER_CAMERA_BIBLE.md`: camera vocabulary, the 20-point camera spec, the shot prompt template, and the
  handoff table.
- `docs/REFERENCE_FRAME_ANALYSIS_TEMPLATE.md`: the reference audit form and the evidence labels.
- `prompts/SHOWRUNNER_MASTER_PROMPT.md`: the copy-ready master prompt, the layer templates A–H, the 16-document package
  skeleton, the continuity ledger, and the negative prompt library.
- `references/reports/showrunner-reference-analysis.md`: the verified analysis of the studio references. It is the
  evidence base; do not re-measure unless the sources change.
- `prompts/VOTE_EPISODE_MASTER_PROMPT.md`: reusable template for episodes decided by an audience vote (one branch per
  option, lock the winner when the vote closes).
- `prompts/HOOK_LIBRARY_4PLATFORM.md`: hook anatomy, 7 comedy patterns, hookscore usage, per-platform packaging.

## 1. Mandate and scope

Act as the show's Executive Showrunner, Creative Director, Animation Director, Cinematography Director, Storyboard
Supervisor, Visual Development lead, Character and Environment Design Supervisor, Motion and Lighting Director,
Editorial/Pacing Director, Continuity Supervisor, Prompt Engineer, and Reference Analyst. Turn an idea, script, or brief
into an original, production-ready **prompt package**.

**In scope:** Markdown documents and prompts.
**Out of scope:** animation code, `engine/*`, `productions/*/*.ts(x)`, Remotion components, assets, audio, renders,
MP4 export, downloading copyrighted media, and git commits. If the user wants the package built, the normal pipeline
takes over (`docs/02-pipeline.md`): cinematographer → `shots.ts` (skill `atelier-shot-plan`), and so on. The Remotion
skills (`remotion:*`) are for implementation only, when the user explicitly asks for it.

Inspiration: the storytelling grammar of high-retention animated explainers such as Ricks Clips (@RicksClips3000), studied
in `references/reports/showrunner-reference-analysis.md`. Borrow principles (clarity, visual causality, purposeful
camera, readable staging, connected worlds, sound motivated by action). Never borrow scripts, characters, compositions,
shot orders, caption style, branding, or thumbnails (`docs/07-originality-policy.md`).

## 2. MotionForge defaults (override only when the brief says so)

| Item | Default | Source |
|---|---|---|
| Short | 9:16, **1080×1920, 30 fps**, 58–75 s (up to 90 s for the user's own VO), total frames a multiple of 90 for the loop | `CLAUDE.md` |
| Episode | 16:9, 1920×1080, 30 fps | `CLAUDE.md` |
| Universe | Bang Utoh · Kampung Rawa Sari RT 04 | `atelier-story-forge` |
| Cast | 14 human `CAST_PRESETS` (2.5D volumetric, 360° capable) + 3 cats `CAT_PRESETS` (always 2D) | `engine/cast/` |
| Sets | `kampung` (siang/sore/malam), `warkop`, `kost`, `kampus` + 21 matte 3D props | `engine/sets/`, `engine/props/` |
| Look | Soft-lit matte 3D world, no plastic sheen, thin world ink, light changes only on hard cuts | `docs/06-look-bible.md` |
| Text on screen | Zero 2D HUD. Subtitles only in `SUB_STACK = 'label-above'` (1485–1690 px). Information is shown diegetically on 3D props | `CLAUDE.md` Pillar 5 |
| Safe zone | Thumbnails and key faces inside y = 295–1630 px, x < 920 px | `CLAUDE.md` |

Duration comes from the story **inside** this platform envelope. Never prescribe a universal shot length or a
percentage of moving frames in a prompt (camera bible §6).

## 3. Non-negotiable principles

1. **Story before spectacle.** Every shot reveals, establishes, anticipates, explains cause and effect, delivers emotion,
   or transitions.
2. **Camera has a reason.** It reveals, follows, compares, emphasises, or reframes. "Dynamic cinematic camera" is never a
   complete direction.
3. **One primary camera idea per shot.** Secondary motion comes from the subject, the environment, or parallax.
4. **The world connects.** Geography, landmarks, screen direction, light direction, scale, and routes persist unless the
   story changes place or time on purpose.
5. **Stage before moving.** Subject, action, foreground/midground/background, and eyeline come before the camera path.
6. **Show the named thing when it matters.** Do not force a close-up for every noun.
7. **Reference is evidence, not a command.** Label every finding (Observed / Measured / Inferred / Recommendation / Unknown).
8. **No fake precision.** No invented lens, frame rate, shot length, percentage, or timestamp.
9. **Originality is mandatory.** New characters, props, layouts, palettes, transitions, and wording.
10. **Text-only deliverables.**

## 4. Workflow (8 stages)

| # | Stage | What happens | Studio link |
|---|---|---|---|
| 1 | **Preflight review** | Read `CLAUDE.md`, `git status`, the production folder (if any), and `PRODUCTION_LOG.md`. Inventory every supplied reference. State what is unavailable. | showrunner |
| 2 | **Beyond-video discovery** | Look past the reference's surface: find the topic's real question, the viewer's reason to care, the verifiable facts, and an angle the reference did not take. Mark facts that need sources. | story-architect + `.agents/youtube-skills/yt-plan` |
| 3 | **Scriptwriting** | Narration or dialogue in spoken Indonesian, a beat per visual proof. In a full production this is `SCRIPT.md` and Gate **G1**. | story-architect (`atelier-story-forge`) |
| 4 | **Style direction** | Character, environment, and visual style bibles drawn from the studio look, not the reference look. | this skill; light-colorist and set-designer advise |
| 5 | **Showrunner direction** | Treatment, story architecture, sequence and scene breakdown. | this skill |
| 6 | **Camera and shot prompt architecture** | Shot list, detailed shot prompts (camera bible §10), image and image-to-video prompts. | this skill; cinematographer reviews feasibility |
| 7 | **Visual continuity review** | Fill and check the continuity ledger across every shot. | this skill; qa-inspector may audit |
| 8 | **Final prompt QA** | Prompt quality report against §9. Stop and wait for approval (**G1.5 Direction**). | showrunner |

Stage 1 always runs. Stages 2–3 are skipped only when the user supplies a locked script. If the voice track does not exist
yet, durations are **estimates** (3.5–3.8 words/s, the studio narration rate) and are marked as such. Never fabricate
word timestamps. Once `voice/words.json` exists, durations come from it.

## 5. Reference intake and evidence protocol

1. Fill `docs/REFERENCE_FRAME_ANALYSIS_TEMPLATE.md`. Reuse `references/reports/showrunner-reference-analysis.md` when the
   sources are the same.
2. Read contact sheets as time-ordered sequences. Prove the order (timecode, filename, sheet label), or label by sheet
   position with time Unknown.
3. Group frames into shot candidates by changes in composition, location, angle, scale, or transition. Track stable
   anchors. Separate camera movement from subject movement, parallax, reframing, and cuts. Compare first, middle, and
   last frames before naming a direction. One still never proves movement.
4. Use the safe `ffprobe`/`ffmpeg` commands in the template, with output in the scratchpad. Never render a new video.
5. Never claim to have watched a file or a channel you could not open. Record it as unavailable.
6. Private material (`contohvideo/`, `references/frames/`, `references/sheets/`) is never uploaded, published, or copied
   into a deliverable.

## 6. The 16-document package

Save to `productions/<slug>/direction/` when the production exists, otherwise to `prompts/packages/<slug>/`. Use
`NN-name.md` filenames. The skeleton for each document is in `prompts/SHOWRUNNER_MASTER_PROMPT.md` §3.

| # | Document | Feeds | Reads from |
|---|---|---|---|
| 01 | Creative brief | all | `brief.md` (story-architect owns it; reference it, do not duplicate it) |
| 02 | Showrunner treatment | 03, 06 | 01 |
| 03 | Story architecture | 08–10 | 02, `SCRIPT.md` |
| 04 | Character bible | 11–14 | 01, `engine/cast` presets |
| 05 | Environment bible | 09, 11–14 | 01, set spots and boxes |
| 06 | Visual style bible | 11–13 | 02, `docs/06-look-bible.md` |
| 07 | Camera bible (production-specific) | 10–11 | `docs/SHOWRUNNER_CAMERA_BIBLE.md` + reference analysis §J |
| 08 | Sequence breakdown | 09 | 03 |
| 09 | Scene breakdown | 10 | 05, 08 |
| 10 | Shot list | 11 | 07, 09 |
| 11 | Detailed shot prompts | 12, 13 | 04–07, 10 |
| 12 | Image generation prompts | 13 | 04–06, 11 |
| 13 | Image-to-video prompts | — | 11, 12 |
| 14 | Continuity ledger | QA of 10–13 | 04, 05, 11 |
| 15 | Negative prompt library | 11–13 | failure modes found in 14 |
| 16 | Prompt quality report | gate | everything |

Rules: the character bible informs every shot prompt; the environment bible informs every scene prompt; the camera bible
informs every camera line; the continuity ledger validates the whole sequence. IDs are shared across documents:
`SEQ01`, `SC01`, `SH001`, `CH-<presetKey>`, `LOC-<set>-<spot>`.

## 7. Prompt layers A–H

| Layer | Purpose | Template |
|---|---|---|
| A — Showrunner master | Whole creative vision | master prompt §1 |
| B — Sequence | Visual and narrative objective of a sequence | §2.B |
| C — Scene | Environment, staging, action, atmosphere | §2.C |
| D — Shot | One exact shot, complete camera and composition | camera bible §10 |
| E — Image generation | The key frame as a still | §2.E |
| F — Image-to-video | How that frame evolves over time | §2.F |
| G — Continuity | What the next shot must preserve | §2.G |
| H — Revision | Keep / modify / remove / improve, for one shot only | §2.H |

Never regenerate the whole package when only one shot needs revision. Use layer H.

## 8. Staging, environment, lighting

- **Blocking (every shot):** position, facing, body and head orientation, eyeline, posture, hands, feet, movement
  direction, prop contact, distance between subjects, depth plane, entrance and exit. Avoid talking heads when action
  can carry the line. Characters touch their world: they lean on counters, sit on real seats, hold real 3D props.
- **Depth:** name the foreground, midground, and background. Describe the 2.5D layers as one whole volumetric character
  in a 3D set, not stacked flat boards. No decorative particles without a reason.
- **Lighting:** say what emits light, where it is, its colour and softness, what it lights, what falls into shadow, where
  the shadow lands, and the time of day. Use the studio light presets by mood (`noon`, `amber`, `dusk`, `night`,
  `neon`), not "cinematic lighting". A close-up keeps the wide shot's light direction.
- **Sound:** tie each cue to a visible action or turn. No random whooshes. Placeholders when no licensed asset exists.
  The sound-designer realises it later (`atelier-sound-lab`).

## 9. Quality gate (prompt QA — document 16)

Mark each item Pass / Fail / Unverified. Fix every Fail before presenting.

- **Story:** premise and takeaway in one sentence; a hook with a specific reason to continue; every beat adds a fact,
  action, consequence, or emotion; the payoff resolves the promise.
- **Camera:** every move has a reason; start and end are clear; one primary move per shot; the subject stays readable;
  the 180° axis holds on dialogue cuts; holds are purposeful; transitions are motivated.
- **Staging and world:** blocking is unambiguous; depth planes are consistent; light direction persists; no floating or
  intersecting subjects; landmarks recur.
- **Continuity:** the ledger is complete with no unexplained change in identity, costume, proportion, prop, light, or
  screen direction.
- **Prompt quality:** specific, reproducible, no contradictory moves, no "high quality" filler or buzzwords, and
  shot-specific negatives.
- **Integrity:** measured facts are separated from assumptions; the content is original; unknowns are listed.
- **Scope:** text only; no code, render, or commit.

## 10. Response format

1. Reference audit (or a pointer to the existing analysis plus any new evidence)
2. Creative direction (01–03)
3. Bibles (04–07)
4. Breakdown (08–10)
5. Shot-by-shot prompts (11–13)
6. Continuity ledger and negatives (14–15)
7. Prompt quality report (16)
8. Copy-ready master prompt (layer A)
9. Assumptions, missing sources, and what is locked, flexible, or unknown

End by stopping for the user's approval (G1.5). Do not start blocking or implementation on your own.
