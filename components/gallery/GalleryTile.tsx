"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { GalleryProjectItem } from "@/data/projects";
import {
  GALLERY_FRAGMENT_SHADER,
  GALLERY_VERTEX_SHADER,
} from "@/shaders/galleryShaders";
import type { GalleryResponsiveConfig } from "./GalleryConfig";
import { soundEngine } from "@/hooks/useSound";

interface GalleryTileProps {
  item: GalleryProjectItem;
  col: number;
  row: number;
  columns: number;
  tileW: number;
  tileH: number;
  gapX: number;
  gapY: number;
  config: GalleryResponsiveConfig;
  scrollYRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelect: (item: GalleryProjectItem) => void;
  enableVideo: boolean;
}

export function GalleryTile({
  item,
  col,
  row,
  columns,
  tileW,
  tileH,
  gapX,
  gapY,
  config,
  scrollYRef,
  velocityRef,
  mouseRef,
  onSelect,
  enableVideo,
}: GalleryTileProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const hoverTargetRef = useRef(0);
  const hoverRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoTexRef = useRef<THREE.VideoTexture | null>(null);
  const posterTexRef = useRef<THREE.Texture | null>(null);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: null as THREE.Texture | null },
      uImageRes: { value: new THREE.Vector2(1080, 1920) },
      uPlaneRes: { value: new THREE.Vector2(tileW, tileH) },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
      uCurvature: { value: config.horizontalCurve },
      uVerticalCurve: { value: config.verticalCurve },
      uBarrel: { value: config.barrelDistortion },
      uChromatic: { value: config.chromaticAberration },
      uMouseX: { value: 0 },
      uMouseY: { value: 0 },
      uViewportAspect: { value: 1.77 },
      uReady: { value: 0 },
    }),
    // Only re-create base uniform dict when tile geometry dimensions change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tileW, tileH]
  );

  // Load reliable poster thumbnail first
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(item.thumbnail, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      posterTexRef.current = tex;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;

      const mat = matRef.current;
      if (mat && !videoTexRef.current) {
        mat.uniforms.uTexture.value = tex;
        const img = tex.image as { width?: number; height?: number } | undefined;
        mat.uniforms.uImageRes.value.set(img?.width || 1080, img?.height || 1920);
        mat.uniforms.uReady.value = 1;
        mat.needsUpdate = true;
      }
    });

    return () => {
      active = false;
      posterTexRef.current?.dispose();
      posterTexRef.current = null;
    };
  }, [item.thumbnail]);

  // Activate live muted looping VideoTexture strictly within decoder budget
  useEffect(() => {
    if (!enableVideo) return;
    let active = true;
    const matNode = matRef.current;
    const video = document.createElement("video");
    video.src = item.videoUrl;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    videoRef.current = video;

    const handleCanPlay = () => {
      if (!active) return;
      const vTex = new THREE.VideoTexture(video);
      vTex.colorSpace = THREE.SRGBColorSpace;
      vTex.minFilter = THREE.LinearFilter;
      vTex.magFilter = THREE.LinearFilter;
      vTex.generateMipmaps = false;
      videoTexRef.current = vTex;

      if (matNode) {
        matNode.uniforms.uTexture.value = vTex;
        matNode.uniforms.uImageRes.value.set(
          video.videoWidth || 1080,
          video.videoHeight || 1920
        );
        matNode.uniforms.uReady.value = 1;
      }
      video.play().catch(() => {});
    };

    video.addEventListener("canplay", handleCanPlay, { once: true });
    video.load();

    return () => {
      active = false;
      video.removeEventListener("canplay", handleCanPlay);
      video.pause();
      video.src = "";
      video.load();
      videoTexRef.current?.dispose();
      videoTexRef.current = null;
      videoRef.current = null;

      if (matNode && posterTexRef.current) {
        matNode.uniforms.uTexture.value = posterTexRef.current;
      }
    };
  }, [enableVideo, item.videoUrl]);

  const baseX = (col - (columns - 1) / 2) * (tileW + gapX);
  const baseY = -(row * (tileH + gapY));

  useFrame(({ size }, delta) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const dt = Math.min(delta, 0.05);
    const y = baseY + scrollYRef.current;

    mesh.position.set(baseX, y, 0);

    hoverRef.current = THREE.MathUtils.lerp(
      hoverRef.current,
      hoverTargetRef.current,
      1 - Math.exp(-10 * dt)
    );

    mat.uniforms.uHover.value = hoverRef.current;
    mat.uniforms.uVelocity.value = velocityRef.current;
    mat.uniforms.uCurvature.value = config.horizontalCurve;
    mat.uniforms.uVerticalCurve.value = config.verticalCurve;
    mat.uniforms.uBarrel.value = config.barrelDistortion;
    mat.uniforms.uChromatic.value = config.chromaticAberration;
    mat.uniforms.uMouseX.value = THREE.MathUtils.lerp(
      mat.uniforms.uMouseX.value,
      mouseRef.current.x,
      1 - Math.exp(-6 * dt)
    );
    mat.uniforms.uMouseY.value = THREE.MathUtils.lerp(
      mat.uniforms.uMouseY.value,
      mouseRef.current.y,
      1 - Math.exp(-6 * dt)
    );
    mat.uniforms.uViewportAspect.value = size.width / Math.max(size.height, 1);

    // Pause offscreen videos gracefully
    const vid = videoRef.current;
    if (vid && videoTexRef.current) {
      const inView = Math.abs(y) < tileH * 2.5;
      if (inView && vid.paused) vid.play().catch(() => {});
      else if (!inView && !vid.paused) vid.pause();
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    e.stopPropagation();
    hoverTargetRef.current = 1;
    document.body.style.cursor = "pointer";
    soundEngine.playHover();
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    hoverTargetRef.current = 0;
    document.body.style.cursor = "";
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    soundEngine.playClick();
    onSelect(item);
  };

  return (
    <mesh
      ref={meshRef}
      position={[baseX, baseY, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      <planeGeometry args={[tileW, tileH, config.segments[0], config.segments[1]]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={GALLERY_VERTEX_SHADER}
        fragmentShader={GALLERY_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
