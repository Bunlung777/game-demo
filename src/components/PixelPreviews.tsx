import React, { useEffect, useRef } from 'react';
import { HERO_MAP } from '../data/heroes';
import {
  FULLBODY_H,
  FULLBODY_W,
  getAnimeFullBodyCanvas,
  getAnimeFullBodyPngUrl,
  getAnimePortraitPngUrl,
  type HeroPose,
} from '../data/pixelArtPremium';
import { drawGearPreview } from '../data/sprites';
import type { GearItem, GearSlot, OwnedItem } from '../types/game';

/**
 * 96x96 Compact Full-Body Anime Pixel RPG Sprite Card (1:1 Nearest-Neighbor PNG)
 * Used in Gacha Banners, 10x Cards, Roster, Codex, Cut-Ins & Battle HUD.
 * Always displays the compact full-body pixel RPG character — NEVER a bust-up portrait!
 */
export const HeroPortraitCanvas: React.FC<{
  heroId: string;
  visualTier?: number;
  equipped?: Record<GearSlot, string | null>;
  size?: number;
  className?: string;
  borderColor?: string;
  mode?: 'full' | 'bust';
  pose?: HeroPose;
  transparentBg?: boolean;
}> = ({
  heroId,
  visualTier = 0,
  equipped = null,
  size = 64,
  className = 'hero-portrait-thumb',
  borderColor,
  pose = 'idle0',
  transparentBg = false,
}) => {
  const pngSrc = transparentBg
    ? getAnimeFullBodyPngUrl(heroId, visualTier, equipped, pose)
    : getAnimePortraitPngUrl(heroId, visualTier, equipped, pose);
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
 * 96x96 Animated Full-Body Anime Pixel RPG Sprite (1:1 Nearest-Neighbor Canvas)
 * Used for Hero Inspector, Gacha Spotlight, Featured Event & Rare Cutscenes.
 */
export const HeroPreviewCanvas: React.FC<{
  heroId: string;
  visualTier: number;
  equipped: Record<GearSlot, string | null>;
  ownedItems?: Record<string, OwnedItem>;
  size?: number;
  transparentBg?: boolean;
  fixedPose?: HeroPose;
}> = ({ heroId, visualTier, equipped, size = 144, transparentBg = false, fixedPose }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastPose: HeroPose | null = null;
    const render = (now: number) => {
      const pose: HeroPose =
        fixedPose ?? (Math.floor((now / 1000) * 2.4) % 2 === 0 ? 'idle0' : 'idle1');
      if (pose !== lastPose) {
        lastPose = pose;
        ctx.clearRect(0, 0, FULLBODY_W, FULLBODY_H);
        ctx.imageSmoothingEnabled = false;

        const sprite = getAnimeFullBodyCanvas(heroId, visualTier, equipped, pose);
        ctx.drawImage(sprite, 0, 0, FULLBODY_W, FULLBODY_H);
      }
      if (!fixedPose) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [equipped, fixedPose, heroId, transparentBg, visualTier]);

  return (
    <canvas
      ref={ref}
      width={FULLBODY_W}
      height={FULLBODY_H}
      className={
        transparentBg
          ? 'hero-preview-canvas-transparent pixel-fullbody-96'
          : 'hero-preview-canvas pixel-fullbody-96'
      }
      style={{ width: size, height: size }}
      aria-label="ภาพตัวละคร Full-Body Anime Pixel RPG"
    />
  );
};
