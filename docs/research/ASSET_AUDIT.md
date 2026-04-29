# Asset audit — what we have vs what each zone needs

Date: 2026-04-28. Scope: everything under `public/` not currently rendered, mapped against the original site's per-zone visuals (per `RECONNAISSANCE.md` + the 6 batch-2 original-site screenshots in `compare/orig_PXX.png`).

## Headline: we already own most of the missing content

Of the 47 files under `public/`, the clone currently renders **17** (computer / bank / shredder / trophy2 / tie / phones GLBs, the 11 project webps, showreel.mp4, boot_screen.png, pointing_hand_light.svg, arrow_right_white.svg). The other **30 files** are downloaded but unwired — and they include the IT-guy character, the "Filip" + "Simon" + "Jake" + "Jacob" character cutouts, the dashed film-strip sprocket frame, the bank vault PBR textures, the prebaked handshake AVIF sprite sheet, and the customer-logo cloud.

Most of the gap between "clone looks empty" and "clone matches original" is **wiring assets we already have**, not authoring new ones.

---

## Public root inventory (47 files)

```
public/
├─ fonts/          (3 files)  stix_{regular,medium,bold}.png  — MSDF atlas PNGs only, NO .json metric files, NO .ttf
├─ images/         (1 file + 1 subdir)
│   └─ projects/   (11 files) 01-…11-*.webp                  — all wired into SelectedWorkScene
├─ models/         (7 files)  bank, computer, deskbox, phones, shredder, tie, trophy2 (.glb)
├─ seo/            (empty placeholder, .gitkeep)
├─ textures/       (33 files; see per-zone breakdown below)
│   └─ icons/      (8 files)  arrow_right_white, close_icon, menu{,_dark}, old_phone{,_dark}, pointing_hand_light, spinner.png
└─ videos/         (1 mp4 + 1 subdir)
    ├─ showreel.mp4                                          — wired as VideoTexture in HeroScene
    └─ prebaked/handshake_avif/  (3 files) handshake_sheet_{000,001,002}.avif
```

**Fonts caveat:** the three `stix_*.png` files are MSDF atlas pixel data only. Without the matching `.json` metric file (kerning + glyph offsets) troika cannot consume them. Practically: drei `<Text>` will keep using its default font (Roboto from CDN) until either (a) we ship the JSON manifests, (b) we ship the actual STIX TTF, or (c) we wire a different self-hosted display font.

---

## Per-zone audit

### Hero zone (P=0.00 — 0.04)

**Original's visible elements** (from `orig_P00.png`, `orig_P04.png`, RECONNAISSANCE.md):
- Big serif h1 *"A Creative Development Studio, Plugged into the Future"*
- Subhead caption *"Scroll to Inspect Our Closed Deals"* + small hand glyph
- Commodore-PET-style retro CRT computer model placed on the right, screen showing showreel video, lit warm with mist/fog atmosphere
- Top HTML nav bar: SHADER logo + Home / Selected Work / About Us / Contact / Book-a-call
- (P=0.04 transition) Navy radial-gradient bg + the film-strip carousel beginning to scroll into view

**Currently in the clone:** drei `<Text>` h1 (Roboto fallback), drei `<Text>` caption (invisible due to fog contrast), `computer.glb` (model loaded but invisible at runtime per batch 4 finding), showreel video plane (size 1.6×1.2, position [3.2, 1.4, -0.5]). **No HTML nav.**

**Available unwired assets that map here:**

| Asset | Where it goes | Status |
|---|---|---|
| `textures/computer.webp` | High-res still of the computer; possibly a hero poster fallback or a shader detail map | **need to wire OR delete** — currently an orphan |
| `textures/smoke.png`, `dirt.jpg`, `grunge.webp`, `rgba_noise.png` | Atmosphere overlay / fog texture / grunge for the floor | **need to wire** as background plane or PMREM input |
| `textures/icons/pointing_hand_light.svg` | The hand glyph next to "Scroll to Inspect" — currently used only as cursor; could also be rendered next to the caption | **already loaded** (cursor); duplicate-use needed |

