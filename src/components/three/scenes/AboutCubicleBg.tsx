"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL } from "@/lib/constants";

useTexture.preload(["/textures/dirt.jpg", "/textures/grunge.webp"]);

const VS = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Sepia-tinted "haunted office" backdrop. Combines `dirt.jpg` (warm grain)
// + `grunge.webp` (heavy distress) + horizontal CRT scanlines + vertical
// jitter. Hard discard at uOpacity < 0.01 protects against the same off-zone
// rasterizer ghost the zebra reveal had in batch 8.
const FS = /* glsl */ `
  uniform sampler2D uDirt;
  uniform sampler2D uGrunge;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    if (uOpacity < 0.01) discard;
    vec3 dirt = texture2D(uDirt, vUv).rgb;
    vec3 grunge = texture2D(uGrunge, vUv * 1.5).rgb;
    // sepia tint
    vec3 sepia = vec3(0.55, 0.43, 0.30) * dirt.r;
    sepia = mix(sepia, sepia * grunge, 0.55);
    // scanlines
    float sl = 0.85 + 0.15 * sin(vUv.y * 240.0);
    sepia *= sl;
    // vertical wobble
    float wob = sin(vUv.y * 80.0 + uTime * 1.2) * 0.04;
    sepia += vec3(wob);
    gl_FragColor = vec4(sepia, uOpacity);
  }
`;

function reveal(p: number, peak: number, halfWidth = 0.03): number {
  const dist = Math.abs(p - peak);
  if (dist > halfWidth) return 0;
  return 1 - dist / halfWidth;
}

export default function AboutCubicleBg() {
  const groupRef = useRef<THREE.Group>(null);
  const dirt = useTexture("/textures/dirt.jpg");
  const grunge = useTexture("/textures/grunge.webp");

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uDirt: { value: dirt },
          uGrunge: { value: grunge },
          uTime: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
      }),
    [dirt, grunge],
  );

  useFrame((state) => {
    const p = useScrollStore.getState().scrollProgress;
    // Triangular reveal centred on P=0.09 (the original's "About Us" haunted-
    // office moment lands just past the work zone).
    const op = reveal(p, 0.09, 0.03);
    /* eslint-disable react-hooks/immutability */
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = op;
    /* eslint-enable react-hooks/immutability */
    if (groupRef.current) {
      groupRef.current.visible = op > 0.001;
      groupRef.current.traverse((c) => {
        if (
          c instanceof THREE.Mesh &&
          c.material &&
          c.material !== material &&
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
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh material={material} position={[0, 0, 1.2]}>
        <planeGeometry args={[14, 8]} />
      </mesh>
      <Text
        position={[0, 0.2, 0.1]}
        fontSize={1.2}
        color="#fcf9f3"
        anchorX="center"
        anchorY="middle"
        maxWidth={12}
        textAlign="center"
        outlineWidth={0.015}
        outlineColor="#000000"
        font={STIX_FONT_URL}
      >
        About Us
      </Text>
    </group>
  );
}
