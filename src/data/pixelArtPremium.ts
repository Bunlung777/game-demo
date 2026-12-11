import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import {
  BACK_ANGEL_WINGS,
  BACK_DEMON_WINGS,
  BACK_LION_CAPE,
  BASE_HEAD_34,
  BASE_HEAD_GRIN,
  BODY_DEMON_ARMOR,
  BODY_FLAME_BRAWLER,
  BODY_ROYAL_COAT,
  BODY_SHONEN_FIGHTER,
  HAIR_ASTA_SPIKY,
  HAIR_HIGH_PONYTAIL,
  HAIR_LONG_MAIDEN,
  HAIR_LUFFY_CLOUD,
  HAIR_MEREO_FLAME,
  HAIR_SABER_NOBLE,
  HAIR_SLEEK_COOL,
  HAIR_TWINTAILS,
  HAIR_VEGETA_CREST,
  HAIR_YUNO_WIND,
  HEADGEAR_CROWN,
  HEADGEAR_DEMON_HORNS,
  PROP_GRIMOIRE,
  renderBuffer2xCanvas,
  stampAsciiSprite,
  WEAPON_AXE,
  WEAPON_BOW,
  WEAPON_GREATSWORD,
  WEAPON_HALBERD,
  WEAPON_KATANA,
  WEAPON_SCYTHE,
  WEAPON_STAFF,
  type BaseArchetype,
  type HairTemplateId,
  type SpritePaletteMap,
} from './pixelBaseTemplates';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearSlot, HeroDef, HeroElement } from '../types/game';

/**
 * 32-BIT ANIME PIXEL RPG ENGINE (64x64 Hand-Pixeled Base -> 128x128 Native 2x Integer PNG!)
 *
 * Uses authentic pixel-by-pixel hand-crafted base templates modeled directly on
 * Anime Pixel Legends (Yuno, Asta, Mereoleona) as the unified artistic base for ALL 100 heroes:
 * - Zero procedural polygon jaggies, zero anti-aliasing, zero smooth gradients
 * - Crisp 1px logical (= 2px native 128x128) pure-black pixel outlines & internal seam lineart
 * - Consistent scale, ground alignment & pixel density across Battle Arena, Gacha, Codex & Cutscenes
 * - Compact full-body RPG sprites everywhere (NEVER bust-up portraits!)
 */

const LOGICAL_SIZE = 64;
export const SPRITE_W = 128;
export const SPRITE_H = 128;
export const PORTRAIT_W = SPRITE_W;
export const PORTRAIT_H = SPRITE_H;
export const FULLBODY_W = SPRITE_W;
export const FULLBODY_H = SPRITE_H;

export type HeroPose = 'idle0' | 'idle1' | 'attack';

const INK = '#0b0712';

const cardCanvasCache = new Map<string, HTMLCanvasElement>();
const cardPngCache = new Map<string, string>();
const fullBodyCanvasCache = new Map<string, HTMLCanvasElement>();
const fullBodyPngCache = new Map<string, string>();

type BackProp =
  | 'none'
  | 'angel_wings'
  | 'demon_wings'
  | 'lion_cape'
  | 'fire_wings'
  | 'nine_tails'
  | 'cloud_scarf'
  | 'susanoo_ribs'
  | 'gate_babylon'
  | 'cruel_sun'
  | 'slime_buddy'
  | 'ice_crystals'
  | 'dark_chains';

type HeadAccessory =
  | 'none'
  | 'crown'
  | 'crescent_crown'
  | 'demon_horns'
  | 'hollow_horn'
  | 'halo'
  | 'wizard_hat'
  | 'tiara'
  | 'headband'
  | 'elf_ears'
  | 'fox_ears'
  | 'allmight_tufts';

type FaceOverlay =
  | 'none'
  | 'grin'
  | 'gojo_blindfold'
  | 'gojo_eyes'
  | 'sharingan'
  | 'tanjiro_scar'
  | 'zoro_scar'
  | 'sukuna_marks'
  | 'bamboo_muzzle'
  | 'chainsaw_head'
  | 'shinobi_mask'
  | 'ringed_eyes';

type WeaponMode =
  | 'auto'
  | 'halberd'
  | 'greatsword'
  | 'katana'
  | 'triple_katana'
  | 'dual_blades'
  | 'staff'
  | 'frieren_staff'
  | 'axe'
  | 'scythe'
  | 'bow'
  | 'flaming_fists'
  | 'lightning_fists'
  | 'void_fists'
  | 'hollow_purple'
  | 'rasenshuriken'
  | 'chainsaw_arms'
  | 'excalibur'
  | 'totsuka_flame'
  | 'shield_sword';

type AuraStyle =
  | 'none'
  | 'wind_spiral'
  | 'demon_black_red'
  | 'fire_roar'
  | 'thunder_cyan'
  | 'ice_crystal'
  | 'holy_gold'
  | 'void_purple'
  | 'sakura';

interface HeroSpriteRecipe {
  archetype: BaseArchetype;
  hair: HairTemplateId;
  backProp: BackProp;
  hasGrimoire?: boolean;
  headAccessory: HeadAccessory;
  faceOverlay: FaceOverlay;
  weaponMode: WeaponMode;
  aura: AuraStyle;
  outfitPattern?: 'none' | 'tanjiro_check' | 'giyu_split' | 'akatsuki_cloud' | 'nezuko_obi' | 'luffy_scar';
  hairHex: string;
  hairTipHex?: string;
  eyeHex: string;
  skinHex?: string;
  outfitHex: string;
  pantsHex?: string;
  trimHex: string;
  furHex?: string;
  capeHex: string;
  metalHex?: string;
  auraHex: string;
}

function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ELEMENT_AURA_MAP: Record<HeroElement, AuraStyle> = {
  fire: 'fire_roar',
  ice: 'ice_crystal',
  light: 'holy_gold',
  shadow: 'demon_black_red',
  storm: 'thunder_cyan',
};

