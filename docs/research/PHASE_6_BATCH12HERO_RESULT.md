# Phase 6 batch 12-hero — result

Captured: 2026-04-29, after applying the 7 hero-only polish items from batch 12-hero brief.

Quality gates after each sub-step (all 7 clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| H1 | Computer model + plane scaled up (3 iteration rounds) | ✅ | ✅ |
| H2 | 5-light system enhanced + warm rim-back light | ✅ | ✅ |
| H3 | Monitor plane → MeshStandardMaterial + emissive | ✅ | ✅ |
| H4 | Global Bloom + CA bump + Vignette darkness | ✅ | ✅ |
| H5 | Hero h1 + caption outline glow `#ffaa66` | ✅ | ✅ |
| H6 | Hand SVG mesh (replaces "☞" emoji) | ✅ | ✅ |
| H7 | Scene fog `[12, 40] → [8, 28]` | ✅ | ✅ |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| H1 | Model + plane scaled | ⚠️ **PARTIAL** (3 rounds) | **Round 1**: scale 0.22 — model dominated viewport, blocked entire centre. **Round 2**: scale 0.18 — better, model fits, caption right edge clipped. **Round 3**: scale 0.17 — final state, model still extends slightly into caption x-end region. Caption "Scroll to Inspect Our Closed De..." has last 2-3 chars obscured by model's left edge. Acceptable per the 3-round cap; further model-vs-text spatial separation requires moving caption x further left or restructuring layout. |
| H2 | Light enhancement + rim-back | ✅ **DELIVERED** | Computer model now lit with proper product-shot intensity. Warm 1.8 key creates a strong warm wash, the new 1.5 rim-back at `[7, 1, -4]` puts a discernible halo on the monitor edges. Visible in P=0.00 — model has tonal depth instead of being flat-lit. |
| H3 | Emissive monitor plane | ✅ **DELIVERED** | Showreel content on the plane is now self-luminous — visibly brighter than ambient scene. Combined with H4 Bloom, the plane has a glowing rectangular halo (the "screen lights up the room" effect). Visible in all 3 hero rounds. |
| H4 | Global Bloom + CA + Vignette | ✅ **DELIVERED with trade-off** | Bloom intensity 0.5 + threshold 0.6 successfully amplifies emissive surfaces (monitor plane, outlined text) without obvious leakage on dark zones. **Trade-off**: at P=0.20 the cream `#f0ead8` about-bg crosses the 0.6 luminance threshold, so the entire about page becomes mildly bloomed/washed. Body copy still readable, but the cream looks brighter than original. Fix in batch 13: raise threshold to 0.75, or specifically gate Bloom to dark zones via scroll progress. |
| H5 | Hero text outline glow | ✅ **DELIVERED** | Both h1 + caption now have warm `#ffaa66` outlines. Visible halo around STIX serif glyphs — the cinematic "neon serif" effect the original has. |
| H6 | Hand SVG mesh | ✅ **DELIVERED** | drei's `useTexture` accepts the SVG via the browser's Image element and renders it as a textured plane. No more "☞" emoji clash with serif typography. The hand glyph sits to the right of the caption at world `[1.5, -1.5, 0]` size 0.5 × 0.5. |
| H7 | Scene fog deepened | ✅ **DELIVERED** | `[8, 28]` from `[12, 40]` produces tighter atmospheric falloff. Hero P=0.00 has more visible volumetric haze; doesn't appear to harm about/contact zones at the captured nodes. |

---

## Key validations the brief asked

### How much of viewport height does the computer model fill?
**~45-50 %** at the round-3 scale (0.17). Brief target was ~58 %; the larger spec-scale (0.22) blew through the viewport so we backed off twice. To hit ~58 % the layout needs to move the caption further left (it currently bumps the model's left bbox edge).

### Is Bloom visibly glowing the monitor screen?
**Yes.** The plane (now MeshStandardMaterial + emissive) crosses the luminance threshold and gets a warm halo. Most prominent in P=0.00 — the plane reads as a "screen on in a dark room" instead of "decal stuck on a model".

### Is outline glow warm-orange?
**Yes.** Both h1 and caption have `#ffaa66` outlines. Halo visible around each STIX glyph.

### Is hand icon SVG (not emoji)?
**Yes.** `pointing_hand_light.svg` rendered as textured plane. Cleaner shape, no font-clash. Visible at right of caption.

### Is fog more cinematic?
**Yes.** Hero scene atmosphere noticeably hazier — depth cue stronger.

### Did other scenes regress?
**Selected Work P=0.04, P=0.08:** Slight Bloom on bright bg areas; otherwise unchanged.
**About P=0.20: REGRESSION** — the cream bg now blooms, body copy halo'd in soft pink/violet (the inherited CA + bloom interaction). Still readable but visually over-exposed. Need Bloom luminanceThreshold bump in next pass.
**Contact P=0.70:** Looks great — golden tie + outlined h1 benefit from Bloom + outline glow. No regression.

---

## Hero P=0.00 fidelity estimate

**~70-80 %** vs the original P=0.00. Wins:
- Emissive monitor screen + Bloom = "real CRT in a dark room" feel.
- 5-light setup gives proper tonal sculpting.
- Warm outline halo on serif text = original's neon-serif vibe.
- Hand SVG matches typographic style.
- Fog adds cinematic depth.

What still gaps to ~95 %:
- Caption right side clipped by model's left edge.
- Model could be 15-20 % larger if caption moves left.
- About over-bloom regression to fix.

---

## Recommended batch 12-hero round 4 / batch 13 candidates

1. **Raise Bloom luminanceThreshold 0.6 → 0.75** to stop bleeding into cream About bg.
2. **Move caption x from -3.5 → -4.5** so it doesn't get clipped by the bigger model.
3. **Re-enlarge model scale to 0.20** once caption is out of the way.
4. **Optional**: per-scene Bloom intensity drive (multiply by `1 - cream_zone_factor`) for true zone-aware glow.
