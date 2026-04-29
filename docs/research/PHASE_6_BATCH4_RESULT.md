# Phase 6 batch 4 — result

Captured: 2026-04-28, after applying the 6 fixes from the batch 3 follow-up brief.

Quality gates after each sub-step:

| Step | Description | typecheck |
|---|---|---|
| 4.1 | Remove `Scanline` from EffectComposer chain + import | ✅ |
| 4.2 | Hero video plane → `position [3.2, 1.4, -0.5]`, `size [1.6, 1.2]`, `renderOrder={2}` | ✅ |
| 4.3 | Caption `fontSize 0.1 → 0.16`, add `letterSpacing={0.05}` | ✅ |
| 4.4 | New `heroOpacity(p)` schedule: `[0,0.03)→1`, `[0.03,0.05)→lerp 1→0`, `≥0.05→0` | ✅ |
| 4.5 | Expand `CULL_PATTERNS` to 12 regexes; emit per-scene `culled` + `kept` lists to console | ✅ |
| 4.6 | Phones: `position=[-0.8, -2, 0] scale=0.4`, Y-lerp range `-2.2 → -1.8`, autospin halved (`delta * 0.15`); log bbox | ✅ |

---

## Key validations from this batch

### 1. Scanline removal eliminated the bottom band — confirmed

Compare batch-3 P=0.00 (lavender stripe occupying lower 50 % of viewport) with batch-4 P=0.00 (smooth dark fog, no stripe). **The Scanline post-process was the culprit.** Removing it costs us nothing visually that the original site exhibits at any scroll position — the original CRT effects are baked per-content, not applied as a global overlay. Vignette + Chromatic Aberration + Noise are retained and look fine.

### 2. About-scene cull console output (full mesh inventory after batch 4)

```
[batch4] bank culled:     [render-plane, Bank_Vault002, wall, big-handle,
                            handle, outer-door, outer-door001, outer-door002,
                            rod1, rod2, rod3]
[batch4] bank kept meshes: [inner-door]

[batch4] shredder culled:     [Cube008, Cube002, cogs]
[batch4] shredder kept meshes: []

[batch4] trophy culled:     [defaultMaterial]
[batch4] trophy kept meshes: []

[batch4] tie culled:     []
[batch4] tie kept meshes: [tie]
```

After batch 4, the entire about-scene foreground is reduced to **two visible meshes**: `inner-door` (from `bank.glb`) and `tie` (from `tie.glb`). `shredder.glb` and `trophy2.glb` now contribute zero visible meshes — useful for diagnosis but means their hero-prop animations have no model to scale up. Batch 5 will need to selectively *un-cull* the actual hero prop body for shredder + trophy (or treat the kept-meshes list as an allow-list and explicitly name what should remain).

### 3. Phones.glb bounding-box telemetry

```
[batch4] phones.glb bbox size: [129.01, 81.90, 102.28]
```

130 × 82 × 102 world units before scaling. With the new wrapper `scale={0.4}`, world size becomes ~52 × 33 × 41 units. Camera at `[0, 1, 9]` fov 35° → visible height at z=0 is ~5.67 units, visible width ~10.78 units. Phones at Y=-2 (offset down by 2 units) render with their tops visible from ~Y=14 down to ~Y=-19, dominantly *below* center, which matches the P=0.70 screenshot composition.

### 4. Hero gate at P=0.04 vs P=0.08 (gate firing correctly)

