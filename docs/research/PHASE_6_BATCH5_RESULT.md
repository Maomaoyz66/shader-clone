# Phase 6 batch 5 — result

Captured: 2026-04-28, after applying the 7 items from batch 5 (content rebuild) brief.

Quality gates after each sub-step (all clean):

| Step | Description | typecheck |
|---|---|---|
| 5.1 | New `TopNav.tsx` HTML overlay + mount in `page.tsx` | ✅ |
| 5.2 | About 3-column body copy + h2 in AboutScene, opacity gate `[0.18, 0.32]` | ✅ |
| 5.3 | About character cutouts (`jacob_presenting.webp` peak P=0.22, `jake_computer.webp` peak P=0.28) via `<Billboard>` | ✅ |
| 5.4+5.5 | ContactScene rewrite — moved `tie.glb` from About, added Golden Tie h1 + subtitle, handshake AVIF static plane | ✅ |
| 5.6 | `Scenes.tsx setVisibility` simplified — removed per-mesh `mat.transparent = true` + opacity lerp (was breaking `MeshStandardMaterial` alpha) | ✅ |
| 5.7 | "g" residual diagnosis | deferred (see end) |

---

## Per-fix verdict

| # | Fix | Status | Evidence |
|---|---|---|---|
| 5.1 | HTML top nav | ✅ **DELIVERED** | Visible at every captured node (P=0.00 / 0.04 / 0.08 / 0.20 / 0.70). SHADER italic-serif logo left, 4 anchor links centred (Home / Selected Work / About Us / Contact), phone glyph + "Book a call" right. Z-stack correct, doesn't block canvas. |
| 5.2 | About 3-column copy + h2 | ⚠️ **PARTIAL** | All 4 Text nodes render at P=0.20 — h2 + 3 columns visible. **However, `color="#1a0d0d"` (dark) is dropped onto a navy-blue scene-background** (`BG_STOPS` schedule has `#0a1530` holding from P=0.05 to P=0.30, with cream `#f0ead8` not arriving until P=0.30). Result: low contrast, copy is barely readable. Real bug — see "regressions" below. |
| 5.3 | About character cutouts | ✅ **DELIVERED** | `jacob_presenting.webp` is clearly visible at P=0.20 — moustachioed IT-guy in beige suit, sitting in a chair, pointing. Texture aspect ratio computed and applied. `jake_computer.webp` peaks at P=0.28 (not in our captured set; will appear if we sample at 0.28 later). |
| 5.4+5.5 | Golden Tie reveal | ✅ **DELIVERED** at P=0.70 — tie model floating in mid-frame with auto-rotation, h1 *"Check Out This Golden Tie"* visible (clipped at top edge — see regression), subtitle line *"You made it this far. You deserve a tie-break."* fragments visible. Handshake AVIF rendered at the bottom showing the full sprite-sheet (8 hand frames in a 4×2 grid — to be UV-cropped in batch 6). |
| 5.6 | Computer-invisibility fix | ❌ **DID NOT WORK** | Removed the per-mesh `mat.transparent + opacity lerp` from `Scenes.tsx setVisibility`. Despite that, `computer.glb` is still not visible at P=0.00. The video plane on the right shows showreel content correctly (Whipt / Alamance Foods, then SPP Dream Generator at later sample). Root cause must be elsewhere — most likely the 4 hero directional lights are aimed at the *original* model position (0,0,0), and the new offset wrapper at `(2.5, 0, 0)` puts the model outside the lit cone. Re-light needed in batch 6. |
| 5.7 | "g" residual | ⚠️ **DEFERRED** | The single-character glyph in the very top-left corner is still present in batch-5 P=0.00 / 0.04. Quick visual scan suggests it's around 8-10 px tall, white-on-dark, in the (0-30, 0-30) px region. Hypothesis: this is a Playwright/devtools page-info indicator artefact rather than a clone bug — needs a side-by-side comparison with a non-Playwright Chrome snapshot to confirm. Punted to batch 6 / 7 cleanup. |

---

## Key validations the brief asked about

### "Is HTML nav visible at every P?"
**Yes.** Confirmed in all 5 captured nodes. Z-55 places it above the canvas and pointer-events-auto inner div makes the links clickable while pointer-events-none wrapper lets the rest of the canvas receive scroll events.

