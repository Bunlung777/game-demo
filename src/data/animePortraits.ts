import { HERO_MAP } from './heroes';
import { GEAR_MAP } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearSlot, HeroDef } from '../types/game';

export type AnimeHair =
  | 'gojo_swept' // Swept-up fluffy white/bright spikes (JJK-inspired)
  | 'shadow_bangs' // Sharp sleek dark fringe over eyes (Solo Leveling-inspired)
  | 'flame_spiky' // Blazing upward flame/dragon spikes (Shonen-inspired)
  | 'empress_long' // Long royal flowing locks + side curls (Moon Empress)
  | 'saber_bun' // Noble braided bun + iconic ahoge strand (Fate-inspired)
  | 'twin_tails' // Energetic long twin tails
  | 'samurai_topknot' // High samurai ponytail + loose bangs
  | 'hime_bob' // Elegant straight hime-cut / bob
  | 'wild_beast' // Untamed wild lion/dragon mane
  | 'asym_covered' // Long asymmetrical bangs covering left eye
  | 'elf_braids' // Long twin silver braids
  | 'hooded_cowl'; // Mysterious assassin/demon hood

export type AnimeEyes =
  | 'blindfold_peek' // Iconic black blindfold with one glowing cyan eye peeking!
  | 'geass_hetero' // Dual-color glowing anime eyes (gold + crimson/pink)
  | 'arcane_rings' // Concentric glowing mystic rings (Rinnegan/Sharingan-inspired!)
  | 'predator_glow' // Intense glowing neon eyes in dark shadow
  | 'sparkle_big' // Large shimmering shoujo/healer anime eyes
  | 'sharp_samurai' // Narrow intense focused swordsman eyes
  | 'fox_smirk' // Clever sly curved kitsune eyes
  | 'anime_glasses' // Reflective sharp anime tactician glasses!
  | 'eyepatch_cool'; // Cool eyepatch over right eye + fierce left eye

export type AnimeMouth = 'calm' | 'smirk' | 'fang_grin' | 'gentle_smile' | 'stoic' | 'masked';

export type AnimeAccessory =
  | 'none'
  | 'kitsune_ears' // Fluffy fox ears!
  | 'cat_ears' // Cute agile cat ears!
  | 'elf_ears' // Long pointed elf ears
  | 'demon_horns' // Curved crimson/obsidian demon horns
  | 'dragon_horns' // Swept golden-flame dragon horns
  | 'moon_crest' // Glowing crescent moon forehead mark
  | 'raijin_halo' // Floating thunder-god drum ring behind shoulders!
  | 'angel_halo' // Radiant golden halo
  | 'scar_cheek' // Cool battle scar across cheek/eye
  | 'blush' // Cute anime rosy blush
  | 'laurel_crown' // Sun king golden laurel
  | 'half_hollow_mask'; // Half white-crimson demon mask on left cheek!

export interface AnimePortraitSpec {
  hair: AnimeHair;
  eyes: AnimeEyes;
  mouth: AnimeMouth;
  accessory: AnimeAccessory;
  accessory2?: AnimeAccessory;
  skin: string;
  altEyeColor: string;
  collarStyle: 'high_sorcerer' | 'royal_cloak' | 'shrine' | 'knight_plate' | 'scarf' | 'hood';
  bgMood: 'eclipse' | 'void' | 'inferno' | 'frost' | 'storm' | 'holy';
}

