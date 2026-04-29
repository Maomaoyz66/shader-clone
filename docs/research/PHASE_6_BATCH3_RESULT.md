# Phase 6 batch 3 — result

Captured: 2026-04-28, after applying the 5 fixes from `PHASE_6_COMPARE.md` priority table (#3, #10, #1, #2, #4).

Quality gates after each sub-step:

| Step | Description | typecheck |
|---|---|---|
| 3.1 | Cull leaked meshes (AboutScene + ContactScene) | ✅ |
| 3.2 | Camera reframe `[0,1,18] fov 28` → `[0,1,9] fov 35` | ✅ |
| 3.3 | Hero model offset right, video plane downsized to 2.4×1.8 at +X, h1 + caption moved to left half with `anchorX="left"` | ✅ |
| 3.4 | Postprocessing intensities cut: Vignette `0.7→0.35` / CA `0.0015→0.0004` / Scanline `1.25→0.6` & `0.05→0.025` / Noise `0.04→0.02` | ✅ |
| 3.5 | EffectComposer `multisampling={0} enableNormalPass={false}` (replaces user's `disableNormalPass` which is not a valid prop in this version) | ✅ |

Cull logs from browser console at boot — confirms the cull `useEffect` fires correctly:

```
[batch3] culled: render-plane
[batch3] culled: Bank_Vault002
[batch3] culled: Cube008
[batch3] culled: Cube002
[batch3] culled: defaultMaterial
… (5 names × ~2 scene trees = ~10 logs)
```

`useScrollStore.scrollProgress` matched `lenis.scrollTo` target to ≥4 decimals at every node — scroll wiring still correct after fixes.

---

## Node-by-node before / after

### P = 0.00 — Hero

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.00](compare/clone_P00.png) | ![b3 P=0.00](compare/clone_b3_P00.png) |

**Wins**
- ✅ **Hero h1 is now visible** ("A Creative Development Studio, Plugged into the Future") in white serif on the left half — was completely missing in batch 2.
- ✅ **Showreel video plane shows real content** (an actual project frame — Whipt / Alamance Foods product mockup) instead of a static SHADER boot-screen-looking still.
- ✅ Plane is sized + positioned correctly on the right per the new `[2.5, 1.0, 0.6]` `[2.4, 1.8]` config.
- ✅ Vignette + CA much softer; the parasitic red/cyan fringe is gone.

**Regressions / still broken**
- ⚠️ **Computer model (`computer.glb`) is not visible.** With the 2.4 × 1.8 video plane sitting at z=0.6 in front of the model at world `(2.5, -0.8, 0)`, the model is occluded by the plane plus pushed below frame. Either the model needs to render above/around the plane (offset further +X or -Y), or the plane needs to be inset *into* the model's screen face.
- ⚠️ **Caption "Scroll to Inspect Our Closed Deals" still not visible** at `[-3.5, -1.5, 0]`. The font is correct (drei default fallback) but at fontSize 0.1 it may be too small / contrast against the lower lavender band may be too low.
- ⚠️ **Bottom-of-viewport lavender/grey band persists.** The `multisampling={0} enableNormalPass={false}` change did NOT eliminate it — the band is still clearly visible in the lower half. Strongly suggests Scanline shader is the source (next-batch test: try removing Scanline entirely).

### P = 0.04 — Hero / Selected Work boundary

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.04](compare/clone_P04.png) | ![b3 P=0.04](compare/clone_b3_P04.png) |

**Wins**
- ✅ **Selected Work plane is now visible** in the middle-bottom (eHealth Arena 3D showroom render) — was completely hidden in batch 2 by the giant 6×4.5 hero plane.
- ✅ Hero h1 still readable on the left.
- ✅ Showreel content evolves (now showing the same retro computer with SHADER on screen — looks like the actual showreel.mp4 progressing through frames).
- ✅ Tri-band background seam from batch 2 is much less aggressive (still mildly visible, top navy → bottom lavender, but no warm-brown middle stripe).

**Regressions / still broken**
- ⚠️ Bottom band still present (same lavender Scanline-suspect issue).
- ⚠️ The two visible planes (hero showreel + work project) overlap awkwardly because both are at roughly the same screen depth — original had a curving film-strip with multiple planes simultaneously, single project does not match.

### P = 0.08 — About Us start

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.08](compare/clone_P08.png) | ![b3 P=0.08](compare/clone_b3_P08.png) |

