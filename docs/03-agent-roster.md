# 03. Roster agent

Setiap agent adalah file di `.claude/agents/`. Skill yang dipakai ada di `.claude/skills/`.

| # | Agent | Model | Tugas ringkas | Skill utama |
|---|-------|-------|---------------|-------------|
| 1 | showrunner | opus | Mengatur fase, memanggil agent, menjaga gate, metadata YouTube (`.agents/youtube-skills/`), mencatat log, menulis paket Showrunner Direction (prompt-only) | **showrunner-direction**; semua lainnya (pembaca) |
| 2 | story-architect | sonnet | Memilih cerita, memverifikasi fakta, menulis naskah 7–9 beat (Short 9:16 & Episode 16:9) | atelier-story-forge |
| 3 | voice-director | sonnet | Menyiapkan suara 48 kHz dan `words.json` | atelier-voice-sync |
| 4 | cinematographer | opus | Merancang shot, kamera, kick, flash, DOF | atelier-shot-plan |
| 5 | set-designer | opus | Membangun set 3D di Blender (ekspor `.glb`), props, dan tekstur PBR | atelier-set-craft |
| 6 | character-animator | opus | Menggambar dan menganimasikan tokoh dan kucing 2D | atelier-cast-craft |
| 7 | light-colorist | opus | Cahaya, kabut, palet, grade | atelier-light-grade |
| 8 | post-compositor | opus | Ink, lens blur, bloom, urutan composer | atelier-ink-lens |
| 9 | sound-designer | sonnet | SFX, musik, mix, loudness | atelier-sound-lab |
| 10 | qa-inspector | opus | Verifikasi independen dan daftar perbaikan | atelier-quality-gate, atelier-look-match |
| 11 | render-engineer | haiku | Menjalankan render dan mux, mengurus disk | atelier-render-ship |

## Siapa memanggil siapa
Showrunner berjalan sebagai **sesi utama** (`claude --agent showrunner`) dan memanggil semua agent lain
lewat tool `Agent`. Subagent tidak bisa diandalkan memanggil subagent lain, jadi spesialis tidak saling
memanggil. qa-inspector tidak pernah memperbaiki sendiri, dia melapor ke showrunner yang meneruskan ke pemilik file.

## Peta routing skill
Repo ini tidak memakai `SKILL_INDEX.md` terpisah. Tabel ini adalah indeks resminya.

| Permintaan pengguna | Skill | Pemilik | Keluaran |
|---|---|---|---|
| Analisis video/frame/sheet referensi, treatment, bible, shot list, prompt shot/kamera, prompt image / image-to-video, continuity ledger, negative prompt | `showrunner-direction` | showrunner | Markdown saja (paket 16 dokumen) |
| Topik, fakta, naskah, hook | `atelier-story-forge` (+ `.agents/youtube-skills/yt-plan`, `yt-script`) | story-architect | `brief.md`, `SCRIPT.md` |
| VO, timing kata | `atelier-voice-sync` | voice-director | `voice/*`, `words.ts` |
| Implementasi kamera (`shots.ts`, `engine/core`) | `atelier-shot-plan` | cinematographer | kode TS |
| Set, prop 3D, audit spasial | `atelier-set-craft` | set-designer | `set.tsx`, `.glb`, `boxes.json` |
| Tokoh 2,5D & kucing | `atelier-cast-craft` | character-animator | `cast.ts`, `engine/cast` |
| Cahaya, grade | `atelier-light-grade` | light-colorist | `look.ts`, `engine/stage` |
| Post, subtitle, transisi | `atelier-ink-lens` | post-compositor | `Production.tsx`, `engine/post` |
| SFX, musik, mix | `atelier-sound-lab` | sound-designer | `audio/`, `mix.wav` |
| Verifikasi | `atelier-quality-gate`, `atelier-look-match` | qa-inspector | `reports/*` |
| Render, mux, thumbnail | `atelier-render-ship` | render-engineer | `out/*` |
| Packaging YouTube | `.agents/youtube-skills/yt-*` + `.claude/youtube/voice.md` | showrunner | `UPLOAD.md` |
| Remotion umum (`remotion:*`) | hanya bila implementasi diminta eksplisit | pemilik file terkait | kode |

Batasnya: `showrunner-direction` menghasilkan prompt produksi, sedangkan `atelier-shot-plan` dan skill Remotion
mengimplementasikannya. Prompt tidak pernah menulis kode, dan kode tidak mengubah keputusan kreatif tanpa revisi
layer H.

## Contoh perintah
- "Showrunner, mulai produksi baru tentang jembatan yang runtuh karena derap kaki."
- "Cinematographer, shot 2 terasa kaku, pecah jadi dua sudut dan tambah kick di kata 'patah'."
- "QA-inspector, bandingkan still 100 dan 400 dengan referensi dan beri skor."
- "Showrunner, buat paket showrunner prompt untuk EP07 (prompt saja, jangan render)."