const SKIN_PALETTE = ['#ffe4cc', '#f6c8a4', '#dba076', '#e8f1fa', '#ece2f7'];

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// Handcrafted iconic anime-inspired faces for ALL Secret (5), Mythic (10), Legendary (15), and Core Heroes!
const BESPOKE_ANIME_FACES: Record<string, Partial<AnimePortraitSpec>> = {
  // === 5 SECRET (0.05%) ULTRA-UNIQUE ANIME ICONS ===
  h_sec_aether: {
    hair: 'gojo_swept',
    eyes: 'blindfold_peek',
    mouth: 'smirk',
    accessory: 'angel_halo',
    skin: '#f2f6ff',
    altEyeColor: '#00f5d4',
    collarStyle: 'high_sorcerer',
    bgMood: 'holy',
  },
  h_sec_nyx: {
    hair: 'shadow_bangs',
    eyes: 'predator_glow',
    mouth: 'smirk',
    accessory: 'demon_horns',
    skin: '#ebe2f7',
    altEyeColor: '#00f5d4',
    collarStyle: 'high_sorcerer',
    bgMood: 'void',
  },
  h_sec_ignis: {
    hair: 'flame_spiky',
    eyes: 'arcane_rings',
    mouth: 'fang_grin',
    accessory: 'dragon_horns',
    accessory2: 'scar_cheek',
    skin: '#e0a57c',
    altEyeColor: '#ffd166',
    collarStyle: 'scarf',
    bgMood: 'inferno',
  },
  h_sec_glacia: {
    hair: 'elf_braids',
    eyes: 'sparkle_big',
    mouth: 'gentle_smile',
    accessory: 'elf_ears',
    accessory2: 'moon_crest',
    skin: '#eef6ff',
    altEyeColor: '#67e8f9',
    collarStyle: 'royal_cloak',
    bgMood: 'frost',
  },
  h_sec_zeus: {
    hair: 'flame_spiky',
    eyes: 'predator_glow',
    mouth: 'smirk',
    accessory: 'raijin_halo',
    accessory2: 'scar_cheek',
    skin: '#f5c8a2',
    altEyeColor: '#ffd166',
    collarStyle: 'royal_cloak',
    bgMood: 'storm',
  },

  // === FEATURED LIMITED MYTHIC ===
  h_selena_eclipse: {
    hair: 'empress_long',
    eyes: 'geass_hetero',
    mouth: 'calm',
    accessory: 'moon_crest',
    accessory2: 'angel_halo',
    skin: '#ffe6d2',
    altEyeColor: '#ffd166',
    collarStyle: 'royal_cloak',
    bgMood: 'eclipse',
  },

  // === 9 MORE MYTHIC ===
  h_obsidian: {
    hair: 'shadow_bangs',
    eyes: 'arcane_rings',
    mouth: 'smirk',
    accessory: 'demon_horns',
    skin: '#ede4f5',
    altEyeColor: '#ff2e63',
    collarStyle: 'high_sorcerer',
    bgMood: 'void',
  },
  h_chronos: {
    hair: 'asym_covered',
    eyes: 'geass_hetero',
    mouth: 'calm',
    accessory: 'angel_halo',
    skin: '#eef4fc',
    altEyeColor: '#ffd166',
    collarStyle: 'high_sorcerer',
    bgMood: 'storm',
  },
  h_phoenixia: {
    hair: 'empress_long',
    eyes: 'sparkle_big',
    mouth: 'gentle_smile',
    accessory: 'angel_halo',
    accessory2: 'blush',
    skin: '#ffe4cc',
    altEyeColor: '#ffd166',
    collarStyle: 'royal_cloak',
    bgMood: 'inferno',
  },
  h_myth_valkyria: {
    hair: 'saber_bun',
    eyes: 'sharp_samurai',
    mouth: 'calm',
    accessory: 'angel_halo',
    skin: '#ffe4cc',
    altEyeColor: '#56e39f',
    collarStyle: 'knight_plate',
    bgMood: 'holy',
  },
  h_myth_crimson: {
    hair: 'flame_spiky',
    eyes: 'predator_glow',
    mouth: 'fang_grin',
    accessory: 'half_hollow_mask',
    skin: '#f2c19c',
    altEyeColor: '#ffd166',
    collarStyle: 'high_sorcerer',
    bgMood: 'inferno',
  },
  h_myth_borealis: {
    hair: 'empress_long',
    eyes: 'sparkle_big',
    mouth: 'gentle_smile',
    accessory: 'moon_crest',
    skin: '#e8f4ff',
    altEyeColor: '#c084fc',
    collarStyle: 'royal_cloak',
    bgMood: 'frost',
  },
  h_myth_zephyrus: {
    hair: 'samurai_topknot',
    eyes: 'sharp_samurai',
    mouth: 'stoic',
    accessory: 'scar_cheek',
    skin: '#f6c8a4',
    altEyeColor: '#38bdf8',
    collarStyle: 'scarf',
    bgMood: 'storm',
  },
  h_myth_solarius: {
    hair: 'gojo_swept',
    eyes: 'geass_hetero',
    mouth: 'smirk',
    accessory: 'laurel_crown',
    skin: '#ffe0c2',
    altEyeColor: '#ff4d6d',
    collarStyle: 'royal_cloak',
    bgMood: 'holy',
  },
  h_myth_morpheus: {
    hair: 'asym_covered',
    eyes: 'arcane_rings',
    mouth: 'masked',
    accessory: 'moon_crest',
    skin: '#ece2f7',
    altEyeColor: '#ff4d8d',
    collarStyle: 'hood',
    bgMood: 'void',
  },

  // === 15 LEGENDARY ANIME ARCHETYPES ===
  h_drago: { hair: 'wild_beast', eyes: 'sharp_samurai', mouth: 'fang_grin', accessory: 'dragon_horns', accessory2: 'scar_cheek', skin: '#dca279', collarStyle: 'scarf', bgMood: 'inferno' },
  h_noctis: { hair: 'asym_covered', eyes: 'arcane_rings', mouth: 'masked', accessory: 'none', skin: '#ece2f7', altEyeColor: '#ff2e63', collarStyle: 'high_sorcerer', bgMood: 'void' },
  h_aurora: { hair: 'twin_tails', eyes: 'sparkle_big', mouth: 'gentle_smile', accessory: 'elf_ears', accessory2: 'blush', skin: '#ffe4cc', collarStyle: 'knight_plate', bgMood: 'holy' },
  h_leg_kagura: { hair: 'empress_long', eyes: 'fox_smirk', mouth: 'gentle_smile', accessory: 'kitsune_ears', accessory2: 'blush', skin: '#ffe6d4', collarStyle: 'shrine', bgMood: 'inferno' },
  h_leg_ryoma: { hair: 'samurai_topknot', eyes: 'sharp_samurai', mouth: 'stoic', accessory: 'scar_cheek', skin: '#f6c8a4', collarStyle: 'scarf', bgMood: 'storm' },
  h_leg_freya: { hair: 'elf_braids', eyes: 'sparkle_big', mouth: 'calm', accessory: 'elf_ears', skin: '#edf6ff', collarStyle: 'royal_cloak', bgMood: 'frost' },
  h_leg_lucifer: { hair: 'shadow_bangs', eyes: 'geass_hetero', mouth: 'smirk', accessory: 'demon_horns', skin: '#ebe2f7', altEyeColor: '#ff4d6d', collarStyle: 'high_sorcerer', bgMood: 'void' },
  h_leg_apollo: { hair: 'gojo_swept', eyes: 'sharp_samurai', mouth: 'smirk', accessory: 'laurel_crown', skin: '#f7caa6', collarStyle: 'royal_cloak', bgMood: 'holy' },
  h_leg_leviathan: { hair: 'empress_long', eyes: 'predator_glow', mouth: 'stoic', accessory: 'dragon_horns', skin: '#e6f2fa', collarStyle: 'knight_plate', bgMood: 'frost' },
  h_leg_titus: { hair: 'wild_beast', eyes: 'eyepatch_cool', mouth: 'smirk', accessory: 'scar_cheek', skin: '#dba076', collarStyle: 'knight_plate', bgMood: 'holy' },
  h_leg_sylvia: { hair: 'hime_bob', eyes: 'anime_glasses', mouth: 'calm', accessory: 'none', skin: '#ffe4cc', collarStyle: 'high_sorcerer', bgMood: 'storm' },
  h_leg_dante: { hair: 'gojo_swept', eyes: 'sharp_samurai', mouth: 'fang_grin', accessory: 'scar_cheek', skin: '#f6c8a4', collarStyle: 'royal_cloak', bgMood: 'inferno' },
  h_leg_lilith: { hair: 'twin_tails', eyes: 'fox_smirk', mouth: 'fang_grin', accessory: 'demon_horns', skin: '#eee3f7', collarStyle: 'high_sorcerer', bgMood: 'void' },
  h_leg_seraph: { hair: 'saber_bun', eyes: 'sparkle_big', mouth: 'gentle_smile', accessory: 'angel_halo', skin: '#ffe6d2', collarStyle: 'shrine', bgMood: 'holy' },
  h_leg_bjorn: { hair: 'wild_beast', eyes: 'eyepatch_cool', mouth: 'stoic', accessory: 'scar_cheek', skin: '#e5bc9c', collarStyle: 'scarf', bgMood: 'frost' },

  // === CORE STARTERS & ICONIC EPICS ===
  h_kaelos: { hair: 'gojo_swept', eyes: 'sharp_samurai', mouth: 'stoic', accessory: 'scar_cheek', skin: '#f5c6a0', collarStyle: 'knight_plate', bgMood: 'holy' },
  h_seraphina: { hair: 'empress_long', eyes: 'sparkle_big', mouth: 'gentle_smile', accessory: 'moon_crest', accessory2: 'blush', skin: '#ffe4cc', collarStyle: 'royal_cloak', bgMood: 'inferno' },
  h_kai: { hair: 'flame_spiky', eyes: 'sharp_samurai', mouth: 'masked', accessory: 'none', skin: '#f5c6a0', collarStyle: 'scarf', bgMood: 'void' },
  h_frostia: { hair: 'elf_braids', eyes: 'sparkle_big', mouth: 'calm', accessory: 'elf_ears', skin: '#eaf4ff', collarStyle: 'royal_cloak', bgMood: 'frost' },
  h_raiden: { hair: 'samurai_topknot', eyes: 'sharp_samurai', mouth: 'stoic', accessory: 'raijin_halo', skin: '#f5c6a0', collarStyle: 'shrine', bgMood: 'storm' },
  h_lumina: { hair: 'hime_bob', eyes: 'sparkle_big', mouth: 'gentle_smile', accessory: 'angel_halo', accessory2: 'blush', skin: '#ffe4cc', collarStyle: 'shrine', bgMood: 'holy' },
  h_ep_sakura: { hair: 'hime_bob', eyes: 'sparkle_big', mouth: 'gentle_smile', accessory: 'cat_ears', accessory2: 'blush', skin: '#ffe6d4', collarStyle: 'shrine', bgMood: 'holy' },
  h_ep_fenrir: { hair: 'wild_beast', eyes: 'predator_glow', mouth: 'fang_grin', accessory: 'kitsune_ears', skin: '#e8f1fa', collarStyle: 'scarf', bgMood: 'frost' },
  h_ep_volt: { hair: 'flame_spiky', eyes: 'anime_glasses', mouth: 'smirk', accessory: 'raijin_halo', skin: '#f5c6a0', collarStyle: 'high_sorcerer', bgMood: 'storm' },
  h_ep_vesper: { hair: 'asym_covered', eyes: 'eyepatch_cool', mouth: 'smirk', accessory: 'moon_crest', skin: '#ede4f5', collarStyle: 'hood', bgMood: 'void' },
};

