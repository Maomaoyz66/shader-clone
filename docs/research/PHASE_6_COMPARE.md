# Phase 6 batch 2 — visual compare (original vs clone)

Captured: 2026-04-28, via Playwright MCP.

## Methodology

- Viewport: 1424 × 749 (matches the live shader.se viewport documented in `RECONNAISSANCE.md`).
- Both sites navigated and allowed to fully boot:
  - Original: polled until `#scroll-container` exists, `document.fonts.ready` resolved, no `canvas[style*="opacity: 0"]` remaining (boot canvas faded out). Then waited 2 s extra for canvas-internal boot fade.
  - Clone: polled until `#scroll-container` exists + fonts ready + `window.__debug.stores.boot.getState().ready === true` + `window.__debug.stores.scroll.getState().lenis` exposed. Then waited 2 s extra.
- Six scrollProgress nodes captured: **0.00 / 0.04 / 0.08 / 0.20 / 0.44 / 0.70**.
- Scroll application:
  - Original: `document.getElementById('scroll-container').scrollTop = P × maxScroll`.
  - Clone: `useScrollStore.getState().lenis.scrollTo(P × lenis.limit, { immediate: true })` (lenis was available at every node).
- After each scroll, slept 800 ms for framer-motion / `useFrame` propagation, then snapped a `fullPage: true` PNG and recorded diagnostics.

### Scroll-position mapping (real measurements)

| Node P | Original scrollTop | Original actualProgress | Clone scrollTop | Clone actualProgress | Clone measuredProgress (store) |
|---|---|---|---|---|---|
| 0.00 | 0      | 0.00000 | 0      | 0.00000 | 0.00000 |
| 0.04 | 733    | 0.03999 | 733    | 0.03999 | 0.03999 |
| 0.08 | 1466   | 0.07999 | 1466   | 0.07999 | 0.07999 |
| 0.20 | 3665   | 0.19998 | 3666   | 0.20002 | 0.20002 |
| 0.44 | 8064   | 0.44000 | 8064   | 0.43998 | 0.43998 |
| 0.70 | 12829  | 0.70001 | 12830  | 0.70002 | 0.70002 |

Both pages share `scrollHeight ≈ 19076` and `clientHeight = 749`, so per-pixel scroll positions are pixel-identical. The clone's `useScrollStore.scrollProgress` matches the actualProgress derived from `scrollTop / maxScroll` to four decimals — the scroll wiring is **correct**.

`document.body` background returned `rgb(0, 0, 0)` on both sites at every node. All visible color changes happen *inside the canvas* — original via canvas-painted geometry, clone via `gl.setClearColor` from `SceneBackground`.

`canvasRect` was identical on both sites at every node: `{ x: 0, y: 0, width: 1424, height: 749 }`. The 1424×749 fixed canvas + matching z-stacking are correctly reproduced.

---

## Node-by-node comparison

### Node P = 0.00 — Hero (top of page)

![original P=0.00](compare/orig_P00.png)
![clone P=0.00](compare/clone_P00.png)

**Diff observations**
- **Background:** original = warm soft mist/fog gradient over near-black with subtle warm haze ground; clone = top half warm-dark `#1a0d0d` clear color, **bottom half a flat grey/lavender band** that is almost certainly an EffectComposer / Scanline buffer artifact, not a deliberate stop. There is a very visible horizontal seam.
- **Hero copy:** original prints the giant serif h1 "A Creative Development Studio, Plugged into the Future" filling ~70 % of the viewport width, with the caption "Scroll to Inspect Our Closed Deals" + hand glyph below it; **clone shows zero text in the screenshot.** The drei `<Text>` elements are either off-frustum at the new camera distance (z=18, fov 28) or being rendered behind the hero plane / clipped by the vignette.
- **Computer model:** original places the Commodore-style monitor on the RIGHT half of the viewport, tall and detailed, with the screen UV showing actual showreel content (lit room interior). Clone shows the model **centered, very small** (≈25 % of viewport width) with a flat showreel-frame video texture (the SHADER startup logo — first frame of `showreel.mp4`) painted on a separate plane in front of the model.
- **CRT post-processing:** original has a *gentle* cinematic vignette + warm atmosphere; clone has aggressive chromatic aberration fringing on every edge (visible as red/orange + cyan ghosting around the small computer image), heavier vignette, plus visible scanline+noise texture on the lower flat band.
- **Mood lighting:** clone's 4-light setup (warm key, cool fill, neutral kicker) is partially visible in the small centered model — there is a warm tint on the right side of the image. Original lighting is also warm key + soft mist, but at a totally different scale.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 0 / 0.00000 | 0 / 0.00000 |
| store scrollProgress | n/a | 0.00000 |

