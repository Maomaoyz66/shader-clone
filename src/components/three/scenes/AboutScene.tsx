"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, useGLTF, useTexture, Text } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL } from "@/lib/constants";
import AboutZebraReveal from "./AboutZebraReveal";
import AboutCubicleBg from "./AboutCubicleBg";

useTexture.preload("/textures/jacob_presenting.webp");
useTexture.preload("/textures/jake_computer.webp");

function characterOpacity(p: number, peak: number, halfWidth = 0.06): number {
  const dist = Math.abs(p - peak);
  if (dist > halfWidth) return 0;
  return 1 - dist / halfWidth;
}

const COPY_COL_1 =
  "Shader is a creative development studio specialized in building interactive 3D and AI solutions for the web. Serious about business, based in Sweden, and working with brands, agencies and designers worldwide.\n\nPlugged into the future. While we're a small team of creative engineers, we have a hand-picked network of collaborators: designers, 3D artists, copywriters, animators, and creative technologists, ready to plug in with an array of capabilities.";

const COPY_COL_2 =
  "This modular approach means we can scale and adapt to each challenge. Whether it's a WebGL experiment, an interactive product visualization, a mobile app, or an AI-driven experience, we help bold brands stand out across every screen.\n\nWe build storytelling platforms that demand attention and reward curiosity. We push digital mediums to places you haven't seen before, and have fun doing it.";

const COPY_COL_3 =
  "Whether it's prototyping an idea, launching an augmented reality experience, or bringing high-fidelity visuals to life, Shader bridges the gap between creative ambition and technical execution. Our process is hands-on, collaborative, and tailored for teams that value both craft and innovation.\n\nWe're not your regular IT department. We don't troubleshoot printers.";

function copyOpacity(p: number): number {
  if (p < 0.18 || p > 0.32) return 0;
  if (p < 0.2) return (p - 0.18) / 0.02;
  if (p > 0.3) return 1 - (p - 0.3) / 0.02;
  return 1;
}

const CULL_PATTERNS = [
  /defaultMaterial/i,
  /render-plane/i,
  /^Bank_Vault\d+$/,
  /^Cube\d+$/,
  /^wall/i,
  /^outer-door/i,
  /^inner-door/i,
  /^rod\d+$/i,
  /cogs/i,
  /handle/i,
  /big-handle/i,
  /^backdrop/i,
  /floor/i,
];

useGLTF.preload("/models/shredder.glb");
useGLTF.preload("/models/trophy2.glb");

const MILESTONES = {
  shredder: 0.22,
  trophy: 0.32,
};

const ABOUT_RANGE = { start: 0.08, end: 0.44 };

function localProgress(p: number, milestone: number, span = 0.06): number {
  const dist = Math.abs(p - milestone);
  if (dist > span) return 0;
  return 1 - dist / span;
}

