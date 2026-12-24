---
name: atelier-motion-craft
description: Frame-deterministic animation with Remotion + Three.js (`@remotion/three` `ThreeCanvas`, react-three-fiber) for MotionForge Atelier — timing math, easing/spring/impact curves, Sequences and shot timelines, prop & object animation in 3D, camera-driven motion, motion graphics overlays, and GPU-safe resource handling. Use for "animasi", "gerak", "remotion", "three.js", "r3f", "tween", "easing", "spring", "keyframe", "prop jatuh/terbang", "efek", motion graphics, or when a render flickers, jitters, differs between preview and render, or leaks memory.
---

# Motion Craft (Remotion + Three.js, Atelier v4.0)

This skill covers the **how** of moving things over frames in this repo: `remotion` 4.0.545, `@remotion/three` 4.0.545, `@react-three/fiber` 9, and `three` 0.187.

Specialist skills own the **what**:

| Topic | Skill |
|---|---|
| Character rig, walking, lip-sync | `atelier-cast-craft` |
| Camera choreography in `shots.ts` | `atelier-shot-plan` |
| Sets and props in Blender/GLB | `atelier-set-craft` |
| Light and grade | `atelier-light-grade` |
| Post chain | `atelier-ink-lens` |

**File ownership:** follow `docs/04-file-ownership.md`. Production files (`productions/<slug>/*`) are edited by their owning agent. `engine/*` is changed only when the user asks, and every change keeps `npm run check` 100% green.

## 1. The determinism law (most bugs start here)

Remotion renders frames **out of order, in parallel, across multiple browser tabs**. Every visual value must therefore be a **pure function of `frame`** (plus static data).

| Do | Never |
|---|---|
| `const frame = useCurrentFrame()` and derive everything from it | `useFrame((s, delta) => ref.current.x += delta)` for animation |
| `random('seed-' + i)` from `remotion` for stable noise | `Math.random()`, `Date.now()`, `performance.now()` |
| Keyframes in data (`CamKey[]`, `Shot[]`, plain arrays) | State that accumulates across frames (`useState` counters, physics integration) |
| Precompute simulations into arrays indexed by frame | Free-running three.js `Clock` or `AnimationMixer` |
| `delayRender()` / `continueRender()` for async loads (fonts, GLB, textures) | Rendering before assets are ready |

**The one exception:** `engine/post/PostStack.tsx` uses `useFrame` with priority 1 to **render** the composer. `ThreeCanvas` calls `advance()` once per Remotion frame, so the callback runs exactly once per frame. Use `useFrame` only for rendering like this, never to animate state.

**Same-frame sync:**
- Set imperative three.js values (light targets, shadow frustum, `camera.layers`) in `useLayoutEffect`, or directly in render the way `<CameraRig />` does. They then apply before `advance()` and never lag one frame. `Stage.tsx` shows the pattern.
- Don't use `useEffect` for anything visible on this frame.

## 2. Scene skeleton

```tsx
const frame = useCurrentFrame();
const { width, height, fps } = useVideoConfig();
const pose  = sampleCamera(CAMS, frame);            // pure: keys -> pose
const shake = kickOffset(KICKS, frame, pose);       // camera-local kicks
const shot  = shotAt(SHOTS, frame);

<AbsoluteFill>
  <ThreeCanvas shadows={{ type: THREE.PCFShadowMap }} width={width} height={height}
               camera={{ fov: pose.fov, position: pose.pos, near: 0.1, far: 800 }}>
    <CameraRig pose={pose} shake={shake} />          {/* exactly ONE, canonical */}
    <Stage light={lightFor(shot.light)} camPos={pose.pos} camLook={pose.look}>
      {/* set, actors, props: positions computed from `frame` */}
    </Stage>
    <PostStack params={post} />                     {/* last child */}
  </ThreeCanvas>
  {/* DOM overlays: subtitles only (SUB_STACK = 'label-above') */}
</AbsoluteFill>
```