const ALL_HAIRS: AnimeHair[] = [
  'gojo_swept',
  'shadow_bangs',
  'flame_spiky',
  'empress_long',
  'saber_bun',
  'twin_tails',
  'samurai_topknot',
  'hime_bob',
  'wild_beast',
  'asym_covered',
  'elf_braids',
  'hooded_cowl',
];

const ALL_EYES: AnimeEyes[] = [
  'sparkle_big',
  'sharp_samurai',
  'fox_smirk',
  'anime_glasses',
  'eyepatch_cool',
  'geass_hetero',
  'predator_glow',
  'arcane_rings',
  'blindfold_peek',
];

const ALL_MOUTHS: AnimeMouth[] = ['calm', 'smirk', 'fang_grin', 'gentle_smile', 'stoic', 'masked'];

const ALL_ACC: AnimeAccessory[] = [
  'none',
  'kitsune_ears',
  'cat_ears',
  'elf_ears',
  'demon_horns',
  'moon_crest',
  'scar_cheek',
  'blush',
  'angel_halo',
];

export function getAnimePortraitSpec(heroDef: HeroDef): AnimePortraitSpec {
  const ov = BESPOKE_ANIME_FACES[heroDef.id] ?? {};
  const h = hashStr(heroDef.id);
  const bgMap: Record<HeroDef['element'], AnimePortraitSpec['bgMood']> = {
    fire: 'inferno',
    ice: 'frost',
    light: 'holy',
    shadow: 'void',
    storm: 'storm',
  };
  const roleCollar: Record<HeroDef['role'], AnimePortraitSpec['collarStyle']> = {
    tank: 'knight_plate',
    striker: 'scarf',
    mage: 'high_sorcerer',
    healer: 'shrine',
    assassin: 'hood',
  };

  return {
    hair: ov.hair ?? ALL_HAIRS[h % ALL_HAIRS.length],
    eyes: ov.eyes ?? ALL_EYES[(h >> 3) % (heroDef.rarity === 'common' ? 5 : ALL_EYES.length)],
    mouth: ov.mouth ?? ALL_MOUTHS[(h >> 6) % ALL_MOUTHS.length],
    accessory: ov.accessory ?? ALL_ACC[(h >> 9) % ALL_ACC.length],
    accessory2: ov.accessory2,
    skin: ov.skin ?? SKIN_PALETTE[(h >> 12) % SKIN_PALETTE.length],
    altEyeColor: ov.altEyeColor ?? (heroDef.element === 'light' ? '#38bdf8' : '#ffd166'),
    collarStyle: ov.collarStyle ?? roleCollar[heroDef.role],
    bgMood: ov.bgMood ?? bgMap[heroDef.element],
  };
}