const BESPOKE_RECIPES: Record<string, HeroSpriteRecipe> = {
  // ======================== 5 SECRET (0.05% UR+) ========================
  h_sec_aether: {
    archetype: 'shonen_fighter',
    hair: 'asta_spiky',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'gojo_eyes',
    weaponMode: 'hollow_purple',
    aura: 'void_purple',
    hairHex: '#f1f5f9',
    hairTipHex: '#cbd5e1',
    eyeHex: '#38bdf8',
    outfitHex: '#172554',
    pantsHex: '#0f172a',
    trimHex: '#fde047',
    capeHex: '#1e3a8a',
    auraHex: '#a855f7',
  },
  h_sec_nyx: {
    archetype: 'royal_coat',
    hair: 'sleek_cool',
    backProp: 'susanoo_ribs',
    headAccessory: 'headband',
    faceOverlay: 'sharingan',
    weaponMode: 'totsuka_flame',
    aura: 'fire_roar',
    outfitPattern: 'akatsuki_cloud',
    hairHex: '#1d1b28',
    eyeHex: '#ef4444',
    outfitHex: '#161420',
    pantsHex: '#100e18',
    trimHex: '#dc2626',
    furHex: '#dc2626',
    capeHex: '#161420',
    auraHex: '#ff5733',
  },
  h_sec_ignis: {
    archetype: 'flame_brawler',
    hair: 'asta_spiky',
    backProp: 'nine_tails',
    headAccessory: 'fox_ears',
    faceOverlay: 'grin',
    weaponMode: 'rasenshuriken',
    aura: 'fire_roar',
    hairHex: '#fde047',
    hairTipHex: '#f97316',
    eyeHex: '#38bdf8',
    outfitHex: '#ea580c',
    pantsHex: '#18181b',
    trimHex: '#fde047',
    furHex: '#f97316',
    capeHex: '#ea580c',
    auraHex: '#ff6b1a',
  },
  h_sec_glacia: {
    archetype: 'flame_brawler',
    hair: 'luffy_cloud',
    backProp: 'cloud_scarf',
    headAccessory: 'none',
    faceOverlay: 'grin',
    weaponMode: 'flaming_fists',
    aura: 'holy_gold',
    outfitPattern: 'luffy_scar',
    hairHex: '#ffffff',
    eyeHex: '#ef4444',
    outfitHex: '#dc2626',
    pantsHex: '#f8fafc',
    trimHex: '#9333ea',
    furHex: '#ffffff',
    capeHex: '#f8fafc',
    auraHex: '#fde047',
  },
  h_sec_zeus: {
    archetype: 'demon_armor',
    hair: 'asta_spiky',
    backProp: 'demon_wings',
    hasGrimoire: false,
    headAccessory: 'hollow_horn',
    faceOverlay: 'none',
    weaponMode: 'greatsword',
    aura: 'demon_black_red',
    hairHex: '#fb923c',
    hairTipHex: '#ea580c',
    eyeHex: '#facc15',
    outfitHex: '#1b1826',
    pantsHex: '#12101a',
    trimHex: '#dc2626',
    capeHex: '#271e36',
    metalHex: '#334155',
    auraHex: '#ef4444',
  },

  // ======================== 10 MYTHIC (UR) ========================
  h_selena_eclipse: {
    archetype: 'royal_coat',
    hair: 'long_maiden',
    backProp: 'angel_wings',
    hasGrimoire: true,
    headAccessory: 'crescent_crown',
    faceOverlay: 'none',
    weaponMode: 'excalibur',
    aura: 'holy_gold',
    hairHex: '#e9d5ff',
    hairTipHex: '#a855f7',
    eyeHex: '#fbbf24',
    outfitHex: '#4c1d95',
    pantsHex: '#2e1065',
    trimHex: '#ffd166',
    furHex: '#f8fafc',
    capeHex: '#e9d5ff',
    auraHex: '#ffd166',
  },
  h_phoenixia: {
    archetype: 'shonen_fighter',
    hair: 'asta_spiky',
    backProp: 'fire_wings',
    headAccessory: 'none',
    faceOverlay: 'tanjiro_scar',
    weaponMode: 'totsuka_flame',
    aura: 'fire_roar',
    outfitPattern: 'tanjiro_check',
    hairHex: '#6b1623',
    hairTipHex: '#dc2626',
    eyeHex: '#dc2626',
    outfitHex: '#10b981',
    pantsHex: '#181822',
    trimHex: '#f8fafc',
    capeHex: '#dc2626',
    auraHex: '#ff7b3b',
  },
  h_chronos: {
    archetype: 'shonen_fighter',
    hair: 'yuno_wind',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'zoro_scar',
    weaponMode: 'triple_katana',
    aura: 'wind_spiral',
    hairHex: '#22c55e',
    eyeHex: '#64748b',
    outfitHex: '#15803d',
    pantsHex: '#181822',
    trimHex: '#dc2626',
    capeHex: '#14532d',
    auraHex: '#4ade80',
  },
  h_obsidian: {
    archetype: 'shonen_fighter',
    hair: 'asta_spiky',
    backProp: 'susanoo_ribs',
    headAccessory: 'none',
    faceOverlay: 'sharingan',
    weaponMode: 'katana',
    aura: 'void_purple',
    hairHex: '#1c1a2e',
    eyeHex: '#c084fc',
    outfitHex: '#cbd5e1',
    pantsHex: '#1e1b4b',
    trimHex: '#7e22ce',
    capeHex: '#312e81',
    auraHex: '#a855f7',
  },
  h_myth_valkyria: {
    archetype: 'royal_coat',
    hair: 'saber_noble',
    backProp: 'angel_wings',
    headAccessory: 'crown',
    faceOverlay: 'none',
    weaponMode: 'excalibur',
    aura: 'holy_gold',
    hairHex: '#fde047',
    eyeHex: '#10b981',
    outfitHex: '#1d4ed8',
    pantsHex: '#e2e8f0',
    trimHex: '#facc15',
    furHex: '#e2e8f0',
    capeHex: '#f8fafc',
    auraHex: '#ffd166',
  },
  h_myth_crimson: {
    archetype: 'demon_armor',
    hair: 'asta_spiky',
    backProp: 'demon_wings',
    hasGrimoire: true,
    headAccessory: 'demon_horns',
    faceOverlay: 'sukuna_marks',
    weaponMode: 'totsuka_flame',
    aura: 'demon_black_red',
    hairHex: '#fda4af',
    hairTipHex: '#f43f5e',
    eyeHex: '#ef4444',
    outfitHex: '#f1f5f9',
    pantsHex: '#18181b',
    trimHex: '#dc2626',
    capeHex: '#3b0722',
    auraHex: '#ef4444',
  },
  h_myth_borealis: {
    archetype: 'royal_coat',
    hair: 'long_maiden',
    backProp: 'slime_buddy',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'katana',
    aura: 'ice_crystal',
    hairHex: '#93c5fd',
    hairTipHex: '#38bdf8',
    eyeHex: '#fbbf24',
    outfitHex: '#1e293b',
    pantsHex: '#0f172a',
    trimHex: '#facc15',
    furHex: '#f8fafc',
    capeHex: '#1e293b',
    auraHex: '#38bdf8',
  },
  h_myth_zephyrus: {
    archetype: 'shonen_fighter',
    hair: 'sleek_cool',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'dual_blades',
    aura: 'thunder_cyan',
    hairHex: '#1a1a26',
    eyeHex: '#94a3b8',
    outfitHex: '#111827',
    pantsHex: '#0f172a',
    trimHex: '#cbd5e1',
    capeHex: '#1e293b',
    auraHex: '#38bdf8',
  },
  h_myth_solarius: {
    archetype: 'flame_brawler',
    hair: 'mereo_flame',
    backProp: 'cruel_sun',
    headAccessory: 'none',
    faceOverlay: 'grin',
    weaponMode: 'axe',
    aura: 'fire_roar',
    hairHex: '#fbbf24',
    hairTipHex: '#f97316',
    eyeHex: '#38bdf8',
    outfitHex: '#ca8a04',
    pantsHex: '#713f12',
    trimHex: '#fef08a',
    furHex: '#f8fafc',
    capeHex: '#b91c1c',
    metalHex: '#facc15',
    auraHex: '#ff9f1a',
  },
  h_myth_morpheus: {
    archetype: 'demon_armor',
    hair: 'asta_spiky',
    backProp: 'lion_cape',
    headAccessory: 'demon_horns',
    faceOverlay: 'none',
    weaponMode: 'greatsword',
    aura: 'demon_black_red',
    hairHex: '#1c1b26',
    eyeHex: '#ef4444',
    outfitHex: '#272736',
    pantsHex: '#14141d',
    trimHex: '#dc2626',
    capeHex: '#991b1b',
    metalHex: '#64748b',
    auraHex: '#dc2626',
  },

  // ======================== 15 LEGENDARY (SSR) ========================
  h_drago: {
    archetype: 'flame_brawler',
    hair: 'vegeta_crest',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'void_fists',
    aura: 'void_purple',
    hairHex: '#9333ea',
    hairTipHex: '#d8b4fe',
    eyeHex: '#c084fc',
    outfitHex: '#f8fafc',
    pantsHex: '#1e3a8a',
    trimHex: '#eab308',
    furHex: '#f8fafc',
    capeHex: '#581c87',
    auraHex: '#a855f7',
  },
  h_noctis: {
    archetype: 'flame_brawler',
    hair: 'yuno_wind',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'lightning_fists',
    aura: 'thunder_cyan',
    hairHex: '#e2e8f0',
    eyeHex: '#38bdf8',
    outfitHex: '#cbd5e1',
    pantsHex: '#334155',
    trimHex: '#38bdf8',
    furHex: '#38bdf8',
    capeHex: '#1e3a8a',
    auraHex: '#38bdf8',
  },
  h_aurora: {
    archetype: 'royal_coat',
    hair: 'long_maiden',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'katana',
    aura: 'holy_gold',
    hairHex: '#ea8c30',
    eyeHex: '#b45309',
    outfitHex: '#f8fafc',
    pantsHex: '#dc2626',
    trimHex: '#dc2626',
    furHex: '#f8fafc',
    capeHex: '#dc2626',
    auraHex: '#ffd166',
  },
  h_leg_kagura: {
    archetype: 'flame_brawler',
    hair: 'long_maiden',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'bamboo_muzzle',
    weaponMode: 'flaming_fists',
    aura: 'fire_roar',
    outfitPattern: 'nezuko_obi',
    hairHex: '#1b1824',
    hairTipHex: '#f97316',
    eyeHex: '#f472b6',
    outfitHex: '#ec4899',
    pantsHex: '#18181b',
    trimHex: '#f8fafc',
    furHex: '#18181b',
    capeHex: '#18181b',
    auraHex: '#fb7185',
  },
  h_leg_ryoma: {
    archetype: 'shonen_fighter',
    hair: 'high_ponytail',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'katana',
    aura: 'ice_crystal',
    outfitPattern: 'giyu_split',
    hairHex: '#1a1c2e',
    eyeHex: '#38bdf8',
    outfitHex: '#881337',
    pantsHex: '#181822',
    trimHex: '#eab308',
    capeHex: '#0284c7',
    auraHex: '#38bdf8',
  },
  h_leg_freya: {
    archetype: 'royal_coat',
    hair: 'twintails',
    backProp: 'none',
    hasGrimoire: true,
    headAccessory: 'elf_ears',
    faceOverlay: 'none',
    weaponMode: 'frieren_staff',
    aura: 'holy_gold',
    hairHex: '#f1f5f9',
    eyeHex: '#10b981',
    outfitHex: '#f8fafc',
    pantsHex: '#1e293b',
    trimHex: '#eab308',
    furHex: '#bae6fd',
    capeHex: '#f8fafc',
    auraHex: '#38bdf8',
  },
  h_leg_lucifer: {
    archetype: 'demon_armor',
    hair: 'asta_spiky',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'chainsaw_head',
    weaponMode: 'chainsaw_arms',
    aura: 'demon_black_red',
    hairHex: '#f97316',
    eyeHex: '#fde047',
    outfitHex: '#f8fafc',
    pantsHex: '#18181b',
    trimHex: '#18181b',
    capeHex: '#991b1b',
    auraHex: '#ef4444',
  },
  h_leg_apollo: {
    archetype: 'demon_armor',
    hair: 'yuno_wind',
    backProp: 'gate_babylon',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'excalibur',
    aura: 'holy_gold',
    hairHex: '#fbbf24',
    eyeHex: '#ef4444',
    outfitHex: '#eab308',
    pantsHex: '#b91c1c',
    trimHex: '#fef08a',
    capeHex: '#b91c1c',
    metalHex: '#facc15',
    auraHex: '#ffd166',
  },
  h_leg_leviathan: {
    archetype: 'shonen_fighter',
    hair: 'sleek_cool',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'dual_blades',
    aura: 'wind_spiral',
    hairHex: '#1b1d26',
    eyeHex: '#64748b',
    outfitHex: '#b45309',
    pantsHex: '#f1f5f9',
    trimHex: '#f8fafc',
    capeHex: '#15803d',
    auraHex: '#38bdf8',
  },
  h_leg_titus: {
    archetype: 'flame_brawler',
    hair: 'yuno_wind',
    backProp: 'none',
    headAccessory: 'allmight_tufts',
    faceOverlay: 'grin',
    weaponMode: 'flaming_fists',
    aura: 'holy_gold',
    hairHex: '#fde047',
    eyeHex: '#38bdf8',
    outfitHex: '#1d4ed8',
    pantsHex: '#1d4ed8',
    trimHex: '#dc2626',
    furHex: '#f8fafc',
    capeHex: '#dc2626',
    auraHex: '#ffd166',
  },
  h_leg_sylvia: {
    archetype: 'royal_coat',
    hair: 'long_maiden',
    backProp: 'dark_chains',
    headAccessory: 'halo',
    faceOverlay: 'ringed_eyes',
    weaponMode: 'void_fists',
    aura: 'void_purple',
    hairHex: '#fb7185',
    eyeHex: '#facc15',
    outfitHex: '#18181b',
    pantsHex: '#111118',
    trimHex: '#f8fafc',
    furHex: '#f8fafc',
    capeHex: '#18181b',
    auraHex: '#ef4444',
  },
  h_leg_dante: {
    archetype: 'flame_brawler',
    hair: 'mereo_flame',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'grin',
    weaponMode: 'totsuka_flame',
    aura: 'fire_roar',
    hairHex: '#facc15',
    hairTipHex: '#ef4444',
    eyeHex: '#f97316',
    outfitHex: '#991b1b',
    pantsHex: '#f8fafc',
    trimHex: '#facc15',
    furHex: '#f8fafc',
    capeHex: '#b91c1c',
    auraHex: '#ff6b1a',
  },
  h_leg_lilith: {
    archetype: 'shonen_fighter',
    hair: 'sleek_cool',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'dual_blades',
    aura: 'wind_spiral',
    hairHex: '#181822',
    eyeHex: '#475569',
    outfitHex: '#b45309',
    pantsHex: '#f1f5f9',
    trimHex: '#dc2626',
    capeHex: '#15803d',
    auraHex: '#dc2626',
  },
  h_leg_seraph: {
    archetype: 'royal_coat',
    hair: 'long_maiden',
    backProp: 'ice_crystals',
    headAccessory: 'elf_ears',
    faceOverlay: 'none',
    weaponMode: 'staff',
    aura: 'ice_crystal',
    hairHex: '#f1f5f9',
    eyeHex: '#a855f7',
    outfitHex: '#7c3aed',
    pantsHex: '#f8fafc',
    trimHex: '#f8fafc',
    furHex: '#f8fafc',
    capeHex: '#6d28d9',
    auraHex: '#67e8f9',
  },
  h_leg_bjorn: {
    archetype: 'flame_brawler',
    hair: 'asta_spiky',
    backProp: 'none',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'lightning_fists',
    aura: 'thunder_cyan',
    hairHex: '#e2e8f0',
    hairTipHex: '#ffffff',
    eyeHex: '#e0f2fe',
    outfitHex: '#ea580c',
    pantsHex: '#ea580c',
    trimHex: '#1d4ed8',
    furHex: '#1d4ed8',
    capeHex: '#1d4ed8',
    auraHex: '#67e8f9',
  },

  // ======================== 6 CORE ORIGINAL ANIME RPG HEROES ========================
  h_kaelos: {
    archetype: 'demon_armor',
    hair: 'sleek_cool',
    backProp: 'lion_cape',
    headAccessory: 'none',
    faceOverlay: 'none',
    weaponMode: 'shield_sword',
    aura: 'none',
    hairHex: '#dbe4f0',
    eyeHex: '#5ec8ff',
    outfitHex: '#334155',
    pantsHex: '#1e293b',
    trimHex: '#3b82f6',
    capeHex: '#1d4ed8',
    auraHex: '#5ec8ff',
  },
  h_seraphina: {
    archetype: 'royal_coat',
    hair: 'mereo_flame',
    backProp: 'none',
    hasGrimoire: true,
    headAccessory: 'wizard_hat',
    faceOverlay: 'none',
    weaponMode: 'staff',
    aura: 'fire_roar',
    hairHex: '#f5c25b',
    hairTipHex: '#ff7b3b',
    eyeHex: '#c084fc',
    outfitHex: '#5b21b6',
    pantsHex: '#2e1065',
    trimHex: '#ffd166',
    furHex: '#fef3c7',
    capeHex: '#4c1d95',
    auraHex: '#ff7b3b',
  },
  h_kai: {
    archetype: 'shonen_fighter',
    hair: 'asta_spiky',
    backProp: 'lion_cape',
    headAccessory: 'headband',
    faceOverlay: 'shinobi_mask',
    weaponMode: 'dual_blades',
    aura: 'none',
    hairHex: '#2b2440',
    eyeHex: '#ff4d6d',
    outfitHex: '#1e1b4b',
    pantsHex: '#0f172a',
    trimHex: '#e11d48',
    capeHex: '#9f1239',
    auraHex: '#ff4d8d',
  },
  h_frostia: {
    archetype: 'royal_coat',
    hair: 'yuno_wind',
    backProp: 'angel_wings',
    hasGrimoire: true,
    headAccessory: 'crown',
    faceOverlay: 'none',
    weaponMode: 'halberd',
    aura: 'ice_crystal',
    hairHex: '#67e8f9',
    eyeHex: '#38bdf8',
    outfitHex: '#0284c7',
    pantsHex: '#e0f2fe',
    trimHex: '#bae6fd',
    furHex: '#ffffff',
    capeHex: '#bae6fd',
    auraHex: '#67e8f9',
  },
  h_raiden: {
    archetype: 'demon_armor',
    hair: 'asta_spiky',
    backProp: 'lion_cape',
    headAccessory: 'demon_horns',
    faceOverlay: 'none',
    weaponMode: 'katana',
    aura: 'thunder_cyan',
    hairHex: '#38bdf8',
    hairTipHex: '#e0f2fe',
    eyeHex: '#ffd166',
    outfitHex: '#1e3a8a',
    pantsHex: '#0f172a',
    trimHex: '#38bdf8',
    capeHex: '#1d4ed8',
    auraHex: '#38bdf8',
  },
  h_lumina: {
    archetype: 'royal_coat',
    hair: 'high_ponytail',
    backProp: 'angel_wings',
    hasGrimoire: true,
    headAccessory: 'halo',
    faceOverlay: 'none',
    weaponMode: 'staff',
    aura: 'holy_gold',
    hairHex: '#fff3b0',
    eyeHex: '#56e39f',
    outfitHex: '#eab308',
    pantsHex: '#fef3c7',
    trimHex: '#ffd166',
    furHex: '#ffffff',
    capeHex: '#fef3c7',
    auraHex: '#ffd166',
  },
};

