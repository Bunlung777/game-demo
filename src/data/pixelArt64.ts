import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearSlot, HeroDef, Rarity } from '../types/game';

/**
 * STRICT 64x64 NATIVE ANIME PIXEL ART ENGINE
 * - Native grid: 64x64 integer pixels (PixelBuffer(64, 64))
 * - Zero anti-aliasing, zero subpixel blur, transparent PNG background
 * - Classic JRPG 4-tone hue-shifted color clustering + 1px colored pixel outline
 * - Unified proportions across all 100 Anime heroes + iconic bespoke anime designs
 */

export const PIXEL_SPRITE_SIZE = 64;

const sprite64Cache = new Map<string, HTMLCanvasElement>();
const png64Cache = new Map<string, string>();

type HeroPose64 = 'idle0' | 'idle1' | 'attack';

interface AnimeStyleSpec {
  hairStyle:
    | 'gojo'
    | 'itachi'
    | 'naruto'
    | 'luffy'
    | 'ichigo'
    | 'tanjiro'
    | 'zoro'
    | 'sasuke'
    | 'vegeta'
    | 'goku'
    | 'killua'
    | 'saber'
    | 'sukuna'
    | 'rimuru'
    | 'kirito'
    | 'guts'
    | 'nezuko'
    | 'giyu'
    | 'frieren'
    | 'denji'
    | 'gilgamesh'
    | 'levi'
    | 'mikasa'
    | 'allmight'
    | 'makima'
    | 'rengoku'
    | 'asuna'
    | 'emilia'
    | 'escanor'
    | 'selena'
    | 'spiky'
    | 'long'
    | 'twintails'
    | 'bob'
    | 'ponytail'
    | 'swept';
  outfitStyle:
    | 'gojo_uniform'
    | 'akatsuki'
    | 'naruto_jacket'
    | 'luffy_g5'
    | 'shinigami'
    | 'tanjiro_haori'
    | 'zoro_coat'
    | 'sasuke_robe'
    | 'saiyan_armor'
    | 'goku_gi'
    | 'killua_shirt'
    | 'saber_knight'
    | 'sukuna_kimono'
    | 'rimuru_lord'
    | 'kirito_coat'
    | 'berserker'
    | 'nezuko_kimono'
    | 'giyu_haori'
    | 'frieren_mage'
    | 'denji_suit'
    | 'gilgamesh_gold'
    | 'survey_corps'
    | 'mikasa_scarf'
    | 'allmight_suit'
    | 'makima_suit'
    | 'rengoku_cape'
    | 'asuna_kob'
    | 'emilia_dress'
    | 'escanor_gold'
    | 'selena_eclipse'
    | 'jrpg_plate'
    | 'jrpg_mage'
    | 'jrpg_ninja'
    | 'jrpg_samurai'
    | 'jrpg_cleric';
  faceTrait?:
    | 'blindfold'
    | 'six_eyes'
    | 'sharingan'
    | 'whiskers_headband'
    | 'luffy_grin'
    | 'tanjiro_scar'
    | 'zoro_scar'
    | 'sukuna_marks'
    | 'bamboo_muzzle'
    | 'chainsaw_head'
    | 'mustache'
    | 'elf_ears'
    | 'tiara';
  specialWeapon?:
    | 'hollow_purple'
    | 'rasengan'
    | 'dual_blades'
    | 'triple_katana'
    | 'dragonslayer'
    | 'excalibur'
    | 'chainsaw_arms'
    | 'rhitta_axe'
    | 'zangetsu'
    | 'totsuka_blade'
    | 'luffy_aura'
    | 'frieren_staff';
  eyeColor?: string;
  skinTone?: string;
  hairOverride?: string;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const BESPOKE_SPECS: Record<string, AnimeStyleSpec> = {
  h_sec_aether: {
    hairStyle: 'gojo',
    outfitStyle: 'gojo_uniform',
    faceTrait: 'blindfold',
    specialWeapon: 'hollow_purple',
    eyeColor: '#38bdf8',
  },
  h_sec_nyx: {
    hairStyle: 'itachi',
    outfitStyle: 'akatsuki',
    faceTrait: 'sharingan',
    specialWeapon: 'totsuka_blade',
    eyeColor: '#ef4444',
  },
  h_sec_ignis: {
    hairStyle: 'naruto',
    outfitStyle: 'naruto_jacket',
    faceTrait: 'whiskers_headband',
    specialWeapon: 'rasengan',
    eyeColor: '#38bdf8',
  },
  h_sec_glacia: {
    hairStyle: 'luffy',
    outfitStyle: 'luffy_g5',
    faceTrait: 'luffy_grin',
    specialWeapon: 'luffy_aura',
    eyeColor: '#ef4444',
  },
  h_sec_zeus: {
    hairStyle: 'ichigo',
    outfitStyle: 'shinigami',
    specialWeapon: 'zangetsu',
    eyeColor: '#b45309',
  },
  h_selena_eclipse: {
    hairStyle: 'selena',
    outfitStyle: 'selena_eclipse',
    faceTrait: 'tiara',
    eyeColor: '#ffd166',
  },
  h_phoenixia: {
    hairStyle: 'tanjiro',
    outfitStyle: 'tanjiro_haori',
    faceTrait: 'tanjiro_scar',
    eyeColor: '#991b1b',
    hairOverride: '#5c141d',
  },
  h_chronos: {
    hairStyle: 'zoro',
    outfitStyle: 'zoro_coat',
    faceTrait: 'zoro_scar',
    specialWeapon: 'triple_katana',
    eyeColor: '#475569',
    hairOverride: '#22c55e',
  },
  h_obsidian: {
    hairStyle: 'sasuke',
    outfitStyle: 'sasuke_robe',
    faceTrait: 'sharingan',
    eyeColor: '#ef4444',
    hairOverride: '#181822',
  },
  h_drago: {
    hairStyle: 'vegeta',
    outfitStyle: 'saiyan_armor',
    eyeColor: '#a855f7',
    hairOverride: '#7e22ce',
  },
  h_noctis: {
    hairStyle: 'killua',
    outfitStyle: 'killua_shirt',
    eyeColor: '#38bdf8',
    hairOverride: '#e2e8f0',
  },
  h_aurora: {
    hairStyle: 'asuna',
    outfitStyle: 'asuna_kob',
    eyeColor: '#b45309',
    hairOverride: '#d97706',
  },
  h_myth_valkyria: {
    hairStyle: 'saber',
    outfitStyle: 'saber_knight',
    specialWeapon: 'excalibur',
    eyeColor: '#10b981',
  },
  h_myth_crimson: {
    hairStyle: 'sukuna',
    outfitStyle: 'sukuna_kimono',
    faceTrait: 'sukuna_marks',
    eyeColor: '#ef4444',
  },
  h_myth_borealis: {
    hairStyle: 'rimuru',
    outfitStyle: 'rimuru_lord',
    eyeColor: '#fbbf24',
  },
  h_myth_zephyrus: {
    hairStyle: 'kirito',
    outfitStyle: 'kirito_coat',
    specialWeapon: 'dual_blades',
    eyeColor: '#475569',
  },
  h_myth_solarius: {
    hairStyle: 'escanor',
    outfitStyle: 'escanor_gold',
    faceTrait: 'mustache',
    specialWeapon: 'rhitta_axe',
    eyeColor: '#38bdf8',
  },
  h_myth_morpheus: {
    hairStyle: 'guts',
    outfitStyle: 'berserker',
    specialWeapon: 'dragonslayer',
    eyeColor: '#ef4444',
  },
  h_leg_kagura: {
    hairStyle: 'nezuko',
    outfitStyle: 'nezuko_kimono',
    faceTrait: 'bamboo_muzzle',
    eyeColor: '#f472b6',
  },
  h_leg_ryoma: {
    hairStyle: 'giyu',
    outfitStyle: 'giyu_haori',
    eyeColor: '#2563eb',
  },
  h_leg_freya: {
    hairStyle: 'frieren',
    outfitStyle: 'frieren_mage',
    faceTrait: 'elf_ears',
    specialWeapon: 'frieren_staff',
    eyeColor: '#10b981',
  },
  h_leg_lucifer: {
    hairStyle: 'denji',
    outfitStyle: 'denji_suit',
    faceTrait: 'chainsaw_head',
    specialWeapon: 'chainsaw_arms',
    eyeColor: '#fbbf24',
  },
  h_leg_apollo: {
    hairStyle: 'gilgamesh',
    outfitStyle: 'gilgamesh_gold',
    eyeColor: '#ef4444',
  },
  h_leg_leviathan: {
    hairStyle: 'levi',
    outfitStyle: 'survey_corps',
    specialWeapon: 'dual_blades',
    eyeColor: '#64748b',
  },
  h_leg_titus: {
    hairStyle: 'allmight',
    outfitStyle: 'allmight_suit',
    eyeColor: '#38bdf8',
  },
  h_leg_sylvia: {
    hairStyle: 'makima',
    outfitStyle: 'makima_suit',
    eyeColor: '#facc15',
  },
  h_leg_dante: {
    hairStyle: 'rengoku',
    outfitStyle: 'rengoku_cape',
    eyeColor: '#f97316',
  },
  h_leg_lilith: {
    hairStyle: 'mikasa',
    outfitStyle: 'mikasa_scarf',
    specialWeapon: 'dual_blades',
    eyeColor: '#334155',
  },
  h_leg_seraph: {
    hairStyle: 'emilia',
    outfitStyle: 'emilia_dress',
    faceTrait: 'elf_ears',
    eyeColor: '#a855f7',
  },
  h_leg_bjorn: {
    hairStyle: 'goku',
    outfitStyle: 'goku_gi',
    eyeColor: '#cbd5e1',
  },
};

function getStyleSpec(hero: HeroDef): AnimeStyleSpec {
  const bespoke = BESPOKE_SPECS[hero.id];
  if (bespoke) return bespoke;

  const h = hashStr(hero.id);
  const genericHairs: AnimeStyleSpec['hairStyle'][] = [
    'spiky',
    'long',
    'twintails',
    'bob',
    'ponytail',
    'swept',
  ];
  const roleOutfitMap: Record<HeroDef['role'], AnimeStyleSpec['outfitStyle']> = {
    tank: 'jrpg_plate',
    striker: h % 2 === 0 ? 'jrpg_samurai' : 'jrpg_plate',
    mage: 'jrpg_mage',
    healer: 'jrpg_cleric',
    assassin: 'jrpg_ninja',
  };

  return {
    hairStyle: genericHairs[h % genericHairs.length],
    outfitStyle: roleOutfitMap[hero.role],
    faceTrait: hero.rarity === 'epic' && h % 3 === 0 ? 'tiara' : undefined,
    eyeColor: hero.appearance.eye,
  };
}

// ============================================================================
// CORE PIXEL ART DRAWING PRIMITIVES (STRICT INTEGER GRID, ZERO AA)
// ============================================================================

function fillRoundedBox(
  b: PixelBuffer,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
): void {
  b.rect(x + 1, y, w - 2, h, col);
  b.rect(x, y + 1, w, h - 2, col);
}

function drawPixelSpike(
  b: PixelBuffer,
  tipX: number,
  tipY: number,
  baseY: number,
  halfBaseW: number,
  col: string,
  hiCol?: string
): void {
  const dir = baseY >= tipY ? 1 : -1;
  const height = Math.max(1, Math.abs(baseY - tipY));
  for (let i = 0; i <= height; i += 1) {
    const py = tipY + i * dir;
    const t = i / height;
    const hw = Math.floor(t * halfBaseW);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const c = hiCol && dx < 0 && i > 1 && i < height - 1 ? hiCol : col;
      b.set(tipX + dx, py, c);
    }
  }
}

