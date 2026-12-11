import React, { useEffect, useRef } from 'react';
import { HERO_MAP } from '../data/heroes';
import {
  getHero64SpriteCanvas,
  getHero64SpritePngUrl,
  PIXEL_SPRITE_SIZE,
} from '../data/pixelArt64';
import { drawGearPreview } from '../data/sprites';
import type { GearItem, GearSlot, OwnedItem } from '../types/game';

/**
 * 64x64 Native Transparent PNG Anime Pixel Art Component
 * - Strictly Nearest-Neighbor scaled (image-rendering: pixelated)
 * - 1:1 square aspect ratio (zero stretching, zero anti-aliasing)
 */
export const HeroPortraitCanvas: React.FC<{
  heroId: string;
  visualTier?: number;
  equipped?: Record<GearSlot, string | null>;
  size?: number;
  className?: string;
  borderColor?: string;
  mode?: 'full' | 'bust';
}> = ({
  heroId,
  visualTier = 0,
  equipped,
  size = 64,
  className = 'hero-portrait-thumb',
  borderColor,
  mode,
}) => {
  const resolvedMode = mode ?? (size <= 36 ? 'bust' : 'full');
  const pngSrc = getHero64SpritePngUrl(heroId, visualTier, equipped ?? null, resolvedMode);
  const heroName = HERO_MAP[heroId]?.name ?? heroId;

  return (
    <img
      src={pngSrc}
      alt={heroName}
      width={size}
      height={size}
      draggable={false}
      className={`pixel-sprite-64 ${className}`}
      style={{
        width: size,
        height: size,
        borderColor,
      }}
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

/**
 * Animated 64x64 Native Pixel Art Hero Showcase Canvas
 * - Exact 64x64 native backing buffer (zero anti-aliasing)
 * - Nearest-Neighbor scaled to display size (1x=64px, 2x=128px)
 */
export const HeroPreviewCanvas: React.FC<{
  heroId: string;
  visualTier: number;
  equipped: Record<GearSlot, string | null>;
  ownedItems?: Record<string, OwnedItem>;
  size?: number;
  transparentBg?: boolean;
}> = ({ heroId, visualTier, equipped, size = 128, transparentBg = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastPose: 'idle0' | 'idle1' | null = null;
    const render = (now: number) => {
      const pose: 'idle0' | 'idle1' = Math.floor((now / 1000) * 2.4) % 2 === 0 ? 'idle0' : 'idle1';
      if (pose !== lastPose) {
        lastPose = pose;
        ctx.clearRect(0, 0, PIXEL_SPRITE_SIZE, PIXEL_SPRITE_SIZE);
        ctx.imageSmoothingEnabled = false;

        if (!transparentBg) {
          // Crisp integer pixel shadow pedestal under boots
          ctx.fillStyle = 'rgba(12, 9, 24, 0.72)';
          ctx.fillRect(18, 57, 26, 4);
          ctx.fillRect(21, 56, 20, 6);
        }

        const sprite64 = getHero64SpriteCanvas(heroId, visualTier, equipped, pose);
        ctx.drawImage(sprite64, 0, 0, PIXEL_SPRITE_SIZE, PIXEL_SPRITE_SIZE);
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, heroId, transparentBg, visualTier]);

  return (
    <canvas
      ref={ref}
      width={PIXEL_SPRITE_SIZE}
      height={PIXEL_SPRITE_SIZE}
      className={transparentBg ? 'hero-preview-canvas-transparent pixel-sprite-64' : 'hero-preview-canvas pixel-sprite-64'}
      style={{ width: size, height: size }}
      aria-label="ภาพตัวอย่างฮีโร่ Pixel Art 64x64"
    />
  );
};
