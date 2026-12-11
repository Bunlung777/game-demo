/**
 * Bespoke Reference-Sculpted 128x128 32-Bit Anime Pixel Art Sprite Registry
 * + Star-Awakening Visual Aura Engine (2★ - 5★)
 * + 5★ True-Form Transformation Sprites for Iconic God Heroes!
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
  // 10 Upgraded Top Secret / Mythic Anime Legends + Limited Madara & Retired Selena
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
  // 5 Remaining Mythic Heroes (100% of ALL Secret + Mythic covered!) + 3 Iconic Legendaries
  'h_myth_solarius', // เอสคานอร์ (The One)
  'h_myth_morpheus', // กัตส์ (Berserker Black Swordsman)
  'h_myth_valkyria', // เซเบอร์ (Artoria Excalibur)
  'h_myth_borealis', // ริมุรุ เทมเพสต์ (Demon Lord)
  'h_myth_zephyrus', // คิริโตะ (Black Swordsman Dual Blades)
  'h_leg_bjorn', // โกคู (Ultra Instinct)
  'h_drago', // เบจิต้า (Super Saiyan Blue)
  'h_noctis', // คิรัวร์ (Godspeed)
  // 4 Newly Upgraded Gold / Legendary Anime Heroes (Batch 3)
  'h_leg_sylvia', // มาคิมะ (Control Devil)
  'h_leg_dante', // เร็นโงคุ เคียวจูโร่ (เสาหลักเพลิง)
  'h_leg_lilith', // มิกาสะ แอคเคอร์แมน (Survey Corps)
  'h_leg_seraph', // เอมิเลีย & แพ็ค (Re:Zero)
]);

export interface Awakened5StarFormMeta {
  formName: string;
  formDesc: string;
  auraPrimary: string;
  auraSecondary: string;
}

/**
 * 8 Iconic God / Secret / Mythic Heroes that physically TRANSFORM into a brand-new
 * 128x128 32-bit True-Form pixel sprite at 5★ Star Awakening!
 */
export const AWAKENED_5STAR_FORMS: Record<string, Awakened5StarFormMeta> = {
  h_myth_solarius: {
    formName: 'เดอะ วัน อัลติเมท (The One Ultimate)',
    formDesc: 'เปลวสุริยันลุกท่วมร่างไร้เกราะ ปลดปล่อยพลังเที่ยงตรงขั้นสูงสุด!',
    auraPrimary: '#fef08a',
    auraSecondary: '#f97316',
  },
  h_myth_morpheus: {
    formName: 'เกราะเบอร์เซิร์กเกอร์ หมาป่าคลั่ง',
    formDesc: 'สวมหมวกหมาป่าทมิฬสมบูรณ์ ปลดปล่อยความคลั่งสีเลือดเต็มพิกัด!',
    auraPrimary: '#ef4444',
    auraSecondary: '#7f1d1d',
  },
  h_sec_aether: {
    formName: 'เนตรริคุกันสมบูรณ์ (ปลดผ้าปิดตา)',
    formDesc: 'ปลดผ้าปิดตาเผยเนตรริคุกันสีฟ้าไร้ขีดจำกัด ผสานอาโอะและอากะพร้อมกัน!',
    auraPrimary: '#38bdf8',
    auraSecondary: '#c084fc',
  },
  h_sec_nyx: {
    formName: 'สุซาโนะโอสมบูรณ์ (เกราะดาบโทสึกะ)',
    formDesc: 'เกราะสุซาโนะโอเพลิงส้มแดงและดาบโทสึกะโอบล้อมกายสมบูรณ์!',
    auraPrimary: '#fb923c',
    auraSecondary: '#dc2626',
  },
  h_sec_zeus: {
    formName: 'มุเก็ทสึ จันทราดับสูญ (Final Getsuga)',
    formDesc: 'ร่างผมดำยาวสยายพันผ้าวิญญาณ กลายเป็นคมดาบแห่งความมืดมุเก็ทสึ!',
    auraPrimary: '#38bdf8',
    auraSecondary: '#312e81',
  },
  h_chronos: {
    formName: 'ราชันย์นรก อาชูร่า เก้าดาบ',
    formDesc: 'ปลดปล่อยฮาคิราชันย์เพลิงมรกตดำและเงาอสูรอาชูร่าเก้าดาบ!',
    auraPrimary: '#4ade80',
    auraSecondary: '#ef4444',
  },
  h_myth_asta: {
    formName: 'ทรู เดวิล ยูเนียน (ราชาปีศาจ 4 เขา)',
    formDesc: 'เกราะปีศาจ 4 เขาสมบูรณ์ ปีกยักษ์ และดาบคาตานะแอนตี้เมจิก!',
    auraPrimary: '#ef4444',
    auraSecondary: '#18181b',
  },
  h_myth_ainz: {
    formName: 'จอมราชันย์นาซาริค รัศมีอภิมหาเวท',
    formDesc: 'รัศมีนาฬิกาทองคำและคทาแห่งไอนซ์ อูล โกว์น เปล่งพลังเต็มพิกัด!',
    auraPrimary: '#fbbf24',
    auraSecondary: '#a855f7',
  },
};

