/**
 * Bespoke Reference-Sculpted 128x128 32-Bit Anime Pixel Art Sprite Registry
 *
 * Maps the 20 God / Secret / Mythic hero IDs to their crisp 128x128 transparent
 * PNG sprites extracted from Anime Pixel Legends-style reference sheets in
 * `public/assets/sprites/<heroId>.png`.
 */

import type { Rarity } from '../types/game';
import type { HeroPose } from './pixelArtPremium';

export const BESPOKE_SPRITE_HERO_IDS = new Set<string>([
  // 10 New God / Deity-Tier Heroes (3 Secret + 7 Mythic)
  'h_sec_madoka',
  'h_sec_beerus',
  'h_sec_shinra',
  'h_myth_whis',
  'h_myth_aqua',
  'h_myth_saitama',
  'h_myth_ainz',
  'h_myth_yuno',
  'h_myth_asta',
  'h_myth_mereo',
  // 10 Upgraded Top Secret / Mythic Anime Legends
  'h_sec_aether', // โกะโจ ซาโตรุ
  'h_sec_nyx', // อุจิวะ อิทาจิ
  'h_sec_ignis', // อุซึมากิ นารูโตะ (Baryon)
  'h_sec_glacia', // มังกี้ ดี ลูฟี่ (Gear 5)
  'h_sec_zeus', // คุโรซากิ อิจิโกะ (Bankai)
  'h_chronos', // โรโรโนอา โซโล
  'h_phoenixia', // คามาโดะ ทันจิโร่
  'h_obsidian', // อุจิวะ ซาสึเกะ
  'h_myth_crimson', // เรียวเมน สุคุนะ
  'h_madara_sixpaths', // อุจิวะ มาดาระ (เซียนหกวิถี Limited)
  'h_selena_eclipse', // เซเลน่า (Legacy Limited หมดตู้)
  // 5 Remaining Mythic Heroes (100% of ALL 8 Secret + 17 Mythic covered!) + 3 Iconic Legendaries
  'h_myth_solarius', // เอสคานอร์ (The One)
  'h_myth_morpheus', // กัตส์ (Berserker Black Swordsman)
  'h_myth_valkyria', // เซเบอร์ (Artoria Excalibur)
  'h_myth_borealis', // ริมุรุ เทมเพสต์ (Demon Lord)
  'h_myth_zephyrus', // คิริโตะ (Black Swordsman Dual Blades)
  'h_leg_bjorn', // โกคู (Ultra Instinct)
  'h_drago', // เบจิต้า (Super Saiyan Blue)
  'h_noctis', // คิรัวร์ (Godspeed)
]);

const imageCache = new Map<string, HTMLImageElement>();
const pendingListeners = new Map<string, Set<() => void>>();
let preloaded = false;

export function hasBespokeSprite(heroId: string): boolean {
  return BESPOKE_SPRITE_HERO_IDS.has(heroId);
}

export function getBespokeSpriteUrl(heroId: string): string | null {
  if (!BESPOKE_SPRITE_HERO_IDS.has(heroId)) return null;
  return `/assets/sprites/${heroId}.png`;
}

export function preloadAllBespokeSprites(): void {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  for (const id of BESPOKE_SPRITE_HERO_IDS) {
    getLoadedBespokeSprite(id);
  }
}

export function getLoadedBespokeSprite(
  heroId: string,
  onLoad?: () => void
): HTMLImageElement | null {
  if (!BESPOKE_SPRITE_HERO_IDS.has(heroId) || typeof Image === 'undefined') {
    return null;
  }

  let img = imageCache.get(heroId);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const listeners = pendingListeners.get(heroId);
      if (listeners) {
        for (const fn of listeners) fn();
        pendingListeners.delete(heroId);
      }
    };
    img.src = `/assets/sprites/${heroId}.png`;
    imageCache.set(heroId, img);
  }

  if (img.complete && img.naturalWidth > 0) {
    return img;
  }

  if (onLoad) {
    let set = pendingListeners.get(heroId);
    if (!set) {
      set = new Set();
      pendingListeners.set(heroId, set);
    }
    set.add(onLoad);
  }
  return null;
}

export function getRarityCardBackdrop(rarity: Rarity | undefined, auraColor = '#a855f7'): string {
  switch (rarity) {
    case 'secret':
      return `radial-gradient(circle at 50% 42%, ${auraColor}44 0%, #0d1f36 62%, #070d1a 100%)`;
    case 'mythic':
      return `radial-gradient(circle at 50% 42%, ${auraColor}40 0%, #241038 64%, #10071b 100%)`;
    case 'legendary':
      return `radial-gradient(circle at 50% 42%, ${auraColor}38 0%, #2d1b0e 66%, #140c06 100%)`;
    default:
      return `radial-gradient(circle at 50% 42%, ${auraColor}30 0%, #17162a 68%, #0c0b16 100%)`;
  }
}

/**
 * Draws a crisp 128x128 bespoke pixel sprite onto any 2D canvas with
 * nearest-neighbor scaling, subtle 2-frame idle pixel bob, ground shadow,
 * and optional attack slash burst.
 */
export function drawBespokePixelSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  drawSize: number,
  pose: HeroPose,
  auraColor: string,
  isSecret = false
): void {
  const bobY = pose === 'idle1' ? Math.max(1, Math.round(drawSize * 0.018)) : 0;
  const atkX = pose === 'attack' ? Math.round(drawSize * 0.04) : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Ground pixel shadow cleanly beneath feet
  ctx.fillStyle = 'rgba(7, 4, 16, 0.52)';
  ctx.fillRect(
    Math.round(dx + drawSize * 0.22),
    Math.round(dy + drawSize - Math.max(4, drawSize * 0.06)),
    Math.round(drawSize * 0.56),
    Math.max(3, Math.round(drawSize * 0.04))
  );

  // Crisp 1:1 nearest-neighbor sprite render
  ctx.drawImage(
    img,
    0,
    0,
    img.naturalWidth || 128,
    img.naturalHeight || 128,
    Math.round(dx + atkX),
    Math.round(dy + bobY),
    drawSize,
    drawSize
  );

  // Subtle pixel corner sparkles for Secret / Mythic prestige
  const sp = Math.max(2, Math.round(drawSize * 0.024));
  const shift = pose === 'idle1' ? sp : 0;
  ctx.fillStyle = isSecret ? '#00f5d4' : auraColor;
  ctx.fillRect(Math.round(dx + drawSize * 0.1), Math.round(dy + drawSize * 0.14 + shift), sp, sp);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(dx + drawSize * 0.86), Math.round(dy + drawSize * 0.18 - shift), sp, sp);

  if (pose === 'attack') {
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = Math.max(2, Math.round(drawSize * 0.03));
    ctx.beginPath();
    ctx.arc(dx + drawSize * 0.65, dy + drawSize * 0.5, drawSize * 0.34, -0.95, 0.75);
    ctx.stroke();
  }

  ctx.restore();
}
