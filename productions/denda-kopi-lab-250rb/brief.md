# Brief — Niat Ngirit Malah Tekor 262RB di Lab! (`denda-kopi-lab-250rb`)

- **Slug Produksi:** `denda-kopi-lab-250rb`
- **Format:** 9:16 Vertical Short · `1080×1920` · `30 fps` · **`TOTAL_FRAMES = 2700` (`90.00 s`, `2700 % 90 === 0` seamless loop)**
- **Set Utama:** `KampusSet` (`KP2_LectDesk`, `public/sets/kampus.glb`, `public/sets/kampus.boxes.json`)
- **Logline:** Demi ngirit beli es kopi `12RB` sambil ngoding di lab kampus yang melarang minuman (`DENDA 250RB`), Bang Utoh menyelundupkan gelas kopinya ke dalam kardus mie di meja dosen. Saat Bang Utoh sok aman di depan Asisten Lab Mas Arya, si kucing abu-abu **Mpus Abu** mengincar sedotan merahnya dan menumpahkan kopi tepat di sebelah papan aturan `DENDA 250RB`—membuat Mbak Rara menutup dengan hitungan telak: `12RB + 250RB = 262RB`.
- **Cast (`100%` `CAST_PRESETS` / `CAT_PRESETS`):**
  - `bangUtoh` (`CAST_PRESETS.bangUtoh`) — Mahasiswa S1 TI (penyelundup kopi, sok santai → panik)
  - `arya` (`CAST_PRESETS.arya`) — Asisten Lab (deadpan birokratis, tegas)
  - `rara` (`CAST_PRESETS.rara`) — Mahasiswi & pengamat (observasional, deadpan roast)
  - `abu` (`CAT_PRESETS.abu`) — Kucing lab 2D (`SFX-ABU-1..4` non-verbal via `audio/abu_meow_neg3st.wav`, `oyen.wav` `-3st`)
- **Sumber VO & Timing:** Rekaman ElevenLabs pengguna (`voice/raw/{bangUtoh,arya,rara}.mp3`) + `assets/voices/oyen.wav` (`-3st`) disinkronkan oleh `voice/slice_and_align.py` ke `voice/voice.wav` (`90.000 s`), `voice/words.json`, `voice/timeline.json`, `voice/rms.json`, dan `words.ts`.
- **Paket Direction Rujukan:** `prompts/packages/denda-kopi-lab-250rb/` (`03-story-architecture.md`, `10-shot-list.md`, `11-shot-prompts.md`, `14-continuity-ledger.md`, `ELEVENLABS-VO-SCRIPT.md`, `THUMBNAIL-DIRECTION.md`).
