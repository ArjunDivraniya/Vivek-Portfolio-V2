"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { createInstagramScreenTexture } from "./InstagramScreen";

function createRoundedShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createScreenGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const geom = new THREE.ShapeGeometry(createRoundedShape(w, h, r), 24);
  // Normalize UVs strictly to [0, 1] so Instagram texture maps 1:1 with zero stretch
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + w / 2) / w, (py + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geom;
}

interface PhoneModelProps {
  onScreenClick?: () => void;
  interactiveScreen: boolean;
}

/**
 * Dimensionally accurate procedural Silver iPhone 17 Pro 3D model.
 * - Rear face (+Z at rotationY = 0) shows the full-width Pro horizontal camera plateau,
 *   triple sapphire camera array, LiDAR scanner, True Tone flash & frosted silver glass inset.
 * - Front face (-Z rotated around Y by 180° to face viewer) displays the rounded bezel,
 *   Dynamic Island, and UV-mapped high-resolution v_b_vlog Instagram screen texture.
 */
export function PhoneModel({ onScreenClick, interactiveScreen }: PhoneModelProps) {
  const [screenTex, setScreenTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    createInstagramScreenTexture().then((tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      loaded = tex;
      setScreenTex(tex);
    });
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, []);

  // Dimensions mimicking iPhone 17 Pro aspect ratio (~71.5mm × 149.6mm × 8.75mm)
  const W = 1.48;
  const H = 3.08;
  const D = 0.17;
  const R = 0.23;

  const { chassisGeom, backGlassGeom, plateauGeom, screenGeom } = useMemo(() => {
    const bodyShape = createRoundedShape(W, H, R);
    const chassis = new THREE.ExtrudeGeometry(bodyShape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.02,
      bevelSegments: 5,
      curveSegments: 24,
    });
    chassis.center();

    const glassShape = createRoundedShape(W - 0.11, H - 0.12, R - 0.04);
    const backGlass = new THREE.ShapeGeometry(glassShape, 24);

    // iPhone 17 Pro full-width horizontal rear camera plateau
    const platShape = createRoundedShape(W - 0.14, 0.94, 0.2);
    const plateau = new THREE.ExtrudeGeometry(platShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 4,
      curveSegments: 20,
    });
    plateau.center();

    const screen = createScreenGeometry(W - 0.1, H - 0.1, R - 0.05);

    return {
      chassisGeom: chassis,
      backGlassGeom: backGlass,
      plateauGeom: plateau,
      screenGeom: screen,
    };
  }, []);

  useEffect(() => {
    return () => {
      chassisGeom.dispose();
      backGlassGeom.dispose();
      plateauGeom.dispose();
      screenGeom.dispose();
    };
  }, [chassisGeom, backGlassGeom, plateauGeom, screenGeom]);

  const lensPositions: [number, number][] = [
    [-0.36, 0.18], // Main 48MP Wide
    [-0.36, -0.22], // Ultra Wide
    [0.02, -0.02], // Telephoto
  ];

  return (
    <group>
      {/* Brushed silver aluminum/titanium chassis */}
      <mesh geometry={chassisGeom} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#DCDDE0"
          metalness={0.86}
          roughness={0.26}
          clearcoat={0.25}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* REAR (+Z faces viewer at rotationY = 0) */}
      <group position={[0, 0, D / 2 + 0.0245]}>
        {/* Matte frosted silver-white rear glass */}
        <mesh geometry={backGlassGeom}>
          <meshPhysicalMaterial
            color="#E8E9EC"
            metalness={0.14}
            roughness={0.42}
            clearcoat={0.5}
            clearcoatRoughness={0.22}
          />
        </mesh>

        {/* Subtle geometric Apple-inspired studio emblem silhouette (clean ring mark) */}
        <mesh position={[0, -0.05, 0.002]}>
          <circleGeometry args={[0.16, 48]} />
          <meshStandardMaterial color="#C8CAD0" metalness={0.75} roughness={0.28} />
        </mesh>

        {/* Signature iPhone 17 Pro full-width horizontal camera plateau */}
        <group position={[0, H / 2 - 0.56, 0.045]}>
          <mesh geometry={plateauGeom} castShadow>
            <meshPhysicalMaterial
              color="#D4D6DA"
              metalness={0.68}
              roughness={0.22}
              clearcoat={0.65}
              clearcoatRoughness={0.15}
            />
          </mesh>

          {/* Triple Pro camera array */}
          {lensPositions.map(([lx, ly], idx) => (
            <group key={idx} position={[lx, ly, 0.052]}>
              {/* Outer metallic lens ring */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.165, 0.175, 0.042, 36]} />
                <meshStandardMaterial color="#C4C6CB" metalness={0.95} roughness={0.16} />
              </mesh>
              {/* Dark recessed barrel */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.008]}>
                <cylinderGeometry args={[0.135, 0.135, 0.036, 36]} />
                <meshStandardMaterial color="#0A0A0D" metalness={0.4} roughness={0.2} />
              </mesh>
              {/* Sapphire crystal glass lens */}
              <mesh position={[0, 0, 0.028]}>
                <circleGeometry args={[0.125, 36]} />
                <meshPhysicalMaterial
                  color="#0D1626"
                  metalness={0.9}
                  roughness={0.05}
                  clearcoat={1}
                  clearcoatRoughness={0.04}
                />
              </mesh>
              {/* Inner optical element reflection */}
              <mesh position={[0, 0, 0.03]}>
                <circleGeometry args={[0.052, 24]} />
                <meshStandardMaterial color="#1A2C4A" metalness={0.95} roughness={0.08} />
              </mesh>
            </group>
          ))}

          {/* True Tone Flash (top right of plateau) */}
          <mesh position={[0.45, 0.22, 0.056]}>
            <circleGeometry args={[0.068, 28]} />
            <meshStandardMaterial color="#F5EDD2" metalness={0.15} roughness={0.3} emissive="#FFEEC2" emissiveIntensity={0.2} />
          </mesh>

          {/* LiDAR Scanner (bottom right of plateau) */}
          <mesh position={[0.45, -0.2, 0.056]}>
            <circleGeometry args={[0.062, 28]} />
            <meshStandardMaterial color="#141418" metalness={0.6} roughness={0.18} />
          </mesh>
        </group>
      </group>

      {/* FRONT (-Z faces viewer when rotated 180° around Y) */}
      <group position={[0, 0, -(D / 2 + 0.025)]} rotation={[0, Math.PI, 0]}>
        {/* Deep black glass front bezel */}
        <mesh geometry={createScreenGeometry(W - 0.04, H - 0.04, R - 0.02)}>
          <meshPhysicalMaterial
            color="#040404"
            metalness={0.15}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* Active high-res Instagram profile screen */}
        <mesh
          geometry={screenGeom}
          position={[0, 0, 0.004]}
          onClick={(e) => {
            if (!interactiveScreen) return;
            e.stopPropagation();
            onScreenClick?.();
          }}
          onPointerOver={() => {
            if (interactiveScreen) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          {screenTex ? (
            <meshStandardMaterial
              map={screenTex}
              emissiveMap={screenTex}
              emissive="#FFFFFF"
              emissiveIntensity={0.32}
              roughness={0.14}
              metalness={0.05}
            />
          ) : (
            <meshStandardMaterial color="#0A0A0A" roughness={0.2} />
          )}
        </mesh>

        {/* Dynamic Island cutout */}
        <mesh position={[0, H / 2 - 0.21, 0.008]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.042, 0.27, 8, 16]} />
          <meshStandardMaterial color="#030303" roughness={0.1} metalness={0.2} />
        </mesh>
      </group>

      {/* LEFT SIDE BUTTONS (Action + Volume Up/Down) */}
      <group position={[-(W / 2 + 0.024), 0, 0]}>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.025, 0.14, 0.055]} />
          <meshStandardMaterial color="#B8BBC2" metalness={0.95} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.025, 0.28, 0.055]} />
          <meshStandardMaterial color="#B8BBC2" metalness={0.95} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.025, 0.28, 0.055]} />
          <meshStandardMaterial color="#B8BBC2" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>

      {/* RIGHT SIDE BUTTONS (Power + Camera Control) */}
      <group position={[W / 2 + 0.024, 0, 0]}>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.025, 0.42, 0.055]} />
          <meshStandardMaterial color="#B8BBC2" metalness={0.95} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.58, 0]}>
          <boxGeometry args={[0.018, 0.34, 0.045]} />
          <meshStandardMaterial color="#9A9EA6" metalness={0.95} roughness={0.22} />
        </mesh>
      </group>

      {/* Bottom USB-C port detail */}
      <mesh position={[0, -(H / 2 + 0.022), 0]}>
        <boxGeometry args={[0.24, 0.02, 0.06]} />
        <meshStandardMaterial color="#1A1A1D" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}