const FEMININE_HINTS = [
  'เซราฟิน่า', 'ฟรอสเทีย', 'ลูมิน่า', 'ซากุระ', 'มารีน่า', 'ไลร่า', 'เอลซ่า',
  'ไพร่า', 'คลาร่า', 'ฮานาบิ', 'ยูกิ', 'ไอริส', 'อาเรีย', 'เอมเบอร์', 'ฟีโอน่า',
  'รูบี้', 'มิร่า', 'ทาเลีย', 'เอมม่า', 'นีน่า', 'มินะ', 'ฮานะ', 'โซเฟีย',
  'เบลล่า', 'โคลอี้', 'ยูริ', 'ลูน่า',
];

function getRecipe(hero: HeroDef): HeroSpriteRecipe {
  const bespoke = BESPOKE_RECIPES[hero.id];
  if (bespoke) return bespoke;

  const h = hashId(hero.id);
  const isFem = hero.role === 'healer' || FEMININE_HINTS.some((kw) => hero.name.includes(kw));

  const archetypeByRole: Record<HeroDef['role'], BaseArchetype> = {
    tank: h % 2 === 0 ? 'demon_armor' : 'royal_coat',
    striker: hero.element === 'fire' ? 'flame_brawler' : h % 2 === 0 ? 'shonen_fighter' : 'demon_armor',
    mage: 'royal_coat',
    healer: 'royal_coat',
    assassin: 'shonen_fighter',
  };

  const femHairs: HairTemplateId[] = ['long_maiden', 'twintails', 'high_ponytail', 'mereo_flame', 'yuno_wind'];
  const maleHairs: HairTemplateId[] = ['yuno_wind', 'asta_spiky', 'sleek_cool', 'high_ponytail', 'mereo_flame'];

  const backProp = (): BackProp => {
    if (hero.rarity === 'epic') {
      if (hero.role === 'healer') return 'angel_wings';
      if (hero.element === 'shadow') return 'demon_wings';
      if (hero.element === 'ice') return 'ice_crystals';
      return 'lion_cape';
    }
    if (hero.rarity === 'rare') {
      return h % 2 === 0 ? 'lion_cape' : 'none';
    }
    return h % 3 === 0 ? 'lion_cape' : 'none';
  };

  const headAcc = (): HeadAccessory => {
    if (hero.rarity === 'epic') {
      if (hero.element === 'shadow') return 'demon_horns';
      if (hero.role === 'healer') return 'halo';
      if (hero.role === 'mage') return 'crown';
      return isFem ? 'tiara' : 'crown';
    }
    if (hero.role === 'mage') return 'wizard_hat';
    if (hero.role === 'assassin') return 'headband';
    if (isFem && hero.rarity === 'rare') return 'tiara';
    return 'none';
  };

  const weaponFromRole = (): WeaponMode => {
    if (hero.role === 'tank') return 'shield_sword';
    if (hero.appearance.weaponShape === 'spear' && hero.rarity === 'epic') return 'halberd';
    if (hero.role === 'assassin' && hero.rarity !== 'common') return 'dual_blades';
    return 'auto';
  };

  return {
    archetype: archetypeByRole[hero.role],
    hair: isFem ? femHairs[h % femHairs.length] : maleHairs[h % maleHairs.length],
    backProp: backProp(),
    hasGrimoire: hero.role === 'mage' || (hero.role === 'healer' && hero.rarity !== 'common'),
    headAccessory: headAcc(),
    faceOverlay: hero.role === 'assassin' && h % 2 === 0 ? 'shinobi_mask' : 'none',
    weaponMode: weaponFromRole(),
    aura:
      hero.id === 'h_ep_sakura'
        ? 'sakura'
        : hero.rarity === 'epic' || (hero.rarity === 'rare' && hero.pool === 'limited')
          ? ELEMENT_AURA_MAP[hero.element]
          : 'none',
    hairHex: hero.appearance.hair,
    hairTipHex: shadeColor(hero.appearance.hair, -0.25),
    eyeHex: hero.appearance.eye,
    outfitHex: hero.appearance.armorPrimary,
    pantsHex: hero.appearance.armorSecondary,
    trimHex: hero.appearance.trim,
    furHex: '#f8fafc',
    capeHex: hero.appearance.trim,
    auraHex: hero.appearance.auraColor,
  };
}