**What we lack and need to author:**

| Missing element | Why it matters | Recommended approach |
|---|---|---|
| **HTML top nav** (SHADER logo + 4 menu links + "Book a call" with phone icon) | This is on every page of the original; clone has nothing visible | **Author** — pure HTML/Tailwind component overlaid above the canvas (z-index between canvas-40 and modal-100). Reuse `textures/icons/old_phone_dark.svg` next to "Book a call". This is a 30-min job. |
| **STIX Two Text (or close serif)** | Hero h1 is a serif typographic moment, not Roboto | **Need to find replacement** — either ship the TTF (free from Google Fonts), or use `next/font/google` STIX_Two_Text in HTML and accept that the canvas-rendered drei Text falls back |

---

### Selected Work zone (P=0.04 — 0.08)

**Original's visible elements:**
- Curved film-strip horizontally crossing the viewport, with **3-4 project images simultaneously visible** (active centred, neighbours peeking left + right), framed by black film-sprocket holes top + bottom
- Active project's title ("eHealth Arena") + subtitle ("3D Showroom") + "View project →" link rendered in canvas
- Prev / next arrow buttons + "Scroll to About Us" hand-caption at bottom
- Background: deep navy with subtle radial fall-off

**Currently in the clone:** single 3.2×1.8 plane at z=0 with active-project texture; HTML CarouselControls overlay with `01 / 11 · eHealth Arena · ← →`. No film-strip layout, no neighbour visibility, no in-canvas title.

**Available unwired assets that map here:**

| Asset | Where it goes | Status |
|---|---|---|
| `textures/dashed_frame.svg` | **Film-strip sprocket frame** — almost certainly the SVG of the perforated film-edge. Inspect to confirm. | **need to wire** as canvas-rendered plane texture or HTML overlay above the carousel |
| `textures/dashed_border_horizontal_dark.png` / `_vertical_dark.png` | Dashed borders — could be alternate sprocket sources | **need to wire OR delete** |
| `textures/thumb_fallback.png` | Placeholder thumbnail for missing project assets | **already-have** — wire as fallback only |

**What we lack and need to author:**

| Missing element | Why it matters | Recommended approach |
|---|---|---|
| **Film-strip layout (3+ planes simultaneous, curved spline)** | The original's hallmark Selected-Work moment; clone shows one plane | **Author** — extend `SelectedWorkScene.tsx` to render N=5 planes with `lookAt` on a CatmullRomCurve3, only the centre plane at full scale + opacity, neighbours faded + offset along the curve |
| **In-canvas project title + subtitle + link** | Currently HTML overlay only; original has them rendered as part of the canvas composition | **Author** — drei `<Text>` triplet pinned above the active plane, opacity-gated with the work zone |

---

### About Us zone (P=0.08 — 0.44)

**Original's visible elements** (per `orig_P08.png` and `orig_P20.png`):
- **P=0.08:** Sepia cubicle-farm photograph filling the viewport with intense CRT distortion + giant glowing serif "About Us" h2 overlay
- **P=0.20:** Cream `#f0ead8` paper background, three-column serif body copy (~750 chars: *"Shader is a creative development studio specialised in building interactive 3D and AI solutions for the web…"*), big section title *"Storytelling More Playful, Powerful, and Alive"* at top, **moustachioed IT-guy character** cradling a beige CRT computer on the right, **rainbow stripe band at the very bottom edge**
- **P=0.30+:** Bank vault, shredder, trophy, tie 3D props peaking at successive milestones (currently approximated in the clone via wrappers + scale lerp)
- **P=0.44:** Heavy graphic wave-line zebra pattern with intense CRT distortion + glowing serif title *"Still Not Convinced We're Serious About Business?"*

**Currently in the clone:** Bank vault `inner-door` mesh + `tie` mesh visible (everything else culled in batch 4); empty cream / navy bg via SceneBackground lerp. **No editorial copy, no IT-guy, no rainbow stripe, no cubicle farm, no zebra-wave reveal.**

