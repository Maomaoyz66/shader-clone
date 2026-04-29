// Shared constants used across multiple scenes / components.

// STIX Two Text serif, fetched from the fontsource CDN. drei `<Text>` falls
// back to its bundled sans if the URL fails, so this is a safe addition.
export const STIX_FONT_URL =
  "https://cdn.jsdelivr.net/fontsource/fonts/stix-two-text@latest/latin-400-normal.ttf";

// batch10 10.2: feature flag to switch SelectedWork between the curved film-
// strip from batch 7 (`SelectedWorkSceneClassic`) and the new single-mesh
// 3D film-roll. Set to `false` to roll back to the safe variant.
export const USE_FILM_ROLL = true;
