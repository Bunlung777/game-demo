import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearSlot, HeroDef, HeroElement } from '../types/game';

/**
 * 32-BIT ANIME PIXEL RPG SPRITE ENGINE (96x96 Native Resolution)
 *
 * Authentic classic Anime Pixel RPG aesthetic inspired by Anime Pixel Legends:
 * - Compact full-body RPG proportions (~2.4-head 3/4 side-facing combat stance)
 * - Strictly native 96x96 integer pixel art (ZERO anti-aliasing, ZERO blurry gradients)
 * - Bold pure-black (#0c0814) layered pixel outlines separating every anatomical part
 * - Vibrant 4-tone pixel-cluster shading with anime hue-shifting
 * - Distinctive iconic hairstyles, 3/4 expressive anime eyes, fantasy costumes & oversized weapons
 * - Dynamic rarity & elemental pixel effects (flames, wind swirls, lightning arcs, wings, sparkles)
 * - NO bust-up portraits anywhere: Gacha, Roster, Codex, Cutscenes & Arena all use compact full-body sprites!
 */

export const SPRITE_W = 96;
export const SPRITE_H = 96;
export const PORTRAIT_W = SPRITE_W;
export const PORTRAIT_H = SPRITE_H;
export const FULLBODY_W = SPRITE_W;
export const FULLBODY_H = SPRITE_H;

export type HeroPose = 'idle0' | 'idle1' | 'attack';

const INK = '#0c0814';

const cardCanvasCache = new Map<string, HTMLCanvasElement>();
const cardPngCache = new Map<string, string>();
const fullBodyCanvasCache = new Map<string, HTMLCanvasElement>();
const fullBodyPngCache = new Map<string, string>();

type HairStyle =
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
  | 'spiky_shonen'
  | 'flowing_long'
  | 'twintails'
  | 'high_ponytail'
  | 'sleek_bob'
  | 'swept_noble'
  | 'wild_mane'
  | 'samurai_topknot';

type OutfitStyle =
  | 'gojo_uniform'
  | 'akatsuki'
  | 'naruto_baryon'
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
  | 'paladin_plate'
  | 'archmage_robe'
  | 'shinobi_wrap'
  | 'samurai_armor'
  | 'royal_cleric'
  | 'ranger_tunic'
  | 'dark_knight'
  | 'fur_mantle';

type BackFeature =
  | 'none'
  | 'royal_cape'
  | 'red_cape'
  | 'emerald_cloak'
  | 'demon_wings'
  | 'angel_wings'
  | 'eclipse_wings'
  | 'fire_wings'
  | 'ice_wings'
  | 'nine_tails'
  | 'cloud_scarf'
  | 'gate_babylon'
  | 'susanoo_ribs'
  | 'cruel_sun'
  | 'scarf_long'
  | 'slime_buddy'
  | 'grimoire'
  | 'ice_crystals'
  | 'dark_chains'
  | 'quiver';

type Headgear =
  | 'none'
  | 'crown'
  | 'halo'
  | 'demon_horns'
  | 'hollow_horn'
  | 'wizard_hat'
  | 'tiara'
  | 'headband'
  | 'knight_plume'
  | 'elf_ears'
  | 'fox_ears'
  | 'samurai_crest';

type FaceTrait =
  | 'none'
  | 'gojo_blindfold'
  | 'gojo_eyes'
  | 'sharingan'
  | 'whiskers'
  | 'luffy_grin'
  | 'tanjiro_scar'
  | 'zoro_scar'
  | 'sukuna_marks'
  | 'bamboo_muzzle'
  | 'chainsaw_head'
  | 'mustache'
  | 'ringed_eyes'
  | 'shinobi_mask';

type SpecialWeapon =
  | 'none'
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
  | 'luffy_fist'
  | 'frieren_staff'
  | 'rapier'
  | 'hakai_fists'
  | 'ki_fists'
  | 'godspeed_claws'
  | 'smash_fist'
  | 'flame_katana'
  | 'water_katana'
  | 'eclipse_blade'
  | 'wind_halberd';

type OffhandType =
  | 'none'
  | 'knight_shield'
  | 'cursed_shield'
  | 'grimoire'
  | 'flame_fist'
  | 'lightning_fist'
  | 'energy_orb'
  | 'second_blade';

type AuraType =
  | 'none'
  | 'wind_spiral'
  | 'demon_lightning'
  | 'fire_flames'
  | 'ice_crystals'
  | 'thunder_arcs'
  | 'holy_rays'
  | 'void_vortex'
  | 'golden_sparkles'
  | 'sakura_petals';

interface AnimeRpgProfile {
  bodyType: 'feminine' | 'slender_male' | 'heroic_male' | 'armored_heavy';
  expression: 'fierce' | 'confident' | 'serious' | 'grin' | 'gentle';
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  backFeature: BackFeature;
  headgear: Headgear;
  faceTrait: FaceTrait;
  specialWeapon: SpecialWeapon;
  offhandType: OffhandType;
  auraType: AuraType;
  hairHex: string;
  hairTipHex?: string;
  eyeHex: string;
  skinHex?: string;
  capeHex?: string;
  accentHex?: string;
}

function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ELEMENT_AURA: Record<HeroElement, AuraType> = {
  fire: 'fire_flames',
  ice: 'ice_crystals',
  light: 'holy_rays',
  shadow: 'demon_lightning',
  storm: 'thunder_arcs',
};

