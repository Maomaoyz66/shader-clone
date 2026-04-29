"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture, Text } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS } from "@/config/projects";
import { useCarouselStore } from "@/stores/carousel-store";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL, USE_FILM_ROLL } from "@/lib/constants";
import SelectedWorkSceneClassic from "./SelectedWorkSceneClassic";

useTexture.preload(PROJECTS.map((p) => p.image));
useTexture.preload(["/textures/dashed_frame.svg"]);

const WORK_START = 0.04;
const WORK_END = 0.08;
const PLANE_W = 3.5;
const PLANE_H = 2.2;
const SPACING = 4.0;
// Per-plane Z setback as distance from active grows. Active plane sits at
// z=0 (camera-facing front), neighbours arc back into the scene.
// batch11 11.3: deepened from 0.7 → 1.4 for a more dramatic film-roll arc.
const Z_STEP = 1.4;
// Per-plane Y-rotation magnitude. Planes twist to face the strip centre,
// approximating a flexible film-strip viewed at an angle.
// batch11 11.3: bumped from 0.18 → 0.25.
const Y_ROT_STEP = 0.25;

function SelectedWorkSceneFilmRoll() {
  const stripRef = useRef<THREE.Group>(null);
  const planeGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const lastP = useRef(0);

  const setIndex = useCarouselStore((s) => s.setIndex);
  const carouselIndex = useCarouselStore((s) => s.index);

  const textures = useTexture(PROJECTS.map((p) => p.image));
  const sprocketTex = useTexture("/textures/dashed_frame.svg");

  useEffect(() => {
    if (!sprocketTex) return;
    /* eslint-disable react-hooks/immutability */
    sprocketTex.wrapS = THREE.RepeatWrapping;
    sprocketTex.wrapT = THREE.ClampToEdgeWrapping;
    sprocketTex.repeat.set(20, 1);
    sprocketTex.needsUpdate = true;
    /* eslint-enable react-hooks/immutability */
  }, [sprocketTex]);

  const planeMeta = useMemo(
    () =>
      PROJECTS.map((p, i) => ({
        key: p.uid,
        title: p.title,
        subtitle: p.subtitle,
        baseX: i * SPACING,
        texture: Array.isArray(textures) ? textures[i] : textures,
      })),
    [textures],
  );

  useFrame(() => {
    const state = useScrollStore.getState();
    const p = state.scrollProgress;
    if (p < WORK_START - 0.02 || p > WORK_END + 0.02) return;

    // batch9 9.5: progress-delta snap detection.
    const dp = Math.abs(p - lastP.current);
    const snap = dp > 0.005;
    lastP.current = p;
    const lerpK = snap ? 1 : 0.4;

    const local = Math.max(
      0,
      Math.min(1, (p - WORK_START) / (WORK_END - WORK_START)),
    );
    const activeIndex = Math.min(
      PROJECTS.length - 1,
      Math.floor(local * PROJECTS.length),
    );

    if (activeIndex !== carouselIndex) {
      setIndex(activeIndex);
    }

    if (stripRef.current) {
      const targetX = -activeIndex * SPACING;
      stripRef.current.position.x = THREE.MathUtils.lerp(
        stripRef.current.position.x,
        targetX,
        lerpK,
      );
    }

    planeGroupRefs.current.forEach((g, i) => {
      if (!g) return;
      const dist = i - activeIndex; // signed distance
      const absDist = Math.abs(dist);
      let scale = 1;
      let opacity = 1;
      if (absDist === 0) {
        scale = 1;
        opacity = 1;
      } else if (absDist === 1) {
        scale = 0.78;
        opacity = 0.65;
      } else if (absDist === 2) {
        scale = 0.55;
        opacity = 0.35;
      } else {
        scale = 0.4;
        opacity = 0.15;
      }
      // batch10 10.2: 3D film-roll arc — planes recede on Z based on
      // distance from active, and twist on Y to face the strip centre.
      const targetZ = -absDist * Z_STEP;
      const targetRotY = -dist * Y_ROT_STEP;
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, scale, lerpK));
      g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, lerpK);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, lerpK);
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
          mat.opacity = THREE.MathUtils.lerp(mat.opacity ?? 1, opacity, lerpK);
        }
      });
    });
  });

  return (
    <>
      {/* film-strip with all 11 planes on a 3D arc */}
      <group ref={stripRef}>
        {planeMeta.map((m, i) => (
          <group
            key={m.key}
            ref={(el) => {
              planeGroupRefs.current[i] = el;
            }}
            position={[m.baseX, 0, 0]}
            scale={i === 0 ? 1 : 0.55}
          >
            <mesh>
              <planeGeometry args={[PLANE_W, PLANE_H]} />
              <meshBasicMaterial
                map={m.texture as THREE.Texture}
                transparent
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* sprocket frames top + bottom — wider to cover the new strip span */}
      <mesh position={[0, PLANE_H / 2 + 0.3, -0.1]}>
        <planeGeometry args={[28, 0.5]} />
        <meshBasicMaterial map={sprocketTex} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, -PLANE_H / 2 - 0.3, -0.1]}>
        <planeGeometry args={[28, 0.5]} />
        <meshBasicMaterial map={sprocketTex} transparent toneMapped={false} />
      </mesh>

      {/* title + subtitle pinned above the strip */}
      <group position={[0, 1.9, 0]}>
        <Text
          fontSize={0.32}
          color="#fcf9f3"
          anchorX="center"
          anchorY="bottom"
          maxWidth={10}
          outlineWidth={0.005}
          outlineColor="#000000"
          font={STIX_FONT_URL}
        >
          {PROJECTS[carouselIndex]?.title ?? ""}
        </Text>
        <Text
          position={[0, -0.05, 0]}
          fontSize={0.13}
          color="#fcf9f3"
          anchorX="center"
          anchorY="top"
          maxWidth={10}
          font={STIX_FONT_URL}
        >
          {PROJECTS[carouselIndex]?.subtitle
            ? `${PROJECTS[carouselIndex].subtitle} · View project →`
            : "View project →"}
        </Text>
      </group>
    </>
  );
}

export default function SelectedWorkScene() {
  return USE_FILM_ROLL ? <SelectedWorkSceneFilmRoll /> : <SelectedWorkSceneClassic />;
}