function buildPalette(recipe: HeroSpriteRecipe, metalHex: string): SpritePaletteMap {
  const skin = recipe.skinHex ?? '#ffd5b8';
  const hairR = makeRamp(recipe.hairHex);
  const eyeR = makeRamp(recipe.eyeHex);
  const outR = makeRamp(recipe.outfitHex);
  const pantR = makeRamp(recipe.pantsHex ?? shadeColor(recipe.outfitHex, -0.35));
  const trimR = makeRamp(recipe.trimHex);
  const fur = recipe.furHex ?? '#f8fafc';
  const capeR = makeRamp(recipe.capeHex);
  const auraR = makeRamp(recipe.auraHex);
  const metR = makeRamp(metalHex);

  return {
    '#': INK,
    W: '#ffffff',
    s: shadeColor(skin, 0.22),
    S: skin,
    d: shadeColor(skin, -0.22),
    e: eyeR.hi,
    E: eyeR.mid,
    h: hairR.hi,
    H: hairR.mid,
    k: hairR.sh,
    t: recipe.hairTipHex ?? hairR.deep,
    a: outR.hi,
    A: outR.mid,
    b: outR.sh,
    B: outR.deep,
    p: pantR.hi,
    P: pantR.mid,
    q: pantR.sh,
    g: trimR.hi,
    G: trimR.mid,
    r: trimR.sh,
    f: fur,
    F: shadeColor(fur, -0.22),
    c: capeR.hi,
    C: capeR.mid,
    v: capeR.sh,
    u: auraR.hi,
    U: auraR.mid,
    x: auraR.deep,
    m: metR.hi,
    M: metR.mid,
    n: metR.sh,
  };
}

// ============================================================================
// ELEMENTAL BACK AURA & SPECIAL BACK PROPS ON 64x64 LOGICAL GRID
// ============================================================================