const BESPOKE_PROFILES: Record<string, AnimeRpgProfile> = {
  // ======================== 5 SECRET (0.05% UR+) ========================
  h_sec_aether: {
    bodyType: 'slender_male',
    expression: 'confident',
    hairStyle: 'gojo',
    outfitStyle: 'gojo_uniform',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'gojo_eyes',
    specialWeapon: 'hollow_purple',
    offhandType: 'energy_orb',
    auraType: 'void_vortex',
    hairHex: '#f1f5f9',
    eyeHex: '#38bdf8',
    accentHex: '#a855f7',
  },
  h_sec_nyx: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'itachi',
    outfitStyle: 'akatsuki',
    backFeature: 'susanoo_ribs',
    headgear: 'headband',
    faceTrait: 'sharingan',
    specialWeapon: 'totsuka_blade',
    offhandType: 'none',
    auraType: 'fire_flames',
    hairHex: '#1c1926',
    eyeHex: '#ef4444',
    capeHex: '#14121d',
    accentHex: '#ff4d4d',
  },
  h_sec_ignis: {
    bodyType: 'slender_male',
    expression: 'grin',
    hairStyle: 'naruto',
    outfitStyle: 'naruto_baryon',
    backFeature: 'nine_tails',
    headgear: 'fox_ears',
    faceTrait: 'whiskers',
    specialWeapon: 'rasengan',
    offhandType: 'flame_fist',
    auraType: 'fire_flames',
    hairHex: '#fde047',
    hairTipHex: '#f97316',
    eyeHex: '#38bdf8',
    capeHex: '#ea580c',
    accentHex: '#ff6b1a',
  },
  h_sec_glacia: {
    bodyType: 'slender_male',
    expression: 'grin',
    hairStyle: 'luffy',
    outfitStyle: 'luffy_g5',
    backFeature: 'cloud_scarf',
    headgear: 'none',
    faceTrait: 'luffy_grin',
    specialWeapon: 'luffy_fist',
    offhandType: 'lightning_fist',
    auraType: 'golden_sparkles',
    hairHex: '#ffffff',
    eyeHex: '#ef4444',
    accentHex: '#fde047',
  },
  h_sec_zeus: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'ichigo',
    outfitStyle: 'shinigami',
    backFeature: 'demon_wings',
    headgear: 'hollow_horn',
    faceTrait: 'none',
    specialWeapon: 'zangetsu',
    offhandType: 'none',
    auraType: 'demon_lightning',
    hairHex: '#fb923c',
    eyeHex: '#facc15',
    capeHex: '#181424',
    accentHex: '#ef4444',
  },

  // ======================== 10 MYTHIC (UR) ========================
  h_selena_eclipse: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'selena',
    outfitStyle: 'selena_eclipse',
    backFeature: 'eclipse_wings',
    headgear: 'crown',
    faceTrait: 'none',
    specialWeapon: 'eclipse_blade',
    offhandType: 'energy_orb',
    auraType: 'holy_rays',
    hairHex: '#e9d5ff',
    hairTipHex: '#a855f7',
    eyeHex: '#fbbf24',
    capeHex: '#4c1d95',
    accentHex: '#ffd166',
  },
  h_phoenixia: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'tanjiro',
    outfitStyle: 'tanjiro_haori',
    backFeature: 'fire_wings',
    headgear: 'none',
    faceTrait: 'tanjiro_scar',
    specialWeapon: 'flame_katana',
    offhandType: 'none',
    auraType: 'fire_flames',
    hairHex: '#6b1623',
    hairTipHex: '#dc2626',
    eyeHex: '#dc2626',
    capeHex: '#10b981',
    accentHex: '#ff7b3b',
  },
  h_chronos: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'zoro',
    outfitStyle: 'zoro_coat',
    backFeature: 'scarf_long',
    headgear: 'none',
    faceTrait: 'zoro_scar',
    specialWeapon: 'triple_katana',
    offhandType: 'second_blade',
    auraType: 'wind_spiral',
    hairHex: '#22c55e',
    eyeHex: '#64748b',
    capeHex: '#14532d',
    accentHex: '#4ade80',
  },
  h_obsidian: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'sasuke',
    outfitStyle: 'sasuke_robe',
    backFeature: 'susanoo_ribs',
    headgear: 'none',
    faceTrait: 'sharingan',
    specialWeapon: 'none',
    offhandType: 'lightning_fist',
    auraType: 'void_vortex',
    hairHex: '#1d1b2e',
    eyeHex: '#c084fc',
    capeHex: '#312e81',
    accentHex: '#a855f7',
  },
  h_myth_valkyria: {
    bodyType: 'feminine',
    expression: 'serious',
    hairStyle: 'saber',
    outfitStyle: 'saber_knight',
    backFeature: 'angel_wings',
    headgear: 'crown',
    faceTrait: 'none',
    specialWeapon: 'excalibur',
    offhandType: 'none',
    auraType: 'holy_rays',
    hairHex: '#fde047',
    eyeHex: '#10b981',
    capeHex: '#1d4ed8',
    accentHex: '#ffd166',
  },
  h_myth_crimson: {
    bodyType: 'heroic_male',
    expression: 'grin',
    hairStyle: 'sukuna',
    outfitStyle: 'sukuna_kimono',
    backFeature: 'demon_wings',
    headgear: 'none',
    faceTrait: 'sukuna_marks',
    specialWeapon: 'flame_katana',
    offhandType: 'flame_fist',
    auraType: 'demon_lightning',
    hairHex: '#fda4af',
    eyeHex: '#ef4444',
    capeHex: '#7f1d1d',
    accentHex: '#ef4444',
  },
  h_myth_borealis: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'rimuru',
    outfitStyle: 'rimuru_lord',
    backFeature: 'slime_buddy',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'water_katana',
    offhandType: 'energy_orb',
    auraType: 'ice_crystals',
    hairHex: '#93c5fd',
    eyeHex: '#fbbf24',
    capeHex: '#1e293b',
    accentHex: '#38bdf8',
  },
  h_myth_zephyrus: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'kirito',
    outfitStyle: 'kirito_coat',
    backFeature: 'royal_cape',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'dual_blades',
    offhandType: 'second_blade',
    auraType: 'thunder_arcs',
    hairHex: '#1c1b29',
    eyeHex: '#94a3b8',
    capeHex: '#111827',
    accentHex: '#38bdf8',
  },
  h_myth_solarius: {
    bodyType: 'armored_heavy',
    expression: 'confident',
    hairStyle: 'escanor',
    outfitStyle: 'escanor_gold',
    backFeature: 'cruel_sun',
    headgear: 'none',
    faceTrait: 'mustache',
    specialWeapon: 'rhitta_axe',
    offhandType: 'flame_fist',
    auraType: 'fire_flames',
    hairHex: '#fbbf24',
    eyeHex: '#38bdf8',
    capeHex: '#b91c1c',
    accentHex: '#ffd166',
  },
  h_myth_morpheus: {
    bodyType: 'armored_heavy',
    expression: 'fierce',
    hairStyle: 'guts',
    outfitStyle: 'berserker',
    backFeature: 'red_cape',
    headgear: 'demon_horns',
    faceTrait: 'none',
    specialWeapon: 'dragonslayer',
    offhandType: 'none',
    auraType: 'demon_lightning',
    hairHex: '#1c1b24',
    eyeHex: '#ef4444',
    capeHex: '#991b1b',
    accentHex: '#dc2626',
  },

  // ======================== 15 LEGENDARY (SSR) ========================
  h_drago: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'vegeta',
    outfitStyle: 'saiyan_armor',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'hakai_fists',
    offhandType: 'energy_orb',
    auraType: 'void_vortex',
    hairHex: '#9333ea',
    hairTipHex: '#d8b4fe',
    eyeHex: '#c084fc',
    accentHex: '#a855f7',
  },
  h_noctis: {
    bodyType: 'slender_male',
    expression: 'confident',
    hairStyle: 'killua',
    outfitStyle: 'killua_shirt',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'godspeed_claws',
    offhandType: 'lightning_fist',
    auraType: 'thunder_arcs',
    hairHex: '#e2e8f0',
    eyeHex: '#38bdf8',
    accentHex: '#38bdf8',
  },
  h_aurora: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'asuna',
    outfitStyle: 'asuna_kob',
    backFeature: 'royal_cape',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'rapier',
    offhandType: 'none',
    auraType: 'holy_rays',
    hairHex: '#ea8c30',
    eyeHex: '#b45309',
    capeHex: '#f8fafc',
    accentHex: '#ef4444',
  },
  h_leg_kagura: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'nezuko',
    outfitStyle: 'nezuko_kimono',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'bamboo_muzzle',
    specialWeapon: 'none',
    offhandType: 'flame_fist',
    auraType: 'fire_flames',
    hairHex: '#1b1824',
    hairTipHex: '#f97316',
    eyeHex: '#f472b6',
    accentHex: '#fb7185',
  },
  h_leg_ryoma: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'giyu',
    outfitStyle: 'giyu_haori',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'water_katana',
    offhandType: 'none',
    auraType: 'ice_crystals',
    hairHex: '#1a1c2e',
    eyeHex: '#38bdf8',
    accentHex: '#38bdf8',
  },
  h_leg_freya: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'frieren',
    outfitStyle: 'frieren_mage',
    backFeature: 'grimoire',
    headgear: 'elf_ears',
    faceTrait: 'none',
    specialWeapon: 'frieren_staff',
    offhandType: 'none',
    auraType: 'golden_sparkles',
    hairHex: '#f1f5f9',
    eyeHex: '#10b981',
    capeHex: '#f8fafc',
    accentHex: '#38bdf8',
  },
  h_leg_lucifer: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'denji',
    outfitStyle: 'denji_suit',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'chainsaw_head',
    specialWeapon: 'chainsaw_arms',
    offhandType: 'none',
    auraType: 'demon_lightning',
    hairHex: '#f97316',
    eyeHex: '#fde047',
    accentHex: '#ef4444',
  },
  h_leg_apollo: {
    bodyType: 'heroic_male',
    expression: 'confident',
    hairStyle: 'gilgamesh',
    outfitStyle: 'gilgamesh_gold',
    backFeature: 'gate_babylon',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'excalibur',
    offhandType: 'none',
    auraType: 'golden_sparkles',
    hairHex: '#fbbf24',
    eyeHex: '#ef4444',
    capeHex: '#b91c1c',
    accentHex: '#ffd166',
  },
  h_leg_leviathan: {
    bodyType: 'slender_male',
    expression: 'serious',
    hairStyle: 'levi',
    outfitStyle: 'survey_corps',
    backFeature: 'emerald_cloak',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'dual_blades',
    offhandType: 'second_blade',
    auraType: 'wind_spiral',
    hairHex: '#1b1d26',
    eyeHex: '#64748b',
    capeHex: '#15803d',
    accentHex: '#38bdf8',
  },
  h_leg_titus: {
    bodyType: 'armored_heavy',
    expression: 'grin',
    hairStyle: 'allmight',
    outfitStyle: 'allmight_suit',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'luffy_grin',
    specialWeapon: 'smash_fist',
    offhandType: 'lightning_fist',
    auraType: 'golden_sparkles',
    hairHex: '#fde047',
    eyeHex: '#38bdf8',
    accentHex: '#ffd166',
  },
  h_leg_sylvia: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'makima',
    outfitStyle: 'makima_suit',
    backFeature: 'dark_chains',
    headgear: 'halo',
    faceTrait: 'ringed_eyes',
    specialWeapon: 'none',
    offhandType: 'energy_orb',
    auraType: 'void_vortex',
    hairHex: '#fb7185',
    eyeHex: '#facc15',
    capeHex: '#18181b',
    accentHex: '#ef4444',
  },
  h_leg_dante: {
    bodyType: 'heroic_male',
    expression: 'grin',
    hairStyle: 'rengoku',
    outfitStyle: 'rengoku_cape',
    backFeature: 'red_cape',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'flame_katana',
    offhandType: 'none',
    auraType: 'fire_flames',
    hairHex: '#facc15',
    hairTipHex: '#ef4444',
    eyeHex: '#f97316',
    capeHex: '#f8fafc',
    accentHex: '#ff6b1a',
  },
  h_leg_lilith: {
    bodyType: 'feminine',
    expression: 'serious',
    hairStyle: 'mikasa',
    outfitStyle: 'mikasa_scarf',
    backFeature: 'emerald_cloak',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'dual_blades',
    offhandType: 'second_blade',
    auraType: 'wind_spiral',
    hairHex: '#181822',
    eyeHex: '#475569',
    capeHex: '#15803d',
    accentHex: '#dc2626',
  },
  h_leg_seraph: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'emilia',
    outfitStyle: 'emilia_dress',
    backFeature: 'ice_crystals',
    headgear: 'elf_ears',
    faceTrait: 'none',
    specialWeapon: 'none',
    offhandType: 'energy_orb',
    auraType: 'ice_crystals',
    hairHex: '#f1f5f9',
    eyeHex: '#a855f7',
    capeHex: '#6d28d9',
    accentHex: '#67e8f9',
  },
  h_leg_bjorn: {
    bodyType: 'heroic_male',
    expression: 'serious',
    hairStyle: 'goku',
    outfitStyle: 'goku_gi',
    backFeature: 'none',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'ki_fists',
    offhandType: 'lightning_fist',
    auraType: 'thunder_arcs',
    hairHex: '#e2e8f0',
    eyeHex: '#e0f2fe',
    accentHex: '#67e8f9',
  },

  // ======================== 6 CORE ORIGINAL ANIME RPG HEROES ========================
  h_kaelos: {
    bodyType: 'armored_heavy',
    expression: 'serious',
    hairStyle: 'swept_noble',
    outfitStyle: 'paladin_plate',
    backFeature: 'royal_cape',
    headgear: 'none',
    faceTrait: 'none',
    specialWeapon: 'none',
    offhandType: 'knight_shield',
    auraType: 'none',
    hairHex: '#dbe4f0',
    eyeHex: '#5ec8ff',
    capeHex: '#1d4ed8',
    accentHex: '#5ec8ff',
  },
  h_seraphina: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'flowing_long',
    outfitStyle: 'archmage_robe',
    backFeature: 'grimoire',
    headgear: 'wizard_hat',
    faceTrait: 'none',
    specialWeapon: 'none',
    offhandType: 'energy_orb',
    auraType: 'fire_flames',
    hairHex: '#f5c25b',
    eyeHex: '#c084fc',
    capeHex: '#5b21b6',
    accentHex: '#ff7b3b',
  },
  h_kai: {
    bodyType: 'slender_male',
    expression: 'fierce',
    hairStyle: 'spiky_shonen',
    outfitStyle: 'shinobi_wrap',
    backFeature: 'scarf_long',
    headgear: 'headband',
    faceTrait: 'shinobi_mask',
    specialWeapon: 'none',
    offhandType: 'second_blade',
    auraType: 'none',
    hairHex: '#2b2440',
    eyeHex: '#ff4d6d',
    capeHex: '#e11d48',
    accentHex: '#ff4d8d',
  },
  h_frostia: {
    bodyType: 'feminine',
    expression: 'confident',
    hairStyle: 'flowing_long',
    outfitStyle: 'royal_cleric',
    backFeature: 'ice_wings',
    headgear: 'tiara',
    faceTrait: 'none',
    specialWeapon: 'wind_halberd',
    offhandType: 'none',
    auraType: 'ice_crystals',
    hairHex: '#a5f3fc',
    eyeHex: '#38bdf8',
    capeHex: '#0369a1',
    accentHex: '#67e8f9',
  },
  h_raiden: {
    bodyType: 'heroic_male',
    expression: 'fierce',
    hairStyle: 'wild_mane',
    outfitStyle: 'samurai_armor',
    backFeature: 'scarf_long',
    headgear: 'samurai_crest',
    faceTrait: 'none',
    specialWeapon: 'none',
    offhandType: 'lightning_fist',
    auraType: 'thunder_arcs',
    hairHex: '#38bdf8',
    eyeHex: '#ffd166',
    capeHex: '#1e3a8a',
    accentHex: '#38bdf8',
  },
  h_lumina: {
    bodyType: 'feminine',
    expression: 'gentle',
    hairStyle: 'high_ponytail',
    outfitStyle: 'royal_cleric',
    backFeature: 'angel_wings',
    headgear: 'halo',
    faceTrait: 'none',
    specialWeapon: 'none',
    offhandType: 'grimoire',
    auraType: 'holy_rays',
    hairHex: '#fff3b0',
    eyeHex: '#56e39f',
    capeHex: '#d97706',
    accentHex: '#ffd166',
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

function getProfile(hero: HeroDef): AnimeRpgProfile {
  const bespoke = BESPOKE_PROFILES[hero.id];
  if (bespoke) return bespoke;

  const h = hashId(hero.id);
  const isFem =
    hero.role === 'healer' ||
    FEMININE_HERO_HINTS.some((kw) => hero.name.includes(kw));

  const femHairs: HairStyle[] = [
    'flowing_long',
    'twintails',
    'high_ponytail',
    'sleek_bob',
    'wild_mane',
  ];
  const maleHairs: HairStyle[] = [
    'spiky_shonen',
    'swept_noble',
    'wild_mane',
    'samurai_topknot',
    'high_ponytail',
  ];

  const outfitsByRole: Record<HeroDef['role'], OutfitStyle[]> = {
    tank: ['paladin_plate', 'dark_knight', 'fur_mantle'],
    striker: ['samurai_armor', 'paladin_plate', 'fur_mantle', 'ranger_tunic'],
    mage: ['archmage_robe', 'fur_mantle', 'royal_cleric'],
    healer: ['royal_cleric', 'archmage_robe'],
    assassin: ['shinobi_wrap', 'dark_knight', 'ranger_tunic'],
  };

  const backByRoleAndRarity = (): BackFeature => {
    if (hero.rarity === 'epic') {
      if (hero.role === 'healer') return 'angel_wings';
      if (hero.role === 'mage') return hero.element === 'ice' ? 'ice_crystals' : 'grimoire';
      if (hero.element === 'shadow') return 'demon_wings';
      if (hero.element === 'fire') return 'red_cape';
      return 'royal_cape';
    }
    if (hero.rarity === 'rare') {
      if (hero.role === 'assassin') return 'scarf_long';
      if (hero.role === 'mage') return 'grimoire';
      if (hero.appearance.weaponShape === 'bow') return 'quiver';
      return h % 2 === 0 ? 'royal_cape' : 'scarf_long';
    }
    if (hero.appearance.weaponShape === 'bow') return 'quiver';
    return h % 3 === 0 ? 'scarf_long' : 'none';
  };

  const headgearPick = (): Headgear => {
    if (hero.rarity === 'epic') {
      if (isFem) return h % 2 === 0 ? 'tiara' : 'crown';
      if (hero.role === 'mage') return 'wizard_hat';
      if (hero.role === 'tank') return 'knight_plume';
      return hero.element === 'shadow' ? 'demon_horns' : 'samurai_crest';
    }
    if (hero.rarity === 'rare') {
      if (hero.role === 'mage') return h % 2 === 0 ? 'wizard_hat' : 'tiara';
      if (hero.role === 'assassin') return 'headband';
      if (isFem && h % 2 === 0) return 'tiara';
      return h % 3 === 0 ? 'knight_plume' : 'none';
    }
    if (hero.role === 'mage' && h % 2 === 0) return 'wizard_hat';
    if (hero.role === 'assassin' && h % 2 === 0) return 'headband';
    return 'none';
  };

  const offhandPick = (): OffhandType => {
    if (hero.role === 'tank') {
      return hero.element === 'shadow' && hero.rarity === 'epic' ? 'cursed_shield' : 'knight_shield';
    }
    if (hero.role === 'mage') return 'energy_orb';
    if (hero.role === 'healer') return 'grimoire';
    if (hero.role === 'assassin' && hero.rarity !== 'common') return 'second_blade';
    return 'none';
  };

  const auraPick = (): AuraType => {
    if (hero.id === 'h_ep_sakura') return 'sakura_petals';
    if (hero.rarity === 'epic') return ELEMENT_AURA[hero.element];
    if (hero.rarity === 'rare' && hero.pool === 'limited') return ELEMENT_AURA[hero.element];
    return 'none';
  };

  const outfits = outfitsByRole[hero.role];
  const exprs: AnimeRpgProfile['expression'][] = ['confident', 'fierce', 'serious', 'gentle'];

  return {
    bodyType: isFem
      ? 'feminine'
      : hero.role === 'tank'
        ? 'armored_heavy'
        : hero.role === 'striker' && h % 2 === 0
          ? 'heroic_male'
          : 'slender_male',
    expression: exprs[h % exprs.length],
    hairStyle: isFem ? femHairs[h % femHairs.length] : maleHairs[h % maleHairs.length],
    outfitStyle: outfits[h % outfits.length],
    backFeature: backByRoleAndRarity(),
    headgear: headgearPick(),
    faceTrait: hero.role === 'assassin' && h % 3 === 0 ? 'shinobi_mask' : 'none',
    specialWeapon:
      hero.rarity === 'epic' && hero.appearance.weaponShape === 'spear' ? 'wind_halberd' : 'none',
    offhandType: offhandPick(),
    auraType: auraPick(),
    hairHex: hero.appearance.hair,
    eyeHex: hero.appearance.eye,
    capeHex: hero.appearance.trim,
    accentHex: hero.appearance.auraColor,
  };
}

// ============================================================================
// LAYER 0: BACK ELEMENTAL AURA & RARITY PIXEL SPECTACLE
// ============================================================================

function paintBackAura(
  b: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  visualTier: number,
  pose: HeroPose
): void {
  const rarity = hero.rarity;
  const isHigh = rarity === 'legendary' || rarity === 'mythic' || rarity === 'secret';
  const isUltra = rarity === 'mythic' || rarity === 'secret';
  const shift = pose === 'idle1' ? 1 : pose === 'attack' ? 2 : 0;
  const auraHex = profile.accentHex ?? hero.appearance.auraColor;
  const ar = makeRamp(auraHex);

  const aura =
    profile.auraType !== 'none'
      ? profile.auraType
      : isHigh || visualTier >= 2
        ? ELEMENT_AURA[hero.element]
        : 'none';

  if (aura === 'none') return;

  const cx = 46;
  const cy = 54;

  if (aura === 'wind_spiral') {
    b.drawSwirlArc(cx, cy + 2, 34, 28, -2.5 + shift * 0.12, 0.7 + shift * 0.12, 4, '#22c55e', '#bbf7d0', '#0b2b18');
    b.drawSwirlArc(cx, cy + 12, 32, 16, 0.2, 2.7, 3, '#4ade80', '#ffffff', '#0b2b18');
    if (isUltra) {
      b.drawSwirlArc(cx, cy - 16, 26, 12, 3.3, 6.0, 3, '#86efac', '#ffffff');
    }
  } else if (aura === 'fire_flames') {
    const flameBase = 82;
    const count = isUltra ? 5 : isHigh ? 4 : 2;
    for (let i = 0; i < count; i += 1) {
      const fx = 22 + i * (isUltra ? 13 : 16) + ((i % 2 === 0 ? shift : -shift));
      const fh = (isUltra ? 34 : 24) + (i % 2) * 10;
      const lean = fx < cx ? -4 : 4;
      b.drawPixelFlame(fx, flameBase, isUltra ? 12 : 9, fh, '#991b1b', '#f97316', '#fef08a', lean);
    }
    if (isUltra) {
      b.drawSwirlArc(cx, cy + 4, 34, 24, 2.6, 5.8, 3, '#ff6b1a', '#fef08a', '#3d0c06');
    }
  } else if (aura === 'demon_lightning') {
    // Black & crimson anti-magic / cursed flame wisps like Asta in Reference Image 1!
    b.drawSwirlArc(cx, cy + 4, 34, 26, -2.8, 0.5, 4, '#140814', '#ef4444', '#dc2626');
    b.drawSwirlArc(cx, cy + 12, 30, 14, 0.5, 2.9, 3, '#0c0814', '#ff2e63', '#ef4444');
    b.drawLightning(
      [
        [16, 74 - shift],
        [24, 56],
        [18, 42],
        [28, 28 + shift],
      ],
      '#dc2626',
      '#140814',
      2
    );
    if (isUltra) {
      b.drawLightning(
        [
          [78, 70],
          [70, 52 - shift],
          [79, 38],
          [68, 22],
        ],
        '#ef4444',
        '#fecaca',
        2
      );
    }
  } else if (aura === 'thunder_arcs') {
    b.drawLightning(
      [
        [16, 70],
        [25, 55 - shift],
        [19, 40],
        [30, 24],
      ],
      '#0284c7',
      '#e0f2fe',
      3
    );
    b.drawLightning(
      [
        [76, 68 + shift],
        [68, 50],
        [78, 36],
        [66, 20],
      ],
      '#38bdf8',
      '#ffffff',
      2
    );
    if (isUltra) {
      b.drawSwirlArc(cx, cy + 16, 33, 12, 0.1, 3.0, 2, '#38bdf8', '#ffffff');
    }
  } else if (aura === 'ice_crystals') {
    b.drawSwirlArc(cx, cy + 6, 33, 22, -2.4, 0.6, 3, '#0284c7', '#e0f2fe', '#0c2340');
    const shards: Array<[number, number]> = [
      [18, 34 + shift],
      [76, 30 - shift],
      [20, 66],
      [74, 62],
    ];
    shards.forEach(([sx, sy]) => {
      b.fillOutlinedPolygon(
        [
          [sx, sy - 6],
          [sx + 3, sy],
          [sx, sy + 6],
          [sx - 3, sy],
        ],
        '#67e8f9',
        INK
      );
      b.set(sx - 1, sy - 2, '#ffffff');
    });
  } else if (aura === 'holy_rays' || aura === 'golden_sparkles') {
    b.drawSwirlArc(cx, cy + 4, 34, 26, -2.6, 0.6, 3, '#eab308', '#fef9c3', '#422006');
    b.drawSwirlArc(cx, cy + 14, 31, 13, 0.3, 2.8, 3, '#facc15', '#ffffff', '#422006');
  } else if (aura === 'void_vortex') {
    b.drawSwirlArc(cx, cy + 2, 34, 26, -2.7 + shift * 0.1, 0.9, 4, '#6b21a8', '#e879f9', '#140624');
    b.drawSwirlArc(cx, cy + 12, 30, 15, 0.4, 2.9, 3, '#9333ea', '#f5d0fe', '#140624');
    if (isUltra) {
      b.drawSwirlArc(cx, cy - 12, 24, 10, 3.2, 6.1, 2, ar.mid, '#ffffff');
    }
  } else if (aura === 'sakura_petals') {
    const petals: Array<[number, number]> = [
      [18, 28 + shift],
      [74, 26 - shift],
      [22, 58],
      [78, 54],
      [30, 18],
      [66, 72],
    ];
    petals.forEach(([px, py]) => {
      b.rect(px, py, 3, 2, '#f9a8d4');
      b.set(px, py, '#ffffff');
      b.set(px + 2, py + 1, '#ec4899');
    });
  }

  // Secret (UR+) Prismatic Star Ring Boost!
  if (rarity === 'secret') {
    b.drawSwirlArc(cx, cy + 20, 36, 10, 0.0, Math.PI, 2, '#00f5d4', '#ffffff');
  }
}

// ============================================================================
// LAYER 1: BACK WINGS, CAPES, TAILS & FLOATING RPG PROPS (BLACK OUTLINED)
// ============================================================================

function paintBackFeature(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  equippedWingsShape: string | null,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46;
  const flap = pose === 'idle1' ? 2 : pose === 'attack' ? -2 : 0;
  const feature =
    profile.backFeature !== 'none'
      ? profile.backFeature
      : equippedWingsShape === 'demon_wings' || equippedWingsShape === 'dragon_wings'
        ? 'demon_wings'
        : equippedWingsShape === 'cape'
          ? 'royal_cape'
          : equippedWingsShape === 'scarf'
            ? 'scarf_long'
            : equippedWingsShape
              ? 'angel_wings'
              : 'none';

  if (feature === 'none') return;

  const capeHex = profile.capeHex ?? hero.appearance.trim;
  const cr = makeRamp(capeHex);

  if (feature === 'angel_wings' || feature === 'eclipse_wings' || feature === 'ice_wings') {
    const isEclipse = feature === 'eclipse_wings';
    const isIce = feature === 'ice_wings';
    const wMain = isEclipse ? '#e9d5ff' : isIce ? '#bae6fd' : '#f8fafc';
    const wSh = isEclipse ? '#7e22ce' : isIce ? '#38bdf8' : '#cbd5e1';
    const wTip = isEclipse ? '#ffd166' : isIce ? '#ffffff' : '#fef3c7';

    // Large majestic left feathered wing (Yuno Angel Wing reference!)
    b.fillPolygon(
      [
        [cx - 6, 48],
        [10, 22 + flap],
        [7, 36 + flap],
        [14, 42 + flap],
        [10, 50 + flap],
        [18, 56 + flap],
        [24, 62],
        [cx - 4, 60],
      ],
      wMain
    );
    b.fillPolygon(
      [
        [12, 34 + flap],
        [22, 46 + flap],
        [26, 60],
        [cx - 6, 58],
        [cx - 8, 52],
      ],
      wSh
    );
    b.line(11, 24 + flap, 34, 48, wTip, 2);
    // Feather notch lines
    b.line(12, 35 + flap, 25, 42 + flap, INK, 1);
    b.line(13, 47 + flap, 26, 51 + flap, INK, 1);

    // Right wing spreading behind shoulder
    b.fillPolygon(
      [
        [cx + 6, 48],
        [82, 24 + flap],
        [85, 37 + flap],
        [77, 44 + flap],
        [80, 52 + flap],
        [70, 58],
        [cx + 5, 58],
      ],
      wMain
    );
    b.fillPolygon(
      [
        [68, 42 + flap],
        [79, 44 + flap],
        [70, 58],
        [cx + 6, 57],
      ],
      wSh
    );
    b.line(81, 26 + flap, 58, 48, wTip, 2);
  } else if (feature === 'demon_wings') {
    // Jagged Black & Crimson Bat Wings (Asta reference Image 1!)
    const wingBase = '#271e36';
    const wingMem = '#4c1d2e';
    const wingRib = '#181124';
    // Left Wing
    b.fillPolygon(
      [
        [cx - 5, 50],
        [14, 24 + flap],
        [8, 42 + flap],
        [16, 40 + flap],
        [12, 54 + flap],
        [22, 50 + flap],
        [26, 62],
        [cx - 5, 58],
      ],
      wingBase
    );
    b.fillPolygon(
      [
        [16, 30 + flap],
        [36, 50],
        [25, 58],
        [14, 48 + flap],
      ],
      wingMem
    );
    b.line(cx - 5, 50, 14, 24 + flap, wingRib, 2);
    b.line(cx - 5, 52, 12, 42 + flap, INK, 1);
    b.line(cx - 5, 54, 15, 52 + flap, INK, 1);

    // Right Wing
    b.fillPolygon(
      [
        [cx + 5, 50],
        [78, 25 + flap],
        [84, 42 + flap],
        [76, 41 + flap],
        [79, 53 + flap],
        [68, 50 + flap],
        [64, 60],
        [cx + 5, 58],
      ],
      wingBase
    );
    b.fillPolygon(
      [
        [75, 31 + flap],
        [54, 50],
        [66, 58],
        [77, 48 + flap],
      ],
      wingMem
    );
    b.line(cx + 5, 50, 78, 25 + flap, wingRib, 2);
  } else if (feature === 'fire_wings') {
    // Roaring Fiery Phoenix / Sun-Breathing Wings!
    b.fillPolygon(
      [
        [cx - 6, 52],
        [10, 22 + flap],
        [14, 38 + flap],
        [8, 48 + flap],
        [20, 62],
        [cx - 4, 60],
      ],
      '#dc2626'
    );
    b.fillPolygon(
      [
        [cx - 6, 52],
        [16, 30 + flap],
        [16, 48 + flap],
        [26, 58],
      ],
      '#f97316'
    );
    b.fillPolygon(
      [
        [cx - 6, 52],
        [22, 40 + flap],
        [28, 54],
      ],
      '#fde047'
    );
    b.fillPolygon(
      [
        [cx + 6, 52],
        [82, 24 + flap],
        [78, 40 + flap],
        [84, 50 + flap],
        [70, 60],
        [cx + 5, 58],
      ],
      '#dc2626'
    );
    b.fillPolygon(
      [
        [cx + 6, 52],
        [75, 32 + flap],
        [74, 48 + flap],
        [64, 58],
      ],
      '#f97316'
    );
  } else if (feature === 'nine_tails') {
    // Naruto Baryon Mode Nine-Tails Chakra Tails fanning heroically behind (Kurama ref Image 1!)
    const tailAngles = [-2.6, -2.25, -1.9, -1.55, -1.15, -0.75, -0.35];
    tailAngles.forEach((ang, idx) => {
      const len = 34 + (idx % 2) * 5;
      const tipX = cx + Math.cos(ang) * len;
      const tipY = 58 + Math.sin(ang) * (len * 0.9) + flap;
      const midX = cx + Math.cos(ang - 0.16) * (len * 0.58);
      const midY = 58 + Math.sin(ang - 0.16) * (len * 0.52);
      b.fillTaperedCurve(cx - 2, 60, midX, midY, tipX, tipY, 4.2, 1.2, '#ea580c');
      b.fillTaperedCurve(cx - 2, 60, midX, midY, tipX, tipY, 2.2, 0.7, '#fde047');
    });
  } else if (feature === 'cloud_scarf') {
    // Luffy Gear 5 Looping White Cloud Hagoromo!
    b.drawSwirlArc(cx, 44 + flap, 28, 19, -2.9, 0.3, 7, '#f8fafc', '#ffffff');
    b.ellipse(18, 46 + flap, 7, 6, '#f8fafc');
    b.ellipse(72, 42 + flap, 7, 6, '#f8fafc');
    b.ellipse(25, 33 + flap, 6, 5, '#ffffff');
    b.ellipse(65, 31 + flap, 6, 5, '#ffffff');
    b.ellipse(20, 56 + flap, 6, 5, '#e2e8f0');
  } else if (feature === 'susanoo_ribs') {
    // Crimson/Violet Glowing Susanoo Skeletal Ribcage Aura behind Uchiha!
    const col = hero.id === 'h_sec_nyx' ? '#ff4d2e' : '#9333ea';
    const hi = hero.id === 'h_sec_nyx' ? '#fde047' : '#e879f9';
    b.drawSwirlArc(cx - 2, 54, 28, 25, 1.8, 4.4, 4, col, hi);
    b.drawSwirlArc(cx + 2, 54, 28, 25, -1.2, 1.3, 4, col, hi);
    for (let r = 0; r < 3; r += 1) {
      const ry = 38 + r * 11 + flap;
      b.line(20, ry, 34, ry + 3, col, 3);
      b.line(22, ry, 33, ry + 2, hi, 1);
      b.line(72, ry, 58, ry + 3, col, 3);
      b.line(70, ry, 59, ry + 2, hi, 1);
    }
  } else if (feature === 'gate_babylon') {
    // Gilgamesh Golden Ripples & Floating Royal Swords behind him!
    const portals: Array<[number, number]> = [
      [18, 26 + flap],
      [14, 44],
      [74, 24 - flap],
      [78, 42],
    ];
    portals.forEach(([px, py]) => {
      b.ellipse(px, py, 6, 8, '#eab308');
      b.ellipse(px, py, 3, 5, '#fef08a', false);
      const dir = px < cx ? 1 : -1;
      b.line(px, py, px + dir * 13, py + 4, '#cbd5e1', 2);
      b.line(px + dir * 2, py, px + dir * 13, py + 4, '#ffffff', 1);
      b.rect(px - 1, py - 2, 3, 4, '#b45309');
    });
  } else if (feature === 'cruel_sun') {
    // Escanor's Blazing Miniature Sun floating behind!
    b.ellipse(22, 26 + flap, 11, 11, '#ea580c');
    b.ellipse(22, 26 + flap, 8, 8, '#facc15', false);
    b.ellipse(21, 25 + flap, 4, 4, '#ffffff', false);
    // Red lion cape billowing behind
    b.fillPolygon(
      [
        [cx - 8, 49],
        [14, 62 + flap],
        [18, 79 + flap],
        [44, 76],
      ],
      '#b91c1c'
    );
    b.line(18, 78 + flap, 42, 75, '#facc15', 2);
  } else if (feature === 'royal_cape' || feature === 'red_cape' || feature === 'emerald_cloak') {
    const col = feature === 'red_cape' ? '#dc2626' : feature === 'emerald_cloak' ? '#15803d' : cr.mid;
    const sh = makeRamp(col).sh;
    const trimCol =
      feature === 'red_cape' ? '#fde047' : feature === 'emerald_cloak' ? '#f8fafc' : '#ffd166';
    // Dramatic billowing RPG cape sweeping left (Mereoleona cape ref Image 1!)
    b.fillPolygon(
      [
        [cx - 7, 48],
        [14, 58 + flap],
        [10, 74 + flap],
        [24, 79 + flap],
        [38, 76],
        [cx + 6, 66],
      ],
      col
    );
    b.fillPolygon(
      [
        [12, 68 + flap],
        [24, 78 + flap],
        [36, 75],
        [30, 62],
      ],
      sh
    );
    b.line(11, 74 + flap, 24, 78 + flap, trimCol, 2);
    b.line(24, 78 + flap, 36, 75, trimCol, 2);
  } else if (feature === 'scarf_long') {
    // Dynamic streaming anime scarf billowing left!
    b.fillTaperedCurve(cx - 5, 48, 26, 46 + flap, 11, 56 + flap, 4, 2, cr.mid);
    b.fillTaperedCurve(cx - 5, 50, 28, 54 + flap, 14, 66 + flap, 3.5, 1.5, cr.sh);
    b.line(14, 55 + flap, 28, 48 + flap, cr.hi, 1);
  } else if (feature === 'grimoire') {
    // Floating Open Magic Grimoire on left (Yuno/Asta ref Image 1!)
    const gx = 16;
    const gy = 48 + flap;
    b.fillPolygon(
      [
        [gx - 7, gy - 4],
        [gx, gy - 7],
        [gx + 7, gy - 4],
        [gx + 7, gy + 6],
        [gx, gy + 9],
        [gx - 7, gy + 6],
      ],
      cr.mid
    );
    b.fillPolygon(
      [
        [gx - 5, gy - 3],
        [gx, gy - 5],
        [gx + 5, gy - 3],
        [gx + 5, gy + 4],
        [gx, gy + 6],
        [gx - 5, gy + 4],
      ],
      '#fef3c7'
    );
    b.line(gx, gy - 5, gx, gy + 6, '#92400e', 1);
    b.set(gx - 3, gy, hero.appearance.auraColor);
    b.set(gx + 3, gy, hero.appearance.auraColor);
  } else if (feature === 'slime_buddy') {
    // Rimuru's Cute Floating Blue Slime Companion!
    const sx = 19;
    const sy = 48 + flap;
    b.ellipse(sx, sy, 8, 6, '#38bdf8');
    b.ellipse(sx - 2, sy - 2, 3, 2, '#e0f2fe', false);
    b.rect(sx - 3, sy, 2, 1, INK);
    b.rect(sx + 2, sy, 2, 1, INK);
  } else if (feature === 'ice_crystals') {
    b.fillPolygon(
      [
        [18, 40 + flap],
        [24, 24 + flap],
        [28, 42 + flap],
        [22, 54 + flap],
      ],
      '#67e8f9'
    );
    b.fillPolygon(
      [
        [22, 28 + flap],
        [24, 24 + flap],
        [26, 42 + flap],
      ],
      '#ffffff'
    );
    b.fillPolygon(
      [
        [72, 36 - flap],
        [77, 22 - flap],
        [80, 38 - flap],
        [75, 48 - flap],
      ],
      '#38bdf8'
    );
  } else if (feature === 'dark_chains') {
    for (let i = 0; i < 4; i += 1) {
      const y0 = 32 + i * 11 + flap;
      b.line(12, y0, 34, y0 + 8, '#dc2626', 2);
      b.set(16 + i * 3, y0 + 2, '#fca5a5');
      b.line(80, y0 - 2, 60, y0 + 6, '#dc2626', 2);
    }
  } else if (feature === 'quiver') {
    b.line(cx - 10, 44, cx - 16, 62, '#78350f', 4);
    b.line(cx - 14, 38, cx - 10, 46, '#e2e8f0', 1);
    b.line(cx - 11, 36, cx - 8, 45, '#fde047', 1);
  }

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 2: BACK HAIR MASS (LONG FLOWING HAIR / PONYTAILS / TWINTAILS)
// ============================================================================

function paintBackHair(
  target: PixelBuffer,
  profile: AnimeRpgProfile,
  hy: number,
  bob: number
): void {
  const hs = profile.hairStyle;
  const hr = makeRamp(profile.hairHex);
  const tip = profile.hairTipHex ?? hr.sh;
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46;

  if (
    hs === 'flowing_long' ||
    hs === 'asuna' ||
    hs === 'emilia' ||
    hs === 'rimuru' ||
    hs === 'selena' ||
    hs === 'nezuko' ||
    hs === 'makima'
  ) {
    // Lush flowing anime hair cascading behind shoulders
    b.fillPolygon(
      [
        [cx - 12, hy + 10],
        [cx + 6, hy + 10],
        [cx + 4, hy + 38 + bob],
        [cx - 6, hy + 44 + bob],
        [cx - 16, hy + 42 + bob],
        [cx - 20, hy + 28],
      ],
      hr.mid
    );
    b.fillPolygon(
      [
        [cx - 18, hy + 30],
        [cx - 14, hy + 42 + bob],
        [cx - 4, hy + 44 + bob],
        [cx - 4, hy + 34],
      ],
      tip
    );
    b.line(cx - 14, hy + 16, cx - 12, hy + 36, hr.hi, 2);
    target.stampOutlined(b, INK);
  } else if (hs === 'twintails' || hs === 'frieren') {
    // Iconic twin-tails sweeping left & right!
    b.fillTaperedCurve(cx - 10, hy + 10, cx - 22, hy + 18, cx - 20, hy + 36 + bob, 5, 2, hr.mid);
    b.fillTaperedCurve(cx - 10, hy + 12, cx - 19, hy + 20, cx - 18, hy + 34 + bob, 2, 1, hr.hi);
    b.fillTaperedCurve(cx + 8, hy + 10, cx + 18, hy + 18, cx + 16, hy + 33 + bob, 4, 1.5, hr.sh);
    target.stampOutlined(b, INK);
  } else if (hs === 'high_ponytail' || hs === 'giyu' || hs === 'itachi') {
    const py = hs === 'high_ponytail' ? hy + 4 : hy + 16;
    b.fillTaperedCurve(cx - 10, py, cx - 22, py + 4, cx - 24, py + 22 + bob, 5, 2, hr.mid);
    b.fillTaperedCurve(cx - 11, py + 1, cx - 20, py + 5, cx - 22, py + 18 + bob, 2, 1, hr.hi);
    target.stampOutlined(b, INK);
  } else if (hs === 'rengoku' || hs === 'wild_mane') {
    // Huge roaring spiky flame-mane sweeping backward (Mereoleona ref Image 1!)
    b.fillTaperedCurve(cx - 8, hy + 6, cx - 24, hy + 2, cx - 28, hy + 14 + bob, 6, 1.5, hr.mid);
    b.fillTaperedCurve(cx - 9, hy + 12, cx - 25, hy + 18, cx - 24, hy + 28 + bob, 5.5, 1.5, tip);
    b.fillTaperedCurve(cx - 6, hy + 18, cx - 18, hy + 26, cx - 16, hy + 34 + bob, 4, 1.5, tip);
    target.stampOutlined(b, INK);
  }
}

// ============================================================================
// LAYER 3: BACK ARM & OFFHAND (SHIELD / SECOND BLADE / FLAMING FIST / ORB)
// ============================================================================

function paintBackArmAndOffhand(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  ty: number,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46;
  const lunge = pose === 'attack' ? 3 : 0;
  const ar = makeRamp(hero.appearance.armorPrimary);
  const skinMid = profile.skinHex ?? '#ffd7ba';
  const sleeveCol =
    profile.outfitStyle === 'goku_gi' ||
    profile.outfitStyle === 'luffy_g5' ||
    profile.outfitStyle === 'killua_shirt'
      ? skinMid
      : profile.outfitStyle === 'akatsuki' || profile.outfitStyle === 'kirito_coat'
        ? '#14131f'
        : ar.sh;

  // Dynamic bent back arm on left side
  const hx = cx - 16 + lunge;
  const hy = pose === 'attack' ? ty + 8 : ty + 11;
  b.line(cx - 7, ty + 4, cx - 13, ty + 9, sleeveCol, 5);
  b.line(cx - 13, ty + 9, hx, hy, sleeveCol, 4);
  b.ellipse(hx, hy, 3, 3, skinMid);

  const off = profile.offhandType;
  const aura = profile.accentHex ?? hero.appearance.auraColor;

  if (off === 'knight_shield' || off === 'cursed_shield') {
    const isCursed = off === 'cursed_shield';
    const sCol = isCursed ? '#270a1c' : '#cbd5e1';
    const sTrim = isCursed ? '#ef4444' : '#f59e0b';
    const sx = hx - 3;
    const sy = hy - 2;
    b.fillPolygon(
      [
        [sx - 7, sy - 8],
        [sx + 7, sy - 8],
        [sx + 8, sy + 2],
        [sx, sy + 12],
        [sx - 8, sy + 2],
      ],
      sCol
    );
    b.strokePolygon(
      [
        [sx - 6, sy - 7],
        [sx + 6, sy - 7],
        [sx + 7, sy + 1],
        [sx, sy + 10],
        [sx - 7, sy + 1],
      ],
      sTrim
    );
    b.line(sx, sy - 6, sx, sy + 8, sTrim, 2);
    b.line(sx - 5, sy - 1, sx + 5, sy - 1, sTrim, 2);
    b.rect(sx - 1, sy - 2, 3, 3, isCursed ? '#ff2e63' : '#ffffff');
  } else if (off === 'second_blade') {
    const bladeCol = hero.id === 'h_myth_zephyrus' ? '#38bdf8' : '#e2e8f0';
    b.line(hx, hy, hx - 14, hy - 14, bladeCol, 3);
    b.line(hx - 1, hy - 1, hx - 14, hy - 14, '#ffffff', 1);
    b.line(hx - 2, hy + 2, hx + 2, hy - 2, '#facc15', 2);
  } else if (off === 'flame_fist') {
    b.drawPixelFlame(hx, hy + 2, 13, 15, '#dc2626', '#f97316', '#fef08a', -2);
    b.ellipse(hx, hy, 3, 3, '#fde047', false);
  } else if (off === 'lightning_fist') {
    b.ellipse(hx, hy, 5, 5, aura, false);
    b.ellipse(hx, hy, 3, 3, '#ffffff', false);
    b.drawLightning(
      [
        [hx - 6, hy - 6],
        [hx, hy],
        [hx - 5, hy + 7],
      ],
      aura,
      '#ffffff',
      1
    );
  } else if (off === 'energy_orb') {
    b.ellipse(hx - 1, hy - 4, 6, 6, aura);
    b.ellipse(hx - 1, hy - 4, 3, 3, '#ffffff', false);
  } else if (off === 'grimoire') {
    b.rect(hx - 5, hy - 5, 9, 11, hero.appearance.trim);
    b.rect(hx - 3, hy - 3, 5, 7, '#fef3c7');
    b.set(hx - 1, hy, aura);
  }

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 4: HEROIC 3/4 STANCE LEGS & CHUNKY RPG BOOTS
// ============================================================================

function paintLegsAndBoots(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46;
  const groundY = 84;
  const stride = pose === 'attack' ? 3 : 0;
  const ar = makeRamp(hero.appearance.armorPrimary);
  const sr = makeRamp(hero.appearance.armorSecondary);
  const os = profile.outfitStyle;

  const isHakama =
    os === 'shinigami' ||
    os === 'zoro_coat' ||
    os === 'tanjiro_haori' ||
    os === 'giyu_haori' ||
    os === 'rengoku_cape' ||
    os === 'sukuna_kimono';
  const isSkirted =
    os === 'saber_knight' ||
    os === 'asuna_kob' ||
    os === 'emilia_dress' ||
    os === 'frieren_mage' ||
    os === 'selena_eclipse' ||
    os === 'royal_cleric' ||
    os === 'nezuko_kimono';

  const pantsCol =
    os === 'goku_gi'
      ? '#ea580c'
      : os === 'luffy_g5' || os === 'survey_corps' || os === 'mikasa_scarf'
        ? '#f1f5f9'
        : os === 'saiyan_armor'
          ? '#1e3a8a'
          : os === 'killua_shirt'
            ? '#334155'
            : os === 'shinigami' || os === 'zoro_coat' || os === 'kirito_coat'
              ? '#181822'
              : os === 'tanjiro_haori' || os === 'giyu_haori' || os === 'rengoku_cape'
                ? '#1e1b26'
                : sr.mid;
  const pr = makeRamp(pantsCol);

  const bootCol =
    os === 'saiyan_armor'
      ? '#f8fafc'
      : os === 'goku_gi'
        ? '#1d4ed8'
        : os === 'saber_knight' || os === 'paladin_plate'
          ? '#cbd5e1'
          : os === 'escanor_gold' || os === 'gilgamesh_gold'
            ? '#eab308'
            : os === 'survey_corps' || os === 'mikasa_scarf'
              ? '#451a03'
              : os === 'luffy_g5' || os === 'shinigami' || os === 'sukuna_kimono'
                ? '#92400e'
                : ar.deep;
  const br = makeRamp(bootCol);

  // Back leg (athletic RPG bent-knee stance stepped left, darker shaded for depth!)
  const bx = cx - 9 - stride;
  if (isHakama) {
    b.fillPolygon(
      [
        [cx - 7, 65],
        [cx - 1, 65],
        [bx + 4, 78],
        [bx - 5, 78],
      ],
      pr.sh
    );
    b.line(cx - 5, 67, bx - 2, 76, pr.deep, 1);
  } else {
    // Upper thigh angled back-left, lower shin planted to boot
    b.fillPolygon(
      [
        [cx - 6, 65],
        [cx - 1, 65],
        [bx + 2, 73],
        [bx - 3, 73],
      ],
      isSkirted ? '#e8c4b0' : pr.sh
    );
    b.fillPolygon(
      [
        [bx - 3, 72],
        [bx + 2, 72],
        [bx + 3, 77],
        [bx - 2, 77],
      ],
      isSkirted ? '#dfb49d' : pr.deep
    );
  }
  // Back chunky curved RPG boot facing right
  b.fillPolygon(
    [
      [bx - 3, 76],
      [bx + 3, 76],
      [bx + 7, groundY - 2],
      [bx + 6, groundY],
      [bx - 3, groundY],
    ],
    br.sh
  );
  b.rect(bx - 3, 76, 6, 2, br.mid);
  b.rect(bx - 3, groundY - 1, 9, 1, br.deep);

  // Front leg (athletic forward bent-knee combat stance, bright 3-tone shading!)
  const fx = cx + 8 + stride;
  if (isHakama) {
    b.fillPolygon(
      [
        [cx, 65],
        [cx + 7, 65],
        [fx + 5, 78],
        [fx - 4, 78],
      ],
      pr.mid
    );
    b.line(cx + 2, 66, fx - 1, 77, pr.hi, 2);
  } else {
    b.fillPolygon(
      [
        [cx + 1, 65],
        [cx + 7, 65],
        [fx + 5, 72],
        [fx - 1, 72],
      ],
      isSkirted ? '#ffd7ba' : pr.mid
    );
    b.fillPolygon(
      [
        [fx - 1, 71],
        [fx + 5, 71],
        [fx + 3, 77],
        [fx - 2, 77],
      ],
      isSkirted ? '#f4c7a8' : pr.sh
    );
    b.line(cx + 2, 66, fx + 1, 71, isSkirted ? '#fff0e3' : pr.hi, 2);
  }
  // Front chunky RPG boot with cuff, knee guard & specular glint
  b.fillPolygon(
    [
      [fx - 2, 75],
      [fx + 4, 75],
      [fx + 8, groundY - 2],
      [fx + 7, groundY],
      [fx - 3, groundY],
    ],
    br.mid
  );
  b.rect(fx - 2, 74, 7, 2, hero.appearance.trim);
  b.rect(fx - 1, 76, 3, 5, br.hi);
  b.set(fx, 77, '#ffffff');
  b.rect(fx - 3, groundY - 1, 10, 1, br.deep);

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 5: COMPACT HEROIC TORSO, ARMOR, HAORI, COAT & BELT
// ============================================================================

function paintTorsoAndOutfit(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  ty: number,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46 + (pose === 'attack' ? 2 : 0);
  const ar = makeRamp(hero.appearance.armorPrimary);
  const tr = makeRamp(hero.appearance.trim);
  const os = profile.outfitStyle;
  const isHeavy = profile.bodyType === 'armored_heavy';
  const isFem = profile.bodyType === 'feminine';
  const sw = isHeavy ? 11 : isFem ? 8 : 10;
  const ww = isHeavy ? 8 : isFem ? 6 : 7;

  // Dynamic heroic V-taper torso silhouette
  const torsoPoly: Array<[number, number]> = [
    [cx - sw, ty + 1],
    [cx + sw, ty + 1],
    [cx + ww, ty + 18],
    [cx - ww, ty + 18],
  ];

  // Flowing split coat / armored tasset / skirt flare below belt (ty + 17..ty + 27)
  const flarePoly: Array<[number, number]> = [
    [cx - ww - 1, ty + 16],
    [cx + ww + 1, ty + 16],
    [cx + ww + 4, ty + 26],
    [cx + 2, ty + 24],
    [cx - 2, ty + 26],
    [cx - ww - 5, ty + 27],
  ];

  if (os === 'akatsuki') {
    b.fillPolygon(torsoPoly, '#151420');
    b.fillPolygon(flarePoly, '#151420');
    // High crimson-lined collar
    b.fillPolygon(
      [
        [cx - 9, ty - 2],
        [cx + 9, ty - 2],
        [cx + 8, ty + 4],
        [cx - 8, ty + 4],
      ],
      '#991b1b'
    );
    b.line(cx + 1, ty + 2, cx + 1, ty + 26, '#3f3f52', 1);
    // Iconic Red Clouds!
    b.ellipse(cx - 5, ty + 11, 4, 2.5, '#ef4444');
    b.ellipse(cx + 6, ty + 21, 4, 2.5, '#ef4444');
  } else if (os === 'tanjiro_haori') {
    b.fillPolygon(torsoPoly, '#1b1824');
    b.fillPolygon(flarePoly, '#1b1824');
    // Iconic Green & Black Checkered Haori!
    for (let y = ty + 2; y <= ty + 26; y += 1) {
      for (let x = cx - sw - 2; x <= cx + sw + 2; x += 1) {
        if (b.get(x, y) && (x < cx - 3 || x > cx + 3)) {
          const g = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#111827');
        }
      }
    }
    b.rect(cx - 3, ty + 1, 7, 3, '#f8fafc');
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#f8fafc'); // White Slayer belt
    b.set(cx, ty + 8, '#fde047');
    b.set(cx, ty + 12, '#fde047');
  } else if (os === 'giyu_haori') {
    b.fillPolygon(torsoPoly, '#1b1824');
    b.fillPolygon(flarePoly, '#1b1824');
    // Left half solid deep crimson, right half yellow-green geometric!
    for (let y = ty + 2; y <= ty + 26; y += 1) {
      for (let x = cx - sw - 2; x <= cx + sw + 2; x += 1) {
        if (!b.get(x, y)) continue;
        if (x < cx - 3) b.set(x, y, '#881337');
        else if (x > cx + 3) {
          const g = (Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0;
          b.set(x, y, g ? '#eab308' : '#15803d');
        }
      }
    }
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#f8fafc');
  } else if (os === 'gojo_uniform') {
    b.fillPolygon(torsoPoly, '#172554');
    b.fillPolygon(flarePoly, '#0f172a');
    b.rect(cx - 8, ty - 2, 16, 5, '#0f172a');
    b.line(cx - sw + 2, ty + 2, cx - ww + 1, ty + 18, '#2563eb', 2);
    b.rect(cx + 3, ty + 3, 3, 3, '#fde047'); // Gold swirl button
  } else if (os === 'naruto_baryon') {
    b.fillPolygon(torsoPoly, '#18181b');
    b.fillPolygon(flarePoly, '#ea580c');
    // Glowing fiery chakra collar & Baryon red-orange coat trim
    b.fillPolygon(
      [
        [cx - sw, ty + 1],
        [cx + sw, ty + 1],
        [cx + 6, ty + 12],
        [cx - 6, ty + 12],
      ],
      '#ea580c'
    );
    b.rect(cx - 4, ty + 3, 8, 12, '#18181b');
    b.line(cx - 3, ty + 5, cx + 3, ty + 5, '#fde047', 1);
    b.line(cx - 3, ty + 9, cx + 3, ty + 9, '#fde047', 1);
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#fde047');
  } else if (os === 'luffy_g5') {
    // Open white/red vest + bare chest with X-scar + purple waist sash!
    b.fillPolygon(torsoPoly, '#ffd7ba');
    b.fillPolygon(
      [
        [cx - sw, ty + 1],
        [cx - 4, ty + 1],
        [cx - 4, ty + 17],
        [cx - ww, ty + 17],
      ],
      '#dc2626'
    );
    b.fillPolygon(
      [
        [cx + 4, ty + 1],
        [cx + sw, ty + 1],
        [cx + ww, ty + 17],
        [cx + 4, ty + 17],
      ],
      '#dc2626'
    );
    // Chest X-scar!
    b.line(cx - 2, ty + 5, cx + 3, ty + 11, '#c98368', 1);
    b.line(cx + 3, ty + 5, cx - 2, ty + 11, '#c98368', 1);
    // Flowing violet sash
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 5, '#7e22ce');
    b.rect(cx - ww, ty + 16, ww * 2, 2, '#c084fc');
  } else if (os === 'shinigami') {
    b.fillPolygon(torsoPoly, '#181822');
    b.fillPolygon(flarePoly, '#181822');
    // White inner kimono V-collar + crimson Bankai strap across chest!
    b.line(cx - 5, ty + 1, cx, ty + 10, '#f8fafc', 2);
    b.line(cx + 5, ty + 1, cx, ty + 10, '#f8fafc', 2);
    b.line(cx - sw + 2, ty + 3, cx + ww, ty + 17, '#dc2626', 3);
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#f8fafc');
  } else if (os === 'zoro_coat') {
    b.fillPolygon(torsoPoly, '#166534');
    b.fillPolygon(flarePoly, '#14532d');
    b.line(cx - 5, ty + 1, cx + 1, ty + 11, '#ffd7ba', 3); // Open chest V
    b.line(cx - 2, ty + 4, cx + 3, ty + 9, '#9f1239', 1); // Diagonal chest scar
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 5, '#dc2626'); // Crimson haramaki sash!
    b.rect(cx - ww, ty + 16, ww * 2, 2, '#f87171');
  } else if (os === 'sasuke_robe') {
    b.fillPolygon(torsoPoly, '#cbd5e1');
    b.fillPolygon(flarePoly, '#312e81');
    b.line(cx - 4, ty + 1, cx + 1, ty + 9, '#ffd7ba', 2);
    // Thick purple rope belt!
    b.rect(cx - ww - 2, ty + 14, (ww + 2) * 2, 5, '#6b21a8');
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 2, '#c084fc');
  } else if (os === 'saiyan_armor') {
    b.fillPolygon(torsoPoly, '#1e3a8a');
    // Iconic White & Gold-ribbed Saiyan Battle Chestplate!
    b.fillPolygon(
      [
        [cx - sw, ty + 1],
        [cx + sw, ty + 1],
        [cx + ww, ty + 16],
        [cx - ww, ty + 16],
      ],
      '#f8fafc'
    );
    b.rect(cx - ww + 1, ty + 4, (ww - 1) * 2, 4, '#eab308');
    b.rect(cx - ww + 1, ty + 10, (ww - 1) * 2, 3, '#ca8a04');
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#1e3a8a');
  } else if (os === 'goku_gi') {
    b.fillPolygon(torsoPoly, '#ea580c');
    b.fillPolygon(
      [
        [cx - 6, ty + 1],
        [cx + 6, ty + 1],
        [cx + 3, ty + 10],
        [cx - 3, ty + 10],
      ],
      '#1d4ed8'
    );
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 4, '#1d4ed8');
    b.rect(cx - ww, ty + 16, ww * 2, 2, '#60a5fa');
  } else if (os === 'saber_knight') {
    b.fillPolygon(torsoPoly, '#1d4ed8');
    b.fillPolygon(flarePoly, '#1e3a8a');
    // Silver armored breastplate + gold trim + white apron center!
    b.fillPolygon(
      [
        [cx - 8, ty + 3],
        [cx + 8, ty + 3],
        [cx + 7, ty + 15],
        [cx - 7, ty + 15],
      ],
      '#e2e8f0'
    );
    b.rect(cx - 7, ty + 3, 14, 2, '#facc15');
    b.rect(cx - 3, ty + 16, 6, 11, '#f8fafc');
    b.rect(cx - ww - 4, ty + 25, (ww + 4) * 2, 2, '#facc15');
  } else if (os === 'sukuna_kimono') {
    b.fillPolygon(torsoPoly, '#f1f5f9');
    b.fillPolygon(flarePoly, '#e2e8f0');
    b.line(cx - 6, ty + 1, cx + 3, ty + 15, '#18181b', 2);
    b.line(cx + 6, ty + 1, cx - 3, ty + 13, '#18181b', 2);
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 5, '#18181b');
    b.line(cx - ww, ty + 17, cx + ww, ty + 17, '#ef4444', 1);
  } else if (os === 'rimuru_lord') {
    b.fillPolygon(torsoPoly, '#111827');
    b.fillPolygon(flarePoly, '#0f172a');
    // Fluffy white fur stole across shoulders!
    b.ellipse(cx - 6, ty + 3, 6, 4, '#f8fafc');
    b.ellipse(cx + 6, ty + 3, 6, 4, '#f8fafc');
    b.ellipse(cx, ty + 4, 7, 3, '#e2e8f0');
    b.rect(cx - 2, ty + 7, 4, 16, '#facc15');
  } else if (os === 'kirito_coat') {
    b.fillPolygon(torsoPoly, '#111827');
    b.fillPolygon(flarePoly, '#0f172a');
    b.line(cx - sw + 2, ty + 3, cx + ww, ty + 16, '#cbd5e1', 2);
    b.rect(cx - 1, ty + 8, 3, 3, '#ffffff');
    b.rect(cx - ww, ty + 16, ww * 2, 3, '#475569');
  } else if (os === 'berserker') {
    // Spiked dark iron Berserker armor with crimson chest sigil (Asta/Guts ref Image 1!)
    b.fillPolygon(torsoPoly, '#1f1d2b');
    b.fillPolygon(flarePoly, '#14121d');
    b.line(cx - 6, ty + 4, cx + 6, ty + 4, '#64748b', 2);
    b.rect(cx - 3, ty + 7, 6, 6, '#dc2626');
    b.set(cx, ty + 9, '#fca5a5');
    b.rect(cx - ww - 1, ty + 16, (ww + 1) * 2, 3, '#475569');
    // Spiky pauldrons!
    b.tri(cx - sw - 4, ty - 2, cx - sw + 3, ty + 1, cx - sw, ty + 8, '#334155');
    b.tri(cx + sw + 4, ty - 2, cx + sw - 3, ty + 1, cx + sw, ty + 8, '#334155');
  } else if (os === 'nezuko_kimono') {
    b.fillPolygon(torsoPoly, '#f472b6');
    b.fillPolygon(flarePoly, '#ec4899');
    // Black haori open sides + red/white checkered obi!
    b.fillPolygon([[cx - sw, ty + 1], [cx - 4, ty + 1], [cx - 4, ty + 26], [cx - ww - 5, ty + 26]], '#18181b');
    b.fillPolygon([[cx + 4, ty + 1], [cx + sw, ty + 1], [cx + ww + 4, ty + 26], [cx + 4, ty + 26]], '#18181b');
    for (let x = cx - 6; x <= cx + 4; x += 2) {
      b.rect(x, ty + 14, 2, 2, ((x - cx) / 2) % 2 === 0 ? '#dc2626' : '#ffffff');
      b.rect(x, ty + 16, 2, 2, ((x - cx) / 2) % 2 === 0 ? '#ffffff' : '#dc2626');
    }
  } else if (os === 'frieren_mage') {
    b.fillPolygon(torsoPoly, '#f8fafc');
    b.fillPolygon(flarePoly, '#e2e8f0');
    // Striped scarf & gold coat trim
    b.rect(cx - 7, ty, 14, 4, '#cbd5e1');
    b.rect(cx - 6, ty + 2, 12, 1, '#38bdf8');
    b.rect(cx - ww, ty + 16, ww * 2, 2, '#1e293b');
    b.rect(cx - ww - 5, ty + 24, (ww + 5) * 2, 2, '#eab308');
  } else if (os === 'asuna_kob') {
    b.fillPolygon(torsoPoly, '#f8fafc');
    b.fillPolygon(flarePoly, '#f8fafc');
    b.rect(cx - sw + 1, ty + 2, (sw - 1) * 2, 5, '#dc2626');
    b.rect(cx - 2, ty + 5, 4, 21, '#ef4444');
    b.rect(cx - ww - 5, ty + 24, (ww + 5) * 2, 3, '#dc2626');
  } else if (os === 'denji_suit' || os === 'makima_suit') {
    b.fillPolygon(torsoPoly, '#f8fafc');
    b.fillPolygon(flarePoly, '#18181b');
    if (os === 'makima_suit') {
      b.rect(cx - sw, ty + 1, 5, 25, '#18181b');
      b.rect(cx + sw - 5, ty + 1, 5, 25, '#18181b');
    }
    b.rect(cx - 1, ty + 2, 2, 15, '#18181b'); // Crisp tie
  } else if (os === 'survey_corps' || os === 'mikasa_scarf') {
    b.fillPolygon(torsoPoly, '#b45309');
    b.fillPolygon(flarePoly, '#f1f5f9');
    b.rect(cx - 4, ty + 2, 8, 14, '#f8fafc');
    b.rect(cx - sw, ty + 1, sw * 2, 6, '#15803d');
    if (os === 'mikasa_scarf') {
      b.rect(cx - 8, ty - 1, 16, 5, '#dc2626');
      b.rect(cx + 3, ty + 4, 4, 9, '#dc2626');
    }
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 4, '#451a03');
  } else if (os === 'rengoku_cape') {
    b.fillPolygon(torsoPoly, '#1e1b26');
    b.fillPolygon(flarePoly, '#f8fafc');
    // White flame-hemmed haori over shoulders!
    b.fillPolygon([[cx - sw - 1, ty + 1], [cx - 4, ty + 1], [cx - 4, ty + 26], [cx - ww - 5, ty + 26]], '#f8fafc');
    b.fillPolygon([[cx + 4, ty + 1], [cx + sw + 1, ty + 1], [cx + ww + 5, ty + 26], [cx + 4, ty + 26]], '#f8fafc');
    b.rect(cx - ww - 5, ty + 22, (ww + 5) * 2, 3, '#f97316');
    b.rect(cx - ww - 5, ty + 25, (ww + 5) * 2, 2, '#dc2626');
  } else if (os === 'allmight_suit') {
    b.fillPolygon(torsoPoly, '#1d4ed8');
    b.fillPolygon([[cx - sw + 1, ty + 1], [cx + sw - 1, ty + 1], [cx, ty + 12]], '#f8fafc');
    b.rect(cx - ww, ty + 10, ww * 2, 4, '#dc2626');
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 4, '#facc15');
  } else if (os === 'gilgamesh_gold' || os === 'escanor_gold') {
    b.fillPolygon(torsoPoly, '#eab308');
    b.fillPolygon(flarePoly, os === 'gilgamesh_gold' ? '#b91c1c' : '#a16207');
    b.fillPolygon([[cx - sw + 2, ty + 2], [cx + sw - 2, ty + 2], [cx + ww - 2, ty + 15], [cx - ww + 2, ty + 15]], '#fde047');
    b.rect(cx - 2, ty + 5, 4, 5, '#dc2626');
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 3, '#fef08a');
  } else if (os === 'selena_eclipse') {
    b.fillPolygon(torsoPoly, '#4c1d95');
    b.fillPolygon(flarePoly, '#311b52');
    b.fillPolygon([[cx - 6, ty + 2], [cx + 6, ty + 2], [cx + 5, ty + 15], [cx - 5, ty + 15]], '#ffd166');
    b.ellipse(cx, ty + 8, 3, 3, '#38bdf8');
    b.rect(cx - ww - 5, ty + 24, (ww + 5) * 2, 3, '#ffd166');
  } else if (os === 'emilia_dress') {
    b.fillPolygon(torsoPoly, '#f8fafc');
    b.fillPolygon(flarePoly, '#7c3aed');
    b.rect(cx - 5, ty + 2, 10, 12, '#a855f7');
    b.rect(cx - ww - 5, ty + 24, (ww + 5) * 2, 3, '#f8fafc');
  } else if (os === 'killua_shirt') {
    b.fillPolygon(torsoPoly, '#e2e8f0');
    b.rect(cx - 5, ty, 10, 5, '#1e293b');
    b.rect(cx - ww, ty + 14, ww * 2, 5, '#334155');
  } else if (os === 'fur_mantle') {
    // Yuno / Mereoleona inspired fur-trimmed royal RPG coat!
    b.fillPolygon(torsoPoly, ar.mid);
    b.fillPolygon(flarePoly, ar.sh);
    b.ellipse(cx - 6, ty + 3, 6, 3.5, '#f8fafc');
    b.ellipse(cx + 6, ty + 3, 6, 3.5, '#f8fafc');
    b.rect(cx - 2, ty + 5, 4, 19, '#ffd166');
    b.rect(cx - ww - 5, ty + 24, (ww + 5) * 2, 3, '#f8fafc');
  } else {
    // Rich Fantasy RPG Archetype Costumes (Paladin / Samurai / Shinobi / Archmage / Cleric / Ranger / Dark Knight)
    b.fillPolygon(torsoPoly, ar.mid);
    b.fillPolygon(flarePoly, os === 'royal_cleric' || os === 'archmage_robe' ? ar.mid : ar.sh);
    // Crisp 3-tone highlight left, deep shadow right
    b.fillPolygon(
      [
        [cx - sw + 2, ty + 2],
        [cx - 1, ty + 2],
        [cx - 1, ty + 16],
        [cx - ww + 1, ty + 16],
      ],
      ar.hi
    );
    b.fillPolygon(
      [
        [cx + 2, ty + 2],
        [cx + sw - 2, ty + 2],
        [cx + ww - 1, ty + 16],
        [cx + 2, ty + 16],
      ],
      ar.sh
    );
    // Armor trim, sash & belt buckle
    b.rect(cx - ww - 1, ty + 15, (ww + 1) * 2, 3, tr.mid);
    b.rect(cx - 2, ty + 15, 4, 3, '#ffd166');
    b.line(cx - 4, ty + 2, cx, ty + 9, tr.hi, 2);
    b.line(cx + 4, ty + 2, cx, ty + 9, tr.hi, 2);
    // Styled shoulder pauldrons for armored classes
    if (os === 'paladin_plate' || os === 'samurai_armor' || os === 'dark_knight') {
      b.ellipse(cx - sw + 1, ty + 3, 4.5, 3.5, tr.mid);
      b.ellipse(cx + sw - 1, ty + 3, 4.5, 3.5, tr.mid);
      b.set(cx - sw, ty + 2, '#ffffff');
      b.set(cx + sw - 2, ty + 2, '#ffffff');
    }
  }

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 6: COMPACT 3/4 EXPRESSIVE ANIME HEAD, FACE, HAIR & HEADGEAR
// ============================================================================

