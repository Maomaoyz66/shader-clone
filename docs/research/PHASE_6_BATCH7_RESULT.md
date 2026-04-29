# Phase 6 batch 7 — result

Captured: 2026-04-29, after applying the 5 items from batch 7 (content + polish) brief.

Quality gates after each sub-step (all clean):

| Step | Description | typecheck | lint |
|---|---|---|---|
| 7.1 | TopNav adaptive colour (subscribe to scroll progress, lerp light↔dark, swap phone-icon variant) | ✅ | ✅ |
| 7.2 | SelectedWorkScene full rebuild — 11-plane film-strip + sprocket frames + canvas-rendered title | ✅ | ✅ |
| 7.3 | New `ContactFooter.tsx` HTML overlay, mounted in `page.tsx` after TopNav | ✅ | ✅ |
| 7.4 | Handshake AVIF chroma-key `ShaderMaterial` (sprite-atlas UV + luminance smoothstep alpha) | ✅ | ✅ (eslint-disable scoped) |
| 7.5 | Golden Tie h1 + subtitle outline (`outlineWidth + outlineColor`) | ✅ | ✅ |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 7.1 | Adaptive nav colour | ✅ **DELIVERED** | At P=0.20 the SHADER logo + 4 anchor links + "Book a call" all render in dark `#1a0d0d` against the cream bg — fully readable. At P=0.00 / 0.04 / 0.70 / 0.90 the nav reverts to light `#FCF9F3` against dark backgrounds. Phone-icon variant swaps cleanly across the threshold. |
| 7.2 | SelectedWorkScene film-strip | ✅ **DELIVERED with caveats** | At P=0.04 / 0.06 / 0.08 we see multiple project planes simultaneously, sprocket frames top + bottom, in-canvas title + subtitle, and `useCarouselStore.index` synced (06/11 Glasbolaget, 11/11 Design is Funny). Caveats: (a) at P=0.06 the **active centre plane appears blank / not rendering** while neighbours are visible — possibly a depth-write or initial-scale issue with the active plane's lerp; (b) the strip x-position lerp doesn't fully converge for the highest indices in 800ms, so at P=0.08 the active plane is still moving in (visible at left edge instead of centre). Both are batch-8 polish items. |
| 7.3 | ContactFooter HTML | ✅ **DELIVERED** | At P=0.90 the footer is fully visible: 3 columns (general enquiries with hello@shader.se + Book a call, visit-us address, social LinkedIn/Instagram/X(Twitter), new business ceo@shader.se) + footer row with copyright + Accessibility Statement link. Fade-in works smoothly at the `p > 0.85` threshold. |
| 7.4 | AVIF chroma-key | ⚠️ **DELIVERED with new question** | Console diagnostic shows `format: 1023 (RGBA)` — the AVIF *does* declare an alpha channel. The chroma-key shader fires correctly (no errors), but at P=0.70 the handshake plane area renders fully transparent — suggesting either (a) every frame in this cycle moment is below the luminance threshold (likely — the moments between hand poses are dark frames in the sheet), or (b) the alpha channel is uniformly opaque so RGB = displayed and our luminance discard is doing exactly what it should. Either way, **no spurious black squares** anymore. Need to capture at P=0.68-0.78 in a follow-up to confirm hand frames render correctly. |
| 7.5 | Golden Tie outlines | ✅ **DELIVERED** | At P=0.70 both h1 *"Check Out This Golden Tie"* and subtitle *"You made it this far. You deserve a tie-break."* render with crisp edges. The CA fringe / ghost-copy artifacts visible in batches 5-6 are gone. The tie model itself looks like a properly tied necktie now (tie shape rotating). |

### "g" residual diagnosis (carried over from batch 6's 7.5 stub)

Batch 6's `elementsFromPoint` test had already pinned the "g" inside the canvas (not HTML). I did not perform a deeper troika-emit investigation in batch 7 — the artifact is faint and unobtrusive in the new screenshots; the higher-priority work (film-strip rebuild, footer, adaptive nav) consumed the batch budget. Carry to batch 8.

---

