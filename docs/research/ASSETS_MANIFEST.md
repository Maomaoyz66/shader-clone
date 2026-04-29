# Asset Manifest

This file is the source of truth for all pre-supplied assets. Claude Code MUST read this before any reconnaissance or build step. DO NOT re-download anything listed here.

## Site Overview

The target site is a single-page creative studio site with these sections:

1. **Boot screen** — full-screen DOS-style splash on first load (boot_screen.png / boot_screen_mobile.png), fades out after preload
2. **Hero** — large title typography, "Scroll to Inspect" caption, 3D scene with desk-prop models
3. **Selected Work** — image-based horizontal carousel of 11 projects with Previous/Next arrows
4. **About Us** — long-form text with corporate-satire copy and embedded photo / 3D-prop elements
5. **Contact** — General Enquiries, Visit us, Social, New business blocks
6. **Footer** — Accessibility Statement link

## CRITICAL: Font Strategy (Two Layers)

The fonts in `public/fonts/` are **MSDF/SDF bitmap font atlases (PNG files)**, NOT web fonts. They are designed for 3D text rendering inside a Three.js scene.

| File | Type | Purpose |
|------|------|---------|
| stix_regular.png | MSDF atlas (83 KB) | Body weight 3D text |
| stix_medium.png | MSDF atlas | Medium weight 3D text |
| stix_bold.png | MSDF atlas | Heading weight 3D text |

**Implementation rules:**

- **For HTML text** (nav, body copy, accessibility, SEO) — use the Google Font equivalent: **STIX Two Text** loaded via next/font/google. This ensures crawlers and screen readers see real text.
- **For 3D text inside Three.js Canvas** (hero title displacement effects, scroll-driven 3D headlines) — use `troika-three-text` with the supplied MSDF atlases. The accompanying `.json` metadata file each PNG needs may be missing — if so, regenerate using msdf-bmfont-xml or default to troika's built-in font loading from a TTF.
- If MSDF metadata is missing entirely, fall back to troika-three-text loading STIX Two Text TTF directly. Bitmap atlases are then unused.

## 3D Models — public/models/

All glTF binary, no Draco compression expected (file sizes are small).

| File | Size | Likely Use |
|------|------|------------|
| bank.glb | 418 KB | Piggy bank — corporate/finance satire prop |
| computer.glb | 146 KB | Old CRT computer — Hero or About prop |
| deskbox.glb | 250 KB | Desk in/out tray — office prop |
| phones.glb | 210 KB | Old desk phone — Contact section |
| shredder.glb | 25 KB | Paper shredder — About prop |
| tie.glb | 23 KB | Necktie — corporate satire |
| trophy2.glb | 231 KB | Trophy — corporate satire |

> Mapping is provisional. Claude must verify by rendering each model and comparing to original site screenshots, then update this table.

## Project Carousel — public/images/projects/

Image-based carousel (NOT 3D model swap), 11 projects:

| # | File | Project Name |
|---|------|--------------|
| 1 | 01-ehealth-arena.webp | eHealth Arena |
| 2 | 02-select-concept.webp | Select Concept |
| 3 | 03-gamily.webp | Gamily |
| 4 | 04-alamance-foods.webp | Alamance Foods |
| 5 | 05-norrkopings-symfoniorkester.webp | Norrköpings Symfoniorkester |
| 6 | 06-glasbolaget.webp | Glasbolaget |
| 7 | 07-spp-dream-generator.webp | SPP Dream Generator |
| 8 | 08-ica-nissen.webp | ICA Nissen |
| 9 | 09-norrkopings-hamn.webp | Norrköpings Hamn |
| 10 | 10-heip.webp | HEIP |
| 11 | 11-design-is-funny.webp | Design Is Funny |

Carousel uses Previous/Next arrows. The arrow asset is `public/textures/icons/arrow_right_white.svg`.

## Textures — public/textures/

### Material textures (for 3D model surfaces)
- bank_metal.webp, bank_scratches.webp, bank_wall.webp — apply to bank.glb materials
- dirt.jpg, grunge.webp, smoke.png — atmosphere overlays
- rgba_noise.png — fragment shader noise lookup