function paintRarityBackAura64(
  b: PixelBuffer,
  rarity: Rarity,
  auraColor: string,
  visualTier: number,
  bob: number
): void {
  const aura = makeRamp(auraColor);

  // Character-matched Rising Pixel Energy Wisps for Secret / Mythic / High-Tier Evolution!
  // (No generic fairy wings that clash with iconic anime silhouettes!)
  if (rarity === 'secret' || visualTier >= 4) {
    const flameBases: Array<[number, number, number]> = [
      [13, 52, 12],
      [17, 46, 15],
      [44, 46, 15],
      [48, 52, 11],
      [21, 18, 9],
      [40, 18, 9],
    ];
    flameBases.forEach(([fx, fy, fh], idx) => {
      const shift = idx % 2 === 0 ? bob : -bob;
      drawPixelSpike(b, fx, fy - fh + shift, fy + shift, 2, aura.sh, aura.mid);
      b.rect(fx, fy - Math.floor(fh * 0.65) + shift, 1, Math.floor(fh * 0.45), aura.hi);
      b.set(fx, fy - fh + shift, '#ffffff');
    });
  }

  // Rarity pixel stars / embers around silhouette (R clean, SR+, SSR+, UR+, Secret!)
  const sparkCoords: Array<[number, number]> =
    rarity === 'secret'
      ? [
          [8, 10],
          [54, 11],
          [6, 34],
          [56, 32],
          [11, 55],
          [52, 54],
        ]
      : rarity === 'mythic'
        ? [
            [10, 12],
            [52, 14],
            [9, 44],
            [54, 42],
          ]
        : rarity === 'legendary' || visualTier >= 2
          ? [
              [11, 14],
              [52, 16],
              [11, 46],
            ]
          : [];

  sparkCoords.forEach(([sx, sy], idx) => {
    const yy = sy + (idx % 2 === 0 ? bob : -bob);
    const col = idx % 2 === 0 ? '#ffffff' : aura.hi;
    b.set(sx, yy, col);
    b.set(sx - 1, yy, aura.mid);
    b.set(sx + 1, yy, aura.mid);
    b.set(sx, yy - 1, aura.mid);
    b.set(sx, yy + 1, aura.mid);
  });
}

function paintBackHair64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  hairHex: string,
  cx: number,
  hy: number,
  bob: number
): void {
  const hr = makeRamp(hairHex);
  const hs = spec.hairStyle;

  if (
    hs === 'long' ||
    hs === 'rimuru' ||
    hs === 'nezuko' ||
    hs === 'asuna' ||
    hs === 'emilia' ||
    hs === 'makima' ||
    hs === 'selena'
  ) {
    // Flowing long anime back hair down to waist
    const tipCol = hs === 'nezuko' ? '#f97316' : hr.sh;
    b.rect(cx - 12, hy + 6, 24, 24, hr.sh);
    b.rect(cx - 11, hy + 8, 22, 18, hr.mid);
    b.rect(cx - 13, hy + 16 + bob, 4, 16, hr.sh);
    b.rect(cx + 9, hy + 16 + bob, 4, 16, hr.sh);
    b.rect(cx - 10, hy + 28, 20, 5, tipCol);
    // Hair luster pixels
    b.rect(cx - 11, hy + 14, 2, 7, hr.hi);
    b.rect(cx + 9, hy + 14, 2, 7, hr.hi);
  } else if (hs === 'twintails' || hs === 'frieren') {
    // Twin-tails framing left & right
    for (const side of [-1, 1]) {
      const tx = cx + side * 12;
      b.rect(tx - 2, hy + 7, 5, 22, hr.mid);
      b.rect(tx - 1, hy + 10, 3, 16, hr.hi);
      b.rect(tx - 2 + side, hy + 25 + bob, 4, 9, hr.sh);
      // Hair tie ribbon
      b.rect(tx - 1, hy + 7, 3, 2, hs === 'frieren' ? '#1e293b' : '#f43f5e');
    }
  } else if (hs === 'ponytail' || hs === 'itachi') {
    b.rect(cx - 10, hy + 12, 5, 16, hr.sh);
    b.rect(cx - 9, hy + 14, 3, 12, hr.mid);
  } else if (hs === 'luffy') {
    // White Gear 5 billowing cloud scarf (Hagoromo) + Straw Hat on back!
    // Straw hat rim behind shoulders
    b.ellipse(cx - 10, hy + 22, 7, 5, '#eab308');
    b.ellipse(cx - 10, hy + 22, 4, 3, '#facc15');
    b.rect(cx - 14, hy + 21, 8, 2, '#dc2626');
    // Looping white cloud scarf (Hagoromo)
    b.ellipse(cx - 14, hy + 18 + bob, 5, 4, '#f8fafc');
    b.ellipse(cx + 14, hy + 17 - bob, 5, 4, '#f8fafc');
    b.ellipse(cx - 12, hy + 12, 4, 3, '#ffffff');
    b.ellipse(cx + 12, hy + 12, 4, 3, '#ffffff');
    b.rect(cx - 14, hy + 19 + bob, 4, 2, '#cbd5e1');
    b.rect(cx + 10, hy + 18 - bob, 4, 2, '#cbd5e1');
  } else if (hs === 'rengoku') {
    // Fiery layered hair back flare
    b.rect(cx - 12, hy + 8, 24, 15, '#facc15');
    b.rect(cx - 13, hy + 16, 4, 9, '#ef4444');
    b.rect(cx + 9, hy + 16, 4, 9, '#ef4444');
    b.rect(cx - 10, hy + 21, 20, 4, '#dc2626');
  } else if (hs === 'bob' || hs === 'mikasa' || hs === 'saber') {
    b.rect(cx - 11, hy + 8, 22, 14, hr.sh);
    b.rect(cx - 10, hy + 10, 20, 10, hr.mid);
  }
}

function paintBackCape64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  armorHex: string,
  trimHex: string,
  cx: number,
  ty: number,
  bob: number
): void {
  const os = spec.outfitStyle;
  if (
    os === 'survey_corps' ||
    os === 'mikasa_scarf' ||
    os === 'rengoku_cape' ||
    os === 'berserker' ||
    os === 'rimuru_lord' ||
    os === 'selena_eclipse' ||
    os === 'jrpg_plate' ||
    os === 'jrpg_mage'
  ) {
    const capeHex =
      os === 'survey_corps' || os === 'mikasa_scarf'
        ? '#15803d'
        : os === 'rengoku_cape'
          ? '#f8fafc'
          : os === 'berserker'
            ? '#18181b'
            : os === 'rimuru_lord'
              ? '#0f172a'
              : os === 'selena_eclipse'
                ? '#4c1d95'
                : shadeColor(armorHex, -0.2);
    const cr = makeRamp(capeHex);
    const sway = bob;
    b.rect(cx - 13 - sway, ty + 1, 26 + sway * 2, 18, cr.sh);
    b.rect(cx - 12 - sway, ty + 2, 24 + sway * 2, 14, cr.mid);
    // Hem detail
    if (os === 'rengoku_cape') {
      // Iconic red-orange flame pattern on Rengoku's white cape!
      for (let fx = cx - 12; fx <= cx + 10; fx += 4) {
        b.rect(fx, ty + 15, 3, 4, '#ef4444');
        b.set(fx + 1, ty + 14, '#f97316');
      }
    } else if (os === 'berserker') {
      // Tattered cape edges
      b.rect(cx - 13, ty + 16, 4, 5, cr.deep);
      b.rect(cx - 6, ty + 17, 5, 4, cr.deep);
      b.rect(cx + 3, ty + 16, 4, 5, cr.deep);
      b.rect(cx + 9, ty + 17, 4, 4, cr.deep);
    } else {
      b.rect(cx - 12 - sway, ty + 17, 24 + sway * 2, 2, trimHex);
    }
  }
}