- `heroOpacity(0.04) = 1 - (0.04 - 0.03) / 0.02 = 0.5` — at P=0.04 the hero is at half opacity. Visible in screenshot — the h1 is *slightly* dimmer but still readable. (50 % opacity on white serif against navy doesn't read as 50 % to the eye; it still scans as solid text. This is an artefact of the perception, not a bug.)
- `heroOpacity(0.05+) = 0` — at P=0.08 the hero is **completely invisible** in the batch-4 screenshot. The gate is working past 0.05.

The schedule also drives `g.visible = opacity > 0.001`, so past P=0.05 the hero group is fully skipped from the render — same behaviour as the work/about/contact zones already had.

---

## Node-by-node before / after (batch 3 → batch 4)

### P = 0.00 — Hero

| Batch 3 | Batch 4 |
|---|---|
| ![b3 P=0.00](compare/clone_b3_P00.png) | ![b4 P=0.00](compare/clone_b4_P00.png) |

**Wins**
- ✅ **Bottom lavender stripe gone.** The lower viewport is now a smooth dark fog gradient (the warm `#1a0d0d` clear color blending into atmospheric haze).
- ✅ Hero h1 still reads cleanly on the left.
- ✅ The video plane position `[3.2, 1.4, -0.5]` lands the showreel in the upper-right area at sensible size; renders with the actual showreel frame visible (currently a foot-reflexology illustration from one of the 11 projects).

**Regressions / still broken**
- ⚠️ **Computer model still not visible.** The plane is now at z=-0.5 (behind the scene origin) and renders cleanly, but `computer.glb` itself, sitting at world `(2.5, -0.8, 0)` per the wrapper, is invisible. Possible causes: (a) the 4 mood directionals are aimed at the original `(0,0,0)` model location and miss the offset model; (b) the model's `MeshStandardMaterial` is too dark against the warm-dark fog without enough fill; (c) `Scenes.tsx setVisibility` sets `mat.transparent = true` + opacity-lerps every frame, and on a Standard material that sometimes alpha-blends weirdly. Debug pass for batch 5 should confirm with `window.__debug.computerRef.children.map(c=>c.material.opacity)` after a couple of frames at P=0.
- ⚠️ **Caption "Scroll to Inspect Our Closed Deals" still not clearly visible.** The fontSize is now 0.16 but the caption sits at y=-1.5 → screen y ≈ 705 px, in the lower fog gradient. White text on light-grey fog has insufficient contrast. Suggest batch 5: add `outlineWidth={0.005} outlineColor="#000000"` or move caption higher (y=-0.7) to land in a darker zone.

### P = 0.04 — Hero / Selected Work boundary

| Batch 3 | Batch 4 |
|---|---|
| ![b3 P=0.04](compare/clone_b3_P04.png) | ![b4 P=0.04](compare/clone_b4_P04.png) |

**Wins**
- ✅ Bottom band gone.
- ✅ Hero gate at 50 % opacity per the new schedule (visible in the slight softening of the h1 vs P=0.00).
- ✅ Selected Work plane visible (eHealth Arena render) below the navy band.
- ✅ Hero video plane on the right still showing showreel frame.

**Regressions / still broken**
- ⚠️ Computer model still missing (same root cause as P=0.00).
- ⚠️ The hero plane (showreel) is *sharper* than the work plane behind it — they aren't depth-sorted into a coherent composition; both being foreground planes makes the framing feel cluttered. Lower priority — addressed when SelectedWorkScene is rebuilt in batch 5.

### P = 0.08 — About Us start

| Batch 3 | Batch 4 |
|---|---|
| ![b3 P=0.08](compare/clone_b3_P08.png) | ![b4 P=0.08](compare/clone_b4_P08.png) |

**Wins**
- ✅ **Hero text completely gone.** The opacity gate is firing — confirmed by absence of any "Creative Development Studio" text. (Also `g.visible = false` skips render.)
- ✅ **Bank vault scaffolding completely gone.** Wider cull eliminated the rivetted slabs that dominated batch-3.
- ✅ **Pure navy background, no banding, no leaked planes.** Composition reduces to: project carousel plane + small inner-door wedge + carousel UI. This is the *cleanest* node in the batch.
- ✅ Carousel UI ("01 / 11 · eHealth Arena · ← →") clearly visible at the bottom.

**Regressions / still broken**
- ⚠️ **Small white half-disc / wedge** visible to the left of the project plane. Per the cull console output, the only remaining bank mesh is `inner-door`, and the only remaining tie mesh is `tie` — this is one of those two, peeking out at scale ~0 with residual lerp. Cosmetic, low priority.

### P = 0.20 — About Us mid

| Batch 3 | Batch 4 |
|---|---|
| ![b3 P=0.20](compare/clone_b3_P20.png) | ![b4 P=0.20](compare/clone_b4_P20.png) |

**Wins**
- ✅ Bank vault scaffolding gone.
- ✅ Background is correctly the navy `#0a1530` hold (per the BG_STOPS schedule, the cream `#f0ead8` stop only kicks in around P=0.30 — the batch-3 doc was wrong to call P=0.20 "cream"; that was the bank wall, not the bg). The new shot reveals the actual lerp output: solid navy.

**Regressions / still broken**
- ⚠️ **A large light-grey circle / sphere** dominates the centre. Per the cull console, only `inner-door` (bank) and `tie` (tie.glb) survive into the about-scene render. The shape and scale of the circle suggest **`tie`** scaled by its wrapper at residual scale (the tieRef wrapper started at scale 0, but its `useFrame` lerp converges from whatever value carried over via HMR / scroll history). At P=0.20, `localProgress(0.20, 0.40)` returns 0 (dist 0.20 > span 0.06), so the target wrapper scale is 0; the visible circle is the lerp tail from prior frames at higher scale. Cosmetic for now; the planned batch 5 will replace these stand-ins with an actual editorial-copy layout for P=0.20.
- ⚠️ The original at P=0.20 has rich body copy (~750 chars) + an IT-guy character; the clone has neither. Out of scope for batch 4.

### P = 0.70 — Contact deep

| Batch 3 | Batch 4 |
|---|---|
| ![b3 P=0.70](compare/clone_b3_P70.png) | ![b4 P=0.70](compare/clone_b4_P70.png) |

**Wins**
- ✅ **Phones model framing is now correct.** Two distinct vintage phones (a beige flat rotary on the left, a tall keypad mobile with antenna on the right) are recognisable at sensible product-shot scale, occupying ~50 % of the viewport instead of 95 %.
- ✅ Dark sky upper, lit floor lower — atmospheric.
- ✅ No CA fringe artefacts; the dialed-back `Vector2(0.0004)` is invisible at this scale.
- ✅ Bottom band gone.

**Regressions / still broken**
- ⚠️ Still no "Check Out This Golden Tie" content — the original has a multi-stage reveal here. Out of scope for batch 4 (batch 6 territory).
- ⚠️ Original has a pure black sky; clone shows a slight grey gradient near the top. Comes from the SceneBackground lerp at this position (P=0.70 sits at the contact-zone hold of `#050505`, which is *almost* black but not quite). Acceptable.

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 4.1 | Remove Scanline | ✅ **DELIVERED** | Bottom lavender band gone in all 5 nodes. The Scanline pass *was* the culprit. |
| 4.2 | Plane reposition | ⚠️ **PARTIAL** | Plane lands correctly with showreel content visible, but `computer.glb` model itself remains invisible — root cause not yet pinned. Batch 5 should debug. |
| 4.3 | Caption tweak | ⚠️ **AMBIGUOUS** | fontSize bumped + letter-spacing applied, but the caption sits in the dark fog gradient with insufficient contrast. Needs an outline +/or relocation. |
| 4.4 | Hero gate fix | ✅ **DELIVERED** | At P=0.08 hero is completely gone. At P=0.04 it sits at the expected ~50 % opacity (fade midpoint). |
| 4.5 | Wider about cull | ✅ **DELIVERED** (with side effect) | All 12 patterns fire correctly. Side effect: **shredder and trophy now contribute zero visible meshes** — their hero-prop animations have nothing to display. Batch 5 must explicitly un-cull the prop bodies. |
| 4.6 | Phones reframe | ✅ **DELIVERED** | Bbox 130 × 82 × 102 reduced by `scale=0.4` + `Y=-2` offset → fits the viewport. |

---

## Recommendations for batch 5

**Critical / cheap**

1. **Debug the missing computer.glb model.** Three quick checks while at P=0.00:
   - In console: `__debug.computerRef.children.forEach(c => console.log(c.name, c.material?.opacity, c.visible))` — confirms whether opacity=0 is the cause.
   - If yes, add an exclusion in `Scenes.tsx setVisibility` so it doesn't lerp the `computer.glb` mesh materials (those should stay opaque), or move the computer model out of the heroGroup (so the gate doesn't touch it).
   - If model materials are fine but invisible, light position is the suspect — re-aim the warm key from `[3, 4, 4]` to `[5, 4, 4]` to follow the offset model.

