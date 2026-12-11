import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearItem, GearSlot, HeroDef, MonsterDef, OwnedItem } from '../types/game';

type HairStyle =
  | 'spiky'
  | 'long_flowing'
  | 'twin_tails'
  | 'ponytail'
  | 'bob_cut'
  | 'swept_noble'
  | 'hooded_mystery'
  | 'wild_mane';

type EyeStyle =
  | 'heroic'
  | 'sharp_fierce'
  | 'gentle_large'
  | 'heterochromia'
  | 'visor_mask'
  | 'glowing_void';

type FaceAccent = 'none' | 'blush' | 'scar' | 'elf_ears' | 'forehead_gem' | 'bandana';

interface HeroFaceProfile {
  hairStyle: HairStyle;
  skinTone: string;
  eyeStyle: EyeStyle;
  faceAccent: FaceAccent;
  altEyeColor: string;
}

const HAIR_STYLES: HairStyle[] = [
  'spiky',
  'long_flowing',
  'twin_tails',
  'ponytail',
  'bob_cut',
  'swept_noble',
  'hooded_mystery',
  'wild_mane',
];

const SKIN_TONES = ['#ffe2c8', '#f5c6a0', '#dca279', '#e8f1fa', '#eadff6'];
const EYE_STYLES: EyeStyle[] = [
  'heroic',
  'sharp_fierce',
  'gentle_large',
  'heterochromia',
  'visor_mask',
  'glowing_void',
];
const FACE_ACCENTS: FaceAccent[] = ['none', 'blush', 'scar', 'elf_ears', 'forehead_gem', 'bandana'];

function hashHeroId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getHeroFaceProfile(heroDef: HeroDef): HeroFaceProfile {
  // Handcrafted iconic faces for featured / starter / secret heroes
  const overrides: Partial<Record<string, Partial<HeroFaceProfile>>> = {
    h_kaelos: { hairStyle: 'swept_noble', skinTone: '#f5c6a0', eyeStyle: 'heroic', faceAccent: 'scar' },
    h_seraphina: { hairStyle: 'long_flowing', skinTone: '#ffe2c8', eyeStyle: 'gentle_large', faceAccent: 'forehead_gem' },
    h_kai: { hairStyle: 'spiky', skinTone: '#f5c6a0', eyeStyle: 'visor_mask', faceAccent: 'bandana' },
    h_frostia: { hairStyle: 'long_flowing', skinTone: '#e8f1fa', eyeStyle: 'gentle_large', faceAccent: 'elf_ears' },
    h_raiden: { hairStyle: 'ponytail', skinTone: '#f5c6a0', eyeStyle: 'sharp_fierce', faceAccent: 'bandana' },
    h_lumina: { hairStyle: 'bob_cut', skinTone: '#ffe2c8', eyeStyle: 'gentle_large', faceAccent: 'blush' },
    h_drago: { hairStyle: 'wild_mane', skinTone: '#dca279', eyeStyle: 'sharp_fierce', faceAccent: 'scar' },
    h_noctis: { hairStyle: 'hooded_mystery', skinTone: '#eadff6', eyeStyle: 'glowing_void', faceAccent: 'none' },
    h_aurora: { hairStyle: 'twin_tails', skinTone: '#ffe2c8', eyeStyle: 'heroic', faceAccent: 'elf_ears' },
    h_chronos: { hairStyle: 'swept_noble', skinTone: '#e8f1fa', eyeStyle: 'heterochromia', faceAccent: 'forehead_gem' },
    h_phoenixia: { hairStyle: 'long_flowing', skinTone: '#ffe2c8', eyeStyle: 'heterochromia', faceAccent: 'blush' },
    h_obsidian: { hairStyle: 'hooded_mystery', skinTone: '#eadff6', eyeStyle: 'glowing_void', faceAccent: 'scar' },
    h_selena_eclipse: {
      hairStyle: 'long_flowing',
      skinTone: '#ffe2c8',
      eyeStyle: 'heterochromia',
      faceAccent: 'forehead_gem',
      altEyeColor: '#ffd166',
    },
    h_sec_aether: { hairStyle: 'swept_noble', skinTone: '#e8f1fa', eyeStyle: 'heterochromia', faceAccent: 'forehead_gem', altEyeColor: '#00f5d4' },
    h_sec_nyx: { hairStyle: 'hooded_mystery', skinTone: '#eadff6', eyeStyle: 'glowing_void', faceAccent: 'elf_ears', altEyeColor: '#00f5d4' },
    h_sec_ignis: { hairStyle: 'wild_mane', skinTone: '#dca279', eyeStyle: 'sharp_fierce', faceAccent: 'scar', altEyeColor: '#ffd166' },
    h_sec_glacia: { hairStyle: 'twin_tails', skinTone: '#e8f1fa', eyeStyle: 'gentle_large', faceAccent: 'elf_ears', altEyeColor: '#67e8f9' },
    h_sec_zeus: { hairStyle: 'spiky', skinTone: '#f5c6a0', eyeStyle: 'glowing_void', faceAccent: 'scar', altEyeColor: '#ffd166' },
  };

  const hash = hashHeroId(heroDef.id);
  const ov = overrides[heroDef.id] ?? {};
  const roleHairBias: Record<HeroDef['role'], HairStyle[]> = {
    tank: ['swept_noble', 'wild_mane', 'spiky', 'ponytail'],
    striker: ['spiky', 'ponytail', 'wild_mane', 'long_flowing'],
    mage: ['long_flowing', 'twin_tails', 'bob_cut', 'hooded_mystery'],
    healer: ['long_flowing', 'twin_tails', 'bob_cut', 'swept_noble'],
    assassin: ['ponytail', 'hooded_mystery', 'spiky', 'bob_cut'],
  };
  const rolePool = roleHairBias[heroDef.role] ?? HAIR_STYLES;

  const skinIdx =
    heroDef.element === 'ice'
      ? (hash % 2 === 0 ? 3 : 0)
      : heroDef.element === 'shadow'
        ? (hash % 2 === 0 ? 4 : 1)
        : hash % 3;

  return {
    hairStyle: ov.hairStyle ?? rolePool[hash % rolePool.length],
    skinTone: ov.skinTone ?? SKIN_TONES[skinIdx],
    eyeStyle:
      ov.eyeStyle ??
      (heroDef.rarity === 'secret'
        ? 'heterochromia'
        : heroDef.role === 'assassin' && hash % 3 === 0
          ? 'visor_mask'
          : heroDef.role === 'healer' && hash % 2 === 0
            ? 'gentle_large'
            : EYE_STYLES[(hash >> 3) % EYE_STYLES.length]),
    faceAccent: ov.faceAccent ?? FACE_ACCENTS[(hash >> 6) % FACE_ACCENTS.length],
    altEyeColor: ov.altEyeColor ?? (heroDef.element === 'light' ? '#38bdf8' : '#ffd166'),
  };
}