function paintBodyAndOutfit64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  hero: HeroDef,
  cx: number,
  ty: number,
  pose: HeroPose64
): void {
  const ar = makeRamp(hero.appearance.armorPrimary);
  const sr = makeRamp(hero.appearance.armorSecondary);
  const tr = makeRamp(hero.appearance.trim);
  const os = spec.outfitStyle;
  const stepOff = pose === 'attack' ? 2 : pose === 'idle1' ? 1 : 0;

  // 1. Legs & Boots (y = ty+15 .. ty+25 => y = 48..58)
  const legColor =
    os === 'goku_gi'
      ? '#ea580c'
      : os === 'naruto_jacket'
        ? '#f97316'
        : os === 'luffy_g5'
          ? '#f8fafc'
          : os === 'survey_corps' || os === 'mikasa_scarf'
            ? '#f1f5f9'
            : os === 'saber_knight'
              ? '#1e3a8a'
              : os === 'emilia_dress' || os === 'frieren_mage'
                ? '#f8fafc'
                : sr.sh;
  const bootColor =
    os === 'goku_gi'
      ? '#1d4ed8'
      : os === 'luffy_g5'
        ? '#b45309'
        : os === 'survey_corps' || os === 'mikasa_scarf'
          ? '#451a03'
          : os === 'allmight_suit'
            ? '#eab308'
            : os === 'gilgamesh_gold' || os === 'escanor_gold'
              ? '#ca8a04'
              : '#1e1b2e';
  const br = makeRamp(bootColor);

  // Left & Right Legs (dynamic grounded stance with natural gap!)
  b.rect(cx - 7, ty + 14, 5, 8, legColor);
  b.rect(cx + 2 + stepOff, ty + 14, 5, 8, shadeColor(legColor, -0.15));
  // Boots with pixel highlights & tapered toes
  b.rect(cx - 8, ty + 20, 6, 5, br.mid);
  b.rect(cx - 7, ty + 20, 4, 2, br.hi);
  b.rect(cx - 8, ty + 24, 6, 1, br.deep);
  b.rect(cx + 2 + stepOff, ty + 20, 6, 5, br.sh);
  b.rect(cx + 3 + stepOff, ty + 20, 4, 2, br.mid);
  b.rect(cx + 2 + stepOff, ty + 24, 6, 1, br.deep);

  // 2. Torso & Iconic Anime Costumes (y = ty .. ty+16 => y = 33..49)
  if (os === 'tanjiro_haori') {
    // Dark Demon Slayer core + ICONIC GREEN & BLACK CHECKERED HAORI!
    b.rect(cx - 8, ty, 16, 15, '#1e1b24');
    b.rect(cx - 3, ty + 1, 6, 13, '#1e1b24');
    b.rect(cx - 8, ty + 11, 16, 2, '#f8fafc'); // White slayer belt
    // Left & Right checkered haori panels (3x3 pixel checkerboard)
    for (let py = 0; py < 15; py += 1) {
      for (let px = 0; px < 6; px += 1) {
        const isGreen = (Math.floor(px / 3) + Math.floor(py / 3)) % 2 === 0;
        const col = isGreen ? '#10b981' : '#111827';
        b.set(cx - 9 + px, ty + py, col);
        b.set(cx + 4 + px, ty + py, col);
      }
    }
    // Gold buttons down center
    b.set(cx, ty + 3, '#fde047');
    b.set(cx, ty + 6, '#fde047');
  } else if (os === 'giyu_haori') {
    // Split Haori: Left solid crimson maroon, Right geometric green/yellow!
    b.rect(cx - 8, ty, 16, 15, '#1e1b24');
    b.rect(cx - 9, ty, 6, 15, '#991b1b');
    b.rect(cx - 8, ty + 1, 4, 13, '#b91c1c');
    for (let py = 0; py < 15; py += 1) {
      for (let px = 0; px < 6; px += 1) {
        const pat = (px + py) % 4 === 0 ? '#facc15' : (px + py) % 2 === 0 ? '#15803d' : '#b45309';
        b.set(cx + 4 + px, ty + py, pat);
      }
    }
    b.rect(cx - 8, ty + 11, 16, 2, '#f8fafc');
  } else if (os === 'akatsuki') {
    // Itachi's Iconic Akatsuki High-Collar Black Cloak with RED CLOUDS!
    b.rect(cx - 9, ty - 2, 18, 20, '#111118');
    b.rect(cx - 8, ty - 2, 16, 4, '#991b1b'); // Crimson inner collar lining!
    b.rect(cx - 6, ty - 1, 12, 2, '#111118');
    // Iconic Red Cloud #1 (left chest) & #2 (lower right)
    b.rect(cx - 7, ty + 5, 5, 3, '#ef4444');
    b.rect(cx - 6, ty + 4, 3, 1, '#fca5a5');
    b.rect(cx + 2, ty + 11, 5, 3, '#ef4444');
    b.rect(cx + 3, ty + 10, 3, 1, '#fca5a5');
    // Subtle vertical zip seam
    b.rect(cx, ty + 2, 1, 15, '#27272a');
  } else if (os === 'gojo_uniform') {
    // Sleek Dark-Navy Jujutsu High Uniform + High Collar + Gold Button
    b.rect(cx - 8, ty - 2, 16, 17, '#172554');
    b.rect(cx - 7, ty - 1, 14, 15, '#1e3a8a');
    b.rect(cx - 6, ty + 1, 5, 12, '#1d4ed8'); // Left light cluster
    b.rect(cx + 3, ty + 2, 4, 12, '#0f172a'); // Right shadow cluster
    b.rect(cx - 5, ty - 2, 10, 3, '#0f172a'); // High collar
    b.set(cx + 2, ty + 1, '#fde047'); // Signature swirl button
    b.rect(cx - 8, ty + 13, 16, 2, '#0f172a');
  } else if (os === 'naruto_jacket') {
    // Orange & Black Track Jacket + Swirl Crest + White Collar
    b.rect(cx - 8, ty, 16, 15, '#f97316');
    b.rect(cx - 8, ty, 16, 5, '#18181b'); // Black upper shoulders
    b.rect(cx - 5, ty - 1, 10, 2, '#f8fafc'); // White collar rim
    b.rect(cx - 6, ty + 5, 12, 9, '#fb923c'); // Bright orange torso
    b.rect(cx - 1, ty + 1, 2, 13, '#18181b'); // Center zipper
    b.rect(cx - 8, ty + 13, 16, 2, '#ea580c');
  } else if (os === 'luffy_g5') {
    // Gear 5 White Open Vest + Exposed Chest with X-Scar + Yellow Waist Sash!
    b.rect(cx - 8, ty, 16, 14, '#f8fafc');
    b.rect(cx - 4, ty + 1, 8, 10, '#fbd3b6'); // Chest skin
    // Iconic X-shaped chest scar
    b.set(cx - 2, ty + 3, '#c48064');
    b.set(cx + 1, ty + 3, '#c48064');
    b.set(cx - 1, ty + 4, '#c48064');
    b.set(cx, ty + 4, '#c48064');
    b.set(cx - 2, ty + 5, '#c48064');
    b.set(cx + 1, ty + 5, '#c48064');
    // Yellow waist sash
    b.rect(cx - 8, ty + 11, 16, 3, '#facc15');
    b.rect(cx - 8, ty + 13, 16, 1, '#ca8a04');
    // White Gear 5 shorts
    b.rect(cx - 8, ty + 14, 16, 4, '#ffffff');
    b.rect(cx - 8, ty + 17, 16, 1, '#cbd5e1');
  } else if (os === 'shinigami') {
    // Ichigo's Black Shinigami Shihakusho + White Collar + Red-Black Diagonal Strap
    b.rect(cx - 9, ty, 18, 17, '#18181b');
    b.rect(cx - 4, ty, 8, 5, '#f8fafc'); // White inner collar V
    b.rect(cx - 2, ty, 4, 3, '#fbd3b6');
    // Diagonal white/crimson chest strap
    b.line(cx - 7, ty + 1, cx + 6, ty + 12, '#f8fafc');
    b.line(cx - 7, ty + 2, cx + 5, ty + 13, '#ef4444');
    b.rect(cx - 8, ty + 12, 16, 2, '#f8fafc'); // White obi
  } else if (os === 'zoro_coat') {
    // Zoro's Dark-Green Shinobi Coat + Bright Green Haramaki Waistband + Red Sash!
    b.rect(cx - 9, ty, 18, 17, '#14532d');
    b.rect(cx - 7, ty + 1, 14, 12, '#166534');
    b.rect(cx - 3, ty, 6, 4, '#fbd3b6'); // Open V chest
    b.rect(cx - 8, ty + 9, 16, 5, '#22c55e'); // Iconic green haramaki belly band!
    b.rect(cx - 8, ty + 13, 16, 2, '#dc2626'); // Red sash
  } else if (os === 'sasuke_robe') {
    // Sasuke's Open White-Lavender Tunic + Iconic Purple Rope Belt!
    b.rect(cx - 8, ty, 16, 15, '#e2e8f0');
    b.rect(cx - 6, ty + 1, 12, 9, '#f8fafc');
    b.rect(cx - 3, ty, 6, 4, '#fbd3b6');
    b.rect(cx - 9, ty + 10, 18, 4, '#7e22ce'); // Thick purple rope belt!
    b.rect(cx - 8, ty + 11, 16, 1, '#c084fc');
    b.rect(cx - 8, ty + 14, 16, 4, '#1e293b'); // Dark waist cloth
  } else if (os === 'saiyan_armor') {
    // Vegeta's Classic Blue Bodysuit + White/Gold Ribbed Saiyan Battle Armor!
    b.rect(cx - 8, ty, 16, 15, '#1d4ed8');
    b.rect(cx - 8, ty + 1, 16, 11, '#f8fafc'); // White breastplate
    b.rect(cx - 8, ty, 5, 3, '#facc15'); // Gold shoulder straps
    b.rect(cx + 3, ty, 5, 3, '#facc15');
    b.rect(cx - 6, ty + 4, 12, 2, '#eab308'); // Gold chest ribs
    b.rect(cx - 6, ty + 7, 12, 2, '#ca8a04');
    b.rect(cx - 8, ty + 11, 16, 2, '#1e40af');
  } else if (os === 'goku_gi') {
    // Goku's Orange Martial Arts Gi + Blue Undershirt & Blue Sash!
    b.rect(cx - 8, ty, 16, 16, '#ea580c');
    b.rect(cx - 7, ty + 1, 14, 12, '#f97316');
    b.rect(cx - 4, ty, 8, 5, '#1d4ed8'); // Blue undershirt
    b.rect(cx - 2, ty, 4, 2, '#fbd3b6');
    b.rect(cx - 8, ty + 11, 16, 3, '#2563eb'); // Blue obi sash
    b.rect(cx + 3, ty + 14, 3, 4, '#1d4ed8'); // Hanging sash tail
  } else if (os === 'killua_shirt') {
    // Killua's White Oversized Shirt + Dark Blue Turtleneck + Lightning Trim
    b.rect(cx - 8, ty, 16, 14, '#f8fafc');
    b.rect(cx - 5, ty - 1, 10, 4, '#1e3a8a'); // Blue turtleneck collar
    b.rect(cx - 7, ty + 3, 14, 10, '#e2e8f0');
    b.rect(cx - 7, ty + 13, 14, 4, '#334155'); // Shorts
    // Crackling cyan Godspeed pixels
    b.set(cx - 9, ty + 4, '#38bdf8');
    b.set(cx + 9, ty + 6, '#38bdf8');
    b.set(cx - 8, ty + 9, '#ffffff');
  } else if (os === 'saber_knight') {
    // Saber's Silver Breastplate + Royal Blue Dress + Gold Trim!
    b.rect(cx - 8, ty, 16, 10, '#cbd5e1'); // Silver chestplate
    b.rect(cx - 6, ty + 1, 12, 7, '#f8fafc');
    b.rect(cx - 8, ty + 9, 16, 10, '#1e3a8a'); // Royal blue gown skirt
    b.rect(cx - 4, ty + 10, 8, 9, '#f8fafc'); // White center apron
    b.rect(cx - 8, ty + 9, 16, 2, '#facc15'); // Gold waist trim
    b.rect(cx - 8, ty + 18, 16, 1, '#facc15');
  } else if (os === 'sukuna_kimono') {
    // Sukuna's White Kimono with Black Collar Trim + Dark Obi
    b.rect(cx - 9, ty, 18, 17, '#f1f5f9');
    b.line(cx - 6, ty, cx + 2, ty + 10, '#18181b');
    b.line(cx + 5, ty, cx - 2, ty + 9, '#18181b');
    b.rect(cx - 9, ty + 10, 18, 4, '#18181b');
    b.rect(cx - 8, ty + 11, 16, 1, '#ef4444');
  } else if (os === 'rimuru_lord') {
    // Rimuru's Black Demon Lord Coat + Fluffy White Fur Collar + Gold Trim
    b.rect(cx - 9, ty, 18, 18, '#0f172a');
    b.rect(cx - 8, ty - 1, 16, 4, '#f8fafc'); // White fur collar
    b.rect(cx - 6, ty + 3, 12, 13, '#1e293b');
    b.rect(cx - 1, ty + 3, 2, 14, '#facc15'); // Gold front trim
    b.rect(cx - 8, ty + 11, 16, 2, '#38bdf8'); // Slime-blue sash
  } else if (os === 'kirito_coat') {
    // Kirito's Iconic Black Swordsman Trench Coat + Silver Diagonal Belt!
    b.rect(cx - 9, ty, 18, 18, '#111827');
    b.rect(cx - 7, ty + 1, 14, 15, '#1f2937');
    b.line(cx - 7, ty + 1, cx + 6, ty + 11, '#cbd5e1'); // Silver strap!
    b.set(cx, ty + 6, '#f8fafc'); // Silver buckle
    b.rect(cx - 8, ty + 11, 16, 2, '#64748b');
  } else if (os === 'berserker') {
    // Guts's Heavy Jagged Dark Berserker Plate Armor + Bandolier
    b.rect(cx - 9, ty, 18, 16, '#18181b');
    b.rect(cx - 7, ty + 1, 14, 12, '#27272a');
    b.rect(cx - 9, ty, 4, 4, '#3f3f46'); // Spiked pauldrons
    b.rect(cx + 5, ty, 4, 4, '#3f3f46');
    b.line(cx - 6, ty + 1, cx + 5, ty + 11, '#78350f'); // Leather strap
    b.rect(cx - 8, ty + 11, 16, 2, '#52525b');
  } else if (os === 'nezuko_kimono') {
    // Nezuko's Pink Hemp-Leaf Kimono + Red/White Checkered Obi + Dark Haori
    b.rect(cx - 9, ty, 18, 18, '#18181b'); // Dark haori sides
    b.rect(cx - 5, ty, 10, 18, '#f472b6'); // Pink kimono
    b.rect(cx - 4, ty + 2, 8, 7, '#fbcfe8');
    // Checkered red/white obi
    for (let px = -5; px <= 4; px += 2) {
      b.rect(cx + px, ty + 10, 2, 2, (px / 2) % 2 === 0 ? '#ef4444' : '#ffffff');
      b.rect(cx + px, ty + 12, 2, 2, (px / 2) % 2 === 0 ? '#ffffff' : '#ef4444');
    }
  } else if (os === 'frieren_mage') {
    // Frieren's Crisp White & Gold Mage Coat + Striped Scarf!
    b.rect(cx - 9, ty, 18, 17, '#f8fafc');
    b.rect(cx - 7, ty + 2, 14, 13, '#e2e8f0');
    b.rect(cx - 6, ty - 1, 12, 3, '#f1f5f9'); // Scarf
    b.rect(cx - 5, ty, 10, 1, '#38bdf8');
    b.rect(cx - 9, ty + 15, 18, 2, '#eab308'); // Gold trim hem
    b.rect(cx - 8, ty + 10, 16, 2, '#1e293b'); // Black belt
  } else if (os === 'denji_suit' || os === 'makima_suit') {
    // Public Safety White Dress Shirt + Crisp Black Tie + Dark Pants/Coat!
    b.rect(cx - 8, ty, 16, 15, '#f8fafc');
    if (os === 'makima_suit') {
      b.rect(cx - 9, ty, 4, 17, '#18181b');
      b.rect(cx + 5, ty, 4, 17, '#18181b');
    }
    b.rect(cx - 1, ty + 1, 2, 10, '#18181b'); // Black tie!
    b.rect(cx - 8, ty + 12, 16, 3, '#18181b');
  } else if (os === 'gilgamesh_gold' || os === 'escanor_gold') {
    // Radiant Golden Full Plate Armor + Crimson Waist Cloth!
    b.rect(cx - 9, ty, 18, 15, '#eab308');
    b.rect(cx - 7, ty + 1, 14, 11, '#fde047');
    b.rect(cx - 9, ty, 5, 4, '#facc15');
    b.rect(cx + 4, ty, 5, 4, '#facc15');
    b.rect(cx - 4, ty + 4, 8, 3, '#ca8a04');
    b.rect(cx - 8, ty + 12, 16, 5, os === 'gilgamesh_gold' ? '#b91c1c' : '#a16207');
  } else if (os === 'survey_corps' || os === 'mikasa_scarf') {
    // Attack on Titan Tan Cropped Jacket + Green Cape + White Cravat OR Mikasa's RED SCARF!
    b.rect(cx - 8, ty, 16, 13, '#b45309'); // Tan jacket
    b.rect(cx - 4, ty + 1, 8, 10, '#f8fafc'); // White shirt
    b.rect(cx - 9, ty, 18, 5, '#15803d'); // Green cape shoulders
    if (os === 'mikasa_scarf') {
      b.rect(cx - 7, ty - 2, 14, 4, '#dc2626'); // ICONIC RED SCARF!
      b.rect(cx - 6, ty - 1, 12, 2, '#ef4444');
      b.rect(cx + 2, ty + 2, 3, 5, '#dc2626');
    } else {
      b.rect(cx - 2, ty, 4, 4, '#f8fafc'); // Levi's white cravat!
    }
    b.rect(cx - 8, ty + 11, 16, 3, '#451a03'); // ODM harness belt
  } else if (os === 'allmight_suit') {
    // All Might Iconic Blue/Red/White/Gold Hero Suit!
    b.rect(cx - 9, ty, 18, 15, '#1d4ed8');
    b.rect(cx - 7, ty + 1, 14, 6, '#f8fafc'); // White chest Y
    b.rect(cx - 8, ty + 6, 16, 3, '#dc2626'); // Red stripes
    b.rect(cx - 8, ty + 11, 16, 3, '#facc15'); // Gold hero belt
    b.set(cx, ty + 12, '#22c55e');
  } else if (os === 'rengoku_cape') {
    // Demon Slayer Uniform + White Flame-Trimmed Cloak Shoulders
    b.rect(cx - 8, ty, 16, 15, '#1e1b24');
    b.rect(cx - 9, ty, 5, 13, '#f8fafc');
    b.rect(cx + 4, ty, 5, 13, '#f8fafc');
    b.rect(cx - 9, ty + 11, 5, 3, '#ef4444');
    b.rect(cx + 4, ty + 11, 5, 3, '#ef4444');
    b.rect(cx - 5, ty + 11, 10, 2, '#f8fafc');
  } else if (os === 'asuna_kob') {
    // Knights of the Blood White & Red Tunic + Red Shoulder Mantle
    b.rect(cx - 8, ty, 16, 17, '#f8fafc');
    b.rect(cx - 9, ty, 18, 4, '#dc2626'); // Red shoulder mantle
    b.rect(cx - 2, ty + 3, 4, 12, '#ef4444'); // Red vertical cross stripe
    b.rect(cx - 8, ty + 10, 16, 2, '#991b1b');
    b.rect(cx - 8, ty + 16, 16, 2, '#dc2626');
  } else if (os === 'emilia_dress') {
    // White & Royal Violet Dress with Gold Trim
    b.rect(cx - 8, ty, 16, 18, '#f8fafc');
    b.rect(cx - 6, ty + 2, 12, 8, '#7c3aed');
    b.rect(cx - 8, ty + 11, 16, 7, '#f1f5f9');
    b.rect(cx - 8, ty + 10, 16, 2, '#a855f7');
    b.rect(cx - 4, ty + 12, 8, 6, '#c084fc');
  } else if (os === 'selena_eclipse') {
    // Royal Dark-Indigo & Gold Eclipse Battle Gown
    b.rect(cx - 9, ty, 18, 18, '#312e81');
    b.rect(cx - 7, ty + 1, 14, 14, '#4c1d95');
    b.rect(cx - 5, ty + 2, 10, 6, '#ffd166'); // Gold eclipse bodice
    b.rect(cx - 3, ty + 3, 6, 4, '#1e1b4b');
    b.rect(cx - 9, ty + 16, 18, 2, '#ffd166');
  } else {
    // Classic JRPG Archetypes for all 70 Epic/Rare/Common Anime Heroes!
    b.rect(cx - 8, ty, 16, 15, ar.mid);
    b.rect(cx - 7, ty + 1, 6, 11, ar.hi); // Left highlight cluster
    b.rect(cx + 2, ty + 2, 5, 11, ar.sh); // Right shadow cluster
    if (os === 'jrpg_plate') {
      b.rect(cx - 10, ty, 5, 4, ar.hi); // Pauldrons
      b.rect(cx + 5, ty, 5, 4, ar.sh);
      b.rect(cx - 8, ty + 11, 16, 2, tr.mid); // Belt
      b.rect(cx - 2, ty + 11, 4, 2, '#ffd166'); // Buckle
    } else if (os === 'jrpg_mage' || os === 'jrpg_cleric') {
      b.rect(cx - 8, ty + 12, 16, 6, ar.mid); // Flowing robe hem
      b.rect(cx - 8, ty + 17, 16, 1, tr.hi);
      b.rect(cx - 2, ty + 1, 4, 15, tr.mid); // Center stole
    } else if (os === 'jrpg_samurai') {
      b.line(cx - 6, ty, cx + 2, ty + 10, tr.hi); // Kimono lapel
      b.rect(cx - 8, ty + 10, 16, 3, tr.mid); // Obi sash
    } else {
      // Shinobi / Assassin
      b.rect(cx - 6, ty - 1, 12, 3, tr.mid); // Scarf
      b.line(cx - 6, ty + 2, cx + 5, ty + 11, sr.hi); // Cross strap
      b.rect(cx - 8, ty + 11, 16, 2, tr.sh);
    }
  }

  // 3. Arms & Sleeves (left arm relaxed, right arm holds weapon!)
  const sleeveCol =
    os === 'goku_gi' || os === 'luffy_g5' || os === 'killua_shirt'
      ? '#fbd3b6'
      : os === 'akatsuki'
        ? '#111118'
        : ar.mid;
  b.rect(cx - 11, ty + 2, 3, 9, sleeveCol);
  b.rect(cx - 11, ty + 10, 3, 3, '#fbd3b6'); // Left hand

  // Right arm (reaches forward slightly on attack)
  const armX = pose === 'attack' ? cx + 9 : cx + 8;
  const armY = pose === 'attack' ? ty + 1 : ty + 2;
  b.rect(armX, armY, 4, 8, sleeveCol);
  b.rect(armX + 1, armY + 7, 3, 3, '#fbd3b6'); // Right hand gripping weapon
}

