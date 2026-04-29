# Reconnaissance — shader.se (live extraction, 2026-04-27)

Method: Chrome MCP `javascript_tool` against the live site. No screenshots saved (no screenshot capability in this MCP build; playwright explicitly disallowed). All visual data extracted via `getComputedStyle`, DOM walk, React fiber inspection, and JS bundle search.

## Architecture (highest-impact finding)

The entire visible UI is rendered inside **one persistent `<canvas>` (1424×749, fixed, `z-40 pointer-events-none`)**. There are **zero `<img>` tags** on the page. Boot screen, custom cursor, hero, project carousel, about-section props, and contact section visuals are all WebGL.

For SEO/screen readers a parallel HTML tree lives in `#a11y-overlay` (5 sections, all `.a11y-hidden` = `clip:rect(0,0,0,0); width:1px; height:1px; position:fixed`). The visible HTML reduces to:

| Layer | Element | z-index | Notes |
|---|---|---|---|
| Scroll wrapper | `#scroll-container` | 50 | `lenis touch-pan-y overflow-y-auto`, `tabindex="-1"` |
| WebGL overlay | `<div class="fixed inset-0 z-40 pointer-events-none">` | 40 | hosts the `<canvas>` |
| Scroll spacer | `<div class="h-canvas-svh w-screen-svw pointer-events-none">` | (in flow) | height = `--page-height × svh × 100`; current page = **19,076px ≈ 25.47 viewports** |

`--page-height` and `--page-width` are written from JS per route (`document.documentElement.style.setProperty("--page-height", r.toString())`). Routes detected: `main`, `not-found`, `project`, `accessibility-statement`, `fwa`.

## Tech stack (verified from bundles + fiber)

| Concern | Library | Evidence |
|---|---|---|
| Framework | Next.js (Turbopack build) | `_next/static/chunks/`, chunk filename `turbopack-06237-s6b4.it.js` |
| Renderer | React 19 | fiber keys `__reactFiber$…` / `__reactProps$…` |
| 3D | three.js + react-three-fiber | 69 `THREE.*` matches, `WebGLRenderer`, `react-three/fiber` (1 hit, tree-shaken) |
| Smooth scroll | **Lenis** | `class="lenis"` on wrapper; instantiation found below |
| Animation | **framer-motion** (NOT GSAP) | `useMotionValueEvent` in fiber; `class a {version, canTrackVelocity, updateAndNotify, …}` = MotionValue. **No `gsap` / `ScrollTrigger` strings** anywhere |
| State | **Zustand** | `usePagesStore`, `useScrollStore` selector calls in fiber source |
| 3D models | glTF, GLTFLoader (no Draco, no KTX2) | 7 `.glb` requests, 0 draco/ktx2 refs |
| Project video | **Mux HLS** | 26 mux requests (`stream.mux.com`, `chunk-*.fastly.mux.com`), `mux_playback_id` per project |
| CMS | **Prismic** | OG image at `images.prismic.io/shader/…`, project schema fields (`uid`, `mux_playback_id`) match Prismic+Mux pattern |
| Analytics | **Umami** (self-hosted) | `analytics.shader.build/script.js`, `window.umami.track(…)` calls in source |
| Fonts (HTML) | STIX Two Text variable (woff2, weight 400-700) | 7 `@font-face` rules across STIX Two Text + STIX Two Text Fallback |
| CSS | Tailwind (v3 preflight markers) | `--tw-border-spacing-x` reset, default breakpoints 640/768/1024/1280/1536 |
| Custom GLSL | **None** — stock THREE.js shaders only | 28 shader strings extracted = PMREM env-map blur etc.; page-chunk shaders are 92-char/61-char default RawShaderMaterial reds |

## Lenis configuration (extracted from `ek` component source)

```js
new Lenis({
  autoRaf: false,           // RAF driven externally (likely R3F useFrame)
  orientation: e,           // variable, default vertical
  wrapper: document.getElementById('scroll-container'),
  syncTouch: true,
  syncTouchLerp: 0.05,
  touchMultiplier: 1
})
```
Stored in Zustand: `useScrollStore.setState({ lenis: r })`. Started/stopped on route change (only `start()` while page type = `main` or initial transition is done).

## Scroll choreography (URL hash transitions, measured at 1% granularity)

| Section | Hash | Range (% of total scroll) | Range (px) | Approx viewports |
|---|---|---|---|---|
| Hero | (none) | 0 – 4 % | 0 – 763 | ~1.0 |
| Selected Work | `#selected-work` | 4 – 8 % | 763 – 1526 | ~1.0 |
| About Us | `#about-us` | 8 – 44 % | 1526 – 8393 | ~9.2 |
| Contact | `#contact` | 44 – 100 % | 8393 – 19076 | ~14.3 |

Total page scroll: **19,076 px on 1424×749 viewport** (≈ 25.47 svh). Boundaries are URL-hash-driven, so they reflect IntersectionObserver / MotionValue thresholds the site actually exposes; the long Contact range likely contains the contact reveal sequence + footer + accessibility statement scrub.

## Per-route Zustand state slices (read from fiber selectors)