**Wins**
- ✅ **`render-plane` mesh is gone** (was the giant white slab covering the upper half of the viewport in batch 2). Console confirms `[batch3] culled: render-plane` fired.
- ✅ The eHealth Arena work plane is now clearly visible inset.
- ✅ `cogs` / vault-handle wireframe is visible behind the plane — at least the bank vault scene is starting to render content rather than blank floor.

**Regressions / still broken**
- ⚠️ **Bank vault subparts (`wall`, `inner-door`, `outer-door` ×3, `rod` ×3) are now visible as light-grey rivetted slabs** filling most of the upper viewport. These were occluded by the bigger leaks before, but now that `Bank_Vault002` and `defaultMaterial` are culled, the scaffolding around them is exposed. The user-supplied cull pattern `/^Bank_Vault\d+$/` only matches names like `Bank_Vault002`; it does NOT match `wall`, `outer-door`, `inner-door`, `rod1-3`. Consider widening the pattern in batch 4 to catch the named vault parts as well, or selectively keep only the door+handle and cull the back walls.
- ⚠️ **Bright white floor at the bottom-of-viewport** is still rendered. We culled `defaultMaterial` (scale `[100, 100, 100]`) so this floor is some other mesh — likely a bank-vault floor mesh. Need a wider-pattern cull, OR move all about-scene wrappers further from the camera so their nested geometry doesn't dominate the foreground.

### P = 0.20 — About Us body (mid)

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.20](compare/clone_P20.png) | ![b3 P=0.20](compare/clone_b3_P20.png) |

**Wins**
- ✅ **Bank vault hardware (door + handle wheel + rivets) is now clearly visible and reasonably well-lit** — was buried behind giant white slabs in batch 2.
- ✅ The aggressive grey-on-cream bg is gone; the lerp is correctly holding at the cream `#f0ead8` stop.
- ✅ CA and vignette dialed back; the vault hardware reads cleanly now.

**Regressions / still broken**
- ⚠️ **The vault is still huge / wall-filling.** The vault wall + wrap-around rivetted plate dominate the entire upper 70 % of the viewport — original at this scroll has a tabloid editorial layout with three columns of body text + an IT-guy character on the right. The bank model needs to be much smaller AND offset to one side (the original vault appears later in the scroll, not at P=0.20).
- ⚠️ **Bright white floor at the bottom** persists (same culprit as P=0.08).
- ⚠️ **Navy band on the right edge.** A vertical slice of dark navy ~50 px wide bleeds in from the right of the viewport — could be aspect-mismatched canvas or an additional un-culled background mesh.
- ⚠️ **No body-copy text rendered** — original has ~750 chars of serif body copy here. The text is not yet wired into the about scene.

### P = 0.44 — About → Contact transition

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.44](compare/clone_P44.png) | ![b3 P=0.44](compare/clone_b3_P44.png) |

**Wins**
- ✅ **`phones.glb` is now framed at a sensible distance** and clearly recognisable as a vintage rotary-style telephone with SHADER branding visible on the case + buttons + handset cradle visible.
- ✅ Background lerp transitioning correctly between cream and dark.
- ✅ CA + vignette much softer.

**Regressions / still broken**
- ⚠️ **No transition reveal content** — original at this P shows a heavy zebra-wave graphic with a glowing serif title "Still Not Convinced We're Serious About Business?". The clone shows just the phone close-up. Out of scope for batch 3 (deferred to batch 4 or later).

### P = 0.70 — Contact deep

| Batch 2 | Batch 3 |
|---|---|
| ![b2 P=0.70](compare/clone_P70.png) | ![b3 P=0.70](compare/clone_b3_P70.png) |

**Wins**
- ✅ **Phone framing is much more sensible** — chassis fills the right portion of the viewport with the SHADER badge visible, antenna rod readable. Was a steeply-tilted close-up in batch 2; now a 3/4 product-shot angle.
- ✅ Dark sky on the left (correct for the contact-zone hold color `#050505`).
- ✅ CA fringing on phone edges is dialed back to almost-imperceptible.

**Regressions / still broken**
- ⚠️ **No "Check Out This Golden Tie" reveal**, no clapping-business-people, no contact details. Still a single static phone model where the original has a multi-stage reveal. Out of scope for batch 3.

---

## Per-fix verdict (against the 5 items)

