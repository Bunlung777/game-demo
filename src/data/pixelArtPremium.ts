import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearSlot, HeroDef, Rarity } from '../types/game';

/**
 * PREMIUM ANIME PIXEL ART ENGINE
 * Two unified, strict-integer, zero-anti-aliasing pixel-art modes:
 *   1. Anime Pixel Portrait   (96 x 96 px, transparent/styled PNG) — Gacha Banners, Cards, Cut-Ins, Roster, HUD
 *   2. Full-Body Anime Sprite (96 x 128 px, transparent PNG)       — Collection Showcase, Summon Spotlight, Cutscenes, Battle Arena
 *
 * Artistic principles:
 * - Graceful 4.8–5 head anime proportions (NEVER blocky chibi / retro NPC!)
 * - Sculpted polygon jawlines, tapered sweeping hair strands, jewel-like multi-tone pixel eyes
 * - Color-clustered pixel shading, hue-shifted outlines, subtle non-intrusive rarity effects
 * - Strictly Nearest-Neighbor rendered, unified pixel density across all 100 Anime characters
 */

export const PORTRAIT_W = 96;
export const PORTRAIT_H = 96;
export const FULLBODY_W = 96;
export const FULLBODY_H = 128;

export type HeroPose = 'idle0' | 'idle1' | 'attack';

const portraitCanvasCache = new Map<string, HTMLCanvasElement>();
const portraitPngCache = new Map<string, string>();
const fullBodyCanvasCache = new Map<string, HTMLCanvasElement>();
const fullBodyPngCache = new Map<string, string>();

interface PremiumAnimeProfile {
  bodyType: 'feminine' | 'slender_male' | 'heroic_male';
  expression: 'confident' | 'serious' | 'gentle' | 'fierce' | 'grin';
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
    | 'flowing_long'
    | 'spiky_shonen'
    | 'twintails'
    | 'sleek_bob'
    | 'high_ponytail'
    | 'swept_noble';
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
    | 'anime_knight'
    | 'anime_mage'
    | 'anime_shinobi'
    | 'anime_samurai'
    | 'anime_cleric';
  faceTrait?:
    | 'gojo_eyes'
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
    | 'tiara'
    | 'ringed_eyes';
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
    | 'frieren_staff'
    | 'rapier';
  hairHex?: string;
  hairTipHex?: string;
  eyeHex?: string;
  skinHex?: string;
}

function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const BESPOKE_PROFILES: Record<string, PremiumAnimeProfile> = {
  h_sec_aether: {
    bodyType: 'slender_male',
    expression: 'confident',
    hairStyle: 'gojo',
    outfitStyle: 'gojo_uniform',
    faceTrait: 'gojo_eyes',
    specialWeapon: 'hollow_purple',
    hairHex: '#f1f5f9',
    eyeHex: '#38bdf8',
  },
  h_sec_nyx: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'itachi',
    outfitStyle: 'akatsuki',
    faceTrait: 'sharingan',
    specialWeapon: 'totsuka_blade',
    hairHex: '#181820',
    eyeHex: '#ef4444',
  },
  h_sec_ignis: {
    bodyType: 'slender_male',
    expression: 'grin',
    hairStyle: 'naruto',
    outfitStyle: 'naruto_jacket',
    faceTrait: 'whiskers_headband',
    specialWeapon: 'rasengan',
    hairHex: '#fde047',
    eyeHex: '#38bdf8',
  },
  h_sec_glacia: {
    bodyType: 'slender_male',
    expression: 'grin',
    hairStyle: 'luffy',
    outfitStyle: 'luffy_g5',
    faceTrait: 'luffy_grin',
    specialWeapon: 'luffy_aura',
    hairHex: '#ffffff',
    eyeHex: '#ef4444',
  },
  h_sec_zeus: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'ichigo',
    outfitStyle: 'shinigami',
    specialWeapon: 'zangetsu',
    hairHex: '#fb923c',
    eyeHex: '#b45309',
  },
  h_selena_eclipse: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'selena',
    outfitStyle: 'selena_eclipse',
    faceTrait: 'tiara',
    hairHex: '#e9d5ff',
    hairTipHex: '#a855f7',
    eyeHex: '#fbbf24',
  },
  h_phoenixia: {
    bodyType: 'slender_male',
    expression: 'gentle',
    hairStyle: 'tanjiro',
    outfitStyle: 'tanjiro_haori',
    faceTrait: 'tanjiro_scar',
    hairHex: '#5c141d',
    hairTipHex: '#991b1b',
    eyeHex: '#991b1b',
  },
  h_chronos: {
    bodyType: 'heroic_male',
    expression: 'serious',
    hairStyle: 'zoro',
    outfitStyle: 'zoro_coat',
    faceTrait: 'zoro_scar',
    specialWeapon: 'triple_katana',
    hairHex: '#22c55e',
    eyeHex: '#475569',
  },
  h_obsidian: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'sasuke',
    outfitStyle: 'sasuke_robe',
    faceTrait: 'sharingan',
    hairHex: '#181824',
    eyeHex: '#ef4444',
  },
  h_drago: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'vegeta',
    outfitStyle: 'saiyan_armor',
    hairHex: '#7e22ce',
    eyeHex: '#c084fc',
  },
  h_noctis: {
    bodyType: 'slender_male',
    expression: 'confident',
    hairStyle: 'killua',
    outfitStyle: 'killua_shirt',
    hairHex: '#e2e8f0',
    eyeHex: '#38bdf8',
  },
  h_aurora: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'asuna',
    outfitStyle: 'asuna_kob',
    specialWeapon: 'rapier',
    hairHex: '#d97706',
    eyeHex: '#b45309',
  },
  h_myth_valkyria: {
    bodyType: 'feminine',
    expression: 'serious',
    hairStyle: 'saber',
    outfitStyle: 'saber_knight',
    specialWeapon: 'excalibur',
    hairHex: '#fde047',
    eyeHex: '#10b981',
  },
  h_myth_crimson: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'sukuna',
    outfitStyle: 'sukuna_kimono',
    faceTrait: 'sukuna_marks',
    hairHex: '#fda4af',
    eyeHex: '#ef4444',
  },
  h_myth_borealis: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'rimuru',
    outfitStyle: 'rimuru_lord',
    hairHex: '#93c5fd',
    eyeHex: '#fbbf24',
  },
  h_myth_zephyrus: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'kirito',
    outfitStyle: 'kirito_coat',
    specialWeapon: 'dual_blades',
    hairHex: '#181820',
    eyeHex: '#64748b',
  },
  h_myth_solarius: {
    bodyType: 'heroic_male',
    expression: 'confident',
    hairStyle: 'escanor',
    outfitStyle: 'escanor_gold',
    faceTrait: 'mustache',
    specialWeapon: 'rhitta_axe',
    hairHex: '#fbbf24',
    eyeHex: '#38bdf8',
  },
  h_myth_morpheus: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'guts',
    outfitStyle: 'berserker',
    specialWeapon: 'dragonslayer',
    hairHex: '#18181f',
    eyeHex: '#ef4444',
  },
  h_leg_kagura: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'nezuko',
    outfitStyle: 'nezuko_kimono',
    faceTrait: 'bamboo_muzzle',
    hairHex: '#18181f',
    hairTipHex: '#f97316',
    eyeHex: '#f472b6',
  },
  h_leg_ryoma: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'giyu',
    outfitStyle: 'giyu_haori',
    hairHex: '#181824',
    eyeHex: '#2563eb',
  },
  h_leg_freya: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'frieren',
    outfitStyle: 'frieren_mage',
    faceTrait: 'elf_ears',
    specialWeapon: 'frieren_staff',
    hairHex: '#f1f5f9',
    eyeHex: '#10b981',
  },
  h_leg_lucifer: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'denji',
    outfitStyle: 'denji_suit',
    faceTrait: 'chainsaw_head',
    specialWeapon: 'chainsaw_arms',
    hairHex: '#f97316',
    eyeHex: '#fde047',
  },
  h_leg_apollo: {
    bodyType: 'heroic_male',
    expression: 'confident',
    hairStyle: 'gilgamesh',
    outfitStyle: 'gilgamesh_gold',
    hairHex: '#fbbf24',
    eyeHex: '#ef4444',
  },
  h_leg_leviathan: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'levi',
    outfitStyle: 'survey_corps',
    specialWeapon: 'dual_blades',
    hairHex: '#181820',
    eyeHex: '#64748b',
  },
  h_leg_titus: {
    bodyType: 'heroic_male',
    expression: 'grin',
    hairStyle: 'allmight',
    outfitStyle: 'allmight_suit',
    hairHex: '#fde047',
    eyeHex: '#38bdf8',
  },
  h_leg_sylvia: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'makima',
    outfitStyle: 'makima_suit',
    faceTrait: 'ringed_eyes',
    hairHex: '#fb7185',
    eyeHex: '#facc15',
  },
  h_leg_dante: {
    bodyType: 'heroic_male',
    expression: 'grin',
    hairStyle: 'rengoku',
    outfitStyle: 'rengoku_cape',
    hairHex: '#facc15',
    hairTipHex: '#ef4444',
    eyeHex: '#f97316',
  },
  h_leg_lilith: {
    bodyType: 'feminine',
    expression: 'serious',
    hairStyle: 'mikasa',
    outfitStyle: 'mikasa_scarf',
    specialWeapon: 'dual_blades',
    hairHex: '#181820',
    eyeHex: '#475569',
  },
  h_leg_seraph: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'emilia',
    outfitStyle: 'emilia_dress',
    faceTrait: 'elf_ears',
    hairHex: '#f1f5f9',
    eyeHex: '#a855f7',
  },
  h_leg_bjorn: {
    bodyType: 'heroic_male',
    expression: 'serious',
    hairStyle: 'goku',
    outfitStyle: 'goku_gi',
    hairHex: '#e2e8f0',
    eyeHex: '#cbd5e1',
  },
};

const FEMININE_HERO_HINTS = [
  'เซราฟิน่า',
  'ฟรอสเทีย',
  'ลูมิน่า',
  'ซากุระ',
  'มารีน่า',
  'ไลร่า',
  'เอลซ่า',
  'ไพร่า',
  'คลาร่า',
  'ฮานาบิ',
  'ยูกิ',
  'ไอริส',
  'อาเรีย',
  'เอมเบอร์',
  'ฟีโอน่า',
  'รูบี้',
  'มิร่า',
  'ทาเลีย',
  'เอมม่า',
  'นีน่า',
  'มินะ',
  'ฮานะ',
  'โซเฟีย',
  'เบลล่า',
  'โคลอี้',
  'ยูริ',
  'ลูน่า',
];

function getProfile(hero: HeroDef): PremiumAnimeProfile {
  const bespoke = BESPOKE_PROFILES[hero.id];
  if (bespoke) return bespoke;

  const h = hashId(hero.id);
  const isFem =
    hero.role === 'healer' ||
    FEMININE_HERO_HINTS.some((kw) => hero.name.includes(kw));

  const femHairs: PremiumAnimeProfile['hairStyle'][] = [
    'flowing_long',
    'twintails',
    'sleek_bob',
    'high_ponytail',
  ];
  const maleHairs: PremiumAnimeProfile['hairStyle'][] = [
    'spiky_shonen',
    'swept_noble',
    'high_ponytail',
    'sleek_bob',
  ];

  const outfitByRole: Record<HeroDef['role'], PremiumAnimeProfile['outfitStyle']> = {
    tank: 'anime_knight',
    striker: h % 2 === 0 ? 'anime_samurai' : 'anime_knight',
    mage: 'anime_mage',
    healer: 'anime_cleric',
    assassin: 'anime_shinobi',
  };

  const exprs: PremiumAnimeProfile['expression'][] = ['confident', 'gentle', 'serious'];

  return {
    bodyType: isFem ? 'feminine' : hero.role === 'tank' ? 'heroic_male' : 'slender_male',
    expression: exprs[h % exprs.length],
    hairStyle: isFem ? femHairs[h % femHairs.length] : maleHairs[h % maleHairs.length],
    outfitStyle: outfitByRole[hero.role],
    faceTrait: hero.rarity === 'epic' && isFem ? 'tiara' : undefined,
    hairHex: hero.appearance.hair,
    eyeHex: hero.appearance.eye,
  };
}