function paintDistinctHeroBody(
  b: PixelBuffer,
  heroDef: HeroDef,
  visualTier: number,
  bob: number
) {
  const app = heroDef.appearance;
  if (heroDef.role === 'mage' || heroDef.role === 'healer') {
    // Flowing robes / imperial coat + waist sash
    b.shadedRect(12, 15 + bob, 8, 8, app.armorPrimary);
    b.tri(12, 22 + bob, 10, 30, 22, 30, app.armorPrimary, true);
    b.rect(15, 16 + bob, 2, 14, app.trim);
    b.rect(12, 21 + bob, 8, 1, '#ffd166');
    if (heroDef.role === 'healer') {
      // Ceremonial stole across shoulders
      b.line(11, 15 + bob, 14, 24 + bob, '#ffffff', 1);
      b.line(20, 15 + bob, 17, 24 + bob, '#ffffff', 1);
    }
  } else if (heroDef.role === 'assassin') {
    // Sleek fitted tunic + cross-strap + flowing neck scarf
    b.shadedRect(12, 15 + bob, 8, 8, app.armorPrimary);
    b.line(12, 16 + bob, 19, 22 + bob, app.trim, 1);
    b.rect(11, 14 + bob, 10, 2, app.trim);
    b.tri(11, 15 + bob, 6, 20 + bob, 11, 19 + bob, app.trim, true);
  } else if (heroDef.role === 'tank') {
    // Broad heavy plate + sculpted pauldrons + chest core
    b.shadedRect(11, 15 + bob, 10, 8, app.armorPrimary);
    b.ellipse(10.5, 16 + bob, 2.8, 2.4, app.trim, true);
    b.ellipse(21.5, 16 + bob, 2.8, 2.4, app.trim, true);
    b.rect(15, 17 + bob, 2, 3, app.auraColor);
    b.rect(11, 21 + bob, 10, 1, '#ffd166');
  } else {
    // Striker heroic battle coat + asymmetric shoulder guard
    b.shadedRect(12, 15 + bob, 8, 8, app.armorPrimary);
    b.rect(12, 15 + bob, 8, 2, app.trim);
    b.ellipse(11, 16 + bob, 2.6, 2.2, '#ffd166', true);
    b.rect(12, 21 + bob, 8, 1, '#ffd166');
    b.tri(12, 22 + bob, 11, 27, 15, 25, app.trim, true);
  }

  if (visualTier >= 1) {
    b.ellipse(11, 16 + bob, 2.4, 2.1, '#ffd166', true);
    b.ellipse(20, 16 + bob, 2.4, 2.1, '#ffd166', true);
    b.rect(15, 17 + bob, 2, 2, app.auraColor);
  }
}

function paintDistinctHeroHeadAndFace(
  b: PixelBuffer,
  heroDef: HeroDef,
  bob: number
) {
  const app = heroDef.appearance;
  const profile = getHeroFaceProfile(heroDef);
  const hairDark = shadeColor(app.hair, -0.25);

  // Back hair layer (long flowing, twin tails, ponytail, wild mane)
  if (profile.hairStyle === 'long_flowing') {
    b.shadedRect(10, 9 + bob, 12, 11, hairDark);
    b.tri(10, 15 + bob, 8, 23 + bob, 13, 21 + bob, app.hair, true);
    b.tri(21, 15 + bob, 24, 23 + bob, 19, 21 + bob, app.hair, true);
  } else if (profile.hairStyle === 'twin_tails') {
    b.tri(11, 8 + bob, 5, 18 + bob, 10, 17 + bob, app.hair, true);
    b.tri(21, 8 + bob, 27, 18 + bob, 22, 17 + bob, app.hair, true);
    b.rect(10, 9 + bob, 2, 2, app.trim);
    b.rect(20, 9 + bob, 2, 2, app.trim);
  } else if (profile.hairStyle === 'ponytail') {
    b.tri(12, 7 + bob, 5, 14 + bob, 11, 13 + bob, app.hair, true);
    b.line(6, 13 + bob, 10, 10 + bob, app.hairLight, 1);
    b.rect(11, 8 + bob, 2, 2, app.trim);
  } else if (profile.hairStyle === 'wild_mane') {
    b.tri(11, 7 + bob, 6, 13 + bob, 12, 14 + bob, hairDark, true);
    b.tri(21, 7 + bob, 26, 13 + bob, 20, 14 + bob, hairDark, true);
    b.tri(16, 4 + bob, 11, 9 + bob, 21, 9 + bob, app.hair, true);
  }

  // Elf Ears behind/beside head
  if (profile.faceAccent === 'elf_ears') {
    b.line(9, 11 + bob, 11, 12 + bob, profile.skinTone, 1);
    b.line(21, 12 + bob, 23, 11 + bob, profile.skinTone, 1);
  }

  // Head / Face Base
  b.ellipse(16, 11 + bob, 4.7, 4.5, profile.skinTone, true);

  // Mouth / Chin nuance (subtle expression)
  if (profile.eyeStyle === 'gentle_large') {
    b.set(16, 14 + bob, shadeColor(profile.skinTone, -0.22));
  } else if (profile.eyeStyle === 'sharp_fierce') {
    b.line(15, 14 + bob, 17, 14 + bob, shadeColor(profile.skinTone, -0.28), 1);
  }

  // Eyes & Expressions (6 Distinct Styles!)
  if (profile.eyeStyle === 'visor_mask') {
    // Ninja / Assassin half-mask covering lower face + sharp glowing eyes
    b.rect(12, 12 + bob, 8, 3, app.armorSecondary);
    b.rect(12, 12 + bob, 8, 1, app.trim);
    b.rect(13, 10 + bob, 2, 1, app.eye);
    b.rect(18, 10 + bob, 2, 1, app.eye);
  } else if (profile.eyeStyle === 'gentle_large') {
    // Large sparkling anime eyes (2x3)
    b.rect(13, 10 + bob, 2, 3, '#ffffff');
    b.rect(18, 10 + bob, 2, 3, '#ffffff');
    b.rect(14, 10 + bob, 1, 2, app.eye);
    b.rect(18, 10 + bob, 1, 2, app.eye);
    b.set(13, 10 + bob, '#ffffff');
    b.set(19, 10 + bob, '#ffffff');
  } else if (profile.eyeStyle === 'sharp_fierce') {
    // Narrow fierce eyes + angled brows
    b.rect(13, 11 + bob, 3, 1, '#ffffff');
    b.rect(18, 11 + bob, 3, 1, '#ffffff');
    b.set(15, 11 + bob, app.eye);
    b.set(19, 11 + bob, app.eye);
    b.line(13, 9 + bob, 15, 10 + bob, hairDark, 1);
    b.line(20, 9 + bob, 18, 10 + bob, hairDark, 1);
  } else if (profile.eyeStyle === 'heterochromia') {
    // Dual-color glowing anime eyes!
    b.rect(13, 10 + bob, 2, 2, '#ffffff');
    b.rect(18, 10 + bob, 2, 2, '#ffffff');
    b.rect(14, 10 + bob, 1, 2, app.eye);
    b.rect(19, 10 + bob, 1, 2, profile.altEyeColor);
  } else if (profile.eyeStyle === 'glowing_void') {
    // Shadowed upper brow + intense glowing elemental eyes
    b.rect(12, 9 + bob, 8, 2, '#140c24');
    b.rect(13, 10 + bob, 2, 2, app.auraColor);
    b.rect(18, 10 + bob, 2, 2, app.auraColor);
    b.set(14, 10 + bob, '#ffffff');
    b.set(19, 10 + bob, '#ffffff');
  } else {
    // Heroic bright eyes
    b.rect(13, 10 + bob, 2, 2, '#ffffff');
    b.rect(18, 10 + bob, 2, 2, '#ffffff');
    b.rect(14, 10 + bob, 1, 2, app.eye);
    b.rect(19, 10 + bob, 1, 2, app.eye);
  }

  // Face Accents (Blush, Scar, Bandana, Forehead Gem)
  if (profile.faceAccent === 'blush') {
    b.set(12, 13 + bob, '#ff8fab');
    b.set(20, 13 + bob, '#ff8fab');
  } else if (profile.faceAccent === 'scar') {
    b.line(18, 12 + bob, 20, 14 + bob, '#a83246', 1);
  } else if (profile.faceAccent === 'forehead_gem') {
    b.rect(16, 8 + bob, 1, 2, app.auraColor);
    b.set(16, 8 + bob, '#ffffff');
  }

  // Front Hair & Bangs (8 Distinct Silhouettes!)
  if (profile.hairStyle === 'spiky') {
    b.ellipse(16, 7.5 + bob, 5.2, 2.8, app.hair, true);
    b.tri(11, 7 + bob, 9, 3 + bob, 14, 6 + bob, app.hair, true);
    b.tri(15, 6 + bob, 17, 2 + bob, 19, 6 + bob, app.hair, true);
    b.tri(19, 7 + bob, 24, 4 + bob, 21, 9 + bob, app.hair, true);
    b.line(13, 6 + bob, 18, 5 + bob, app.hairLight, 1);
  } else if (profile.hairStyle === 'bob_cut') {
    b.ellipse(16, 8 + bob, 5.4, 3.0, app.hair, true);
    b.rect(11, 9 + bob, 2, 6, app.hair);
    b.rect(20, 9 + bob, 2, 6, app.hair);
    b.line(12, 8 + bob, 20, 8 + bob, app.hairLight, 1);
  } else if (profile.hairStyle === 'swept_noble') {
    b.ellipse(15.5, 7.5 + bob, 5.4, 3.0, app.hair, true);
    b.tri(18, 5 + bob, 23, 7 + bob, 20, 10 + bob, app.hair, true);
    b.line(12, 6 + bob, 19, 6 + bob, app.hairLight, 1);
  } else if (profile.hairStyle === 'hooded_mystery') {
    b.ellipse(16, 8 + bob, 5.8, 3.6, app.armorPrimary, true);
    b.tri(11, 8 + bob, 15, 13 + bob, 16, 8 + bob, app.hair, true);
    b.line(11, 7 + bob, 21, 7 + bob, app.trim, 1);
  } else if (profile.hairStyle === 'wild_mane') {
    b.ellipse(16, 7.5 + bob, 5.6, 3.2, app.hair, true);
    b.tri(10, 6 + bob, 7, 3 + bob, 13, 8 + bob, app.hair, true);
    b.tri(21, 6 + bob, 25, 3 + bob, 19, 8 + bob, app.hair, true);
    b.line(13, 6 + bob, 19, 6 + bob, app.hairLight, 1);
  } else {
    // long_flowing, twin_tails, ponytail front bangs
    b.ellipse(16, 7.5 + bob, 5.2, 2.9, app.hair, true);
    b.tri(11, 8 + bob, 10, 13 + bob, 13, 10 + bob, app.hair, true);
    b.tri(20, 8 + bob, 22, 13 + bob, 19, 10 + bob, app.hair, true);
    b.line(13, 6 + bob, 18, 6 + bob, app.hairLight, 1);
  }

  // Head Bandana Accent
  if (profile.faceAccent === 'bandana') {
    b.rect(11, 8 + bob, 10, 2, app.trim);
    b.line(10, 9 + bob, 7, 11 + bob, app.trim, 1);
  }
}

