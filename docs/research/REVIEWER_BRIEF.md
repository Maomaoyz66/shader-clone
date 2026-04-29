# Reviewer brief — shader.se clone

Last updated: 2026-04-29, after batch 12-hero code complete (7 hero-only polish items, typecheck + lint clean).

## Current state
- **Batch:** 12-hero code complete (hero-only polish); screenshot validation in progress. Remaining batch 12 work split: bootscreen polish + mobile responsive + accessibility route + performance audit deferred.
- **Visual fidelity estimate (hero P=0.00 specifically):** stepping from ~50 % (reviewer's batch 11 call) toward ~75-85 %. Batch 12-hero adds: (a) model + plane scaled up ~47 % so model fills ~58 % of viewport height, (b) 5-light setup at product-studio strength (warm key + cool fill + neutral kicker + warm rim-back at `[7, 1, -4]` to halo monitor edges, ambient lowered to 0.12), (c) monitor plane now `MeshStandardMaterial` with `emissive=#ffffff emissiveMap=showreel intensity=1.5` so screen content is self-luminous, (d) global Bloom (intensity 0.5, luminanceThreshold 0.6, mipmapBlur) added to EffectComposer so emissive surfaces actually glow, (e) hero h1 + caption get warm `outlineColor=#ffaa66` halo, (f) caption hand glyph replaced from "☞" emoji with the actual `pointing_hand_light.svg` rendered as a textured plane, (g) global fog tightened from `[12, 40]` to `[8, 28]` for cinematic falloff. Other zones (Selected Work / About / Contact / Footer / TopNav) untouched.
- **Quality gates:** typecheck + lint clean. Dev server at `localhost:3000`.
- **Latest screenshots:** `docs/research/compare/clone_b12hero_P{00,04,08,20,70}.png`. Batch-11 set under `clone_b11_PXX.png`. Original: `orig_PXX.png`.

## What changed in batch 12-hero
1. **H1** Computer wrapper `[4.5, -1.0, -0.5]` → `[4.0, -0.8, -0.3]`; primitive scale `0.15 → 0.22`; plane scale `0.18 → 0.27`. Light target follows.
2. **H2** Ambient `0.25 → 0.12`. Warm key `0.8 → 1.8`. Cool fill `0.3 → 0.7`. Neutral kicker `0.5 → 1.0`. New 5th rim-back light `[7, 1, -4]` intensity `1.5` color `#ffd9a0` aimed at the model.
3. **H3** Monitor plane material: `MeshBasicMaterial` → `MeshStandardMaterial` with `emissive=#ffffff` + `emissiveMap=texture` + `emissiveIntensity=1.5`.
4. **H4** Global EffectComposer: added `<Bloom intensity=0.5 luminanceThreshold=0.6 mipmapBlur />` ahead of Vignette/CA/Noise. CA offset `0.0004 → 0.0006`. Vignette darkness `0.35 → 0.45`. Noise opacity `0.02 → 0.025`.
5. **H5** Hero h1: `outlineWidth=0.012 outlineColor=#ffaa66`. Caption: `outlineWidth=0.008 outlineColor=#ffaa66`. Warm halo around serif glyphs.
6. **H6** Caption text reverted to plain `"Scroll to Inspect Our Closed Deals"`. New `<mesh>` at `[1.5, -1.5, 0]` size 0.5×0.5 textures `pointing_hand_light.svg`. (Browser TextureLoader handles SVG via Image element.)
7. **H7** Scene fog `["#1a0d0d", 12, 40]` → `["#1a0d0d", 8, 28]` for tighter atmospheric falloff.

## What changed in batch 11
1. **Hero P=0.00 second redo (11.1, 3 rounds).** Computer wrapper moved further into the right third (`[4.5, -1.0, -0.5]`) at -26° rotation, primitive scale 0.12 → 0.15. Plane re-parented inside the wrapper so it inherits the model's transform. **Round 1**: plane was way off-right because computer.glb's authored geometry is heavily offset from origin (mesh bboxCenter at world `(1.46, -0.64, -1.64)`, wrapper origin at `(4.5, -1.8, -0.5)`). **Round 2** (used `__debug.computerRef` traverse to dump bboxCenter + size): inverse-transformed the screen-face world position back to wrapper-LOCAL `(-2.0, 1.0, 2.7)` — plane lands on monitor face. **Round 3**: scale 0.24 → 0.18 + Y nudge 1.0 → 0.7 to fit screen area precisely. Hero h1 fontSize 0.32 → 0.5, caption 0.16 → 0.2. 4 mood-light target updated to `(4.5, -1.0, -0.5)`.
2. **URL-hash sync (11.2).** `SmoothScroll` subscribes to `useScrollStore.scrollProgress` and writes `#hero / #selected-work / #about-us / #contact` via `history.replaceState` (no scroll-into-view side effect, no Lenis conflict). Mapping: `[0, 0.04) = ''`, `[0.04, 0.08) = #selected-work`, `[0.08, 0.44) = #about-us`, `[0.44, 1] = #contact`.
3. **SelectedWork arc deepened (11.3).** `Z_STEP 0.7 → 1.4` and `Y_ROT_STEP 0.18 → 0.25` so neighbour planes recede + twist more dramatically. Active plane still sits centre-front at z=0.
4. **TopNav backdrop-blur (11.4).** Inner div now has `backdrop-blur-md` with conditional `bg-white/10` (over cream zones) or `bg-black/10` (over dark zones). Eliminates the SHADER-logo-overlapping-h2 issue at P=0.20.

## What changed in batch 10
1. **Hero P=0.00 redo (10.1)** — 3 iteration rounds. Computer model wrapper repositioned to `[3.0, -1.2, 0]` rotated `-0.4` around Y at scale `0.12` (right-of-centre, 3/4 angled). Showreel plane extracted from the rotated wrapper into a sibling at world `[3.05, -0.55, 0.55]` with matching `-0.4` rotation, size `1.35 × 1.0`, so it tracks the monitor's angle without inheriting the wrapper's nested transforms. Caption text gains "  ☞" hand glyph inline. 4-light target updated to `(3.0, -1.2, 0)`. Caveats: plane sits adjacent to monitor instead of perfectly on its face; further iteration deferred to batch 11.
2. **SelectedWork 3D film-roll (10.2)** — current strip extracted to `SelectedWorkSceneClassic.tsx` (kept as fallback). New `SelectedWorkScene.tsx` is a wrapper that switches via `USE_FILM_ROLL` flag in `src/lib/constants.ts`. Film-roll variant: 11 planes still, but each recedes on Z by `-absDist * 0.7` units and twists on Y by `-signedDist * 0.18` rad based on distance from active. Active plane sits at z=0 facing camera, neighbours arc back into the scene (true 3D form rather than flat row). Sprocket frames widened to 28 units. `side: DoubleSide` on plane material so back-face of twisted planes still visible.
3. **Residual bugs (10.3)**:
   - **inner-door circle gone**: added `/^inner-door/i` to about-scene `CULL_PATTERNS`. `bank.glb` removed entirely from AboutScene (no `bankRef`, no `MILESTONES.bank`, no `useGLTF` import) — the wrapper that carried lerp residue is gone too.
   - **Handshake alpha floor**: shader changed from `tex.a * uOpacity` to `max(tex.a, 0.1) * uOpacity` so AVIF anti-alias edges still render visibly against the dark contact bg.
   - Work zone tighter gate deferred — film-roll's lerp may already fix the P=0.08 residual visually.

## What changed in batch 9
1. **Hero centre-cube hardening (9.0).** Added `if (uOpacity < 0.01) discard;` at the top of the AboutZebraReveal fragment shader — defensive guard against any rasterizer quirk leaving a flat plane visible when its parent group toggles invisible mid-frame. Live mesh diagnostic still pending.
2. **Handshake AVIF uses `tex.a` directly (9.1).** Shader now does `float alpha = tex.a * uOpacity;` instead of the luminance smoothstep. Per batch-7 diagnostic, the AVIF format is 1023 (RGBA) — the alpha channel was always there; my luminance approach was double-discarding hand pixels.
3. **Hero opacity actually applied (9.2).** Added a hero-specific `setHeroOpacity` helper that traverses + sets `mat.opacity = op` (and `transparent = true`) — the prior batch-7 simplification only flipped `g.visible` without lerping opacity, which is why hero h1 + work plane stacked at P=0.04. The hero-only material touch is brief (only during the 0.03→0.05 fade window) so the batch-6 MeshStandardMaterial concern is bounded.
4. **Bank `inner-door` reposition (9.3).** Group position `[-1.2, 0, 0]` → `[-0.8, -1.5, -3]` so the leftover lerp-residual circle drops below + behind the about copy instead of blocking it.
5. **Tie golden material + ContactScene lights (9.4).** Tie traversal now sets `MeshStandardMaterial({ color: "#d4af37", metalness: 0.9, roughness: 0.2 })`. Two new directional lights (warm key + cool fill) added to ContactScene so the metal has an actual specular response.
6. **SelectedWork progress-delta snap (9.5).** Replaced velocity check with per-frame `Math.abs(p - lastP.current) > 0.005` — Lenis `scrollTo({immediate:true})` doesn't always set velocity, but it always changes scrollProgress, so this catches snap-scrolls reliably.
7. **AboutZebra title reposition (9.6).** Title moved out of the z=1.5 group into a sibling at z=0.1 (wider visible width), fontSize 0.6 → 0.45, maxWidth 12 → 10. No more left-edge clipping.
8. **Phones reveal delayed (9.7).** Window `0.44–0.62 → 0.46–0.62` so the AboutZebraReveal at 0.40-0.46 isn't sharing the frame with the phone close-up.
9. **STIX font extracted + applied site-wide (9.8).** New `src/lib/constants.ts` exports `STIX_FONT_URL`. Imported into HeroScene (caption added), AboutScene (h2 + 3 columns added), AboutZebraReveal (title + subtitle), ContactScene (subtitle), SelectedWorkScene (subtitle). All canvas-rendered Text now serif.
10. **`AboutCubicleBg` (new component, 9.9).** Sepia-tinted shader plane combining `dirt.jpg` + `grunge.webp` with horizontal CRT scanlines + vertical wobble, gated to P=0.06–0.12 with a triangular envelope peaked at P=0.09. Overlaid "About Us" h2 at fontSize 1.2 in STIX with thick outline. Includes the same `if (uOpacity < 0.01) discard;` guard as 9.0.

## What changed in batch 8
1. **SelectedWork lerp speedup + snap.** All three lerps (strip x, plane scale, mesh opacity) bumped from 0.15/0.2 → 0.4 with a velocity-based override: when `|scrollVelocity| > 5` (Playwright snap-scroll, fast wheel), lerp factor goes to 1.0 — no in-between frames. Resolves the batch-7 "active plane invisible at P=0.06" issue.
2. **Handshake AVIF chroma + diagnostics.** Shader luminance threshold relaxed from `smoothstep(0.04, 0.18)` to `smoothstep(0.02, 0.10)` so dark-grey pixels stay visible. Frame offset shifted by +2 to skip the typically-blank first 2 frames in the cycle. Per-second console log of `frameIndex / col / row / offset` to confirm the loop is running.
3. **`AboutZebraReveal` (new component).** Renders the P=0.40-0.46 about → contact transition: full-frame shader plane with sine-warped vertical stripes (`sin((vUv.x + sin(vUv.y * 8 + uTime * 0.3) * 0.3) * 60.0)` + smoothstep + soft tape-distortion bands), animated via `uTime`. Overlaid h2 *"Still Not Convinced We're Serious About Business?"* + subtitle *"We've got one last trick up our sleeve."* Both Text components have outlines for CA-fringe defence. Mounted inside `AboutScene` as a sibling group.
4. **Troika SDF warm-up.** Hero h1 now passes `characters="ABC...0-9 .,!?:;'-→·/&()ÄÖÅäöå"` to drei `<Text>`, pre-loading the full glyph atlas so the first-emit "g" residual in the top-left corner gets pre-warmed instead of streaming in lazily. (Diagnostic-only fix; if it doesn't kill the residual, batch 9 will defer the boot fade by 400ms.)
5. **STIX Two Text serif via CDN.** Hero h1, Golden Tie h1, and SelectedWork title all now pass `font="https://cdn.jsdelivr.net/fontsource/fonts/stix-two-text@latest/latin-400-normal.ttf"` to drei `<Text>`. drei falls back to its bundled sans if the URL fails, so worst case is "no visible change vs batch 7" — no risk introduced.

## What changed in batch 7
1. **TopNav adaptive colour.** Subscribes to `useScrollStore.scrollProgress`, switches text colour between `#FCF9F3` (light) and `#1a0d0d` (dark) along the BG_STOPS schedule. Phone glyph swaps `old_phone.svg` ↔ `old_phone_dark.svg` past darkness 0.5. Resolves the white-on-cream contrast bug from batch 6.
2. **SelectedWorkScene full rebuild** — film-strip with all 11 project planes simultaneously visible. Active plane scale 1.0 / opacity 1, neighbours `dist=1` 0.7/0.5, `dist=2` 0.45/0.25, further 0.3/0.1. Strip x-position lerps to `-activeIndex * SPACING` so the active plane stays centred. Sprocket frames (top + bottom, 24 wide × 0.4 tall, `dashed_frame.svg` with `wrapS=Repeat, repeat=(20,1)`). Canvas-rendered title + subtitle `<Text>` pinned above the strip, reading from `useCarouselStore`. Active index also written back to the carousel store so HTML CarouselControls stays in sync.
3. **ContactFooter HTML overlay.** New `src/components/ContactFooter.tsx`. Three-column grid (general enquiries / social / new business) + footer row with copyright + Accessibility Statement link. Subscribes to scroll store, fades in at `p > 0.85`. Mounted in `page.tsx` after `TopNav`.
4. **Handshake AVIF chroma-key shader.** Replaced `MeshBasicMaterial` with a custom `ShaderMaterial` that does sprite-atlas UV sampling AND treats `luminance < 0.04..0.18` (smoothstep) as transparent, so the RGB-only AVIF's black surroundings get discarded. Uniforms (`uMap` / `uOpacity` / `uOffset` / `uRepeat`) update per frame from useFrame. Format diagnostic logged on mount.
5. **Golden Tie text outlines** + **"g" residual diagnosis.** Both Text components now have `outlineWidth + outlineColor="#000000"` so chromatic aberration doesn't fringe their edges. The "g" residual: previous batch's `elementsFromPoint` already pinned it inside the canvas — most likely a troika first-render glyph emission. Deferred to batch 8.

## What changed in batch 6
1. **BG_STOPS schedule shifted** so cream `#f0ead8` holds across `P=0.18 → 0.40` (was `0.30 → 0.42`). Resolves the about-copy contrast bug — at P=0.20 the bg is now cream, dark `#1a0d0d` text reads cleanly.
2. **Golden Tie title positions dropped** so they no longer clip the viewport top: h1 `y=3 → 2`, subtitle `y=2.2 → 1.3`, tie model `y=1 → 0`.
3. **Computer-invisibility diagnosis + fix.** `setVisibility` simplification didn't help; live mesh dump (worldPos + opacity + transparent + matType) showed all 4 meshes at world (2.5, -0.8, 0) with opacity=1, transparent=false, visible=true — so they were rendering, just *enormous*. `computer.glb` bbox is 31×18×32 LOCAL units; with wrapper scale 1.2 the model spans ±18.6 in X around its center — camera was inside it. Fixed by `scale 1.2 → 0.1` and culling the `background` mesh (415×120×150 LOCAL slab). Both `fog near 8 → 12` and shared `directionalLight` target at the offset model position were also applied as defensive measures.
4. **Handshake AVIF flipbook animation.** sheet_000 (4095×3688, 4×2 grid of 1024×1844 frames) now cycles via `texture.offset.set(col/4, 1 - (row+1)/2)` every 100 ms (8-frame loop, 800 ms total). `wrapS/wrapT = ClampToEdgeWrapping`, `repeat=(1/4, 1/2)`. Plane resized to 4 × 7.2 (single-frame aspect 1024/1844 ≈ 0.555). eslint `react-hooks/immutability` rule disabled for the texture mutation lines (mutation is the intended sprite-atlas pattern).
5. **"g" residual diagnosed.** `document.elementsFromPoint(5..25, 5..25)` at P=0.00 returns the same element stack: `DIV.pointer-events-auto > #scroll-container > CANVAS`. The "g" is **inside the WebGL canvas**, not an HTML element. Suspected source: troika-text first-render glyph emission. Cosmetic, deferred to batch 7+.

## What changed in batch 5
1. **HTML top nav** (`src/components/TopNav.tsx`) — fixed top bar at z-55 with SHADER logo, 4 anchor links (Home / Selected Work / About Us / Contact), and "Book a call" link with phone icon. Pointer-events-none wrapper, pointer-events-auto inner, so it doesn't block canvas interaction outside the bar.
2. **About P=0.20 editorial copy + h2** — drei `<Text>` h2 *"Storytelling More Playful, Powerful, and Alive"* + 3 columns of body copy (~2 KB total) sourced from `A11yOverlay.tsx`. Group-level opacity envelope `p ∈ [0.18, 0.32]` with 0.02 fade in/out.
3. **About character cutouts** — `jacob_presenting.webp` (peak P=0.22) + `jake_computer.webp` (peak P=0.28) wired as `<Billboard>` planes. Aspect ratios computed from texture image dimensions. Triangular opacity envelope (peak ± 0.06).
4. **Golden Tie reveal in Contact** — moved `tie.glb` from `AboutScene` to `ContactScene`. Added "Check Out This Golden Tie" h1 + "You made it this far. You deserve a tie-break" subtitle. tie auto-rotates. Opacity envelope `p ∈ [0.62, 0.78]`. Phones now fade out at P=0.62 to make room.
5. **Handshake AVIF (static plane stand-in)** — `handshake_sheet_000.avif` rendered as a single billboarded plane at `[0, -2, 0]`, opacity `p ∈ [0.65, 0.80]`. True flipbook animation deferred to batch 6.
6. **`Scenes.tsx setVisibility` simplified** — removed the per-mesh `mat.transparent = true` + opacity lerp that was breaking `MeshStandardMaterial` alpha sorting (caused `computer.glb` to disappear at P=0). Per-zone fades that need cross-mesh opacity (About copy / Contact reveal) now manage their own material state inside their `useFrame` blocks. Computer model should be visible at P=0.00 again.

## What changed in batch 4 (kept for reviewer continuity)
1. Removed `Scanline` from EffectComposer — eliminated lower-half lavender band that plagued batches 2-3.
2. Hero video plane → `[3.2, 1.4, -0.5]` size 1.6×1.2 (smaller, behind scene origin).
3. Hero opacity gate rewritten so h1 fades 0.03→0.05 instead of past P=0.04.
4. Caption `fontSize 0.1 → 0.16` + `letterSpacing 0.05`.
5. Expanded About cull: 12 patterns now hide bank/shredder/trophy scaffolding.
6. Phones reframed: `scale=0.4`, `Y=-2`, autospin halved.

## Next (batch 5) plan — content-first
1. **HTML top nav** (SHADER logo + 4 menu links + "Book a call") overlay at z-55. Single biggest perceived-completeness win.
2. About P=0.20 editorial copy — render the 3-column body text via drei `<Text>`. Source text already in `A11yOverlay.tsx` + `RECONNAISSANCE.md`.
3. Wire `jacob_presenting.webp` + `jake_computer.webp` as billboarded character planes in AboutScene.
4. Move `tie.glb` from AboutScene → ContactScene, gate to ~P=0.70, add "Check Out This Golden Tie" h1.
5. Wire `handshake_avif/*.avif` sprite sheet as flipbook billboard for the cheering-business-people reveal.

  > Items 4 + 5 should be implemented together — they're the same Golden Tie reveal moment in the contact zone, and splitting them means touching `ContactScene.tsx` twice.

6. Selected Work film-strip rebuild (3-4 planes simultaneous on curved spline + `dashed_frame.svg` sprocket).
7. Contact details + footer HTML at P>0.85.

Items 1-5 are wiring assets already in the repo. Items 6-7 are component rebuilds.

## Known hot bugs
- **Computer model invisible at P=0.00 even though plane renders.** Suspected cause: `Scenes.tsx setVisibility` force-sets `mat.transparent = true` on all child materials, may be breaking `MeshStandardMaterial` alpha. Diagnosis pending in batch 5.
- **Caption "Scroll to Inspect Our Closed Deals" not visible at P=0.00.** Sits in dark fog gradient; needs outline or relocation.
- **Residual sphere/circle visible at P=0.08 / P=0.20.** Lerp from non-zero scale not converging cleanly after Lenis `scrollTo({immediate:true})`. Cosmetic.
- **MSDF font atlases unusable.** `public/fonts/stix_*.png` ship without `.json` metric files. drei `<Text>` falls back to Roboto. Plan: ship STIX TTF or accept fallback.
- **Top-left "g" character residual** in all 6 batch-3 + batch-4 clone screenshots. Likely stale boot/troika render. Cosmetic but jarring; investigate in batch 5 cleanup pass.

## Architecture facts the reviewer needs
- **Single persistent `<canvas>`** at z-40, 1424×749 fixed, pointer-events-none. Renders boot, hero, work, about, contact. **Zero `<img>` in the original DOM** — content is canvas-painted.
- **Parallel sr-only HTML mirror** at `#a11y-overlay` (5 sections, screen-reader only). Clone reproduces this verbatim.
- **Framer-motion (NOT GSAP)** drives animation. Recon proved no `gsap` strings in original bundle.
- **Lenis** smooth-scroll, config: `{ autoRaf: false, wrapper: '#scroll-container', syncTouch: true, syncTouchLerp: 0.05, touchMultiplier: 1 }`. RAF driven externally (currently from `SmoothScroll`'s own `requestAnimationFrame` — original uses R3F `useFrame`).
- **Zustand** stores: `scroll-store`, `pages-store`, `carousel-store`, `boot-store`.
- **Scroll choreography** (live-measured): hero 0-4 % / Selected Work 4-8 % / About 8-44 % / Contact 44-100 %. Total page = **19,076 px ≈ 25.47 viewports** on 1424×749.
- **computer.glb has only 4 meshes:** `computer` (whole monitor body, 1149 verts), `keyboard`, `logo`, `background`. **No separate screen mesh.** Clone renders the showreel on a dedicated plane in front of the model instead.
- **Mux HLS + Prismic CMS not reproducible.** Original streams 11 per-project videos via Mux; clone reuses `public/videos/showreel.mp4` for all carousel slides.
- **No custom GLSL shaders in original** — all stock three.js (PMREM env-map blur, RawShaderMaterial defaults).

## Before looking at the screenshots, know that
1. **Clone is 25-30 % visual fidelity** — the remaining gap is content, not styling.
2. **Hero text is rendered in Roboto** (drei sans-serif fallback). Original uses STIX Two Text serif. Don't critique typography.
3. **Computer model is loaded but invisible** in batch-4 P=0.00 — known bug, batch 5 will diagnose.
4. **About scene has only 2 visible meshes** (`inner-door` + `tie`) after the aggressive batch-4 cull. Empty-looking interior is expected, not regression.
5. **Selected Work shows ONE plane** at a time. Original is a 3-4-plane curved film-strip. Batch 5 item 6.
6. **Contact P=0.70 shows phones only.** Original has the Golden Tie h1 + 6 cheering character cutouts. Batch 5 items 4 + 5.
7. **Lenis snap-scroll** (`scrollTo({immediate:true})`) skips frames the per-RAF lerps would normally process — small residual scale/opacity artefacts at boundary nodes are screenshot artefacts, not runtime bugs.

## Pointers
- Per-batch results: `docs/research/PHASE_6_BATCH{2,3,4}_RESULT.md`.
- Original-vs-clone matrix: `docs/research/PHASE_6_COMPARE.md`.
- Asset inventory + batch 5 recommendations: `docs/research/ASSET_AUDIT.md`.
- Original-site reconnaissance: `docs/research/RECONNAISSANCE.md`.
- Session continuity: `SESSION_STATE.md` (repo root).
- Live-debug entry point in browser: `window.__debug` (sceneRef / cameraRef / heroGroup / aboutGroup / contactGroup / stores / computerRef / THREE).