`useScrollStore` exposes for each of `mainPage / notFoundPage / projectPage / accessibilityStatementPage / fwaPage`:

```ts
scrollProgress: MotionValue<number>  // 0..1, set as scroll/innerHeight
scrollVelocity: MotionValue<number>  // velocity/innerHeight (vh/sec)
isLocked: boolean
```

Plus `pagesStore.{ pages, subPage, initialPage, initialTransitionDone }` and `scrollStore.lenis` (the live Lenis instance).

## Real content (from `#a11y-overlay`)

| Section | H1/H2 | Content length |
|---|---|---|
| Nav | — | "Home / Selected Work / About Us / Contact / Book a call" → cal.com/simon-hedlund-kglzne |
| Hero | h1: "A Creative Development Studio, Plugged into the Future" | "Scroll to Inspect Our Closed Deals" |
| Selected Work | h2: "Selected Work" | Carousel control text + per-slide "View project: …" alt |
| About Us | h2: "Making Digital Storytelling More Playful, Powerful, and Alive" | 2,778 char corporate-satire copy |
| Contact | h2: "Contact" | hello@shader.se / Laxholmstorget 3, 602 21 Norrköping / LinkedIn, Instagram, X / ceo@shader.se |

Footer link: Accessibility Statement (separate route).

## Project carousel (11 entries, schema from React props)

```ts
type Project = {
  uid: string                 // e.g. "ehealth-arena"
  url: string                 // "/work/<uid>"
  title: string               // "eHealth Arena"
  subtitle: string            // "3D Showroom"
  site_link: { … }            // Prismic Link object
  collaborator: string        // "Markus Reklambyrå"
  mux_playback_id: string     // ← per-project MUX HLS stream
  project_media: any[]        // 3 entries (poster + supporting media)
  description: string
}
```

Title list (matches `public/images/projects/`):
1. eHealth Arena · 2. Select Concept · 3. Gamily · 4. Alamance Foods · 5. Norrköpings Symfoniorkester · 6. Glasbolaget · 7. SPP Dream Generator · 8. ICA-nissen · 9. Norrköpings Hamn · 10. HEIP · 11. Design is Funny

Build implication: Mux IDs are not reproducible. For the clone, treat the supplied `.webp` as the visible carousel and either (a) drop video entirely or (b) loop `public/videos/showreel.mp4` for all slides.

## Design tokens (live computed)

| Token | Value | Source |
|---|---|---|
| Body bg | `rgb(0,0,0)` | `bg-black` utility on `<body>` |
| Foreground | `rgb(252,249,243)` = `#FCF9F3` | `--foreground`, used by all sr-only text |
| `--background` | `#fff` | shadcn-style default (unused on this dark theme) |
| `--vh` | `1svh` resolved to `7.49px` (live) | scaled to small viewport |
| `--vw` | `1svw` | small viewport width |
| `--page-height` | `25.468665…` | dynamic, route-controlled |
| Font | `"STIX Two Text", "STIX Two Text Fallback"` | next/font/google |
| Theme color (meta) | `#000000` | `<meta name="theme-color">` |
| Breakpoints | 640 / 768 / 1024 / 1280 / 1536 | Tailwind defaults |

Visible-text styling cannot be measured because text is rendered to canvas. Use AGENTS.md's two-layer strategy (HTML for nav/footer in STIX Two Text; troika MSDF atlases inside R3F) — it remains the right call.

## Custom cursor

The `pointing_hand_light.svg` is loaded as a texture but **no DOM element renders it**. The custom cursor is drawn inside the canvas (likely a billboarded sprite or screen-space quad whose position is updated from window/document `pointermove`). For our build: an HTML element with `pointer-events:none; position:fixed` updated from `requestAnimationFrame` is simpler and visually equivalent.

## Boot screen

`boot_screen.png` and `boot_screen_mobile.png` are loaded but no DOM element shows them. They render inside the canvas during the preload phase, then fade out. By the time we inspected, the boot was already gone (no fixed overlay other than the canvas).

## Hosts contacted

`www.shader.se`, `analytics.shader.build` (Umami), `stream.mux.com` + `manifest-oci-us-ashburn-1-vop1.fastly.mux.com` + `chunk-oci-us-ashburn-1-vop1.fastly.mux.com` (Mux HLS), `www.gstatic.com` (font fallback / consent script), `images.prismic.io` (OG only).

## Web Audio API (incidental finding)

Bundle contains `e.positionX.linearRampToValueAtTime(…), e.positionY.…, e.positionZ.…, e.orientationX.…` — a **PannerNode + AudioListener spatial audio rig**. The site uses 3D positional audio. Not in our manifest; flag as a possible future enhancement, not a blocker.

## What we still cannot extract from the live site

- Exact framer-motion easing curves used per scroll section (would need to inspect each `useTransform` / spring config in scene components)
- Exact 3D scene composition per scroll % (which prop appears at which `scrollProgress`) — needs scene inspection while scrolling and reading R3F state
- Boot screen exit easing/duration (already finished by the time we inspected)
- Audio source URLs (no audio resource in network log this session)

These can be filled in during build-and-compare iteration.