function paintHeadAndHair(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  hy: number,
  visualTier: number,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46 + (pose === 'attack' ? 2 : 0);
  const hr = makeRamp(profile.hairHex);
  const tip = profile.hairTipHex ?? hr.sh;
  const er = makeRamp(profile.eyeHex);
  const skinMid = profile.skinHex ?? '#ffd7ba';
  const skinHi = shadeColor(skinMid, 0.25);
  const skinSh = shadeColor(skinMid, -0.18);

  // Special Case: Denji's Chainsaw Man Helmet!
  if (profile.faceTrait === 'chainsaw_head') {
    const ch = makeRamp('#f97316');
    b.fillPolygon(
      [
        [cx - 10, hy + 4],
        [cx + 10, hy + 4],
        [cx + 12, hy + 14],
        [cx + 9, hy + 22],
        [cx - 8, hy + 22],
        [cx - 11, hy + 14],
      ],
      ch.mid
    );
    b.rect(cx - 8, hy + 5, 14, 4, ch.hi);
    // Glowing yellow eyes & jagged metallic chainsaw jaw!
    b.fillPolygon([[cx - 2, hy + 10], [cx + 4, hy + 12], [cx - 2, hy + 14]], '#fde047');
    b.fillPolygon([[cx + 6, hy + 10], [cx + 11, hy + 11], [cx + 7, hy + 14]], '#fde047');
    b.rect(cx - 4, hy + 16, 14, 5, '#cbd5e1');
    for (let tx = cx - 3; tx <= cx + 8; tx += 3) {
      b.rect(tx, hy + 17, 2, 3, '#18181b');
    }
    // Giant metallic chainsaw blade jutting up-right from forehead!
    b.fillPolygon(
      [
        [cx + 1, hy + 5],
        [cx + 13, hy - 14],
        [cx + 18, hy - 11],
        [cx + 6, hy + 8],
      ],
      '#94a3b8'
    );
    b.line(cx + 3, hy + 4, cx + 14, hy - 12, '#ffffff', 1);
    target.stampOutlined(b, INK);
    return;
  }

  // 1. Sculpted Compact 3/4 Anime Face (facing RIGHT with crisp anime cheek & chin contour!)
  b.fillPolygon(
    [
      [cx - 9, hy + 7],
      [cx + 8, hy + 7],
      [cx + 10, hy + 15],
      [cx + 9, hy + 18],
      [cx + 5, hy + 22],
      [cx + 1, hy + 23],
      [cx - 5, hy + 21],
      [cx - 9, hy + 16],
    ],
    skinMid
  );
  // Subtle anime cheek highlight, nose bridge shadow & upper bang cast shadow
  b.rect(cx - 7, hy + 14, 3, 4, skinHi);
  b.rect(cx - 8, hy + 7, 15, 3, skinSh);
  b.set(cx + 5, hy + 17, skinSh); // Subtle 3/4 anime nose dot
  if (profile.bodyType === 'feminine') {
    b.rect(cx - 5, hy + 18, 2, 1, '#f49ca4');
    b.set(cx + 7, hy + 18, '#f49ca4');
  }
  // Left ear peeking cleanly in 3/4 view
  if (profile.headgear === 'elf_ears') {
    b.fillPolygon([[cx - 9, hy + 12], [cx - 16, hy + 10], [cx - 9, hy + 17]], skinMid);
    b.line(cx - 10, hy + 13, cx - 15, hy + 11, skinHi, 1);
  } else {
    b.rect(cx - 10, hy + 13, 2, 4, skinSh);
  }

  // 2. Expressive 3/4 Anime Pixel Eyes + Angled Character Eyebrows (y = hy + 11..hy + 17)
  if (profile.faceTrait === 'gojo_blindfold' || (profile.faceTrait === 'gojo_eyes' && visualTier === 0)) {
    // Gojo's iconic black blindfold with glowing cyan Six Eyes glint!
    b.rect(cx - 9, hy + 10, 19, 6, '#0f172a');
    b.rect(cx - 8, hy + 11, 17, 1, '#334155');
    b.rect(cx + 1, hy + 12, 3, 2, '#38bdf8');
    b.set(cx + 2, hy + 12, '#ffffff');
  } else {
    const isFierce = profile.expression === 'fierce' || profile.expression === 'serious';
    const isGojoEyes = profile.faceTrait === 'gojo_eyes';
    const lashCol = isGojoEyes ? '#cbd5e1' : INK;
    const drawEye34 = (ex: number, w: number, isBackEye: boolean, scarred = false) => {
      if (scarred) {
        b.line(ex, hy + 14, ex + w, hy + 14, INK, 1);
        b.line(ex + 1, hy + 10, ex + 2, hy + 18, '#9f1239', 1);
        return;
      }
      // Expressive slanted anime brow/lash!
      if (isFierce) {
        b.line(
          ex - (isBackEye ? 1 : 0),
          hy + (isBackEye ? 11 : 12),
          ex + w,
          hy + (isBackEye ? 12 : 11),
          lashCol,
          1
        );
      } else {
        b.rect(ex - (isBackEye ? 1 : 0), hy + 11, w + (isBackEye ? 1 : 0), 1, lashCol);
      }
      // White sclera
      b.rect(ex, hy + 12, w, 5, '#ffffff');
      // Vibrant 2-tone jewel iris
      const iw = Math.max(2, w - 1);
      b.rect(ex + 1, hy + 12, iw, 5, er.mid);
      b.rect(ex + 1, hy + 12, iw, 2, er.deep);
      b.rect(ex + 1, hy + 16, iw, 1, er.hi);
      // Crisp pupil & bright white catchlight!
      b.set(ex + Math.floor(w / 2), hy + 14, INK);
      b.set(ex + 1, hy + 12, '#ffffff');
      if (profile.faceTrait === 'sharingan') {
        b.rect(ex + 1, hy + 12, iw, 4, '#ef4444');
        b.set(ex + 2, hy + 14, INK);
      } else if (profile.faceTrait === 'ringed_eyes') {
        b.rect(ex + 1, hy + 12, iw, 4, '#facc15');
        b.set(ex + 2, hy + 14, '#991b1b');
      } else if (isGojoEyes) {
        b.rect(ex + 1, hy + 12, iw, 5, '#38bdf8');
        b.rect(ex + 1, hy + 15, iw, 2, '#e0f2fe');
        b.set(ex + 2, hy + 14, '#0369a1');
        b.set(ex + 1, hy + 12, '#ffffff');
      }
    };
    // Back (left) eye wider (5px), front (right) eye 3/4 perspective (4px)
    drawEye34(cx - 3, 5, true, profile.faceTrait === 'zoro_scar');
    drawEye34(cx + 5, 4, false, false);
  }

  // Facial traits: scars, whiskers, marks, mustache, muzzle, mask, mouth
  if (profile.faceTrait === 'tanjiro_scar') {
    b.rect(cx - 5, hy + 7, 4, 3, '#991b1b');
    b.set(cx - 3, hy + 8, '#ef4444');
  } else if (profile.faceTrait === 'whiskers') {
    b.line(cx - 6, hy + 17, cx - 4, hy + 17, '#9a5b45', 1);
    b.line(cx - 6, hy + 19, cx - 4, hy + 19, '#9a5b45', 1);
    b.line(cx + 7, hy + 17, cx + 9, hy + 17, '#9a5b45', 1);
  } else if (profile.faceTrait === 'sukuna_marks') {
    b.rect(cx - 7, hy + 16, 3, 1, INK);
    b.rect(cx + 6, hy + 16, 3, 1, INK);
    b.rect(cx + 1, hy + 8, 3, 1, INK);
  }

  if (profile.faceTrait === 'bamboo_muzzle') {
    b.rect(cx - 1, hy + 18, 8, 3, '#22c55e');
    b.line(cx - 1, hy + 19, cx + 6, hy + 19, '#86efac', 1);
    b.line(cx - 8, hy + 18, cx - 1, hy + 19, '#dc2626', 1);
  } else if (profile.faceTrait === 'shinobi_mask') {
    b.fillPolygon(
      [
        [cx - 9, hy + 16],
        [cx + 10, hy + 16],
        [cx + 6, hy + 22],
        [cx - 5, hy + 22],
      ],
      '#1e1b4b'
    );
  } else if (profile.faceTrait === 'mustache') {
    b.rect(cx - 1, hy + 18, 8, 2, hr.mid);
    b.set(cx - 2, hy + 19, hr.sh);
    b.set(cx + 7, hy + 19, hr.sh);
  } else if (profile.faceTrait === 'luffy_grin' || profile.expression === 'grin') {
    b.rect(cx + 1, hy + 18, 5, 2, '#ffffff');
    b.line(cx + 1, hy + 20, cx + 5, hy + 20, '#9f4a54', 1);
  } else if (profile.expression === 'fierce') {
    b.rect(cx + 1, hy + 19, 4, 2, '#7f1d1d');
  } else {
    b.rect(cx + 2, hy + 19, 3, 1, '#9f525c');
  }

  // 3. Cohesive Layered 32-Bit Anime Pixel Hair (Swept dynamic locks, NEVER awkward separate cones!)
  const hs = profile.hairStyle;
  // Full rounded anime hair volume base
  b.ellipse(cx - 1, hy + 5, 12, 8, hr.mid);
  b.fillPolygon(
    [
      [cx - 12, hy + 14],
      [cx - 12, hy + 5],
      [cx - 6, hy + 1],
      [cx + 6, hy + 1],
      [cx + 11, hy + 6],
      [cx + 10, hy + 11],
      [cx - 9, hy + 11],
    ],
    hr.mid
  );
  // Left temple/sideburn hair framing back of face with rich shadow cluster
  b.fillPolygon(
    [
      [cx - 12, hy + 7],
      [cx - 6, hy + 7],
      [cx - 6, hy + 21],
      [cx - 11, hy + 19],
    ],
    hr.sh
  );

  // Iconic Swept Anime Hair Silhouette Variations
  if (
    hs === 'gojo' ||
    hs === 'naruto' ||
    hs === 'ichigo' ||
    hs === 'goku' ||
    hs === 'tanjiro' ||
    hs === 'killua' ||
    hs === 'spiky_shonen' ||
    hs === 'zoro' ||
    hs === 'sasuke' ||
    hs === 'guts' ||
    hs === 'sukuna'
  ) {
    // Cohesive multi-lock swept anime hair (like Asta/Ichigo in Ref Images 1 & 4!)
    const tall = hs === 'gojo' || hs === 'goku' || hs === 'naruto' ? 2 : 0;
    // Swept back-left locks
    b.fillPolygon([[cx - 10, hy + 12], [cx - 18, hy + 7], [cx - 12, hy + 4]], hr.sh);
    b.fillPolygon([[cx - 10, hy + 7], [cx - 19, hy - 1 - tall], [cx - 7, hy + 1]], hr.sh);
    // Upper crown dynamic jagged spikes angled organically
    b.fillPolygon([[cx - 8, hy + 3], [cx - 11, hy - 7 - tall], [cx - 2, hy]], hr.mid);
    b.fillPolygon([[cx - 4, hy + 2], [cx - 2, hy - 9 - tall], [cx + 4, hy]], hr.mid);
    b.fillPolygon([[cx + 1, hy + 2], [cx + 7, hy - 7 - tall], [cx + 9, hy + 3]], hr.mid);
    b.fillPolygon([[cx + 6, hy + 5], [cx + 14, hy - 1], [cx + 10, hy + 8]], hr.mid);
    // Goku / Sasuke extra rear swept spikes
    if (hs === 'goku' || hs === 'sasuke') {
      b.fillPolygon([[cx - 10, hy + 14], [cx - 21, hy + 12], [cx - 11, hy + 9]], hr.sh);
      b.fillPolygon([[cx - 9, hy + 9], [cx - 21, hy + 4], [cx - 9, hy + 5]], hr.mid);
    }
    if (profile.hairTipHex) {
      b.rect(cx - 12, hy - 6 - tall, 4, 3, tip);
      b.rect(cx - 4, hy - 8 - tall, 4, 3, tip);
      b.rect(cx + 5, hy - 6 - tall, 4, 3, tip);
    }
  } else if (hs === 'vegeta') {
    // Iconic sculpted Vegeta sweeping flame-crest hair + Widow's Peak!
    b.fillPolygon(
      [
        [cx - 12, hy + 10],
        [cx - 13, hy],
        [cx - 8, hy - 11],
        [cx - 1, hy - 15],
        [cx + 6, hy - 10],
        [cx + 11, hy],
        [cx + 10, hy + 9],
      ],
      hr.mid
    );
    b.fillPolygon([[cx - 7, hy - 6], [cx - 1, hy - 14], [cx + 5, hy - 6]], tip);
    b.fillPolygon([[cx - 2, hy + 7], [cx + 2, hy + 12], [cx + 5, hy + 7]], hr.mid); // Widow's peak!
  } else if (hs === 'luffy') {
    // Fluffy fiery-white Gear 5 cloud curls!
    b.ellipse(cx - 8, hy + 2, 7, 6, '#ffffff');
    b.ellipse(cx, hy - 2, 8, 6, '#ffffff');
    b.ellipse(cx + 8, hy + 2, 7, 5, '#f8fafc');
    b.ellipse(cx - 12, hy + 8, 5, 5, '#e2e8f0');
  } else if (hs === 'allmight') {
    // Twin huge golden V-tufts!
    b.fillTaperedCurve(cx - 3, hy + 2, cx - 9, hy - 7, cx - 12, hy - 14, 3.5, 1, '#fde047');
    b.fillTaperedCurve(cx + 5, hy + 2, cx + 10, hy - 7, cx + 14, hy - 14, 3.5, 1, '#fde047');
  } else if (hs === 'saber') {
    // Royal bun + blue ribbon + signature golden ahoge!
    b.ellipse(cx - 9, hy + 1, 5, 5, hr.mid);
    b.rect(cx - 12, hy + 3, 6, 2, '#1d4ed8');
    b.strokeQuadCurve(cx + 1, hy - 1, cx + 5, hy - 8, cx + 9, hy - 5, hr.hi, 2);
  } else if (hs === 'rengoku' || hs === 'wild_mane') {
    // Blazing jagged fire-lion hair (Mereoleona ref Image 1!)
    b.fillPolygon([[cx - 10, hy + 6], [cx - 18, hy - 5], [cx - 5, hy + 1]], hr.mid);
    b.fillPolygon([[cx - 5, hy + 2], [cx - 2, hy - 11], [cx + 5, hy]], hr.mid);
    b.fillPolygon([[cx + 2, hy + 2], [cx + 11, hy - 9], [cx + 10, hy + 4]], hr.mid);
    b.fillPolygon([[cx + 7, hy + 5], [cx + 16, hy - 2], [cx + 11, hy + 9]], tip);
    b.rect(cx - 16, hy - 5, 4, 3, tip);
    b.rect(cx - 3, hy - 10, 4, 3, tip);
    b.rect(cx + 8, hy - 8, 4, 3, tip);
  } else if (hs === 'gilgamesh' || hs === 'escanor') {
    // Swept-back golden royal spikes
    b.fillPolygon([[cx - 8, hy + 4], [cx - 16, hy - 6], [cx - 2, hy]], hr.mid);
    b.fillPolygon([[cx - 3, hy + 2], [cx - 6, hy - 10], [cx + 5, hy]], hr.hi);
    b.fillPolygon([[cx + 3, hy + 3], [cx + 8, hy - 6], [cx + 10, hy + 5]], hr.mid);
  } else if (hs === 'samurai_topknot') {
    b.fillTaperedCurve(cx - 4, hy + 1, cx - 12, hy - 7, cx - 17, hy - 4, 4, 1.5, hr.mid);
    b.rect(cx - 6, hy - 2, 4, 2, '#ef4444');
  } else if (hs === 'swept_noble' || hs === 'levi' || hs === 'mikasa' || hs === 'sleek_bob') {
    b.fillPolygon(
      [
        [cx - 12, hy + 14],
        [cx - 11, hy + 2],
        [cx + 10, hy + 2],
        [cx + 12, hy + 12],
        [cx + 8, hy + 12],
        [cx - 8, hy + 14],
      ],
      hr.mid
    );
  }

  // Crisp stepped front anime bangs overlapping forehead & internal hair strand shadows!
  b.fillPolygon([[cx - 9, hy + 7], [cx - 5, hy + 7], [cx - 7, hy + 14]], hr.mid);
  b.fillPolygon([[cx - 4, hy + 6], [cx + 2, hy + 6], [cx - 1, hy + 13]], hr.mid);
  b.fillPolygon([[cx + 3, hy + 6], [cx + 9, hy + 6], [cx + 7, hy + 13]], hr.mid);
  b.line(cx - 5, hy + 3, cx - 5, hy + 10, hr.sh, 1);
  b.line(cx + 2, hy + 3, cx + 3, hy + 10, hr.sh, 1);
  // Signature 32-bit Anime Pixel Hair Shine Band across crown!
  b.rect(cx - 7, hy + 3, 5, 2, hr.hi);
  b.rect(cx, hy + 2, 5, 2, hr.hi);
  b.set(cx - 5, hy + 3, '#ffffff');
  b.set(cx + 2, hy + 2, '#ffffff');

  // 4. Headgear (Crown, Demon Horns, Hollow Horn, Halo, Wizard Hat, Tiara, Headband!)
  const hg = profile.headgear;
  if (hg === 'crown') {
    if (hero.id === 'h_selena_eclipse') {
      // Selena's Iconic Crescent Moon Eclipse Crown!
      b.rect(cx - 7, hy - 1, 14, 3, '#ffd166');
      b.ellipse(cx, hy - 6, 5, 5, '#ffd166', false);
      b.ellipse(cx + 2, hy - 7, 4, 4, '#311b52', false);
      b.set(cx - 2, hy - 7, '#ffffff');
    } else {
      // Iconic vertical-spired RPG Crown (Yuno/Saber Crown ref Image 1!)
      b.rect(cx - 7, hy - 1, 14, 3, '#ffd166');
      b.rect(cx - 7, hy - 6, 2, 5, '#fef08a');
      b.rect(cx - 2, hy - 8, 2, 7, '#ffffff');
      b.rect(cx + 2, hy - 8, 2, 7, '#ffffff');
      b.rect(cx + 5, hy - 6, 2, 5, '#fef08a');
      b.set(cx, hy, '#38bdf8');
    }
  } else if (hg === 'demon_horns') {
    // Curved striped Demon Horns (Asta ref Image 1!)
    b.fillTaperedCurve(cx - 6, hy + 2, cx - 12, hy - 7, cx - 8, hy - 13, 3.2, 1, '#e2e8f0');
    b.fillTaperedCurve(cx + 5, hy + 2, cx + 11, hy - 7, cx + 14, hy - 12, 3.2, 1, '#e2e8f0');
    b.set(cx - 9, hy - 5, '#64748b');
    b.set(cx + 9, hy - 5, '#64748b');
  } else if (hg === 'hollow_horn') {
    // Ichigo's sweeping single white Hollow Horn!
    b.fillTaperedCurve(cx + 3, hy + 2, cx + 11, hy - 4, cx + 16, hy - 12, 3.5, 1, '#f8fafc');
    b.line(cx + 6, hy - 1, cx + 12, hy - 7, '#ef4444', 1);
  } else if (hg === 'halo') {
    const hCol = hero.id === 'h_leg_sylvia' ? '#ef4444' : '#ffd166';
    b.strokePolygon(
      [
        [cx - 9, hy - 7],
        [cx + 9, hy - 7],
        [cx + 11, hy - 5],
        [cx + 9, hy - 3],
        [cx - 9, hy - 3],
        [cx - 11, hy - 5],
      ],
      hCol
    );
    b.line(cx - 6, hy - 7, cx + 6, hy - 7, '#ffffff', 1);
  } else if (hg === 'wizard_hat') {
    const wc = makeRamp(hero.appearance.armorPrimary);
    b.fillPolygon([[cx - 15, hy + 4], [cx + 15, hy + 4], [cx + 11, hy + 7], [cx - 11, hy + 7]], wc.sh);
    b.fillPolygon([[cx - 10, hy + 4], [cx - 2, hy - 14], [cx + 9, hy + 4]], wc.mid);
    b.rect(cx - 9, hy + 2, 18, 2, '#ffd166');
  } else if (hg === 'tiara') {
    b.rect(cx - 7, hy + 4, 14, 2, '#ffd166');
    b.tri(cx - 3, hy + 4, cx, hy - 1, cx + 3, hy + 4, '#ffd166');
    b.set(cx, hy + 2, hero.appearance.auraColor);
  } else if (hg === 'headband') {
    b.rect(cx - 10, hy + 7, 20, 3, '#1e293b');
    b.rect(cx - 2, hy + 7, 8, 3, '#cbd5e1');
    b.set(cx + 1, hy + 8, '#475569');
  } else if (hg === 'knight_plume') {
    b.fillTaperedCurve(cx - 2, hy, cx - 10, hy - 9, cx - 17, hy - 6, 3.5, 1.5, hero.appearance.trim);
    b.rect(cx - 10, hy + 2, 20, 4, '#cbd5e1');
  } else if (hg === 'samurai_crest') {
    b.line(cx, hy + 4, cx - 9, hy - 5, '#ffd166', 2);
    b.line(cx, hy + 4, cx + 9, hy - 5, '#ffd166', 2);
    b.rect(cx - 2, hy + 2, 4, 4, '#ef4444');
  } else if (hg === 'fox_ears') {
    // Naruto Baryon Mode blazing fox-ear chakra tufts!
    b.tri(cx - 8, hy + 2, cx - 12, hy - 10, cx - 2, hy + 1, '#ea580c');
    b.tri(cx + 2, hy + 2, cx + 9, hy - 10, cx + 10, hy + 2, '#ea580c');
    b.set(cx - 9, hy - 4, '#fde047');
    b.set(cx + 7, hy - 4, '#fde047');
  }

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 7: FRONT ARM & OVERSIZED 32-BIT ANIME RPG WEAPON (BLACK OUTLINED)
// ============================================================================

function paintFrontArmAndWeapon(
  target: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  weaponShape: string,
  weaponPrimary: string,
  weaponAccent: string,
  ty: number,
  pose: HeroPose
): void {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const cx = 46 + (pose === 'attack' ? 3 : 0);
  const atk = pose === 'attack';
  const ar = makeRamp(hero.appearance.armorPrimary);
  const wp = makeRamp(weaponPrimary);
  const wa = makeRamp(weaponAccent);
  const aura = profile.accentHex ?? hero.appearance.auraColor;
  const skinMid = profile.skinHex ?? '#ffd7ba';

  const sleeveCol =
    profile.outfitStyle === 'goku_gi' ||
    profile.outfitStyle === 'luffy_g5' ||
    profile.outfitStyle === 'killua_shirt'
      ? skinMid
      : profile.outfitStyle === 'akatsuki' || profile.outfitStyle === 'kirito_coat'
        ? '#14131f'
        : ar.mid;

  // Front hand coordinates
  const hx = atk ? cx + 19 : cx + 14;
  const hy = atk ? ty + 8 : ty + 12;

  // Front arm connecting shoulder to hand
  b.line(cx + 7, ty + 4, cx + 11, ty + 9, sleeveCol, 5);
  b.line(cx + 11, ty + 9, hx, hy, sleeveCol, 4);
  b.ellipse(hx, hy, 3, 3, skinMid);

  const sw = profile.specialWeapon;

  if (sw === 'hollow_purple') {
    // Gojo's Crackling Hollow Purple Sphere!
    const ox = hx + 9;
    const oy = hy - 6;
    b.ellipse(ox, oy, 11, 11, '#7e22ce');
    b.ellipse(ox, oy, 8, 8, '#d946ef', false);
    b.ellipse(ox, oy, 4, 4, '#ffffff', false);
    b.drawLightning(
      [
        [ox - 10, oy - 8],
        [ox, oy],
        [ox + 11, oy + 7],
      ],
      '#38bdf8',
      '#ffffff',
      1
    );
  } else if (sw === 'rasengan') {
    // Naruto's Spinning Cyan Rasenshuriken!
    const ox = hx + 8;
    const oy = hy - 5;
    b.fillPolygon([[ox - 13, oy - 2], [ox + 13, oy - 2], [ox + 13, oy + 2], [ox - 13, oy + 2]], '#bae6fd');
    b.fillPolygon([[ox - 2, oy - 13], [ox + 2, oy - 13], [ox + 2, oy + 13], [ox - 2, oy + 13]], '#bae6fd');
    b.ellipse(ox, oy, 6, 6, '#38bdf8');
    b.ellipse(ox, oy, 3, 3, '#ffffff', false);
  } else if (sw === 'zangetsu') {
    // Ichigo's Massive Black & Silver Zangetsu Cleaver!
    b.line(hx - 4, hy + 4, hx + 4, hy - 4, '#f8fafc', 3); // Cloth-wrapped hilt
    b.fillPolygon(
      [
        [hx + 2, hy - 2],
        [hx + 24, hy - 34],
        [hx + 30, hy - 28],
        [hx + 10, hy + 2],
      ],
      '#18181b'
    );
    b.line(hx + 8, hy + 1, hx + 29, hy - 29, '#e2e8f0', 2);
    b.line(hx + 10, hy, hx + 30, hy - 28, '#ffffff', 1);
  } else if (sw === 'dragonslayer') {
    // Guts' Colossal Iron Slab Dragonslayer Greatsword!
    b.line(hx - 5, hy + 5, hx + 3, hy - 3, '#78350f', 3);
    b.rect(hx, hy - 6, 6, 6, '#475569');
    b.fillPolygon(
      [
        [hx + 2, hy - 4],
        [hx + 24, hy - 36],
        [hx + 31, hy - 33],
        [hx + 11, hy + 2],
      ],
      '#334155'
    );
    b.line(hx + 4, hy - 3, hx + 25, hy - 34, '#cbd5e1', 2);
    b.line(hx + 10, hy + 1, hx + 30, hy - 32, '#94a3b8', 2);
  } else if (sw === 'excalibur') {
    // Saber / Gilgamesh Radiant Golden Excalibur!
    b.line(hx - 4, hy + 4, hx + 3, hy - 3, '#1d4ed8', 3);
    b.line(hx - 2, hy - 6, hx + 8, hy + 2, '#facc15', 3);
    b.fillPolygon(
      [
        [hx + 3, hy - 3],
        [hx + 24, hy - 32],
        [hx + 27, hy - 28],
        [hx + 8, hy],
      ],
      '#fde047'
    );
    b.line(hx + 5, hy - 2, hx + 25, hy - 30, '#ffffff', 2);
  } else if (sw === 'totsuka_blade') {
    // Itachi's Blazing Ethereal Crimson Flame Sword!
    b.fillPolygon(
      [
        [hx + 1, hy - 2],
        [hx + 26, hy - 30],
        [hx + 30, hy - 22],
        [hx + 7, hy + 3],
      ],
      '#dc2626'
    );
    b.line(hx + 3, hy - 1, hx + 27, hy - 26, '#f97316', 3);
    b.line(hx + 5, hy - 2, hx + 26, hy - 26, '#fef08a', 1);
  } else if (sw === 'triple_katana') {
    // Zoro's Three-Sword Style! Main green-aura katana + mouth katana + offhand katana
    b.line(hx - 4, hy + 4, hx + 2, hy - 2, '#18181b', 3);
    b.rect(hx + 1, hy - 3, 3, 3, '#facc15');
    b.line(hx + 3, hy - 3, hx + 27, hy - 28, '#22c55e', 4);
    b.line(hx + 3, hy - 3, hx + 27, hy - 28, '#e2e8f0', 2);
    b.line(hx + 4, hy - 4, hx + 27, hy - 28, '#ffffff', 1);
    // Horizontal Wado Ichimonji gripped in mouth!
    b.line(cx - 12, ty - 5, cx + 24, ty - 7, '#f8fafc', 2);
    b.rect(cx - 14, ty - 6, 5, 3, '#ffffff');
  } else if (sw === 'flame_katana' || sw === 'water_katana') {
    const trail = sw === 'flame_katana' ? '#f97316' : '#38bdf8';
    const core = sw === 'flame_katana' ? '#fef08a' : '#e0f2fe';
    b.line(hx - 4, hy + 4, hx + 2, hy - 2, '#18181b', 3);
    b.rect(hx, hy - 4, 4, 4, '#facc15');
    b.line(hx + 3, hy - 3, hx + 26, hy - 28, trail, 5);
    b.line(hx + 3, hy - 3, hx + 25, hy - 27, '#cbd5e1', 2);
    b.line(hx + 4, hy - 4, hx + 26, hy - 28, core, 1);
  } else if (sw === 'eclipse_blade') {
    // Selena's Twin Sun-Moon Eclipse Greatsword!
    b.line(hx - 4, hy + 4, hx + 2, hy - 2, '#4c1d95', 3);
    b.line(hx - 2, hy - 6, hx + 8, hy + 2, '#ffd166', 3);
    b.fillPolygon(
      [
        [hx + 2, hy - 3],
        [hx + 25, hy - 33],
        [hx + 29, hy - 26],
        [hx + 8, hy + 1],
      ],
      '#a855f7'
    );
    b.line(hx + 4, hy - 2, hx + 26, hy - 30, '#ffd166', 2);
    b.line(hx + 6, hy - 3, hx + 26, hy - 30, '#ffffff', 1);
  } else if (sw === 'rhitta_axe') {
    // Escanor's Ornate Golden Rhitta Sun Axe!
    b.line(hx - 4, hy + 12, hx + 14, hy - 24, '#a16207', 3);
    b.fillPolygon(
      [
        [hx + 9, hy - 16],
        [hx + 24, hy - 26],
        [hx + 27, hy - 10],
        [hx + 14, hy - 6],
      ],
      '#facc15'
    );
    b.line(hx + 23, hy - 25, hx + 26, hy - 11, '#ffffff', 2);
    b.ellipse(hx + 16, hy - 15, 3, 3, '#ef4444');
  } else if (sw === 'wind_halberd') {
    // Iconic Tall Fantasy Halberd (Yuno Wind Halberd ref Image 1!)
    b.line(hx + 2, hy + 22, hx + 10, hy - 36, '#e2e8f0', 3);
    b.line(hx + 2, hy + 22, hx + 10, hy - 36, '#ffffff', 1);
    b.ellipse(hx + 8, hy - 14, 4, 4, aura);
    b.fillPolygon(
      [
        [hx + 9, hy - 28],
        [hx + 23, hy - 32],
        [hx + 25, hy - 18],
        [hx + 11, hy - 18],
      ],
      aura
    );
    b.line(hx + 22, hy - 31, hx + 24, hy - 19, '#ffffff', 2);
    b.tri(hx + 7, hy - 32, hx + 10, hy - 42, hx + 13, hy - 32, '#ffffff');
  } else if (sw === 'frieren_staff') {
    // Frieren's Tall Golden Crescent Staff + Red Crystal Orb!
    b.line(hx - 2, hy + 22, hx + 12, hy - 26, '#ca8a04', 3);
    b.line(hx - 1, hy + 21, hx + 13, hy - 26, '#fde047', 1);
    b.ellipse(hx + 13, hy - 29, 6, 6, '#facc15');
    b.ellipse(hx + 13, hy - 29, 4, 4, '#dc2626', false);
    b.set(hx + 12, hy - 31, '#ffffff');
  } else if (sw === 'chainsaw_arms') {
    // Denji's Metallic Toothed Chainsaw Blade extending from forearm!
    b.fillPolygon(
      [
        [hx, hy - 2],
        [hx + 26, hy - 14],
        [hx + 28, hy - 8],
        [hx + 2, hy + 4],
      ],
      '#94a3b8'
    );
    b.line(hx + 2, hy - 1, hx + 26, hy - 12, '#ffffff', 1);
    b.line(hx + 4, hy + 2, hx + 25, hy - 8, '#dc2626', 1);
  } else if (sw === 'dual_blades') {
    b.line(hx - 3, hy + 3, hx + 2, hy - 2, '#18181b', 3);
    b.line(hx + 2, hy - 2, hx + 24, hy - 24, '#1e293b', 4);
    b.line(hx + 3, hy - 3, hx + 24, hy - 24, '#e2e8f0', 2);
    b.line(hx + 4, hy - 4, hx + 24, hy - 24, '#ffffff', 1);
  } else if (sw === 'rapier') {
    b.ellipse(hx + 2, hy - 2, 4, 4, '#cbd5e1');
    b.line(hx + 3, hy - 3, hx + 28, hy - 22, '#e0f2fe', 2);
    b.line(hx + 4, hy - 4, hx + 28, hy - 22, '#ffffff', 1);
  } else if (
    sw === 'luffy_fist' ||
    sw === 'hakai_fists' ||
    sw === 'ki_fists' ||
    sw === 'godspeed_claws' ||
    sw === 'smash_fist'
  ) {
    // Dynamic Glowing Energy / Flame / Lightning Fist (Mereoleona ref Image 1!)
    const fCol =
      sw === 'hakai_fists'
        ? '#9333ea'
        : sw === 'ki_fists' || sw === 'godspeed_claws'
          ? '#38bdf8'
          : '#facc15';
    const fx = hx + 5;
    const fy = hy - 2;
    b.drawPixelFlame(fx, fy + 4, 15, 16, fCol, shadeColor(fCol, 0.35), '#ffffff', 3);
    b.ellipse(fx, fy, 5, 5, sw === 'luffy_fist' ? '#ffffff' : skinMid);
    b.ellipse(fx, fy, 2.5, 2.5, '#ffffff', false);
  } else if (weaponShape === 'greatsword' || weaponShape === 'dragonblade') {
    b.line(hx - 4, hy + 4, hx + 3, hy - 3, wa.mid, 3);
    b.line(hx - 2, hy - 6, hx + 8, hy + 2, '#ffd166', 3);
    b.fillPolygon(
      [
        [hx + 2, hy - 3],
        [hx + 23, hy - 32],
        [hx + 28, hy - 26],
        [hx + 8, hy + 1],
      ],
      wp.mid
    );
    b.line(hx + 4, hy - 2, hx + 24, hy - 30, '#ffffff', 2);
    b.line(hx + 6, hy - 2, hx + 22, hy - 24, aura, 1);
  } else if (weaponShape === 'katana') {
    b.line(hx - 4, hy + 4, hx + 2, hy - 2, '#18181b', 3);
    b.rect(hx, hy - 4, 4, 4, '#ffd166');
    b.line(hx + 3, hy - 3, hx + 25, hy - 27, wp.mid, 3);
    b.line(hx + 4, hy - 4, hx + 25, hy - 27, '#ffffff', 1);
  } else if (weaponShape === 'scythe') {
    b.line(hx - 4, hy + 20, hx + 12, hy - 24, '#475569', 3);
    b.fillPolygon(
      [
        [hx + 11, hy - 24],
        [hx - 6, hy - 30],
        [hx - 12, hy - 18],
        [hx + 2, hy - 22],
      ],
      wp.mid
    );
    b.line(hx - 11, hy - 18, hx - 6, hy - 29, aura, 2);
    b.line(hx - 6, hy - 29, hx + 11, hy - 24, '#ffffff', 1);
  } else if (weaponShape === 'spear') {
    b.line(hx - 6, hy + 18, hx + 16, hy - 26, '#78350f', 3);
    b.fillPolygon(
      [
        [hx + 12, hy - 20],
        [hx + 22, hy - 34],
        [hx + 19, hy - 18],
      ],
      wp.mid
    );
    b.line(hx + 14, hy - 21, hx + 22, hy - 34, '#ffffff', 1);
  } else if (weaponShape === 'axe') {
    b.line(hx - 3, hy + 12, hx + 12, hy - 22, '#78350f', 3);
    b.fillPolygon(
      [
        [hx + 8, hy - 16],
        [hx + 22, hy - 24],
        [hx + 24, hy - 10],
        [hx + 11, hy - 8],
      ],
      wp.mid
    );
    b.line(hx + 21, hy - 23, hx + 23, hy - 11, '#ffffff', 2);
  } else if (weaponShape === 'bow') {
    b.strokeQuadCurve(hx + 2, hy - 22, hx + 18, hy - 2, hx + 2, hy + 18, wp.mid, 3);
    b.line(hx + 2, hy - 20, hx + 2, hy + 16, '#e2e8f0', 1);
    b.line(hx - 2, hy - 2, hx + 22, hy - 2, aura, 2);
    b.tri(hx + 19, hy - 5, hx + 25, hy - 2, hx + 19, hy + 1, '#ffffff');
  } else if (weaponShape === 'staff' || weaponShape === 'wand') {
    const isStaff = weaponShape === 'staff';
    b.line(hx - 2, hy + (isStaff ? 20 : 6), hx + 10, hy - (isStaff ? 24 : 16), '#78350f', 3);
    const gx = hx + 11;
    const gy = hy - (isStaff ? 27 : 18);
    b.ellipse(gx, gy, 5.5, 5.5, aura);
    b.ellipse(gx, gy, 3, 3, '#ffffff', false);
  } else {
    // Classic Anime RPG Broadsword!
    b.line(hx - 4, hy + 4, hx + 2, hy - 2, '#78350f', 3);
    b.line(hx - 1, hy - 5, hx + 6, hy + 2, '#ffd166', 3);
    b.fillPolygon(
      [
        [hx + 2, hy - 2],
        [hx + 20, hy - 24],
        [hx + 24, hy - 20],
        [hx + 6, hy + 1],
      ],
      wp.mid
    );
    b.line(hx + 4, hy - 2, hx + 22, hy - 22, '#ffffff', 2);
  }

  // Crisp pixel slash arc during attack pose!
  if (atk) {
    b.drawSwirlArc(cx + 18, ty + 2, 22, 26, -1.2, 0.9, 3, aura, '#ffffff');
  }

  target.stampOutlined(b, INK);
}

// ============================================================================
// LAYER 8: FOREGROUND ELEMENTAL SPARKLES & RARITY POLISH
// ============================================================================

function paintForegroundEffects(
  b: PixelBuffer,
  hero: HeroDef,
  profile: AnimeRpgProfile,
  visualTier: number,
  pose: HeroPose
): void {
  const rarity = hero.rarity;
  const shift = pose === 'idle1' ? 2 : pose === 'attack' ? -2 : 0;
  const aura = profile.accentHex ?? hero.appearance.auraColor;

  // Ground shadow directly under boots (pure crisp pixel art, never overwrites hero!)
  for (let y = 83; y <= 87; y += 1) {
    for (let x = 28; x <= 66; x += 1) {
      if (b.get(x, y) !== null) continue;
      const nx = (x - 47) / 18;
      const ny = (y - 85) / 2.4;
      if (nx * nx + ny * ny <= 1.0) {
        if ((x + y) % 2 === 0 || nx * nx + ny * ny < 0.6) {
          b.set(x, y, '#0c0814');
        }
      }
    }
  }

  // Rarity Ground Rune Glint for SSR / UR / UR+
  if (rarity === 'legendary' || rarity === 'mythic' || rarity === 'secret' || visualTier >= 3) {
    const ringCol = rarity === 'secret' ? '#00f5d4' : aura;
    for (let x = 24; x <= 70; x += 2) {
      if (b.get(x, 86) === null && Math.abs(x - 47) > 12) {
        b.set(x, 86, ringCol);
      }
    }
  }

  // Crisp 4-point Pixel RPG Sparkle Stars (matching Reference Image 1 & 3!)
  if (rarity === 'rare') {
    b.drawSparkle(20, 26 + shift, 2, '#ffffff', aura);
    b.drawSparkle(74, 34 - shift, 2, '#ffffff', aura);
  } else if (rarity === 'epic') {
    b.drawSparkle(18, 22 + shift, 3, '#ffffff', aura, INK);
    b.drawSparkle(78, 28 - shift, 2, '#ffffff', aura, INK);
    b.drawSparkle(22, 68 - shift, 2, '#ffffff', aura);
  } else if (rarity === 'legendary') {
    b.drawSparkle(16, 20 + shift, 3, '#ffffff', '#ffd166', INK);
    b.drawSparkle(80, 22 - shift, 3, '#ffffff', aura, INK);
    b.drawSparkle(18, 70 - shift, 2, '#ffffff', aura, INK);
    b.drawSparkle(78, 66 + shift, 2, '#ffffff', '#ffd166');
  } else if (rarity === 'mythic') {
    b.drawSparkle(14, 18 + shift, 4, '#ffffff', '#ffd166', INK);
    b.drawSparkle(82, 20 - shift, 3, '#ffffff', aura, INK);
    b.drawSparkle(24, 14 - shift, 2, '#ffffff', '#ffffff', INK);
    b.drawSparkle(14, 68 - shift, 3, '#ffffff', aura, INK);
    b.drawSparkle(80, 68 + shift, 3, '#ffffff', '#ffd166', INK);
  } else if (rarity === 'secret') {
    // Secret 0.05% Prismatic + Element Starburst!
    b.drawSparkle(14, 16 + shift, 4, '#ffffff', '#00f5d4', INK);
    b.drawSparkle(82, 18 - shift, 4, '#ffffff', aura, INK);
    b.drawSparkle(26, 12 - shift, 3, '#ffffff', '#ffd166', INK);
    b.drawSparkle(70, 14 + shift, 2, '#ffffff', '#00f5d4', INK);
    b.drawSparkle(14, 68 - shift, 3, '#ffffff', aura, INK);
    b.drawSparkle(82, 66 + shift, 3, '#ffffff', '#00f5d4', INK);
  }
}

// ============================================================================
// MASTER 96x96 FULL-BODY ANIME PIXEL RPG BUILDER
// ============================================================================

export function buildAnimeFullBodySprite96(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): PixelBuffer {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const hero = HERO_MAP[heroId];
  if (!hero) return b;

  const profile = getProfile(hero);
  const wpnId = equipped?.weapon ?? null;
  const wpnGear = wpnId ? GEAR_MAP[wpnId] : null;
  const wingsGear = equipped?.wings ? GEAR_MAP[equipped.wings] : null;

  const weaponShape = wpnGear?.shape ?? hero.appearance.weaponShape;
  const weaponPrimary = wpnGear?.palette.primary ?? '#cbd5e1';
  const weaponAccent = wpnGear?.palette.accent ?? hero.appearance.trim;

  const bob = pose === 'idle1' ? 1 : 0;
  const hy = 23 + bob;
  const ty = 46 + bob;

  // 1. Back Elemental Energy & Rarity Vortex
  paintBackAura(b, hero, profile, visualTier, pose);

  // 2. Back Wings, Billowing Capes, Tails & Floating Grimoire / Companion
  paintBackFeature(b, hero, profile, wingsGear?.shape ?? null, pose);

  // 3. Back Flowing Hair
  paintBackHair(b, profile, hy, bob);

  // 4. Back Arm & Offhand Shield / Second Blade / Energy Fist
  paintBackArmAndOffhand(b, hero, profile, ty, pose);

  // 5. Compact 3/4 Stance Legs & Chunky RPG Boots
  paintLegsAndBoots(b, hero, profile, pose);

  // 6. Detailed Torso, Fantasy Armor, Haori, Fur Mantle & Belt
  paintTorsoAndOutfit(b, hero, profile, ty, pose);

  // 7. Expressive 3/4 Anime Head, Jewel Pixel Eyes, Iconic Hair & Headgear
  paintHeadAndHair(b, hero, profile, hy, visualTier, pose);

  // 8. Front Arm & Oversized Fantasy / Anime Weapon
  paintFrontArmAndWeapon(b, hero, profile, weaponShape, weaponPrimary, weaponAccent, ty, pose);

  // 9. Ground Shadow, Rarity Rune Glint & Crisp 4-Point Pixel Sparkles
  paintForegroundEffects(b, hero, profile, visualTier, pose);

  return b;
}

/**
 * Framed 96x96 Compact Full-Body Card Sprite (for Gacha Banners, 10x Cards, Roster, Codex, HUD).
 * NEVER a bust-up portrait! Renders the full-body 96x96 Anime Pixel RPG hero on a crisp pixel-art stage!
 */
export function buildAnimeCardSprite96(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): PixelBuffer {
  const b = new PixelBuffer(SPRITE_W, SPRITE_H);
  const hero = HERO_MAP[heroId];
  if (!hero) return b;

  const aura = makeRamp(hero.appearance.auraColor);
  const bgTop =
    hero.rarity === 'secret'
      ? '#0a1c2e'
      : hero.rarity === 'mythic'
        ? '#240f36'
        : hero.rarity === 'legendary'
          ? '#2b1b0e'
          : hero.rarity === 'epic'
            ? '#1d1236'
            : hero.rarity === 'rare'
              ? '#112138'
              : '#181a28';
  const bgBot = shadeColor(bgTop, -0.35);

  // Clean crisp pixel-RPG twilight sky & tiled floor stage (strict integer pixels, zero blur!)
  for (let y = 0; y < SPRITE_H; y += 1) {
    for (let x = 0; x < SPRITE_W; x += 1) {
      if (y >= 78) {
        const tile = (Math.floor(x / 8) + Math.floor(y / 6)) % 2 === 0;
        b.set(x, y, y === 78 ? aura.sh : tile ? bgBot : '#0e0b1a');
      } else if (y >= 54) {
        const dither = (x + y) % 2 === 0;
        b.set(x, y, dither && y > 66 ? aura.deep : bgTop);
      } else {
        b.set(x, y, bgTop);
      }
    }
  }

  // Subtle crisp pixel stars in top sky for Epic+
  if (hero.rarity !== 'common') {
    b.set(10, 10, '#ffffff');
    b.set(84, 12, aura.hi);
    b.set(76, 22, '#ffffff');
    b.set(14, 30, aura.mid);
  }

  // Stamp the full-body 96x96 Anime Pixel RPG character right on the stage!
  const sprite = buildAnimeFullBodySprite96(heroId, visualTier, equipped, pose);
  b.stamp(sprite, 0, 0);
  return b;
}

// ============================================================================
// CACHED CANVAS & TRANSPARENT PNG ACCESSORS (100% COMPATIBLE EXPORTS!)
// ============================================================================

export function getAnimePortraitCanvas(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): HTMLCanvasElement {
  const wpnId = equipped?.weapon ?? 'def';
  const key = `card96_${heroId}_t${visualTier}_w${wpnId}_${pose}`;
  const existing = cardCanvasCache.get(key);
  if (existing) return existing;
  if (cardCanvasCache.size > 400) cardCanvasCache.clear();
  const canvas = buildAnimeCardSprite96(heroId, visualTier, equipped, pose).toCanvas();
  cardCanvasCache.set(key, canvas);
  return canvas;
}

export function getAnimePortraitPngUrl(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): string {
  const wpnId = equipped?.weapon ?? 'def';
  const key = `card96png_${heroId}_t${visualTier}_w${wpnId}_${pose}`;
  const existing = cardPngCache.get(key);
  if (existing) return existing;
  if (cardPngCache.size > 400) cardPngCache.clear();
  const url = getAnimePortraitCanvas(heroId, visualTier, equipped, pose).toDataURL('image/png');
  cardPngCache.set(key, url);
  return url;
}

export function getAnimeFullBodyCanvas(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): HTMLCanvasElement {
  const wpnId = equipped?.weapon ?? 'def';
  const wingId = equipped?.wings ?? 'def';
  const key = `fb96_${heroId}_t${visualTier}_w${wpnId}_g${wingId}_${pose}`;
  const existing = fullBodyCanvasCache.get(key);
  if (existing) return existing;
  if (fullBodyCanvasCache.size > 450) fullBodyCanvasCache.clear();
  const canvas = buildAnimeFullBodySprite96(heroId, visualTier, equipped, pose).toCanvas();
  fullBodyCanvasCache.set(key, canvas);
  return canvas;
}

export function getAnimeFullBodyPngUrl(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): string {
  const wpnId = equipped?.weapon ?? 'def';
  const wingId = equipped?.wings ?? 'def';
  const key = `fb96png_${heroId}_t${visualTier}_w${wpnId}_g${wingId}_${pose}`;
  const existing = fullBodyPngCache.get(key);
  if (existing) return existing;
  if (fullBodyPngCache.size > 450) fullBodyPngCache.clear();
  const url = getAnimeFullBodyCanvas(heroId, visualTier, equipped, pose).toDataURL('image/png');
  fullBodyPngCache.set(key, url);
  return url;
}