### UI decoration
- dashed_border_horizontal_dark.png, dashed_border_vertical_dark.png, dashed_frame.svg — border decorations
- copyright_footer.png, footer_certificate.png — footer ornaments
- customers_logo_cloud.png — client logo cloud
- a11y-statement.png, accessibility_statement.webp — accessibility page assets
- thumb_fallback.png — placeholder shown before project thumbnails load

### Boot screen
- boot_screen.png — desktop boot splash
- boot_screen_mobile.png — mobile boot splash

### Team / scene photos
- computer.webp, simon_calling.webp, simon_presenting.webp, filip_footer_5.webp, jacob_presenting.webp, jake_computer.webp, group_3x2.webp — team and scene imagery
- scissors.png, trophy2.webp — 2D fallbacks for prop visualizations

### Icons — public/textures/icons/
| File | Use |
|------|-----|
| arrow_right_white.svg | Carousel next arrow (and flipped for previous) |
| close_icon.svg | Modal close button |
| menu.svg, menu_dark.svg | Mobile menu toggle (light/dark variants) |
| old_phone.svg, old_phone_dark.svg | Contact section phone icon |
| pointing_hand_light.svg | Custom cursor / CTA decoration |
| spinner.png | Loading spinner |

## Videos — public/videos/

- **showreel.mp4** (6.2 MB) — main showreel, plays as video texture on the computer.glb screen in the Hero or as background in About
- **prebaked/handshake_avif/** — pre-rendered handshake animation as AVIF sprite sheets:
  - handshake_sheet_000.avif
  - handshake_sheet_001.avif
  - handshake_sheet_002.avif

  These are sprite atlases — each file holds multiple animation frames in a grid. Implement a custom React component that steps through frames using requestAnimationFrame or scroll progress, rather than using `<video>`.

## Build Implications

### Required Three.js scenes
1. **Hero scene** — likely combines: computer.glb + deskbox.glb + tie.glb on a desk surface, with showreel.mp4 playing as a video texture on the computer screen. Camera moves on scroll.
2. **About props** — bank.glb, shredder.glb, trophy2.glb appear at scroll milestones through the corporate-satire copy
3. **Contact props** — phones.glb appears near the contact section
4. **Boot screen overlay** — non-3D, fades out once preload completes

### Custom components needed
- `<BootScreen />` — fullscreen overlay using boot_screen / boot_screen_mobile, fades on Suspense ready
- `<HandshakeSprite />` — steps through the 3 AVIF sprite sheets
- `<CustomCursor />` — replaces system cursor with pointing_hand_light.svg over interactive elements
- `<LogoCloud />` — renders customers_logo_cloud / group_3x2 in a 3x2 grid
- `<ProjectCarousel />` — image-based, NOT 3D, uses public/images/projects/ + arrow_right_white.svg
- `<SceneCanvas />` — single persistent R3F Canvas with multiple scenes pinned to scroll positions

### SSR rules
- Every component importing `three` / `@react-three/*` / `troika-three-text` MUST have `'use client'`
- Mount the R3F Canvas via `dynamic(() => import(...), { ssr: false })`
- Lenis is client-only

## What Claude Must Extract from the Live Site

The user has NOT supplied:

- Exact CSS custom properties (colors, spacing scale) — use `getComputedStyle()` on the live site
- Animation timings / easings / durations — inspect Performance tab
- GLSL shader code (if any) — search the JS bundle for shader keywords
- Lenis configuration values
- Exact scroll choreography (which model appears at what scroll percentage)
- Hover / cursor states
- Boot-screen exit animation style

## Locked Dependencies

- `three`, `@react-three/fiber`, `@react-three/drei` — 3D
- `troika-three-text` — MSDF text in 3D scenes
- `gsap` (with ScrollTrigger) — animation
- `lenis` — smooth scroll
- shadcn/ui + Tailwind v4 — already in template, use for non-3D UI