Reference implementation: `productions/_starter/Production.tsx`.
- Never add a second camera controller.
- Never duplicate `CameraRig`, `viewAxisFocus`, `seatCardPos`, or `viewFor` inside a production.

## 3. Timing math

- **Units:** time is in frames at 30 fps. Convert with `secToFrame(sec, fps)`.
  - Dialogue sync comes from `voice/words.json`.
  - A visual reaction lands **2 frames before** its word: `reactionFrame(words, i, fps)`.
- **Loop:**
  - `TOTAL_FRAMES % 90 === 0`.
  - The last frame must hand off to frame 0. Anything animated at f0 must match the pose at `TOTAL_FRAMES`.
  - Periodic motion uses `Math.sin(2π · frame / P)` where `P` divides `TOTAL_FRAMES`.
- **Remotion `interpolate`:** always pass `{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }` unless you want overshoot. Add an `easing` (`Easing.bezier(...)`, `Easing.out(Easing.cubic)`).
- **Engine easing** (`engine/core/easing.ts`): `clamp`, `lerp`, `lerp3`, `smootherstep`. Prefer these inside 3D code so curves match the camera helpers.
- **Remotion `spring({ frame: frame - start, fps, config: { damping, stiffness, mass } })`:** use for UI and prop pops. For character beats, prefer the studio curves:
  - `springPop(frame, trigger, peak = 1.25, duration = 12)`: overshoot that settles exactly to 1.
  - `strikeEnvelope(frame, impact, { windup: 4, hold: 6, follow: 8 })`: the 4-6-1-8 impact grammar from `motion.md`. Its `impact` flag is true on exactly one frame; drive kicks and SFX from it.
- **Holds:**
  - A hold is alive, not frozen. Camera hold creep is `REF_PUSH_CREEP = 0.0014` (or `0`); character holds blink with `blinkLidAt`.
  - Don't add a slow monotonic zoom "for life".
- **Snap rhythm:** comic hits can step at 15 Hz (`snap15hz` kicks, or `Math.floor(frame / 2) * 2` for 2s stepping). Use this deliberately on accents, never globally.

## 4. Sequences, shots, transitions

- `<Sequence from={a} durationInFrames={n}>` resets `useCurrentFrame()` to 0 inside it. That suits overlays and self-contained inserts.
  - **The 3D world stays in one `ThreeCanvas` driven by the global frame.** Do not wrap the canvas in per-shot Sequences; switch shots with `shotAt(SHOTS, frame)` and camera keys.
  - Each extra canvas is a separate WebGL context and costs VRAM.
- **Transitions:**
  - `cut`, `dissolve`, `wipe`, and `flash` live in the shot data (`ShotTransition`) and the post/editorial layer.
  - Light and DOF change **only on hard cuts**.
  - `<TransitionSeries>` (`@remotion/transitions`) is not installed. Don't import it; extend the existing transition data instead.
- **Audio:** `<Audio src={staticFile(...)} />` is for preview only. The master mux maps video from input 0 and audio from input 1, because Remotion writes silent audio.

## 5. Animating 3D objects and props

- Drive `position`, `rotation`, `scale`, and material uniforms from props computed from `frame`. Avoid imperative mutation in effects.
- **Hand → prop contact:**
  - Get the hand position with `actorHandWorldPos(id, pose, side, base, camPos, height, { seatRadius, forwardOffset })`.
  - Render the matte 3D prop from `engine/props/` at that point, the way the starter renders `DrinkCup3D`.
  - Props are pure 3D, never 2D stickers.
- **Throws, falls, and bounces:** compute analytically per frame, for example `y = y0 + v0·t − ½g·t²` with `t = (frame − start) / fps`.
  - Clamp at the ground (`y ≥ 0`, or the surface top from `*.boxes.json`).
  - Model bounces as a decaying piecewise parabola.
  - Collision clearance must pass `checkPropOverlap`.