---

### Node P = 0.04 — End of hero / start of Selected Work

![original P=0.04](compare/orig_P04.png)
![clone P=0.04](compare/clone_P04.png)

**Diff observations**
- **Background:** original switches to a deep saturated **navy** (≈ `#0e1e4a`) filling the whole viewport with a subtle radial fall-off. Clone's clear color is mid-lerp between stop[0] `#1a0d0d` and stop[1] `#0a1530` — visible as a top-navy / middle-warm-brown / bottom-cool-grey **three-band stripe** caused by the post-processing chain. Visible seam.
- **Selected Work content:** original shows a beautiful **curved film-strip carousel** with 3-4 project images simultaneously visible (eHealth Arena center as 3D showroom render, "Design is Funny" + Norrköpings Symfoniorkester to the left, glasses-shop and Norrköpings Hamn to the right), framed by film-sprocket holes and curving across the screen like a strip of celluloid. There is a "eHealth Arena" h1 + "3D Showroom · View project →" + "Scroll to About Us" hand-caption + prev/next arrows.
- Clone shows the **hero plane still dominant** (still ~ 80 % opacity per the lerp) with the same SHADER first-frame video. `SelectedWorkScene` *is* mounted (per the dump it has `groupVisible: true` here) but its single 3.2 × 1.8 active-project plane is hidden BEHIND the hero plane (z = 0 vs. z = 0.5) and is not visible in the screenshot.
- **Carousel UI:** original has the project title + subtitle + "View project →" + footer caption + prev/next as canvas-rendered text. Clone has only the bare `01 / 11` + arrows of `CarouselControls.tsx`, **invisible at this P** because the overlay is opacity-gated to `progress >= 0.04 && progress < 0.08` and `0.04` itself is right on the edge — it shows up at P=0.08, not P=0.04.
- **CRT post-processing:** original shows ZERO visible chromatic aberration here. Clone has heavy CA on every edge.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 733 / 0.03999 | 733 / 0.03999 |
| store scrollProgress | n/a | 0.03999 |

---

### Node P = 0.08 — Selected Work end / About start

![original P=0.08](compare/orig_P08.png)
![clone P=0.08](compare/clone_P08.png)

**Diff observations**
- **Background:** original is a **gritty sepia-toned cubicle-farm photograph** filling the entire viewport with HEAVY chromatic aberration / scan-distortion intentionally applied to a still image; "About Us" is overlaid as a giant glowing serif h2. The aesthetic is a "haunted office" reveal. Clone is solid navy `#0a1530` (the lerp is correctly holding at the navy stop here).
- **Foreground:** original — none beyond the cubicle scene + "About Us" title. Clone — **a giant white render-plane backdrop fills the upper-middle of the viewport**, with a small project image (eHealth Arena 3D scene) inset in front of it. This is exactly the leaked `render-plane` mesh the dump flagged (`pos [0, 1.67, -7.97], scale 10.55 × 4.38 × 6.72`) — it belongs to one of the about-scene .glb files but is being rendered while the about group fades in.
- **Carousel overlay:** clone now correctly shows `01 / 11 · eHealth Arena · ← →` at the bottom (CarouselControls is opacity-gated to this zone). Original has equivalent caption baked into the canvas.
- **CRT post-processing:** original at this node has its OWN CA + scanline effect baked into the cubicle image rendering — strong but stylistically integrated. Clone's CA is more uniform (post-process pass), heavier on edges, and applied independently of content — it looks parasitic instead of editorial.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 1466 / 0.07999 | 1466 / 0.07999 |
| store scrollProgress | n/a | 0.07999 |