export function hasAwakened5StarForm(heroId: string): boolean {
  return Boolean(AWAKENED_5STAR_FORMS[heroId]);
}

export function getAwakened5StarForm(heroId: string): Awakened5StarFormMeta | null {
  return AWAKENED_5STAR_FORMS[heroId] ?? null;
}

const imageCache = new Map<string, HTMLImageElement>();
const pendingListeners = new Map<string, Set<() => void>>();
let preloaded = false;

export function hasBespokeSprite(heroId: string): boolean {
  return BESPOKE_SPRITE_HERO_IDS.has(heroId);
}

export function getBespokeSpriteUrl(heroId: string, stars = 1): string | null {
  if (stars >= 5 && AWAKENED_5STAR_FORMS[heroId]) {
    return `/assets/sprites/awakened/${heroId}_5s.png`;
  }
  if (!BESPOKE_SPRITE_HERO_IDS.has(heroId)) return null;
  return `/assets/sprites/${heroId}.png`;
}

export function preloadAllBespokeSprites(): void {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  for (const id of BESPOKE_SPRITE_HERO_IDS) {
    getLoadedBespokeSprite(id, undefined, 1);
  }
  for (const id of Object.keys(AWAKENED_5STAR_FORMS)) {
    getLoadedBespokeSprite(id, undefined, 5);
  }
}

export function getLoadedBespokeSprite(
  heroId: string,
  onLoad?: () => void,
  stars = 1
): HTMLImageElement | null {
  const useAwakened = stars >= 5 && Boolean(AWAKENED_5STAR_FORMS[heroId]);
  if (!useAwakened && !BESPOKE_SPRITE_HERO_IDS.has(heroId)) {
    return null;
  }
  if (typeof Image === 'undefined') return null;

  const cacheKey = useAwakened ? `${heroId}_5s` : heroId;
  const src = useAwakened
    ? `/assets/sprites/awakened/${heroId}_5s.png`
    : `/assets/sprites/${heroId}.png`;

  let img = imageCache.get(cacheKey);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const listeners = pendingListeners.get(cacheKey);
      if (listeners) {
        for (const fn of listeners) fn();
        pendingListeners.delete(cacheKey);
      }
    };
    img.src = src;
    imageCache.set(cacheKey, img);
  }

  if (img.complete && img.naturalWidth > 0) {
    return img;
  }

  if (onLoad) {
    let set = pendingListeners.get(cacheKey);
    if (!set) {
      set = new Set();
      pendingListeners.set(cacheKey, set);
    }
    set.add(onLoad);
  }

  // While 5★ sprite is loading, seamlessly fall back to base 128x128 sprite!
  if (useAwakened) {
    return getLoadedBespokeSprite(heroId, onLoad, 1);
  }
  return null;
}

