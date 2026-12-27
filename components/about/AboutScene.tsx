"use client";

import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { getPerformanceSettings } from "@/lib/responsive/performanceConfig";
import { FilmStrip } from "./FilmStrip";
import { AboutPortrait } from "./AboutPortrait";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function AboutCameraRig({
  progressRef,
  mouseRef,
}: {
  progressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { size } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = progressRef.current;
    const aspect = size.width / Math.max(size.height, 1);

    // Dynamic camera distance so portrait + 3D filmstrip fit cleanly from 320px portrait to 3440px ultrawide
    const portraitBoost = aspect < 0.7 ? 2.1 : aspect < 1.0 ? 1.1 : aspect > 2.2 ? -0.45 : 0;
    const midPush = THREE.MathUtils.smoothstep(p, 0.15, 0.48);
    const exitPull = THREE.MathUtils.smoothstep(p, 0.82, 1.0);

    const baseStartZ = 6.4 + portraitBoost;
    const baseMidZ = 5.2 + portraitBoost * 0.9;
    const targetZ = THREE.MathUtils.lerp(baseStartZ, baseMidZ, midPush) + exitPull * 1.4;
    const targetX = mouseRef.current.x * (size.width >= 1024 ? 0.18 : 0.06);
    const targetY = mouseRef.current.y * (size.width >= 1024 ? 0.1 : 0.04);

    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, 1 - Math.exp(-5 * dt));
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, 1 - Math.exp(-5 * dt));
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, 1 - Math.exp(-5 * dt));
    cam.lookAt(0, 0, 0);
  });

  return null;
}

interface AboutSceneProps {
  progressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  active: boolean;
}

export function AboutScene({
  progressRef,
  velocityRef,
  mouseRef,
  active,
}: AboutSceneProps) {
  const webgl = useWebGLSupport();
  const tier = usePerformanceTier();
  const [lost, setLost] = useState(false);
  const [layout, setLayout] = useState({
    isMobile: false,
    isCompact: false,
    dpr: [1, 1.5] as [number, number],
  });

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      setLayout({
        isMobile: w < 768,
        isCompact: w < 1024,
        dpr: getPerformanceSettings(tier, w).dpr,
      });
    };
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, [tier]);

  if (webgl === false || lost || webgl === null) {
    return null;
  }

  return (
    <Boundary fallback={null}>
      <Canvas
        dpr={layout.dpr}
        frameloop={active ? "always" : "demand"}
        camera={{ position: [0, 0, 6.4], fov: 40, near: 0.1, far: 40 }}
        gl={{ antialias: tier !== "low", alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setLost(true);
          });
        }}
      >
        <ambientLight intensity={0.9} />
        <pointLight position={[0, 1.5, -2.5]} intensity={4.5} color="#FF6500" />
        <AboutCameraRig progressRef={progressRef} mouseRef={mouseRef} />
        <Suspense fallback={null}>
          <AboutPortrait
            progressRef={progressRef}
            mouseRef={mouseRef}
            isMobile={layout.isCompact}
            tier={tier}
          />
          <FilmStrip
            progressRef={progressRef}
            velocityRef={velocityRef}
            isMobile={layout.isCompact}
            tier={tier}
          />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
