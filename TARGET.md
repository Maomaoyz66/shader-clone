# Target Website

## URL
https://www.shader.se/

## Pages to Replicate
- Home page (single page, includes #contact section)

## Fidelity Level
**Pixel-perfect** — exact match for layout, typography, colors, spacing, scroll behavior, animation timing, and 3D scene composition.

## Pre-supplied Assets — CRITICAL

The user has supplied original assets. Read `docs/research/ASSETS_MANIFEST.md` BEFORE any reconnaissance or build step.

| Asset Type | Location | Status |
|------------|----------|--------|
| 3D models (.glb) | public/models/ | SUPPLIED — 7 props |
| MSDF font atlases (.png) | public/fonts/ | SUPPLIED — see manifest for two-layer font strategy |
| Project images | public/images/projects/ | SUPPLIED — 11 projects, image-based carousel |
| Textures | public/textures/ | SUPPLIED — large set, see manifest |
| Icons | public/textures/icons/ | SUPPLIED |
| Videos | public/videos/ | SUPPLIED — showreel.mp4 + handshake AVIF sheets |
| Shaders | not supplied | EXTRACT from site bundle if possible |
| CSS tokens | not supplied | EXTRACT via getComputedStyle |
| Animation params | not supplied | EXTRACT via DevTools / source |

## Tech Stack (LOCKED)

- Next.js 16 App Router, React 19, TypeScript strict
- 3D: React Three Fiber + @react-three/drei
- 3D text: troika-three-text (uses MSDF atlases from public/fonts/)
- HTML text: STIX Two Text via next/font/google
- Smooth scroll: Lenis
- Animation: GSAP + ScrollTrigger
- All 3D / Lenis components: `'use client'` + dynamic import with `ssr: false`

## In Scope

- Boot screen overlay (fades on preload complete)
- Sticky navigation with scroll-triggered state changes
- Hero section with 3D desk scene (computer + deskbox + tie + showreel.mp4 video texture)
- Selected Work — image-based carousel with Previous/Next arrows, 11 projects
- About Us — long-form text with scroll-pinned 3D props (bank, shredder, trophy2)
- Contact section (#contact) — General Enquiries / Visit us / Social / New business + phones.glb prop
- Footer with Accessibility Statement link
- Custom cursor on interactive elements (pointing_hand_light.svg)
- Pre-baked handshake sprite animation
- Mobile (390px) + desktop (1440px) responsive
- All hover and scroll animations matching the original

## Out of Scope

- Real backend / form submission (use placeholder #)
- Cal.com integration (use #)
- Branding cleanup happens in a final pass — KEEP original copy during build for visual matching
- Real analytics

## Why
Personal learning exercise studying the architecture and animation patterns of a creative dev studio site. NOT for redistribution or public deployment.

## Customization Plans
- Final pass: replace all "Shader" / "shader.se" / contact info / team names with placeholders
- Will not deploy to a public domain