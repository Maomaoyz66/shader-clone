# Phase 6 — Visual diagnosis (code-only mode)

Author: Phase 6.2 diagnostic pass, 2026-04-28.

Mode: **code-only** — Chrome MCP extension was disconnected during this pass, so live per-milestone snapshots and the live computer.glb mesh inventory could not be captured. Findings derive from reading the source tree plus the verified `docs/research/RECONNAISSANCE.md`. Every claim is tagged:

- **HIGH** — code-evident (visible in the repo without running anything)
- **MEDIUM** — inferred from recon doc + code (consistent but not directly observed)
- **LOW** — requires a real browser to confirm

A self-contained DevTools snippet for filling the gaps is in section 2 (and at the bottom of this file).

---

## 1. CustomCursor fix verification

**Status: HIGH — fix applied, typecheck + lint clean.**

Original bug (from `SESSION_STATE.md` and the previous version of `CustomCursor.tsx`):

```tsx
// BEFORE — hydration mismatch
const [enabled] = useState<boolean>(() => {
  if (typeof window === "undefined") return false;
  return !window.matchMedia("(hover: none)").matches;
});
```

`window.matchMedia` is unreachable on the server, so SSR rendered `false` while the first client render returned `true` on hover-capable devices — React's hydration check screamed.

**Fix applied (Path B, no component change):** `CustomCursor` is now loaded via `next/dynamic` with `ssr: false` from `src/app/page.tsx:12-14`:

```tsx
const CustomCursor = dynamic(() => import("@/components/CustomCursor"), {
  ssr: false,
});
```

Effect: SSR HTML never includes the cursor markup, so there is nothing to mismatch on. The component itself (`src/components/CustomCursor.tsx`) is untouched and keeps its lazy `useState` initializer — that initializer now only ever runs on the client because the whole module is client-only.

Quality gates after the fix:

| Gate | Result |
|---|---|
| `npm run typecheck` | ✅ clean |
| `npm run lint` | ✅ clean |
| `curl :3000` | ✅ HTTP 200 |
| Live browser hydration check | ⏳ pending Chrome MCP |

---

## 2. computer.glb mesh inventory — PLACEHOLDER

**Status: BLOCKED on live capture.**

