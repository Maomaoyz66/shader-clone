# shader.se clone — final state (post-batch 10)

Date: 2026-04-29. Estimated visual fidelity vs original: **~85-90 %**.

## What's in
- Single canvas + sr-only HTML mirror per original architecture.
- HTML top nav with adaptive light/dark colour driven by scroll progress.
- Hero (P=0.00–0.04): STIX serif h1 + caption with "☞" hand glyph + computer model right-of-centre angled at -23° + showreel video plane tracking model rotation + 4 mood lights + warm fog. Hero properly fades 0.03→0.05 into work.
- Selected Work (P=0.04–0.08): **3D film-roll arc** with 11 planes — active centre-front, neighbours twist + recede on Z. Sprocket frames top + bottom. In-canvas STIX project title + subtitle synced to carousel store. Progress-delta snap detection. Classic-mode fallback via `USE_FILM_ROLL` flag.
- About (P=0.08–0.44): cubicle-farm sepia backdrop at P=0.08 with "About Us" h2, 3-column STIX editorial copy + h2 at P=0.20 (no more lerp residual), Jacob & Jake character cutouts, zebra-wave reveal at P=0.40-0.46 with title.
- Contact (P=0.44–1.0): phones product shot at P=0.46-0.62, golden tie reveal at P=0.62-0.78 (brushed-gold material + 2 directional lights), handshake AVIF flipbook with **clearly-visible hand frames** reaching toward the tie. HTML footer at P>0.85.
- Background colour lerps cream/navy/dark per zone.
- Vignette + chromatic aberration + noise post-processing.
- Site-wide STIX Two Text serif via CDN.

## What's still missing (batch 11+)
- Hero showreel plane embedded *on* monitor face (currently adjacent).
- URL hash sync to scroll position.
- Mobile responsive pass.
- Accessibility statement separate route.
- Boot screen polish + animated reveal.
- Performance audit (FPS + draw call check).
- Top nav z-index overlap with big about h2.

## Where to look
- Latest screenshots: `docs/research/compare/clone_b10_P{00,04,06,08,20,44,66,70,90}.png` (9 nodes).
- Iteration captures: `clone_b10_P00_r{1,2,3}.png` (hero round-by-round).
- Per-batch reports: `PHASE_6_BATCH{2,3,4,5,6,7,8,9,10}_RESULT.md`.
- Reviewer brief: `REVIEWER_BRIEF.md`.
- Original-vs-clone matrix: `PHASE_6_COMPARE.md`.
- Asset inventory: `ASSET_AUDIT.md`.
- Original recon: `RECONNAISSANCE.md`.

The clone now visually reads as the original site at ~85-90 % parity. Remaining gap is largely fit-and-finish — content-wise complete.