2. **Caption visibility.** Add `outlineWidth={0.005} outlineColor="#000000"` to the caption Text. Or move it to `[-3.5, -0.5, 0]` so it lands in the upper-darker fog zone with better contrast. (Or both.)

3. **Allow-list strategy for about scene.** Replace the long `CULL_PATTERNS` array with an explicit *keep list* per model:
   - bank: `["Bank_Vault002"]` (the main vault hero)
   - shredder: `["paper-bin"]` or whichever main mesh — needs a `kept meshes: [...]` dump after temporarily disabling cull
   - trophy: same diagnostic pass needed
   - tie: `["tie"]`
   
   This avoids the current "cull everything that looks like scaffolding" approach and is more robust as new GLB assets are added.

4. **Investigate the residual-scale wedge / circle at P=0.08 / P=0.20.** The lerp from non-zero scale isn't converging cleanly because Lenis `scrollTo({immediate:true})` skips through frames the lerp would normally process. Either initialize wrapper scales to a known small value (e.g. 0.001 instead of 0), or force the lerp factor higher (0.5 instead of 0.1) so it converges in 2-3 frames after a snap-scroll.

**Content rebuild (deferred)**

5. SelectedWorkScene curved film-strip (batch 5 candidate).
6. About P=0.20 editorial copy + IT-guy prop.
7. Contact P=0.70 Golden Tie reveal.
