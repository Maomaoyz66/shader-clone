"use client";

import { Suspense, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  Vignette,
  ChromaticAberration,
  Noise,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Color, Vector2 } from "three";
import Scenes from "./Scenes";
import { useScrollStore } from "@/stores/scroll-store";

const BG_STOPS: Array<[number, string]> = [
  [0.0, "#1a0d0d"],
  [0.04, "#0a1530"],
  [0.1, "#0a1530"],
  [0.18, "#f0ead8"],
  [0.4, "#f0ead8"],
  [0.46, "#050505"],
  [1.0, "#050505"],
];

function SceneBackground() {
  const { gl } = useThree();
  const colorA = useMemo(() => new Color(), []);
  const colorB = useMemo(() => new Color(), []);
  const out = useMemo(() => new Color(), []);

  useFrame(() => {
    const p = useScrollStore.getState().scrollProgress;
    let lo = BG_STOPS[0];
    let hi = BG_STOPS[BG_STOPS.length - 1];
    for (let i = 0; i < BG_STOPS.length - 1; i++) {
      if (p >= BG_STOPS[i][0] && p <= BG_STOPS[i + 1][0]) {
        lo = BG_STOPS[i];
        hi = BG_STOPS[i + 1];
        break;
      }
    }
    const span = hi[0] - lo[0];
    const t = span > 0 ? (p - lo[0]) / span : 0;
    colorA.set(lo[1]);
    colorB.set(hi[1]);
    out.copy(colorA).lerp(colorB, t);
    gl.setClearColor(out, 1);
  });

  return null;
}

export default function SceneCanvas() {
  const caOffset = useMemo(() => new Vector2(0.0006, 0.0006), []);
  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      <Canvas
        camera={{ position: [0, 1, 9], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      >
        <SceneBackground />
        <Suspense fallback={null}>
          <Scenes />
        </Suspense>
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            intensity={0.5}
            luminanceThreshold={0.6}
            luminanceSmoothing={0.4}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.2} darkness={0.45} />
          <ChromaticAberration offset={caOffset} blendFunction={BlendFunction.NORMAL} />
          <Noise opacity={0.025} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