function paintHeadAndFace64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  hero: HeroDef,
  visualTier: number,
  cx: number,
  hy: number
): void {
  const skinHi = '#fff0e5';
  const skinMid = spec.skinTone ?? '#fbd3b6';
  const skinSh = '#e3a585';
  const eyeHex = spec.eyeColor ?? hero.appearance.eye;
  const er = makeRamp(eyeHex);

  // Special Case: Denji's Iconic Orange Chainsaw Head!
  if (spec.faceTrait === 'chainsaw_head') {
    const ch = makeRamp('#f97316');
    fillRoundedBox(b, cx - 9, hy + 5, 18, 15, ch.mid);
    b.rect(cx - 7, hy + 6, 10, 5, ch.hi);
    b.rect(cx - 8, hy + 15, 16, 4, '#cbd5e1'); // Metallic teeth jaw!
    for (let tx = cx - 7; tx <= cx + 6; tx += 2) {
      b.set(tx, hy + 17, '#18181b');
    }
    // Glowing yellow eyes
    b.rect(cx - 6, hy + 10, 4, 3, '#fde047');
    b.rect(cx + 2, hy + 10, 4, 3, '#fde047');
    // Giant Silver Chainsaw Blade emerging straight out of forehead!
    b.rect(cx - 2, hy - 7, 4, 15, '#94a3b8');
    b.rect(cx - 1, hy - 6, 2, 13, '#f8fafc');
    for (let sy = hy - 6; sy <= hy + 4; sy += 2) {
      b.set(cx - 3, sy, '#e2e8f0');
      b.set(cx + 2, sy, '#e2e8f0');
    }
    return;
  }

  // Neck
  b.rect(cx - 3, hy + 19, 6, 3, skinSh);

  // Elf Ears (Frieren / Emilia)
  if (spec.faceTrait === 'elf_ears') {
    b.rect(cx - 12, hy + 11, 4, 3, skinMid);
    b.set(cx - 13, hy + 11, skinHi);
    b.rect(cx + 8, hy + 11, 4, 3, skinMid);
    b.set(cx + 12, hy + 11, skinHi);
  }

  // Sculpted 64-grid Anime Head with tapered jawline & rounded cheeks (width 18 -> 16 -> 12 -> 8)
  b.rect(cx - 8, hy + 4, 16, 11, skinMid);
  b.rect(cx - 9, hy + 6, 18, 8, skinMid);
  b.rect(cx - 7, hy + 15, 14, 2, skinMid);
  b.rect(cx - 5, hy + 17, 10, 2, skinMid);
  b.rect(cx - 3, hy + 19, 6, 1, skinSh);
  // Subtle forehead shadow under bangs & cheek highlight
  b.rect(cx - 8, hy + 5, 16, 3, skinSh);
  b.rect(cx - 7, hy + 13, 3, 2, skinHi);
  b.rect(cx + 4, hy + 13, 3, 2, skinHi);

  // Expressive Pixel Anime Eyes (left: cx-6..cx-3, right: cx+3..cx+6, y = hy+10..hy+14)
  const useGojoSixEyes = spec.faceTrait === 'blindfold' && visualTier >= 2;
  if (spec.faceTrait === 'blindfold' && !useGojoSixEyes) {
    // Gojo's Iconic Sleek Black Blindfold!
    b.rect(cx - 9, hy + 9, 18, 5, '#0f172a');
    b.rect(cx - 8, hy + 10, 16, 2, '#1e293b');
    b.rect(cx - 6, hy + 10, 4, 1, '#334155');
  } else {
    const drawAnimeEye = (ex: number, isScarred = false) => {
      if (isScarred) {
        // Zoro closed scarred eye
        b.rect(ex, hy + 12, 4, 1, '#1e1b2e');
        b.line(ex + 1, hy + 9, ex + 2, hy + 16, '#9f1239');
        return;
      }
      // Upper dark eyelash
      b.rect(ex, hy + 10, 4, 1, '#181426');
      // White sclera + 2-tone iris
      b.rect(ex, hy + 11, 4, 3, '#ffffff');
      b.rect(ex + 1, hy + 11, 3, 3, er.mid);
      b.rect(ex + 1, hy + 11, 2, 2, er.deep);
      b.set(ex + 2, hy + 13, er.hi); // Lower anime eye glow
      b.set(ex + 1, hy + 11, '#ffffff'); // Crisp specular catchlight pixel!
      if (spec.faceTrait === 'sharingan') {
        // Crimson Sharingan ring!
        b.rect(ex + 1, hy + 11, 3, 3, '#ef4444');
        b.set(ex + 2, hy + 12, '#18181b');
      } else if (useGojoSixEyes) {
        // Gojo's Luminous Cyan Six Eyes!
        b.rect(ex + 1, hy + 11, 3, 3, '#38bdf8');
        b.set(ex + 1, hy + 11, '#ffffff');
        b.set(ex + 2, hy + 13, '#bae6fd');
      }
    };
    drawAnimeEye(cx - 6, spec.faceTrait === 'zoro_scar');
    drawAnimeEye(cx + 2, false);
  }

  // Subtle blush pixels
  b.set(cx - 7, hy + 14, '#f4a29e');
  b.set(cx + 6, hy + 14, '#f4a29e');

  // Mouth / Face Traits
  if (spec.faceTrait === 'bamboo_muzzle') {
    // Nezuko's Green Bamboo Muzzle + Red Ribbon!
    b.rect(cx - 5, hy + 15, 10, 3, '#22c55e');
    b.rect(cx - 4, hy + 15, 8, 1, '#86efac');
    b.rect(cx - 8, hy + 16, 3, 1, '#ef4444');
    b.rect(cx + 5, hy + 16, 3, 1, '#ef4444');
  } else if (spec.faceTrait === 'luffy_grin') {
    // Gear 5 Wide Grin + Under-eye Scar
    b.rect(cx - 3, hy + 15, 6, 2, '#ffffff');
    b.set(cx + 4, hy + 14, '#8c4b39');
    b.set(cx + 5, hy + 14, '#8c4b39');
  } else if (spec.faceTrait === 'mustache') {
    // Escanor's Golden Mustache!
    b.rect(cx - 4, hy + 15, 8, 2, '#eab308');
    b.set(cx - 5, hy + 16, '#ca8a04');
    b.set(cx + 4, hy + 16, '#ca8a04');
  } else {
    // Clean pixel smile / serious mouth
    b.rect(cx - 1, hy + 16, 3, 1, '#8c4b39');
  }

  // Extra Iconic Face Marks
  if (spec.faceTrait === 'whiskers_headband') {
    // Naruto's 3 cheek whiskers!
    b.rect(cx - 8, hy + 14, 2, 1, '#a16247');
    b.rect(cx - 8, hy + 16, 2, 1, '#a16247');
    b.rect(cx + 6, hy + 14, 2, 1, '#a16247');
    b.rect(cx + 6, hy + 16, 2, 1, '#a16247');
  } else if (spec.faceTrait === 'tanjiro_scar') {
    // Tanjiro's burgundy forehead flame scar + Hanafuda pixel earrings!
    b.rect(cx - 6, hy + 6, 4, 3, '#991b1b');
    b.set(cx - 5, hy + 5, '#dc2626');
    // Hanafuda earrings
    b.rect(cx - 10, hy + 14, 2, 4, '#ffffff');
    b.set(cx - 10, hy + 15, '#ef4444');
    b.rect(cx + 8, hy + 14, 2, 4, '#ffffff');
    b.set(cx + 8, hy + 15, '#ef4444');
  } else if (spec.faceTrait === 'sukuna_marks') {
    // Sukuna's Iconic Dark Face Tattoos + Lower Eye Slits!
    b.rect(cx - 6, hy + 14, 3, 1, '#18181b');
    b.rect(cx + 3, hy + 14, 3, 1, '#18181b');
    b.rect(cx - 8, hy + 12, 1, 3, '#18181b');
    b.rect(cx + 7, hy + 12, 1, 3, '#18181b');
    b.rect(cx - 3, hy + 6, 6, 1, '#18181b');
  }
}