function paintLogicalBackAura(
  b: PixelBuffer,
  hero: HeroDef,
  recipe: HeroSpriteRecipe,
  visualTier: number,
  pose: HeroPose
): void {
  const rarity = hero.rarity;
  const isHigh = rarity === 'legendary' || rarity === 'mythic' || rarity === 'secret';
  const isUltra = rarity === 'mythic' || rarity === 'secret';
  const aura = recipe.aura !== 'none' ? recipe.aura : isHigh || visualTier >= 2 ? ELEMENT_AURA_MAP[hero.element] : 'none';
  if (aura === 'none') return;

  const sh = pose === 'idle1' ? 1 : pose === 'attack' ? 2 : 0;

  if (aura === 'wind_spiral') {
    // Yuno's exact bright green swirling wind ribbons!
    b.drawSwirlArc(31, 37, 25, 20, -2.6 + sh * 0.12, 0.65, 3, '#22c55e', '#d9f99d', '#0b2b18');
    b.drawSwirlArc(31, 46, 24, 11, 0.15, 2.85, 2, '#4ade80', '#ffffff', '#0b2b18');
  } else if (aura === 'demon_black_red') {
    // Asta's exact black-core crimson-outlined cursed energy tendrils!
    b.drawSwirlArc(31, 38, 25, 19, -2.8, 0.5, 3, '#120814', '#ef4444', '#dc2626');
    b.drawSwirlArc(31, 47, 23, 10, 0.3, 2.9, 2, '#0b0712', '#ff2e63', '#ef4444');
    b.drawLightning([[8, 50 - sh], [14, 38], [10, 27], [17, 17]], '#dc2626', '#0b0712', 2);
    if (isUltra) {
      b.drawLightning([[55, 48], [49, 36 - sh], [56, 25], [48, 15]], '#ef4444', '#fecaca', 1);
    }
  } else if (aura === 'fire_roar') {
    // Mereoleona's vibrant yellow-orange-red pixel flames!
    const count = isUltra ? 5 : 3;
    for (let i = 0; i < count; i += 1) {
      const fx = 12 + i * (isUltra ? 10 : 18) + (i % 2 === 0 ? sh : -sh);
      const fh = (isUltra ? 22 : 16) + (i % 2) * 6;
      b.drawPixelFlame(fx, 57, isUltra ? 9 : 7, fh, '#991b1b', '#f97316', '#fef08a', fx < 30 ? -3 : 3);
    }
    b.drawSwirlArc(31, 45, 24, 12, 0.2, 2.9, 2, '#f97316', '#fef08a');
  } else if (aura === 'thunder_cyan') {
    b.drawLightning([[9, 48], [16, 36 - sh], [11, 25], [19, 14]], '#0284c7', '#e0f2fe', 2);
    b.drawLightning([[54, 46 + sh], [47, 34], [55, 24], [46, 13]], '#38bdf8', '#ffffff', 2);
  } else if (aura === 'ice_crystal') {
    b.drawSwirlArc(31, 40, 24, 16, -2.5, 0.7, 2, '#0284c7', '#e0f2fe', '#0c2340');
  } else if (aura === 'holy_gold') {
    b.drawSwirlArc(31, 38, 25, 19, -2.6, 0.6, 2, '#eab308', '#fef9c3', '#422006');
    b.drawSwirlArc(31, 48, 23, 10, 0.25, 2.8, 2, '#facc15', '#ffffff');
  } else if (aura === 'void_purple') {
    b.drawSwirlArc(31, 37, 25, 19, -2.7 + sh * 0.1, 0.85, 3, '#6b21a8', '#e879f9', '#140624');
    b.drawSwirlArc(31, 47, 22, 10, 0.35, 2.9, 2, '#a855f7', '#ffffff');
  } else if (aura === 'sakura') {
    const pts: Array<[number, number]> = [[11, 18 + sh], [52, 17 - sh], [13, 42], [53, 39], [20, 12]];
    pts.forEach(([x, y]) => {
      b.rect(x, y, 2, 2, '#f9a8d4');
      b.set(x, y, '#ffffff');
    });
  }

  if (rarity === 'secret') {
    b.drawSwirlArc(31, 52, 25, 6, 0, Math.PI, 2, '#00f5d4', '#ffffff');
  }
}

function paintLogicalBackProp(
  b: PixelBuffer,
  recipe: HeroSpriteRecipe,
  pal: SpritePaletteMap,
  equippedWingsShape: string | null,
  pose: HeroPose
): void {
  const flap = pose === 'idle1' ? 1 : pose === 'attack' ? -1 : 0;
  const prop =
    recipe.backProp !== 'none'
      ? recipe.backProp
      : equippedWingsShape === 'demon_wings' || equippedWingsShape === 'dragon_wings'
        ? 'demon_wings'
        : equippedWingsShape === 'cape'
          ? 'lion_cape'
          : equippedWingsShape
            ? 'angel_wings'
            : 'none';

  if (prop === 'angel_wings') {
    stampAsciiSprite(b, BACK_ANGEL_WINGS, pal, 4, 15 + flap);
  } else if (prop === 'demon_wings') {
    stampAsciiSprite(b, BACK_DEMON_WINGS, pal, 5, 17 + flap);
  } else if (prop === 'lion_cape') {
    stampAsciiSprite(b, BACK_LION_CAPE, pal, 3, 28 + flap);
  } else if (prop === 'fire_wings') {
    const firePal: SpritePaletteMap = { ...pal, W: '#fef08a', c: '#f97316', C: '#ea580c', v: '#991b1b' };
    stampAsciiSprite(b, BACK_ANGEL_WINGS, firePal, 4, 15 + flap);
  } else if (prop === 'nine_tails') {
    // Glowing Kurama / Baryon Nine-Tails fanning out behind!
    const layer = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    const angles = [-2.65, -2.3, -1.95, -1.55, -1.15, -0.75, -0.38];
    angles.forEach((ang, idx) => {
      const len = 23 + (idx % 2) * 4;
      const tx = 30 + Math.cos(ang) * len;
      const ty = 40 + Math.sin(ang) * (len * 0.9) + flap;
      const mx = 30 + Math.cos(ang - 0.16) * (len * 0.56);
      const my = 40 + Math.sin(ang - 0.16) * (len * 0.5);
      layer.fillTaperedCurve(28, 42, mx, my, tx, ty, 3, 1, '#ea580c');
      layer.fillTaperedCurve(28, 42, mx, my, tx, ty, 1.5, 0.5, '#fde047');
    });
    b.stampOutlined(layer, INK);
  } else if (prop === 'cloud_scarf') {
    const layer = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    layer.drawSwirlArc(31, 29 + flap, 19, 13, -2.95, 0.35, 5, '#f8fafc', '#ffffff');
    layer.ellipse(12, 32 + flap, 5, 4, '#f8fafc');
    layer.ellipse(49, 29 + flap, 5, 4, '#ffffff');
    layer.ellipse(15, 39 + flap, 4, 3, '#e2e8f0');
    b.stampOutlined(layer, INK);
  } else if (prop === 'susanoo_ribs') {
    const layer = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    const col = recipe.auraHex;
    layer.drawSwirlArc(30, 36, 19, 18, 1.8, 4.4, 3, col, '#fef08a');
    layer.drawSwirlArc(32, 36, 19, 18, -1.2, 1.3, 3, col, '#fef08a');
    for (let r = 0; r < 3; r += 1) {
      const ry = 26 + r * 7 + flap;
      layer.line(13, ry, 23, ry + 2, col, 2);
      layer.line(49, ry, 39, ry + 2, col, 2);
    }
    b.stampOutlined(layer, INK);
  } else if (prop === 'gate_babylon') {
    const layer = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    const portals: Array<[number, number]> = [[11, 18 + flap], [9, 32], [52, 18 - flap], [54, 31]];
    portals.forEach(([px, py]) => {
      layer.ellipse(px, py, 4, 6, '#eab308');
      layer.ellipse(px, py, 2, 4, '#fef08a', false);
      const dir = px < 32 ? 1 : -1;
      layer.line(px, py, px + dir * 9, py + 3, '#ffffff', 1);
    });
    b.stampOutlined(layer, INK);
  } else if (prop === 'cruel_sun') {
    stampAsciiSprite(b, BACK_LION_CAPE, pal, 3, 28 + flap);
    const sun = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    sun.ellipse(14, 16 + flap, 7, 7, '#ea580c');
    sun.ellipse(14, 16 + flap, 5, 5, '#facc15', false);
    sun.ellipse(13, 15 + flap, 2.5, 2.5, '#ffffff', false);
    b.stampOutlined(sun, INK);
  } else if (prop === 'slime_buddy') {
    const sl = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    sl.ellipse(12, 34 + flap, 5.5, 4, '#38bdf8');
    sl.ellipse(11, 32 + flap, 2, 1.5, '#e0f2fe', false);
    sl.rect(10, 34 + flap, 1, 1, INK);
    sl.rect(13, 34 + flap, 1, 1, INK);
    b.stampOutlined(sl, INK);
  } else if (prop === 'ice_crystals') {
    const ic = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    ic.fillPolygon([[11, 27 + flap], [15, 16 + flap], [18, 28 + flap], [14, 36 + flap]], '#67e8f9');
    ic.fillPolygon([[48, 25 - flap], [52, 15 - flap], [55, 26 - flap], [51, 34 - flap]], '#38bdf8');
    b.stampOutlined(ic, INK);
  } else if (prop === 'dark_chains') {
    const dc = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    for (let i = 0; i < 3; i += 1) {
      const y0 = 22 + i * 9 + flap;
      dc.line(7, y0, 22, y0 + 5, '#dc2626', 2);
      dc.line(56, y0 - 2, 42, y0 + 4, '#dc2626', 2);
    }
    b.stampOutlined(dc, INK);
  }

  if (recipe.hasGrimoire) {
    stampAsciiSprite(b, PROP_GRIMOIRE, pal, 4, 31 + flap);
  }
}

