"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture, Text } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL } from "@/lib/constants";

useGLTF.preload("/models/phones.glb");
useGLTF.preload("/models/tie.glb");
useTexture.preload("/videos/prebaked/handshake_avif/handshake_sheet_000.avif");

const PHONES_CULL = [/backdrop/i, /render-plane/i, /defaultMaterial/i];
const CONTACT_START = 0.44;

function reveal(p: number, start: number, end: number, fade = 0.02): number {
  if (p < start - fade || p > end + fade) return 0;
  if (p < start) return (p - (start - fade)) / fade;
  if (p > end) return 1 - (p - end) / fade;
  return 1;
}

// Chroma-key shader for the handshake AVIF — sheet_000 ships without an alpha
// channel (RGB-only), so the per-frame near-black surroundings render as solid
// black under MeshBasicMaterial. This shader does sprite-atlas UV sampling
// AND treats luminance < ~0.05 as transparent.
const HANDSHAKE_VS = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const HANDSHAKE_FS = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec2 uOffset;
  uniform vec2 uRepeat;
  varying vec2 vUv;
  void main() {
    vec2 sampleUv = vUv * uRepeat + uOffset;
    vec4 tex = texture2D(uMap, sampleUv);
    // batch10 10.3.3: lift the alpha floor — if the AVIF authored alpha is
    // close to zero in regions that should still be visible (anti-alias /
    // soft edges), force a 0.1 minimum so frame silhouettes don't disappear
    // into the dark scene background.
    float alpha = max(tex.a, 0.1) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(tex.rgb, alpha);
  }
