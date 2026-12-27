"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GALLERY_WALL_ITEMS, type GalleryProjectItem } from "@/data/projects";
import type { PerformanceTier } from "@/lib/responsive/performanceConfig";
import { GALLERY_CONFIG, getGalleryResponsiveConfig } from "./GalleryConfig";
import { GalleryTile } from "./GalleryTile";

interface GallerySceneProps {
  progressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelect: (item: GalleryProjectItem) => void;
  tier: PerformanceTier;
}

export function GalleryScene({
  progressRef,
  velocityRef,
  mouseRef,
  onSelect,
  tier,
}: GallerySceneProps) {
  const { viewport, size } = useThree();
  const initializedRef = useRef(false);
  const scrollYRef = useRef(0);
  const smoothedVelRef = useRef(0);

  const cfg = useMemo(
    () => getGalleryResponsiveConfig(size.width, size.height, tier),
    [size.width, size.height, tier]
  );

  const { columns, gapX, gapY, wallOverscan } = cfg;
  const rows = Math.ceil(GALLERY_WALL_ITEMS.length / columns);

  // Fill viewport width with slight controlled overscan so curved edges never expose empty sides
  const wallWidth = viewport.width * wallOverscan;
  const tileW = (wallWidth - gapX * (columns - 1)) / columns;

  // Strict unwarped 9:16 portrait tile geometry
  const tileH = tileW / GALLERY_CONFIG.tileAspect;

  const totalHeight = rows * (tileH + gapY) - gapY;

  // Start with Row 0 flush at top immediately behind the curved orange rim (zero empty void)
  // End cleanly with the final row flush against the bottom exiting curve.
  const startY = viewport.height * 0.5 - tileH * 0.42;
  const endY = Math.max(startY, totalHeight - viewport.height * 0.5 - tileH * 0.48);

  // Spread live video decoding across staggered rows along the center columns
  const videoEnabledIndices = useMemo(() => {
    const budget = cfg.maxActiveVideos;
    const centerCol = Math.floor(columns / 2);
    const chosen = new Set<number>();
    const step = Math.max(1, Math.floor(rows / Math.max(1, budget)));
    for (let r = 0; r < rows && chosen.size < budget; r += step) {
      const colOffset =
        chosen.size % 2 === 0 ? 0 : Math.min(1, columns - 1 - centerCol);
      const idx = r * columns + centerCol + colOffset;
      if (idx < GALLERY_WALL_ITEMS.length) chosen.add(idx);
    }
    return chosen;
  }, [cfg.maxActiveVideos, columns, rows]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const clampedP = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const targetY = THREE.MathUtils.lerp(startY, endY, clampedP);

    if (!initializedRef.current) {
      scrollYRef.current = targetY;
      initializedRef.current = true;
    } else {
      scrollYRef.current = THREE.MathUtils.lerp(
        scrollYRef.current,
        targetY,
        1 - Math.exp(-12 * dt)
      );
    }

    smoothedVelRef.current = THREE.MathUtils.lerp(
      smoothedVelRef.current,
      velocityRef.current,
      1 - Math.exp(-8 * dt)
    );
  });

  return (
    <group>
      {GALLERY_WALL_ITEMS.map((item, idx) => {
        const col = idx % columns;
        const row = Math.floor(idx / columns);
        return (
          <GalleryTile
            key={`${item.id}-${idx}-${columns}`}
            item={item}
            col={col}
            row={row}
            columns={columns}
            tileW={tileW}
            tileH={tileH}
            gapX={gapX}
            gapY={gapY}
            config={cfg}
            scrollYRef={scrollYRef}
            velocityRef={smoothedVelRef}
            mouseRef={mouseRef}
            onSelect={onSelect}
            enableVideo={videoEnabledIndices.has(idx)}
          />
        );
      })}
    </group>
  );
}