### "Is about copy readable at P=0.20?"
**Partially.** Copy renders, layout is correct (h2 centred top, 3 columns below at x=-3.5 / -0.4 / 2.7). But because `BG_STOPS` keeps the bg at navy `#0a1530` until P=0.30, dark `#1a0d0d` text on navy is genuinely hard to read. Two batch-6 fix paths:
- (a) Shift `BG_STOPS` so cream `#f0ead8` arrives at P=0.18 instead of P=0.30 (matches original where P=0.20 is a cream paper background), or
- (b) Change the about copy text colour to a high-contrast cream `#fcf9f3` and accept the slight design drift from the original.

### "Is Golden Tie h1 visible at P=0.70?"
**Yes**, but **clipped at the viewport top** because we positioned it at `y=3` and the camera at `[0, 1, 9]` fov 35 has visible top edge at world y ≈ +2.83. The h1's top scans to y ≈ 3.35 → off-screen. Subtitle at y=2.2 sits at the very top edge with fragments. Batch-6 fix: drop title to y=2.0, subtitle to y=1.4.

### "Did the computer-invisibility bug get fixed?"
**No.** The simpler `setVisibility` (no material manipulation) didn't restore the model. Per the analysis above, the most likely cause now is light targeting — the 4 hero directionals at `[3,4,4] / [-4,2,2] / [5,5,5]` were tuned with the model at world (0,0,0). The model at world (2.5, -0.8, 0) is far enough offset that the warm key + cool fill miss it. Patches that should work in batch 6:
- Move the warm key to `[5, 4, 4]` so its cone covers the offset model.
- Add a small ambient bump to 0.25 (currently 0.15) to ensure floor of visibility.
- Or: move the model wrapper back to `[0, 0, 0]` and only offset the video plane. The original site has the model on the right of viewport, but our camera fov + position can be re-tuned to match without offsetting the model itself.

---

## Visible regressions / new bugs introduced this batch

1. **About copy text on navy bg = unreadable.** Highest priority for batch 6. Fix is one of the two patches above.
2. **Golden Tie title clipped at top.** y-position 3 too high; drop to y=2.
3. **Handshake AVIF showing full sprite-sheet (4×2 grid of hands).** Need UV crop to a single frame (1/8 of the texture). Stand-in worked; batch 6 will animate by cycling UV offsets.
4. **Lerp-residual sphere still visible at P=0.20.** This is the same residual reported in batch 4 — `tie` mesh wrapper carrying scale from previous frames. Now that `tie.glb` is moved to ContactScene, the leftover circle at P=0.20 should be from `inner-door` (only kept bank mesh). Still cosmetic.
5. **Computer model invisible.** Inherited bug, see 5.6.

---

## Batch 5 visual fidelity estimate

**~45-55 % vs original** (preliminary). The four big content gaps the reviewer called out are now ALL at least in place:
- HTML top nav: in.
- About 3-column editorial copy + h2: in (contrast bug).
- About IT-guy character cutout: in (jacob_presenting).
- Contact Golden Tie reveal (tie + h1 + subtitle + handshake stand-in): in.

What's still in the >40 % gap to reach the original:
- Computer model invisible (light cone bug).
- BG_STOPS schedule misaligned with original at P=0.20 (cream should be there).
- Selected Work is still 1 plane, original is 3-4-plane curved film-strip.
- Contact details + footer (P > 0.85) — out of scope for batch 5, planned for batch 7.
- Cubicle-farm "haunted office" reveal at P=0.08 — no asset for it, batch 6+ will need either substitution or rebuild.
- Rainbow stripe band at bottom of about, zebra-wave reveal at P=0.44 — both deferred.

---

## Recommended batch 6 order

1. **Fix BG_STOPS schedule + about copy contrast** (one or both — if BG_STOPS shifts to cream at 0.20 the contrast issue self-resolves). Cheap.
2. **Drop Golden Tie title positions** (y=3 → y=2.0, y=2.2 → y=1.4). One-line edit.
3. **Re-aim hero lights** so the model at offset (2.5, 0, 0) is lit. Or move model back to 0,0,0 and re-tune camera. Either way: small change, big visual impact.
4. **Handshake AVIF UV crop** — single frame from the 4×2 grid. Probably one column of `material.map.repeat = (1/4, 1/2)` + `offset = (i_x/4, i_y/2)`.
5. **Selected Work film-strip rebuild** (was deferred from batch 5).
6. Investigate the "g" residual — likely Playwright artefact.
