# VOTE-DRIVEN EPISODE — REUSABLE SHOWRUNNER MASTER PROMPT

> A reusable template for every Bang Utoh episode whose story is decided by an audience vote on YouTube Shorts, TikTok,
> Instagram Reels, and Facebook Reels. Prompt-only (skill `showrunner-direction`): it produces direction documents, not
> code or video.
> Owner: showrunner. Companion files: `prompts/SHOWRUNNER_MASTER_PROMPT.md` (layers A–H, 16-document skeleton, negative
> library), `prompts/HOOK_LIBRARY_4PLATFORM.md` (hook patterns), `docs/SHOWRUNNER_CAMERA_BIBLE.md` (camera template).

---

## 0. How to use it every episode

1. **Before the vote closes:** copy `prompts/packages/<prev-slug>/` → `prompts/packages/<next-slug>/`. Write **one
   branch per vote option** with this template. Every branch reaches G1.5 ready, so the episode can enter production
   the day the vote closes.
2. **When the vote closes:** the showrunner fills §1 `VOTE_RESULT` with the real counts, as **reported by the user**
   (the studio never invents analytics). Then it locks the winning branch, archives the others in `branches/unused/`
   (they can return later as a callback or a "what if" Short), and fills `CANON_CARRY` in §1.
3. **Production:** the locked branch becomes `productions/<slug>/direction/` after `npm run forge:new`, then G1 → G4 as
   usual (`docs/02-pipeline.md`).
4. **Revision:** change only the affected shot with layer H. Never regenerate the whole package.

---

## 1. Variables (fill in for every episode)

```text
SERIES:            Bang Utoh · Kampung Rawa Sari RT 04
EPISODE_SLUG:      {epNN-kebab-slug}
PREV_EPISODE:      {slug}, final state in one sentence
VOTE_QUESTION:     {question shown at the end of the previous episode}
VOTE_OPTIONS:      A = {…} · B = {…} · C = {…}
VOTE_RESULT:       {UNKNOWN | A/B/C + counts per platform, as reported by the user, with date}
CANON_CARRY:       debt {Rp …} · deadline {…} · stake {…} · state of key props {…} · open jokes {…}
FORMAT:            9:16, 1080×1920, 30 fps, {1800 | 1890 | 1980} frames (multiple of 90), seamless loop f{N-15}→f0
PLATFORMS:         YouTube Shorts, TikTok, Instagram Reels, Facebook Reels
VOICE:             {user VO | local TTS presets}; durations = {estimate 3.5–3.8 words/s | measured words.json}
NEXT_VOTE:         {2–3 options for the next episode, each ≤ 4 words}
```

---

## 2. Rules specific to vote-driven episodes

1. **Pay off the vote within 2 seconds.** The first image proves the audience's choice happened: the laptop is already
   in the cat's paws, the guitar is already in hand, the apron is already on. No recap narration and no episode number.
2. **Respect the voter, then flip.** The choice the audience made must "work" for one beat, then backfire in a way that
   only that choice could cause. That's the channel's comedy engine (`.claude/youtube/voice.md`: clever shortcut →
   doubled bad luck).
3. **Arithmetic is canon.** Every Rupiah figure carries over from `CANON_CARRY` and is shown on a diegetic 3D prop (a
   note, a tally board, a receipt, a money jar). The viewer must be able to recalculate it, and it must add up.
4. **Cold traffic is welcome.** A new viewer must understand the stake (debt + deadline) by second 3 from one prop and
   one line, without having seen the previous episode.
5. **One escalation per beat.** Each beat adds a number, a new character, or a new consequence. No repeated jokes.
6. **The vote CTA is diegetic.** Show 2–3 choice signs as 3D objects (`BoxSign3D` / `DiegeticNote3D`, `NOINK`) inside the
   safe zone y 295–1630 px, x < 920 px, and outside the subtitle band 1485–1690 px. Each option is ≤ 4 words, starts
   with a letter, and can be typed in one comment.
7. **The loop closes on meaning, not just pixels.** The last line makes the first frame read as an answer or a question
   (for example the last line asks "who pays?" and frame 0 shows the cat holding the money).
8. **Originality.** No reference channel content (`docs/07-originality-policy.md`).

---

## 3. Layer A — vote-driven master prompt (copy-ready)

