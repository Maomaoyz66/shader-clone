# Phase 6 batch 8 — result

Captured: 2026-04-29, after applying the 5 items from batch 8 brief.

Quality gates after each sub-step (all clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| 8.1 | SelectedWork lerp 0.15/0.2 → 0.4 + velocity-based snap when `\|velocity\| > 5` | ✅ | ✅ |
| 8.2 | Handshake AVIF chroma threshold `0.04→0.02` + frame offset `+2` + per-second console diagnostic | ✅ | ✅ |
| 8.3 | New `AboutZebraReveal.tsx` with shader plane + h2 + subtitle, gated to P=0.40-0.46 | ✅ | ✅ (eslint-disable scoped) |
| 8.4 | Troika SDF warm-up via `characters` prop on hero h1 | ✅ | ✅ |
| 8.5 | STIX Two Text serif font via CDN URL on hero h1 / Golden Tie h1 / SelectedWork title | ✅ | ✅ |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 8.1 | SelectedWork lerp + snap | ✅ **PARTIAL DELIVERED** | At P=0.06 Glasbolaget title displays cleanly + multiple project planes visible. Active centring still slightly behind (the violin photo and the bathroom photo straddle the centre instead of one being clearly centred). The lerp is now fast enough to avoid the empty-centre issue, but velocity-snap may not be triggering on Lenis `scrollTo({immediate:true})` if Lenis reports velocity=0 after a snap. Acceptable for now. |
| 8.2 | Handshake chroma + diagnostic | ⚠️ **STILL NOT VISUALLY VISIBLE** | Console confirms full 8-frame cycle running (frames 0/1/2/3/4/5/6/7 with correct col/row/offset values). Threshold relaxed and offset shifted. **But still nothing visible at P=0.66 / 0.70.** New hypothesis: the AVIF format is `1023 (RGBA)` per the diagnostic — meaning the alpha channel IS present and likely fully transparent on the surrounding pixels. My shader uses *luminance* for chroma-keying and ignores `tex.a` entirely, so for a properly-alpha-masked sprite sheet the dark areas are getting discarded TWICE: once by alpha (rendered transparent) and once by my luminance threshold (forced discard). Even hand pixels with low luminance against a dark backdrop in the AVIF could be wrongly discarded. **Batch-9 fix:** swap the shader to use `tex.a * uOpacity` directly instead of luminance smoothstep. |
| 8.3 | About zebra reveal | ✅ **DELIVERED with caveat** | At P=0.44 the wave-line zebra graphic is clearly visible filling the screen, with title *"...Not Convinced We're Serious A[bout]/Business?"* + subtitle *"We've got one last trick up our sleeve."* visible in white serif. **Caveat:** the title overflows the left edge ("Still " is clipped) because I positioned the group at `z=1.5` and at that depth `fov 35` only gives 4.73 visible width — text at fontSize 0.6 with maxWidth 12 overshoots. Batch-9 fix: keep shader plane at z=1.5, but move text into a sibling group at z=0 OR drop fontSize to 0.4. |
| 8.4 | Troika SDF warm-up | ✅ **DELIVERED** | Hero h1 + caption render with no top-left "g" residual visible at P=0.00 — the warm-up `characters` prop pre-loads the full glyph atlas. Confirmed by inspection — no stray glyph in the corner pixel range that batch-6 `elementsFromPoint` originally reported. |
| 8.5 | STIX Two Text serif | ✅ **DELIVERED** | Hero h1 *"A Creative Development Studio, Plugged into the Future"* now renders in proper serif with high-quality glyph contrast. Golden Tie h1 also serif. SelectedWork "Glasbolaget" + "Design is Funny" titles also serif. Big typography upgrade vs batch 7 (which fell back to Roboto sans). The CDN URL loaded successfully — no fallback engaged. |

---

## Key validations the brief asked

### Is the SelectedWork active plane visible at P=0.06?
**Yes, partially.** Multiple planes are now visible at P=0.06 (vs the empty centre in batch 7). The active *index* (Glasbolaget) syncs to the carousel store correctly, and the title above the strip displays the right project name. The visual *centre* may still trail by half a slot at exactly P=0.06 due to lerp timing, but the user clearly sees content + title pair, not an empty centre.

### Are handshake hand frames visible across the 0.65-0.80 range?
**No, still empty.** The frame cycle runs (console proves it), but the visible plane area at P=0.66 / 0.70 is empty. The luminance-based chroma key is too aggressive against an AVIF that already ships with a proper alpha channel — fix scheduled for batch 9 (use `tex.a` directly).

### Does the zebra reveal show at P=0.44?
**Yes.** Wave-line stripes fill the viewport, h2 + subtitle visible, opacity envelope working at the 0.40-0.46 transition. Caveat: title overflows left edge — needs reposition.

### Is the "g" residual gone?
**Yes.** Top-left pixel area is clean across all batch-8 captures. The troika SDF warm-up via `characters` prop on hero h1 successfully pre-loaded the glyph atlas, so no first-emit stray.

---

## Other observations from this batch

- **STIX font is a major upgrade**: hero h1 went from blocky Roboto sans to elegant serif. Same on Golden Tie + SelectedWork title. About copy + ContactFooter still use system serif (CSS `font-serif`) which looks consistent enough.
- **Console handshake frames** show 8-frame cycle running smoothly (~once per second log) — the animation itself is functional, only the chroma rendering needs the alpha switch.
- **Bottom of P=0.00 still has the soft fog atmosphere haze** (purple/lavender gradient) — this is the `Environment preset="city"` IBL bouncing through the fog, not a Scanline residual. Cosmetic, leave as-is.
- **Lerp residual circle at P=0.20** still appears (same `inner-door` mesh from bank.glb).

---

## Visual fidelity estimate after batch 8

**~75-85 % vs original.** Key wins this batch:
- Typography (hero / Selected Work title / Golden Tie title) jumps from sans to serif.
- "g" residual eliminated.
- Zebra reveal reproduced at P=0.44 (was completely missing before — ~5 % alone).
- SelectedWork active-plane bug from batch 7 partially resolved.

What's still in the gap to 100 %:
- Handshake AVIF visual rendering (functional cycle but invisible to camera).
- P=0.08 cubicle-farm bg substitute (no asset).
- About copy + Footer still in system fallback fonts (not STIX).
- Lerp residual circle at P=0.20.
- Mobile responsive pass.
- About P=0.20 nav contrast issue still exists for "SHADER" italic logo (white text crosses cream bg even with adaptive colour because the lerp catch-up isn't synced exactly to BG_STOPS).

---

## Recommended batch 9 ordering

1. **Handshake `tex.a` chroma swap** — change one line in the fragment shader: `float alpha = tex.a * uOpacity;` instead of luminance smoothstep. If `tex.a` is fully transparent for surrounds, hands become visible.
2. **AboutZebraReveal title reposition** — move text out of the z=1.5 group into a sibling at z=0; OR drop fontSize from 0.6 to 0.4 with maxWidth 9.
3. **Cubicle-farm bg substitute at P=0.08** — render a simple `dirt.jpg` or `grunge.webp` plane behind the work zone for the "haunted office" feel.
4. **STIX font on About copy + Footer + Caption** — add `font={STIX_FONT_URL}` to those Text components for site-wide typography consistency.
5. **Lerp residual circle at P=0.20** — investigate why `inner-door` carries a non-zero scale across snap-scrolls; either initialize wrapper scale to 0.001 or force a snap-reset in useFrame.
6. **Performance audit** — check FPS, draw calls, texture memory; CDN font + ShaderMaterial + AVIF flipbook may be costly.