function paintFrontHairAndHeadgear64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  hairHex: string,
  trimHex: string,
  cx: number,
  hy: number
): void {
  if (spec.faceTrait === 'chainsaw_head') return;

  const hr = makeRamp(hairHex);
  const hs = spec.hairStyle;

  // Base hair crown dome (y = hy..hy+9)
  fillRoundedBox(b, cx - 10, hy + 1, 20, 9, hr.mid);
  // Sideburns framing face
  b.rect(cx - 10, hy + 6, 3, 11, hr.sh);
  b.rect(cx + 7, hy + 6, 3, 11, hr.sh);
  // Crisp anime specular highlight bar across crown!
  b.rect(cx - 7, hy + 3, 14, 2, hr.hi);
  b.rect(cx - 4, hy + 2, 6, 1, shadeColor(hairHex, 0.55));

  // Style-specific Iconic Anime Silhouettes!
  if (hs === 'gojo') {
    // Tall swept-up snow-white spiky hair!
    drawPixelSpike(b, cx - 7, hy - 5, hy + 3, 3, hr.mid, hr.hi);
    drawPixelSpike(b, cx - 2, hy - 7, hy + 3, 4, hr.hi, '#ffffff');
    drawPixelSpike(b, cx + 4, hy - 6, hy + 3, 3, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 9, hy - 3, hy + 4, 2, hr.sh);
  } else if (hs === 'naruto' || hs === 'ichigo' || hs === 'goku' || hs === 'tanjiro' || hs === 'killua' || hs === 'spiky') {
    // Classic Shonen Spiky Hair!
    drawPixelSpike(b, cx - 11, hy - 2, hy + 6, 3, hr.sh);
    drawPixelSpike(b, cx - 6, hy - 6, hy + 3, 4, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 1, hy - 7, hy + 3, 4, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 8, hy - 5, hy + 4, 3, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 12, hy, hy + 7, 3, hr.sh);
    // Pointed forehead bangs
    drawPixelSpike(b, cx - 4, hy + 10, hy + 6, 2, hr.mid);
    drawPixelSpike(b, cx + 2, hy + 11, hy + 6, 2, hr.mid);
  } else if (hs === 'luffy') {
    // Gear 5 Billowing White Cloud-Flame Hair!
    b.ellipse(cx - 7, hy, 5, 4, '#ffffff');
    b.ellipse(cx, hy - 2, 6, 5, '#ffffff');
    b.ellipse(cx + 7, hy, 5, 4, '#f8fafc');
    b.ellipse(cx - 10, hy + 4, 4, 4, '#f1f5f9');
    b.ellipse(cx + 10, hy + 4, 4, 4, '#f1f5f9');
    drawPixelSpike(b, cx - 3, hy - 7, hy - 1, 3, '#ffffff');
    drawPixelSpike(b, cx + 4, hy - 6, hy - 1, 3, '#f8fafc');
  } else if (hs === 'vegeta') {
    // High Flame-Tipped Widow's Peak Saiyan Hair!
    drawPixelSpike(b, cx, hy - 9, hy + 4, 7, hr.mid, hr.hi);
    drawPixelSpike(b, cx - 7, hy - 4, hy + 4, 3, hr.sh);
    drawPixelSpike(b, cx + 7, hy - 4, hy + 4, 3, hr.sh);
    // Widow's peak dip
    b.rect(cx - 1, hy + 7, 2, 3, hr.deep);
  } else if (hs === 'allmight') {
    // All Might's Iconic Twin V-Horn Golden Bangs!
    drawPixelSpike(b, cx - 6, hy - 8, hy + 4, 3, '#fde047', '#fef9c3');
    drawPixelSpike(b, cx + 6, hy - 8, hy + 4, 3, '#fde047', '#fef9c3');
  } else if (hs === 'sasuke' || hs === 'giyu') {
    // Swept Ducktail Spiky Back + Long Framing Bangs!
    drawPixelSpike(b, cx - 12, hy + 2, hy + 8, 3, hr.sh);
    drawPixelSpike(b, cx + 12, hy + 1, hy + 8, 3, hr.sh);
    drawPixelSpike(b, cx + 8, hy - 5, hy + 3, 3, hr.mid);
    b.rect(cx - 9, hy + 7, 3, 13, hr.mid);
    b.rect(cx + 6, hy + 7, 3, 13, hr.mid);
    drawPixelSpike(b, cx - 2, hy + 11, hy + 6, 2, hr.mid);
  } else if (hs === 'itachi') {
    // Itachi's Spiky Crown + Long Parted Framing Locks + Konoha Slashed Headband!
    drawPixelSpike(b, cx - 6, hy - 4, hy + 3, 3, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 1, hy - 5, hy + 3, 4, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 7, hy - 3, hy + 3, 3, hr.sh);
    b.rect(cx - 10, hy + 7, 3, 14, hr.mid);
    b.rect(cx + 7, hy + 7, 3, 14, hr.mid);
    b.rect(cx - 9, hy + 6, 18, 3, '#1e293b'); // Headband cloth
    b.rect(cx - 4, hy + 6, 8, 3, '#cbd5e1'); // Metal plate
    b.rect(cx - 3, hy + 7, 6, 1, '#475569'); // Slash mark!
    // Center parted hair lock down forehead
    b.rect(cx - 1, hy + 8, 2, 4, hr.mid);
  } else if (hs === 'zoro') {
    // Short Swept Emerald Hair
    drawPixelSpike(b, cx - 6, hy - 2, hy + 3, 3, hr.hi);
    drawPixelSpike(b, cx + 1, hy - 3, hy + 3, 4, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 7, hy - 2, hy + 3, 3, hr.sh);
  } else if (hs === 'saber') {
    // Golden Knight Bun + Signature Ahoge Strand!
    b.ellipse(cx, hy - 2, 5, 3, hr.mid);
    b.rect(cx - 4, hy, 8, 2, '#1d4ed8'); // Blue hair ribbon
    b.line(cx, hy - 5, cx + 3, hy - 7, hr.hi); // Ahoge!
    b.rect(cx - 8, hy + 7, 16, 3, hr.mid);
  } else if (hs === 'sukuna' || hs === 'gilgamesh' || hs === 'escanor') {
    // Swept-Back Regal Spiky Hair
    drawPixelSpike(b, cx - 5, hy - 4, hy + 3, 3, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 1, hy - 5, hy + 3, 4, hr.mid, hr.hi);
    drawPixelSpike(b, cx + 6, hy - 3, hy + 3, 3, hr.sh);
  } else if (hs === 'levi') {
    // Sharp Black Undercut Curtain Bangs
    b.rect(cx - 10, hy + 2, 20, 7, '#0f172a');
    b.rect(cx - 8, hy + 3, 16, 2, '#334155');
    drawPixelSpike(b, cx - 4, hy + 11, hy + 7, 2, '#0f172a');
    drawPixelSpike(b, cx + 3, hy + 11, hy + 7, 2, '#0f172a');
  } else if (hs === 'rengoku') {
    // Blazing Yellow-to-Red Flame Spikes!
    drawPixelSpike(b, cx - 7, hy - 5, hy + 3, 3, '#facc15', '#fef08a');
    drawPixelSpike(b, cx, hy - 6, hy + 3, 4, '#facc15', '#fef08a');
    drawPixelSpike(b, cx + 7, hy - 5, hy + 3, 3, '#facc15', '#fef08a');
    b.set(cx - 7, hy - 5, '#ef4444');
    b.set(cx, hy - 6, '#ef4444');
    b.set(cx + 7, hy - 5, '#ef4444');
  } else {
    // Sleek anime bangs + side locks
    drawPixelSpike(b, cx - 5, hy + 10, hy + 6, 2, hr.mid);
    drawPixelSpike(b, cx, hy + 11, hy + 6, 2, hr.mid);
    drawPixelSpike(b, cx + 5, hy + 10, hy + 6, 2, hr.mid);
  }

  // Konoha Forehead Protector for Naruto
  if (spec.faceTrait === 'whiskers_headband') {
    b.rect(cx - 9, hy + 6, 18, 3, '#18181b');
    b.rect(cx - 4, hy + 6, 8, 3, '#e2e8f0');
    b.rect(cx - 2, hy + 7, 4, 1, '#64748b');
  }

  // Golden Crescent Moon Tiara (Selena & Royal Epic+)
  if (spec.faceTrait === 'tiara') {
    b.rect(cx - 6, hy + 3, 12, 2, '#ffd166');
    b.set(cx, hy + 1, '#ffffff');
    b.set(cx - 1, hy + 2, '#ffd166');
    b.set(cx + 1, hy + 2, '#ffd166');
    b.set(cx, hy + 3, trimHex);
  }
}

