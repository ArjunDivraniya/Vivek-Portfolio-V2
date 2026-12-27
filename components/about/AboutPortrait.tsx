"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ABOUT_CONFIG } from "@/data/about";
import type { PerformanceTier } from "@/lib/responsive/performanceConfig";
import { getPerformanceSettings } from "@/lib/responsive/performanceConfig";

/**
 * Renders Vivek Bhatt's genuine portrait inside the Three.js scene with proper
 * depth testing so the 3D 35mm filmstrip genuinely orbits BEHIND the face/head
 * and IN FRONT of the lower foreground!
 */
export function AboutPortrait({
  progressRef,
  mouseRef,
  isMobile,
  tier = "medium",
}: {
  progressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  tier?: PerformanceTier;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    new THREE.TextureLoader().load(ABOUT_CONFIG.portrait, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.anisotropy = getPerformanceSettings(tier, window.innerWidth).anisotropy;
      loaded.needsUpdate = true;
      setTex(loaded);
    });
    return () => {
      active = false;
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uOpacity: { value: 0 },
      uReveal: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    if (matRef.current && tex) {
      matRef.current.uniforms.uMap.value = tex;
      matRef.current.needsUpdate = true;
    }
  }, [tex]);

  // Portrait natural ratio: 768×1164 (~2:3)
  const H = isMobile ? 2.85 : 3.45;
  const W = H * (768 / 1164);

  useFrame((_, delta) => {
    const grp = groupRef.current;
    const mat = matRef.current;
    if (!grp || !mat) return;

    const dt = Math.min(delta, 0.05);
    const p = progressRef.current;

    // Start immediately visible right on frame 0 so About opens directly into the live 3D composition
    const enter = THREE.MathUtils.smoothstep(p, 0.0, 0.14);
    const bioShift = THREE.MathUtils.smoothstep(p, 0.36, 0.56);
    const exit = THREE.MathUtils.smoothstep(p, 0.84, 0.96);

    const targetX = isMobile ? 0 : THREE.MathUtils.lerp(0, -1.65, bioShift) + mouseRef.current.x * 0.1;
    const targetY =
      (isMobile ? 0.65 : -0.05) -
      (1 - enter) * 0.22 +
      mouseRef.current.y * 0.06;
    const targetScale =
      THREE.MathUtils.lerp(1.06, 1.0, enter) *
      THREE.MathUtils.lerp(1.0, 0.86, bioShift) *
      THREE.MathUtils.lerp(1.0, 0.82, exit);

    grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, 1 - Math.exp(-9 * dt));
    grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, 1 - Math.exp(-9 * dt));
    grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, mouseRef.current.x * 0.08 + bioShift * 0.1, 1 - Math.exp(-8 * dt));
    const s = THREE.MathUtils.lerp(grp.scale.x, targetScale, 1 - Math.exp(-9 * dt));
    grp.scale.set(s, s, s);

    mat.uniforms.uOpacity.value = Math.max(0.85, enter) * (1 - exit);
    mat.uniforms.uReveal.value = 1.0;
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]}>
      <mesh>
        <planeGeometry args={[W, H, 1, 1]} />
        <shaderMaterial
          ref={matRef}
          transparent
          uniforms={uniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform float uOpacity;
            uniform float uReveal;
            varying vec2 vUv;
            float roundedSDF(vec2 p, vec2 b, float r) {
              vec2 q = abs(p) - b + vec2(r);
              return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
            }
            void main() {
              vec4 c = texture2D(uMap, vUv);
              // Fine-art high-contrast grayscale preserving facial detail
              float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
              float contrast = clamp((lum - 0.5) * 1.18 + 0.5, 0.0, 1.0);
              vec3 bw = vec3(contrast);

              // Subtle warm orange rim glow along outer frame edge
              float d = roundedSDF(vUv - 0.5, vec2(0.5), 0.06);
              float mask = 1.0 - smoothstep(-0.008, 0.006, d);
              float rim = smoothstep(-0.032, -0.005, d) * (1.0 - smoothstep(-0.005, 0.006, d));
              bw = mix(bw, vec3(1.0, 0.42, 0.04), rim * 0.6);

              // Vertical clip-mask entrance
              float wipe = smoothstep(0.0, 0.06, uReveal - (1.0 - vUv.y));
              gl_FragColor = vec4(bw, c.a * mask * wipe * uOpacity);
            }
          `}
        />
      </mesh>
    </group>
  );
}
