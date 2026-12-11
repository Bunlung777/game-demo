import React, { useEffect, useRef } from 'react';
import { drawGearPreview, drawHeroPaperDoll } from '../data/sprites';
import type { GearItem, GearSlot, HeroClass } from '../types/game';

export const GearIconCanvas: React.FC<{
  item: GearItem;
  size?: number;
  silhouette?: boolean;
}> = ({ item, size = 48, silhouette = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGearPreview(ctx, item, size, silhouette);
  }, [item, size, silhouette]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="pixel-icon-canvas"
      aria-hidden="true"
    />
  );
};

export const HeroPreviewCanvas: React.FC<{
  heroClass: HeroClass;
  equipped: Record<GearSlot, string | null>;
  size?: number;
}> = ({ heroClass, equipped, size = 128 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (now: number) => {
      const timeSec = now / 1000;
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = false;

      // Terraria grass/stone pedestal inside preview
      ctx.fillStyle = '#294d42';
      ctx.fillRect(14, size - 18, size - 28, 5);
      ctx.fillStyle = '#1b2b33';
      ctx.fillRect(14, size - 13, size - 28, 7);

      const scale = 2.4;
      const heroX = Math.floor((size - 32 * scale) / 2) - 2;
      const heroY = size - 16 - Math.round(32 * scale);
      const pose = Math.floor(timeSec * 2.4) % 2 === 0 ? 'idle0' : 'idle1';
      drawHeroPaperDoll(ctx, heroClass, equipped, heroX, heroY, scale, pose, timeSec, 0);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, heroClass, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="hero-preview-canvas"
      aria-label="ภาพตัวอย่างตัวละครสไตล์ Terraria และอุปกรณ์ 6 ช่องที่สวมใส่"
    />
  );
};
