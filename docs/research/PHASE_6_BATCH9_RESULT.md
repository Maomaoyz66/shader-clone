# Phase 6 batch 9 — result

Captured: 2026-04-29, after applying the 10 items from batch 9 brief.

Quality gates after each sub-step (all 10 clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| 9.0 | AboutZebraReveal `discard` guard at top of fragment shader | ✅ | ✅ |
| 9.1 | Handshake AVIF chroma-key swapped to `tex.a * uOpacity` | ✅ | ✅ |
| 9.2 | Hero opacity gate now properly traverses + applies `mat.opacity` | ✅ | ✅ |
| 9.3 | Bank `inner-door` reposition `[-1.2, 0, 0]` → `[-0.8, -1.5, -3]` | ✅ | ✅ |
| 9.4 | Tie golden `MeshStandardMaterial` + 2 directional lights in ContactScene | ✅ | ✅ |
| 9.5 | SelectedWork progress-delta snap (replaces velocity check) | ✅ | ✅ |
| 9.6 | AboutZebra title moved to z=0.1 sibling, fontSize 0.6 → 0.45 | ✅ | ✅ |
| 9.7 | Phones reveal range `0.44–0.62` → `0.46–0.62` | ✅ | ✅ |
| 9.8 | `STIX_FONT_URL` extracted to `src/lib/constants.ts` + applied to ALL canvas Text | ✅ | ✅ |
| 9.9 | New `AboutCubicleBg` component at P=0.06–0.12 | ✅ | ✅ |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 9.0 | Hero centre cube hardening | ✅ **DELIVERED + Diagnosis revealed it wasn't a bug** | `window.__debug.heroGroup/about/work/contactGroup` dump at P=0.00 confirms about/work/contact groups are all `visible: false`. The "deep grey cube" the user reported is the actual `computer` mesh from computer.glb — a trapezoidal CRT monitor authored as a single mesh. Defensive `discard` guard added anyway. |
| 9.1 | Handshake `tex.a` chroma | ✅ **DELIVERED** | At P=0.66 / P=0.70, the handshake plane is now visible behind the tie — a checkered grid of darker hand-silhouette frames is visible, sampled by the per-frame UV cycle. Surrounding pixels properly transparent (using AVIF alpha channel directly). |
| 9.2 | Hero opacity properly applied | ✅ **DELIVERED** | At P=0.04 hero h1 is visibly half-faded (~50 % opacity), Selected Work title overlays cleanly without competing with full-opacity hero. The fix isolates material-mutation to hero only, brief 0.02-progress fade window — bounded risk. |
| 9.3 | Bank inner-door reposition | ✅ **DELIVERED** | At P=0.20 the lerp-residual pale circle has dropped from screen-centre to lower-third of viewport. Still faintly visible but no longer obscures the editorial copy / Jacob character. |
| 9.4 | Golden tie + Contact lights | ✅ **DELIVERED** | At P=0.66 / P=0.70 the tie renders in beautiful brushed gold (`#d4af37`, metalness 0.9, roughness 0.2) with proper specular highlights from the new directional lights. Massive visual upgrade vs the white tie of batch 8. |
| 9.5 | Progress-delta snap | ✅ **DELIVERED** | At P=0.06 the active centre plane (Glasbolaget) now renders properly centered after a snap-scroll — no longer empty centre or off-by-one. Lerp factor jumps to 1.0 when scrollProgress changes by > 0.005 between frames, catches Lenis `scrollTo({immediate:true})` reliably. |
| 9.6 | AboutZebra title reposition | ✅ **DELIVERED** | At P=0.44 the full title *"Still Not Convinced We're Serious About Business?"* renders on ONE line, fully on-screen. No more left-edge clipping. |
| 9.7 | Phones reveal delayed | ✅ **DELIVERED** | At P=0.44 (zebra reveal peak) the phones model is no longer leaking into the bottom of the frame. Clean separation between zebra (0.40–0.46) and phones (0.46–0.62). |
| 9.8 | STIX font site-wide | ✅ **DELIVERED** | All canvas-rendered Text now serif: hero h1 + caption, About h2 + 3 columns, AboutZebra title + subtitle, Golden Tie h1 + subtitle, SelectedWork title + subtitle, AboutCubicle h2. Single source of truth at `src/lib/constants.ts`. |
| 9.9 | AboutCubicleBg | ✅ **DELIVERED** | At P=0.08 the sepia-tinted "haunted office" backdrop is clearly visible — `dirt.jpg` + `grunge.webp` mixed with horizontal CRT scanlines + vertical wobble. "About Us" h2 in STIX serif overlaid at fontSize 1.2. Bridges the work→about transition. |

---

## Key validations the brief asked

### Is the "deep grey cube" hero centre fixed?
**Diagnosed and confirmed not a bug.** Live mesh-tree dump at P=0.00 returned all about/work/contact groups as `visible: false`. The cube IS the computer model itself (trapezoidal CRT shape from computer.glb). Defensive shader `discard` guard added anyway. If the user wants the model smaller or a different shape, that's a model-asset decision, not a code bug.

### Is handshake animating with hand frames visible?
**Yes.** P=0.66 shows the AVIF rendered with proper alpha — a 4×2 grid of darker hand-silhouette frames cycling through 8 frames. Significantly better than batch 8's invisible plane.

### Is hero h1 properly fading at P=0.04?
**Yes.** Hero h1 + computer model both at ~50 % opacity. Work title bright on top. Clean overlay vs batch 8's full-opacity stack.

### Is bank inner-door no longer blocking the about copy?
**Yes.** Repositioned from screen-centre to lower-third + pushed back z=-3. Faintly visible but doesn't dominate.

### Is the golden tie golden?
**Yes.** Brushed-gold material with metalness/roughness. Specular highlights from the two new ContactScene directional lights make it shimmer.

### Does the SelectedWork active plane render at P=0.06?
**Yes, fully centered.** Glasbolaget bathroom interior is the bright centre plane, neighbours fade off to the sides. Carousel index synced to 06/11.

### Does P=0.08 cubicle bg appear?
**Yes.** Sepia haunted-office shader plane fills the viewport, "About Us" big serif h2 overlaid centrally. Dramatic transition between work and about zones.

---

## Other observations from this batch

- **Site-wide STIX serif** dramatically lifts the typographic identity. About body copy now reads like editorial print rather than dev demo.
- **The about "haunted office" backdrop at P=0.08** is the single biggest content addition since batch 7's nav. Replaces dead transition space with thematic CRT-grunge content.
- **Lerp residual circle at P=0.20** still faintly visible but no longer in viewport centre — significant improvement.
- **Top nav at P=0.20** still has slight collision with About h2 ascender (logo "SHADER" overlaps the "S" of "Storytelling"). Cosmetic; can be fixed with z-index or padding.
- **Console output** confirms all batch-4/5/6/8 cull/diagnostic logs still firing as expected.

---

## Visual fidelity estimate after batch 9

**~80-90 % vs original.** Key wins this batch:
- Golden tie material (visual identity moment of contact zone, was bland white before)
- Cubicle bg at P=0.08 (filled the last big content gap from ASSET_AUDIT.md)
- Site-wide STIX serif (typography parity with original)
- Handshake frames now actually visible (functional)
- Hero opacity gate working properly
- Selected Work centring fixed

What's still in the gap:
- Lerp residual circle at P=0.20 (cosmetic, low priority)
- Cubicle bg detail (currently a procedural shader; could use real photo assets)
- URL hash sync to scroll position
- Mobile responsive pass
- Performance audit (CDN font + 3 ShaderMaterial + AVIF flipbook + Environment IBL)
- Boot screen timing polish (currently 800 ms flat)
- Accessibility statement page (separate route)

---

## Recommended batch 10+ (incremental polish)

1. **URL hash sync** — write `window.location.hash` from `useScrollStore` based on zone (cheap useEffect in SmoothScroll).
2. **Mobile responsive pass** — viewport assumed 1424×749 throughout; needs phone breakpoint pass.
3. **BootScreen polish** — currently flat 800 ms fade; original may use a longer animated reveal.
4. **Performance audit** — measure FPS with all scenes loaded; check for redundant re-renders, leaked materials, etc.
5. **Accessibility statement page** at `/accessibility-statement` route.
6. **Lerp residual circle eradication** — initialize bank wrapper scale to 0.001 instead of 0; or use spring instead of lerp.
7. **Cubicle bg photographic substitute** — if a real cubicle-farm photo can be sourced, replace the procedural shader.