function paintWeapon64(
  b: PixelBuffer,
  spec: AnimeStyleSpec,
  hero: HeroDef,
  weaponShape: string,
  weaponPrimary: string,
  weaponAccent: string,
  cx: number,
  ty: number,
  pose: HeroPose64
): void {
  const sw = spec.specialWeapon;
  const handX = pose === 'attack' ? cx + 11 : cx + 10;
  const handY = pose === 'attack' ? ty + 8 : ty + 10;
  const wp = makeRamp(weaponPrimary);

  if (sw === 'hollow_purple') {
    // Gojo's Swirling HOLLOW PURPLE Energy Orb!
    b.ellipse(handX + 6, handY - 6, 7, 7, '#7e22ce');
    b.ellipse(handX + 6, handY - 6, 5, 5, '#c084fc');
    b.ellipse(handX + 6, handY - 6, 3, 3, '#ffffff');
    // Cyan + Crimson orbit pixels (Blue + Red = Purple!)
    b.rect(handX - 1, handY - 12, 2, 2, '#38bdf8');
    b.rect(handX + 12, handY - 1, 2, 2, '#ef4444');
    b.set(handX + 12, handY - 11, '#67fff0');
    return;
  }

  if (sw === 'rasengan') {
    // Naruto's Spinning Cyan-Gold Baryon Rasengan Orb!
    b.ellipse(handX + 5, handY - 4, 6, 6, '#38bdf8');
    b.ellipse(handX + 5, handY - 4, 4, 4, '#bae6fd');
    b.ellipse(handX + 5, handY - 4, 2, 2, '#ffffff');
    b.set(handX + 1, handY - 9, '#facc15');
    b.set(handX + 10, handY - 8, '#f97316');
    b.set(handX + 10, handY + 1, '#facc15');
    return;
  }

  if (sw === 'luffy_aura') {
    // Gear 5 Lightning-Charged Giant White/Gold Fist Aura!
    b.ellipse(handX + 4, handY - 2, 5, 5, '#fbd3b6');
    b.ellipse(handX + 4, handY - 2, 3, 3, '#fff0e5');
    b.line(handX + 1, handY - 9, handX + 7, handY - 14, '#fde047');
    b.line(handX + 7, handY - 14, handX + 4, handY - 19, '#ffffff');
    b.set(handX + 9, handY - 6, '#fde047');
    return;
  }

  if (sw === 'chainsaw_arms') {
    // Denji's Iconic Dual Arm Chainsaw Blades!
    for (const [bx, by] of [
      [handX + 1, handY - 1],
      [cx - 15, ty + 9],
    ]) {
      b.rect(bx, by - 2, 9, 4, '#94a3b8');
      b.rect(bx + 1, by - 1, 7, 2, '#f8fafc');
      for (let i = 0; i < 8; i += 2) {
        b.set(bx + i, by - 3, '#e2e8f0');
        b.set(bx + i, by + 2, '#e2e8f0');
      }
    }
    return;
  }

  if (sw === 'dragonslayer') {
    // Guts's Massive Iron Slab Greatsword!
    const bx = handX + 1;
    b.rect(bx - 1, handY - 3, 5, 2, '#78350f'); // Crossguard
    b.rect(bx, handY - 28, 6, 25, '#334155');
    b.rect(bx + 1, handY - 27, 2, 23, '#94a3b8'); // Steel bevel
    b.rect(bx + 4, handY - 27, 2, 23, '#1e293b');
    drawPixelSpike(b, bx + 3, handY - 33, handY - 28, 3, '#64748b', '#cbd5e1');
    return;
  }

  if (sw === 'zangetsu') {
    // Ichigo's Sleek Black Tensa Zangetsu Katana + Chain Tassel!
    b.rect(handX, handY - 2, 4, 2, '#18181b');
    b.line(handX + 2, handY - 3, handX + 12, handY - 27, '#18181b');
    b.line(handX + 3, handY - 3, handX + 13, handY - 27, '#e2e8f0');
    b.line(handX + 4, handY - 3, handX + 14, handY - 26, '#ef4444'); // Crimson Getsuga edge
    b.line(handX, handY + 2, handX - 3, handY + 7, '#94a3b8'); // Pommel chain
    return;
  }

  if (sw === 'totsuka_blade') {
    // Itachi's Crimson Flame Susanoo Blade!
    b.rect(handX - 1, handY - 2, 5, 2, '#facc15');
    b.line(handX + 1, handY - 3, handX + 11, handY - 25, '#dc2626');
    b.line(handX + 2, handY - 3, handX + 12, handY - 25, '#f97316');
    b.line(handX + 3, handY - 4, handX + 12, handY - 24, '#fef08a');
    return;
  }

  if (sw === 'excalibur') {
    // Saber's Radiant Golden-Blue Excalibur!
    b.rect(handX - 2, handY - 2, 7, 2, '#facc15');
    b.rect(handX, handY - 26, 3, 24, '#fde047');
    b.rect(handX + 1, handY - 27, 1, 25, '#ffffff');
    b.rect(handX + 1, handY - 1, 1, 4, '#1d4ed8');
    return;
  }

  if (sw === 'dual_blades') {
    // Dual Swords (Kirito / Levi / Mikasa)!
    const blade1 = hero.id === 'h_myth_zephyrus' ? '#18181b' : '#cbd5e1';
    const blade2 = hero.id === 'h_myth_zephyrus' ? '#38bdf8' : '#e2e8f0';
    // Right-hand blade
    b.rect(handX - 1, handY - 1, 5, 2, '#94a3b8');
    b.line(handX + 1, handY - 2, handX + 10, handY - 23, blade1);
    b.line(handX + 2, handY - 2, handX + 11, handY - 23, '#ffffff');
    // Left-hand blade
    b.rect(cx - 13, ty + 10, 4, 2, '#94a3b8');
    b.line(cx - 12, ty + 9, cx - 20, ty - 11, blade2);
    b.line(cx - 11, ty + 9, cx - 19, ty - 11, '#ffffff');
    return;
  }

  if (sw === 'triple_katana') {
    // Zoro's 3 Katanas: 2 sheathed at waist + 1 drawn steel katana!
    b.line(cx - 14, ty + 13, cx - 2, ty + 10, '#18181b');
    b.line(cx - 15, ty + 16, cx - 3, ty + 13, '#f8fafc');
    b.rect(handX - 1, handY - 2, 5, 2, '#facc15');
    b.line(handX + 1, handY - 3, handX + 11, handY - 25, '#e2e8f0');
    b.line(handX + 2, handY - 3, handX + 12, handY - 25, '#ffffff');
    return;
  }

  if (sw === 'rhitta_axe') {
    // Escanor's Golden Sun Battleaxe Rhitta!
    b.rect(handX + 1, handY - 20, 2, 26, '#92400e');
    b.ellipse(handX + 5, handY - 16, 6, 7, '#eab308');
    b.ellipse(handX + 6, handY - 16, 4, 5, '#fef08a');
    b.rect(handX + 9, handY - 21, 2, 10, '#ffffff');
    return;
  }

  if (sw === 'frieren_staff' || weaponShape === 'staff' || weaponShape === 'wand') {
    // Crisp JRPG Pixel Mage Staff with Glowing Gem!
    const shaftCol = sw === 'frieren_staff' ? '#b91c1c' : '#78350f';
    const orbCol = sw === 'frieren_staff' ? '#ef4444' : weaponAccent;
    b.rect(handX + 1, handY - 22, 2, 30, shaftCol);
    b.rect(handX, handY - 24, 4, 2, '#facc15');
    b.ellipse(handX + 2, handY - 27, 4, 4, '#facc15');
    b.ellipse(handX + 2, handY - 27, 2, 2, orbCol);
    b.set(handX + 1, handY - 28, '#ffffff');
    return;
  }

  if (weaponShape === 'bow') {
    // Curved Pixel Bow + Glowing Arrow
    b.line(handX + 2, handY - 16, handX + 7, handY - 6, wp.mid);
    b.line(handX + 7, handY - 6, handX + 7, handY + 4, wp.hi);
    b.line(handX + 7, handY + 4, handX + 2, handY + 12, wp.mid);
    b.line(handX + 2, handY - 15, handX + 2, handY + 11, '#e2e8f0'); // Bowstring
    b.line(handX - 2, handY - 2, handX + 11, handY - 2, weaponAccent); // Arrow
    return;
  }

  if (weaponShape === 'scythe') {
    b.rect(handX + 1, handY - 24, 2, 30, '#334155');
    b.line(handX + 2, handY - 24, handX - 10, handY - 20, wp.hi);
    b.line(handX + 2, handY - 23, handX - 9, handY - 18, wp.mid);
    b.line(handX - 10, handY - 20, handX - 12, handY - 14, weaponAccent);
    return;
  }

  if (weaponShape === 'axe') {
    b.rect(handX + 1, handY - 20, 2, 25, '#78350f');
    b.rect(handX + 3, handY - 20, 7, 10, wp.mid);
    b.rect(handX + 8, handY - 20, 2, 10, wp.hi);
    return;
  }

  if (weaponShape === 'spear') {
    b.rect(handX + 1, handY - 26, 2, 34, '#92400e');
    drawPixelSpike(b, handX + 2, handY - 33, handY - 25, 3, wp.mid, '#ffffff');
    b.rect(handX, handY - 25, 4, 2, weaponAccent);
    return;
  }

  // Default: Crisp JRPG Sword / Katana / Dragonblade / Greatsword!
  const isHeavy = weaponShape === 'greatsword' || weaponShape === 'dragonblade';
  b.rect(handX - 1, handY - 2, isHeavy ? 6 : 5, 2, weaponAccent);
  b.line(handX + 1, handY - 3, handX + 10, handY - 24, wp.mid);
  b.line(handX + 2, handY - 3, handX + 11, handY - 24, wp.hi);
  if (isHeavy) {
    b.line(handX + 3, handY - 3, handX + 12, handY - 23, '#ffffff');
  }
}