---

### Node P = 0.20 — About Us body

![original P=0.20](compare/orig_P20.png)
![clone P=0.20](compare/clone_P20.png)

**Diff observations**
- **Background:** original is a **cream / antique-paper** background (≈ `#f0ead8`), filling the viewport with a multi-color rainbow stripe band at the very bottom edge. Clone is also cream/white at this P (the SceneBackground stop hold at `#f0ead8` is working). ✅ background match.
- **Content:** original shows a tabloid-style three-column copy layout with serif body text describing the studio (*"Shader is a creative development studio specialised in building interactive 3D and AI solutions for the web…"*), a partial section title ("Storytelling More Playful, Powerful, and Alive") at the top, AND a **vintage moustachioed IT-guy** character on the right cradling a beige CRT computer — strongly stylized photographic prop. Clone shows **nothing matching this** — instead, a giant white floor + curved horizontal cylinder/tube + a faint center detail that looks like the bank-vault wireframe at scale 0.05, plus a navy band on the right edge (the `defaultMaterial` mesh at scale [100, 100, 100] from the dump painting only part of the sky).
- **Text:** original has rich body copy (~750 chars on screen). Clone has no text at all in the canvas — the about copy lives only in the `#a11y-overlay` sr-only HTML.
- **CRT post-processing:** original cream background is clean and almost free of CA at this P. Clone has CA + scanline + vignette + noise on top of an empty floor, making the missing content very obvious.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 3665 / 0.19998 | 3666 / 0.20002 |
| store scrollProgress | n/a | 0.20002 |

---

### Node P = 0.44 — About → Contact transition

![original P=0.44](compare/orig_P44.png)
![clone P=0.44](compare/clone_P44.png)

**Diff observations**
- **Background:** original is a heavy graphic **wave-line zebra pattern** in white-on-black/navy with deliberate vertical-distortion CRT scanlines, overlaid with the glowing serif h2 "Still Not Convinced We're Serious About Business?" + a smaller subtitle "We've got one last trick up our sleeve". This is a transition reveal between about and contact. Clone shows the SceneBackground at the f0ead8 → 050505 transition stop — visible as a cream-to-grey gradient — overlaid with **a giant close-up of part of `phones.glb`** (looks like a phone chassis / answering machine block) filling the right two-thirds of the viewport.
- **Content delta:** original = a layered transition reveal with editorial typography. Clone = a 3D model close-up that has nothing to do with the original's content at this scroll. The phones model is positioned at the very start of the contact range and is way too close to the camera at this P (lerp local progress = 0).
- **CRT post-processing:** original's wave-pattern reveal has its own intense CRT distortion baked into the visual. Clone's general CA + scanlines + vignette are still firing, plus noise on the empty cream area.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 8064 / 0.44000 | 8064 / 0.43998 |
| store scrollProgress | n/a | 0.43998 |

---

### Node P = 0.70 — Contact mid-deep

![original P=0.70](compare/orig_P70.png)
![clone P=0.70](compare/clone_P70.png)

**Diff observations**
- **Background:** original is a **pure black** background. Clone shows a dark grey (close to `#050505`, the contact-zone hold color). ✅ acceptably close.
- **Foreground:** original has a beautiful animated reveal — h1 "Check Out This Golden Tie", subtitle "You made it this far. You deserve a tie-break", a **floating golden tie** in mid-air, plus **6 vintage business-people figures** in suits clapping/cheering on the canvas, evenly distributed across the bottom (3D photogrammetry-style cutouts). Clone shows just an extreme close-up of `phones.glb` (a tilted phone chassis with a peach/wood-tone slab behind it, viewed from a steep angle) filling roughly the right half of the viewport. The phone is bigger than the entire viewport at this scroll because of the autospin × Y-lerp combination + missing position scaling.
- **Text:** original has the prominent h1+subtitle. Clone — none.
- **CRT post-processing:** clone's CA is most visible on the phone-chassis edges. Original is more subtle.