| # | Fix | Status | Notes |
|---|---|---|---|
| 3.1 | Cull leaked about/contact meshes | ✅ working but **too narrow** | Console confirms 5 cull patterns fire. The user-supplied patterns caught `defaultMaterial` (the scale 100 sky), `render-plane`, `Bank_Vault002`, `Cube008/002`. They did NOT catch `wall`, `inner-door`, `outer-door[001-002]`, `rod[1-3]`, `cogs`, `big-handle`, `handle`, `tie` — those are still rendered and now dominant at P=0.08 and P=0.20. Recommend widening in batch 4. |
| 3.2 | Camera reframe to `[0,1,9] fov 35` | ✅ delivered | Hero h1 + work plane are now visible at sensible scale. Side effect: bank vault inside about scene is huge because the new camera distance is closer. |
| 3.3a/b | Model offset right + plane resized + repositioned | ⚠️ partial | Plane lands correctly but `computer.glb` itself is no longer visible — plane occludes it. Needs a follow-up: either offset model further or inset plane into the monitor face. |
| 3.3c | Text moved to left with `anchorX="left"` | ✅ for h1, ⚠️ for caption | h1 reads cleanly. Caption at `fontSize=0.1` is invisible — too small or low contrast against the bottom band. |
| 3.3d | Drop font prop, let drei use fallback | ✅ delivered | drei renders Roboto fallback (no STIX TTF in `public/fonts/`, only the 3 MSDF PNG atlases — `stix_regular.png`, `stix_medium.png`, `stix_bold.png`). For batch 4 we may want to wire those MSDF atlases via troika directly. |
| 3.4 | Postprocessing dial-back | ✅ delivered | All four effects cut by ~50 %. Visible improvement on every screenshot. The CA fringe specifically went from "broken" to "tasteful". |
| 3.5 | Investigate bottom grey/lavender band | ❌ **did not work** | `multisampling={0} enableNormalPass={false}` did not eliminate the band — it is still clearly present at P=0.00 and P=0.04. Strongly suspects the **Scanline pass**: it produces a regular vertical-stripe pattern that, combined with low-frequency noise + vignette, integrates into a visible lavender "haze" in the lower half. Recommend batch 4 disable Scanline temporarily and re-screenshot to confirm. |

---

## Batch 4 recommendations

**A. Critical / cheap — do first**

1. **Wider about-scene cull.** Add to `CULL_PATTERNS` in `AboutScene.tsx`: `/wall/i, /^outer-door(\d{3})?$/i, /^inner-door$/i, /^rod\d+$/i, /cogs/i, /handle$/i, /^big-handle$/i`. Re-screenshot — at P=0.08 the bank-vault scaffolding should clear out, leaving just the actual prop hero (`Bank_Vault002` is already culled, so we may need to selectively *keep* one mesh instead — flip the strategy to allow-list and explicit name).
2. **Disable Scanline temporarily** to prove it is the source of the bottom band. If yes, either (a) replace Scanline with a CSS overlay, or (b) re-introduce at much lower density (0.2) and lower opacity (0.01) only.
3. **Hero plane / model occlusion.** Move the video plane to z=0.55 and reduce size to 1.6×1.2; OR move the computer model wrapper to `[3.0, 0, 1]` so the model's monitor face is co-planar with the plane. Goal: see *both* model body AND plane in same frame.
4. **Caption visibility.** Bump caption fontSize to 0.18 and switch color to `#fcf9f3` with a slight outline (`outlineWidth={0.005} outlineColor="#000000"`) so it survives both dark and lavender backgrounds.

**B. Content-rebuild — bigger lift**

5. **About scene rebuild.** Original at P=0.20 is editorial copy + IT-guy character, not a giant bank vault. Either (a) defer the vault prop to a later milestone within the about range and put 3-column body copy (rendered as drei `<Text>` with `maxWidth`) in the foreground at P=0.20, or (b) accept a stylistic deviation and at least tune the vault size + offset + lighting so it reads as "intentional prop" rather than "bug".
6. **Selected Work film-strip.** SelectedWorkScene currently shows one plane at a time; original's curved film-strip is 3-4 planes simultaneously. This is its own batch.
7. **Contact reveal.** The Golden Tie title + cheering business-people + footer reveals are what the original packs into the 56 % contact range. None of this exists in the clone yet; this is a multi-step asset + scene rebuild.

**Recommended next batch order:** 1, 2, 3, 4 (all cheap, mostly independent — same pattern as batch 3). Bigger items 5-7 should each be their own batch.
