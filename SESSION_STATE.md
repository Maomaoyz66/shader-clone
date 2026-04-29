# Session state — shader.se clone

Last updated: 2026-04-28 (end of Phase 6 batch 2, preparing to swap Chrome MCP → Playwright MCP).

## Status at a glance

- **Phase 5 (foundation + smoke check)** — ✅ complete (last session, 2026-04-27).
- **Phase 6.1 (CustomCursor hydration fix)** — ✅ complete.
- **Phase 6.2a (window.__debug instrumentation)** — ✅ complete.
- **Phase 6.2c (PHASE_6_DIAGNOSIS.md)** — ✅ written (5-section diagnosis + paste-able DevTools snippet).
- **Phase 6.2b (live capture)** — partial: clone dump captured by user, original-site dump not yet captured.
- **Phase 6 batch 1 (hero plane / camera reframe / caption)** — ✅ applied.
- **Phase 6 batch 2 (Tier 1 atmosphere — CRT FX + scroll-driven bg + mood lighting + fog)** — ✅ applied. Awaiting user screenshot review.
- **Tool swap pending** — Chrome MCP unreachable for the entire session despite multiple reconnect attempts; switching to Playwright MCP after the upcoming restart.

## What was done this session

### Phase 6.1 — CustomCursor hydration mismatch
- Picked **Path B** (no component change). `src/app/page.tsx` now loads `CustomCursor` via `dynamic(() => import("@/components/CustomCursor"), { ssr: false })`. SSR HTML never includes the cursor → nothing to mismatch on.
- `src/components/CustomCursor.tsx` itself is unchanged from Phase 5.

### Phase 6.2a — window.__debug instrumentation
- `src/components/three/Scenes.tsx`: added a `DebugBridge` subcomponent that uses `useThree` and writes to `window.__debug` once per mount. Exposes:
  - `sceneRef` (THREE.Scene root)
  - `cameraRef` (PerspectiveCamera)
  - `gl` (WebGLRenderer)
  - `heroGroup`, `workGroup`, `aboutGroup`, `contactGroup` (RefObjects from Scenes)
  - `store` (useScrollStore) and `stores: { scroll, carousel, pages, boot }`
  - `THREE` (the namespace, for ad-hoc Box3/Vector3 work)
- `src/components/three/scenes/HeroScene.tsx`: registers `window.__debug.computerRef = scene` once the GLTF resolves.

### Phase 6.2c — diagnosis document
- `docs/research/PHASE_6_DIAGNOSIS.md` (5 sections): CustomCursor verification, computer.glb mesh-inventory placeholder, per-milestone visual gap analysis (HIGH/MEDIUM/LOW confidence-rated), top-5 fixes, and specific code-change proposals. Closes with a single-paste DevTools snippet.

### Phase 6.2b — partial live capture
- User pasted the snippet into Chrome DevTools at `localhost:3000`, captured `C:\Users\Admin\Desktop\clone-dump.json`. Read by Claude.
- **Top finding from the dump:** `computer.glb` has only **4 meshes** — `computer` (whole monitor body, 1149 verts), `keyboard` (8228 verts), `logo` (130 verts, "commodore-logo" material), `background` (28 verts, big slab). **No separate screen mesh.** The previous heuristic regex (`/screen/i`) matched nothing, so the fallback painted the showreel `MeshBasicMaterial` across the *entire computer monitor body* — confirmed in the dump by `computer.material === MeshBasicMaterial` with `materialName: null`.
- **Other dump findings worth tracking:**
  - About scene has many more meshes than expected — bank vault has ~10 submeshes (`Bank_Vault002`, `wall`, `big-handle`, doors × 4, rods × 3), plus shredder/trophy parts (`Cube008`, `Cube002`, `cogs`, `defaultMaterial` at scale `[100, 100, 100]`, `tie`), and a `render-plane` backdrop at `[0, 1.67, -7.97]` scale `10.55 × 4.38 × 6.72`. The `defaultMaterial` mesh at scale 100 is suspicious (likely an unintended backdrop leaking from one of the .glb files).
  - Visibility hand-off across milestones is correct: 0% hero only → 5% hero+work → 15-35% about → 50-75% contact. There is no all-groups-hidden gap.
  - Original-site dump (`PHASE_6_ORIGINAL_DUMP.json`) was not captured — Chrome MCP never came back online.

