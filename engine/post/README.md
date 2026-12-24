# engine/post

Urutan pass (jangan diubah): scene, ink (world-only, `needsSwap = false`), lens (thin-lens DOF), bloom, `OutputPass` (NeutralToneMapping + sRGB), grade.

| File | Isi |
|------|-----|
| `layers.ts` | Konstanta kontrak `NOINK = 3` untuk billboard karakter, langit, awan, efek |
| `PostStack.tsx` | Composer, parameter per frame, `DEFAULT_POST`, `POST_HYBRID_25D`, `GRADE_PRESETS` |
| `passes.ts` | `InkPass` (world-only depth + normal/crease + oklusi karakter) `LensPass` (thin-lens scatter-as-gather), dan `RefBloomPass` (bloom proporsional terhadap tinggi 1920) |
| `shaders.ts` | GLSL world normal, ink mask/composite (gamma-space + fog tint), thin-lens DOF, display grade + vignette |
| `scale.ts` | `pxScale(tinggiBuffer)` = tinggi / 1920 |
