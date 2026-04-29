"use client";

import { useEffect, useMemo, useRef } from "react";
import { useGLTF, useTexture, Text } from "@react-three/drei";
import * as THREE from "three";
import { STIX_FONT_URL } from "@/lib/constants";

useGLTF.preload("/models/computer.glb");
useTexture.preload("/textures/icons/pointing_hand_light.svg");

// batch8 8.4: pre-warm troika's SDF atlas with the full glyph set the page
// uses, so the first rendered Text doesn't emit a stray glyph in the top-left
// corner before its real characters compile.
const WARMUP_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?:;'-→·/&()ÄÖÅäöå";

export default function HeroScene() {
  const group = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/computer.glb") as unknown as {
    scene: THREE.Group;
  };

  // batch12-hero H6: hand glyph rendered as a textured plane next to the
  // caption (replaces the "☞" emoji which clashed with STIX serif).
  const handIconTex = useTexture("/textures/icons/pointing_hand_light.svg");

  // computer.glb has no separate screen mesh — the monitor body is one mesh
  // (`computer`). Render the showreel on a dedicated plane in front of the
  // model. Position/scale are placeholders, tuned visually next pass.
  const video = useMemo(() => {
    if (typeof document === "undefined") return null;
    const v = document.createElement("video");
    v.src = "/videos/showreel.mp4";
    v.crossOrigin = "anonymous";
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    v.autoplay = true;
    return v;
  }, []);

  const texture = useMemo(() => {
    if (!video) return null;
    const t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, [video]);

  useEffect(() => {
    video?.play().catch(() => undefined);
    return () => {
      video?.pause();
    };
  }, [video]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as Window & { __debug?: Record<string, unknown> };
    w.__debug = { ...(w.__debug ?? {}), computerRef: scene };
  }, [scene]);

  // batch6 6.3: model is invisible because the .glb authored coords are huge —
  // bbox of `computer` mesh is 31×18×32 LOCAL units, `background` is 415×120
  // wide. With wrapper scale 1.2 the meshes overflow the entire viewport and
  // the camera ends up inside the model. Fix: reset materials AND cull the
  // giant `background` slab (it lives outside any camera-friendly volume).
  useEffect(() => {
    if (!scene) return;
    scene.traverse((c) => {
      if (c instanceof THREE.Mesh) {
        const mat = c.material as THREE.Material & {
          opacity?: number;
          transparent?: boolean;
        };
        if (mat && "opacity" in mat) {
          mat.opacity = 1;
          mat.transparent = false;
          mat.needsUpdate = true;
        }
        if (c.name === "background") {
          c.visible = false;
          console.log("[batch6] hero culled:", c.name, "(415×120×150 backdrop slab)");
        } else {
          c.visible = true;
        }
        c.frustumCulled = false;
      }
    });
  }, [scene]);

  // batch12-hero H1: light target follows the new larger-model position.
  const lightTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(4.0, -0.8, -0.3);
    return o;
  }, []);

  return (
    <group ref={group}>
      <primitive object={lightTarget} />
      {/* batch12-hero H2: ambient lowered, key/fill/kicker boosted to product-
          studio levels, plus a 5th rim-back warm spot for monitor-edge
          highlights — that's the original's cinematic cue. */}
      <ambientLight intensity={0.12} color="#ffffff" />
      <directionalLight position={[3, 4, 4]} intensity={1.8} color="#ffaa66" target={lightTarget} />
      <directionalLight position={[-4, 2, 2]} intensity={0.7} color="#6688ff" target={lightTarget} />
      <directionalLight position={[5, 5, 5]} intensity={1.0} color="#ffffff" target={lightTarget} />
      <directionalLight position={[7, 1, -4]} intensity={1.5} color="#ffd9a0" target={lightTarget} />
      {/* batch10 10.1a/b: Computer + showreel plane share the same wrapper —
          plane lives in the model's local coords so it tracks model position
          and rotation as one composed product shot. */}
      {/* batch12-hero H1: model + plane scaled up ~47% for cinematic
          product-shot framing. */}
      <group position={[4.0, -0.8, -0.3]} rotation={[0, -0.45, 0]}>
        <primitive object={scene} position={[0, -0.8, 0]} scale={0.17} />
        {texture && (
          <mesh position={[-2.0, 0.7, 2.7]} scale={0.20} renderOrder={2}>
            <planeGeometry args={[8.5, 6.4]} />
            <meshStandardMaterial
              map={texture}
              emissive="#ffffff"
              emissiveMap={texture}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>
      <Text
        position={[-3.5, 1.5, 0]}
        fontSize={0.5}
        color="#fcf9f3"
        anchorX="left"
        anchorY="middle"
        maxWidth={6}
        textAlign="left"
        lineHeight={1.05}
        characters={WARMUP_CHARS}
        font={STIX_FONT_URL}
        outlineWidth={0.012}
        outlineColor="#ffaa66"
      >
        A Creative Development Studio, Plugged into the Future
      </Text>
      <Text
        position={[-3.5, -1.5, 0]}
        fontSize={0.2}
        letterSpacing={0.05}
        color="#fcf9f3"
        anchorX="left"
        anchorY="middle"
        font={STIX_FONT_URL}
        outlineWidth={0.008}
        outlineColor="#ffaa66"
      >
        Scroll to Inspect Our Closed Deals
      </Text>
      {handIconTex && (
        <mesh position={[1.5, -1.5, 0]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshBasicMaterial
            map={handIconTex}
            transparent
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}