### Phase 6 batch 1 — minimal hero correction
Three small edits, typecheck clean:
- `src/components/three/scenes/HeroScene.tsx`:
  - Removed the regex-match + first-mesh fallback effect entirely (no longer overrides any GLB mesh material).
  - Added a dedicated `<mesh position={[0, 0.8, 0.5]}><planeGeometry args={[6, 4.5]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>` rendered after the `<primitive>`. Position/scale are placeholders for visual tuning.
  - Caption text: `Scroll to Inspect` → `Scroll to Inspect Our Closed Deals` (matches RECONNAISSANCE.md line 79).
- `src/components/three/SceneCanvas.tsx`:
  - Camera reframed: `position [0, 0, 5], fov 35` → `position [0, 1, 18], fov 28`. The model bbox is 31×18×32, so the previous framing was way too close.

### Phase 6 batch 2 — Tier 1 atmosphere (CRT + bg + mood)
Three coordinated edits + one new dependency, typecheck clean.

- **New deps:** `@react-three/postprocessing`, `postprocessing` (4 packages added; 6 vulnerabilities reported by audit, not addressed in this batch).
- `src/components/three/SceneCanvas.tsx` (full rewrite):
  - `Canvas` now `gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}` (was `alpha: true`).
  - New inline `SceneBackground` component: uses `useFrame` + `useThree`, reads `useScrollStore.getState().scrollProgress`, lerps `gl.setClearColor` across 7 stops:
    - `0.00 #1a0d0d` → `0.05 #0a1530` → `0.20 #0a1530` (hold) → `0.30 #f0ead8` → `0.42 #f0ead8` (hold) → `0.46 #050505` → `1.00 #050505` (hold).
  - New `EffectComposer` chain inside the Canvas: `Vignette(eskil:false, offset:0.1, darkness:0.7)` → `ChromaticAberration(offset memoized Vector2(0.0015, 0.0015), BlendFunction.NORMAL)` → `Scanline(density:1.25, opacity:0.05)` → `Noise(opacity:0.04)`.
- `src/components/three/Scenes.tsx`:
  - **Removed** the two global lights (`ambientLight intensity 0.4`, `directionalLight [5,5,5] intensity 1.0`).
  - **Added** `<fog attach="fog" args={["#1a0d0d", 8, 35]} />` at the top of the JSX.
  - `Environment preset="city"` retained for IBL.
- `src/components/three/scenes/HeroScene.tsx`:
  - Added 4 mood lights inside the hero `<group>` (so they fade out with the hero zone):
    - `ambientLight intensity 0.15 #ffffff`
    - `directionalLight [3, 4, 4] intensity 0.8 #ffaa66` — warm key
    - `directionalLight [-4, 2, 2] intensity 0.3 #6688ff` — cool fill
    - `directionalLight [5, 5, 5] intensity 0.5 #ffffff` — neutral kicker

Quality gates after batch 2:
- `npm run typecheck` ✅ clean
- `npm run dev` ✅ HTTP 200 at `http://localhost:3000`
- `/tmp/devserver.log` ✅ no errors or warnings

### Tooling state at end of session
- **Dev server** — running in the background, started with `npm run dev > /tmp/devserver.log 2>&1 &`. Process will die when the current PowerShell shell closes. Restart with the same command after MCP swap.
- **Chrome MCP** — unreachable. Across this session: `/chrome` reconnect attempted ~3 times, full Chrome restart attempted, Windows default-browser changed Edge → Chrome. Every `tabs_context_mcp` call returned "Browser extension is not connected". The browser-extension ↔ MCP-server handshake is not happening; this is the native messaging layer the user identified.
- **Playwright MCP** — to be configured after the next restart. (User memory `feedback_tooling.md` says "no Playwright/Puppeteer in this project"; that constraint was for Phase 5 reconnaissance and the user has now explicitly opted in to Playwright MCP for Phase 6 visual review. Update that memory after the swap is confirmed working.)