export default function AboutScene() {
  const shredderRef = useRef<THREE.Group>(null);
  const trophyRef = useRef<THREE.Group>(null);
  const copyRef = useRef<THREE.Group>(null);
  const jacobRef = useRef<THREE.Group>(null);
  const jakeRef = useRef<THREE.Group>(null);

  const jacobTex = useTexture("/textures/jacob_presenting.webp");
  const jakeTex = useTexture("/textures/jake_computer.webp");

  const jacobAspect = useMemo(() => {
    const img = jacobTex.image as { width?: number; height?: number } | undefined;
    return img?.width && img?.height ? img.width / img.height : 0.6;
  }, [jacobTex]);
  const jakeAspect = useMemo(() => {
    const img = jakeTex.image as { width?: number; height?: number } | undefined;
    return img?.width && img?.height ? img.width / img.height : 0.6;
  }, [jakeTex]);

  const { scene: shredderScene } = useGLTF("/models/shredder.glb") as unknown as {
    scene: THREE.Group;
  };
  const { scene: trophyScene } = useGLTF("/models/trophy2.glb") as unknown as {
    scene: THREE.Group;
  };

  useEffect(() => {
    const cullScene = (label: string, s: THREE.Group | undefined) => {
      if (!s) return;
      const culled: string[] = [];
      const kept: string[] = [];
      s.traverse((obj) => {
        if (!obj.name) return;
        if (CULL_PATTERNS.some((p) => p.test(obj.name))) {
          obj.visible = false;
          culled.push(obj.name);
        } else if (obj instanceof THREE.Mesh) {
          kept.push(obj.name);
        }
      });
      console.log(`[batch4] ${label} culled:`, culled);
      console.log(`[batch4] ${label} kept meshes:`, kept);
    };
    cullScene("shredder", shredderScene);
    cullScene("trophy", trophyScene);
  }, [shredderScene, trophyScene]);

  useFrame(() => {
    const p = useScrollStore.getState().scrollProgress;
    if (p < ABOUT_RANGE.start - 0.05 || p > ABOUT_RANGE.end + 0.05) return;

    const apply = (g: THREE.Group | null, milestone: number) => {
      if (!g) return;
      const t = localProgress(p, milestone);
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, t * 1.4, 0.1));
      g.rotation.y += 0.005;
    };

    apply(shredderRef.current, MILESTONES.shredder);
    apply(trophyRef.current, MILESTONES.trophy);

    if (copyRef.current) {
      const op = copyOpacity(p);
      copyRef.current.visible = op > 0.001;
      copyRef.current.traverse((c) => {
        if (
          c instanceof THREE.Mesh &&
          c.material &&
          "opacity" in c.material
        ) {
          const mat = c.material as THREE.Material & {
            opacity: number;
            transparent: boolean;
          };
          mat.transparent = true;
          mat.opacity = op;
        }
      });
    }

    const setCharacterOpacity = (
      g: THREE.Group | null,
      op: number,
    ) => {
      if (!g) return;
      g.visible = op > 0.001;
      g.traverse((c) => {
        if (
          c instanceof THREE.Mesh &&
          c.material &&
          "opacity" in c.material
        ) {
          const mat = c.material as THREE.Material & {
            opacity: number;
            transparent: boolean;
          };
          mat.transparent = true;
          mat.opacity = op;
        }
      });
    };
    setCharacterOpacity(jacobRef.current, characterOpacity(p, 0.22));
    setCharacterOpacity(jakeRef.current, characterOpacity(p, 0.28));
  });

  return (
    <>
      <group ref={shredderRef} position={[1.2, 0, 0]} scale={0}>
        <primitive object={shredderScene} />
      </group>
      <group ref={trophyRef} position={[-1.0, -0.2, 0]} scale={0}>
        <primitive object={trophyScene} />
      </group>

      <Billboard position={[4, 0, 0]}>
        <group ref={jacobRef} visible={false}>
          <mesh>
            <planeGeometry args={[3 * jacobAspect, 3]} />
            <meshBasicMaterial map={jacobTex} transparent toneMapped={false} />
          </mesh>
        </group>
      </Billboard>
      <Billboard position={[-4, -1, 0]}>
        <group ref={jakeRef} visible={false}>
          <mesh>
            <planeGeometry args={[2.5 * jakeAspect, 2.5]} />
            <meshBasicMaterial map={jakeTex} transparent toneMapped={false} />
          </mesh>
        </group>
      </Billboard>

      <group ref={copyRef} visible={false}>
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.5}
          color="#1a0d0d"
          anchorX="center"
          anchorY="middle"
          maxWidth={12}
          textAlign="center"
          lineHeight={1.05}
          font={STIX_FONT_URL}
        >
          Storytelling More Playful, Powerful, and Alive
        </Text>
        <Text
          position={[-3.5, 0.8, 0]}
          fontSize={0.13}
          color="#1a0d0d"
          anchorX="left"
          anchorY="top"
          maxWidth={2.8}
          lineHeight={1.4}
          font={STIX_FONT_URL}
        >
          {COPY_COL_1}
        </Text>
        <Text
          position={[-0.4, 0.8, 0]}
          fontSize={0.13}
          color="#1a0d0d"
          anchorX="left"
          anchorY="top"
          maxWidth={2.8}
          lineHeight={1.4}
          font={STIX_FONT_URL}
        >
          {COPY_COL_2}
        </Text>
        <Text
          position={[2.7, 0.8, 0]}
          fontSize={0.13}
          color="#1a0d0d"
          anchorX="left"
          anchorY="top"
          maxWidth={2.8}
          lineHeight={1.4}
          font={STIX_FONT_URL}
        >
          {COPY_COL_3}
        </Text>
      </group>

      <AboutCubicleBg />
      <AboutZebraReveal />
    </>
  );
}