const spriteCache = new Map<string, HTMLCanvasElement>();

function getCached(key: string, builder: () => HTMLCanvasElement): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;
  if (spriteCache.size > 380) spriteCache.clear();
  const created = builder();
  spriteCache.set(key, created);
  return created;
}

// ============================================================================
// 1. EVOLVING TERRARIA WEAPON RENDERER (32x32 — VISIBLY EVOLVES ACROSS TIERS 0..4!)
// ============================================================================
function buildWeaponBuffer(
  shape: string,
  pal: GearItem['palette'],
  visualTier = 0 // 0=base, 1=gem/polish, 2=rune glow, 3=flared/sparks, 4=awakened relic!
): PixelBuffer {
  const b = new PixelBuffer(32, 32);
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);
  const aura = pal.glow ?? aR.hi;

  if (shape === 'sword' || shape === 'greatsword' || shape === 'dragonblade') {
    const isHeavy = shape === 'greatsword' || shape === 'dragonblade';
    const wide = isHeavy ? 3 : 2;
    b.rect(4, 25, 3, 3, aR.mid);
    b.line(6, 25, 10, 21, sR.mid, 2);
    // Crossguard grows more ornate at higher evolution tiers!
    b.line(7 - (visualTier >= 2 ? 1 : 0), 17, 14 + (visualTier >= 2 ? 1 : 0), 24, aR.mid, 2);
    b.set(10, 20, visualTier >= 1 ? '#ffffff' : aura);

    b.line(11, 20, 26, 5, pR.sh, wide + (isHeavy && visualTier >= 3 ? 1 : 0));
    b.line(12, 19, 27, 4, pR.mid, wide);
    b.line(12, 18, 26, 4, visualTier >= 1 ? '#ffffff' : pR.hi, 1);

    if (isHeavy || visualTier >= 2) {
      b.line(13, 18, 24, 7, aura, 1);
    }
    if (shape === 'dragonblade' || visualTier >= 3) {
      b.set(16, 11, aura);
      b.set(20, 7, aura);
      b.set(24, 4, '#ffffff');
    }
  } else if (shape === 'katana') {
    b.line(4, 26, 9, 21, sR.mid, 2);
    b.line(8, 19, 12, 23, aR.mid, visualTier >= 2 ? 2 : 1);
    b.line(10, 20, 18, 13, pR.sh, 2 + (visualTier >= 3 ? 1 : 0));
    b.line(18, 13, 27, 3, pR.sh, 2);
    b.line(11, 19, 19, 12, pR.hi, 1);
    b.line(19, 12, 28, 2, '#ffffff', 1);
    if (pal.glow || visualTier >= 2) b.line(12, 19, 26, 5, aura, 1);
  } else if (shape === 'scythe') {
    b.line(5, 27, 22, 8, sR.mid, 2);
    b.line(5, 26, 21, 7, sR.hi, 1);
    b.tri(22, 7, 10 - (visualTier >= 3 ? 2 : 0), 3, 18, 11, pal.primary, true);
    b.tri(10, 3, 6, 9, 13, 8, pal.primary, true);
    b.line(10, 3, 22, 7, visualTier >= 1 ? '#ffffff' : pR.hi, 1);
    b.line(6, 9, 10, 3, aura, 1);
    b.rect(20, 7, 3, 3, visualTier >= 2 ? '#ffffff' : aR.hi);
  } else if (shape === 'spear') {
    b.line(4, 27, 21, 10, sR.mid, 2);
    b.line(4, 26, 20, 9, sR.hi, 1);
    b.tri(19, 12, 28, 3, 22, 14, pal.primary, true);
    b.tri(19, 12, 28, 3, 17, 9, pal.primary, true);
    b.line(20, 11, 28, 3, '#ffffff', 1);
    b.rect(17, 11, 4, 4, aR.mid);
    b.set(18, 12, visualTier >= 1 ? '#ffffff' : aura);
  } else if (shape === 'axe') {
    b.line(5, 27, 22, 10, aR.mid, 2);
    b.tri(16, 15, 25, 6, 27, 16, pal.primary, true);
    b.tri(15, 13, 18, 5, 24, 9, pal.secondary, true);
    b.line(25, 6, 27, 16, visualTier >= 1 ? '#ffffff' : pR.hi, 1);
    b.rect(18, 11, 3, 3, aura);
  } else if (shape === 'bow') {
    b.line(11, 5, 22, 12, pR.mid, 2);
    b.line(22, 12, 23, 20, pR.mid, 2);
    b.line(23, 20, 13, 27, pR.mid, 2);
    b.line(11, 5, 13, 27, '#e2e8f0', 1);
    b.line(10, 16, 28, 14, visualTier >= 2 ? '#ffffff' : aR.hi, 1);
    b.tri(25, 12, 29, 14, 25, 17, aura, false);
  } else {
    // Staff / Wand
    b.line(5, 27, 20, 12, sR.mid, 2);
    b.line(5, 26, 19, 11, sR.hi, 1);
    b.ellipse(23, 9, 4.5 + (visualTier >= 3 ? 1 : 0), 4.5 + (visualTier >= 3 ? 1 : 0), pal.primary, true);
    b.ellipse(23, 9, 2.2, 2.2, pal.accent, false);
    b.set(22, 8, '#ffffff');
  }

  // Visual Evolution Energy Sparks & Halo for Tier 3 & Tier 4 Weapons!
  if (visualTier >= 3) {
    b.set(12, 9, aura);
    b.set(26, 14, aura);
    b.set(17, 4, '#ffffff');
  }
  if (visualTier >= 4) {
    // Awakened Relic floating crown runes & radiant sparks!
    b.rect(9, 6, 2, 2, '#ffd166');
    b.rect(25, 18, 2, 2, '#ffd166');
    b.set(28, 8, '#ffffff');
    b.set(15, 2, aura);
    b.set(29, 2, '#ffffff');
  }

  b.applyColoredOutline();
  return b;
}

