import React, { useEffect, useRef } from 'react';
import {
  drawBespokePixelSprite,
  drawStarAwakeningBackAura,
  drawStarAwakeningFrontAura,
  getAwakened5StarForm,
  getBespokeSpriteUrl,
  getLoadedBespokeSprite,
  getRarityCardBackdrop,
} from '../data/bespokeSprites';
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
  stars?: number;
}> = ({
  heroId,
  visualTier = 0,
  equipped = null,
  size = 64,
  className = 'hero-portrait-thumb',
  borderColor,
  pose = 'idle0',
  transparentBg = false,
  stars = 1,
}) => {
  const hero = HERO_MAP[heroId];
  const bespokeUrl = getBespokeSpriteUrl(heroId, stars);
  const pngSrc = bespokeUrl
    ? bespokeUrl
    : transparentBg
      ? getAnimeFullBodyPngUrl(heroId, visualTier, equipped, pose)
      : getAnimePortraitPngUrl(heroId, visualTier, equipped, pose);
  const heroName = hero?.name ?? heroId;
  const bespokeBackdrop =
    bespokeUrl && !transparentBg
      ? getRarityCardBackdrop(hero?.rarity, hero?.appearance.auraColor, stars)
      : undefined;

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
        borderColor: stars >= 5 ? '#ffd166' : borderColor,
        boxShadow:
          stars >= 5
            ? '0 0 12px rgba(255, 209, 102, 0.75)'
            : stars >= 3
              ? `0 0 8px ${hero?.appearance.auraColor ?? '#a855f7'}66`
              : undefined,
        background: bespokeBackdrop,
        imageRendering: 'pixelated',
        objectFit: 'contain',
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
  stars?: number;
}> = ({ heroId, visualTier, equipped, size = 144, transparentBg = false, fixedPose, stars = 1 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastPose: HeroPose | null = null;
    let lastUsedBespoke = false;
    let alive = true;
    const hero = HERO_MAP[heroId];
    const awakenedMeta = stars >= 5 ? getAwakened5StarForm(heroId) : null;
    const primaryAura = awakenedMeta?.auraPrimary ?? hero?.appearance.auraColor ?? '#a855f7';
    const secondaryAura = awakenedMeta?.auraSecondary;

    const drawFrame = (pose: HeroPose, timeSec: number) => {
      ctx.clearRect(0, 0, FULLBODY_W, FULLBODY_H);
      ctx.imageSmoothingEnabled = false;

      const bespokeImg = getLoadedBespokeSprite(
        heroId,
        () => {
          if (!alive) return;
          lastPose = null;
          if (fixedPose) drawFrame(fixedPose, performance.now() / 1000);
        },
        stars
      );

      if (bespokeImg) {
        lastUsedBespoke = true;
        drawBespokePixelSprite(
          ctx,
          bespokeImg,
          0,
          0,
          FULLBODY_W,
          pose,
          primaryAura,
          hero?.rarity === 'secret',
          stars,
          timeSec,
          secondaryAura
        );
      } else {
        lastUsedBespoke = false;
        if (stars >= 2) {
          drawStarAwakeningBackAura(ctx, 0, 0, FULLBODY_W, stars, primaryAura, timeSec, secondaryAura);
        }
        const sprite = getAnimeFullBodyCanvas(heroId, visualTier, equipped, pose);
        ctx.drawImage(sprite, 0, 0, FULLBODY_W, FULLBODY_H);
        if (stars >= 2) {
          drawStarAwakeningFrontAura(ctx, 0, 0, FULLBODY_W, stars, primaryAura, timeSec, secondaryAura);
        }
      }
    };

    const render = (now: number) => {
      if (!alive) return;
      const timeSec = now / 1000;
      const pose: HeroPose =
        fixedPose ?? (Math.floor(timeSec * 2.4) % 2 === 0 ? 'idle0' : 'idle1');
      const bespokeReady = Boolean(getLoadedBespokeSprite(heroId, undefined, stars));
      // Animate smoothly every frame when 2★+ star aura is active!
      if (stars >= 2 || pose !== lastPose || bespokeReady !== lastUsedBespoke) {
        lastPose = pose;
        drawFrame(pose, timeSec);
      }
      if (!fixedPose || stars >= 2) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }, [equipped, fixedPose, heroId, stars, transparentBg, visualTier]);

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
