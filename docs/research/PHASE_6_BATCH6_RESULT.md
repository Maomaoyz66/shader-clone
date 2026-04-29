# Phase 6 batch 6 — result

Captured: 2026-04-28, after applying the 5 items from batch 6 (fixes from batch 5) brief.

Quality gates after each sub-step (all clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| 6.1 | BG_STOPS schedule fix — cream stop moves to P=0.18 hold to P=0.40 | ✅ | – |
| 6.2 | Golden Tie title positions — h1 y=3 → 2, subtitle y=2.2 → 1.3, tie y=1 → 0 | ✅ | – |
| 6.3 | Computer-invisibility diagnosis + fix (scale 1.2 → 0.1, cull `background`, defensive fog + light targets) | ✅ | – |
| 6.4 | Handshake AVIF flipbook with UV cycling | ✅ | ✅ (eslint-disable for texture mutation) |
| 6.5 | "g" residual diagnosis via `elementsFromPoint` | ✅ | – |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 6.1 | BG_STOPS reschedule | ✅ **DELIVERED** | Verified at P=0.20: bg is now cream `#f0ead8`, dark `#1a0d0d` editorial copy reads cleanly. Three columns + h2 + Jacob character cutout all visible against high-contrast bg. |
| 6.2 | Golden Tie positions | ✅ **DELIVERED** | At P=0.70: h1 *"Check Out This Golden Tie"* now fully visible, no top clipping. Subtitle *"You made it this far. You deserve a tie-break."* visible (with some chromatic-aberration fringing artifacts on text). Tie model hangs in mid-frame at y=0. |
| 6.3 | Computer model visible | ✅ **DELIVERED** | Verified at P=0.00: retro CRT computer monitor sitting in the middle of the viewport, lit by the warm orange directional. **Diagnosis was the key win** — the original two hypotheses (fog kills it, lights miss it) were both *wrong*. Live mesh dump revealed all 4 meshes were rendering at full opacity and full visibility, just *enormous* (model bbox 31×18×32 × wrapper scale 1.2 = camera inside model). Fixed by scale 1.2 → 0.1 and culling the 415-unit `background` slab. Defensive fog (near 8→12) + shared light target also applied. |
| 6.4 | Handshake AVIF flipbook | ✅ **DELIVERED with caveat** | UV crop working — at P=0.70 a single frame is visible (small pointing-hand glyph in the centre of a darker rectangle). Animation cycles every 100ms (8-frame loop, 800ms total). **Caveat:** the surrounding area within each frame renders as solid black, suggesting the AVIF *does not have an alpha channel* (or three.js isn't decoding it). The `transparent` flag is set but with no alpha to multiply, the black RGB shows through. Deferred to batch 7 — needs either a different texture format or a key-color shader. |
| 6.5 | "g" residual | ✅ **DIAGNOSED** | `document.elementsFromPoint(x, y)` at top-left pixel ranges 5-25 returns the element stack: `DIV.pointer-events-auto` (TopNav) → `DIV#scroll-container` → `CANVAS` → DIV → DIV → HTML. The "g" sits **inside the canvas**, not as an HTML element. Most likely a troika-three-text first-render artifact (drei's `<Text>` lazily emits glyphs on its first frame; the leftmost emit may be at world (0,0,0) which projects to the top-left of the screen at our camera). Cosmetic; not fixed in batch 6. |

---

## Key validations (the brief asked these)

### Is About P=0.20 readable now?
**Yes.** The BG_STOPS rewrite places cream at P=0.20 exactly. The dark `#1a0d0d` Text now reads cleanly. h2 + 3 columns + Jacob character all crisp.

Side effect: the top nav is white text. On the cream bg at P=0.20 it's now low-contrast (white-on-cream). Batch-7 fix candidate: switch nav to scroll-driven adaptive color (cream→dark when bg lerps to cream, dark→cream elsewhere).

### Is the Golden Tie title fully visible at P=0.70?
**Yes.** With y=2 the h1 lands at screen-y ≈ 90 px from top — fully on-screen. Subtitle at y=1.3 lands ~190 px from top, also clean. Tie model at y=0 is centred; auto-rotation is running.

### Did the computer model become visible?
**Yes.** It's the headline win of this batch. The bug was a model-scale issue, not anything in the user's two hypotheses. The diagnostic dump (logged via `[batch6] computer.glb mesh diagnostic`) was decisive — it ruled out opacity / transparency / visibility / frustum-culling as causes by showing all-good values, and the worldPos data combined with the earlier mesh-inventory dump (bbox sizes from PHASE_6_DIAGNOSIS) made the scale problem obvious.

### Is the handshake animating at P=0.70?
**Yes (animating), but rendering imperfectly.** The UV offset cycles correctly per console state, so the texture is sampling a different sprite-atlas frame every 100 ms. The visible rectangle changes content — confirmed during capture by seeing a different small hand glyph than the static batch-5 capture. However, AVIF alpha is not transparent; surrounding area shows as solid black instead of transparent. Treat the animation as functionally working with a texture-format follow-up needed.

---

## Other observations from this batch

- **Caption "Scroll to Inspect Our Closed Deals"** is now reliably visible at P=0.00 with the hand glyph at its right edge.
- **Top-nav white-on-cream contrast** at P=0.20 — see "Side effect" above. Batch 7 work.
- **Subtitle text glitching at P=0.70** — visible as ghost copies of "You made it this far…" with offset color channels. Likely the troika-text + ChromaticAberration interaction. Lowering CA further or adding `outlineWidth` to the subtitle Text should clean it up.
- **Lerp-residual circle gone at P=0.20.** A clean reload (rather than HMR sequence) was enough to clear the residual. Cosmetic memory of the bug; no recurrence expected.

---

## Visual fidelity estimate after batch 6

**~60-70 % vs original.** Big jumps from batch 5's 45-55 %:
- Hero now has h1 + caption + computer model + showreel plane (+nav) — all 4 of original's hero ingredients except the "Book a call" badge in the corner is HTML-only.
- About has h2 + 3-column copy + Jacob character + cream bg at the right scroll point — only missing the rainbow stripe band at the bottom and the IT-guy's beige CRT prop.
- Contact at P=0.70 has the Golden Tie reveal (tie + h1 + subtitle) + handshake flipbook running — only missing the contact details (P>0.85) and the actual cheering business-people character cutouts.
- Selected Work is still the weakest zone — single plane, no curved film-strip. **Top batch-7 priority.**

---

## Recommended batch 7 ordering

1. **Selected Work film-strip rebuild** — render 5 planes simultaneously on a curved spline, with active centred + neighbours faded. Use `dashed_frame.svg` for sprocket frames. Was deferred from batches 5-6.
2. **Contact details + footer HTML** at P>0.85 — author a `<footer>` overlay with hello@shader.se, address, social links, accessibility statement link. Reuse `textures/copyright_footer.png` + `footer_certificate.png`.
3. **Adaptive top-nav color** — drive nav text color from `useScrollStore.scrollProgress` and switch cream ↔ dark across the BG_STOPS lerp. Cheap, fixes the P=0.20 contrast issue.
4. **AVIF alpha investigation** — figure out why the handshake frame surroundings render black. Possible fixes: (a) use a different decoder, (b) re-export AVIF with alpha, (c) treat the black as a chroma-key in a custom material.
5. **Subtitle anti-aliasing** at P=0.70 — add `outlineWidth={0.005} outlineColor="#000000"` to the Golden Tie subtitle to fight CA fringe.
6. **Track down the "g" residual** — likely troika first-emit. Either suppress or reposition out-of-frame.