// ============================================================================
// PART 1: 96x96 PREMIUM ANIME PIXEL PORTRAIT (Gacha, Cards, Cut-Ins, Roster)
// ============================================================================

function paintPortraitBackdrop96(
  b: PixelBuffer,
  rarity: Rarity,
  auraHex: string
): void {
  const aura = makeRamp(auraHex);
  const bgDeep =
    rarity === 'secret'
      ? '#0b1426'
      : rarity === 'mythic'
        ? '#1d0d2b'
        : rarity === 'legendary'
          ? '#231710'
          : rarity === 'epic'
            ? '#191130'
            : '#121526';
  const bgMid = shadeColor(bgDeep, 0.14);

  // Ordered Bayer-style subtle pixel sky backdrop (strict crisp integer pixels!)
  for (let y = 0; y < PORTRAIT_H; y += 1) {
    for (let x = 0; x < PORTRAIT_W; x += 1) {
      const dx = (x - 48) / 56;
      const dy = (y - 44) / 56;
      const d = dx * dx + dy * dy;
      const checker = (x + y) % 2 === 0;
      if (d < 0.34) {
        b.set(x, y, checker ? aura.deep : bgMid);
      } else if (d < 0.68) {
        b.set(x, y, d < 0.5 && checker ? bgMid : bgDeep);
      } else {
        b.set(x, y, bgDeep);
      }
    }
  }

  // Subtle diagonal anime light ribbons behind the character (like the reference portrait!)
  if (rarity === 'secret' || rarity === 'mythic' || rarity === 'legendary') {
    b.fillPolygon(
      [
        [4, 0],
        [20, 0],
        [0, 32],
        [0, 14],
      ],
      aura.sh
    );
    b.fillPolygon(
      [
        [76, 0],
        [92, 0],
        [96, 18],
        [68, 28],
      ],
      aura.deep
    );
    // Delicate pixel diamonds/stars in corners
    const stars: Array<[number, number]> = [
      [10, 12],
      [85, 16],
      [12, 74],
      [86, 68],
    ];
    stars.forEach(([sx, sy], i) => {
      b.set(sx, sy, '#ffffff');
      b.set(sx - 1, sy, i % 2 === 0 ? aura.hi : aura.mid);
      b.set(sx + 1, sy, i % 2 === 0 ? aura.hi : aura.mid);
      b.set(sx, sy - 1, aura.mid);
      b.set(sx, sy + 1, aura.mid);
    });
  }
}

function drawJewelAnimeEye96(
  b: PixelBuffer,
  ex: number, // center X
  ey: number, // center Y
  isLeft: boolean,
  irisHex: string,
  profile: PremiumAnimeProfile,
  visualTier: number
): void {
  const er = makeRamp(irisHex);
  const lashCol = '#1c1026';
  const skinSh = '#e3a588';

  // Special: Zoro scarred closed left eye
  if (profile.faceTrait === 'zoro_scar' && isLeft) {
    b.strokeQuadCurve(ex - 7, ey + 1, ex, ey + 2, ex + 6, ey + 1, lashCol, 2);
    b.line(ex - 1, ey - 8, ex + 2, ey + 9, '#9f1239', 2);
    b.line(ex, ey - 7, ex + 2, ey + 8, '#be123c', 1);
    return;
  }

  const isFem = profile.bodyType === 'feminine';
  const eyeW = isFem ? 14 : 13;
  const eyeH = isFem ? 10 : 8;
  const x0 = Math.round(ex - eyeW / 2);
  const y0 = Math.round(ey - eyeH / 2);

  // 1. Almond-shaped White Sclera with cool top shadow row under eyelashes
  b.fillPolygon(
    [
      [x0 + 2, y0 + 1],
      [x0 + eyeW - 2, y0 + 1],
      [x0 + eyeW, y0 + 4],
      [x0 + eyeW - 2, y0 + eyeH - 1],
      [x0 + 2, y0 + eyeH - 1],
      [x0, y0 + 4],
    ],
    '#ffffff'
  );
  b.rect(x0 + 2, y0 + 2, eyeW - 4, 2, '#d5def2'); // Soft sclera shadow

  // 2. Multi-Tone Jewel Iris (clustered vertical anime gradient!)
  const ix0 = ex - 4;
  const iy0 = y0 + 1;
  const iw = 9;
  const ih = eyeH - 2;
  b.rect(ix0 + 1, iy0, iw - 2, ih, er.mid);
  b.rect(ix0, iy0 + 1, iw, ih - 2, er.mid);
  // Deep saturated top iris shadow cluster
  b.rect(ix0 + 1, iy0, iw - 2, 3, er.deep);
  b.rect(ix0, iy0 + 1, iw, 2, er.sh);
  // Luminous glowing lower crescent!
  b.rect(ix0 + 2, iy0 + ih - 2, iw - 4, 2, er.hi);
  b.rect(ix0 + 3, iy0 + ih - 1, iw - 6, 1, shadeColor(irisHex, 0.7));

  // Crisp iris edge
  b.line(ix0, iy0 + 1, ix0, iy0 + ih - 2, er.out);
  b.line(ix0 + iw - 1, iy0 + 1, ix0 + iw - 1, iy0 + ih - 2, er.out);

  // Pupil + Iconic Eye Motifs (Sharingan / Six Eyes / Ringed Eyes)
  if (profile.faceTrait === 'sharingan') {
    b.rect(ix0 + 1, iy0 + 1, iw - 2, ih - 2, '#dc2626');
    b.rect(ix0 + 2, iy0 + 2, iw - 4, ih - 4, '#ef4444');
    b.strokePolygon(
      [
        [ex - 2, ey - 1],
        [ex + 2, ey - 1],
        [ex + 2, ey + 2],
        [ex - 2, ey + 2],
      ],
      '#18181b',
      true
    );
    b.rect(ex - 1, ey, 2, 2, '#18181b');
  } else if (profile.faceTrait === 'gojo_eyes' && visualTier >= 1) {
    // Gojo's Iconic Sapphire-to-Ice-Cyan Crystalline Six Eyes!
    b.rect(ix0 + 1, iy0, iw - 2, ih, '#0284c7');
    b.rect(ix0 + 1, iy0 + 2, iw - 2, ih - 3, '#38bdf8');
    b.rect(ix0 + 2, iy0 + ih - 2, iw - 4, 2, '#e0f2fe');
    b.rect(ex - 1, ey - 1, 3, 2, '#0c4a6e');
  } else if (profile.faceTrait === 'ringed_eyes') {
    b.rect(ix0 + 1, iy0 + 1, iw - 2, ih - 2, '#facc15');
    b.strokePolygon(
      [
        [ex - 3, ey - 2],
        [ex + 3, ey - 2],
        [ex + 3, ey + 2],
        [ex - 3, ey + 2],
      ],
      '#991b1b',
      true
    );
    b.rect(ex - 1, ey, 2, 2, '#7f1d1d');
  } else {
    b.rect(ex - 1, ey - 1, 3, 3, '#170f24');
  }

  // 3. Crisp Specular Catchlights
  b.rect(ix0 + 1, iy0 + 1, 2, 2, '#ffffff');
  b.set(ix0 + iw - 2, iy0 + ih - 2, '#ffffff');

  // 4. Sweeping Curved Anime Eyelashes & Delicate Double Eyelid Crease!
  const lashMain = profile.faceTrait === 'gojo_eyes' && visualTier >= 1 ? '#cbd5e1' : lashCol;
  if (isLeft) {
    b.strokeQuadCurve(x0 - 2, y0 + 2, ex, y0 - 2, x0 + eyeW + 1, y0 + 2, lashMain, 2);
    if (isFem) b.line(x0 - 3, y0, x0 - 1, y0 + 2, lashMain);
    b.strokeQuadCurve(x0 + 1, y0 - 2, ex, y0 - 4, x0 + eyeW - 1, y0 - 1, skinSh, 1);
  } else {
    b.strokeQuadCurve(x0 - 1, y0 + 2, ex, y0 - 2, x0 + eyeW + 2, y0 + 2, lashMain, 2);
    if (isFem) b.line(x0 + eyeW + 1, y0 + 2, x0 + eyeW + 3, y0, lashMain);
    b.strokeQuadCurve(x0 + 1, y0 - 1, ex, y0 - 4, x0 + eyeW - 1, y0 - 2, skinSh, 1);
  }
  b.line(x0 + 3, y0 + eyeH - 1, x0 + eyeW - 3, y0 + eyeH - 1, '#9b646f', 1);
}