/**
 * Generates an exact 64x64 transparent PixelBuffer of an Anime hero (Full-Body JRPG Sprite).
 */
export function buildHero64PixelBuffer(
  heroId: string,
  visualTier = 0,
  equippedWeaponId: string | null = null,
  pose: HeroPose64 = 'idle0'
): PixelBuffer {
  const hero = HERO_MAP[heroId] ?? Object.values(HERO_MAP)[0];
  const spec = getStyleSpec(hero);
  const b = new PixelBuffer(PIXEL_SPRITE_SIZE, PIXEL_SPRITE_SIZE);

  const bob = pose === 'idle1' ? 1 : 0;
  const cx = pose === 'attack' ? 32 : 30;
  const hy = 13 + bob; // Head top row (~y=13..32)
  const ty = 34 + bob; // Torso top row (~y=34..49), legs (~48..58)

  const weaponDef = equippedWeaponId ? GEAR_MAP[equippedWeaponId] : undefined;
  const weaponShape = weaponDef?.shape ?? hero.appearance.weaponShape;
  const weaponPrimary = weaponDef?.palette.primary ?? '#e2e8f0';
  const weaponAccent = weaponDef?.palette.accent ?? hero.appearance.trim;

  const effectiveHair = spec.hairOverride ?? hero.appearance.hair;

  // 1. Back Rarity Aura / Energy Wisps (pixel-only)
  paintRarityBackAura64(b, hero.rarity, hero.appearance.auraColor, visualTier, bob);

  // 2. Back Cape & Long Back Hair
  paintBackCape64(b, spec, hero.appearance.armorPrimary, hero.appearance.trim, cx, ty, bob);
  paintBackHair64(b, spec, effectiveHair, cx, hy, bob);

  // 3. Body, Legs, Boots & Iconic Anime Costume
  paintBodyAndOutfit64(b, spec, hero, cx, ty, pose);

  // 4. Sculpted Pixel Head & Expressive Anime Eyes
  paintHeadAndFace64(b, spec, hero, visualTier, cx, hy);

  // 5. Front Iconic Anime Hairstyle & Headgear
  paintFrontHairAndHeadgear64(b, spec, effectiveHair, hero.appearance.trim, cx, hy);

  // 6. Integrated 64x64 Pixel Weapon / Energy Technique
  paintWeapon64(b, spec, hero, weaponShape, weaponPrimary, weaponAccent, cx, ty, pose);

  // 7. Crisp 1px Hue-Shifted Colored Pixel Outline around entire silhouette!
  b.applyColoredOutline();

  return b;
}