export function getRarityCardBackdrop(
  rarity: Rarity | undefined,
  auraColor = '#a855f7',
  stars = 1
): string {
  if (stars >= 5) {
    return `radial-gradient(circle at 50% 42%, #ffd16666 0%, ${auraColor}55 38%, #1a0b2e 76%, #070512 100%)`;
  }
  if (stars >= 4) {
    return `radial-gradient(circle at 50% 42%, ${auraColor}58 0%, #24103a 64%, #090616 100%)`;
  }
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
 * Animated Back Layer of Star-Awakening Aura (2★..5★):
 * - 2★: Glowing ground resonance ring
 * - 3★: Pulsing elemental back halo
 * - 4★: Dual-color divine energy flames & double magic ring
 * - 5★: Transcendent God Halo + Cosmic Rotating Star Crown behind sprite!
 */
export function drawStarAwakeningBackAura(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  drawSize: number,
  stars: number,
  auraColor: string,
  timeSec: number,
  secondaryColor = '#ffd166'
): void {
  if (stars < 2) return;
  const cx = dx + drawSize * 0.5;
  const cy = dy + drawSize * 0.52;
  const footY = dy + drawSize * 0.92;
  const pulse = 0.85 + 0.15 * Math.sin(timeSec * 5.2);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 2★+: Ground elemental magic circle
  ctx.strokeStyle = stars >= 5 ? '#ffd166' : auraColor;
  ctx.globalAlpha = Math.min(0.85, 0.35 + (stars - 1) * 0.12) * pulse;
  ctx.lineWidth = Math.max(1.5, drawSize * 0.02);
  ctx.beginPath();
  ctx.ellipse(cx, footY, drawSize * (0.3 + stars * 0.02), drawSize * 0.085, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 3★+: Radiant back energy halo
  if (stars >= 3) {
    const rad = drawSize * (stars >= 5 ? 0.54 : stars >= 4 ? 0.46 : 0.38) * pulse;
    const grad = ctx.createRadialGradient(cx, cy, drawSize * 0.06, cx, cy, rad);
    grad.addColorStop(0, stars >= 5 ? '#ffffff99' : `${auraColor}88`);
    grad.addColorStop(0.45, `${auraColor}55`);
    grad.addColorStop(0.78, `${secondaryColor}28`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4★+: Rotating arcane energy ring behind character
  if (stars >= 4) {
    const ringR = drawSize * (stars >= 5 ? 0.43 : 0.37);
    ctx.save();
    ctx.translate(cx, cy - drawSize * 0.04);
    ctx.rotate(timeSec * (stars >= 5 ? 1.8 : 1.1));
    ctx.strokeStyle = stars >= 5 ? '#ffd166' : auraColor;
    ctx.globalAlpha = stars >= 5 ? 0.65 : 0.42;
    ctx.lineWidth = Math.max(1.5, drawSize * 0.018);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // 5★: Rotating 6-point Divine Star Crest behind character!
    if (stars >= 5) {
      ctx.strokeStyle = secondaryColor;
      ctx.globalAlpha = 0.55;
      for (let pass = 0; pass < 2; pass += 1) {
        const off = (pass * Math.PI) / 3;
        ctx.beginPath();
        for (let i = 0; i <= 3; i += 1) {
          const a = (i * Math.PI * 2) / 3 + off;
          const px = Math.cos(a) * ringR * 0.96;
          const py = Math.sin(a) * ringR * 0.96;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Animated Foreground Layer of Star-Awakening Aura (2★..5★):
 * Rising pixel energy motes, orbiting divine stars, and 4★/5★ crackling arcs!
 */
export function drawStarAwakeningFrontAura(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  drawSize: number,
  stars: number,
  auraColor: string,
  timeSec: number,
  secondaryColor = '#ffd166'
): void {
  if (stars < 2) return;
  const cx = dx + drawSize * 0.5;
  const cy = dy + drawSize * 0.5;
  const px = Math.max(2, Math.round(drawSize * 0.025));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Rising pixel energy motes (more & brighter with each star!)
  const moteCount = stars === 2 ? 4 : stars === 3 ? 6 : stars === 4 ? 9 : 13;
  for (let i = 0; i < moteCount; i += 1) {
    const phase = (timeSec * (0.7 + (i % 3) * 0.25) + i * 0.37) % 1;
    const spread = Math.sin(i * 2.4 + timeSec * 2) * drawSize * 0.34;
    const mx = Math.round(cx + spread);
    const my = Math.round(dy + drawSize * (0.92 - phase * 0.82));
    ctx.globalAlpha = Math.sin(phase * Math.PI) * (stars >= 5 ? 0.95 : 0.72);
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? auraColor : secondaryColor;
    ctx.fillRect(mx, my, px, px);
  }

  // 3★+: Orbiting radiant star diamonds!
  if (stars >= 3) {
    const orbCount = stars >= 5 ? 5 : stars === 4 ? 3 : 2;
    for (let i = 0; i < orbCount; i += 1) {
      const ang = timeSec * 2.6 + (i * Math.PI * 2) / orbCount;
      const ox = Math.round(cx + Math.cos(ang) * drawSize * 0.42);
      const oy = Math.round(cy + Math.sin(ang) * drawSize * 0.22);
      if (Math.sin(ang) < 0) continue; // Only draw front half of orbit over character
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = stars >= 5 ? '#ffd166' : auraColor;
      ctx.fillRect(ox - px, oy, px * 3, px);
      ctx.fillRect(ox, oy - px, px, px * 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox, oy, px, px);
    }
  }

  // 4★+: Crisp pixel lightning / divine flame crackle sparks!
  if (stars >= 4) {
    const bolts = stars >= 5 ? 3 : 2;
    ctx.strokeStyle = stars >= 5 ? '#ffffff' : auraColor;
    ctx.lineWidth = Math.max(1.2, drawSize * 0.015);
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(timeSec * 14);
    for (let b = 0; b < bolts; b += 1) {
      const side = b % 2 === 0 ? -1 : 1;
      const bx = cx + side * drawSize * (0.28 + (b === 2 ? 0.08 : 0));
      const by0 = dy + drawSize * (0.74 - b * 0.12);
      const jitter = Math.sin(timeSec * 22 + b * 4.1) * drawSize * 0.06;
      ctx.beginPath();
      ctx.moveTo(bx, by0);
      ctx.lineTo(bx + jitter, by0 - drawSize * 0.14);
      ctx.lineTo(bx - jitter * 0.7, by0 - drawSize * 0.26);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Draws a crisp 128x128 bespoke pixel sprite onto any 2D canvas with
 * nearest-neighbor scaling, 2★-5★ animated Star-Awakening auras,
 * subtle 2-frame idle pixel bob, ground shadow, and attack slash burst.
 */
export function drawBespokePixelSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  drawSize: number,
  pose: HeroPose,
  auraColor: string,
  isSecret = false,
  stars = 1,
  timeSec = 0,
  secondaryAura?: string
): void {
  const bobY = pose === 'idle1' ? Math.max(1, Math.round(drawSize * 0.018)) : 0;
  const atkX = pose === 'attack' ? Math.round(drawSize * 0.04) : 0;
  const secCol = secondaryAura ?? (isSecret ? '#00f5d4' : '#ffd166');

  // 1. Back Star-Awakening Aura (2★..5★)
  if (stars >= 2) {
    drawStarAwakeningBackAura(ctx, dx, dy, drawSize, stars, auraColor, timeSec, secCol);
  }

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

  // 2. Front Star-Awakening Energy Motes & Orbiting Stars (2★..5★)
  if (stars >= 2) {
    drawStarAwakeningFrontAura(ctx, dx, dy, drawSize, stars, auraColor, timeSec, secCol);
  }
}
