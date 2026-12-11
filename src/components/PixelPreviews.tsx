import React, { useEffect, useRef } from 'react';
import { drawGearPreview, drawHeroPaperDoll } from '../data/sprites';
import type { GearItem, GearSlot, OwnedItem } from '../types/game';
import { AnimePortraitSvg } from './AnimePortraitSvg';

export const HeroPortraitCanvas: React.FC<{
  heroId: string;
  visualTier?: number;
  equipped?: Record<GearSlot, string | null>;
  size?: number;
  className?: string;
  borderColor?: string;
}> = ({
  heroId,
  size = 34,
  className = 'hero-portrait-thumb',
  borderColor,
}) => {
  return (
    <AnimePortraitSvg
      heroId={heroId}
      size={size}
      className={className}
      borderColor={borderColor}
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
  transparentBg?: boolean;
}> = ({ heroId, visualTier, equipped, ownedItems, size = 128, transparentBg = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (now: number) => {
      const timeSec = now / 1000;
      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = true;

      if (!transparentBg) {
        // Ground pedestal glow
        ctx.fillStyle = 'rgba(20, 16, 40, 0.72)';
        ctx.beginPath();
        ctx.ellipse(size / 2, size - 13, size * 0.34, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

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
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, heroId, ownedItems, size, transparentBg, visualTier]);

  return (
    <canvas
      ref={ref}
      width={size * 2}
      height={size * 2}
      className={transparentBg ? 'hero-preview-canvas-transparent' : 'hero-preview-canvas'}
      style={{ width: size, height: size, imageRendering: 'auto' }}
      aria-label="ภาพตัวอย่างฮีโร่และรูปลักษณ์ขั้นวิวัฒนาการ"
    />
  );
};
