"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/stores/scroll-store";
import { useBootStore } from "@/stores/boot-store";
import { useCarouselStore } from "@/stores/carousel-store";
import { usePagesStore } from "@/stores/pages-store";
import HeroScene from "./scenes/HeroScene";
import SelectedWorkScene from "./scenes/SelectedWorkScene";
import AboutScene from "./scenes/AboutScene";
import ContactScene from "./scenes/ContactScene";

type DebugWindow = Window & { __debug?: Record<string, unknown> };

function DebugBridge({
  heroRef,
  workRef,
  aboutRef,
  contactRef,
}: {
  heroRef: RefObject<THREE.Group | null>;
  workRef: RefObject<THREE.Group | null>;
  aboutRef: RefObject<THREE.Group | null>;
  contactRef: RefObject<THREE.Group | null>;
}) {
  const { scene, camera, gl } = useThree();
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as DebugWindow;
    w.__debug = {
      ...(w.__debug ?? {}),
      sceneRef: scene,
      cameraRef: camera,
      gl,
      heroGroup: heroRef,
      workGroup: workRef,
      aboutGroup: aboutRef,
      contactGroup: contactRef,
      store: useScrollStore,
      stores: {
        scroll: useScrollStore,
        carousel: useCarouselStore,
        pages: usePagesStore,
        boot: useBootStore,
      },
      THREE,
    };
  }, [scene, camera, gl, heroRef, workRef, aboutRef, contactRef]);
  return null;
}

const ZONES = {
  hero: { start: 0.0, end: 0.04 },
  work: { start: 0.04, end: 0.08 },
  about: { start: 0.08, end: 0.44 },
  contact: { start: 0.44, end: 1.0 },
} as const;

function zoneOpacity(progress: number, start: number, end: number): number {
  const fade = 0.02;
  if (progress < start - fade || progress > end + fade) return 0;
  if (progress < start) return (progress - (start - fade)) / fade;
  if (progress > end) return 1 - (progress - end) / fade;
  return 1;
}

// Hero is special: it must finish fading before the work zone begins, so the
// hero h1 + caption don't overlap the project carousel. Schedule:
//   p ∈ [0.00, 0.03) → 1.0
//   p ∈ [0.03, 0.05) → linear 1 → 0
//   p ≥ 0.05         → 0
function heroOpacity(progress: number): number {
  if (progress < 0.03) return 1;
  if (progress < 0.05) return 1 - (progress - 0.03) / 0.02;
  return 0;
}

export default function Scenes() {
  const heroGroup = useRef<THREE.Group>(null);
  const workGroup = useRef<THREE.Group>(null);
  const aboutGroup = useRef<THREE.Group>(null);
  const contactGroup = useRef<THREE.Group>(null);

  // Signal boot screen to fade once Suspense has resolved (mount means
  // useGLTF/useTexture loads completed inside the Suspense boundary).
  useEffect(() => {
    useBootStore.getState().setReady(true);
  }, []);

  useFrame(() => {
    const p = useScrollStore.getState().scrollProgress;

    // Group-level visibility gate for non-hero zones. We deliberately do NOT
    // touch material.transparent / material.opacity here — forcing
    // transparent=true on every child mesh broke MeshStandardMaterial alpha
    // sorting (batch 6 found the computer.glb model invisible at P=0).
    const setVisibility = (g: THREE.Group | null, opacity: number) => {
      if (!g) return;
      g.visible = opacity > 0.001;
    };

    // Hero-specific gate: actually fade the meshes between p=0.03 and p=0.05
    // so hero content doesn't binary-pop over the work zone. This is the
    // *only* group where we touch materials, and only briefly during the
    // ~0.02-progress window — risk window kept short.
    const setHeroOpacity = (g: THREE.Group | null, op: number) => {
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

    setHeroOpacity(heroGroup.current, heroOpacity(p));
    setVisibility(workGroup.current, zoneOpacity(p, ZONES.work.start, ZONES.work.end));
    setVisibility(aboutGroup.current, zoneOpacity(p, ZONES.about.start, ZONES.about.end));
    setVisibility(contactGroup.current, zoneOpacity(p, ZONES.contact.start, ZONES.contact.end));
  });

  return (
    <>
      <fog attach="fog" args={["#1a0d0d", 8, 28]} />
      <DebugBridge
        heroRef={heroGroup}
        workRef={workGroup}
        aboutRef={aboutGroup}
        contactRef={contactGroup}
      />
      <Environment preset="city" />

      <group ref={heroGroup}>
        <HeroScene />
      </group>
      <group ref={workGroup} visible={false}>
        <SelectedWorkScene />
      </group>
      <group ref={aboutGroup} visible={false}>
        <AboutScene />
      </group>
      <group ref={contactGroup} visible={false}>
        <ContactScene />
      </group>
    </>
  );
}