// ============================================================================
// OUTFIT PATTERNS, HEAD OVERLAYS & WEAPONS ON 64x64 LOGICAL GRID
// ============================================================================

function applyOutfitPatternOverlay(b: PixelBuffer, recipe: HeroSpriteRecipe, by: number): void {
  const pat = recipe.outfitPattern;
  if (!pat || pat === 'none') return;

  if (pat === 'tanjiro_check') {
    for (let y = by + 3; y <= by + 13; y += 1) {
      for (let x = 22; x <= 38; x += 1) {
        const cur = b.get(x, y);
        if (!cur || cur === INK) continue;
        if (x < 28 || x > 32) {
          const g = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
          b.set(x, y, g ? '#10b981' : '#14131f');
        }
      }
    }
  } else if (pat === 'giyu_split') {
    for (let y = by + 3; y <= by + 13; y += 1) {
      for (let x = 22; x <= 38; x += 1) {
        const cur = b.get(x, y);
        if (!cur || cur === INK) continue;
        if (x < 28) b.set(x, y, '#881337');
        else if (x > 32) {
          const g = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
          b.set(x, y, g ? '#eab308' : '#15803d');
        }
      }
    }
  } else if (pat === 'akatsuki_cloud') {
    b.ellipse(27, by + 7, 2.2, 1.3, '#ef4444', false);
    b.ellipse(34, by + 13, 2.2, 1.3, '#ef4444', false);
  } else if (pat === 'nezuko_obi') {
    for (let x = 25; x <= 35; x += 1) {
      b.set(x, by + 9, x % 2 === 0 ? '#dc2626' : '#ffffff');
      b.set(x, by + 10, x % 2 === 0 ? '#ffffff' : '#dc2626');
    }
  } else if (pat === 'luffy_scar') {
    b.rect(28, by + 4, 5, 6, '#ffd5b8');
    b.set(29, by + 5, '#c98368');
    b.set(31, by + 5, '#c98368');
    b.set(30, by + 6, '#c98368');
    b.set(29, by + 7, '#c98368');
    b.set(31, by + 7, '#c98368');
  }
}

function paintFaceAndHeadOverlay(
  b: PixelBuffer,
  recipe: HeroSpriteRecipe,
  pal: SpritePaletteMap,
  hy: number,
  visualTier: number
): void {
  // Chainsaw Man full helmet replacement!
  if (recipe.faceOverlay === 'chainsaw_head') {
    const ch = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    ch.fillPolygon([[23, hy + 4], [37, hy + 4], [39, hy + 11], [36, hy + 16], [24, hy + 16]], '#f97316');
    ch.rect(31, hy + 8, 5, 2, '#fde047');
    ch.rect(28, hy + 12, 10, 3, '#cbd5e1');
    ch.set(30, hy + 13, INK);
    ch.set(33, hy + 13, INK);
    ch.set(36, hy + 13, INK);
    ch.fillPolygon([[31, hy + 5], [40, hy - 8], [43, hy - 6], [35, hy + 7]], '#94a3b8');
    ch.line(33, hy + 4, 41, hy - 7, '#ffffff', 1);
    b.stampOutlined(ch, INK);
    return;
  }

  // Face traits on top of BASE_HEAD_34 (head sits at ox=22, oy=hy+1)
  const fx = 22;
  const fy = hy + 1;
  if (recipe.faceOverlay === 'gojo_blindfold' || (recipe.faceOverlay === 'gojo_eyes' && visualTier === 0)) {
    b.rect(fx + 2, fy + 4, 14, 4, '#0f172a');
    b.rect(fx + 3, fy + 4, 12, 1, '#334155');
    b.rect(fx + 10, fy + 5, 3, 2, '#38bdf8');
    b.set(fx + 11, fy + 5, '#ffffff');
  } else if (recipe.faceOverlay === 'sharingan') {
    b.rect(fx + 11, fy + 5, 4, 3, '#ef4444');
    b.set(fx + 13, fy + 6, INK);
    b.set(fx + 11, fy + 5, '#ffffff');
  } else if (recipe.faceOverlay === 'ringed_eyes') {
    b.rect(fx + 11, fy + 5, 4, 3, '#facc15');
    b.set(fx + 13, fy + 6, '#991b1b');
  } else if (recipe.faceOverlay === 'zoro_scar') {
    b.line(fx + 12, fy + 3, fx + 13, fy + 10, '#9f1239', 1);
  } else if (recipe.faceOverlay === 'tanjiro_scar') {
    b.rect(fx + 8, fy + 2, 4, 2, '#991b1b');
    b.set(fx + 10, fy + 2, '#ef4444');
  } else if (recipe.faceOverlay === 'sukuna_marks') {
    b.rect(fx + 6, fy + 8, 3, 1, INK);
    b.rect(fx + 12, fy + 9, 3, 1, INK);
  } else if (recipe.faceOverlay === 'bamboo_muzzle') {
    b.rect(fx + 10, fy + 9, 7, 3, '#22c55e');
    b.line(fx + 10, fy + 10, fx + 16, fy + 10, '#86efac', 1);
    b.line(fx + 4, fy + 9, fx + 10, fy + 10, '#dc2626', 1);
  } else if (recipe.faceOverlay === 'shinobi_mask') {
    b.fillPolygon([[fx + 4, fy + 8], [fx + 16, fy + 8], [fx + 14, fy + 12], [fx + 6, fy + 12]], '#1e1b4b');
  }

  // Hand-Pixeled Layered Anime Hair Template (ox=14, oy=hy-8)
  const hairMap: Record<HairTemplateId, readonly string[]> = {
    yuno_wind: HAIR_YUNO_WIND,
    asta_spiky: HAIR_ASTA_SPIKY,
    mereo_flame: HAIR_MEREO_FLAME,
    vegeta_crest: HAIR_VEGETA_CREST,
    luffy_cloud: HAIR_LUFFY_CLOUD,
    long_maiden: HAIR_LONG_MAIDEN,
    twintails: HAIR_TWINTAILS,
    saber_noble: HAIR_SABER_NOBLE,
    sleek_cool: HAIR_SLEEK_COOL,
    high_ponytail: HAIR_HIGH_PONYTAIL,
  };
  stampAsciiSprite(b, hairMap[recipe.hair], pal, 14, hy - 6);

  // Headgear / Accessories on top of Hair!
  const acc = recipe.headAccessory;
  if (acc === 'crown') {
    stampAsciiSprite(b, HEADGEAR_CROWN, pal, 22, hy - 7);
  } else if (acc === 'crescent_crown') {
    const cr = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    cr.rect(25, hy - 1, 10, 2, '#ffd166');
    cr.ellipse(30, hy - 4, 4, 4, '#ffd166', false);
    cr.ellipse(32, hy - 5, 3, 3, '#311b52', false);
    cr.set(28, hy - 5, '#ffffff');
    b.stampOutlined(cr, INK);
  } else if (acc === 'demon_horns') {
    stampAsciiSprite(b, HEADGEAR_DEMON_HORNS, pal, 21, hy - 6);
  } else if (acc === 'hollow_horn') {
    const hh = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    hh.fillTaperedCurve(32, hy, 38, hy - 4, 43, hy - 9, 2.3, 0.7, '#f8fafc');
    hh.line(34, hy - 2, 39, hy - 6, '#ef4444', 1);
    b.stampOutlined(hh, INK);
  } else if (acc === 'halo') {
    const hl = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    hl.strokePolygon([[23, hy - 5], [37, hy - 5], [39, hy - 3], [37, hy - 1], [23, hy - 1], [21, hy - 3]], recipe.auraHex);
    hl.line(25, hy - 5, 35, hy - 5, '#ffffff', 1);
    b.stampOutlined(hl, INK);
  } else if (acc === 'wizard_hat') {
    const wh = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    wh.fillPolygon([[19, hy + 1], [41, hy + 1], [38, hy + 4], [22, hy + 4]], pal.b);
    wh.fillPolygon([[23, hy + 1], [29, hy - 10], [37, hy + 1]], pal.A);
    wh.rect(24, hy, 12, 2, '#ffd166');
    b.stampOutlined(wh, INK);
  } else if (acc === 'tiara') {
    const ti = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    ti.rect(25, hy + 1, 10, 2, '#ffd166');
    ti.tri(28, hy + 1, 30, hy - 3, 32, hy + 1, '#ffd166', false);
    ti.set(30, hy, recipe.auraHex);
    b.stampOutlined(ti, INK);
  } else if (acc === 'headband') {
    b.rect(23, hy + 4, 14, 3, '#1e293b');
    b.rect(29, hy + 4, 6, 3, '#cbd5e1');
    b.set(32, hy + 5, '#475569');
  } else if (acc === 'elf_ears') {
    const ef = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    ef.fillPolygon([[23, hy + 6], [17, hy + 4], [23, hy + 10]], pal.S);
    b.stampOutlined(ef, INK);
  } else if (acc === 'fox_ears') {
    const fe = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    fe.tri(23, hy + 1, 20, hy - 7, 28, hy + 1, '#ea580c', false);
    fe.tri(32, hy + 1, 37, hy - 7, 38, hy + 1, '#ea580c', false);
    fe.set(22, hy - 3, '#fde047');
    fe.set(35, hy - 3, '#fde047');
    b.stampOutlined(fe, INK);
  } else if (acc === 'allmight_tufts') {
    const am = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    am.fillTaperedCurve(27, hy + 1, 23, hy - 6, 21, hy - 10, 2, 0.7, '#fde047');
    am.fillTaperedCurve(33, hy + 1, 37, hy - 6, 40, hy - 10, 2, 0.7, '#fde047');
    b.stampOutlined(am, INK);
  }
}