const portraitCache = new Map<string, HTMLCanvasElement>();

function buildAnimePortraitBuffer(
  heroDef: HeroDef,
  visualTier: number,
  equipped: Record<GearSlot, string | null>
): PixelBuffer {
  const b = new PixelBuffer(48, 48);
  const app = heroDef.appearance;
  const spec = getAnimePortraitSpec(heroDef);
  const hairR = makeRamp(app.hair);
  const skinR = makeRamp(spec.skin);
  const trimR = makeRamp(app.trim);
  const armorR = makeRamp(app.armorPrimary);

  // 1. Back Accessories: Raijin Thunder Drums / Angel Halo / Back Hair!
  if (spec.accessory === 'raijin_halo' || spec.accessory2 === 'raijin_halo') {
    b.ellipse(24, 24, 19, 17, '#ffd166', false);
    b.ellipse(24, 24, 16, 14, '#140c24', false);
    for (const [dx, dy] of [
      [10, 12],
      [38, 12],
      [7, 24],
      [41, 24],
      [14, 7],
      [34, 7],
    ]) {
      b.ellipse(dx, dy, 3.2, 3.2, '#ffd166', true);
      b.set(dx, dy, '#ff4d6d');
    }
  }

  if (spec.accessory === 'angel_halo' || spec.accessory2 === 'angel_halo' || visualTier >= 4) {
    b.ellipse(24, 5, 11, 2.6, '#ffd166', false);
    b.ellipse(24, 5, 8, 1.3, '#ffffff', false);
  }

  // Back Hair Layer (creates unmistakable silhouette!)
  if (spec.hair === 'empress_long' || spec.hair === 'elf_braids') {
    b.shadedRect(10, 13, 28, 30, hairR.sh);
    b.tri(10, 22, 5, 45, 15, 45, app.hair, true);
    b.tri(38, 22, 43, 45, 33, 45, app.hair, true);
    if (spec.hair === 'elf_braids') {
      b.rect(11, 30, 4, 16, app.hair);
      b.rect(33, 30, 4, 16, app.hair);
      b.rect(11, 35, 4, 2, app.trim);
      b.rect(33, 35, 4, 2, app.trim);
      b.rect(11, 41, 4, 2, '#ffd166');
      b.rect(33, 41, 4, 2, '#ffd166');
    }
  } else if (spec.hair === 'twin_tails') {
    b.tri(12, 14, 2, 38, 11, 37, app.hair, true);
    b.tri(36, 14, 46, 38, 37, 37, app.hair, true);
    b.rect(10, 14, 4, 3, app.trim);
    b.rect(34, 14, 4, 3, app.trim);
  } else if (spec.hair === 'samurai_topknot') {
    b.tri(24, 4, 17, 12, 31, 12, hairR.sh, true);
    b.tri(24, 3, 34, 1, 39, 13, app.hair, true);
    b.rect(21, 7, 6, 3, app.trim);
  } else if (spec.hair === 'saber_bun') {
    b.ellipse(24, 8, 7, 5, hairR.mid, true);
    b.rect(18, 9, 12, 2, app.trim);
    // Iconic Anime Ahoge!
    b.line(24, 4, 27, 1, app.hair, 2);
    b.set(29, 2, app.hairLight);
  } else if (spec.hair === 'wild_beast') {
    b.tri(12, 12, 3, 24, 13, 28, hairR.sh, true);
    b.tri(36, 12, 45, 24, 35, 28, hairR.sh, true);
    b.tri(15, 8, 9, 2, 20, 10, app.hair, true);
    b.tri(33, 8, 39, 2, 28, 10, app.hair, true);
  } else if (spec.hair === 'hooded_cowl') {
    b.ellipse(24, 22, 17, 16, app.armorPrimary, true);
    b.ellipse(24, 23, 13, 13, '#110a1f', false);
  }

  // 2. Shoulders, Neck & Iconic Anime Collar
  b.shadedRect(20, 32, 8, 6, skinR.sh);
  b.shadedRect(10, 37, 28, 11, app.armorPrimary);
  if (spec.collarStyle === 'high_sorcerer') {
    b.tri(11, 38, 16, 29, 20, 39, armorR.deep, true);
    b.tri(37, 38, 32, 29, 28, 39, armorR.deep, true);
    b.line(16, 29, 20, 38, trimR.hi, 1);
    b.line(32, 29, 28, 38, trimR.hi, 1);
    b.rect(23, 40, 2, 6, app.auraColor);
  } else if (spec.collarStyle === 'royal_cloak') {
    b.tri(7, 47, 14, 35, 22, 47, app.trim, true);
    b.tri(41, 47, 34, 35, 26, 47, app.trim, true);
    b.ellipse(24, 40, 3, 3, '#ffd166', true);
    b.set(24, 40, app.auraColor);
  } else if (spec.collarStyle === 'shrine') {
    b.shadedRect(12, 37, 24, 11, '#f8fafc');
    b.line(16, 37, 24, 45, app.trim, 3);
    b.line(32, 37, 24, 45, app.trim, 3);
    b.rect(22, 43, 4, 3, '#ffd166');
  } else if (spec.collarStyle === 'scarf') {
    b.shadedRect(14, 34, 20, 6, app.trim);
    b.line(15, 36, 33, 36, trimR.hi, 1);
    b.tri(14, 39, 9, 47, 19, 47, app.trim, true);
  } else if (spec.collarStyle === 'knight_plate') {
    b.ellipse(11, 40, 6, 4.5, '#ffd166', true);
    b.ellipse(37, 40, 6, 4.5, '#ffd166', true);
    b.rect(21, 39, 6, 5, app.auraColor);
  } else {
    b.shadedRect(13, 36, 22, 12, armorR.deep);
    b.line(15, 37, 33, 37, app.trim, 2);
  }

  // 3. Ears (Normal / Elf Ears)
  if (spec.accessory === 'elf_ears' || spec.accessory2 === 'elf_ears') {
    b.tri(13, 22, 6, 20, 13, 26, spec.skin, true);
    b.tri(35, 22, 42, 20, 35, 26, spec.skin, true);
  } else {
    b.rect(12, 22, 2, 4, skinR.sh);
    b.rect(34, 22, 2, 4, skinR.sh);
  }

  // 4. Sculpted Anime Head & Chin (22x23 pixels — super expressive!)
  b.ellipse(24, 21, 10.8, 10.5, spec.skin, true);
  b.tri(15, 26, 24, 34, 33, 26, spec.skin, true);
  // Subtle under-bang & chin shading
  b.line(17, 29, 24, 33, skinR.sh, 1);
  b.line(31, 29, 24, 33, skinR.sh, 1);

  // 5. EXPRESSIVE ANIME EYES (9 Unmistakable Styles!)
  if (spec.eyes === 'blindfold_peek') {
    // Iconic Gojo-style black blindfold with ONE glowing diamond cyan eye peeking out!
    b.shadedRect(13, 18, 22, 7, '#141224');
    b.line(13, 18, 35, 18, '#334155', 1);
    b.line(13, 24, 35, 24, '#334155', 1);
    // Glowing Six-Eyes peeking on right side!
    b.rect(26, 20, 6, 4, '#ffffff');
    b.rect(27, 20, 4, 4, spec.altEyeColor);
    b.rect(28, 21, 2, 2, '#ffffff');
    b.set(27, 20, '#ffffff');
  } else if (spec.eyes === 'arcane_rings') {
    // Glowing concentric Sharingan/Rinnegan-inspired mystic eyes!
    for (const ex of [16, 27]) {
      b.rect(ex, 20, 5, 5, '#12081c');
      b.rect(ex, 21, 5, 3, spec.altEyeColor);
      b.rect(ex + 1, 21, 3, 3, '#ff2e63');
      b.set(ex + 2, 22, '#12081c');
      b.set(ex + 1, 21, '#ffffff');
    }
    b.line(15, 18, 21, 19, hairR.deep, 1);
    b.line(33, 18, 27, 19, hairR.deep, 1);
  } else if (spec.eyes === 'predator_glow') {
    // Intense shadowed brow + neon glowing eyes + upward flare!
    b.rect(14, 18, 20, 3, '#160d26');
    for (const ex of [16, 27]) {
      b.rect(ex, 20, 5, 4, '#140c24');
      b.rect(ex + 1, 21, 4, 2, app.auraColor);
      b.set(ex + 2, 21, '#ffffff');
    }
    b.line(31, 21, 35, 19, app.auraColor, 1); // glowing aura trail from eye!
  } else if (spec.eyes === 'sparkle_big') {
    // Big luminous anime eyes (5x6) with eyelashes & dual catchlights!
    for (const ex of [15, 27]) {
      b.rect(ex, 19, 6, 1, '#1b142c'); // upper eyelash
      b.rect(ex, 20, 6, 5, '#ffffff');
      b.rect(ex + 1, 20, 4, 5, app.eye);
      b.rect(ex + 2, 22, 2, 2, shadeColor(app.eye, -0.45));
      b.set(ex + 1, 20, '#ffffff'); // sparkle 1
      b.set(ex + 4, 23, '#ffffff'); // sparkle 2
    }
    b.line(16, 17, 20, 17, hairR.sh, 1);
    b.line(28, 17, 32, 17, hairR.sh, 1);
  } else if (spec.eyes === 'geass_hetero') {
    // Dual-color noble heterochromia eyes (Left = app.eye, Right = altEyeColor!)
    b.rect(15, 19, 6, 1, '#181028');
    b.rect(15, 20, 6, 5, '#ffffff');
    b.rect(16, 20, 4, 4, app.eye);
    b.rect(17, 21, 2, 2, '#140c24');
    b.set(16, 20, '#ffffff');

    b.rect(27, 19, 6, 1, '#181028');
    b.rect(27, 20, 6, 5, '#ffffff');
    b.rect(28, 20, 4, 4, spec.altEyeColor);
    b.rect(29, 21, 2, 2, '#ffffff');
    b.set(28, 20, '#ffffff');
  } else if (spec.eyes === 'fox_smirk') {
    // Clever sly curved kitsune eyes
    b.line(15, 22, 18, 20, '#181028', 1);
    b.line(18, 20, 21, 22, '#181028', 1);
    b.rect(17, 21, 3, 2, app.eye);
    b.line(27, 22, 30, 20, '#181028', 1);
    b.line(30, 20, 33, 22, '#181028', 1);
    b.rect(28, 21, 3, 2, app.eye);
  } else if (spec.eyes === 'anime_glasses') {
    // Tactician eyes + gleaming anime glasses frames!
    for (const ex of [15, 27]) {
      b.rect(ex, 20, 6, 4, '#ffffff');
      b.rect(ex + 1, 21, 4, 3, app.eye);
      b.set(ex + 2, 22, '#140c24');
      b.rect(ex - 1, 19, 8, 1, '#e2e8f0');
      b.rect(ex - 1, 24, 8, 1, '#e2e8f0');
      b.rect(ex - 1, 19, 1, 6, '#e2e8f0');
      b.rect(ex + 6, 19, 1, 6, '#e2e8f0');
      b.line(ex, 20, ex + 2, 22, '#ffffff', 1); // anime glass shine!
    }
    b.rect(22, 21, 4, 1, '#e2e8f0');
  } else if (spec.eyes === 'eyepatch_cool') {
    // Cool eyepatch on left + fierce eye on right!
    b.line(14, 16, 34, 24, '#181226', 1);
    b.shadedRect(15, 19, 7, 6, '#1c182e');
    b.rect(27, 20, 6, 4, '#ffffff');
    b.rect(28, 20, 4, 4, app.eye);
    b.set(29, 21, '#12081c');
    b.set(28, 20, '#ffffff');
    b.line(27, 18, 33, 19, hairR.deep, 1);
  } else {
    // sharp_samurai focused anime eyes
    for (const ex of [15, 27]) {
      b.rect(ex, 20, 6, 1, '#140c24');
      b.rect(ex, 21, 6, 3, '#ffffff');
      b.rect(ex + 1, 21, 4, 3, app.eye);
      b.set(ex + 2, 22, '#12081c');
      b.set(ex + 1, 21, '#ffffff');
    }
    b.line(15, 18, 21, 19, hairR.deep, 1);
    b.line(33, 18, 27, 19, hairR.deep, 1);
  }

  // 6. Nose & Expressive Mouth / Ninja Mask!
  b.set(24, 25, skinR.sh);
  if (spec.mouth === 'masked') {
    b.shadedRect(14, 26, 20, 8, app.armorSecondary);
    b.line(14, 26, 34, 26, app.trim, 2);
  } else if (spec.mouth === 'fang_grin') {
    b.rect(20, 28, 8, 3, '#6b1228');
    b.rect(21, 28, 6, 1, '#ffffff');
    b.set(21, 29, '#ffffff'); // anime fang 1!
    b.set(26, 29, '#ffffff'); // anime fang 2!
  } else if (spec.mouth === 'smirk') {
    b.line(21, 29, 26, 29, '#7a3b42', 1);
    b.set(27, 28, '#7a3b42');
  } else if (spec.mouth === 'gentle_smile') {
    b.line(22, 29, 26, 29, '#c96775', 1);
    b.set(21, 28, '#c96775');
    b.set(27, 28, '#c96775');
  } else if (spec.mouth === 'stoic') {
    b.line(21, 29, 27, 29, '#7a4b4b', 1);
  } else {
    b.line(22, 29, 26, 29, '#9e5a63', 1);
  }

  // 7. Facial Accents (Half-Hollow Mask, Scar, Blush, Moon Crest!)
  const hasAcc = (a: AnimeAccessory) => spec.accessory === a || spec.accessory2 === a;
  if (hasAcc('half_hollow_mask')) {
    b.tri(14, 17, 13, 30, 23, 27, '#f8fafc', true);
    b.line(15, 20, 20, 23, '#ff2e63', 1);
    b.line(15, 25, 21, 26, '#ff2e63', 1);
    b.rect(16, 21, 4, 2, '#140c24');
    b.set(17, 21, '#ffd166');
  }
  if (hasAcc('scar_cheek')) {
    b.line(28, 25, 33, 29, '#b8324a', 1);
    b.set(30, 26, '#ff8fab');
  }
  if (hasAcc('blush')) {
    b.rect(15, 25, 3, 2, '#ff8fab');
    b.rect(30, 25, 3, 2, '#ff8fab');
  }
  if (hasAcc('moon_crest')) {
    b.ellipse(24, 15, 2.5, 2.5, '#ffd166', false);
    b.ellipse(25, 14.5, 2, 2, spec.skin, false);
  }

  // 8. Front Hair Bangs & Iconic Anime Silhouettes (12 Styles!)
  if (spec.hair === 'gojo_swept') {
    b.ellipse(24, 12, 12, 6, app.hair, true);
    b.tri(13, 12, 10, 4, 19, 10, app.hair, true);
    b.tri(21, 9, 24, 2, 28, 9, app.hair, true);
    b.tri(29, 10, 38, 4, 35, 12, app.hair, true);
    b.tri(15, 14, 18, 20, 21, 14, app.hair, true);
    b.tri(27, 14, 30, 19, 33, 14, app.hair, true);
    b.line(16, 9, 31, 9, app.hairLight, 2);
  } else if (spec.hair === 'flame_spiky') {
    b.ellipse(24, 12, 12, 5.5, app.hair, true);
    b.tri(12, 12, 7, 3, 17, 10, app.hair, true);
    b.tri(17, 9, 19, 1, 24, 9, app.hair, true);
    b.tri(24, 9, 29, 1, 31, 9, app.hair, true);
    b.tri(31, 10, 41, 3, 36, 12, app.hair, true);
    b.tri(20, 13, 24, 21, 27, 13, app.hair, true);
    b.line(17, 8, 31, 8, app.hairLight, 1);
  } else if (spec.hair === 'shadow_bangs') {
    b.ellipse(24, 12, 12, 6, app.hair, true);
    b.tri(13, 13, 15, 23, 19, 14, app.hair, true);
    b.tri(19, 13, 23, 22, 26, 13, app.hair, true);
    b.tri(27, 13, 31, 22, 35, 13, app.hair, true);
    b.line(16, 10, 32, 10, app.hairLight, 1);
  } else if (spec.hair === 'asym_covered') {
    b.ellipse(24, 12, 12, 6, app.hair, true);
    // Sweeping bang dramatically covering left eye!
    b.tri(13, 12, 14, 27, 25, 14, app.hair, true);
    b.tri(26, 13, 35, 19, 36, 12, app.hair, true);
    b.line(15, 10, 30, 10, app.hairLight, 1);
  } else if (spec.hair === 'hime_bob') {
    b.ellipse(24, 12, 12.5, 6, app.hair, true);
    b.rect(12, 14, 4, 19, app.hair);
    b.rect(32, 14, 4, 19, app.hair);
    b.rect(15, 13, 18, 4, app.hair);
    b.line(16, 11, 32, 11, app.hairLight, 2);
  } else if (spec.hair === 'hooded_cowl') {
    b.tri(12, 14, 17, 21, 22, 13, app.hair, true);
    b.tri(26, 13, 31, 20, 36, 14, app.hair, true);
    b.line(11, 12, 37, 12, app.trim, 2);
  } else {
    // empress_long, saber_bun, twin_tails, samurai_topknot, wild_beast, elf_braids
    b.ellipse(24, 12, 12, 5.8, app.hair, true);
    b.tri(12, 13, 12, 25, 17, 15, app.hair, true);
    b.tri(36, 13, 36, 25, 31, 15, app.hair, true);
    b.tri(18, 13, 21, 19, 24, 13, app.hair, true);
    b.tri(24, 13, 28, 19, 31, 13, app.hair, true);
    b.line(16, 10, 32, 10, app.hairLight, 2);
  }

  // 9. Top Head Accessories (Kitsune Fox Ears, Cat Ears, Demon/Dragon Horns, Laurel Crown!)
  if (hasAcc('kitsune_ears')) {
    b.tri(11, 14, 9, 2, 19, 9, app.hair, true);
    b.tri(12, 12, 11, 5, 17, 9, '#fda4af', false);
    b.tri(37, 14, 39, 2, 29, 9, app.hair, true);
    b.tri(36, 12, 37, 5, 31, 9, '#fda4af', false);
  }
  if (hasAcc('cat_ears')) {
    b.tri(12, 12, 12, 4, 19, 9, app.hair, true);
    b.tri(13, 11, 13, 6, 17, 9, '#fbcfe8', false);
    b.tri(36, 12, 36, 4, 29, 9, app.hair, true);
    b.tri(35, 11, 35, 6, 31, 9, '#fbcfe8', false);
  }
  if (hasAcc('demon_horns')) {
    b.tri(14, 12, 6, 2, 17, 8, '#ff2e63', true);
    b.tri(34, 12, 42, 2, 31, 8, '#ff2e63', true);
    b.line(14, 10, 7, 3, '#ffd166', 1);
    b.line(34, 10, 41, 3, '#ffd166', 1);
  }
  if (hasAcc('dragon_horns')) {
    b.tri(14, 11, 5, 4, 17, 7, '#ffd166', true);
    b.tri(34, 11, 43, 4, 31, 7, '#ffd166', true);
    b.line(14, 9, 6, 4, '#ffffff', 1);
    b.line(34, 9, 42, 4, '#ffffff', 1);
  }
  if (hasAcc('laurel_crown')) {
    b.line(12, 11, 36, 11, '#ffd166', 2);
    b.set(14, 9, '#ffe66d');
    b.set(20, 9, '#ffe66d');
    b.set(28, 9, '#ffe66d');
    b.set(34, 9, '#ffe66d');
  }

  // Equipped Hat accent gleam (keeps hero's anime face fully recognizable!)
  const hatItem = equipped.hat ? GEAR_MAP[equipped.hat] : null;
  if (hatItem) {
    b.rect(18, 6, 12, 3, hatItem.palette.primary);
    b.rect(22, 5, 4, 3, hatItem.palette.accent);
  }

  b.applyColoredOutline();
  return b;
}

