"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture, Text } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS } from "@/config/projects";
import { useCarouselStore } from "@/stores/carousel-store";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL } from "@/lib/constants";

useTexture.preload(PROJECTS.map((p) => p.image));
useTexture.preload(["/textures/dashed_frame.svg"]);

const WORK_START = 0.04;
const WORK_END = 0.08;
const PLANE_W = 3.0;
const PLANE_H = 1.8;
const SPACING = 3.6;

export default function SelectedWorkScene() {
  const stripRef = useRef<THREE.Group>(null);
  const planeGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const titleRef = useRef<THREE.Group>(null);
  const titleTextRef = useRef<{ text: string }>(null);
  const subtitleTextRef = useRef<{ text: string }>(null);

  const setIndex = useCarouselStore((s) => s.setIndex);
  const carouselIndex = useCarouselStore((s) => s.index);
  const lastP = useRef(0);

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

    // batch9 9.5: progress-delta snap. Lenis `scrollTo({immediate:true})`
    // doesn't always set scroll velocity, so we measure the per-frame delta
    // ourselves: a > 0.005 jump in scrollProgress between frames means the
    // user (or Playwright) snap-jumped — short-circuit the lerp.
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
      const dist = Math.abs(i - activeIndex);
      let scale = 1;
      let opacity = 1;
      if (dist === 0) {
        scale = 1;
        opacity = 1;
      } else if (dist === 1) {
        scale = 0.7;
        opacity = 0.5;
      } else if (dist === 2) {
        scale = 0.45;
        opacity = 0.25;
      } else {
        scale = 0.3;
        opacity = 0.1;
      }
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, scale, lerpK));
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
      {/* film-strip with all 11 planes */}
      <group ref={stripRef}>
        {planeMeta.map((m, i) => (
          <group
            key={m.key}
            ref={(el) => {
              planeGroupRefs.current[i] = el;
            }}
            position={[m.baseX, 0, 0]}
            scale={i === 0 ? 1 : 0.45}
          >
            <mesh>
              <planeGeometry args={[PLANE_W, PLANE_H]} />
              <meshBasicMaterial
                map={m.texture as THREE.Texture}
                transparent
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* sprocket frames top + bottom (static, not parented to strip) */}
      <mesh position={[0, PLANE_H / 2 + 0.4, -0.05]}>
        <planeGeometry args={[24, 0.4]} />
        <meshBasicMaterial map={sprocketTex} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, -PLANE_H / 2 - 0.4, -0.05]}>
        <planeGeometry args={[24, 0.4]} />
        <meshBasicMaterial map={sprocketTex} transparent toneMapped={false} />
      </mesh>

      {/* title + subtitle pinned above the strip — reads from carousel store */}
      <group ref={titleRef} position={[0, 1.7, 0]}>
        <Text
          ref={titleTextRef}
          fontSize={0.28}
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
          ref={subtitleTextRef}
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