function paintLogicalWeapon(
  b: PixelBuffer,
  recipe: HeroSpriteRecipe,
  pal: SpritePaletteMap,
  fallbackShape: string,
  pose: HeroPose
): void {
  const atkX = pose === 'attack' ? 3 : 0;
  const atkY = pose === 'attack' ? -2 : 0;
  const mode = recipe.weaponMode;

  if (mode === 'halberd') {
    stampAsciiSprite(b, WEAPON_HALBERD, pal, 40 + atkX, 5 + atkY);
  } else if (mode === 'greatsword' || mode === 'excalibur') {
    const wPal = mode === 'excalibur' ? { ...pal, m: '#fef08a', M: '#facc15', n: '#ca8a04' } : pal;
    stampAsciiSprite(b, WEAPON_GREATSWORD, wPal, 38 + atkX, 15 + atkY);
  } else if (mode === 'totsuka_flame') {
    const fPal = { ...pal, W: '#fef08a', m: '#fb923c', M: '#ef4444', n: '#991b1b' };
    stampAsciiSprite(b, WEAPON_GREATSWORD, fPal, 38 + atkX, 15 + atkY);
  } else if (mode === 'katana') {
    stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
  } else if (mode === 'triple_katana') {
    stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
    stampAsciiSprite(b, WEAPON_KATANA, pal, 4 - atkX, 20 + atkY, true);
    // Wado Ichimonji gripped cleanly across mouth!
    const mouthBlade = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    mouthBlade.line(20, 25, 48, 23, '#f8fafc', 1);
    mouthBlade.rect(19, 24, 3, 2, '#facc15');
    b.stampOutlined(mouthBlade, INK);
  } else if (mode === 'dual_blades') {
    stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
    stampAsciiSprite(b, WEAPON_KATANA, pal, 5 - atkX, 20 + atkY, true);
  } else if (mode === 'frieren_staff' || mode === 'staff') {
    const sPal = mode === 'frieren_staff' ? { ...pal, g: '#fde047', G: '#eab308', u: '#fca5a5', U: '#dc2626' } : pal;
    stampAsciiSprite(b, WEAPON_STAFF, sPal, 40 + atkX, 14 + atkY);
  } else if (mode === 'axe') {
    stampAsciiSprite(b, WEAPON_AXE, pal, 38 + atkX, 18 + atkY);
  } else if (mode === 'scythe') {
    stampAsciiSprite(b, WEAPON_SCYTHE, pal, 35 + atkX, 14 + atkY);
  } else if (mode === 'bow') {
    stampAsciiSprite(b, WEAPON_BOW, pal, 40 + atkX, 19 + atkY);
  } else if (mode === 'shield_sword') {
    stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
    // Crisp Knight Kite Shield on left hand!
    const sh = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    sh.fillPolygon([[13, 30], [23, 30], [23, 38], [18, 44], [13, 38]], pal.m);
    sh.line(18, 31, 18, 42, pal.G, 2);
    sh.line(14, 35, 22, 35, pal.G, 2);
    sh.set(18, 35, '#ffffff');
    b.stampOutlined(sh, INK);
  } else if (mode === 'flaming_fists' || mode === 'lightning_fists' || mode === 'void_fists') {
    // Mereoleona-style Dual Blazing Fists!
    const fLayer = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    const outer = mode === 'void_fists' ? '#7e22ce' : mode === 'lightning_fists' ? '#0284c7' : '#dc2626';
    const mid = mode === 'void_fists' ? '#d946ef' : mode === 'lightning_fists' ? '#38bdf8' : '#f97316';
    const core = mode === 'lightning_fists' ? '#e0f2fe' : '#fef08a';
    fLayer.drawPixelFlame(18 - atkX, 39, 9, 10, outer, mid, core, -2);
    fLayer.drawPixelFlame(43 + atkX, 38, 9, 11, outer, mid, core, 2);
    b.stampOutlined(fLayer, INK);
  } else if (mode === 'hollow_purple') {
    const orb = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    orb.ellipse(47 + atkX, 32 + atkY, 7, 7, '#7e22ce');
    orb.ellipse(47 + atkX, 32 + atkY, 5, 5, '#d946ef', false);
    orb.ellipse(47 + atkX, 32 + atkY, 2.5, 2.5, '#ffffff', false);
    b.stampOutlined(orb, INK);
  } else if (mode === 'rasenshuriken') {
    const rs = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    const ox = 46 + atkX;
    const oy = 32 + atkY;
    rs.rect(ox - 8, oy - 1, 17, 3, '#bae6fd');
    rs.rect(ox - 1, oy - 8, 3, 17, '#bae6fd');
    rs.ellipse(ox, oy, 4, 4, '#38bdf8');
    rs.ellipse(ox, oy, 2, 2, '#ffffff', false);
    b.stampOutlined(rs, INK);
  } else if (mode === 'chainsaw_arms') {
    const cs = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
    cs.fillPolygon([[40, 34], [58 + atkX, 26], [59 + atkX, 30], [41, 38]], '#94a3b8');
    cs.line(42, 35, 57 + atkX, 27, '#ffffff', 1);
    cs.fillPolygon([[19, 35], [5 - atkX, 29], [6 - atkX, 33], [19, 39]], '#94a3b8');
    b.stampOutlined(cs, INK);
  } else {
    // Auto fallback by hero/equipped weaponShape!
    if (fallbackShape === 'greatsword' || fallbackShape === 'dragonblade') {
      stampAsciiSprite(b, WEAPON_GREATSWORD, pal, 38 + atkX, 15 + atkY);
    } else if (fallbackShape === 'katana') {
      stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
    } else if (fallbackShape === 'spear') {
      stampAsciiSprite(b, WEAPON_HALBERD, pal, 40 + atkX, 5 + atkY);
    } else if (fallbackShape === 'axe') {
      stampAsciiSprite(b, WEAPON_AXE, pal, 38 + atkX, 18 + atkY);
    } else if (fallbackShape === 'scythe') {
      stampAsciiSprite(b, WEAPON_SCYTHE, pal, 35 + atkX, 14 + atkY);
    } else if (fallbackShape === 'bow') {
      stampAsciiSprite(b, WEAPON_BOW, pal, 40 + atkX, 19 + atkY);
    } else if (fallbackShape === 'staff' || fallbackShape === 'wand') {
      stampAsciiSprite(b, WEAPON_STAFF, pal, 40 + atkX, 14 + atkY);
    } else {
      stampAsciiSprite(b, WEAPON_KATANA, pal, 39 + atkX, 17 + atkY);
    }
  }

  // Crisp pixel energy slash arc during attack pose!
  if (pose === 'attack') {
    b.drawSwirlArc(42, 32, 16, 18, -1.2, 0.9, 2, recipe.auraHex, '#ffffff');
  }
}