export function drawAnimeHeroPortrait(
  ctx: CanvasRenderingContext2D,
  heroId: string,
  visualTier: number,
  equipped: Record<GearSlot, string | null>,
  size: number
): void {
  const heroDef = HERO_MAP[heroId];
  if (!heroDef) return;

  const spec = getAnimePortraitSpec(heroDef);
  const app = heroDef.appearance;
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;

  // Mood-matched anime backdrop gradient!
  const moodColors: Record<AnimePortraitSpec['bgMood'], [string, string]> = {
    eclipse: ['#280d45', '#6b21a8'],
    void: ['#120824', '#4a044e'],
    inferno: ['#2e0d0c', '#9a3412'],
    frost: ['#0a2540', '#0369a1'],
    storm: ['#0d1c3d', '#1d4ed8'],
    holy: ['#2c210b', '#a16207'],
  };
  const [cTop, cBot] = moodColors[spec.bgMood];
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle diagonal anime shine stripe
  ctx.fillStyle = `${app.auraColor}30`;
  ctx.beginPath();
  ctx.moveTo(size * 0.6, 0);
  ctx.lineTo(size, 0);
  ctx.lineTo(size * 0.4, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();

  const key = `anime_p_${heroId}_vt${visualTier}_${equipped.hat ?? 'none'}`;
  let cached = portraitCache.get(key);
  if (!cached) {
    if (portraitCache.size > 400) portraitCache.clear();
    cached = buildAnimePortraitBuffer(heroDef, visualTier, equipped).toCanvas();
    portraitCache.set(key, cached);
  }

  ctx.drawImage(cached, 0, 0, 48, 48, 0, 0, size, size);
}
