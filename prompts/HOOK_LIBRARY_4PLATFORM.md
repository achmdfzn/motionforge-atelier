# HOOK LIBRARY — Shorts, TikTok, Reels, FB Reels (reusable)

> Comedy hook patterns for the Bang Utoh universe. Use them in every episode, especially vote-driven ones
> (`prompts/VOTE_EPISODE_MASTER_PROMPT.md`). Owner: showrunner; story-architect writes the hooks.
> **Evidence status:** these are studio rules and in-house patterns. They have **not** been verified against 2026
> platform data (the WebSearch attempt on 2026-11-30 failed). Do not quote them as platform facts.

## 1. Hook anatomy (0–2 s)

| Part | Rule |
|---|---|
| Image at frame 0 | Already mid-action: the consequence is visible (paw slapping the laptop, money going into a jar, a stamp) |
| First line | ≤ 8 words, spoken from ≈ f6, contains a **concrete Rupiah number** or an **absurd image** |
| Gap | The line raises a "how?!" that only the video answers |
| Cold traffic | Stake (debt + deadline) readable by 3 s from one 3D prop + one line |
| Loop | Frame 0 = the last frame: the last line makes frame 0 read as an answer |
| Sound off | The joke must still read without sound (FB/IG often autoplay muted): action + a number on a 3D prop |

## 2. Seven reusable patterns

| # | Pattern | Formula | Bang Utoh example |
|---|---|---|---|
| 1 | **A win that turns into a loss** | "Dapet X, kok utang nambah Y?" | "Laptop dijual ke Oyen, utang nambah seribu?!" |
| 2 | **Absurd payer** | "[unexpected character] bayar X, asal [absurd thing]?" | "Pak Ujang bayar tiga puluh, asal diem?" |
| 3 | **Solved but worse** | "[old problem] lunas, [new thing] disandera?" | "Denda dua ratus lunas, motor malah disandera?" |
| 4 | **Old prop, new role** | "[EP-N prop] sekarang jadi [silly function]" | "Laptop lelangan kemarin sekarang jadi kasur Oyen." |
| 5 | **Diegetic countdown** | a clock/letter + the remaining debt | "Jam sembilan, kurang tiga ratus ribu." |
| 6 | **Cut off mid-sentence** | the deadpan character reads the number, the lead cuts him off | Ebot: "Kurang dua ratus dua puluh—" Utoh: "Jangan dibacain!" |
| 7 | **Vote acknowledged at 3–8 s, not at f0** | after the hook: "Kalian yang milih, gue yang ngutang." | (f0 stays clear for cold traffic) |

## 3. Scoring and choosing

1. Write ≥ 3 hooks per branch/episode.
2. Run `node pipeline/py.mjs .agents/youtube-skills/yt-script/hookscore.py <file.txt> --json` (one hook per line).
   The script's word lists are English, so Indonesian hooks always land in WEAK. **Use the score only to rank** hooks
   against each other.
3. Choose with these tie-breakers, in order: a concrete number > a name/character the audience knows > an absurd image >
   brevity.
4. Record the score and the reason in `03-story-architecture.md`.

## 4. Per-platform notes (one master, different packaging)

| Platform | First 3 s | Title / caption | Vote |
|---|---|---|---|
| YouTube Shorts | The recommended hook | Title ≤ 40 chars, no episode number, a curiosity gap with a number (`yt-package`/`title.py`) | Pinned comment + description; the Related Video points to the previous episode |
| TikTok | Same; no native stickers or text (zero 2D HUD) | The caption opens with the conflict | Caption + pinned comment; the result can be announced with a video reply to the top comment (check the feature in the app) |
| Instagram Reels | Subtitles for f0–90 must read (muted audience); check the cover in the 3:4 grid crop | The first caption line = the joke | Caption + pinned comment; Trial Reels for hook A/B testing (check the feature in the app) |
| Facebook Reels | Needs more context: consider an alternative hook that names "utang 320 ribu" | A longer story caption is allowed | Write the vote options in words, not just letters |

## 5. Anti-patterns

- Opening with a greeting, an intro, "di episode sebelumnya", or an episode number.
- A hook that promises a scene the video doesn't show (`voice.md`: no fake clickbait).
- 2D text/stickers over the picture (it breaks the studio rule and repeats the subtitles).
- The same words in the title and the thumbnail text.
- More than one CTA in the spoken audio (the subscribe ask goes in the caption only).