function paintForegroundSparkles(
  b: PixelBuffer,
  hero: HeroDef,
  recipe: HeroSpriteRecipe,
  pose: HeroPose
): void {
  const sh = pose === 'idle1' ? 1 : pose === 'attack' ? -1 : 0;
  const aura = recipe.auraHex;

  // Ground shadow strictly below boots (never overwrites feet!)
  for (let y = 57; y <= 60; y += 1) {
    for (let x = 18; x <= 45; x += 1) {
      if (b.get(x, y) !== null) continue;
      const nx = (x - 31) / 13;
      const ny = (y - 58.5) / 1.8;
      if (nx * nx + ny * ny <= 1.0 && ((x + y) % 2 === 0 || nx * nx + ny * ny < 0.55)) {
        b.set(x, y, INK);
      }
    }
  }

  // Iconic Black-Outlined 4-Point Pixel Stars (Exact Yuno Reference Image!)
  if (hero.rarity === 'rare') {
    b.drawSparkle(11, 16 + sh, 1, '#ffffff', aura);
    b.drawSparkle(52, 22 - sh, 1, '#ffffff', aura);
  } else if (hero.rarity === 'epic') {
    b.drawSparkle(11, 14 + sh, 2, '#ffffff', aura, INK);
    b.drawSparkle(53, 18 - sh, 2, '#ffffff', aura, INK);
  } else if (hero.rarity === 'legendary') {
    b.drawSparkle(10, 13 + sh, 2, '#ffffff', '#ffd166', INK);
    b.drawSparkle(53, 14 - sh, 2, '#ffffff', aura, INK);
    b.drawSparkle(11, 49 - sh, 1, '#ffffff', aura);
  } else if (hero.rarity === 'mythic') {
    b.drawSparkle(10, 12 + sh, 3, '#ffffff', '#ffd166', INK);
    b.drawSparkle(54, 13 - sh, 2, '#ffffff', aura, INK);
    b.drawSparkle(10, 48 - sh, 2, '#ffffff', aura, INK);
    b.drawSparkle(53, 47 + sh, 2, '#ffffff', '#ffd166', INK);
  } else if (hero.rarity === 'secret') {
    b.drawSparkle(10, 11 + sh, 3, '#ffffff', '#00f5d4', INK);
    b.drawSparkle(54, 12 - sh, 3, '#ffffff', aura, INK);
    b.drawSparkle(19, 8 - sh, 2, '#ffffff', '#ffd166', INK);
    b.drawSparkle(10, 48 - sh, 2, '#ffffff', aura, INK);
    b.drawSparkle(54, 47 + sh, 2, '#ffffff', '#00f5d4', INK);
  }
}

// ============================================================================
// MASTER 64x64 LOGICAL BUILDER -> 128x128 NATIVE 2X INTEGER SPRITE!
// ============================================================================

export function buildAnimeFullBodyLogical64(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): PixelBuffer {
  const b = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
  const hero = HERO_MAP[heroId];
  if (!hero) return b;

  const recipe = getRecipe(hero);
  const wpnId = equipped?.weapon ?? null;
  const wpnGear = wpnId ? GEAR_MAP[wpnId] : null;
  const wingsGear = equipped?.wings ? GEAR_MAP[equipped.wings] : null;

  const metalHex = recipe.metalHex ?? wpnGear?.palette.primary ?? '#cbd5e1';
  const pal = buildPalette(recipe, metalHex);

  const bob = pose === 'idle1' ? 1 : 0;
  const bodyY = 30 + bob;
  const headY = 14 + bob;

  // 1. Back Elemental Aura & Rarity Vortex
  paintLogicalBackAura(b, hero, recipe, visualTier, pose);

  // 2. Back Wings, Lion Cape, Nine-Tails, Cloud Scarf, Grimoire
  paintLogicalBackProp(b, recipe, pal, wingsGear?.shape ?? null, pose);

  // 3. Hand-Pixeled Master Body Archetype (Yuno Coat / Asta Armor / Mereoleona Brawler / Shonen Hero)
  const bodyMap: Record<BaseArchetype, readonly string[]> = {
    royal_coat: BODY_ROYAL_COAT,
    demon_armor: BODY_DEMON_ARMOR,
    flame_brawler: BODY_FLAME_BRAWLER,
    shonen_fighter: BODY_SHONEN_FIGHTER,
  };
  const bodyOffsetY = recipe.archetype === 'royal_coat' ? bodyY - 2 : bodyY + 2;
  stampAsciiSprite(b, bodyMap[recipe.archetype], pal, 14, bodyOffsetY);
  applyOutfitPatternOverlay(b, recipe, bodyOffsetY);

  // 4. Hand-Pixeled 3/4 Anime Profile Head + Layered Hand-Pixeled Hair + Headgear
  const headMatrix = recipe.faceOverlay === 'grin' ? BASE_HEAD_GRIN : BASE_HEAD_34;
  stampAsciiSprite(b, headMatrix, pal, 22, headY + 1);
  paintFaceAndHeadOverlay(b, recipe, pal, headY, visualTier);

  // 5. Hand-Pixeled Oversized Fantasy / Anime Weapon
  paintLogicalWeapon(b, recipe, pal, wpnGear?.shape ?? hero.appearance.weaponShape, pose);

  // 6. Ground Shadow & Black-Outlined 4-Point Pixel Stars
  paintForegroundSparkles(b, hero, recipe, pose);

  return b;
}

/**
 * Framed 64x64 -> 128x128 Compact Full-Body Card Sprite (Gacha, Roster, Codex, HUD).
 * ALWAYS displays the full-body Anime Pixel Legends hero — NEVER a bust-up portrait!
 */
export function buildAnimeCardLogical64(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): PixelBuffer {
  const b = new PixelBuffer(LOGICAL_SIZE, LOGICAL_SIZE);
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

  for (let y = 0; y < LOGICAL_SIZE; y += 1) {
    for (let x = 0; x < LOGICAL_SIZE; x += 1) {
      if (y >= 53) {
        const tile = (Math.floor(x / 6) + Math.floor(y / 4)) % 2 === 0;
        b.set(x, y, y === 53 ? aura.sh : tile ? bgBot : '#0d0a17');
      } else if (y >= 36) {
        b.set(x, y, (x + y) % 2 === 0 && y > 45 ? aura.deep : bgTop);
      } else {
        b.set(x, y, bgTop);
      }
    }
  }

  if (hero.rarity !== 'common') {
    b.set(6, 7, '#ffffff');
    b.set(57, 9, aura.hi);
    b.set(51, 16, '#ffffff');
  }

  const sprite = buildAnimeFullBodyLogical64(heroId, visualTier, equipped, pose);
  b.stamp(sprite, 0, 0);
  return b;
}

// ============================================================================
// CACHED 128x128 NATIVE 2X INTEGER CANVAS & TRANSPARENT PNG ACCESSORS
// ============================================================================

export function getAnimePortraitCanvas(
  heroId: string,
  visualTier = 0,
  equipped: Record<GearSlot, string | null> | null = null,
  pose: HeroPose = 'idle0'
): HTMLCanvasElement {
  const wpnId = equipped?.weapon ?? 'def';
  const key = `card128_${heroId}_t${visualTier}_w${wpnId}_${pose}`;
  const existing = cardCanvasCache.get(key);
  if (existing) return existing;
  if (cardCanvasCache.size > 400) cardCanvasCache.clear();
  const canvas = renderBuffer2xCanvas(buildAnimeCardLogical64(heroId, visualTier, equipped, pose));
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
  const key = `card128png_${heroId}_t${visualTier}_w${wpnId}_${pose}`;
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
  const key = `fb128_${heroId}_t${visualTier}_w${wpnId}_g${wingId}_${pose}`;
  const existing = fullBodyCanvasCache.get(key);
  if (existing) return existing;
  if (fullBodyCanvasCache.size > 450) fullBodyCanvasCache.clear();
  const canvas = renderBuffer2xCanvas(
    buildAnimeFullBodyLogical64(heroId, visualTier, equipped, pose)
  );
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
  const key = `fb128png_${heroId}_t${visualTier}_w${wpnId}_g${wingId}_${pose}`;
  const existing = fullBodyPngCache.get(key);
  if (existing) return existing;
  if (fullBodyPngCache.size > 450) fullBodyPngCache.clear();
  const url = getAnimeFullBodyCanvas(heroId, visualTier, equipped, pose).toDataURL('image/png');
  fullBodyPngCache.set(key, url);
  return url;
}