export function getWeaponCanvas(
  item: GearItem | null,
  fallbackShape: string,
  fallbackTrim: string,
  visualTier = 0
): HTMLCanvasElement {
  const key = item
    ? `wpn_${item.id}_t${visualTier}`
    : `wpn_def_${fallbackShape}_${fallbackTrim}_t${visualTier}`;
  return getCached(key, () => {
    const pal = item
      ? item.palette
      : { primary: '#cbd5e1', secondary: '#475569', accent: fallbackTrim, glow: fallbackTrim };
    return buildWeaponBuffer(item?.shape ?? fallbackShape, pal, visualTier).toCanvas();
  });
}

// ============================================================================
// 2. HERO PAPER-DOLL WITH 5-TIER VISUAL EVOLUTION (Ascension + Awakening!)
// ============================================================================
function paintHeroWings(b: PixelBuffer, shape: string, pal: GearItem['palette'], flap: number) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'cape') {
    b.tri(12, 15, 5, 28 + flap, 15, 27, pal.primary, true);
    b.line(6, 27 + flap, 14, 26, aR.mid, 1);
  } else if (shape === 'scarf') {
    b.rect(11, 15, 9, 2, pR.mid);
    b.tri(11, 16, 2, 21 + flap, 9, 21, pal.primary, true);
    b.line(3, 21 + flap, 8, 20, aR.hi, 1);
  } else if (shape === 'demon_wings' || shape === 'dragon_wings') {
    const big = shape === 'dragon_wings' ? 2 : 0;
    b.tri(12, 16, 1, 7 - big + flap, 3, 20 + flap, pal.primary, true);
    b.tri(12, 18, 3, 20 + flap, 8, 23, pal.secondary, true);
    b.line(12, 16, 1, 7 - big + flap, aR.mid, 1);
    b.tri(19, 16, 30, 8 - big + flap, 27, 20 + flap, pal.primary, true);
    b.line(19, 16, 30, 8 - big + flap, aR.mid, 1);
  } else if (shape === 'cyber_wings') {
    b.tri(12, 15, 2, 10 + flap, 5, 21, pal.primary, true);
    b.line(3, 13 + flap, 9, 16, aR.hi, 2);
    b.tri(19, 15, 29, 11 + flap, 26, 20, pal.secondary, true);
    b.line(22, 14 + flap, 28, 13 + flap, aR.hi, 1);
  } else {
    b.tri(12, 16, 1, 8 + flap, 5, 24 + flap, pal.primary, true);
    b.tri(11, 17, 2, 12 + flap, 4, 21 + flap, pal.secondary, true);
    b.line(1, 9 + flap, 6, 15, aR.hi, 1);
    b.line(3, 21 + flap, 9, 22, sR.hi, 1);
    b.tri(19, 16, 30, 9 + flap, 26, 23 + flap, pal.primary, true);
    b.line(24, 15, 29, 10 + flap, aR.hi, 1);
  }
}

function paintHeroArmor(b: PixelBuffer, shape: string, pal: GearItem['palette']) {
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  b.shadedRect(12, 15, 8, 8, pal.primary);
  b.ellipse(11, 16, 2.5, 2.2, shape === 'robe' ? pal.primary : pal.accent, true);
  b.ellipse(20, 16, 2.5, 2.2, shape === 'robe' ? pal.primary : pal.accent, true);

  if (shape === 'plate' || shape === 'dragon_plate') {
    b.rect(12, 21, 8, 1, aR.mid);
    b.rect(15, 17, 2, 2, pal.glow ?? aR.hi);
    b.shadedRect(12, 23, 3, 6, pal.secondary);
    b.shadedRect(17, 23, 3, 6, pal.secondary);
  } else if (shape === 'robe') {
    b.tri(12, 22, 10, 29, 21, 29, pal.primary, true);
    b.rect(15, 16, 2, 13, aR.mid);
  } else {
    b.rect(13, 16, 6, 6, sR.mid);
    b.line(12, 16, 19, 21, aR.mid, 1);
    b.shadedRect(11, 22, 4, 6, pal.primary);
    b.shadedRect(17, 22, 4, 6, pal.primary);
  }
}

function paintHeroHat(b: PixelBuffer, shape: string, pal: GearItem['palette']) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'iron_helm') {
    b.ellipse(16, 9, 5.5, 3.8, pal.primary, true);
    b.rect(11, 10, 10, 2, sR.mid);
    b.tri(15, 5, 8, 2, 13, 7, pal.accent, true);
  } else if (shape === 'hood') {
    b.ellipse(16, 10, 6.2, 5.2, pal.primary, true);
    b.rect(13, 10, 6, 4, '#f0c4a0');
    b.rect(12, 9, 8, 2, sR.deep);
    b.set(14, 11, aR.hi);
    b.set(18, 11, aR.hi);
  } else if (shape === 'tiara') {
    b.line(12, 9, 20, 9, pR.hi, 1);
    b.tri(14, 9, 16, 5, 18, 9, pal.accent, true);
  } else if (shape === 'wizard') {
    b.tri(10, 9, 17, 1, 22, 9, pal.primary, true);
    b.line(8, 9, 24, 9, sR.mid, 2);
    b.line(12, 8, 20, 8, aR.hi, 1);
  } else if (shape === 'valkyrie') {
    b.ellipse(16, 9, 5.5, 3.5, pal.primary, true);
    b.tri(11, 9, 5, 4, 9, 10, pal.accent, true);
    b.tri(21, 9, 26, 4, 22, 10, pal.accent, true);
  } else if (shape === 'horned') {
    b.ellipse(16, 9, 5.6, 3.8, pal.primary, true);
    b.tri(12, 8, 6, 2, 10, 10, pal.accent, true);
    b.tri(20, 8, 26, 2, 22, 10, pal.accent, true);
  } else if (shape === 'crown') {
    b.shadedRect(11, 6, 10, 4, pal.primary);
    b.set(11, 5, pR.hi);
    b.set(15, 4, pR.hi);
    b.set(16, 4, pR.hi);
    b.set(20, 5, pR.hi);
    b.rect(15, 7, 2, 2, aR.hi);
  } else if (shape === 'demon_horns') {
    b.tri(12, 8, 6, 1, 10, 9, pal.primary, true);
    b.tri(20, 8, 26, 1, 22, 9, pal.primary, true);
    b.line(11, 8, 21, 8, sR.deep, 2);
  } else {
    b.ellipse(16, 3, 6, 1.8, pal.primary, false);
    b.ellipse(16, 3, 4, 0.9, '#ffffff', false);
  }
}