**Diagnostic data**

| Field | Original | Clone |
|---|---|---|
| body bg | `rgb(0,0,0)` | `rgb(0,0,0)` |
| canvasRect | 0,0,1424×749 | 0,0,1424×749 |
| scrollTop / actualProgress | 12829 / 0.70001 | 12830 / 0.70002 |
| store scrollProgress | n/a | 0.70002 |

---

## Fix priority — ranked by impact / cost

Impact (1-5): how much it improves the visual gap. Cost (1-5): rough effort. Priority = Impact / Cost (higher first).

| # | Item | Impact | Cost | Priority | Reason |
|---|---|---|---|---|---|
| 1 | Re-shoot the hero — restore drei `<Text>` (or troika MSDF) so the h1 + caption render visibly, AND scale/reposition the model so it lands big-on-the-right like the original | 5 | 2 | 2.5 | Hero is the first impression; clone hero currently shows nothing recognisable. The text is the entire identity moment. Camera pull-back at fov 28 from z=18 made the model collapse into a tiny center spot — return the camera to a closer framing AND offset the model to +X. |
| 2 | Lower the chromatic-aberration offset by **5-10×** (from `Vector2(0.0015, 0.0015)` to ≈ `0.0002`) and reduce vignette darkness from 0.7 to ≈ 0.3 | 4 | 1 | 4.0 | The post-process intensity is the single biggest thing making the clone look broken. Lowering it removes the parasitic ringing on every edge and lets the actual content show through. Cheapest, highest ROI fix. |
| 3 | Cull / hide the leaked `defaultMaterial` (scale `[100, 100, 100]`) and `render-plane` (`scale 10.55 × 4.38 × 6.72`) meshes that are leaking from the about-scene .glb files — these are the giant white slabs ruining P=0.08 and P=0.20 | 4 | 2 | 2.0 | The dump flagged them; the screenshots prove they are the dominant visual at two of the most-visible scroll points. Traverse the loaded GLTF scenes once on mount and `mesh.visible = false` for those names. |
| 4 | Diagnose the bottom-of-viewport grey/lavender band visible at P=0.00 and P=0.04 — it appears to be a Scanline or Noise pass rendering target leak. Either move `<EffectComposer>` after `<SceneBackground>`, or pass `multisampling: 0` / explicit render-target params; alternatively drop Scanline density from 1.25 to 0.6 and see if the band disappears | 4 | 2 | 2.0 | The hero, end-of-hero, and end-of-contact scroll positions all show this band. It looks like a software bug, not a stylistic effect. |
| 5 | Add per-scene specific lighting for Work / About / Contact (mirror the hero pattern: ambient + 2-3 directionals scoped inside the group) | 3 | 2 | 1.5 | Work and About in the dump have only `Environment preset="city"` IBL. The about-scene meshes look flat / lit-from-everywhere, and the project carousel image is washed out behind the leaked white plane. |
| 6 | Replace SelectedWorkScene's instant z-swap with the original's curved film-strip layout — render *all 11 planes* simultaneously on a curved spline, with the active one centered and bigger, and project title text rendered in canvas | 5 | 4 | 1.25 | This is the entire selected-work experience and the original's biggest visual hook in the first 8 % of scroll. Big effort, big payoff. |
| 7 | Re-build the contact (P > 0.44) reveal — the original has at least three multi-stage reveals (zebra-wave transition with copy, "Golden Tie" reveal with 6 cheering business-people, then presumably the mailing address + footer). The clone has only `phones.glb` autospinning. | 5 | 5 | 1.0 | The contact range is 56 % of total scroll yet the clone shows one model. Rebuilding requires modeling/asset work, so cost is high but impact is too. |
| 8 | Put the "Scroll to Inspect Our Closed Deals" caption + the small hand glyph back in the hero (caption text is correct in code now, but it isn't visible in the screenshot — likely a font-loading / drei `<Text>` font fallback issue) | 3 | 2 | 1.5 | Detected in the orig screenshot; the caption is part of the original's affordance for "scroll for more". Likely fixed by rendering with troika via drei's `font="/fonts/STIX2Text-Regular.ttf"` prop. |
| 9 | Re-derive AboutScene milestone progresses from real scroll measurements (the dump confirmed 0.12 / 0.22 / 0.32 / 0.40 are placeholders) | 3 | 2 | 1.5 | The about scene meshes are fading in at the wrong scroll percentages, so even when the leaked planes are culled the props won't peak at the right positions. |
| 10 | Refit the camera framing (`[0, 1, 18], fov 28`) — too far for hero, also too distant for SelectedWork's 3.2 × 1.8 plane (it appears tiny in the dump). Either keep distance and increase fov, or reduce z to ≈ 8-10 with fov 35 | 3 | 1 | 3.0 | Cheap one-line fix in `SceneCanvas.tsx`. Same fix unlocks visibility for items #1, #6, and the work plane. |

**Recommended next batch order:** items 2, 4, 10, 3, 1 (in that order). They are all cheap, mostly independent, and each one removes a class of visual bug that is currently masking the others.

---

## Batch 2 verification — what worked, what's broken, what's missing

### What batch 2 actually delivered

| Goal | Status | Evidence |
|---|---|---|
| Install postprocessing & EffectComposer mounted | ✅ delivered | All 6 clone screenshots clearly show vignette + chromatic aberration + scanline + noise compositing. |
| Per-scene background colors via lerp | ✅ partially | The hold colors at the named stops are correct: navy at P=0.04-0.08, cream at P=0.20, near-black at P=0.70. Verified by eye in the screenshots. |
| Hero mood lighting (warm key + cool fill + neutral kicker) | ✅ partially | The small centered computer image at P=0.00 / P=0.04 has visible warm-on-right lighting; the cool blue fill is implicit but not isolatable. |
| Scene fog `#1a0d0d` near 8 far 35 | ⚠️ ambiguous | Hard to verify in isolation because the model is so small at the new camera distance; the warm-dark hero atmosphere visible at P=0.00 is consistent with fog being active. |

### Where batch 2 went too far

- **Chromatic aberration offset `0.0015`** is roughly 5× too strong. It produces visible red/cyan fringe on every edge of every mesh, which the original site does not. Original CA is ~0 most of the time and only used selectively at certain transitions.
- **Vignette darkness 0.7** is too aggressive. The original has a soft cinematic feel; clone has a fish-eye-tunnel feel.
- **Scanline density 1.25** may be the source of the grey/lavender bottom-of-viewport band at P=0.00 and P=0.04. Worth investigating.

### Where batch 2 didn't deliver

- The lerp between adjacent stops produces visible **horizontal seams** at P=0.04 and P=0.44 (the boundary between two stops). Stops `[0.0 → 0.05]` cross from `#1a0d0d` to `#0a1530`, but the EffectComposer post-processing seems to make the lerp band into a tri-band gradient instead of a smooth single-color clear. Recommend investigating whether `gl.setClearColor` is being respected after EffectComposer activates.
- **Hero text is invisible** in the screenshot. drei `<Text>` may need `font` prop pointing to STIX TTF, or the camera reframe pushed it off-frustum / too small.
- The mood lighting only affects the (small) hero model. Other scenes inherit only Environment IBL, and the about-scene meshes look flat / over-bright as a result.

### Net verdict

Batch 2 successfully wired up the *infrastructure* — postprocessing chain, scroll-driven clear color, hero-scoped lights, scene fog. The infrastructure works and is cheap to dial back. But the **first-pass intensity values are 3-10× too aggressive** for vignette and chromatic aberration, and the most-visible scenes (hero text, selected-work carousel, about content, contact reveals) are still missing the original's content even with the new atmosphere on top. Recommended fix order in the priority table above starts with cheap dial-backs (items 2, 4, 10) before tackling the bigger content rebuild (items 1, 6, 7).
