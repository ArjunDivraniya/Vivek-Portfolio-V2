"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ABOUT_CONFIG } from "@/data/about";
import type { PerformanceTier } from "@/lib/responsive/performanceConfig";
import { getPerformanceSettings } from "@/lib/responsive/performanceConfig";
import {
  FILMSTRIP_FRAGMENT_SHADER,
  FILMSTRIP_VERTEX_SHADER,
} from "@/shaders/filmstripShaders";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates a crisp repeating 35mm photographic filmstrip texture atlas
 * with matte black celluloid, sprocket holes along top & bottom borders,
 * subtle frame numbers, and Vivek Bhatt's genuine portfolio images.
 */
async function buildFilmstripAtlas(): Promise<THREE.CanvasTexture> {
  const frames = ABOUT_CONFIG.filmstripImages;
  const frameW = 240;
  const H = 260;
  const W = frames.length * frameW;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Matte black film celluloid
  ctx.fillStyle = "#09090B";
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal tracks
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fillRect(0, 32, W, 1);
  ctx.fillRect(0, H - 33, W, 1);

  const loaded = await Promise.all(frames.map((src) => loadImage(src)));

  frames.forEach((_, idx) => {
    const x0 = idx * frameW;

    // Sprocket perforations along top and bottom
    ctx.fillStyle = "#020202";
    for (let s = 0; s < 5; s++) {
      const sx = x0 + 16 + s * 46;
      // Top sprocket
      ctx.beginPath();
      ctx.roundRect(sx, 10, 22, 15, 4);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 133, 0, 0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Bottom sprocket
      ctx.beginPath();
      ctx.roundRect(sx, H - 25, 22, 15, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Subtle film edge code label
    ctx.fillStyle = "rgba(255, 157, 77, 0.55)";
    ctx.font = "600 9px monospace";
    ctx.fillText(`VB ${String(idx + 1).padStart(2, "0")}A`, x0 + 12, H - 38);

    // Frame image window
    const img = loaded[idx];
    const fx = x0 + 10;
    const fy = 38;
    const fw = frameW - 20;
    const fh = H - 84;

    ctx.fillStyle = "#151517";
    ctx.fillRect(fx, fy, fw, fh);

    if (img) {
      const ia = img.width / Math.max(img.height, 1);
      const ba = fw / fh;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (ia > ba) {
        sw = img.height * ba;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / ba;
        sy = (img.height - sh) * 0.16;
      }
      ctx.drawImage(img, sx, sy, sw, sh, fx, fy, fw, fh);
    }

    // Crisp hairline divider
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    ctx.strokeRect(fx, fy, fw, fh);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a closed curved 3D ribbon BufferGeometry following a CatmullRomCurve3
 * that sweeps behind the portrait on the upper/left sides and curves forward
 * across the lower foreground without obstructing the face.
 */
function buildRibbonGeometry(
  rx: number,
  rz: number,
  ribbonH: number,
  segments = 160
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const count = 24;
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * rz;
    // Lower arc dips forward across the torso; back arc lifts cleanly behind shoulders
    const y = Math.sin(t) > 0 ? -0.92 + Math.cos(t) * 0.28 : 0.42 + Math.sin(t) * 0.35;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.5);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const halfH = ribbonH * 0.5;

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const pt = curve.getPointAt(u % 1);
    const tangent = curve.getTangentAt(u % 1).normalize();
    const outNormal = new THREE.Vector3().crossVectors(tangent, up).normalize();
    // Slight inward tilt so viewer can read frames clearly along the curved arc
    const tiltedUp = new THREE.Vector3()
      .copy(up)
      .addScaledVector(outNormal, -0.14)
      .normalize();

    const topPt = pt.clone().addScaledVector(tiltedUp, halfH);
    const botPt = pt.clone().addScaledVector(tiltedUp, -halfH);

    positions.push(botPt.x, botPt.y, botPt.z);
    positions.push(topPt.x, topPt.y, topPt.z);

    normals.push(outNormal.x, outNormal.y, outNormal.z);
    normals.push(outNormal.x, outNormal.y, outNormal.z);

    uvs.push(u * 2.0, 0);
    uvs.push(u * 2.0, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

interface FilmStripProps {
  progressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  isMobile: boolean;
  tier?: PerformanceTier;
}

export function FilmStrip({
  progressRef,
  velocityRef,
  isMobile,
  tier = "medium",
}: FilmStripProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const hoverTargetRef = useRef(0);
  const hoverRef = useRef(0);

  const segments = getPerformanceSettings(tier, isMobile ? 440 : 1440).filmstripSegments;

  const geometry = useMemo(
    () =>
      buildRibbonGeometry(
        isMobile ? 2.15 : ABOUT_CONFIG.scene.filmRadiusX,
        isMobile ? 1.45 : ABOUT_CONFIG.scene.filmRadiusZ,
        isMobile ? 0.58 : ABOUT_CONFIG.scene.filmWidth,
        segments
      ),
    [isMobile, segments]
  );

  const uniforms = useMemo(
    () => ({
      uAtlas: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uVelocity: { value: 0 },
      uWaveStrength: { value: ABOUT_CONFIG.scene.waveStrength },
      uScrollOffset: { value: 0 },
      uOpacity: { value: 0 },
      uHover: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    let active = true;
    let tex: THREE.CanvasTexture | null = null;
    buildFilmstripAtlas().then((loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      tex = loaded;
      const mat = matRef.current;
      if (mat) {
        mat.uniforms.uAtlas.value = loaded;
        mat.needsUpdate = true;
      }
    });
    return () => {
      active = false;
      tex?.dispose();
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }, delta) => {
    const mat = matRef.current;
    const grp = groupRef.current;
    if (!mat || !grp) return;

    const dt = Math.min(delta, 0.05);
    const p = progressRef.current;

    // Visible right from frame 0, orbiting smoothly around the portrait, pulling away at Contact exit
    const enterOp = THREE.MathUtils.lerp(0.88, 1.0, THREE.MathUtils.smoothstep(p, 0.0, 0.16));
    const exitOp = 1 - THREE.MathUtils.smoothstep(p, 0.84, 0.96);
    const targetOp = enterOp * exitOp;

    // Shift smoothly behind portrait on left during Biography stage (36%->56%)
    const bioShift = THREE.MathUtils.smoothstep(p, 0.36, 0.56);
    const targetX = isMobile ? 0 : THREE.MathUtils.lerp(0, -1.55, bioShift);
    const targetY = isMobile ? 0.48 : 0;
    const targetZ = THREE.MathUtils.lerp(0, -0.9, bioShift) - THREE.MathUtils.smoothstep(p, 0.82, 0.98) * 1.8;
    const targetScale = THREE.MathUtils.lerp(0.94, 1.0, THREE.MathUtils.smoothstep(p, 0, 0.2)) * THREE.MathUtils.lerp(1.0, 0.78, bioShift * 0.45);

    grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, 1 - Math.exp(-8 * dt));
    grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, 1 - Math.exp(-8 * dt));
    grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, 1 - Math.exp(-8 * dt));
    grp.rotation.y = THREE.MathUtils.lerp(
      grp.rotation.y,
      p * Math.PI * 1.35 + clock.getElapsedTime() * 0.05,
      1 - Math.exp(-6 * dt)
    );
    const s = THREE.MathUtils.lerp(grp.scale.x, targetScale, 1 - Math.exp(-8 * dt));
    grp.scale.set(s, s, s);

    hoverRef.current = THREE.MathUtils.lerp(hoverRef.current, hoverTargetRef.current, 1 - Math.exp(-10 * dt));

    mat.uniforms.uTime.value = clock.getElapsedTime();
    mat.uniforms.uProgress.value = p;
    mat.uniforms.uVelocity.value = velocityRef.current;
    mat.uniforms.uScrollOffset.value = p * 0.85 + clock.getElapsedTime() * 0.012;
    mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(mat.uniforms.uOpacity.value, targetOp, 1 - Math.exp(-8 * dt));
    mat.uniforms.uHover.value = hoverRef.current;
  });

  return (
    <group ref={groupRef}>
      <mesh
        geometry={geometry}
        onPointerOver={() => { hoverTargetRef.current = 1; }}
        onPointerOut={() => { hoverTargetRef.current = 0; }}
      >
        <shaderMaterial
          ref={matRef}
          vertexShader={FILMSTRIP_VERTEX_SHADER}
          fragmentShader={FILMSTRIP_FRAGMENT_SHADER}
          uniforms={uniforms}
          side={THREE.DoubleSide}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