- **Visibility culling:** hide objects that come too close to the lens, or whose silhouette would clip. Do this with a pure predicate of `(frame, camPos)` and cover it with a test (see `tests/*.test.ts`).
- **No ice-skating:** any actor XZ displacement goes through `computeWalkState()`. Never slide an actor in `stance: 'stand'`.

## 6. Materials and look in motion

- Use matte only: `useTwoToneMaterial` / `twoTone()`, `shininess: 0`, roughness ≥ 0.82. No plastic sheen.
- Animate emissive or practical lights sparingly. Local lights go through `uLocalLight` Reinhard soft-clamp, so check for over-bloom on amber/night stills.
- Size every pixel value with `pxScale(height)` (`height / 1920`). Never hard-code px for 1080×1920 only.

## 7. Motion graphics and overlays (DOM layer)

- **Zero 2D HUD boxes.** On-screen information is diegetic: it lives on 3D props, signs, or screens in the set.
- **Allowed DOM:**
  - Subtitles at `SUB_STACK = 'label-above'` (y 1485–1690 px × `pxScale`), kept clear of mouths and shot transitions.
  - Thumbnail compositions (separate compositions, safe zone y 295–1630, x < 920).
- **Text animation:** chunk with stable boundaries; no mid-chunk blink and no gaps between chunks (see `buildStarterSubtitles`). Animate opacity and translate with clamped `interpolate`.

## 8. GPU and memory hygiene

- Create textures, materials, geometries, and render targets once (`useMemo`) and **dispose them in effect cleanup**. Pattern: `ActorBillboard.tsx`, `useTwoToneMaterial`, `PostStack`.
- Update a persistent `CanvasTexture` by setting `needsUpdate = true` only when its key changes (`poseKey`). Never allocate one per frame.
- Load GLB sets through `GlbSet` / `classifyGlbSurface()`. Keep `kampung.glb` ≤ 24 MB (cap 28 MB).
- Set `REMOTION_TMP` to a large disk before rendering, and clean `remotion-webpack-bundle-*` leftovers (ask first).

## 9. Debug playbook

| Symptom | Likely cause | Fix |
|---|---|---|
| Flicker or different result per render | Non-deterministic value (`Math.random`, time, accumulated state) | Make it a pure function of `frame`; use `random(seed)` |
| Preview fine, render jumps | `useEffect` side effect, or `useFrame` delta animation | Move to `useLayoutEffect` or compute in render |
| Shadow lags one frame | Light target set in `useEffect` | `useLayoutEffect` (see `Stage.tsx`) |
| Blank or black first frames | Asset loaded without `delayRender` | Wrap the load in `delayRender`/`continueRender` |
| Memory grows over a long render | Per-frame allocation, undisposed textures or RTs | `useMemo` + dispose; reuse buffers |
| Actor slides | XZ moved without walk state | `computeWalkState()` |
| Prop sinks or floats | Wrong surface height | Read `*.boxes.json` / `ergonomicBaseY`; run spatial checks |
| Camera too busy | Several moves per shot, or handheld | One idea per shot, `handheld: 0`; measure with `npm run camstats` |

## 10. Verify before a gate

1. `npm run check`: typecheck plus all engine, spatial, rig360, walk, matte, and Python tests. **Must be 100% green.**
2. `npm run still -- <slug>` on key frames (first, impact, last, and loop seam). Inspect the pixels.
3. `npm run preview -- <slug>` for motion (G3). Check timing against words, holds, and loop.
4. `npm run camstats -- <slug>` against `motion.md` before G3.
5. Stop at the gate and wait for the user's explicit approval.

For a deep teamwork or calibration audit of a motion change, run the `redshift` skill's §10 (Workflow H). For general Remotion API questions, the `remotion:*` skills and `remotion:remotion-docs` are authoritative; this skill adds the studio rules on top.
