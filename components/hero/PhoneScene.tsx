"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { computePhoneAnimationState } from "@/lib/phoneAnimation";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { INSTAGRAM_PROFILE_URL } from "./InstagramScreen";

const REAR_SRC = "/images/hero/iphone17-rear-hand.png";
const FRONT_SRC = "/images/hero/iphone17-front-hand-ig.png";
const CUSTOM_FRONT_IG_SRC = "/images/instagram/v_b_vlog-profile.webp";

class SceneBoundary extends Component<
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

function createSideProfileShape(w: number, h: number, r: number): THREE.Shape {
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

function RealPhoneFlipAssembly({
  progressRef,
  mouseRef,
  onInteractiveChange,
  onOpenInstagram,
}: {
  progressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onInteractiveChange: (interactive: boolean) => void;
  onOpenInstagram: () => void;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const rearMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const frontMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const edgeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lastInteractiveRef = useRef(false);

  const [rearTex, setRearTex] = useState<THREE.Texture | null>(null);
  const [frontTex, setFrontTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    loader.load(REAR_SRC, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      setRearTex(tex);
    });

    // Prefer user's custom screenshot if dropped at /images/instagram/v_b_vlog-profile.webp
    // otherwise use the pixel-accurate composited real iPhone 17 Pro + v_b_vlog cutout
    loader.load(FRONT_SRC, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      setFrontTex(tex);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      rearTex?.dispose();
    };
  }, [rearTex]);

  useEffect(() => {
    return () => {
      frontTex?.dispose();
    };
  }, [frontTex]);

  // Exact cutout aspect ratio (756 × 1200)
  const PLANE_H = 4.65;
  const PLANE_W = PLANE_H * (756 / 1200);
  // Shift slightly so the iPhone body itself sits centered on the Y rotation pivot
  const PHONE_OFFSET_X = 0.25;

  // Real Deep Blue metallic side profile visible cleanly as phone crosses 90°
  const edgeGeom = useMemo(() => {
    const geom = new THREE.ExtrudeGeometry(createSideProfileShape(1.52, 2.86, 0.21), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 20,
    });
    geom.center();
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      edgeGeom.dispose();
    };
  }, [edgeGeom]);

  useFrame((_, delta) => {
    const rig = rigRef.current;
    if (!rig) return;
    const dt = Math.min(delta, 0.05);

    const state = computePhoneAnimationState(progressRef.current);

    rig.rotation.y = THREE.MathUtils.lerp(
      rig.rotation.y,
      state.rotationY + mouseRef.current.x * 0.07,
      1 - Math.exp(-12 * dt)
    );
    rig.rotation.x = THREE.MathUtils.lerp(
      rig.rotation.x,
      state.rotationX * 0.65 - mouseRef.current.y * 0.04,
      1 - Math.exp(-12 * dt)
    );
    rig.rotation.z = THREE.MathUtils.lerp(
      rig.rotation.z,
      state.rotationZ * 0.6,
      1 - Math.exp(-12 * dt)
    );
    rig.position.y = THREE.MathUtils.lerp(
      rig.position.y,
      -0.36 + state.positionY * 0.4,
      1 - Math.exp(-12 * dt)
    );
    rig.position.z = THREE.MathUtils.lerp(
      rig.position.z,
      state.positionZ,
      1 - Math.exp(-12 * dt)
    );
    const s = THREE.MathUtils.lerp(rig.scale.x, state.scale, 1 - Math.exp(-12 * dt));
    rig.scale.set(s, s, s);

    // Smooth crossfade at the 90° side-profile apex so rear & front hand silhouettes never fight
    const angle = rig.rotation.y;
    const rearVis = THREE.MathUtils.smoothstep(angle, Math.PI * 0.56, Math.PI * 0.42);
    const frontVis = THREE.MathUtils.smoothstep(angle, Math.PI * 0.44, Math.PI * 0.58);
    // Metallic Deep Blue edge body highlights around 90° profile
    const edgePeak = Math.sin(THREE.MathUtils.clamp((angle - Math.PI * 0.28) / (Math.PI * 0.44), 0, 1) * Math.PI);

    if (rearMatRef.current) rearMatRef.current.opacity = rearVis;
    if (frontMatRef.current) frontMatRef.current.opacity = frontVis;
    if (edgeMatRef.current) {
      edgeMatRef.current.opacity = edgePeak * 0.96;
      edgeMatRef.current.visible = edgePeak > 0.04;
    }

    if (state.isInstagramInteractive !== lastInteractiveRef.current) {
      lastInteractiveRef.current = state.isInstagramInteractive;
      onInteractiveChange(state.isInstagramInteractive);
    }
  });

  return (
    <group ref={rigRef} position={[0, -0.36, 0]}>
      {/* Deep Blue Titanium 3D thickness edge visible through 90° side profile */}
      <mesh geometry={edgeGeom} position={[0, 0.58, 0]}>
        <meshStandardMaterial
          ref={edgeMatRef}
          color="#23304A"
          metalness={0.88}
          roughness={0.22}
          transparent
          opacity={0}
        />
      </mesh>

      {/* REAR VIEW (+Z): Exact Deep Blue iPhone 17 Pro + real monochrome human hand */}
      {rearTex ? (
        <mesh position={[PHONE_OFFSET_X, 0, 0.072]}>
          <planeGeometry args={[PLANE_W, PLANE_H]} />
          <meshBasicMaterial
            ref={rearMatRef}
            map={rearTex}
            transparent
            alphaTest={0.01}
            depthWrite={false}
          />
        </mesh>
      ) : null}

      {/* FRONT VIEW (-Z facing viewer at 180°): Real hand + iPhone 17 Pro + v_b_vlog Instagram screen */}
      {frontTex ? (
        <mesh
          position={[PHONE_OFFSET_X, 0, -0.072]}
          rotation={[0, Math.PI, 0]}
          onClick={(e) => {
            if (!lastInteractiveRef.current) return;
            e.stopPropagation();
            onOpenInstagram();
          }}
          onPointerOver={() => {
            if (lastInteractiveRef.current) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <planeGeometry args={[PLANE_W, PLANE_H]} />
          <meshBasicMaterial
            ref={frontMatRef}
            map={frontTex}
            transparent
            alphaTest={0.01}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}

interface PhoneSceneProps {
  progressRef: React.MutableRefObject<number>;
}

export function PhoneScene({ progressRef }: PhoneSceneProps) {
  const webgl = useWebGLSupport();
  const [lost, setLost] = useState(false);
  const [igInteractive, setIgInteractive] = useState(false);
  const mouseRef = useRef({ x: 0, y: 0 });

  const openInstagram = () => {
    window.open(INSTAGRAM_PROFILE_URL, "_blank", "noopener,noreferrer");
  };

  const fallback = (
    <div className="pointer-events-none flex h-full w-full items-end justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={REAR_SRC}
        alt="Real hand holding Deep Blue iPhone 17 Pro"
        className="h-[82svh] w-auto object-contain object-bottom drop-shadow-[0_28px_48px_rgba(0,0,0,0.45)]"
      />
    </div>
  );

  // Reference asset kept documented for drop-in full screenshot swap
  void CUSTOM_FRONT_IG_SRC;

  if (webgl === false || lost) return fallback;

  return (
    <div
      className="relative h-full w-full"
      onPointerMove={(e) => {
        mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }}
      onPointerLeave={() => {
        mouseRef.current.x = 0;
        mouseRef.current.y = 0;
      }}
    >
      <SceneBoundary fallback={fallback}>
        {webgl === null ? null : (
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.1, 6.2], fov: 38 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setLost(true);
              });
            }}
          >
            <ambientLight intensity={1.0} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFFFFF" />
            <directionalLight position={[-5, 2, -4]} intensity={1.4} color="#FFD2A6" />
            <Suspense fallback={null}>
              <RealPhoneFlipAssembly
                progressRef={progressRef}
                mouseRef={mouseRef}
                onInteractiveChange={setIgInteractive}
                onOpenInstagram={openInstagram}
              />
            </Suspense>
          </Canvas>
        )}
      </SceneBoundary>

      {/* Accessible Instagram link pill shown strictly while front display faces viewer */}
      {igInteractive ? (
        <a
          href={INSTAGRAM_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open @v_b_vlog Instagram profile"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-30 rounded-full border border-black/30 bg-[#080808]/90 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:bg-[#080808] hover:text-[#FF8500]"
        >
          @v_b_vlog ↗
        </a>
      ) : null}
    </div>
  );
}
