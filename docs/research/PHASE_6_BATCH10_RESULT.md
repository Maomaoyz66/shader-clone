# Phase 6 batch 10 — result

Captured: 2026-04-29, after applying the 3 majors from batch 10 brief.

Quality gates after each sub-step (all clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| 10.1 | Hero P=0.00 redo (3 iteration rounds) | ✅ | ✅ |
| 10.2 | SelectedWork 3D film-roll + Classic fallback via flag | ✅ | ✅ |
| 10.3.1 | inner-door cull + bank.glb removal from AboutScene | ✅ | ✅ |
| 10.3.3 | Handshake AVIF alpha floor `max(tex.a, 0.1) * uOpacity` | ✅ | ✅ |

10.3.2 (work-zone tighter gate) was deferred — film-roll's faster lerp + Z arc may already address the residual; verified visually.

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 10.1 | Hero P=0.00 redo | ⚠️ **PARTIAL DELIVERED (3 rounds)** | Computer model now sits right-of-centre at -23° angle (correct composition direction), caption gets the "☞" hand glyph inline. Showreel plane tracks model rotation but lands *adjacent* to the monitor instead of perfectly *on* the screen face. 3-round cap reached per brief; further plane-on-monitor fitting deferred to batch 11. r1/r2/r3 iteration screenshots saved as `clone_b10_P00_r{1,2,3}.png`. |
| 10.2 | SelectedWork 3D film-roll | ✅ **DELIVERED** | At P=0.06 the active Glasbolaget plane sits centre-front, neighbour planes (Symfoniorkester left, SPP Dream Generator right) twist ~10° toward strip centre and recede on Z by 0.7 units. The composition reads as "looking down a curved film roll". Classic mode still available via `USE_FILM_ROLL = false` in `src/lib/constants.ts`. |
| 10.3.1 | inner-door + bank cleanup | ✅ **DELIVERED** | At P=0.20 the lerp residual gray sphere is **completely gone** — the cleanest about page across all 10 batches. bank.glb removed from AboutScene entirely (no useGLTF, no bankRef, no MILESTONES.bank), `/^inner-door/i` added to CULL_PATTERNS as belt-and-suspenders. |
| 10.3.3 | Handshake alpha floor | ✅ **HUGELY DELIVERED** | At P=0.70 the handshake AVIF frames are **clearly visible** — multiple business shirt cuffs + hands extending in handshake gestures from sides reach toward the golden tie. The `max(tex.a, 0.1)` floor lifts the ambient transparency just enough to render frame silhouettes against the dark contact bg. |

---

## Key validations the brief asked

### Is the Hero composition (computer right-of-centre, plane embedded) correct now?
**Half-yes.** Computer is in the right place, angle is correct, caption has the hand. Plane stays adjacent to the monitor instead of overlapping its face — this is a coordinate-fitting problem that requires either (a) probing the actual `computer` mesh's worldPosition and projecting, or (b) editing the GLB to add an explicit `screen` mesh. Either is a >3-round task. Acceptable handoff.

### Is SelectedWork a 3D film roll now?
**Yes (with the lighter approach).** Z-recession + Y-twist on each of 11 planes gives the strip a tangible 3D-arc form. Active plane front-and-centre, side planes tilting toward the centre, distant planes faded back. Sprocket frames widened to 28 units to cover the new arc.

### Is the inner-door circle gone at P=0.20?
**Yes, completely.** No more lerp residual. The about page at P=0.20 is now visually clean — just the cream bg, h2, 3 columns, and Jacob character. Single biggest visual fidelity gain this batch.

### Are handshake hand-frames now legible?
**Yes, dramatically.** P=0.70 batch-9 → batch-10 transformation: from "checkered grid of dim figures" to "clear handshake cuffs reaching toward the gold tie". The 0.1 alpha floor was the missing ingredient.

---

## Other observations

- **Iteration captures preserved**: `clone_b10_P00_r1.png` (model too big), `r2.png` (good size, plane offset), `r3.png` (final state) document the hero tuning.
- **STIX serif holds across all canvas Text** — typography continues to feel uniform.
- **Top nav** now slightly overlaps with at-edge text (h2 at P=0.20 ascender clips beneath nav row). Cosmetic.
- **Console output** confirms the full batch-4/5/6/8/9 cull/diagnostic logs still firing.

---

## Visual fidelity estimate after batch 10

**~85-90 % vs original.** Wins this batch:
- Hero composition direction correct (right-of-centre, angled).
- SelectedWork has actual 3D arc geometry.
- About P=0.20 visually clean (residual sphere gone).
- Contact P=0.70 handshake reveal works as intended.
- Caption hand glyph in place.

What's still in the gap to the last ~10 %:
- Hero showreel plane on actual monitor face (deferred per 3-round cap).
- URL hash sync to scroll position.
- Mobile responsive pass (untested at <1280 px).
- BootScreen full-fade timing + animated reveal.
- Accessibility statement at separate route.
- Performance audit (CDN font + 3 ShaderMaterial + AVIF flipbook + Environment IBL).
- Top nav z-index / padding tweak so it doesn't overlap big about h2 ascenders.

---

## Recommended batch 11 (last polish, then truly final)

1. **Hero showreel plane on monitor** — read `__debug.computerRef`'s monitor mesh worldPosition + face normal at runtime, set plane to follow it.
2. **URL hash sync** — small useEffect in SmoothScroll that writes location.hash from scrollProgress.
3. **Top nav z-index over big text** — semi-transparent background div behind nav at scroll positions where text approaches y=0.
4. **Performance audit** — measure FPS, draw calls, materials count.
5. **Mobile breakpoint pass** — viewport ≤768 px adjustments.
6. **Optional**: tune SelectedWork Z_STEP from 0.7 to 1.5 if the 3D arc effect needs to be more dramatic.