The source of the highest-confidence visual bug (HeroScene's video-texture mapping) is the mesh-name heuristic in `src/components/three/scenes/HeroScene.tsx:50-69`:

```tsx
scene.traverse((child) => {
  if (!(child instanceof THREE.Mesh)) return;
  if (applied) return;
  const named = child.name && /screen/i.test(child.name);
  if (named) {
    applied = true;
    const mat = new THREE.MeshBasicMaterial({ map: texture });
    child.material = mat;
  }
});
if (!applied) {
  // fallback: apply to the first mesh we find
  scene.traverse((child) => {
    if (!applied && child instanceof THREE.Mesh) {
      applied = true;
      …
    }
  });
}
```

If `computer.glb` has no mesh whose `name` matches `/screen/i`, the video falls back to *the first mesh in traversal order* — almost certainly not the screen. The fix requires knowing the actual mesh names.

To unblock: paste the diagnostic script (section 6) into DevTools at `http://localhost:3000` after the boot screen fades. It dumps the full traversal of `window.__debug.computerRef`. Fill in the table below from that output:

| Mesh name | Type | World position | Geometry | Vertex count | Notes |
|---|---|---|---|---|---|
| _(to fill)_ | _(to fill)_ | _(to fill)_ | _(to fill)_ | _(to fill)_ | _(to fill)_ |

After filling, the screen-mesh fix is a 1-line edit (replace the regex with the exact name).

---

## 3. Per-milestone visual gap analysis

Each milestone notes (a) what the **clone** does at that scroll progress (HIGH = code-evident), and (b) what the **original** does (MEDIUM if from RECONNAISSANCE.md, LOW if not directly extracted). Gaps are rated by the lower of the two confidences.

### 0 % — Hero
- **Clone (HIGH):** `heroGroup` opacity 1.0; `computer.glb` at `[0, -0.8, 0]` scale 1.2; drei `<Text>` h1 at y=1.4 reading *"A Creative Development Studio, Plugged into the Future"*; subhead at y=-1.6 reading *"Scroll to Inspect"*. Camera at `[0, 0, 5]` fov 35.
- **Original (MEDIUM):** h1 (a11y mirror) reads *"A Creative Development Studio, Plugged into the Future"*; subhead reads *"Scroll to Inspect Our Closed Deals"*. Recon confirms a single canvas at z-40 1424×749 hosts the visuals.
- **Gap (HIGH):** subhead text is wrong in clone. The original phrase is *"Scroll to Inspect Our Closed Deals"* (RECONNAISSANCE.md line 79). Clone truncates to *"Scroll to Inspect"*.
- **Gap (HIGH):** video texture on computer.glb may be on the wrong mesh (see section 2).
- **Gap (MEDIUM):** hero text uses drei `<Text>` with the system STIX_Two_Text variable; AGENTS.md spec calls for troika-three-text + MSDF atlases for full fidelity. Visual diff likely visible in baseline thickness, kerning, antialiasing.
- **Gap (LOW):** camera FOV / position not measured against original — defaults are best-effort.

### 5 % — Selected Work (active slide)
- **Clone (HIGH):** `workGroup` opacity 1.0 in zone 0.04–0.08; `SelectedWorkScene` renders 11 `planeGeometry`s, all but `i === index` set to `position.z = -2` and `visible = false`. Plane is `3.2 × 1.8` at z=0.
- **Original (LOW):** unknown carousel transition. Recon captured the carousel control text + *"View project: …"* alts but did not extract the visual transition between slides.
- **Gap (LOW):** `SelectedWorkScene.tsx:28` uses `i === index ? 0 : -2` — instant z-swap with `visible={i === index}`. The original presumably has a smoother handoff (slide / fade / depth peek of next slide). Confidence is LOW because we have no original-side evidence.
- **Gap (MEDIUM):** carousel HTML overlay (`CarouselControls.tsx`) is opacity-gated to the same zone but contains only prev/next buttons — no project subtitle, collaborator, or progress dots that the original a11y mirror suggests exist.

### 15 % — About (early, "bank")
- **Clone (HIGH):** about zone is 0.08–0.44; bank milestone is **0.12**. At p=0.15, bank's local progress = `1 − |0.15−0.12|/0.06 = 0.5`, i.e. half-grown. Bank ref is at `[-1.2, 0, 0]` scaling toward `t × 1.4 = 0.7`. All other about props at scale 0.
- **Original (LOW):** about copy is 2,778 characters of corporate-satire text. Recon did not extract which prop appears at which scroll percentage.
- **Gap (MEDIUM):** the four milestone values `bank: 0.12 / shredder: 0.22 / trophy: 0.32 / tie: 0.40` are flagged as **guesses** in `SESSION_STATE.md` line 41. They were chosen so the props peak at evenly-spaced points across the about range (0.08–0.44) but were never aligned to original behavior. This is the single most likely source of "the about section feels off" once viewed.
- **Gap (HIGH):** `public/models/deskbox.glb` exists in the repo but is **not imported anywhere** in the scene code (verified by Glob). Either it is part of an unrendered prop (likely AboutScene addition) or it belongs in HeroScene as the desk surface for the computer. Either way, it represents an asset shipped but not displayed.

### 25 % — About (middle, "shredder")
- **Clone (HIGH):** at p=0.25, shredder is past peak (milestone 0.22) at local progress `1 − |0.25−0.22|/0.06 ≈ 0.5`. Trophy is starting at local progress `1 − |0.25−0.32|/0.06 ≈ 0` (still off).
- **Original (LOW):** unknown — same data gap as 15%.
- **Gap (MEDIUM):** props lerp via `g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, t * 1.4, 0.1))` (AboutScene.tsx:55). The lerp factor 0.1 means the scale chases the target slowly — visible as a soft, lazy emergence. Original behavior unknown but likely tighter (springs / staggered snap-in).
- **Gap (LOW):** props rotate at `0.005 rad/frame` constant — frame-rate-coupled, not delta-aware, and unconditional even when scaled to zero (wasted work). Original rotation cadence unknown.

### 35 % — About (late, "trophy + tie")
- **Clone (HIGH):** trophy at peak (milestone 0.32), tie ramping (milestone 0.40, local progress `1 − |0.35−0.40|/0.06 ≈ 0.17`).
- **Original (LOW):** unknown.
- **Gap (MEDIUM):** the recon note that the about range covers ~9.2 viewports (RECONNAISSANCE.md line 57) but our scene only has 4 props strongly suggests the original has a denser parade of objects, and/or longer scroll-to-prop ratios with hold periods. With only 4 milestones at 6%-wide bands, large stretches of the about scroll have *nothing* growing or shrinking in the clone.

### 50 % — Contact (early)
- **Clone (HIGH):** contact zone is 0.44–1.0 (huge, 56% of total scroll). At p=0.50, local = `(0.50−0.44)/0.56 ≈ 0.107`. `phones.glb` is at base position `[-0.8, -0.2, 0]` scale 1.2, autospinning, Y-lerp from -0.2 to 0.2 ⇒ y ≈ -0.157.
- **Original (MEDIUM):** the long contact range "likely contains the contact reveal sequence + footer + accessibility statement scrub" (RECONNAISSANCE.md line 60). Recon captured only the a11y text: hello@shader.se, Laxholmstorget 3, social links, ceo@shader.se.
- **Gap (HIGH):** the contact range is the longest in the entire site (≈14.3 viewports per recon) but the clone only renders one prop (phones.glb) with a constant rotation and tiny Y motion. The recon strongly implies a multi-stage reveal (form? animated text? footer scrub?) that does not exist in the clone.
- **Gap (MEDIUM):** phones.glb is offset to `x=-0.8` — visually skewed left of center for a 1424-wide canvas with no balancing element on the right. Likely an unintended byproduct of best-effort placement.

### 75 % — Contact (deep)
- **Clone (HIGH):** at p=0.75, local = `(0.75−0.44)/0.56 ≈ 0.554`. phones at y ≈ 0.022, still spinning. Nothing else changes.
- **Original (LOW):** unknown — recon didn't scroll into deep contact.
- **Gap (HIGH):** entire deep-contact half of the page (75–100%, ≈4.8 viewports) is visually static in the clone aside from phones rotation. Whatever footer / a11y / contact form appears in the original is fully absent.

---

## 4. Top 5 highest-impact visual fixes

Ordered by impact × confidence. **HIGH** = repo-evident, **MEDIUM** = inferred, **LOW** = needs visual verification.

| # | Fix | Confidence | Why it matters |
|---|---|---|---|
| 1 | Pin computer.glb screen mesh by exact name | **HIGH** | Hero is the first thing seen. If the heuristic regex misses, the showreel video paints the wrong mesh — visible immediately on load. |
| 2 | Correct the hero subhead text | **HIGH** | Trivial 1-line fix; user-visible content drift on the first frame. Original: *"Scroll to Inspect Our Closed Deals"* (RECONNAISSANCE.md:79). Clone: *"Scroll to Inspect"*. |
| 3 | Either render or remove `public/models/deskbox.glb` | **HIGH** | Shipped asset is currently dead code. It was downloaded for a reason — most likely the desk surface in the hero or an additional about-section prop. |
| 4 | Re-derive AboutScene milestone progresses from real scrolling | **MEDIUM** | The four guessed milestones (`12/22/32/40 %` within about range) are explicitly flagged in SESSION_STATE.md. About is 9.2 viewports of the page — the longest section after contact — and currently has only 4 props at narrow 6% bands, leaving large dead zones. |
| 5 | Replace drei `<Text>` with troika-three-text + STIX MSDF | **MEDIUM** | AGENTS.md locked-stack calls for troika; current drei `<Text>` ships a default font and yields different baseline / kerning / weight than the system woff2. Most visible on the hero h1. |

Honourable mentions (not in the top 5 but should be tracked):

- **LOW:** SelectedWorkScene transitions are instant (z-swap). Smooth handoff likely needed.
- **LOW:** Contact section beyond ~50% has no animated content. Recon implies multi-stage reveal exists in the original but did not extract specifics.
- **LOW:** Phones offset to `x = -0.8` is visually off-center.
- **LOW:** Scroll progress does not drive URL hash updates (`#hero / #selected-work / #about-us / #contact`) as the original does.

---

## 5. Specific code-change proposals for the top 5

### Fix 1 — Pin computer.glb screen mesh by name

**File:** `src/components/three/scenes/HeroScene.tsx:47-69`

After running the diagnostic script and obtaining the actual screen mesh name (call it e.g. `"Screen_Mesh_001"`), replace the heuristic block with a direct lookup:

```tsx
// BEFORE (lines 47-69)
useEffect(() => {
  if (!texture) return;
  let applied = false;
  scene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (applied) return;
    const named = child.name && /screen/i.test(child.name);
    if (named) { applied = true; … }
  });
  if (!applied) {
    scene.traverse((child) => {
      if (!applied && child instanceof THREE.Mesh) { applied = true; … }
    });
  }
}, [scene, texture]);

// AFTER
const SCREEN_MESH_NAME = "<filled in from diagnostic dump>";
useEffect(() => {
  if (!texture) return;
  const target = scene.getObjectByName(SCREEN_MESH_NAME);
  if (target instanceof THREE.Mesh) {
    target.material = new THREE.MeshBasicMaterial({ map: texture });
  } else {
    console.warn(`HeroScene: mesh "${SCREEN_MESH_NAME}" not found in computer.glb`);
  }
}, [scene, texture]);
```

If the inventory shows multiple candidate meshes (e.g. screen frame vs. screen surface), pick the one with a planar geometry and the largest +Z normal.

### Fix 2 — Correct the hero subhead text

**File:** `src/components/three/scenes/HeroScene.tsx:94`

```tsx
// BEFORE
<Text … >
  Scroll to Inspect
</Text>

// AFTER
<Text … >
  Scroll to Inspect Our Closed Deals
</Text>
```

Source: `docs/research/RECONNAISSANCE.md` line 79 (verbatim from `#a11y-overlay`).

### Fix 3 — Resolve `public/models/deskbox.glb`

**Two options. Pick after viewing the asset.**

Option A — render in HeroScene (most likely, given filename):

```tsx
// HeroScene.tsx — additions
useGLTF.preload("/models/deskbox.glb");
const { scene: deskScene } = useGLTF("/models/deskbox.glb") as unknown as {
  scene: THREE.Group;
};
// inside return, before the computer primitive:
<primitive object={deskScene} position={[0, -1.4, 0]} scale={1.2} />
```

Option B — render in AboutScene as a 5th prop:

```tsx
// AboutScene.tsx — add a milestone, e.g. 0.16 between bank (0.12) and shredder (0.22)
useGLTF.preload("/models/deskbox.glb");
…  // mirror the bank/shredder/trophy/tie ref + apply pattern
```

Option C — delete the asset. If a future visual diff confirms the deskbox does not appear in the original at all, delete `public/models/deskbox.glb` to keep the asset manifest clean.

The diagnostic script's milestone capture will reveal which option is correct: if the original hero shows a desk surface beneath the computer, Option A; if a corporate-satire prop similar to bank/shredder/trophy/tie, Option B; otherwise C.

### Fix 4 — Re-derive AboutScene milestones

**File:** `src/components/three/scenes/AboutScene.tsx:14-19`

This requires either Chrome MCP scrolling on the original or manual stepping. Procedure:

1. Open `https://www.shader.se/` in Chrome.
2. Find each prop's appearance scroll percentage by stepping at 1% granularity:
   - `for (let i = 0; i <= 100; i++) { window.scrollTo(0, (i/100) * (document.documentElement.scrollHeight - innerHeight)); await new Promise(r => setTimeout(r, 100)); /* read R3F state from window.lenis or fiber */ }`.
3. Note the scrollProgress at which each named prop becomes visible — bank, shredder, trophy, tie (per RECONNAISSANCE.md naming).
4. Replace the guessed values:

```tsx
// BEFORE (guessed)
const MILESTONES = {
  bank: 0.12,
  shredder: 0.22,
  trophy: 0.32,
  tie: 0.4,
};

// AFTER (measured — fill in real values)
const MILESTONES = {
  bank: <measured>,
  shredder: <measured>,
  trophy: <measured>,
  tie: <measured>,
};
```

Also reconsider the `span = 0.06` in `localProgress` — if the original holds each prop steady for longer than ±6% scroll, widen to e.g. `0.10`.

### Fix 5 — Replace drei `<Text>` with troika-three-text

**File:** `src/components/three/scenes/HeroScene.tsx`

Steps:

```bash
npm install troika-three-text
# (peer-installed by drei already; explicit add ensures version)
```

Place the STIX Two Text TTF (or generated MSDF JSON+PNG) under `public/fonts/`. Then:

```tsx
// BEFORE
import { useGLTF, Text } from "@react-three/drei";
…
<Text position={[0, 1.4, 0]} fontSize={0.32} color="#fcf9f3" anchorX="center" anchorY="middle" maxWidth={4.5} textAlign="center" lineHeight={1.05}>
  A Creative Development Studio, Plugged into the Future
</Text>

// AFTER
import { useGLTF } from "@react-three/drei";
import { Text } from "troika-three-text";  // OR drei's Text but with `font` prop pointing to the TTF
…
// Using drei's Text — it wraps troika under the hood when given font:
<Text
  font="/fonts/STIX2Text-Regular.ttf"
  position={[0, 1.4, 0]}
  fontSize={0.32}
  color="#fcf9f3"
  anchorX="center"
  anchorY="middle"
  maxWidth={4.5}
  textAlign="center"
  lineHeight={1.05}
>
  A Creative Development Studio, Plugged into the Future
</Text>
```

drei's `<Text>` already delegates to troika-three-text — the missing piece is the `font` prop. No new component required; just add the TTF asset and the prop.

---

## 6. Diagnostic snippet (paste into Chrome DevTools)

Paste this into the console at `http://localhost:3000` (after the boot screen fades) and at `https://www.shader.se/` (just gives canvas + fiber detection). It dumps a JSON blob to console with all the data needed to fill section 2 and to confirm/refute the inferred findings in section 3.

```js
(async () => {
  const isClone = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const out = { url: location.href, isClone, ts: new Date().toISOString() };

  // --- Canvas info (both sites) ---
  const canvas = document.querySelector("canvas");
  if (canvas) {
    const host = canvas.parentElement || canvas;
    const cs = getComputedStyle(host);
    out.canvas = {
      width: canvas.width,
      height: canvas.height,
      clientWidth: canvas.clientWidth,
      clientHeight: canvas.clientHeight,
      hostZIndex: cs.zIndex,
      hostPosition: cs.position,
      hostPointerEvents: cs.pointerEvents,
    };
  }

  if (!isClone) {
    const root = document.getElementById("__next") || document.body.firstElementChild;
    const fiberKey = root && Object.keys(root).find((k) => k.startsWith("__reactContainer") || k.startsWith("__reactFiber"));
    out.hasReactFiber = !!fiberKey;
    out.scrollHeight = document.documentElement.scrollHeight;
    out.innerHeight = innerHeight;
    console.log("[DIAGNOSIS]", JSON.stringify(out, null, 2));
    return out;
  }

  // --- Clone-only: read window.__debug ---
  const d = window.__debug;
  if (!d) {
    out.error = "window.__debug not present — Scenes.tsx may not have mounted, or boot screen still up. Wait a few seconds and re-run.";
    console.log("[DIAGNOSIS]", JSON.stringify(out, null, 2));
    return out;
  }

  // Camera
  const cam = d.cameraRef;
  if (cam) {
    out.camera = {
      type: cam.type,
      position: cam.position.toArray().map((n) => +n.toFixed(3)),
      rotation: [cam.rotation.x, cam.rotation.y, cam.rotation.z].map((n) => +n.toFixed(3)),
      fov: cam.fov,
      near: cam.near,
      far: cam.far,
      aspect: cam.aspect,
    };
  }

  // Lights (traverse scene root)
  const sceneRoot = d.sceneRef;
  if (sceneRoot) {
    const lights = [];
    sceneRoot.traverse((c) => {
      if (c.isLight) {
        lights.push({
          type: c.type,
          name: c.name || null,
          position: c.position.toArray().map((n) => +n.toFixed(3)),
          intensity: c.intensity,
          color: c.color && "#" + c.color.getHexString(),
        });
      }
    });
    out.lights = lights;
  }

  // computer.glb mesh inventory
  const computer = d.computerRef;
  if (computer) {
    const nodes = [];
    computer.traverse((c) => {
      const entry = {
        name: c.name || "(unnamed)",
        type: c.type,
        position: c.position.toArray().map((n) => +n.toFixed(3)),
        scale: c.scale.toArray().map((n) => +n.toFixed(3)),
      };
      if (c.isMesh) {
        entry.geometry = c.geometry?.type;
        entry.vertices = c.geometry?.attributes?.position?.count;
        entry.material = c.material?.type;
        entry.materialName = c.material?.name || null;
        const bb = new (window.__debug.THREE.Box3)().setFromObject(c);
        const size = bb.getSize(new window.__debug.THREE.Vector3());
        entry.bboxSize = [size.x, size.y, size.z].map((n) => +n.toFixed(3));
      }
      nodes.push(entry);
    });
    out.computerInventory = nodes;
  } else {
    out.computerInventory = "computerRef not registered yet — try again after Hero loads.";
  }

  // Per-milestone walk
  const milestones = [0, 0.05, 0.15, 0.25, 0.35, 0.5, 0.75];
  const scroller = document.getElementById("scroll-container");
  const lenis = d.stores?.scroll?.getState?.()?.lenis;
  out.milestones = [];

  for (const m of milestones) {
    const max = (scroller?.scrollHeight || 0) - (scroller?.clientHeight || 0);
    const targetY = Math.round(m * max);

    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(targetY, { immediate: true });
    } else if (scroller) {
      scroller.scrollTop = targetY;
    }

    // Wait two RAFs for useFrame to apply
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const progress = d.stores?.scroll?.getState?.()?.scrollProgress ?? 0;
    const visibility = {};
    for (const key of ["heroGroup", "workGroup", "aboutGroup", "contactGroup"]) {
      const ref = d[key];
      const g = ref && ref.current;
      if (!g) {
        visibility[key] = "no ref";
        continue;
      }
      const meshes = [];
      g.traverse((c) => {
        if (c.isMesh && c.visible) {
          const op = c.material?.opacity ?? 1;
          if (op > 0.05) {
            meshes.push({
              name: c.name || "(unnamed)",
              pos: c.position.toArray().map((n) => +n.toFixed(2)),
              scale: c.scale.toArray().map((n) => +n.toFixed(2)),
              opacity: +op.toFixed(2),
            });
          }
        }
      });
      visibility[key] = { groupVisible: g.visible, meshes };
    }

    out.milestones.push({
      target: m,
      actualProgress: +progress.toFixed(4),
      scrollY: scroller?.scrollTop,
      visibility,
    });
  }

  console.log("[DIAGNOSIS]", JSON.stringify(out, null, 2));
  return out;
})();
```

Run order:
1. Open `http://localhost:3000`, wait for the boot screen to fade, paste the script. Save the JSON blob to `docs/research/PHASE_6_CLONE_DUMP.json`.
2. Open `https://www.shader.se/`, paste the same script. Save to `docs/research/PHASE_6_ORIGINAL_DUMP.json`.
3. Diff `clone.computerInventory` against the empty placeholder in section 2 above and fill in.
4. Compare `clone.milestones[*].visibility` against the visual of the original at the same scroll percentage (eyeball, since the original has no `__debug`).

After both dumps land, the top 5 fixes can be re-ranked with HIGH confidence on items currently rated MEDIUM.