/**
 * Generates an exact 64x64 transparent Close-Up Pixel Bust (for tight HUD icons & Cut-Ins).
 * Uses strict integer nearest-neighbor 2x crop of the upper 32x32 head/shoulders region
 * from the exact same 64x64 sprite so character appearance is 100% consistent and zero-AA!
 */
export function buildHero64BustBuffer(heroId: string, visualTier = 0): PixelBuffer {
  const full = buildHero64PixelBuffer(heroId, visualTier, null, 'idle0');
  const bust = new PixelBuffer(PIXEL_SPRITE_SIZE, PIXEL_SPRITE_SIZE);
  // Crop 32x32 centered around head & collar (x=14..45, y=6..37) -> nearest-neighbor 2x into 64x64
  const srcX0 = 14;
  const srcY0 = 6;
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const col = full.get(srcX0 + x, srcY0 + y);
      if (!col) continue;
      bust.rect(x * 2, y * 2, 2, 2, col);
    }
  }
  return bust;
}

export function getHero64SpriteCanvas(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose64 = 'idle0'
): HTMLCanvasElement {
  const wpnId = equipped?.weapon ?? null;
  const key = `s64_${heroId}_t${visualTier}_w${wpnId ?? 'def'}_${pose}`;
  const existing = sprite64Cache.get(key);
  if (existing) return existing;
  if (sprite64Cache.size > 420) sprite64Cache.clear();
  const canvas = buildHero64PixelBuffer(heroId, visualTier, wpnId, pose).toCanvas();
  sprite64Cache.set(key, canvas);
  return canvas;
}

export function getHero64SpritePngUrl(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  mode: 'full' | 'bust' = 'full'
): string {
  const wpnId = equipped?.weapon ?? null;
  const key = `png64_${mode}_${heroId}_t${visualTier}_w${wpnId ?? 'def'}`;
  const existing = png64Cache.get(key);
  if (existing) return existing;
  if (png64Cache.size > 420) png64Cache.clear();

  const canvas =
    mode === 'bust'
      ? buildHero64BustBuffer(heroId, visualTier).toCanvas()
      : getHero64SpriteCanvas(heroId, visualTier, equipped, 'idle0');
  const dataUrl = canvas.toDataURL('image/png');
  png64Cache.set(key, dataUrl);
  return dataUrl;
}