function paintHeroOffhand(b: PixelBuffer, shape: string, pal: GearItem['palette'], bob: number) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'round_shield') {
    b.ellipse(10, 20, 4, 4.5, pal.primary, true);
    b.ellipse(10, 20, 2, 2, pal.accent, true);
  } else if (shape === 'kite_shield' || shape === 'aegis') {
    b.shadedRect(7, 16, 7, 6, pal.primary);
    b.tri(7, 22, 14, 22, 10.5, 26, pal.secondary, true);
    b.line(10, 17, 10, 24, aR.hi, 1);
    if (shape === 'aegis') b.line(8, 19, 13, 19, aR.hi, 1);
  } else if (shape === 'dagger') {
    b.line(8, 21, 4, 15, pR.hi, 2);
    b.line(7, 21, 10, 19, aR.mid, 1);
  } else if (shape === 'tome') {
    b.shadedRect(4, 15 + bob, 6, 7, pal.primary);
    b.rect(5, 16 + bob, 4, 5, sR.mid);
    b.rect(6, 17 + bob, 2, 3, aR.hi);
  } else if (shape === 'lantern') {
    b.shadedRect(5, 16 + bob, 5, 7, pal.secondary);
    b.rect(6, 18 + bob, 3, 4, pal.glow ?? pR.hi);
    b.set(7, 19 + bob, '#ffffff');
  } else {
    b.ellipse(7, 18 + bob, 3.5, 3.5, pal.primary, true);
    b.set(6, 17 + bob, '#ffffff');
  }
}

