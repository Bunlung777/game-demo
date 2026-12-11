import React, { useEffect, useRef } from 'react';
import { HERO_MAP } from '../data/heroes';
import {
  FULLBODY_H,
  FULLBODY_W,
  getAnimeFullBodyCanvas,
  getAnimePortraitPngUrl,
} from '../data/pixelArtPremium';
import { drawGearPreview } from '../data/sprites';
import type { GearItem, GearSlot, OwnedItem } from '../types/game';

/**
 * 96x96 Premium Anime Pixel Portrait (1:1 Nearest-Neighbor PNG)
 * Used in Gacha Banners, 10x Cards, Roster, Codex, Cut-Ins & Battle HUD.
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
  size = 64,
  className = 'hero-portrait-thumb',
  borderColor,
}) => {
  const pngSrc = getAnimePortraitPngUrl(heroId, visualTier);
  const heroName = HERO_MAP[heroId]?.name ?? heroId;

  return (
    <img
      src={pngSrc}
      alt={heroName}
      width={size}
      height={size}
      draggable={false}
      className={`pixel-portrait-96 ${className}`}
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
 * 96x128 Premium Full-Body Anime Pixel Sprite (3:4 Nearest-Neighbor Canvas)
 * Graceful 5-head anime proportions (never chibi!) for Collection, Gacha Showcase & Cutscenes.
 */
export const HeroPreviewCanvas: React.FC<{
  heroId: string;
  visualTier: number;
  equipped: Record<GearSlot, string | null>;
  ownedItems?: Record<string, OwnedItem>;
  size?: number;
  transparentBg?: boolean;
}> = ({ heroId, visualTier, equipped, size = 144, transparentBg = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const displayH = size;
  const displayW = Math.round((size * FULLBODY_W) / FULLBODY_H);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastPose: 'idle0' | 'idle1' | null = null;
    const render = (now: number) => {
      const pose: 'idle0' | 'idle1' = Math.floor((now / 1000) * 2.2) % 2 === 0 ? 'idle0' : 'idle1';
      if (pose !== lastPose) {
        lastPose = pose;
        ctx.clearRect(0, 0, FULLBODY_W, FULLBODY_H);
        ctx.imageSmoothingEnabled = false;

        if (!transparentBg) {
          // Subtle crisp integer pixel shadow beneath boots
          ctx.fillStyle = 'rgba(12, 9, 26, 0.68)';
          ctx.fillRect(28, 120, 36, 4);
          ctx.fillRect(32, 119, 28, 6);
        }

        const sprite = getAnimeFullBodyCanvas(heroId, visualTier, equipped, pose);
        ctx.drawImage(sprite, 0, 0, FULLBODY_W, FULLBODY_H);
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, heroId, transparentBg, visualTier]);

  return (
    <canvas
      ref={ref}
      width={FULLBODY_W}
      height={FULLBODY_H}
      className={
        transparentBg
          ? 'hero-preview-canvas-transparent pixel-fullbody-96x128'
          : 'hero-preview-canvas pixel-fullbody-96x128'
      }
      style={{ width: displayW, height: displayH }}
      aria-label="ภาพตัวละคร Full-Body Anime Pixel Art"
    />
  );
};