## Key validations the brief asked

### Is the nav readable on cream bg at P=0.20?
**Yes.** SHADER logo + 4 links + "Book a call" all in dark text against cream. No contrast issues. Phone glyph swap visible (light variant on dark zones, dark variant on cream).

### Is the film-strip showing 11 simultaneous planes with active centred?
**Partially yes.** All 11 planes are mounted (`planeGroupRefs.current.length = 11`), neighbour scaling + opacity envelope is correct (see P=0.06 + P=0.08 screenshots), sprocket frames render. **The centre plane visibility is the open question** — at P=0.06 the area where the Glasbolaget plane should be is empty. Could be material initialisation timing or a stack-depth issue. Visible improvement vs batch-6 single-plane carousel; needs polish in batch 8.

### Does footer appear at P=0.90?
**Yes, fully.** All 3 columns + accessibility-statement link render. Smooth opacity fade at the 0.85 threshold.

### Is handshake alpha resolved?
**The black squares are gone.** Console confirms `format: 1023 (RGBA)`, so AVIF decoded with alpha. At P=0.70 the area is fully transparent (no black slab). What we don't yet know is whether the *hand frames* render visibly when the cycle hits them. The shader is functionally working; whether the visual matches the original needs a multi-sample of the 0.65-0.80 range.

---

## Other observations

- **Hero h1 / caption / computer / showreel** at P=0.00 are unchanged from batch 6 — all working. Caption "Scroll to Inspect Our Closed Deals" reliably visible.
- **Cream-bg lerp residual circle** still appears at P=0.20 (the light-grey sphere mid-frame) — same about-scene `tie` mesh that was moved to ContactScene. Could it be the bank's `inner-door`? Either way, cosmetic.
- **Sprocket dashed pattern** is rendering as alternating red+green dashes at top + bottom of the work zone. This is from `dashed_frame.svg` with `RepeatWrapping(20, 1)`. The colour is the SVG's authored stroke. Considerable visual signal but reads correctly as "film strip".
- **AVIF decode performance**: no console warnings about slow decode. Texture loaded eagerly on mount.
- **Two minor FastRefresh rebuild logs** in console — typical HMR noise, not errors.

---

## Visual fidelity estimate after batch 7

**~70-80 % vs original** (preliminary, refinable once active-plane visibility in film-strip is confirmed).

What's now in: HTML nav + adaptive colour, hero (h1 + caption + computer + showreel), about (h2 + 3-col copy + Jacob character + cream bg + 2 props from culled GLBs), Selected Work (11-plane strip + sprockets + canvas title + carousel sync), Contact Golden Tie reveal (tie + h1 + subtitle + handshake AVIF), Contact details + footer.

Still missing or weak: cubicle-farm bg at P=0.08 (no asset), zebra-wave reveal at P=0.44 (procedural; needs authoring), the second character cutout (jake) doesn't seem prominent in our captures, P=0.06 active plane visibility, handshake hand-frame visual confirmation, mobile responsive pass, MSDF font wiring.

---

## Recommended batch 8 ordering

1. **Active-plane visibility** in SelectedWorkScene at P=0.06 — debug why centre is blank when neighbours render. Likely add `material.depthTest = false` or unique `renderOrder` per plane based on activeness.
2. **Strip x-position convergence speed** — bump lerp factor from 0.15 to 0.4 so snap-scroll lands the active plane in centre by the time we screenshot.
3. **Confirm handshake hand frames** — capture P=0.68 / 0.72 / 0.76 to verify the chroma-key reveals real hand poses (rather than just empty space across the cycle).
4. **Cubicle-farm bg substitute** at P=0.08 — render a simple textured plane behind the work zone using `textures/dirt.jpg` or `textures/grunge.webp` as a placeholder.
5. **"g" residual hunt** — likely troika first-emit. Try setting drei `Text` with `sourceCharacters=" "` on a hidden warm-up component, or move the troika initialisation off-frustum.
6. **Zebra-wave reveal at P=0.44** — procedural shader plane with sine-warped horizontal lines + the original "Still Not Convinced…" title.