**Available unwired assets that map here:**

| Asset | Where it goes | Status |
|---|---|---|
| `textures/jacob_presenting.webp` | Likely the moustachioed IT-guy character at P=0.20 (or one of him + Jake / Simon) | **need to wire** as a billboarded plane in AboutScene, scale-gated to ~P=0.20 |
| `textures/jake_computer.webp` | Another character pose — Jake holding a computer | **need to wire** at a different about-milestone, or as the "Whether it's prototyping…" callout |
| `textures/simon_calling.webp` | Simon on a phone — most likely a **contact-zone** asset | **likely contact zone, not about** |
| `textures/simon_presenting.webp` | Simon presenting — another about-zone candidate | **need to wire** as about-zone character |
| `textures/filip_footer_5.webp` | Filip, footer-zone character | **likely contact / footer zone** |
| `textures/group_3x2.webp` | A 3×2 grid composition — could be the "team" reveal or a logo grid | **inspect to identify** |
| `textures/customers_logo_cloud.png` | Customer logo cloud — almost certainly an "our clients" section | **need to wire** as a textured plane in about or contact |
| `textures/scissors.png` | Scissors — props for the shredder scene? | **need to wire** as decorative element near shredder milestone |
| `textures/trophy2.webp` | Trophy texture map — replacement diffuse for `trophy2.glb` body | **need to wire** by tagging the trophy mesh material with this texture |
| `textures/bank_metal.webp`, `bank_scratches.webp`, `bank_wall.webp` | Bank vault PBR map set | **need to wire** as material maps on the kept bank mesh (currently using glTF default) |
| `models/deskbox.glb` | Unused; previously hypothesised desk surface for hero, but could also be desk for IT-guy | **need to wire OR delete** |

**What we lack and need to author:**

| Missing element | Why it matters | Recommended approach |
|---|---|---|
| **Three-column body copy** (~750 chars) | Editorial centerpiece of P=0.20 | **Author** — verbatim text already captured in `RECONNAISSANCE.md` Section "Real content" + `A11yOverlay.tsx`. Render as drei `<Text>` triplet with `maxWidth` + `lineHeight`, opacity-gated to about-zone |
| **Big about-section h2** *"Storytelling More Playful, Powerful, and Alive"* | Title presence | **Author** — same approach as h1 |
| **Cubicle-farm bg image (P=0.08)** | The "haunted office" reveal | **Need to find replacement** — no cubicle photo in `public/`. Either source one from the original page (image network requests not captured) or substitute with a stylised graphic |
| **Rainbow stripe band at bottom of about** | Visual signature of P=0.20 | **Author** — pure CSS / canvas linear-gradient rainbow, 4-6 px tall strip pinned to scroll-zone bottom |
| **Zebra-wave reveal at P=0.44** with title overlay | About → Contact transition moment | **Need to author** procedurally — looks like a moiré / shader-distorted line pattern. Either CSS overlay or a simple GLSL plane |

---

### Contact zone (P=0.44 — 1.0)

**Original's visible elements** (per `orig_P70.png`):
- Pure black background
- Big serif h1 *"Check Out This Golden Tie"*
- Subtitle *"You made it this far. You deserve a tie-break"*
- Floating golden tie mid-air
- **Six vintage business-people character cutouts** in suits, evenly distributed across the bottom, clapping / cheering
- Later: contact details (hello@shader.se, address, social links, ceo@shader.se), accessibility statement footer link

**Currently in the clone:** `phones.glb` model with two phone props visible; nothing else. **No characters, no Golden Tie title, no contact details, no footer.**

**Available unwired assets that map here:**