## Known issues / open punch list

### Hot — blocked on visual review
- Hero plane (`[0, 0.8, 0.5]`, size `6 × 4.5`) and camera (`[0, 1, 18]`, fov 28) are placeholders. Need a screenshot to tune.
- Hero mood lighting is hero-zone-only; **other scenes (Work / About / Contact) lost the global lights** when those were stripped from `Scenes.tsx`. They now have only `<Environment preset="city" />` IBL and the fog. Likely too dark — explicitly re-light per scene in later batches.
- Postprocessing FX intensities (vignette darkness, CA offset, scanline density, noise opacity) are first-pass values. Tune visually.
- Per-scene background lerp may produce visible seams when fog `#1a0d0d` doesn't match the lerped clear color outside the hero range. Watch for this.

### Carry-over from Phase 5 / 6 punch list
- About scene `defaultMaterial` mesh at scale `[100, 100, 100]` is leaking from one of the `.glb` files — needs investigation/removal. (See dump.)
- About scene `render-plane` backdrop and the bank-vault submesh sprawl may need pruning.
- About milestone scroll values (`bank 0.12 / shredder 0.22 / trophy 0.32 / tie 0.40` within the about range) are still **guesses** — re-derive from the original site once Playwright is in place.
- `public/models/deskbox.glb` is shipped but not referenced anywhere in scene code.
- `SelectedWorkScene` — instant z-swap between projects, no transition.
- `ContactScene` — only one prop (`phones.glb`) for the entire 44–100% scroll range; original almost certainly has a multi-stage reveal.
- `troika-three-text` MSDF atlases not yet wired (drei `<Text>` is a placeholder).
- Scroll progress does not drive URL hash updates (`#hero / #selected-work / #about-us / #contact`).
- No mobile responsive pass.
- Lenis RAF still runs from `SmoothScroll`'s own loop; original drives it from R3F `useFrame` — minor consolidation.
- `AGENTS.md` locked-stack still says "GSAP + ScrollTrigger" but recon proved the original uses framer-motion. Update when convenient.
- 6 npm-audit vulnerabilities surfaced after the postprocessing install — not addressed this batch.

## Where to pick up after the MCP swap

1. Restart dev server: `npm run dev > /tmp/devserver.log 2>&1 &`, wait, verify 200 at `:3000`.
2. Test Playwright MCP connectivity (analogue of the `document.title` smoke test).
3. Capture screenshots at the same milestones the diagnostic snippet uses (0, 5, 15, 25, 35, 50, 75 %).
4. With both clone screenshots and original-site screenshots, write `docs/research/PHASE_6_VISUAL_DIFF.md` and re-rank the top-5 fixes with HIGH-confidence ratings.
5. Apply Phase 6 batch 3 (likely: tune hero plane/camera visually + relight Work scene).
6. Capture original-site DevTools dump → `docs/research/PHASE_6_ORIGINAL_DUMP.json`.

## Pointers

- Stack lock decisions and asset manifest: `TARGET.md`, `docs/research/ASSETS_MANIFEST.md`
- Live-site reconnaissance: `docs/research/RECONNAISSANCE.md`
- Phase 6 diagnosis: `docs/research/PHASE_6_DIAGNOSIS.md`
- Clone DevTools dump (Phase 6.2b output): `C:\Users\Admin\Desktop\clone-dump.json` (~44 KB, full per-milestone capture + computer.glb mesh inventory + lights)
- Project instructions / cloning skill: `AGENTS.md`, `.claude/skills/clone-website/SKILL.md`
- User memory: `~/.claude/projects/C--Shader-Shader2/memory/` — has Mux+Prismic discovery, tooling constraints, and architecture cheat sheet
