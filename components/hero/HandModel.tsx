"use client";

import { useMemo } from "react";
import * as THREE from "three";

/**
 * Stylized anatomical grayscale 3D studio hand mount sharing the phone's exact
 * transformation hierarchy so fingers wrap naturally around the chassis edges
 * with zero intersection during the 0° -> 180° scroll flip.
 *
 * Drop in a photorealistic rigged GLB at /public/models/rigged-hand.glb later
 * to upgrade seamlessly without changing the scroll animation architecture.
 */
export function HandModel({ gripAdjust }: { gripAdjust: number }) {
  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8D8D8F",
        roughness: 0.72,
        metalness: 0.05,
      }),
    []
  );

  const jointOffset = gripAdjust * 0.025;

  return (
    <group position={[0, -1.65, 0]}>
      {/* Forearm extending downward beyond viewport bottom */}
      <mesh
        position={[0.08, -1.55, -0.02]}
        rotation={[0.04, 0, -0.06]}
        material={skinMat}
        castShadow
      >
        <cylinderGeometry args={[0.42, 0.56, 2.5, 28]} />
      </mesh>

      {/* Wrist cuff joint */}
      <mesh position={[0.05, -0.35, -0.04]} scale={[1.1, 0.78, 0.7]} material={skinMat}>
        <sphereGeometry args={[0.46, 24, 24]} />
      </mesh>

      {/* Palm cradle positioned cleanly behind/below phone */}
      <mesh
        position={[0.04, 0.35, -0.06]}
        scale={[1.08, 1.0, 0.42]}
        material={skinMat}
        castShadow
      >
        <sphereGeometry args={[0.78, 28, 28]} />
      </mesh>

      {/* Thumb resting securely along right edge */}
      <group
        position={[0.82 - jointOffset * 0.3, 0.72, 0.06 + jointOffset * 0.2]}
        rotation={[0.12, -0.25, 0.14]}
      >
        <mesh position={[0, 0.22, 0]} material={skinMat} castShadow>
          <capsuleGeometry args={[0.145, 0.46, 12, 20]} />
        </mesh>
        <mesh position={[-0.03, 0.62, 0.06]} rotation={[0.15, 0, 0.2]} material={skinMat} castShadow>
          <capsuleGeometry args={[0.125, 0.34, 12, 20]} />
        </mesh>
      </group>

      {/* Four wrapped fingers gripping cleanly around left chassis edge */}
      {[
        { y: 1.48, r: 0.118, len: 0.36 },
        { y: 1.18, r: 0.124, len: 0.42 },
        { y: 0.87, r: 0.118, len: 0.38 },
        { y: 0.58, r: 0.105, len: 0.3 },
      ].map((f, i) => (
        <group
          key={i}
          position={[-0.78 + jointOffset * 0.3, f.y, 0.04]}
          rotation={[0, 0.18, -0.18]}
        >
          <mesh position={[-0.04, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={skinMat} castShadow>
            <capsuleGeometry args={[f.r, f.len, 10, 18]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