| Asset | Where it goes | Status |
|---|---|---|
| `videos/prebaked/handshake_avif/handshake_sheet_{000,001,002}.avif` | **Almost certainly the cheering business-people sprite sheet** — 3 AVIF sheets suggest a multi-frame animation flipbook | **need to wire** as canvas-rendered animated billboard plane(s) at the contact reveal milestone |
| `textures/simon_calling.webp` | Phone-call composition — a perfect contact-zone fit | **need to wire** as billboard near the phones reveal |
| `textures/filip_footer_5.webp` | "Filip footer" — name suggests contact / footer zone use | **need to wire** in the deep-contact reveal |
| `models/tie.glb` | The golden tie itself! Currently mis-categorised as an about-zone prop (kept mesh `tie` is visible in current AboutScene cull output) | **need to relocate** from AboutScene to ContactScene, gate to the Golden Tie reveal milestone |
| `textures/copyright_footer.png` | Footer copyright stamp / text | **need to wire** as overlay plane in deep contact (P>0.85) |
| `textures/footer_certificate.png` | A certificate badge for the footer | **need to wire** likewise |
| `textures/icons/old_phone.svg` / `old_phone_dark.svg` | Phone glyph for "Book a call" link / contact section affordance | **need to wire** — light variant in nav, dark variant possibly in footer |
| `textures/accessibility_statement.webp` / `a11y-statement.png` | Accessibility-statement page assets | **out of scope** — separate route, not in the main scroll |

**What we lack and need to author:**

| Missing element | Why it matters | Recommended approach |
|---|---|---|
| **"Check Out This Golden Tie" h1 + subtitle** | The hero moment of contact | **Author** — drei `<Text>` pair gated to ~P=0.65-0.75 with opacity envelope |
| **Contact details block** (hello@shader.se, Laxholmstorget 3 + 602 21 Norrköping, social links, ceo@shader.se) | Functional content | **Author** — HTML overlay (z-50 inside `#scroll-container`) gated to P>0.85, OR drei `<Text>` block in canvas |
| **Footer with Accessibility Statement link** | Required for SEO / a11y | **Author** — HTML at the very bottom of the scroll spacer, rendered as semantic `<footer>` |

---

## Cross-cutting gaps not tied to one zone

| Gap | Recommended action |
|---|---|
| **HTML top nav bar is missing entirely.** Original has it visible at every scroll. Clone has only the sr-only `A11yOverlay`. | **Highest priority.** Author a `<nav>` HTML component overlaid above the canvas (fixed top, `z-[55]`, transparent bg). Will instantly add 20+ % to the perceived completeness. |
| **No serif font in canvas-rendered Text.** All drei `<Text>` falls back to Roboto sans. | Either (a) ship STIX TTF + JSON to `public/fonts/` and use `font` prop, or (b) accept the fallback for now and prioritise content over typography |
| **Lenis-driven URL hash updates** (#hero / #selected-work / #about-us / #contact) — original has these wired to scrollProgress | **Author** — small `useEffect` in `SmoothScroll.tsx` that reads scroll progress and updates `location.hash`. Cheap. |
| **No mobile responsive pass.** Viewport assumed 1424×749 throughout. | Defer until after content rebuild lands |

---

## Recommended batch 5 ordering (content-first)

1. **HTML top nav** — author once, applies to every zone, visible on every screenshot. Single biggest perceived-completeness win.
2. **About P=0.20 editorial copy** — drei `<Text>` triplet of the 3-column body copy + h2 title. Verbatim text already in `A11yOverlay.tsx`.
3. **Wire `jacob_presenting.webp` + `jake_computer.webp`** as billboarded planes in AboutScene, scale-gated to milestones inside the about range.
4. **Move `tie.glb` from AboutScene to ContactScene**, gate to ~P=0.70, add "Check Out This Golden Tie" h1.
5. **Wire `handshake_avif/*.avif` sprite sheet** as flipbook billboard at the contact reveal — substitute for the 6 cheering business-people cutouts.
6. **Selected Work film-strip rebuild** with `dashed_frame.svg` for sprocket frame. Largest single piece of work.
7. **Contact details + footer HTML overlay** at P > 0.85.

Items 1-5 are mostly wiring + small new components, not authoring. Item 6 is a real component rebuild. Item 7 is HTML. None of these require new asset acquisition — everything already lives in `public/`.