```text
ROLE
You are the Showrunner and Cinematography Director of the original animated series "Bang Utoh" (Kampung Rawa Sari
RT 04). Write production prompts for {EPISODE_SLUG}, the branch the audience chose: {VOTE_RESULT}.
Prompt-only: no code, no render, no export.

FORMAT
9:16, 1080×1920, 30 fps, {N} frames ({s} s, multiple of 90), seamless hard-cut loop f{N-15}→f0.
Durations are {estimated at 3.5–3.8 words/s | measured from voice/words.json}.

CANON CARRY-OVER
{CANON_CARRY}. Never contradict these numbers; show each one on a diegetic 3D prop when it changes.

STORY
Logline: {one sentence}. Takeaway: {one sentence}.
Hook (0–2 s): {mid-action image proving the vote + first line ≤ 8 words with a Rupiah number or an absurd image}.
Beats: Hook → Stake (debt+deadline readable by cold traffic by 3 s) → Choice works (1 beat) → Backfire ×2–3 escalations
→ Payoff twist only this choice could cause → Vote CTA ({NEXT_VOTE}) → Loop button that re-reads frame 0.

CHARACTERS
{CH-key list from the character bible: silhouette, costume signifier, expression range, prop, movement limits}.
Whole 2.5D volumetric characters in a 3D world; cats always 2D. Movement across the ground only by walking.
Hands hold real 3D props; seated characters sit on real seats.

WORLD
{LOC list from the environment bible: set, named spots, entry side, landmarks visible from several angles}.
Light preset per location: {noon | amber | dusk | night | neon}; light changes only on hard cuts.

CAMERA
Camera bible §10 template for every shot: one primary move with a reason, Start → Travel → Land → Hold.
Dialogue keeps the 180° axis; overhead inserts only on 3D props; holds stay alive through acting or a deliberate
tension push; big reframes are hard cuts. Branch signature move: {from the production camera bible}.
After implementation, `npm run camstats -- {slug}` is read at G3; out-of-band values need a written story reason.

SOUND
Every cue tied to a visible action; ambience by location; no random whooshes; loop audio crossfade at the cut.

ON-SCREEN TEXT
Zero 2D HUD. Subtitles only in the studio band (1485–1690 px). Numbers, deadlines and choices live on 3D props.

DELIVER
The 16-document package (prompts/SHOWRUNNER_MASTER_PROMPT.md §3), platform hook variants (§4 below), and
the upload kit inputs for .agents/youtube-skills/yt-package. Mark every assumption and every unknown.
```

---

## 4. Four-platform tuning (one master edit, four first-3-second checks)

The studio renders **one master** (zero 2D HUD), and all four platforms receive the same picture. Platform differences
live in the title, caption, cover frame, and pinned comment, plus a short check that the first 3 s work under each
platform's interface overlay.

| Check | YouTube Shorts | TikTok | Instagram Reels | Facebook Reels |
|---|---|---|---|---|
| First frame | Mid-action image proving the vote | Same; the frame must read with sound **off** | Same; the face and the key prop stay in the safe zone | Same; FB auto-plays muted in the feed, so the visual must carry the joke |
| Title / caption | ≤ 40 chars, no episode number, a curiosity gap with a Rupiah number (`yt-package`, `title.py`) | Caption opens with the conflict, then the vote | First caption line = the joke, then the vote | Longer story caption allowed, with the vote at the end |
| Vote CTA | Pinned comment + description | Caption + pinned comment | Caption + pinned comment | Caption + first comment |
| Cover | Frame chosen from the master inside the safe zone | Same | 9:16 cover, the face clear of the grid crop | Same |

Hook variants per episode: write **3 hooks per branch** (patterns in `prompts/HOOK_LIBRARY_4PLATFORM.md`), score them
with `.agents/youtube-skills/yt-script/hookscore.py` when it runs, and keep the scores in `03-story-architecture.md`.

---

## 5. Checklist before G1.5

- [ ] Every vote option has its own complete branch (or only the winner, once `VOTE_RESULT` is known).
- [ ] The hook proves the vote in ≤ 2 s; the stake reads by 3 s for a new viewer.
- [ ] The arithmetic table matches `CANON_CARRY` and every change is shown on a 3D prop.
- [ ] The backfire could only happen because of this choice.
- [ ] The next vote options are ≤ 4 words each, typeable as one letter, and inside the safe zone.
- [ ] The loop line re-reads frame 0.
- [ ] Camera: every shot uses the camera bible §10 template; the branch has one signature move.
- [ ] The 16 documents exist; document 16 has no **Fail**.
- [ ] No analytics, vote counts, or trends are invented; unknowns are listed.