export function drawHeroPaperDoll(
  ctx: CanvasRenderingContext2D,
  heroId: string,
  visualTier: number, // 0..4 (changes appearance dramatically!)
  equipped: Record<GearSlot, string | null>,
  ownedItems: Record<string, OwnedItem> | undefined,
  x: number,
  y: number,
  scale: number,
  pose: 'idle0' | 'idle1' | 'attack',
  timeSec: number,
  swingProgress = 0
): void {
  const heroDef = HERO_MAP[heroId];
  if (!heroDef) return;
  const app = heroDef.appearance;
  const frame = pose === 'idle1' ? 1 : 0;
  const flap = Math.round(Math.sin(timeSec * 4.4));

  const eqKey = `${heroId}_vt${visualTier}_${frame}_${flap}_${equipped.wings}_${equipped.armor}_${equipped.hat}_${equipped.offhand}`;

  const bodyCanvas = getCached(eqKey, () => {
    const b = new PixelBuffer(32, 36);
    const wingsItem = equipped.wings ? GEAR_MAP[equipped.wings] : null;
    const armorItem = equipped.armor ? GEAR_MAP[equipped.armor] : null;
    const hatItem = equipped.hat ? GEAR_MAP[equipped.hat] : null;
    const offhandItem = equipped.offhand ? GEAR_MAP[equipped.offhand] : null;
    const bob = frame === 1 ? 1 : 0;

    // 1. Wings / Cape: Equipped OR Hero's Intrinsic Visual Evolution Wings/Cape!
    if (wingsItem) {
      paintHeroWings(b, wingsItem.shape, wingsItem.palette, flap);
    } else if (visualTier >= 3) {
      // Tier 3 & 4 Hero Evolution: Elemental Energy Wings unfurl naturally!
      paintHeroWings(
        b,
        heroDef.element === 'shadow' || heroDef.element === 'fire' ? 'dragon_wings' : 'angel_wings',
        { primary: app.auraColor, secondary: app.trim, accent: '#ffd166', glow: app.auraColor },
        flap
      );
    } else if (visualTier >= 1) {
      // Tier 1+ Hero Evolution: Flowing battle cape!
      paintHeroWings(
        b,
        'cape',
        { primary: app.trim, secondary: app.armorSecondary, accent: '#ffd166' },
        flap
      );
    }

    // 2. Legs & Boots
    b.shadedRect(12, 23, 3, 9, app.armorSecondary);
    b.shadedRect(17, 23, 3, 9, app.armorSecondary);
    b.shadedRect(11, 29, 4, 3, visualTier >= 2 ? app.trim : '#5c4433');
    b.shadedRect(17, 29, 4, 3, visualTier >= 2 ? app.trim : '#5c4433');

    // 3. Torso / Armor (Distinct Role Silhouette or Equipped Armor!)
    if (armorItem) {
      paintHeroArmor(b, armorItem.shape, armorItem.palette);
    } else {
      paintDistinctHeroBody(b, heroDef, visualTier, bob);
    }

    // 4. Arms (matching hero skin tone)
    const faceProfile = getHeroFaceProfile(heroDef);
    b.shadedRect(10, 16 + bob, 2, 6, shadeColor(faceProfile.skinTone, -0.1));
    b.shadedRect(20, 16 + bob, 2, 6, faceProfile.skinTone);

    // 5. Distinct Head, Hairstyle, Skin Tone, Eyes & Facial Features!
    paintDistinctHeroHeadAndFace(b, heroDef, bob);

    // 6. Hat / Helm OR Hero's Intrinsic Evolution Crown / Horns / Halo!
    if (hatItem) {
      paintHeroHat(b, hatItem.shape, hatItem.palette);
    } else if (visualTier >= 4) {
      paintHeroHat(b, 'halo', { primary: '#ffd166', secondary: app.auraColor, accent: '#ffffff' });
      paintHeroHat(b, heroDef.element === 'shadow' ? 'demon_horns' : 'crown', {
        primary: app.auraColor,
        secondary: app.trim,
        accent: '#ffd166',
      });
    } else if (visualTier >= 2) {
      paintHeroHat(
        b,
        heroDef.element === 'shadow' ? 'demon_horns' : heroDef.element === 'ice' ? 'tiara' : 'crown',
        { primary: '#ffd166', secondary: app.trim, accent: app.auraColor }
      );
    }

    // 7. Offhand
    if (offhandItem) {
      paintHeroOffhand(b, offhandItem.shape, offhandItem.palette, flap);
    }

    b.applyColoredOutline();
    return b.toCanvas();
  });

  // Tier 4 Awakened Rotating Magic Rune Circle beneath feet!
  if (visualTier >= 4) {
    ctx.save();
    ctx.strokeStyle = app.auraColor;
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(timeSec * 5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 16 * scale, y + 32 * scale, 16 * scale, 5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Tier 2+ Radiant Elemental Aura Glow behind hero (also Secret & Signature Resonance!)
  const wpnItemPre = equipped.weapon ? GEAR_MAP[equipped.weapon] : null;
  const hasSignatureResonance = Boolean(
    heroDef.signatureWeaponId && wpnItemPre && wpnItemPre.id === heroDef.signatureWeaponId
  );

  if (
    visualTier >= 2 ||
    heroDef.rarity === 'secret' ||
    heroDef.rarity === 'mythic' ||
    heroDef.rarity === 'legendary' ||
    hasSignatureResonance
  ) {
    const auraCol =
      heroDef.rarity === 'secret'
        ? '#00f5d4'
        : hasSignatureResonance && wpnItemPre?.signatureBonus
          ? wpnItemPre.signatureBonus.vfxColor
          : app.auraColor;
    const auraR = (22 + visualTier * 4 + (hasSignatureResonance ? 5 : 0)) * scale;
    const grad = ctx.createRadialGradient(
      x + 16 * scale,
      y + 18 * scale,
      2,
      x + 16 * scale,
      y + 18 * scale,
      auraR
    );
    grad.addColorStop(0, `${auraCol}66`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 14 * scale, y - 10 * scale, 60 * scale, 60 * scale);
  }

  // Hero Body
  ctx.drawImage(bodyCanvas, Math.round(x), Math.round(y), Math.round(32 * scale), Math.round(36 * scale));

  // Signature Weapon Resonance Ring beneath & around hero!
  if (hasSignatureResonance) {
    const sigCol = wpnItemPre?.signatureBonus?.vfxColor ?? '#ffd166';
    ctx.save();
    ctx.strokeStyle = sigCol;
    ctx.globalAlpha = 0.6 + 0.3 * Math.sin(timeSec * 6);
    ctx.lineWidth = Math.max(1.5, scale * 0.7);
    ctx.beginPath();
    ctx.ellipse(x + 16 * scale, y + 31 * scale, 13 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Orbiting Elemental Sparkles for Tier 2+ Hero Evolution!
  if (visualTier >= 2) {
    const count = Math.min(4, visualTier);
    for (let i = 0; i < count; i += 1) {
      const ang = timeSec * 3.2 + (Math.PI * 2 * i) / count;
      const sx = x + 16 * scale + Math.cos(ang) * 14 * scale;
      const sy = y + 18 * scale + Math.sin(ang) * 9 * scale;
      ctx.fillStyle = i % 2 === 0 ? app.auraColor : '#ffd166';
      ctx.fillRect(Math.round(sx), Math.round(sy), Math.ceil(scale * 1.4), Math.ceil(scale * 1.4));
    }
  }

  // Well-proportioned Evolved Weapon anchored naturally at Hero's right hand
  const wpnItem = equipped.weapon ? GEAR_MAP[equipped.weapon] : null;
  const wpnOwned = wpnItem && ownedItems ? ownedItems[wpnItem.id] : null;
  const wpnVisualTier = wpnOwned
    ? Math.min(4, Math.max(wpnOwned.stars - 1, Math.floor(wpnOwned.enhanceLevel / 4)))
    : Math.min(4, visualTier);
  const wpnShape = wpnItem?.shape ?? app.weaponShape;
  const weaponCanvas = getWeaponCanvas(wpnItem, app.weaponShape, app.auraColor, wpnVisualTier);

  // Heroic RPG-proportioned weapon scale (readable, weighty, balanced — neither tiny nor oversized!)
  const wpnFit =
    wpnShape === 'greatsword' || wpnShape === 'dragonblade'
      ? { factor: 0.84, gripX: 8, gripY: 23 }
      : wpnShape === 'scythe' || wpnShape === 'spear'
        ? { factor: 0.86, gripX: 12, gripY: 19 }
        : wpnShape === 'staff' || wpnShape === 'wand'
          ? { factor: 0.84, gripX: 12, gripY: 20 }
          : wpnShape === 'bow'
            ? { factor: 0.74, gripX: 20, gripY: 16 }
            : wpnShape === 'axe'
              ? { factor: 0.78, gripX: 10, gripY: 22 }
              : { factor: 0.76, gripX: 8, gripY: 23 }; // sword, katana

  const wpnDrawSize = 32 * scale * wpnFit.factor;
  const handX = x + 21 * scale;
  const handY = y + (20.5 + (frame === 1 ? 1 : 0)) * scale;

  ctx.save();
  ctx.translate(Math.round(handX), Math.round(handY));
  const angle =
    swingProgress > 0 ? -1.25 + swingProgress * 2.55 : Math.sin(timeSec * 2.5) * 0.08;
  ctx.rotate(angle);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    weaponCanvas,
    Math.round(-(wpnFit.gripX / 32) * wpnDrawSize),
    Math.round(-(wpnFit.gripY / 32) * wpnDrawSize),
    Math.round(wpnDrawSize),
    Math.round(wpnDrawSize)
  );
  ctx.restore();
}

/** Zoomed Upper-Body / Face Portrait for Battle HUD & Epic Seven S3 Cut-Ins! */
export function drawHeroPortrait(
  ctx: CanvasRenderingContext2D,
  heroId: string,
  visualTier: number,
  equipped: Record<GearSlot, string | null>,
  size: number
): void {
  const heroDef = HERO_MAP[heroId];
  if (!heroDef) return;
  const app = heroDef.appearance;

  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;

  // Dynamic elemental backdrop gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#130e24');
  grad.addColorStop(0.65, `${app.auraColor}44`);
  grad.addColorStop(1, '#090612');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const key = `portrait_${heroId}_vt${visualTier}_${equipped.armor}_${equipped.hat}_${equipped.wings}`;
  const bustCanvas = getCached(key, () => {
    const b = new PixelBuffer(32, 36);
    const wingsItem = equipped.wings ? GEAR_MAP[equipped.wings] : null;
    const armorItem = equipped.armor ? GEAR_MAP[equipped.armor] : null;
    const hatItem = equipped.hat ? GEAR_MAP[equipped.hat] : null;

    if (wingsItem) paintHeroWings(b, wingsItem.shape, wingsItem.palette, 0);
    else if (visualTier >= 3) {
      paintHeroWings(
        b,
        heroDef.element === 'shadow' || heroDef.element === 'fire' ? 'dragon_wings' : 'angel_wings',
        { primary: app.auraColor, secondary: app.trim, accent: '#ffd166', glow: app.auraColor },
        0
      );
    }

    if (armorItem) paintHeroArmor(b, armorItem.shape, armorItem.palette);
    else paintDistinctHeroBody(b, heroDef, visualTier, 0);

    paintDistinctHeroHeadAndFace(b, heroDef, 0);

    if (hatItem) paintHeroHat(b, hatItem.shape, hatItem.palette);
    else if (visualTier >= 4) {
      paintHeroHat(b, 'halo', { primary: '#ffd166', secondary: app.auraColor, accent: '#ffffff' });
      paintHeroHat(b, heroDef.element === 'shadow' ? 'demon_horns' : 'crown', {
        primary: app.auraColor,
        secondary: app.trim,
        accent: '#ffd166',
      });
    } else if (visualTier >= 2) {
      paintHeroHat(
        b,
        heroDef.element === 'shadow' ? 'demon_horns' : heroDef.element === 'ice' ? 'tiara' : 'crown',
        { primary: '#ffd166', secondary: app.trim, accent: app.auraColor }
      );
    }

    b.applyColoredOutline();
    return b.toCanvas();
  });

  // Crop upper bust (x: 4..28, y: 0..23) so the hero's distinct face & hair fill the portrait!
  ctx.drawImage(bustCanvas, 4, 0, 24, 24, 0, 0, size, size);
}

// ============================================================================
// 3. EVOLVING GEAR ICON PREVIEW (Visibly Changes at ★2, ★3, ★4, ★5 / +12!)
// ============================================================================
export function drawGearPreview(
  ctx: CanvasRenderingContext2D,
  item: GearItem,
  canvasSize: number,
  silhouette = false,
  visualTier = 0
): void {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.imageSmoothingEnabled = false;

  if (!silhouette && (item.palette.glow || visualTier >= 2)) {
    const glowCol = item.palette.glow ?? item.palette.accent;
    const grad = ctx.createRadialGradient(
      canvasSize / 2,
      canvasSize / 2,
      2,
      canvasSize / 2,
      canvasSize / 2,
      canvasSize * (0.44 + visualTier * 0.04)
    );
    grad.addColorStop(0, `${glowCol}${visualTier >= 3 ? '88' : '55'}`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasSize, canvasSize);
  }

  const iconCanvas = getCached(`icon_${item.id}_t${visualTier}_${silhouette ? 'sil' : 'col'}`, () => {
    let b: PixelBuffer;
    if (item.slot === 'weapon') {
      b = buildWeaponBuffer(item.shape, item.palette, visualTier);
    } else {
      b = new PixelBuffer(32, 32);
      if (item.slot === 'wings') paintHeroWings(b, item.shape, item.palette, 0);
      else if (item.slot === 'armor') paintHeroArmor(b, item.shape, item.palette);
      else if (item.slot === 'hat') paintHeroHat(b, item.shape, item.palette);
      else paintHeroOffhand(b, item.shape, item.palette, 0);
      // Visual evolution gem & starlight sparks on armor/hat/shield/wings!
      if (visualTier >= 2) {
        b.set(6, 8, '#ffd166');
        b.set(25, 8, '#ffd166');
      }
      if (visualTier >= 4) {
        b.rect(4, 4, 2, 2, '#ffffff');
        b.rect(26, 4, 2, 2, '#ffffff');
      }
      b.applyColoredOutline();
    }

    if (silhouette) b.applySilhouette('#141026');

    const bounds = b.getBounds();
    const full = b.toCanvas();
    if (!bounds) return full;
    const cw = bounds.maxX - bounds.minX + 1;
    const ch = bounds.maxY - bounds.minY + 1;
    const cropped = document.createElement('canvas');
    cropped.width = cw;
    cropped.height = ch;
    const cctx = cropped.getContext('2d');
    if (cctx) cctx.drawImage(full, bounds.minX, bounds.minY, cw, ch, 0, 0, cw, ch);
    return cropped;
  });

  const scale = Math.max(1, (canvasSize * 0.8) / Math.max(iconCanvas.width, iconCanvas.height));
  const dw = Math.round(iconCanvas.width * scale);
  const dh = Math.round(iconCanvas.height * scale);
  ctx.drawImage(
    iconCanvas,
    Math.floor((canvasSize - dw) / 2),
    Math.floor((canvasSize - dh) / 2),
    dw,
    dh
  );
}

// ============================================================================
// 4. TERRARIA-GRADE MONSTERS (36x36) & MASSIVE BOSSES (60x60)
// ============================================================================
function buildMonsterBuffer(monster: MonsterDef, frame: number, hitFlash: boolean): PixelBuffer {
  const size = monster.isBoss ? 60 : 36;
  const b = new PixelBuffer(size, size);
  const { main: M, light: L, dark: D, accent: A, eye: E } = monster.palette;
  const mR = makeRamp(M);
  const aR = makeRamp(A);
  const flap = frame === 1 ? 3 : -2;
  const bob = frame === 1 ? 1 : 0;

  if (monster.isBoss) {
    if (monster.archetype === 'lich') {
      b.tri(30, 18, 9, 54, 51, 54, M, true);
      b.tri(30, 22, 16, 54, 44, 54, D, true);
      b.ellipse(17, 25, 8, 5, D, true);
      b.ellipse(43, 25, 8, 5, D, true);
      b.ellipse(30, 32, 7, 8, A, true);
      b.rect(25, 29, 10, 2, L);
      b.rect(25, 33, 10, 2, L);
      b.ellipse(30, 15 + bob, 9, 8, L, true);
      b.rect(24, 19 + bob, 12, 4, shadeColor(L, -0.15));
      b.rect(26, 15 + bob, 2, 2, E);
      b.rect(33, 15 + bob, 2, 2, E);
      b.shadedRect(21, 5 + bob, 18, 5, A);
      b.tri(28, 5 + bob, 30, 0 + bob, 32, 5 + bob, aR.hi, false);
      b.ellipse(8, 34 + flap, 5, 5, L, true);
      b.ellipse(52, 34 - flap, 5, 5, L, true);
      b.line(8, 10 + flap, 8, 50 + flap, L, 2);
      b.tri(8, 10 + flap, 22, 4 + flap, 14, 16 + flap, E, true);
    } else if (monster.archetype === 'golem') {
      b.shadedRect(16, 18, 28, 26, M);
      b.shadedRect(18, 43, 9, 13, D);
      b.shadedRect(33, 43, 9, 13, D);
      b.tri(15, 22, 9, 8, 21, 18, L, true);
      b.tri(45, 22, 51, 8, 39, 18, L, true);
      b.shadedRect(21, 10 + bob, 18, 11, M);
      b.rect(25, 14 + bob, 4, 3, E);
      b.rect(31, 14 + bob, 4, 3, E);
      b.ellipse(30, 30, 7, 7, A, true);
      b.ellipse(30, 30, 3.5, 3.5, '#ffffff', false);
      b.shadedRect(2, 26 + flap, 11, 13, M);
      b.shadedRect(47, 26 - flap, 11, 13, M);
    } else if (monster.archetype === 'dragon') {
      b.tri(25, 26, 2, 6 + flap, 6, 34 + flap, M, true);
      b.tri(25, 26, 6, 34 + flap, 18, 36, L, true);
      b.line(25, 24, 2, 6 + flap, A, 2);
      b.tri(35, 26, 58, 6 + flap, 54, 34 + flap, M, true);
      b.tri(35, 26, 54, 34 + flap, 42, 36, L, true);
      b.line(35, 24, 58, 6 + flap, A, 2);
      b.ellipse(30, 36, 12, 14, D, true);
      b.ellipse(30, 38, 7, 10, L, true);
      b.ellipse(30, 17 + bob, 11, 8, M, true);
      b.tri(21, 14 + bob, 13, 3 + bob, 24, 11 + bob, A, true);
      b.tri(39, 14 + bob, 47, 3 + bob, 36, 11 + bob, A, true);
      b.rect(24, 16 + bob, 4, 2, E);
      b.rect(32, 16 + bob, 4, 2, E);
      b.shadedRect(17, 48, 8, 6, M);
      b.shadedRect(35, 48, 8, 6, M);
    } else if (monster.archetype === 'phoenix') {
      b.tri(27, 26, 1, 8 + flap, 6, 36 + flap, M, true);
      b.tri(27, 27, 5, 14 + flap, 10, 34 + flap, L, true);
      b.tri(33, 26, 59, 8 + flap, 54, 36 + flap, M, true);
      b.tri(33, 27, 55, 14 + flap, 50, 34 + flap, L, true);
      b.tri(25, 38, 18, 57, 30, 52, A, true);
      b.tri(35, 38, 42, 57, 30, 52, A, true);
      b.ellipse(30, 30, 9, 12, M, true);
      b.ellipse(30, 30, 5, 8, L, true);
      b.ellipse(30, 15 + bob, 7, 7, M, true);
      b.tri(26, 10 + bob, 30, 1 + bob, 34, 10 + bob, L, true);
      b.rect(26, 14 + bob, 2, 2, E);
      b.rect(32, 14 + bob, 2, 2, E);
    } else {
      b.tri(24, 20, 1, 4 + flap, 8, 22, D, true);
      b.tri(36, 20, 59, 4 + flap, 52, 22, D, true);
      b.tri(24, 28, 1, 20 - flap, 7, 36, M, true);
      b.tri(36, 28, 59, 20 - flap, 53, 36, M, true);
      b.tri(24, 36, 4, 38 + flap, 12, 48, L, true);
      b.tri(36, 36, 56, 38 + flap, 48, 48, L, true);
      b.tri(30, 20, 16, 54, 44, 54, D, true);
      b.shadedRect(21, 22, 18, 18, M);
      b.ellipse(30, 31, 6, 5, E, true);
      b.rect(29, 27, 2, 8, A);
      b.ellipse(30, 13 + bob, 8, 7, D, true);
      b.tri(22, 11 + bob, 12, 1 + bob, 21, 16 + bob, L, true);
      b.tri(38, 11 + bob, 48, 1 + bob, 39, 16 + bob, L, true);
      b.shadedRect(24, 2 + bob, 12, 3, A);
      b.rect(25, 13 + bob, 3, 2, E);
      b.rect(32, 13 + bob, 3, 2, E);
      b.line(8, 24 + flap, 8, 50 + flap, E, 3);
      b.line(52, 24 - flap, 52, 50 - flap, E, 3);
    }
  } else {
    if (monster.archetype === 'goblin') {
      b.tri(10, 12, 4, 9, 11, 15, M, true);
      b.tri(26, 12, 32, 9, 25, 15, M, true);
      b.ellipse(18, 13 + bob, 7, 6, M, true);
      b.tri(15, 8 + bob, 18, 2 + bob, 21, 8 + bob, A, true);
      b.rect(14, 12 + bob, 2, 2, E);
      b.rect(20, 12 + bob, 2, 2, E);
      b.shadedRect(12, 19, 12, 10, A);
      b.shadedRect(12, 28, 4, 5, D);
      b.shadedRect(20, 28, 4, 5, D);
      b.line(6, 14, 9, 27, L, 2);
    } else if (monster.archetype === 'wolf') {
      b.tri(24, 20, 34, 13 + flap, 30, 24, A, true);
      b.ellipse(21, 22, 9, 6, M, true);
      b.ellipse(13, 15 + bob, 7, 6, M, true);
      b.tri(9, 11 + bob, 8, 4 + bob, 13, 10 + bob, M, true);
      b.tri(15, 10 + bob, 18, 4 + bob, 19, 11 + bob, M, true);
      b.rect(9, 14 + bob, 3, 2, E);
      b.rect(14, 14 + bob, 3, 2, E);
      b.shadedRect(11, 26, 4, 7, D);
      b.shadedRect(23, 26, 4, 7, D);
    } else if (monster.archetype === 'skeleton' || monster.archetype === 'lich') {
      b.ellipse(18, 11 + bob, 6, 6, M, true);
      b.tri(12, 9 + bob, 9, 3 + bob, 14, 7 + bob, A, true);
      b.tri(24, 9 + bob, 27, 3 + bob, 22, 7 + bob, A, true);
      b.rect(15, 10 + bob, 2, 2, E);
      b.rect(20, 10 + bob, 2, 2, E);
      b.shadedRect(12, 17, 12, 11, D);
      b.shadedRect(13, 28, 3, 6, M);
      b.shadedRect(20, 28, 3, 6, M);
      b.line(6, 9, 9, 26, L, 2);
    } else if (monster.archetype === 'vampire') {
      b.tri(14, 16, 2, 7 + flap, 5, 24 + flap, M, true);
      b.tri(22, 16, 34, 7 + flap, 31, 24 + flap, M, true);
      b.tri(18, 16, 10, 32, 26, 32, D, true);
      b.ellipse(18, 12 + bob, 6, 6, L, true);
      b.rect(15, 11 + bob, 2, 2, E);
      b.rect(20, 11 + bob, 2, 2, E);
    } else if (monster.archetype === 'golem') {
      b.shadedRect(10, 12, 16, 16, M);
      b.shadedRect(4, 14 + bob, 6, 12, M);
      b.shadedRect(26, 14 + bob, 6, 12, M);
      b.rect(14, 15, 3, 2, E);
      b.rect(20, 15, 3, 2, E);
      b.ellipse(18, 22, 3.5, 3.5, A, true);
      b.shadedRect(11, 27, 5, 7, D);
      b.shadedRect(20, 27, 5, 7, D);
    } else if (monster.archetype === 'imp') {
      b.tri(13, 16, 4, 10 + flap, 8, 22, D, true);
      b.tri(23, 16, 32, 10 + flap, 28, 22, D, true);
      b.ellipse(18, 19 + bob, 7, 9, M, true);
      b.rect(15, 15 + bob, 2, 2, E);
      b.rect(20, 15 + bob, 2, 2, E);
      b.line(6, 8, 6, 31, A, 2);
    } else if (monster.archetype === 'owl') {
      b.tri(12, 17, 3, 11 + flap, 7, 25, M, true);
      b.tri(24, 17, 33, 11 + flap, 29, 25, M, true);
      b.ellipse(18, 19 + bob, 8, 10, M, true);
      b.rect(14, 14 + bob, 3, 3, E);
      b.rect(20, 14 + bob, 3, 3, E);
    } else {
      b.tri(14, 17, 2, 6 + flap, 5, 24 + flap, M, true);
      b.tri(22, 17, 34, 6 + flap, 31, 24 + flap, M, true);
      b.ellipse(18, 20 + bob, 7, 9, D, true);
      b.ellipse(18, 12 + bob, 6, 5, M, true);
      b.rect(15, 11 + bob, 2, 2, E);
      b.rect(20, 11 + bob, 2, 2, E);
      b.line(18, 28, 24, 34, mR.mid, 2);
    }
  }

  b.applyColoredOutline();
  if (hitFlash) b.applyHitFlash();
  return b;
}

export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  monster: MonsterDef,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  hitFlash: boolean
): void {
  const frame = Math.floor(timeSec * 2.8) % 2;
  const key = `mon_${monster.id}_${monster.isBoss ? 'B' : 'N'}_${frame}_${hitFlash ? 'H' : '0'}`;
  const canvas = getCached(key, () => buildMonsterBuffer(monster, frame, hitFlash).toCanvas());
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    canvas,
    Math.round(x),
    Math.round(y),
    Math.round(canvas.width * scale),
    Math.round(canvas.height * scale)
  );
}