function paintPortraitCollar96(
  b: PixelBuffer,
  profile: PremiumAnimeProfile,
  hero: HeroDef
): void {
  const ar = makeRamp(hero.appearance.armorPrimary);
  const tr = makeRamp(hero.appearance.trim);
  const os = profile.outfitStyle;
  const out = '#1b1128';

  // Base shoulders polygon (y = 75..95)
  const shoulderPoly: Array<[number, number]> = [
    [14, 96],
    [22, 80],
    [37, 74],
    [59, 74],
    [74, 80],
    [82, 96],
  ];

  if (os === 'akatsuki') {
    b.fillOutlinedPolygon(shoulderPoly, '#111118', out);
    // High Akatsuki Crimson-Lined Collar!
    b.fillOutlinedPolygon(
      [
        [27, 74],
        [34, 65],
        [62, 65],
        [69, 74],
        [61, 86],
        [35, 86],
      ],
      '#111118',
      out
    );
    b.fillPolygon(
      [
        [34, 68],
        [62, 68],
        [58, 76],
        [38, 76],
      ],
      '#991b1b'
    );
    // Signature Red Cloud on chest
    b.ellipse(32, 89, 7, 4, '#ef4444');
    b.ellipse(31, 88, 4, 2, '#fca5a5');
    b.ellipse(65, 91, 6, 4, '#ef4444');
  } else if (os === 'tanjiro_haori') {
    b.fillOutlinedPolygon(shoulderPoly, '#1e1b26', out);
    // Green & black checkered haori shoulders!
    for (let y = 76; y < 96; y += 1) {
      for (let x = 16; x < 38; x += 1) {
        if (b.get(x, y)) {
          const g = (Math.floor(x / 6) + Math.floor(y / 6)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#111827');
        }
      }
      for (let x = 58; x < 80; x += 1) {
        if (b.get(x, y)) {
          const g = (Math.floor(x / 6) + Math.floor(y / 6)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#111827');
        }
      }
    }
    b.rect(40, 74, 16, 4, '#f8fafc'); // White Slayer collar
    b.rect(47, 83, 3, 3, '#fde047'); // Gold uniform button
  } else if (os === 'gojo_uniform') {
    b.fillOutlinedPolygon(shoulderPoly, '#172554', out);
    b.fillOutlinedPolygon(
      [
        [33, 72],
        [63, 72],
        [65, 82],
        [31, 82],
      ],
      '#0f172a',
      out
    );
    b.rect(52, 77, 4, 4, '#fde047'); // Gojo golden swirl button
    b.rect(53, 78, 2, 2, '#b45309');
  } else if (os === 'naruto_jacket') {
    b.fillOutlinedPolygon(shoulderPoly, '#f97316', out);
    b.fillPolygon(
      [
        [20, 82],
        [37, 74],
        [59, 74],
        [76, 82],
        [72, 87],
        [24, 87],
      ],
      '#18181b'
    );
    b.rect(36, 73, 24, 4, '#f8fafc');
    b.rect(46, 77, 4, 19, '#18181b');
  } else if (os === 'luffy_g5') {
    // Open Gear 5 White Vest + Chest X-Scar + Floating White Cloud Scarf!
    b.fillOutlinedPolygon(shoulderPoly, '#f8fafc', out);
    b.fillPolygon(
      [
        [36, 74],
        [60, 74],
        [56, 96],
        [40, 96],
      ],
      '#fdd8be'
    );
    // Chest X-scar
    b.line(43, 83, 53, 93, '#c98368', 2);
    b.line(53, 83, 43, 93, '#c98368', 2);
    // Looping white cloud scarf (Hagoromo) framing shoulders!
    b.ellipse(18, 74, 10, 7, '#ffffff');
    b.ellipse(78, 74, 10, 7, '#ffffff');
    b.ellipse(24, 82, 8, 5, '#e2e8f0');
    b.ellipse(72, 82, 8, 5, '#e2e8f0');
  } else if (os === 'mikasa_scarf') {
    b.fillOutlinedPolygon(shoulderPoly, '#15803d', out);
    // Iconic Thick Wrapped Crimson Scarf!
    b.fillOutlinedPolygon(
      [
        [28, 72],
        [68, 72],
        [71, 86],
        [25, 86],
      ],
      '#dc2626',
      '#450a0a'
    );
    b.rect(31, 75, 34, 3, '#ef4444');
    b.rect(33, 81, 30, 2, '#991b1b');
  } else if (os === 'rimuru_lord') {
    b.fillOutlinedPolygon(shoulderPoly, '#0f172a', out);
    // Fluffy White Fur Collar!
    b.ellipse(32, 78, 12, 7, '#f8fafc');
    b.ellipse(64, 78, 12, 7, '#f8fafc');
    b.ellipse(48, 80, 14, 6, '#e2e8f0');
    b.rect(45, 84, 6, 12, '#facc15');
  } else if (os === 'saber_knight') {
    b.fillOutlinedPolygon(shoulderPoly, '#1e3a8a', out);
    b.fillOutlinedPolygon(
      [
        [30, 80],
        [66, 80],
        [62, 96],
        [34, 96],
      ],
      '#e2e8f0',
      out
    );
    b.rect(34, 80, 28, 3, '#facc15'); // Gold armor trim
  } else if (os === 'denji_suit' || os === 'makima_suit') {
    b.fillOutlinedPolygon(shoulderPoly, os === 'makima_suit' ? '#18181b' : '#f8fafc', out);
    b.fillPolygon(
      [
        [37, 74],
        [59, 74],
        [54, 96],
        [42, 96],
      ],
      '#f8fafc'
    );
    b.fillPolygon(
      [
        [45, 76],
        [51, 76],
        [53, 96],
        [43, 96],
      ],
      '#18181b'
    ); // Crisp black tie!
  } else if (os === 'frieren_mage') {
    b.fillOutlinedPolygon(shoulderPoly, '#f8fafc', out);
    b.rect(30, 75, 36, 7, '#e2e8f0'); // Striped scarf
    b.rect(32, 78, 32, 2, '#38bdf8');
    b.rect(24, 86, 48, 3, '#eab308'); // Gold trim
  } else if (os === 'nezuko_kimono') {
    b.fillOutlinedPolygon(shoulderPoly, '#18181b', out);
    b.fillPolygon(
      [
        [34, 74],
        [62, 74],
        [60, 96],
        [36, 96],
      ],
      '#f472b6'
    );
    b.line(37, 75, 51, 92, '#ffffff', 2);
    b.line(59, 75, 45, 92, '#ffffff', 2);
  } else if (os === 'selena_eclipse') {
    b.fillOutlinedPolygon(shoulderPoly, '#4c1d95', out);
    b.fillOutlinedPolygon(
      [
        [34, 78],
        [62, 78],
        [56, 96],
        [40, 96],
      ],
      '#ffd166',
      out
    );
    b.ellipse(48, 86, 5, 5, '#38bdf8'); // Gem brooch
    b.rect(46, 84, 2, 2, '#ffffff');
  } else {
    // Rich shaded anime RPG collar & garment!
    b.fillOutlinedPolygon(shoulderPoly, ar.mid, out);
    b.fillPolygon(
      [
        [22, 82],
        [36, 76],
        [34, 96],
        [18, 96],
      ],
      ar.hi
    );
    b.fillPolygon(
      [
        [60, 76],
        [74, 82],
        [78, 96],
        [62, 96],
      ],
      ar.sh
    );
    // Collar / Neck gem brooch
    b.strokeQuadCurve(35, 76, 48, 86, 61, 76, tr.hi, 3);
    b.ellipse(48, 85, 4, 4, tr.mid);
    b.set(47, 84, '#ffffff');
  }
}

export function buildAnimePixelPortrait96(
  heroId: string,
  visualTier = 0
): PixelBuffer {
  const hero = HERO_MAP[heroId] ?? Object.values(HERO_MAP)[0];
  const profile = getProfile(hero);
  const b = new PixelBuffer(PORTRAIT_W, PORTRAIT_H);

  const hairHex = profile.hairHex ?? hero.appearance.hair;
  const hr = makeRamp(hairHex);
  const eyeHex = profile.eyeHex ?? hero.appearance.eye;
  const skinHi = '#fff3e8';
  const skinMid = profile.skinHex ?? '#fdd8be';
  const skinSh = '#ebb090';
  const skinDeep = '#c98368';
  const skinOut = '#4a2629';

  // 1. Subtle Atmospheric Pixel Backdrop
  paintPortraitBackdrop96(b, hero.rarity, hero.appearance.auraColor);

  // Special Case: Denji's Detailed Sculpted 96x96 Chainsaw Man Helmet Portrait!
  if (profile.faceTrait === 'chainsaw_head') {
    paintPortraitCollar96(b, profile, hero);
    const ch = makeRamp('#f97316');
    // Neck & armored jaw
    b.rect(40, 68, 16, 12, '#334155');
    b.fillOutlinedPolygon(
      [
        [24, 34],
        [34, 24],
        [62, 24],
        [72, 34],
        [70, 64],
        [58, 74],
        [38, 74],
        [26, 64],
      ],
      ch.mid,
      '#1e1120'
    );
    // Highlight armor plates
    b.fillPolygon(
      [
        [28, 34],
        [36, 27],
        [58, 27],
        [54, 42],
        [28, 44],
      ],
      ch.hi
    );
    // Glowing golden visor eyes
    b.fillOutlinedPolygon(
      [
        [29, 43],
        [43, 46],
        [41, 52],
        [30, 50],
      ],
      '#fde047',
      '#18181b'
    );
    b.fillOutlinedPolygon(
      [
        [67, 43],
        [53, 46],
        [55, 52],
        [66, 50],
      ],
      '#fde047',
      '#18181b'
    );
    // Metallic jaw & sharp teeth!
    b.fillOutlinedPolygon(
      [
        [31, 57],
        [65, 57],
        [61, 70],
        [35, 70],
      ],
      '#cbd5e1',
      '#18181b'
    );
    for (let tx = 34; tx <= 62; tx += 4) {
      b.rect(tx, 60, 2, 7, '#18181b');
    }
    // Iconic Towering Serrated Silver Chainsaw Blade emerging from center forehead!
    b.fillOutlinedPolygon(
      [
        [43, 2],
        [53, 2],
        [54, 38],
        [42, 38],
      ],
      '#94a3b8',
      '#18181b'
    );
    b.rect(45, 4, 5, 32, '#f8fafc');
    for (let sy = 5; sy <= 33; sy += 4) {
      b.rect(40, sy, 2, 2, '#e2e8f0');
      b.rect(54, sy, 2, 2, '#e2e8f0');
    }
    return b;
  }

  // 2. Back Hair Layer (framing behind neck & shoulders — flowing layered anime strands!)
  const hs = profile.hairStyle;
  const isLongHair =
    hs === 'flowing_long' ||
    hs === 'rimuru' ||
    hs === 'nezuko' ||
    hs === 'asuna' ||
    hs === 'emilia' ||
    hs === 'makima' ||
    hs === 'selena' ||
    hs === 'twintails' ||
    hs === 'frieren';

  if (isLongHair) {
    // Rich voluminous layered anime back hair cascading to bottom!
    b.fillOutlinedPolygon(
      [
        [15, 36],
        [24, 16],
        [72, 16],
        [81, 36],
        [86, 96],
        [10, 96],
      ],
      hr.sh,
      hr.out
    );
    b.fillTaperedCurve(22, 34, 11, 62, 14, 95, 7, 3, hr.mid, hr.out);
    b.fillTaperedCurve(74, 34, 85, 62, 82, 95, 7, 3, hr.mid, hr.out);
    if (profile.hairTipHex) {
      b.rect(12, 82, 72, 14, profile.hairTipHex);
    }
  } else {
    // Medium/Short dynamic back silhouette framing neck
    b.fillOutlinedPolygon(
      [
        [20, 32],
        [28, 16],
        [68, 16],
        [76, 32],
        [74, 68],
        [22, 68],
      ],
      hr.sh,
      hr.out
    );
  }

  // 3. Shoulders, Iconic Collar & Neck
  paintPortraitCollar96(b, profile, hero);

  // Graceful Anime Neck + Under-Chin Cast Shadow!
  b.fillOutlinedPolygon(
    [
      [40, 64],
      [56, 64],
      [58, 79],
      [38, 79],
    ],
    skinMid,
    skinOut
  );
  b.fillPolygon(
    [
      [41, 65],
      [55, 65],
      [54, 73],
      [42, 71],
    ],
    skinSh
  ); // Chin cast shadow!
  b.line(42, 76, 46, 77, skinDeep); // Subtle collarbone

  // Elf Ears (Frieren / Emilia)
  if (profile.faceTrait === 'elf_ears') {
    b.fillOutlinedPolygon(
      [
        [24, 48],
        [11, 45],
        [23, 56],
      ],
      skinMid,
      skinOut
    );
    b.fillOutlinedPolygon(
      [
        [72, 48],
        [85, 45],
        [73, 56],
      ],
      skinMid,
      skinOut
    );
  }

  // 4. Sculpted Graceful Anime Face (Elegant V-Jawline — NOT a square!)
  const facePoly: Array<[number, number]> =
    profile.bodyType === 'heroic_male'
      ? [
          [26, 28],
          [70, 28],
          [71, 52],
          [63, 66],
          [53, 73],
          [43, 73],
          [33, 66],
          [25, 52],
        ]
      : [
          [26, 28],
          [70, 28],
          [70, 51],
          [62, 65],
          [51, 72],
          [45, 72],
          [34, 65],
          [26, 51],
        ];
  b.fillOutlinedPolygon(facePoly, skinMid, skinOut);

  // Warm-to-cool Anime Face Shading Clusters!
  // Forehead shadow under bangs
  b.fillPolygon(
    [
      [27, 29],
      [69, 29],
      [68, 39],
      [28, 39],
    ],
    skinSh
  );
  // Right cheek soft shadow plane for 3D anime depth
  b.fillPolygon(
    [
      [63, 46],
      [69, 48],
      [62, 64],
      [53, 70],
      [56, 61],
    ],
    skinSh
  );
  // Warm cheek & nose highlight clusters
  b.rect(31, 55, 6, 3, skinHi);
  b.rect(58, 55, 5, 3, skinHi);
  // Soft anime cheek blush pixels (just like the left reference!)
  b.rect(29, 56, 6, 3, '#f7a8ad');
  b.rect(30, 57, 4, 2, '#f28b94');
  b.rect(61, 56, 6, 3, '#f7a8ad');
  b.rect(62, 57, 4, 2, '#f28b94');

  // 5. Expressive Jewel-Like Anime Eyes (or Gojo Blindfold at Tier 0)
  if (profile.faceTrait === 'gojo_eyes' && visualTier === 0) {
    b.fillOutlinedPolygon(
      [
        [24, 40],
        [72, 40],
        [72, 54],
        [24, 54],
      ],
      '#0f172a',
      '#020617'
    );
    b.rect(28, 43, 18, 2, '#334155');
    b.rect(52, 44, 14, 2, '#1e293b');
  } else {
    drawJewelAnimeEye96(b, 37, 49, true, eyeHex, profile, visualTier);
    drawJewelAnimeEye96(b, 59, 49, false, eyeHex, profile, visualTier);
  }

  // Expressive Eyebrows
  const browCol = profile.faceTrait === 'gojo_eyes' ? '#cbd5e1' : hr.out;
  if (profile.expression === 'fierce' || profile.expression === 'serious') {
    b.strokeQuadCurve(30, 39, 36, 40, 43, 42, browCol, 2);
    b.strokeQuadCurve(66, 39, 60, 40, 53, 42, browCol, 2);
  } else {
    b.strokeQuadCurve(30, 40, 37, 38, 43, 40, browCol, 1);
    b.strokeQuadCurve(66, 40, 59, 38, 53, 40, browCol, 1);
  }

  // Subtle Anime Nose Dot
  b.set(47, 57, skinDeep);
  b.set(48, 58, skinDeep);
  b.set(46, 57, skinHi);

  // 6. Iconic Facial Traits & Expressive Mouth
  if (profile.faceTrait === 'bamboo_muzzle') {
    // Nezuko's Bamboo Muzzle + Red Ribbon!
    b.fillOutlinedPolygon(
      [
        [36, 59],
        [60, 59],
        [60, 67],
        [36, 67],
      ],
      '#22c55e',
      '#14532d'
    );
    b.rect(38, 60, 20, 2, '#86efac');
    b.line(25, 62, 36, 62, '#ef4444', 2);
    b.line(60, 62, 71, 62, '#ef4444', 2);
  } else if (profile.faceTrait === 'mustache') {
    // Escanor's Golden Mustache!
    b.fillTaperedCurve(48, 61, 40, 61, 35, 65, 3, 1, '#eab308', '#78350f');
    b.fillTaperedCurve(48, 61, 56, 61, 61, 65, 3, 1, '#eab308', '#78350f');
  } else if (profile.expression === 'grin' || profile.faceTrait === 'luffy_grin') {
    // Energetic Wide Anime Grin!
    b.fillOutlinedPolygon(
      [
        [39, 62],
        [57, 62],
        [54, 67],
        [42, 67],
      ],
      '#ffffff',
      '#7f3940'
    );
    b.line(42, 65, 54, 65, '#e2e8f0', 1);
    if (profile.faceTrait === 'luffy_grin') {
      b.line(58, 56, 65, 57, '#8c4b39', 1); // Under-eye scar
      b.set(60, 56, '#5c2d22');
      b.set(63, 56, '#5c2d22');
    }
  } else if (profile.bodyType === 'feminine') {
    // Soft Shaded Rose-Pink Anime Smile (like left reference!)
    b.strokeQuadCurve(43, 63, 48, 65, 53, 63, '#a64d5b', 1);
    b.rect(45, 64, 6, 2, '#f29aa7');
    b.rect(47, 64, 2, 1, '#ffd6dc');
  } else if (profile.expression === 'confident') {
    b.strokeQuadCurve(43, 64, 49, 65, 55, 62, '#8a4649', 1);
  } else {
    b.line(44, 64, 52, 64, '#8a4649', 1);
  }

  // Extra Face Marks (Whiskers, Tanjiro Scar + Hanafuda Earrings, Sukuna Tattoos, Itachi tear creases)
  if (profile.faceTrait === 'whiskers_headband') {
    for (const wy of [55, 58, 61]) {
      b.line(28, wy, 34, wy + 1, '#a16247', 1);
      b.line(62, wy + 1, 68, wy, '#a16247', 1);
    }
  } else if (profile.faceTrait === 'tanjiro_scar') {
    b.fillPolygon(
      [
        [30, 31],
        [40, 31],
        [38, 39],
        [32, 38],
      ],
      '#991b1b'
    );
    b.rect(33, 33, 4, 3, '#dc2626');
    // Hanafuda pixel earrings!
    b.fillOutlinedPolygon([[21, 58], [26, 58], [26, 69], [21, 69]], '#ffffff', '#18181b');
    b.ellipse(23, 62, 2, 2, '#ef4444');
    b.fillOutlinedPolygon([[70, 58], [75, 58], [75, 69], [70, 69]], '#ffffff', '#18181b');
    b.ellipse(72, 62, 2, 2, '#ef4444');
  } else if (profile.faceTrait === 'sukuna_marks') {
    b.rect(34, 55, 7, 2, '#18181b'); // Lower eyes
    b.rect(55, 55, 7, 2, '#18181b');
    b.line(27, 50, 27, 61, '#18181b', 2);
    b.line(69, 50, 69, 61, '#18181b', 2);
    b.rect(42, 33, 12, 2, '#18181b');
  } else if (profile.hairStyle === 'itachi') {
    // Iconic Uchiha Itachi under-eye stress lines!
    b.line(35, 55, 34, 62, '#a16247', 1);
    b.line(61, 55, 62, 62, '#a16247', 1);
  }

  // 7. FLOWING MULTI-LAYERED ANIME FRONT HAIR (Organic Silky Clusters — NO harsh fork-teeth outlines!)
  // Softly shaded outer crown contour
  b.fillOutlinedPolygon(
    [
      [20, 38],
      [23, 18],
      [36, 12],
      [48, 10],
      [60, 12],
      [73, 18],
      [76, 38],
      [70, 35],
      [48, 29],
      [26, 35],
    ],
    hr.mid,
    hr.out
  );

  // Iconic Crown Silhouettes with organic asymmetric anime flow!
  if (hs === 'gojo' || hs === 'naruto' || hs === 'ichigo' || hs === 'goku' || hs === 'tanjiro' || hs === 'killua' || hs === 'spiky_shonen') {
    // Organic swept anime spikes (outer silhouette outlined, inner fills blended seamlessly!)
    b.fillTaperedCurve(27, 25, 18, 15, 12, 8, 6, 1, hr.sh, hr.out);
    b.fillTaperedCurve(36, 20, 31, 10, 27, 3, 7, 1, hr.mid, hr.out);
    b.fillTaperedCurve(47, 17, 47, 8, 49, 2, 7, 1, hr.mid, hr.out);
    b.fillTaperedCurve(59, 19, 65, 10, 71, 4, 6, 1, hr.mid, hr.out);
    b.fillTaperedCurve(69, 25, 78, 16, 84, 10, 5, 1, hr.sh, hr.out);
    // Seamlessly blend crown base over inner spike outlines
    b.fillPolygon([[24, 29], [28, 16], [48, 13], [68, 16], [72, 29], [48, 26]], hr.mid);
  } else if (hs === 'luffy') {
    // Billowing White Gear 5 Cloud-Flame Hair (soft sky-grey shaded cloud clusters!)
    b.ellipse(32, 16, 14, 10, '#f8fafc');
    b.ellipse(48, 12, 16, 11, '#ffffff');
    b.ellipse(65, 16, 14, 10, '#f1f5f9');
    b.ellipse(22, 27, 10, 9, '#f1f5f9');
    b.ellipse(74, 27, 10, 9, '#e2e8f0');
    b.ellipse(34, 15, 9, 6, '#ffffff');
    b.ellipse(62, 15, 8, 5, '#ffffff');
    b.fillTaperedCurve(41, 14, 37, 5, 34, 1, 4, 1, '#ffffff');
    b.fillTaperedCurve(58, 14, 63, 5, 68, 2, 4, 1, '#ffffff');
  } else if (hs === 'vegeta') {
    b.fillTaperedCurve(48, 22, 48, 8, 48, 1, 14, 1, hr.mid, hr.out);
    b.fillTaperedCurve(30, 24, 22, 14, 17, 6, 7, 1, hr.sh, hr.out);
    b.fillTaperedCurve(66, 24, 74, 14, 79, 6, 7, 1, hr.sh, hr.out);
    b.fillPolygon([[30, 26], [48, 15], [66, 26]], hr.mid);
  } else if (hs === 'allmight') {
    b.fillTaperedCurve(36, 24, 30, 10, 24, 1, 7, 1, '#fde047', '#854d0e');
    b.fillTaperedCurve(60, 24, 66, 10, 72, 1, 7, 1, '#fde047', '#854d0e');
  } else if (hs === 'saber') {
    b.ellipse(48, 10, 12, 7, hr.mid);
    b.rect(36, 14, 24, 4, '#1d4ed8');
    b.strokeQuadCurve(48, 4, 52, 0, 58, 4, hr.hi, 2);
  } else if (hs === 'rengoku') {
    b.fillTaperedCurve(34, 20, 28, 9, 24, 2, 7, 1, '#facc15', '#991b1b');
    b.fillTaperedCurve(48, 18, 48, 7, 48, 1, 8, 1, '#facc15', '#991b1b');
    b.fillTaperedCurve(62, 20, 68, 9, 72, 2, 7, 1, '#facc15', '#991b1b');
    b.rect(22, 2, 6, 5, '#ef4444');
    b.rect(45, 1, 6, 5, '#ef4444');
    b.rect(68, 2, 6, 5, '#ef4444');
  }

  // Sweeping Side Locks framing cheeks (soft shadow depth, outer edge outlined only!)
  b.fillTaperedCurve(24, 26, 18, 48, 25, 73, 6, 1, hr.sh, hr.out);
  b.fillTaperedCurve(25, 27, 21, 46, 26, 68, 4, 1, hr.mid);
  b.fillTaperedCurve(72, 26, 78, 48, 71, 73, 6, 1, hr.sh, hr.out);
  b.fillTaperedCurve(71, 27, 75, 46, 70, 68, 4, 1, hr.mid);

  // Silky Multi-Layered Forehead Bangs (NO boxy black outline around every strand — soft hr.sh separation!)
  b.fillTaperedCurve(30, 23, 27, 33, 27, 43, 5, 1, hr.sh);
  b.fillTaperedCurve(32, 23, 29, 32, 29, 41, 4, 1, hr.mid);
  b.fillTaperedCurve(41, 22, 39, 32, 37, 42, 5, 1, hr.mid);
  b.fillTaperedCurve(55, 22, 57, 32, 59, 42, 5, 1, hr.mid);
  b.fillTaperedCurve(66, 23, 69, 33, 69, 43, 5, 1, hr.sh);
  b.fillTaperedCurve(64, 23, 67, 32, 67, 41, 4, 1, hr.mid);
  if (hs !== 'gojo' && hs !== 'vegeta') {
    b.fillTaperedCurve(48, 21, 47, 32, 48, 43, 5, 1, hr.mid);
    b.fillTaperedCurve(48, 22, 47, 30, 48, 38, 2, 1, hr.hi);
  }
  // Delicate 1px shadow strand creases between bangs (gives authentic anime pixel hair flow!)
  b.strokeQuadCurve(35, 26, 34, 34, 32, 41, hr.sh, 1);
  b.strokeQuadCurve(44, 25, 43, 33, 42, 41, hr.sh, 1);
  b.strokeQuadCurve(53, 25, 54, 33, 55, 41, hr.sh, 1);
  b.strokeQuadCurve(61, 26, 62, 34, 64, 41, hr.sh, 1);

  // Authentic Pixel-Clustered Anime Hair Specular Halo (broken zigzag shine clusters — NEVER a flat bar!)
  const shineCol = shadeColor(hairHex, 0.52);
  b.fillPolygon([[28, 24], [36, 21], [35, 25], [29, 27]], hr.hi);
  b.fillPolygon([[39, 20], [46, 19], [45, 23], [38, 23]], hr.hi);
  b.fillPolygon([[51, 19], [58, 20], [57, 24], [50, 23]], hr.hi);
  b.fillPolygon([[61, 22], [68, 25], [66, 27], [60, 25]], hr.hi);
  b.rect(31, 23, 3, 2, shineCol);
  b.rect(41, 20, 4, 2, shineCol);
  b.rect(53, 20, 3, 2, shineCol);
  b.rect(63, 24, 3, 1, shineCol);

  // Headbands & Tiaras over bangs
  if (profile.faceTrait === 'whiskers_headband' || hs === 'itachi') {
    b.fillOutlinedPolygon(
      [
        [24, 28],
        [72, 28],
        [72, 35],
        [24, 35],
      ],
      '#1e293b',
      '#090d16'
    );
    b.fillOutlinedPolygon(
      [
        [36, 27],
        [60, 27],
        [60, 36],
        [36, 36],
      ],
      '#cbd5e1',
      '#334155'
    );
    b.rect(38, 29, 20, 2, '#f8fafc');
    if (hs === 'itachi') {
      b.line(38, 32, 58, 32, '#1e293b', 2); // Iconic Akatsuki horizontal slash!
    }
  } else if (profile.faceTrait === 'tiara') {
    b.strokeQuadCurve(32, 24, 48, 17, 64, 24, '#ffd166', 2);
    b.fillPolygon([[45, 19], [48, 12], [51, 19]], '#ffd166');
    b.set(48, 16, '#ffffff');
  }

  return b;
}

// ============================================================================
// PART 2: 96x128 FULL-BODY ELEGANT 5-HEAD ANIME PIXEL SPRITE (Hu Tao Reference!)
// ============================================================================

function paintFullBodyWeapon128(
  b: PixelBuffer,
  profile: PremiumAnimeProfile,
  hero: HeroDef,
  weaponShape: string,
  weaponPrimary: string,
  weaponAccent: string,
  hx: number,
  hy: number
): void {
  const sw = profile.specialWeapon;
  const wp = makeRamp(weaponPrimary);
  const out = '#191026';

  if (sw === 'hollow_purple') {
    // Gojo's Floating Hollow Purple Energy Sphere!
    b.ellipse(hx + 9, hy - 8, 9, 9, '#6b21a8');
    b.ellipse(hx + 9, hy - 8, 7, 7, '#a855f7');
    b.ellipse(hx + 9, hy - 8, 4, 4, '#f3e8ff');
    b.ellipse(hx + 9, hy - 8, 2, 2, '#ffffff');
    b.rect(hx - 1, hy - 16, 3, 3, '#38bdf8');
    b.rect(hx + 17, hy - 1, 3, 3, '#ef4444');
    return;
  }

  if (sw === 'rasengan') {
    b.ellipse(hx + 8, hy - 6, 8, 8, '#0284c7');
    b.ellipse(hx + 8, hy - 6, 6, 6, '#38bdf8');
    b.ellipse(hx + 8, hy - 6, 3, 3, '#ffffff');
    b.rect(hx + 1, hy - 13, 2, 2, '#fde047');
    b.rect(hx + 14, hy - 11, 2, 2, '#f97316');
    return;
  }

  if (sw === 'luffy_aura') {
    b.strokeQuadCurve(hx + 4, hy - 22, hx + 14, hy - 10, hx + 6, hy + 4, '#fde047', 2);
    b.strokeQuadCurve(hx + 5, hy - 22, hx + 13, hy - 10, hx + 6, hy + 2, '#ffffff', 1);
    return;
  }

  if (sw === 'chainsaw_arms') {
    for (const [bx, by] of [
      [hx + 2, hy + 2],
      [20, hy + 2],
    ]) {
      b.fillOutlinedPolygon(
        [
          [bx - 2, by],
          [bx + 4, by],
          [bx + 6, by + 22],
          [bx - 1, by + 22],
        ],
        '#94a3b8',
        out
      );
      b.rect(bx, by + 2, 3, 18, '#f8fafc');
    }
    return;
  }

  if (sw === 'dragonslayer') {
    // Guts's Towering Iron Slab Greatsword!
    b.fillOutlinedPolygon(
      [
        [hx - 1, hy - 4],
        [hx + 8, hy - 4],
        [hx + 8, hy],
        [hx - 1, hy],
      ],
      '#78350f',
      out
    );
    b.fillOutlinedPolygon(
      [
        [hx, hy - 5],
        [hx + 7, hy - 5],
        [hx + 15, hy - 56],
        [hx + 11, hy - 64],
        [hx + 7, hy - 56],
      ],
      '#334155',
      out
    );
    b.line(hx + 3, hy - 6, hx + 11, hy - 60, '#cbd5e1', 2);
    return;
  }

  if (sw === 'zangetsu') {
    b.fillOutlinedPolygon(
      [
        [hx + 1, hy - 3],
        [hx + 4, hy - 3],
        [hx + 18, hy - 52],
        [hx + 15, hy - 54],
      ],
      '#18181b',
      out
    );
    b.line(hx + 4, hy - 4, hx + 18, hy - 52, '#ef4444', 1);
    b.line(hx + 3, hy - 4, hx + 16, hy - 52, '#f8fafc', 1);
    return;
  }

  if (sw === 'totsuka_blade') {
    b.fillOutlinedPolygon(
      [
        [hx, hy - 3],
        [hx + 5, hy - 3],
        [hx + 17, hy - 44],
        [hx + 18, hy - 54],
        [hx + 13, hy - 46],
      ],
      '#dc2626',
      '#450a0a'
    );
    b.line(hx + 2, hy - 4, hx + 17, hy - 50, '#fef08a', 1);
    return;
  }

  if (sw === 'excalibur') {
    b.rect(hx - 3, hy - 3, 10, 3, '#facc15');
    b.fillOutlinedPolygon(
      [
        [hx, hy - 4],
        [hx + 4, hy - 4],
        [hx + 4, hy - 52],
        [hx + 2, hy - 58],
        [hx, hy - 52],
      ],
      '#fde047',
      '#854d0e'
    );
    b.line(hx + 2, hy - 5, hx + 2, hy - 55, '#ffffff', 1);
    return;
  }

  if (sw === 'dual_blades') {
    const c1 = hero.id === 'h_myth_zephyrus' ? '#18181b' : '#cbd5e1';
    const c2 = hero.id === 'h_myth_zephyrus' ? '#38bdf8' : '#e2e8f0';
    // Right blade
    b.line(hx + 2, hy - 2, hx + 15, hy - 44, c1, 3);
    b.line(hx + 3, hy - 2, hx + 16, hy - 44, '#ffffff', 1);
    // Left blade
    b.line(28, hy - 2, 14, hy - 40, c2, 3);
    b.line(27, hy - 2, 13, hy - 40, '#ffffff', 1);
    return;
  }

  if (sw === 'triple_katana') {
    // 2 katanas sheathed at waist + 1 drawn sleek katana
    b.line(22, hy + 8, 44, hy + 2, '#18181b', 3);
    b.line(20, hy + 13, 42, hy + 7, '#f8fafc', 3);
    b.rect(hx - 2, hy - 3, 7, 2, '#facc15');
    b.line(hx + 2, hy - 4, hx + 16, hy - 48, '#e2e8f0', 2);
    b.line(hx + 3, hy - 4, hx + 17, hy - 48, '#ffffff', 1);
    return;
  }

  if (sw === 'rhitta_axe') {
    b.line(hx + 2, hy + 18, hx + 2, hy - 42, '#92400e', 3);
    b.ellipse(hx + 9, hy - 34, 9, 11, '#eab308');
    b.ellipse(hx + 10, hy - 34, 6, 8, '#fef08a');
    return;
  }

  if (sw === 'frieren_staff' || weaponShape === 'staff' || weaponShape === 'wand') {
    const shaft = sw === 'frieren_staff' ? '#b91c1c' : '#78350f';
    b.line(hx + 2, hy + 28, hx + 2, hy - 40, shaft, 2);
    b.ellipse(hx + 2, hy - 46, 6, 6, '#facc15');
    b.ellipse(hx + 2, hy - 46, 3, 3, sw === 'frieren_staff' ? '#ef4444' : weaponAccent);
    b.set(hx + 1, hy - 47, '#ffffff');
    return;
  }

  if (sw === 'rapier') {
    b.ellipse(hx + 2, hy - 2, 4, 3, '#cbd5e1');
    b.line(hx + 2, hy - 4, hx + 15, hy - 48, '#f8fafc', 2);
    b.line(hx + 2, hy - 4, hx + 15, hy - 48, '#ffffff', 1);
    return;
  }

  if (weaponShape === 'bow') {
    b.strokeQuadCurve(hx + 2, hy - 28, hx + 14, hy - 4, hx + 2, hy + 22, wp.mid, 2);
    b.line(hx + 2, hy - 27, hx + 2, hy + 21, '#e2e8f0', 1);
    b.line(hx - 4, hy - 3, hx + 16, hy - 3, weaponAccent, 1);
    return;
  }

  if (weaponShape === 'scythe') {
    b.line(hx + 2, hy + 26, hx + 2, hy - 44, '#334155', 2);
    b.fillTaperedCurve(hx + 2, hy - 44, hx - 12, hy - 46, hx - 22, hy - 30, 5, 1, wp.hi, out);
    return;
  }

  if (weaponShape === 'spear') {
    b.line(hx + 2, hy + 28, hx + 2, hy - 44, '#92400e', 2);
    b.fillOutlinedPolygon(
      [
        [hx - 2, hy - 42],
        [hx + 6, hy - 42],
        [hx + 2, hy - 58],
      ],
      wp.hi,
      out
    );
    return;
  }

  // Sleek Proportional Anime Sword / Katana with razor-pointed tip
  b.rect(hx - 2, hy - 3, 8, 2, weaponAccent);
  b.fillOutlinedPolygon(
    [
      [hx, hy - 4],
      [hx + 4, hy - 4],
      [hx + 14, hy - 42],
      [hx + 16, hy - 51],
      [hx + 11, hy - 43],
    ],
    wp.mid,
    out
  );
  b.line(hx + 2, hy - 5, hx + 15, hy - 48, '#ffffff', 1);
}

/**
 * Generates an exact 96x128 Transparent Full-Body Elegant 5-Head Anime Pixel Sprite!
 * Inspired directly by graceful full-body anime pixel art (Hu Tao reference proportions).
 */
export function buildAnimeFullBodySprite96x128(
  heroId: string,
  visualTier = 0,
  equippedWeaponId: string | null = null,
  pose: HeroPose = 'idle0'
): PixelBuffer {
  const hero = HERO_MAP[heroId] ?? Object.values(HERO_MAP)[0];
  const profile = getProfile(hero);
  const b = new PixelBuffer(FULLBODY_W, FULLBODY_H);

  const bob = pose === 'idle1' ? 1 : 0;
  const cx = pose === 'attack' ? 50 : 46;
  const hy = 15 + bob; // Head y=15..36 (~21px tall -> true 5-head graceful anime proportions!)
  const ty = 40 + bob; // Shoulders y=40, waist y=64, hips y=70, knees y=94, boots y=114..122

  const hairHex = profile.hairHex ?? hero.appearance.hair;
  const hr = makeRamp(hairHex);
  const ar = makeRamp(hero.appearance.armorPrimary);
  const tr = makeRamp(hero.appearance.trim);
  const aura = makeRamp(hero.appearance.auraColor);
  const eyeHex = profile.eyeHex ?? hero.appearance.eye;
  const skinHi = '#fff3e8';
  const skinMid = profile.skinHex ?? '#fdd8be';
  const skinSh = '#ebb090';
  const out = '#1a1026';

  const weaponDef = equippedWeaponId ? GEAR_MAP[equippedWeaponId] : undefined;
  const weaponShape = weaponDef?.shape ?? hero.appearance.weaponShape;
  const weaponPrimary = weaponDef?.palette.primary ?? '#e2e8f0';
  const weaponAccent = weaponDef?.palette.accent ?? hero.appearance.trim;

  const isFem = profile.bodyType === 'feminine';
  const isHeroic = profile.bodyType === 'heroic_male';
  const sw = isHeroic ? 14 : isFem ? 10 : 12; // half shoulder width
  const ww = isHeroic ? 10 : isFem ? 7 : 9; // half waist width
  const os = profile.outfitStyle;
  const hs = profile.hairStyle;

  // 1. Subtle Rarity Sparkles (refined, never cluttering or covering the character!)
  if (hero.rarity === 'secret' || hero.rarity === 'mythic' || hero.rarity === 'legendary' || visualTier >= 2) {
    const pts: Array<[number, number]> =
      hero.rarity === 'secret'
        ? [[12, 24], [82, 20], [10, 76], [84, 72]]
        : hero.rarity === 'mythic'
          ? [[14, 28], [80, 24], [14, 82]]
          : [[15, 32], [80, 30]];
    pts.forEach(([sx, sy], i) => {
      const yy = sy + (i % 2 === 0 ? bob : -bob);
      b.set(sx, yy, '#ffffff');
      b.set(sx - 1, yy, aura.hi);
      b.set(sx + 1, yy, aura.hi);
      b.set(sx, yy - 1, aura.mid);
      b.set(sx, yy + 1, aura.mid);
    });
  }

  // 2. Flowing Back Hair & Dramatic Back Coat-Tails / Capes (gives that Hu Tao silhouette!)
  const hasLongFlowingHair =
    hs === 'flowing_long' ||
    hs === 'rimuru' ||
    hs === 'nezuko' ||
    hs === 'asuna' ||
    hs === 'emilia' ||
    hs === 'makima' ||
    hs === 'selena' ||
    hs === 'twintails' ||
    hs === 'frieren';

  if (hasLongFlowingHair) {
    // Graceful twin-wing cascading anime hair locks billowing out behind shoulders & waist!
    b.fillTaperedCurve(cx - 7, hy + 12, cx - 22 - bob, hy + 38, cx - 26 - bob, hy + 68, 7, 1, hr.sh, hr.out);
    b.fillTaperedCurve(cx + 7, hy + 12, cx + 22 + bob, hy + 38, cx + 26 + bob, hy + 68, 7, 1, hr.sh, hr.out);
    b.fillTaperedCurve(cx - 5, hy + 16, cx - 17, hy + 44, cx - 18, hy + 72, 6, 1, hr.mid, hr.out);
    b.fillTaperedCurve(cx + 5, hy + 16, cx + 17, hy + 44, cx + 18, hy + 72, 6, 1, hr.mid, hr.out);
    if (profile.hairTipHex) {
      b.fillTaperedCurve(cx - 18, hy + 56, cx - 22, hy + 64, cx - 25, hy + 70, 4, 1, profile.hairTipHex);
      b.fillTaperedCurve(cx + 18, hy + 56, cx + 22, hy + 64, cx + 25, hy + 70, 4, 1, profile.hairTipHex);
    }
  } else if (hs === 'luffy') {
    // Gear 5 Billowing White Cloud Scarf Ring (Hagoromo) + Straw Hat on back!
    b.ellipse(cx - 14, ty + 2, 9, 6, '#eab308');
    b.rect(cx - 21, ty + 1, 14, 2, '#dc2626');
    b.strokeQuadCurve(cx - 22, ty + 14, cx - 26, ty - 6, cx, ty - 12, '#ffffff', 5);
    b.strokeQuadCurve(cx, ty - 12, cx + 26, ty - 6, cx + 22, ty + 14, '#f8fafc', 5);
  }

  // Flowing Split Long Coat-Tails / Capes behind legs (y = ty+24..ty+68 => y = 64..108!)
  const hasLongCoatTails =
    os === 'akatsuki' ||
    os === 'rimuru_lord' ||
    os === 'kirito_coat' ||
    os === 'berserker' ||
    os === 'rengoku_cape' ||
    os === 'survey_corps' ||
    os === 'mikasa_scarf' ||
    os === 'selena_eclipse' ||
    os === 'frieren_mage' ||
    os === 'emilia_dress' ||
    os === 'saber_knight' ||
    os === 'makima_suit' ||
    os === 'anime_mage' ||
    os === 'anime_knight';

  if (hasLongCoatTails) {
    const coatHex =
      os === 'akatsuki' || os === 'kirito_coat' || os === 'berserker' || os === 'makima_suit'
        ? '#14141d'
        : os === 'rimuru_lord'
          ? '#0f172a'
          : os === 'rengoku_cape' || os === 'frieren_mage'
            ? '#f8fafc'
            : os === 'survey_corps' || os === 'mikasa_scarf'
              ? '#15803d'
              : os === 'saber_knight'
                ? '#1e3a8a'
                : os === 'selena_eclipse'
                  ? '#3b0764'
                  : os === 'emilia_dress'
                    ? '#f1f5f9'
                    : ar.sh;
    const coatTrim =
      os === 'rengoku_cape'
        ? '#ef4444'
        : os === 'akatsuki'
          ? '#dc2626'
          : os === 'rimuru_lord' || os === 'frieren_mage' || os === 'saber_knight' || os === 'selena_eclipse'
            ? '#eab308'
            : tr.mid;
    const cr = makeRamp(coatHex);

    // Left & Right flaring split coat tails (Hu Tao elegance!)
    b.fillOutlinedPolygon(
      [
        [cx - ww - 1, ty + 24],
        [cx - 2, ty + 26],
        [cx - 10, ty + 66],
        [cx - 24 - bob, ty + 62],
      ],
      cr.mid,
      out
    );
    b.fillOutlinedPolygon(
      [
        [cx + 2, ty + 26],
        [cx + ww + 1, ty + 24],
        [cx + 24 + bob, ty + 62],
        [cx + 10, ty + 66],
      ],
      cr.sh,
      out
    );
    // Coat-tail embroidery / hem trim!
    b.line(cx - 22 - bob, ty + 60, cx - 10, ty + 64, coatTrim, 2);
    b.line(cx + 10, ty + 64, cx + 22 + bob, ty + 60, coatTrim, 2);
    if (os === 'akatsuki') {
      b.ellipse(cx - 13, ty + 48, 4, 2, '#ef4444');
      b.ellipse(cx + 14, ty + 52, 4, 2, '#ef4444');
    }
  }

  // 3. LONG GRACEFUL TAPERED ANIME LEGS (y = ty+28..ty+81 => y = 68..121 — TRUE 5-HEAD ANIME!)
  const bareLegs =
    isFem &&
    (os === 'frieren_mage' ||
      os === 'asuna_kob' ||
      os === 'emilia_dress' ||
      os === 'selena_eclipse' ||
      os === 'anime_mage' ||
      os === 'anime_cleric');
  const pantsHex = bareLegs
    ? skinMid
    : os === 'goku_gi'
      ? '#ea580c'
      : os === 'naruto_jacket'
        ? '#f97316'
        : os === 'luffy_g5'
          ? '#f8fafc'
          : os === 'survey_corps' || os === 'mikasa_scarf'
            ? '#f1f5f9'
            : os === 'gilgamesh_gold' || os === 'escanor_gold'
              ? '#ca8a04'
              : os === 'saber_knight'
                ? '#1e3a8a'
                : '#1c192b';
  const pantsSh = bareLegs ? skinSh : shadeColor(pantsHex, -0.22);
  const bootHex =
    os === 'goku_gi'
      ? '#1d4ed8'
      : os === 'luffy_g5'
        ? '#b45309'
        : os === 'survey_corps' || os === 'mikasa_scarf'
          ? '#451a03'
          : os === 'allmight_suit'
            ? '#eab308'
            : os === 'gilgamesh_gold' || os === 'escanor_gold'
              ? '#eab308'
              : '#181424';
  const br = makeRamp(bootHex);
  const stride = pose === 'attack' ? 3 : 0;

  // Left Leg (slender tapered thigh -> knee -> slim calf -> ankle!)
  b.fillOutlinedPolygon(
    [
      [cx - 9, ty + 28],
      [cx - 1, ty + 28],
      [cx - 3, ty + 54],
      [cx - 5, ty + 74],
      [cx - 10, ty + 74],
      [cx - 10, ty + 52],
    ],
    pantsHex,
    out
  );
  // Subtle knee & inner-thigh pixel shading
  b.line(cx - 9, ty + 32, cx - 9, ty + 68, pantsSh);
  if (bareLegs) {
    b.rect(cx - 7, ty + 51, 3, 2, skinHi); // Knee highlight
    // Cute knee-high socks with accent stripe (like Hu Tao!)
    b.fillOutlinedPolygon(
      [
        [cx - 10, ty + 61],
        [cx - 4, ty + 61],
        [cx - 5, ty + 74],
        [cx - 10, ty + 74],
      ],
      '#f8fafc',
      out
    );
    b.rect(cx - 9, ty + 63, 5, 2, tr.mid);
  }

  // Right Leg
  b.fillOutlinedPolygon(
    [
      [cx + 1, ty + 28],
      [cx + 9, ty + 28],
      [cx + 10 + stride, ty + 52],
      [cx + 10 + stride, ty + 74],
      [cx + 5 + stride, ty + 74],
      [cx + 3 + stride, ty + 54],
    ],
    pantsHex,
    out
  );
  b.line(cx + 8 + Math.floor(stride / 2), ty + 32, cx + 9 + stride, ty + 68, pantsSh);
  if (bareLegs) {
    b.rect(cx + 5 + stride, ty + 51, 3, 2, skinHi);
    b.fillOutlinedPolygon(
      [
        [cx + 4 + stride, ty + 61],
        [cx + 10 + stride, ty + 61],
        [cx + 10 + stride, ty + 74],
        [cx + 5 + stride, ty + 74],
      ],
      '#f8fafc',
      out
    );
    b.rect(cx + 5 + stride, ty + 63, 5, 2, tr.mid);
  }

  // Graceful Boots / Shoes (y = ty+72..ty+82 => y = 112..122)
  const bootTopY = bareLegs ? ty + 73 : ty + 64;
  b.fillOutlinedPolygon(
    [
      [cx - 11, bootTopY],
      [cx - 4, bootTopY],
      [cx - 4, ty + 81],
      [cx - 12, ty + 81],
    ],
    br.mid,
    out
  );
  b.rect(cx - 9, bootTopY + 2, 3, 4, br.hi);
  b.fillOutlinedPolygon(
    [
      [cx + 4 + stride, bootTopY],
      [cx + 11 + stride, bootTopY],
      [cx + 12 + stride, ty + 81],
      [cx + 4 + stride, ty + 81],
    ],
    br.sh,
    out
  );
  b.rect(cx + 6 + stride, bootTopY + 2, 3, 4, br.mid);

  // 4. FITTED ANIME TORSO & ELABORATE COSTUMES (y = ty..ty+31 => y = 40..71)
  const torsoPoly: Array<[number, number]> = [
    [cx - sw, ty + 2],
    [cx - 5, ty],
    [cx + 5, ty],
    [cx + sw, ty + 2],
    [cx + ww, ty + 23],
    [cx + ww + 3, ty + 32],
    [cx - ww - 3, ty + 32],
    [cx - ww, ty + 23],
  ];

  if (os === 'tanjiro_haori') {
    b.fillOutlinedPolygon(torsoPoly, '#1e1b26', out);
    for (let y = ty + 1; y < ty + 33; y += 1) {
      for (let x = cx - sw - 1; x <= cx - 4; x += 1) {
        if (b.get(x, y)) {
          const g = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#111827');
        }
      }
      for (let x = cx + 4; x <= cx + sw + 1; x += 1) {
        if (b.get(x, y)) {
          const g = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#111827');
        }
      }
    }
    b.rect(cx - ww, ty + 22, ww * 2, 3, '#f8fafc');
    b.rect(cx - 1, ty + 6, 2, 2, '#fde047');
    b.rect(cx - 1, ty + 12, 2, 2, '#fde047');
  } else if (os === 'giyu_haori') {
    b.fillOutlinedPolygon(torsoPoly, '#1e1b26', out);
    b.fillPolygon([[cx - sw, ty + 2], [cx - 3, ty + 2], [cx - 3, ty + 32], [cx - ww - 3, ty + 32]], '#991b1b');
    for (let y = ty + 2; y < ty + 32; y += 1) {
      for (let x = cx + 3; x <= cx + sw; x += 1) {
        if (b.get(x, y)) {
          b.set(x, y, (x + y) % 4 === 0 ? '#facc15' : (x + y) % 2 === 0 ? '#15803d' : '#b45309');
        }
      }
    }
    b.rect(cx - ww, ty + 22, ww * 2, 3, '#f8fafc');
  } else if (os === 'akatsuki') {
    b.fillOutlinedPolygon(torsoPoly, '#111118', out);
    b.rect(cx - 6, ty - 2, 12, 5, '#991b1b');
    b.rect(cx - 4, ty - 1, 8, 3, '#111118');
    b.ellipse(cx - 5, ty + 12, 4, 2, '#ef4444');
    b.ellipse(cx + 5, ty + 21, 4, 2, '#ef4444');
    b.line(cx, ty + 3, cx, ty + 31, '#27272a');
  } else if (os === 'gojo_uniform') {
    b.fillOutlinedPolygon(torsoPoly, '#172554', out);
    b.fillPolygon([[cx - sw + 2, ty + 3], [cx - 2, ty + 3], [cx - 2, ty + 24], [cx - ww + 1, ty + 24]], '#1e3a8a');
    b.rect(cx - 6, ty - 2, 12, 4, '#0f172a');
    b.rect(cx + 2, ty + 4, 2, 2, '#fde047');
    b.rect(cx - ww, ty + 22, ww * 2, 2, '#0f172a');
  } else if (os === 'naruto_jacket') {
    b.fillOutlinedPolygon(torsoPoly, '#f97316', out);
    b.fillPolygon([[cx - sw, ty + 2], [cx + sw, ty + 2], [cx + sw - 1, ty + 9], [cx - sw + 1, ty + 9]], '#18181b');
    b.rect(cx - 6, ty - 1, 12, 3, '#f8fafc');
    b.line(cx, ty + 2, cx, ty + 31, '#18181b', 2);
  } else if (os === 'luffy_g5') {
    b.fillOutlinedPolygon(torsoPoly, '#f8fafc', out);
    b.rect(cx - 5, ty + 2, 10, 18, skinMid);
    b.line(cx - 3, ty + 6, cx + 3, ty + 12, '#c98368');
    b.line(cx + 3, ty + 6, cx - 3, ty + 12, '#c98368');
    b.rect(cx - ww - 1, ty + 20, (ww + 1) * 2, 5, '#facc15');
    b.rect(cx - ww - 2, ty + 25, (ww + 2) * 2, 7, '#ffffff');
  } else if (os === 'shinigami') {
    b.fillOutlinedPolygon(torsoPoly, '#18181b', out);
    b.fillPolygon([[cx - 5, ty], [cx + 5, ty], [cx, ty + 8]], '#f8fafc');
    b.line(cx - 8, ty + 3, cx + 7, ty + 21, '#f8fafc', 2);
    b.line(cx - 8, ty + 4, cx + 6, ty + 22, '#ef4444', 1);
    b.rect(cx - ww, ty + 21, ww * 2, 3, '#f8fafc');
  } else if (os === 'zoro_coat') {
    b.fillOutlinedPolygon(torsoPoly, '#14532d', out);
    b.fillPolygon([[cx - 4, ty], [cx + 4, ty], [cx, ty + 7]], skinMid);
    b.rect(cx - ww - 1, ty + 17, (ww + 1) * 2, 7, '#22c55e'); // Haramaki!
    b.rect(cx - ww - 1, ty + 24, (ww + 1) * 2, 2, '#dc2626');
  } else if (os === 'sasuke_robe') {
    b.fillOutlinedPolygon(torsoPoly, '#e2e8f0', out);
    b.fillPolygon([[cx - 4, ty], [cx + 4, ty], [cx, ty + 7]], skinMid);
    b.rect(cx - ww - 2, ty + 19, (ww + 2) * 2, 6, '#7e22ce'); // Purple rope belt!
    b.line(cx - ww, ty + 21, cx + ww, ty + 21, '#c084fc');
    b.rect(cx - ww - 2, ty + 25, (ww + 2) * 2, 8, '#1e293b');
  } else if (os === 'saiyan_armor') {
    b.fillOutlinedPolygon(torsoPoly, '#f8fafc', out);
    b.rect(cx - sw, ty + 1, 6, 4, '#facc15');
    b.rect(cx + sw - 6, ty + 1, 6, 4, '#facc15');
    b.rect(cx - ww + 1, ty + 8, (ww - 1) * 2, 3, '#eab308');
    b.rect(cx - ww + 1, ty + 14, (ww - 1) * 2, 3, '#ca8a04');
    b.rect(cx - ww - 1, ty + 23, (ww + 1) * 2, 9, '#1d4ed8');
  } else if (os === 'goku_gi') {
    b.fillOutlinedPolygon(torsoPoly, '#ea580c', out);
    b.fillPolygon([[cx - 6, ty], [cx + 6, ty], [cx, ty + 10]], '#1d4ed8');
    b.rect(cx - ww - 1, ty + 21, (ww + 1) * 2, 4, '#2563eb');
    b.rect(cx + 4, ty + 25, 3, 12, '#1d4ed8');
  } else if (os === 'saber_knight') {
    b.fillOutlinedPolygon(torsoPoly, '#1e3a8a', out);
    b.fillOutlinedPolygon([[cx - sw + 1, ty + 2], [cx + sw - 1, ty + 2], [cx + ww, ty + 18], [cx - ww, ty + 18]], '#cbd5e1', out);
    b.rect(cx - ww + 1, ty + 4, (ww - 1) * 2, 10, '#f8fafc');
    b.rect(cx - ww - 1, ty + 19, (ww + 1) * 2, 3, '#facc15');
    b.fillPolygon([[cx - 5, ty + 22], [cx + 5, ty + 22], [cx + 7, ty + 42], [cx - 7, ty + 42]], '#f8fafc');
  } else if (os === 'rimuru_lord') {
    b.fillOutlinedPolygon(torsoPoly, '#0f172a', out);
    b.ellipse(cx - 5, ty + 3, 7, 4, '#f8fafc');
    b.ellipse(cx + 5, ty + 3, 7, 4, '#f8fafc');
    b.line(cx, ty + 6, cx, ty + 30, '#facc15', 2);
    b.rect(cx - ww - 1, ty + 21, (ww + 1) * 2, 3, '#38bdf8');
  } else if (os === 'kirito_coat') {
    b.fillOutlinedPolygon(torsoPoly, '#111827', out);
    b.line(cx - sw + 2, ty + 3, cx + ww, ty + 20, '#cbd5e1', 2);
    b.rect(cx - 1, ty + 10, 3, 3, '#f8fafc');
    b.rect(cx - ww, ty + 21, ww * 2, 3, '#64748b');
  } else if (os === 'mikasa_scarf' || os === 'survey_corps') {
    b.fillOutlinedPolygon(torsoPoly, '#b45309', out);
    b.rect(cx - 5, ty + 2, 10, 18, '#f8fafc');
    b.fillPolygon([[cx - sw - 1, ty + 1], [cx + sw + 1, ty + 1], [cx + sw, ty + 10], [cx - sw, ty + 10]], '#15803d');
    if (os === 'mikasa_scarf') {
      b.fillOutlinedPolygon([[cx - 8, ty - 2], [cx + 8, ty - 2], [cx + 9, ty + 5], [cx - 9, ty + 5]], '#dc2626', '#450a0a');
      b.rect(cx + 3, ty + 5, 4, 10, '#dc2626');
    } else {
      b.rect(cx - 2, ty + 1, 4, 7, '#f8fafc');
    }
    b.rect(cx - ww - 1, ty + 21, (ww + 1) * 2, 4, '#451a03');
  } else if (os === 'nezuko_kimono') {
    b.fillOutlinedPolygon(torsoPoly, '#f472b6', out);
    b.fillPolygon([[cx - sw, ty + 2], [cx - 4, ty + 2], [cx - 4, ty + 34], [cx - ww - 3, ty + 34]], '#18181b');
    b.fillPolygon([[cx + 4, ty + 2], [cx + sw, ty + 2], [cx + ww + 3, ty + 34], [cx + 4, ty + 34]], '#18181b');
    for (let px = -6; px <= 4; px += 2) {
      b.rect(cx + px, ty + 19, 2, 3, (px / 2) % 2 === 0 ? '#ef4444' : '#ffffff');
      b.rect(cx + px, ty + 22, 2, 3, (px / 2) % 2 === 0 ? '#ffffff' : '#ef4444');
    }
  } else if (os === 'frieren_mage') {
    b.fillOutlinedPolygon(torsoPoly, '#f8fafc', out);
    b.rect(cx - 7, ty - 1, 14, 5, '#e2e8f0');
    b.rect(cx - 6, ty + 1, 12, 1, '#38bdf8');
    b.rect(cx - ww, ty + 21, ww * 2, 2, '#1e293b');
    b.rect(cx - ww - 3, ty + 30, (ww + 3) * 2, 2, '#eab308');
  } else if (os === 'asuna_kob') {
    b.fillOutlinedPolygon(torsoPoly, '#f8fafc', out);
    b.fillPolygon([[cx - sw, ty + 2], [cx + sw, ty + 2], [cx + sw - 1, ty + 8], [cx - sw + 1, ty + 8]], '#dc2626');
    b.rect(cx - 2, ty + 5, 4, 24, '#ef4444');
    b.rect(cx - ww - 2, ty + 29, (ww + 2) * 2, 3, '#dc2626');
  } else if (os === 'denji_suit' || os === 'makima_suit') {
    b.fillOutlinedPolygon(torsoPoly, '#f8fafc', out);
    if (os === 'makima_suit') {
      b.rect(cx - sw, ty + 2, 4, 30, '#18181b');
      b.rect(cx + sw - 4, ty + 2, 4, 30, '#18181b');
    }
    b.rect(cx - 1, ty + 2, 2, 19, '#18181b');
    b.rect(cx - ww - 1, ty + 22, (ww + 1) * 2, 10, '#18181b');
  } else if (os === 'sukuna_kimono') {
    b.fillOutlinedPolygon(torsoPoly, '#f1f5f9', out);
    b.line(cx - 6, ty + 1, cx + 3, ty + 18, '#18181b', 2);
    b.line(cx + 6, ty + 1, cx - 3, ty + 16, '#18181b', 2);
    b.rect(cx - ww - 1, ty + 19, (ww + 1) * 2, 6, '#18181b');
    b.line(cx - ww, ty + 21, cx + ww, ty + 21, '#ef4444');
  } else if (os === 'selena_eclipse') {
    b.fillOutlinedPolygon(torsoPoly, '#4c1d95', out);
    b.fillPolygon([[cx - 6, ty + 3], [cx + 6, ty + 3], [cx + 5, ty + 19], [cx - 5, ty + 19]], '#ffd166');
    b.ellipse(cx, ty + 10, 3, 3, '#38bdf8');
    b.rect(cx - ww - 3, ty + 29, (ww + 3) * 2, 3, '#ffd166');
  } else if (os === 'gilgamesh_gold' || os === 'escanor_gold') {
    b.fillOutlinedPolygon(torsoPoly, '#eab308', out);
    b.fillPolygon([[cx - sw + 2, ty + 3], [cx + sw - 2, ty + 3], [cx + ww - 1, ty + 19], [cx - ww + 1, ty + 19]], '#fde047');
    b.rect(cx - ww - 2, ty + 23, (ww + 2) * 2, 9, os === 'gilgamesh_gold' ? '#b91c1c' : '#a16207');
  } else if (os === 'allmight_suit') {
    b.fillOutlinedPolygon(torsoPoly, '#1d4ed8', out);
    b.fillPolygon([[cx - sw + 2, ty + 2], [cx + sw - 2, ty + 2], [cx, ty + 15]], '#f8fafc');
    b.rect(cx - ww, ty + 13, ww * 2, 4, '#dc2626');
    b.rect(cx - ww - 1, ty + 21, (ww + 1) * 2, 4, '#facc15');
  } else {
    // Rich Layered Anime RPG Outfit (Knight / Mage / Shinobi / Samurai / Cleric)
    b.fillOutlinedPolygon(torsoPoly, ar.mid, out);
    b.fillPolygon([[cx - sw + 2, ty + 3], [cx - 1, ty + 3], [cx - 1, ty + 23], [cx - ww + 1, ty + 23]], ar.hi);
    b.fillPolygon([[cx + 1, ty + 3], [cx + sw - 2, ty + 3], [cx + ww - 1, ty + 23], [cx + 1, ty + 23]], ar.sh);
    // Ornate sash/belt & gold embroidery
    b.rect(cx - ww - 1, ty + 21, (ww + 1) * 2, 3, tr.mid);
    b.rect(cx - 2, ty + 21, 4, 3, '#ffd166');
    b.line(cx - 4, ty + 2, cx, ty + 10, tr.hi);
    b.line(cx + 4, ty + 2, cx, ty + 10, tr.hi);
  }

  // 5. GRACEFUL POSED ARMS & TAPERED SLEEVES (Natural bent-elbow anime stance!)
  const sleeveCol =
    os === 'goku_gi' || os === 'luffy_g5' || os === 'killua_shirt'
      ? skinMid
      : os === 'akatsuki' || os === 'kirito_coat'
        ? '#14141d'
        : ar.mid;
  // Left Arm (graceful outward flare cuff + delicate hand like Hu Tao!)
  b.fillOutlinedPolygon(
    [
      [cx - sw, ty + 2],
      [cx - sw + 4, ty + 5],
      [cx - sw - 3, ty + 16],
      [cx - sw - 7, ty + 25],
      [cx - sw - 12, ty + 23],
      [cx - sw - 7, ty + 14],
    ],
    sleeveCol,
    out
  );
  b.fillPolygon([[cx - sw - 11, ty + 24], [cx - sw - 7, ty + 25], [cx - sw - 9, ty + 29], [cx - sw - 13, ty + 27]], skinMid);

  // Right Arm (natural elbow bend holding signature weapon!)
  const rx = pose === 'attack' ? cx + sw + 9 : cx + sw + 7;
  const ry = pose === 'attack' ? ty + 18 : ty + 22;
  b.fillOutlinedPolygon(
    [
      [cx + sw - 4, ty + 5],
      [cx + sw, ty + 2],
      [cx + sw + 6, ty + 13],
      [rx + 2, ry],
      [rx - 3, ry + 2],
      [cx + sw + 1, ty + 14],
    ],
    sleeveCol,
    out
  );
  b.fillPolygon([[rx - 2, ry + 1], [rx + 3, ry + 1], [rx + 2, ry + 5], [rx - 2, ry + 5]], skinMid);

  // 6. DELICATE SCULPTED ANIME HEAD (~21px tall on 96x128 -> true graceful 5-head ratio!)
  b.rect(cx - 3, hy + 19, 6, 5, skinSh); // Graceful slender neck

  if (profile.faceTrait === 'chainsaw_head') {
    const ch = makeRamp('#f97316');
    b.fillOutlinedPolygon(
      [[cx - 9, hy + 4], [cx + 9, hy + 4], [cx + 8, hy + 20], [cx - 8, hy + 20]],
      ch.mid,
      out
    );
    b.rect(cx - 6, hy + 10, 4, 3, '#fde047');
    b.rect(cx + 2, hy + 10, 4, 3, '#fde047');
    b.rect(cx - 7, hy + 15, 14, 4, '#cbd5e1');
    b.fillOutlinedPolygon([[cx - 2, hy - 11], [cx + 2, hy - 11], [cx + 2, hy + 8], [cx - 2, hy + 8]], '#cbd5e1', out);
  } else {
    // Tapered anime V-jawline head
    b.fillOutlinedPolygon(
      [
        [cx - 9, hy + 4],
        [cx + 9, hy + 4],
        [cx + 9, hy + 14],
        [cx + 5, hy + 19],
        [cx + 1, hy + 21],
        [cx - 1, hy + 21],
        [cx - 5, hy + 19],
        [cx - 9, hy + 14],
      ],
      skinMid,
      '#4a2629'
    );
    b.rect(cx - 7, hy + 5, 14, 3, skinSh);

    // Expressive Detailed Full-Body Anime Eyes (4x4 jewel pixels!)
    if (profile.faceTrait === 'gojo_eyes' && visualTier === 0) {
      b.rect(cx - 9, hy + 9, 18, 5, '#0f172a');
    } else {
      const er = makeRamp(eyeHex);
      const drawTinyEye = (ex: number, scarred = false) => {
        if (scarred) {
          b.line(ex, hy + 12, ex + 4, hy + 12, '#1b1128');
          b.line(ex + 1, hy + 8, ex + 2, hy + 16, '#9f1239');
          return;
        }
        b.rect(ex, hy + 10, 5, 1, '#1c1026');
        b.rect(ex, hy + 11, 5, 4, '#ffffff');
        b.rect(ex + 1, hy + 11, 3, 4, er.mid);
        b.rect(ex + 1, hy + 11, 3, 2, er.deep);
        b.set(ex + 2, hy + 14, er.hi);
        b.set(ex + 1, hy + 11, '#ffffff');
      };
      drawTinyEye(cx - 7, profile.faceTrait === 'zoro_scar');
      drawTinyEye(cx + 2, false);
    }

    // Cheek blush & face detail
    b.set(cx - 7, hy + 15, '#f28b94');
    b.set(cx + 6, hy + 15, '#f28b94');
    if (profile.faceTrait === 'bamboo_muzzle') {
      b.rect(cx - 4, hy + 16, 8, 3, '#22c55e');
    } else {
      b.rect(cx - 1, hy + 17, 3, 1, '#9e4c56');
    }

    // Sweeping Layered Full-Body Hair Crown & Softly Blended Bangs
    b.fillOutlinedPolygon(
      [[cx - 10, hy + 8], [cx - 8, hy + 1], [cx, hy - 1], [cx + 8, hy + 1], [cx + 10, hy + 8], [cx, hy + 6]],
      hr.mid,
      hr.out
    );
    if (hs === 'gojo' || hs === 'naruto' || hs === 'ichigo' || hs === 'goku' || hs === 'tanjiro' || hs === 'killua' || hs === 'spiky_shonen') {
      b.fillTaperedCurve(cx - 7, hy + 4, cx - 12, hy - 2, cx - 14, hy - 6, 3, 1, hr.sh, hr.out);
      b.fillTaperedCurve(cx - 2, hy + 2, cx - 4, hy - 5, cx - 5, hy - 9, 4, 1, hr.mid, hr.out);
      b.fillTaperedCurve(cx + 3, hy + 2, cx + 6, hy - 5, cx + 9, hy - 8, 4, 1, hr.mid, hr.out);
      b.fillTaperedCurve(cx + 8, hy + 5, cx + 12, hy - 1, cx + 14, hy - 4, 3, 1, hr.sh, hr.out);
      b.fillPolygon([[cx - 9, hy + 7], [cx - 6, hy + 1], [cx + 6, hy + 1], [cx + 9, hy + 7]], hr.mid);
    } else if (hs === 'luffy') {
      b.ellipse(cx - 6, hy, 6, 5, '#ffffff');
      b.ellipse(cx, hy - 2, 7, 5, '#ffffff');
      b.ellipse(cx + 6, hy, 6, 5, '#f8fafc');
    } else if (hs === 'vegeta') {
      b.fillTaperedCurve(cx, hy + 4, cx, hy - 6, cx, hy - 13, 7, 1, hr.mid, hr.out);
    } else if (hs === 'allmight') {
      b.fillTaperedCurve(cx - 5, hy + 3, cx - 8, hy - 6, cx - 10, hy - 11, 3, 1, '#fde047', '#854d0e');
      b.fillTaperedCurve(cx + 5, hy + 3, cx + 8, hy - 6, cx + 10, hy - 11, 3, 1, '#fde047', '#854d0e');
    } else if (hs === 'saber') {
      b.ellipse(cx, hy - 2, 6, 3, hr.mid);
      b.rect(cx - 5, hy, 10, 2, '#1d4ed8');
      b.line(cx, hy - 5, cx + 4, hy - 8, hr.hi);
    }

    // Cheek-framing locks & silky un-outlined inner bangs + clustered highlight!
    b.fillTaperedCurve(cx - 9, hy + 6, cx - 11, hy + 15, cx - 8, hy + 24, 3, 1, hr.sh, hr.out);
    b.fillTaperedCurve(cx + 9, hy + 6, cx + 11, hy + 15, cx + 8, hy + 24, 3, 1, hr.sh, hr.out);
    b.fillTaperedCurve(cx - 5, hy + 4, cx - 6, hy + 9, cx - 6, hy + 12, 2, 1, hr.mid);
    b.fillTaperedCurve(cx, hy + 3, cx, hy + 8, cx, hy + 12, 2, 1, hr.mid);
    b.fillTaperedCurve(cx + 5, hy + 4, cx + 6, hy + 9, cx + 6, hy + 12, 2, 1, hr.mid);
    b.rect(cx - 6, hy + 3, 4, 2, hr.hi);
    b.rect(cx + 2, hy + 3, 4, 2, hr.hi);

    // Headband / Tiara
    if (profile.faceTrait === 'whiskers_headband' || hs === 'itachi') {
      b.rect(cx - 9, hy + 6, 18, 3, '#1e293b');
      b.rect(cx - 4, hy + 6, 8, 3, '#cbd5e1');
    } else if (profile.faceTrait === 'tiara') {
      b.rect(cx - 6, hy + 3, 12, 2, '#ffd166');
      b.set(cx, hy + 1, '#ffffff');
    }
  }

  // 7. Proportional Signature Anime Weapon
  paintFullBodyWeapon128(b, profile, hero, weaponShape, weaponPrimary, weaponAccent, rx, ry);

  // 8. Crisp 1px Hue-Shifted Pixel Silhouette Outline!
  b.applyColoredOutline();

  return b;
}

// ============================================================================
// CACHED CANVAS & TRANSPARENT PNG ACCESSORS
// ============================================================================

export function getAnimePortraitCanvas(heroId: string, visualTier = 0): HTMLCanvasElement {
  const key = `p96_${heroId}_t${visualTier}`;
  const existing = portraitCanvasCache.get(key);
  if (existing) return existing;
  if (portraitCanvasCache.size > 360) portraitCanvasCache.clear();
  const canvas = buildAnimePixelPortrait96(heroId, visualTier).toCanvas();
  portraitCanvasCache.set(key, canvas);
  return canvas;
}

export function getAnimePortraitPngUrl(heroId: string, visualTier = 0): string {
  const key = `p96png_${heroId}_t${visualTier}`;
  const existing = portraitPngCache.get(key);
  if (existing) return existing;
  if (portraitPngCache.size > 360) portraitPngCache.clear();
  const url = getAnimePortraitCanvas(heroId, visualTier).toDataURL('image/png');
  portraitPngCache.set(key, url);
  return url;
}

export function getAnimeFullBodyCanvas(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): HTMLCanvasElement {
  const wpnId = equipped?.weapon ?? null;
  const key = `fb128_${heroId}_t${visualTier}_w${wpnId ?? 'def'}_${pose}`;
  const existing = fullBodyCanvasCache.get(key);
  if (existing) return existing;
  if (fullBodyCanvasCache.size > 420) fullBodyCanvasCache.clear();
  const canvas = buildAnimeFullBodySprite96x128(heroId, visualTier, wpnId, pose).toCanvas();
  fullBodyCanvasCache.set(key, canvas);
  return canvas;
}

export function getAnimeFullBodyPngUrl(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null
): string {
  const wpnId = equipped?.weapon ?? null;
  const key = `fb128png_${heroId}_t${visualTier}_w${wpnId ?? 'def'}`;
  const existing = fullBodyPngCache.get(key);
  if (existing) return existing;
  if (fullBodyPngCache.size > 420) fullBodyPngCache.clear();
  const url = getAnimeFullBodyCanvas(heroId, visualTier, equipped, 'idle0').toDataURL('image/png');
  fullBodyPngCache.set(key, url);
  return url;
}
