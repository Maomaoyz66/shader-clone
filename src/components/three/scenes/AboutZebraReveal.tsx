"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/stores/scroll-store";
import { STIX_FONT_URL } from "@/lib/constants";

const VS = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FS = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // batch9 9.0: hard discard when reveal opacity is at zero — defends
    // against any rasterizer artefact in the off-zone (e.g. seeing a flat
    // grey cube at P=0.00 when about group toggles invisible mid-frame).
    if (uOpacity < 0.01) discard;

    // Distorted dense vertical stripes — a soft moiré "zebra wave"
    float ywarp = sin(vUv.y * 8.0 + uTime * 0.3) * 0.3;
    float wave = sin((vUv.x + ywarp) * 60.0);
    float line = smoothstep(0.85, 0.95, wave);
    // Subtle vertical tape-distortion bands so it doesn't feel flat
    float tape = sin(vUv.y * 35.0 + uTime * 0.2) * 0.05;
    float a = clamp(line + tape, 0.0, 1.0) * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.97, 0.95, 0.90) * a, a);
  }
`;

function reveal(p: number, start: number, end: number, fade = 0.015): number {
  if (p < start - fade || p > end + fade) return 0;
  if (p < start) return (p - (start - fade)) / fade;
  if (p > end) return 1 - (p - end) / fade;
  return 1;
}

export default function AboutZebraReveal() {
  const groupRef = useRef<THREE.Group>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useFrame((state) => {
    const p = useScrollStore.getState().scrollProgress;
    const op = reveal(p, 0.4, 0.46);
    /* eslint-disable react-hooks/immutability */
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = op;
    /* eslint-enable react-hooks/immutability */

    if (groupRef.current) {
      groupRef.current.visible = op > 0.001;
      // Apply opacity to title + subtitle text materials
      groupRef.current.traverse((c) => {
        if (
          c instanceof THREE.Mesh &&
          c.material &&
          "opacity" in c.material &&
          c.material !== material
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
      {/* Full-frame zebra-wave plane at z=1.5 (closer to camera). Visible
          height at that z ≈ 4.73, width ≈ 9.0; padded 30 %. */}
      <mesh material={material} position={[0, 0, 1.5]}>
        <planeGeometry args={[12, 7]} />
      </mesh>

      {/* Text at z=0.1 — uses the wider visible width (~10.78) so big serif
          fits without left-edge clipping. */}
      <Text
        position={[0, 1.2, 0.1]}
        fontSize={0.45}
        color="#fcf9f3"
        anchorX="center"
        anchorY="middle"
        maxWidth={10}
        textAlign="center"
        lineHeight={1.05}
        outlineWidth={0.01}
        outlineColor="#000000"
        font={STIX_FONT_URL}
      >
        Still Not Convinced We&apos;re Serious About Business?
      </Text>
      <Text
        position={[0, -0.7, 0.1]}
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
        We&apos;ve got one last trick up our sleeve.
      </Text>
    </group>
  );
}
