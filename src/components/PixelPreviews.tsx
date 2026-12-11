import React, { useEffect, useRef } from 'react';
import { drawGearPreview, drawHeroPaperDoll, drawHeroPortrait } from '../data/sprites';
import type { GearItem, GearSlot, OwnedItem } from '../types/game';

export const HeroPortraitCanvas: React.FC<{
  heroId: string;
  visualTier?: number;
  equipped?: Record<GearSlot, string | null>;
  size?: number;
  className?: string;
  borderColor?: string;
}> = ({
  heroId,
  visualTier = 0,
  equipped = { weapon: null, offhand: null, hat: null, armor: null, wings: null },
  size = 34,
  className = 'hero-portrait-thumb',
  borderColor,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawHeroPortrait(ctx, heroId, visualTier, equipped, size);
  }, [heroId, visualTier, equipped, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={className}
      style={borderColor ? { borderColor } : undefined}
      aria-hidden="true"
    />
  );
};

export const GearIconCanvas: React.FC<{
  item: GearItem;
  size?: number;
  silhouette?: boolean;
  visualTier?: number;
}> = ({ item, size = 48, silhouette = false, visualTier = 0 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGearPreview(ctx, item, size, silhouette, visualTier);
  }, [item, size, silhouette, visualTier]);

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
  heroId: string;
  visualTier: number;
  equipped: Record<GearSlot, string | null>;
  ownedItems?: Record<string, OwnedItem>;
  size?: number;
}> = ({ heroId, visualTier, equipped, ownedItems, size = 128 }) => {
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

      ctx.fillStyle = '#294d42';
      ctx.fillRect(14, size - 18, size - 28, 5);
      ctx.fillStyle = '#1b2b33';
      ctx.fillRect(14, size - 13, size - 28, 7);

      const scale = (size / 128) * 2.45;
      const heroX = Math.floor((size - 32 * scale) / 2) - 2;
      const heroY = size - 16 - Math.round(32 * scale);
      const pose = Math.floor(timeSec * 2.4) % 2 === 0 ? 'idle0' : 'idle1';
      drawHeroPaperDoll(
        ctx,
        heroId,
        visualTier,
        equipped,
        ownedItems,
        heroX,
        heroY,
        scale,
        pose,
        timeSec,
        0
      );
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, heroId, ownedItems, size, visualTier]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="hero-preview-canvas"
      aria-label="ภาพตัวอย่างฮีโร่และรูปลักษณ์ขั้นวิวัฒนาการ"
    />
  );
};