`;

export default function ContactScene() {
  const phonesRef = useRef<THREE.Group>(null);
  const tieRef = useRef<THREE.Group>(null);
  const titleRef = useRef<THREE.Group>(null);
  const handshakeRef = useRef<THREE.Group>(null);
  const lastFrameLogRef = useRef<number>(0);

  const { scene: phonesScene } = useGLTF("/models/phones.glb") as unknown as {
    scene: THREE.Group;
  };
  const { scene: tieScene } = useGLTF("/models/tie.glb") as unknown as {
    scene: THREE.Group;
  };

  const handshakeTex = useTexture(
    "/videos/prebaked/handshake_avif/handshake_sheet_000.avif",
  );

  // 7.4 diagnostic: log AVIF format / dims to confirm RGB-only on first load.
  useEffect(() => {
    if (!handshakeTex?.image) return;
    const img = handshakeTex.image as HTMLImageElement;
    console.log(
      "[batch7] handshake AVIF: natural",
      img.naturalWidth,
      "x",
      img.naturalHeight,
      "format:",
      handshakeTex.format,
      "(THREE format codes: 1023=RGBA, 1022=RGB)",
    );
  }, [handshakeTex]);

  const handshakeMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: handshakeTex },
        uOpacity: { value: 0 },
        uOffset: { value: new THREE.Vector2(0, 0.5) },
        uRepeat: { value: new THREE.Vector2(1 / 4, 1 / 2) },
      },
      vertexShader: HANDSHAKE_VS,
      fragmentShader: HANDSHAKE_FS,
      transparent: true,
      depthWrite: false,
    });
  }, [handshakeTex]);

  const handshakeFrameAspect = 1024 / 1844;

  useEffect(() => {
    if (!phonesScene) return;
    phonesScene.traverse((obj) => {
      if (PHONES_CULL.some((p) => p.test(obj.name))) {
        obj.visible = false;
        console.log("[batch5] phones culled:", obj.name);
      }
    });
  }, [phonesScene]);

  // batch9 9.4: replace tie material with a brushed-gold MeshStandardMaterial.
  useEffect(() => {
    if (!tieScene) return;
    tieScene.traverse((c) => {
      if (c instanceof THREE.Mesh) {
        c.material = new THREE.MeshStandardMaterial({
          color: "#d4af37",
          metalness: 0.9,
          roughness: 0.2,
        });
      }
    });
  }, [tieScene]);

  useFrame((_, delta) => {
    const p = useScrollStore.getState().scrollProgress;

    // Phones: visible mid-contact (0.46 - 0.62), fade out as Golden Tie comes
    // in. Delayed from 0.44 to avoid overlap with the AboutZebraReveal that
    // peaks 0.40-0.46.
    if (phonesRef.current) {
      const phonesOp = reveal(p, 0.46, 0.62, 0.02);
      phonesRef.current.visible = phonesOp > 0.001;
      const local = Math.max(0, Math.min(1, (p - CONTACT_START) / (1 - CONTACT_START)));
      phonesRef.current.rotation.y += delta * 0.15;
      phonesRef.current.position.y = THREE.MathUtils.lerp(-2.2, -1.8, local);
      phonesRef.current.traverse((c) => {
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
          mat.opacity = phonesOp;
        }
      });
    }

    // Golden Tie reveal: tie + title + subtitle, peak [0.62 - 0.78]
    const revealOp = reveal(p, 0.62, 0.78, 0.03);

    if (tieRef.current) {
      tieRef.current.visible = revealOp > 0.001;
      tieRef.current.rotation.y += delta * 0.3;
      tieRef.current.traverse((c) => {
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
          mat.opacity = revealOp;
        }
      });
    }

    if (titleRef.current) {
      titleRef.current.visible = revealOp > 0.001;
      titleRef.current.traverse((c) => {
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
          mat.opacity = revealOp;
        }
      });
    }

    // Handshake flipbook: 0.65 - 0.80, 8 frames in a 4×2 grid, 100ms per frame
    if (handshakeRef.current) {
      const handshakeOp = reveal(p, 0.65, 0.8, 0.03);
      handshakeRef.current.visible = handshakeOp > 0.001;
      if (handshakeOp > 0.001) {
        // batch8 8.2: skip first 2 frames (often blank in source sheet),
        // log once a second for diagnostics
        const rawFrame = Math.floor(Date.now() / 100) + 2;
        const frameIndex = rawFrame % 8;
        const col = frameIndex % 4;
        const row = Math.floor(frameIndex / 4);
        /* eslint-disable react-hooks/immutability */
        handshakeMaterial.uniforms.uOffset.value.set(
          col / 4,
          1 - (row + 1) / 2,
        );
        handshakeMaterial.uniforms.uOpacity.value = handshakeOp;
        /* eslint-enable react-hooks/immutability */

        const now = Date.now();
        if (now - lastFrameLogRef.current > 1000) {
          lastFrameLogRef.current = now;
          console.log(
            "[batch8] handshake frame:",
            frameIndex,
            "col,row:",
            col,
            row,
            "offset:",
            (col / 4).toFixed(3),
            (1 - (row + 1) / 2).toFixed(3),
          );
        }
      } else {
        handshakeMaterial.uniforms.uOpacity.value = 0;
      }
    }
  });

  return (
    <>
      <directionalLight position={[2, 4, 3]} intensity={1.0} color="#fff5e0" />
      <directionalLight position={[-2, 2, 2]} intensity={0.4} color="#a0c8ff" />

      <group ref={phonesRef} position={[-0.8, -2, 0]} scale={0.4}>
        <primitive object={phonesScene} />
      </group>

      <group ref={tieRef} position={[0, 0, 0]} scale={1.5} visible={false}>
        <primitive object={tieScene} />
      </group>

      <group ref={titleRef} visible={false}>
        <Text
          position={[0, 2, 0]}
          fontSize={0.7}
          color="#fcf9f3"
          anchorX="center"
          anchorY="middle"
          maxWidth={14}
          textAlign="center"
          lineHeight={1.05}
          outlineWidth={0.008}
          outlineColor="#000000"
          font={STIX_FONT_URL}
        >
          Check Out This Golden Tie
        </Text>
        <Text
          position={[0, 1.3, 0]}
          fontSize={0.18}
          color="#fcf9f3"
          anchorX="center"
          anchorY="middle"
          maxWidth={10}
          textAlign="center"
          outlineWidth={0.005}
          outlineColor="#000000"
          font={STIX_FONT_URL}
        >
          You made it this far. You deserve a tie-break.
        </Text>
      </group>

      <group ref={handshakeRef} position={[0, -2, 0]} visible={false}>
        <mesh material={handshakeMaterial}>
          <planeGeometry args={[4, 4 / handshakeFrameAspect]} />
        </mesh>
      </group>
    </>
  );
}
