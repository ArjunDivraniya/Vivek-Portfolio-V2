"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { GalleryProjectItem } from "@/data/projects";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { getPerformanceSettings } from "@/lib/responsive/performanceConfig";
import { GALLERY_CONFIG } from "./GalleryConfig";
import { GalleryScene } from "./GalleryScene";
import { GalleryFallback } from "./GalleryFallback";

class Boundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface GalleryCanvasProps {
  progressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  onSelect: (item: GalleryProjectItem) => void;
  active: boolean;
}

export function GalleryCanvas({
  progressRef,
  velocityRef,
  onSelect,
  active,
}: GalleryCanvasProps) {
  const webgl = useWebGLSupport();
  const tier = usePerformanceTier();
  const [lost, setLost] = useState(false);
  const [dpr, setDpr] = useState<[number, number]>([1, 1.5]);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const update = () => {
      setDpr(getPerformanceSettings(tier, window.innerWidth).dpr);
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, [tier]);

  const fallback = <GalleryFallback onSelect={onSelect} />;

  if (webgl === false || lost) {
    return (
      <div className="flex h-full w-full items-center justify-center overflow-y-auto bg-[#050505] py-16">
        {fallback}
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full bg-[#050505]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      }}
      onPointerLeave={() => {
        mouseRef.current.x = 0;
        mouseRef.current.y = 0;
      }}
    >
      <Boundary fallback={fallback}>
        {webgl === null ? null : (
          <Canvas
            dpr={dpr}
            frameloop={active ? "always" : "demand"}
            camera={{
              position: [0, 0, GALLERY_CONFIG.cameraZ],
              fov: GALLERY_CONFIG.cameraFov,
              near: 0.1,
              far: 40,
            }}
            gl={{
              antialias: tier !== "low",
              alpha: false,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.setClearColor("#050505", 1);
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <GalleryScene
                progressRef={progressRef}
                velocityRef={velocityRef}
                mouseRef={mouseRef}
                onSelect={onSelect}
                tier={tier}
              />
            </Suspense>
          </Canvas>
        )}
      </Boundary>
    </div>
  );
}
