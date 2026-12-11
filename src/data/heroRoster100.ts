import type {
  HeroDef,
  HeroElement,
  HeroRole,
  PoolType,
  Rarity,
  SkillVfxType,
} from '../types/game';
import { buildUniqueSkillsForHero } from './uniqueHeroSkills';

interface HeroBlueprint {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  pool: PoolType;
  element: HeroElement;
  role: HeroRole;
  weaponShape: string;
  signatureWeaponId?: string;
  portraitAsset?: string;
  hair: string;
  armor: string;
  catchphrase?: string;
}

const ELEMENT_COLORS: Record<HeroElement, { aura: string; trim: string; eye: string; vfx: SkillVfxType; ultVfx: SkillVfxType }> = {
  fire: { aura: '#ff7b3b', trim: '#ef4444', eye: '#fbbf24', vfx: 'fire_rain', ultVfx: 'dragon_breath' },
  ice: { aura: '#67e8f9', trim: '#0284c7', eye: '#e0f2fe', vfx: 'blizzard', ultVfx: 'blizzard' },
  light: { aura: '#ffd166', trim: '#f59e0b', eye: '#fff3b0', vfx: 'judgment', ultVfx: 'divine_beam' },
  shadow: { aura: '#c084fc', trim: '#9333ea', eye: '#ff4d8d', vfx: 'shadow_stab', ultVfx: 'void_hole' },
  storm: { aura: '#38bdf8', trim: '#2563eb', eye: '#7dd3fc', vfx: 'thunder', ultVfx: 'thunder' },
};

const PORTRAIT_BY_ROLE: Record<HeroRole, string> = {
  tank: '',
  striker: '',
  mage: '',
  healer: '',
  assassin: '',
};

const RARITY_STAT_SCALE: Record<Rarity, { hp: number; atk: number; def: number; crit: number; spd: number; ultMult: number }> = {
  common: { hp: 0.84, atk: 0.84, def: 0.85, crit: 8, spd: 0, ultMult: 1.95 },
  rare: { hp: 1.0, atk: 1.0, def: 1.0, crit: 12, spd: 2, ultMult: 2.3 },
  epic: { hp: 1.18, atk: 1.2, def: 1.16, crit: 16, spd: 4, ultMult: 3.1 },
  legendary: { hp: 1.38, atk: 1.44, def: 1.32, crit: 21, spd: 6, ultMult: 3.9 },
  mythic: { hp: 1.62, atk: 1.72, def: 1.5, crit: 26, spd: 9, ultMult: 4.85 },
  secret: { hp: 1.92, atk: 2.08, def: 1.75, crit: 32, spd: 13, ultMult: 5.75 },
};

const ROLE_BASE: Record<HeroRole, { hp: number; atk: number; def: number; spd: number }> = {
  tank: { hp: 235, atk: 25, def: 21, spd: 13 },
  striker: { hp: 195, atk: 33, def: 14, spd: 17 },
  mage: { hp: 175, atk: 34, def: 12, spd: 16 },
  healer: { hp: 190, atk: 26, def: 15, spd: 17 },
  assassin: { hp: 168, atk: 35, def: 11, spd: 21 },
};

function hydrateHero(bp: HeroBlueprint, idx: number): HeroDef {
  const ec = ELEMENT_COLORS[bp.element];
  const sc = RARITY_STAT_SCALE[bp.rarity];
  const rb = ROLE_BASE[bp.role];
  const variance = (idx % 5) - 2;

  return {
    id: bp.id,
    name: bp.name,
    title: bp.title,
    rarity: bp.rarity,
    pool: bp.pool,
    element: bp.element,
    role: bp.role,
    description: `${bp.title} สาย${bp.role} ธาตุ${bp.element}${bp.signatureWeaponId ? ' · มีอาวุธประจำตัวปลดล็อกเอฟเฟกต์พิเศษ!' : ''}`,
    baseHp: Math.round(rb.hp * sc.hp) + variance * 4,
    baseAtk: Math.round(rb.atk * sc.atk) + variance,
    baseDef: Math.round(rb.def * sc.def) + Math.floor(variance / 2),
    baseCrit: sc.crit + (idx % 4),
    baseSpd: rb.spd + sc.spd + (idx % 3),
    hasBigUltCutIn:
      bp.rarity === 'epic' ||
      bp.rarity === 'legendary' ||
      bp.rarity === 'mythic' ||
      bp.rarity === 'secret',
    ultCatchphrase: bp.catchphrase ?? `จงประจักษ์แก่พลังแห่ง${bp.title}!`,
    signatureWeaponId: bp.signatureWeaponId,
    appearance: {
      hair: bp.hair,
      hairLight: '#ffffff',
      eye: ec.eye,
      trim: ec.trim,
      armorPrimary: bp.armor,
      armorSecondary: '#16132b',
      weaponShape: bp.weaponShape,
      auraColor: ec.aura,
      portraitAsset: bp.portraitAsset ?? PORTRAIT_BY_ROLE[bp.role],
    },
    skills: buildUniqueSkillsForHero(bp.id, bp.name, bp.role, bp.element, bp.rarity),
  };
}

// ============================================================================
// FEATURED LIMITED EVENT HERO (1) + 5 SECRET (0.05%) + 82 EXPANSION HEROES = 88
// Combined with the 12 core heroes in heroes.ts => EXACTLY 100 COLLECTIBLE HEROES!
// ============================================================================
export const FEATURED_EVENT_HERO: HeroDef = {
  id: 'h_selena_eclipse',
  name: 'เซเลน่า',
  title: 'จักรพรรดินีสุริยคราส (LIMITED)',
  rarity: 'mythic',
  pool: 'limited',
  element: 'light',
  role: 'striker',
  description:
    'ตัวละคร Limited หน้าตู้อีเวนต์! ผสานพลังสุริยันและจันทรา เมื่อสวม "ดาบจันทราสุริยคราส" จะปลดล็อกคลื่นสุริยคราสสองชั้นพร้อมอนิเมชั่นพิเศษ!',
  baseHp: 335,
  baseAtk: 60,
  baseDef: 24,
  baseCrit: 30,
  baseSpd: 28,
  hasBigUltCutIn: true,
  ultCatchphrase: 'เมื่อสุริยันและจันทราซ้อนทับ... ทุกสิ่งจักสยบต่อสุริยคราส!',
  signatureWeaponId: 'w_eclipse_solblade',
  appearance: {
    hair: '#f8fafc',
    hairLight: '#fde68a',
    eye: '#ff4d8d',
    trim: '#ffd166',
    armorPrimary: '#311b52',
    armorSecondary: '#170c2e',
    weaponShape: 'dragonblade',
    auraColor: '#ffd166',
    portraitAsset: '',
  },
  skills: [
    {
      id: 'sel_s1',
      name: 'ดาบแสงเสี้ยวจันทร์',
      shortDesc: 'เดี่ยว 145% คริ+20% · +30 MP',
      mpCost: 0,
      ultCost: 0,
      mpGain: 30,
      ultGain: 28,
      targetType: 'single_enemy',
      dmgMultiplier: 1.45,
      bonusCrit: 20,
      vfxType: 'slash',
      accentColor: '#ffd166',
    },
    {
      id: 'sel_s2',
      name: 'ม่านแสงสุริยคราส',
      shortDesc: 'หมู่ 225% + โล่ทั้งทีม (32 MP)',
      mpCost: 32,
      ultCost: 0,
      mpGain: 0,
      ultGain: 35,
      targetType: 'all_enemies',
      dmgMultiplier: 2.25,
      shieldMultiplier: 1.15,
      armorPierce: 0.45,
      vfxType: 'judgment',
      accentColor: '#ff70a6',
    },
    {
      id: 'sel_s3',
      name: 'จันทราจรัสฟ้า',
      shortDesc: 'บัฟทั้งทีม ATK+30% CRIT+20% + ฟื้น MP (28 MP)',
      mpCost: 28,
      ultCost: 0,
      mpGain: 0,
      ultGain: 34,
      targetType: 'all_allies',
      buffAtkTurns: 3,
      buffCritTurns: 3,
      teamMpRestore: 20,
      vfxType: 'buff',
      accentColor: '#ffd166',
    },
    {
      id: 'sel_ult',
      name: 'ไม้ตายเทพ: สุริยคราสนิรันดร์',
      shortDesc: 'คัตอิน Limited! หมู่ 525% คริ+45% เจาะเกราะ 70% + ดูดเลือด',
      mpCost: 0,
      ultCost: 100,
      mpGain: 25,
      ultGain: 0,
      targetType: 'all_enemies',
      dmgMultiplier: 5.25,
      bonusCrit: 45,
      armorPierce: 0.7,
      lifestealRatio: 0.3,
      vfxType: 'divine_beam',
      accentColor: '#ffd166',
    },
  ],
};

const EXPANSION_BLUEPRINTS: HeroBlueprint[] = [
  // ======================== 5 SECRET HEROES (0.05% ULTRA-RARE ANIME LEGENDS!) ========================
  {
    id: 'h_sec_aether',
    name: 'โกโจ ซาโตรุ',
    title: 'ไร้ขีดจำกัด · Jujutsu Kaisen (ตัวลับ)',
    rarity: 'secret',
    pool: 'secret',
    element: 'storm',
    role: 'mage',
    weaponShape: 'staff',
    signatureWeaponId: 'w_sig_sec_aether',
    hair: '#f1f5f9',
    armor: '#172554',
    catchphrase: 'ทั้งสวรรค์และใต้หล้า มีเพียงตัวข้าผู้เดียวเท่านั้นที่ทรงเกียรติ... Hollow Purple!!',
  },
  {
    id: 'h_sec_nyx',
    name: 'อุจิวะ อิทาจิ',
    title: 'เนตรวงแหวนหมื่นบุปผา · Naruto (ตัวลับ)',
    rarity: 'secret',
    pool: 'secret',
    element: 'shadow',
    role: 'assassin',
    weaponShape: 'katana',
    signatureWeaponId: 'w_sig_sec_nyx',
    hair: '#18181b',
    armor: '#111118',
    catchphrase: 'จงหลงใหลอยู่ในจันทรานิรันดร์... Tsukuyomi & Amaterasu!!',
  },
  {
    id: 'h_sec_ignis',
    name: 'อุซึมากิ นารูโตะ',
    title: 'โหมดบาเรียนเก้าหาง · Naruto (ตัวลับ)',
    rarity: 'secret',
    pool: 'secret',
    element: 'fire',
    role: 'striker',
    weaponShape: 'dragonblade',
    signatureWeaponId: 'w_sig_sec_ignis',
    hair: '#fde047',
    armor: '#ea580c',
    catchphrase: 'ตราบใดที่ยังมีเพื่อนพ้อง ข้าไม่มีวันยอมแพ้... Baryon Rasenshuriken!!',
  },
  {
    id: 'h_sec_glacia',
    name: 'มังกี้ ดี. ลูฟี่',
    title: 'เกียร์ 5 เทพพระอาทิตย์นิกะ · One Piece (ตัวลับ)',
    rarity: 'secret',
    pool: 'secret',
    element: 'light',
    role: 'striker',
    weaponShape: 'dragonblade',
    signatureWeaponId: 'w_sig_sec_glacia',
    hair: '#ffffff',
    armor: '#e2e8f0',
    catchphrase: 'ฮ่าๆ นี่แหละจุดสูงสุดของข้า... เกียร์ 5 Bajrang Gun!!',
  },
  {
    id: 'h_sec_zeus',
    name: 'คุโรซากิ อิจิโกะ',
    title: 'บังไค ฮอลโลว์สมบูรณ์ · Bleach (ตัวลับ)',
    rarity: 'secret',
    pool: 'secret',
    element: 'shadow',
    role: 'striker',
    weaponShape: 'katana',
    signatureWeaponId: 'w_sig_sec_zeus',
    hair: '#fb923c',
    armor: '#18181b',
    catchphrase: 'บังไค! เท็นสะ ซันเงสึ... Getsuga Tensho!!',
  },

  // ======================== 6 MORE MYTHIC (4 LIMITED + 2 STANDARD) ========================
  {
    id: 'h_myth_valkyria',
    name: 'เซเบอร์ (อาร์เธอเรีย)',
    title: 'ราชาอัศวิน · Fate (LIMITED)',
    rarity: 'mythic',
    pool: 'limited',
    element: 'light',
    role: 'tank',
    weaponShape: 'dragonblade',
    signatureWeaponId: 'w_sig_valkyria',
    hair: '#fde047',
    armor: '#1e3a8a',
    catchphrase: 'คมดาบแห่งชัยชนะอันทรงเกียรติ... Excalibur!!',
  },
  {
    id: 'h_myth_crimson',
    name: 'เรียวเมน สุคุนะ',
    title: 'ราชาคำสาป · Jujutsu Kaisen (LIMITED)',
    rarity: 'mythic',
    pool: 'limited',
    element: 'fire',
    role: 'striker',
    weaponShape: 'katana',
    signatureWeaponId: 'w_sig_crimson',
    hair: '#fda4af',
    armor: '#f1f5f9',
    catchphrase: 'กางอาณาเขต... อารามสงฆ์ซ่อนมาร!!',
  },
  {
    id: 'h_myth_borealis',
    name: 'ริมุรุ เทมเพสต์',
    title: 'จอมมารสไลม์ · Tensura (LIMITED)',
    rarity: 'mythic',
    pool: 'limited',
    element: 'ice',
    role: 'mage',
    weaponShape: 'sword',
    signatureWeaponId: 'w_sig_borealis',
    hair: '#93c5fd',
    armor: '#1e293b',
    catchphrase: 'ราชาแห่งปัญญา ราฟาเอล... Megiddo เทพแสงพิพากษา!!',
  },
  {
    id: 'h_myth_zephyrus',
    name: 'คิริโตะ (แบล็กซอร์ดแมน)',
    title: 'นักดาบดำดาบคู่ · SAO (LIMITED)',
    rarity: 'mythic',
    pool: 'limited',
    element: 'storm',
    role: 'assassin',
    weaponShape: 'katana',
    signatureWeaponId: 'w_sig_zephyrus',
    hair: '#18181b',
    armor: '#111827',
    catchphrase: 'Starburst Stream!! สิบหกคอมโบดาบคู่ไร้เทียมทาน!',
  },
  {
    id: 'h_myth_solarius',
    name: 'เอสคานอร์',
    title: 'เดอะ วัน บาปแห่งอัตตา · 7 Deadly Sins',
    rarity: 'mythic',
    pool: 'standard',
    element: 'light',
    role: 'striker',
    weaponShape: 'axe',
    signatureWeaponId: 'w_excalibur_prism',
    hair: '#fbbf24',
    armor: '#ca8a04',
    catchphrase: 'ใครกันที่ตัดสินให้มึงรอด? กูนี่แหละผู้ตัดสิน... Cruel Sun!!',
  },
  {
    id: 'h_myth_morpheus',
    name: 'กัตส์ (นักรบดำ)',
    title: 'นักดาบเกราะคลั่ง · Berserk',
    rarity: 'mythic',
    pool: 'standard',
    element: 'shadow',
    role: 'striker',
    weaponShape: 'greatsword',
    signatureWeaponId: 'w_sig_morpheus',
    hair: '#18181b',
    armor: '#18181b',
    catchphrase: 'ต่อให้เป็นเทพหรือปีศาจ ข้าก็จะฟันให้ขาดสะบั้น... Dragonslayer!!',
  },

  // ======================== 12 MORE LEGENDARY (6 LIMITED + 6 STANDARD) ========================
  { id: 'h_leg_kagura', name: 'คามาโดะ เนซึโกะ', title: 'อสูรเพลิงโลหิต · Demon Slayer (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'fire', role: 'healer', weaponShape: 'wand', signatureWeaponId: 'w_sig_kagura', hair: '#18181b', armor: '#db2777', catchphrase: 'มนต์อสูรโลหิต... ระเบิดเพลิง!!' },
  { id: 'h_leg_ryoma', name: 'โทมิโอกะ กิยู', title: 'เสาหลักวารี · Demon Slayer (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'ice', role: 'assassin', weaponShape: 'katana', signatureWeaponId: 'w_sig_ryoma', hair: '#1e293b', armor: '#7f1d1d', catchphrase: 'ปราณวารี กระบวนท่าที่ 11... นิ่งสงบ!!' },
  { id: 'h_leg_freya', name: 'ฟรีเรน', title: 'จอมเวทผู้ปราบจอมมาร · Frieren (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'light', role: 'mage', weaponShape: 'staff', signatureWeaponId: 'w_sig_freya', hair: '#f8fafc', armor: '#e2e8f0', catchphrase: 'Zoltraak... เวทมนตร์สังหารจอมมาร!' },
  { id: 'h_leg_lucifer', name: 'เดนจิ', title: 'มนุษย์เลื่อยยนต์ · Chainsaw Man (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'shadow', role: 'striker', weaponShape: 'axe', signatureWeaponId: 'w_sig_lucifer', hair: '#fde047', armor: '#1e293b', catchphrase: 'Chainsaw Man ออกโรงสับไม่เลี้ยง!!' },
  { id: 'h_leg_apollo', name: 'กิลกาเมช', title: 'ราชาแห่งวีรชน · Fate (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'light', role: 'striker', weaponShape: 'spear', signatureWeaponId: 'w_sig_apollo', hair: '#fbbf24', armor: '#ca8a04', catchphrase: 'จงก้มกราบคลังสมบัติแห่งบาบิโลน... Enuma Elish!!' },
  { id: 'h_leg_leviathan', name: 'รีไวล์ แอคเคอร์แมน', title: 'หัวหน้าหน่วยสำรวจ · AOT (LIMITED)', rarity: 'legendary', pool: 'limited', element: 'storm', role: 'assassin', weaponShape: 'sword', signatureWeaponId: 'w_sig_leviathan', hair: '#1e293b', armor: '#14532d', catchphrase: 'ถวายหัวใจซะ... ลูกข่างสายฟ้าพิฆาตไททัน!' },

  { id: 'h_leg_titus', name: 'ออลไมท์', title: 'สัญลักษณ์แห่งสันติภาพ · MHA', rarity: 'legendary', pool: 'standard', element: 'light', role: 'tank', weaponShape: 'axe', signatureWeaponId: 'w_sig_titus', hair: '#fde047', armor: '#1d4ed8', catchphrase: 'ไม่ต้องกลัวแล้ว เพราะฉันมาแล้ว... United States of Smash!!' },
  { id: 'h_leg_sylvia', name: 'มาคิมะ', title: 'ปีศาจควบคุม · Chainsaw Man', rarity: 'legendary', pool: 'standard', element: 'shadow', role: 'mage', weaponShape: 'wand', signatureWeaponId: 'w_sig_sylvia', hair: '#fb7185', armor: '#18181b', catchphrase: 'จงคุกเข่าต่อหน้าคำสั่งของฉัน... Bang!' },
  { id: 'h_leg_dante', name: 'เร็นโงคุ เคียวจูโร่', title: 'เสาหลักเพลิง · Demon Slayer', rarity: 'legendary', pool: 'standard', element: 'fire', role: 'striker', weaponShape: 'katana', signatureWeaponId: 'w_sig_dante', hair: '#fbbf24', armor: '#991b1b', catchphrase: 'จงจุดไฟในหัวใจ... ปราณเพลิง นรกภูมิเก้า!!' },
  { id: 'h_leg_lilith', name: 'มิกาสะ แอคเคอร์แมน', title: 'คมดาบหน่วยสำรวจ · Attack on Titan', rarity: 'legendary', pool: 'standard', element: 'light', role: 'assassin', weaponShape: 'sword', signatureWeaponId: 'w_sig_lilith', hair: '#18181b', armor: '#14532d', catchphrase: 'โลกใบนี้ช่างโหดร้าย แต่ก็งดงาม... ฉันจะปกป้องทุกคนเอง!' },
  { id: 'h_leg_seraph', name: 'เอมิเลีย', title: 'ภูตน้ำแข็งเงิน · Re:Zero', rarity: 'legendary', pool: 'standard', element: 'ice', role: 'healer', weaponShape: 'staff', signatureWeaponId: 'w_sig_seraph', hair: '#f1f5f9', armor: '#6d28d9', catchphrase: 'บุปผาน้ำแข็งจงปกป้องทุกชีวิต!' },
  { id: 'h_leg_bjorn', name: 'ซุน โกคู (Ultra Instinct)', title: 'แก่นแท้แห่งอัตนิยม · Dragon Ball', rarity: 'legendary', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'sword', signatureWeaponId: 'w_sig_bjorn', hair: '#f1f5f9', armor: '#ea580c', catchphrase: 'นี่แหละพลังเหนือขีดจำกัด... Kamehameha Ultra Instinct!!' },

  // ======================== 17 MORE EPIC (6 LIMITED + 11 STANDARD) ========================
  { id: 'h_ep_sakura', name: 'ซากุระ', title: 'นักดาบกลีบซากุระ (LIMITED)', rarity: 'epic', pool: 'limited', element: 'light', role: 'assassin', weaponShape: 'katana', hair: '#fbcfe8', armor: '#831843' },
  { id: 'h_ep_kurogane', name: 'คุโรงาเนะ', title: 'เกราะเหล็กทมิฬ (LIMITED)', rarity: 'epic', pool: 'limited', element: 'shadow', role: 'tank', weaponShape: 'greatsword', hair: '#94a3b8', armor: '#1e1b4b' },
  { id: 'h_ep_marina', name: 'มารีน่า', title: 'ธิดาคลื่นเหมันต์ (LIMITED)', rarity: 'epic', pool: 'limited', element: 'ice', role: 'healer', weaponShape: 'staff', hair: '#67e8f9', armor: '#0369a1' },
  { id: 'h_ep_blaze', name: 'เบลซ', title: 'มือปืนเพลิงสุริยัน (LIMITED)', rarity: 'epic', pool: 'limited', element: 'fire', role: 'striker', weaponShape: 'bow', hair: '#fdba74', armor: '#9a3412' },
  { id: 'h_ep_volt', name: 'โวลต์', title: 'ผู้คุมสายฟ้าคลั่ง (LIMITED)', rarity: 'epic', pool: 'limited', element: 'storm', role: 'mage', weaponShape: 'staff', hair: '#7dd3fc', armor: '#1e40af' },
  { id: 'h_ep_vesper', name: 'เวสเปอร์', title: 'นักฆ่าจันทร์เสี้ยว (LIMITED)', rarity: 'epic', pool: 'limited', element: 'shadow', role: 'assassin', weaponShape: 'scythe', hair: '#d8b4fe', armor: '#3b0764' },

  { id: 'h_ep_garen', name: 'กาเรน', title: 'อัศวินสิงโตเหล็ก', rarity: 'epic', pool: 'standard', element: 'light', role: 'tank', weaponShape: 'greatsword', hair: '#fbbf24', armor: '#334155' },
  { id: 'h_ep_lyra', name: 'ไลร่า', title: 'นักกวีแห่งสายลม', rarity: 'epic', pool: 'standard', element: 'storm', role: 'healer', weaponShape: 'bow', hair: '#a5f3fc', armor: '#0f766e' },
  { id: 'h_ep_ignatius', name: 'อิกเนเชียส', title: 'อัศวินเพลิงแดง', rarity: 'epic', pool: 'standard', element: 'fire', role: 'striker', weaponShape: 'spear', hair: '#fca5a5', armor: '#7f1d1d' },
  { id: 'h_ep_raven', name: 'เรเวน', title: 'อีกาเงาสังหาร', rarity: 'epic', pool: 'standard', element: 'shadow', role: 'assassin', weaponShape: 'katana', hair: '#cbd5e1', armor: '#27272a' },
  { id: 'h_ep_elsa', name: 'เอลซ่า', title: 'ผู้พิทักษ์ผลึกน้ำแข็ง', rarity: 'epic', pool: 'standard', element: 'ice', role: 'tank', weaponShape: 'spear', hair: '#e0f2fe', armor: '#164e63' },
  { id: 'h_ep_orion', name: 'โอไรออน', title: 'พรานล่าดวงดาว', rarity: 'epic', pool: 'standard', element: 'light', role: 'striker', weaponShape: 'bow', hair: '#fde68a', armor: '#312e81' },
  { id: 'h_ep_pyra', name: 'ไพร่า', title: 'แม่มดภูเขาไฟ', rarity: 'epic', pool: 'standard', element: 'fire', role: 'mage', weaponShape: 'staff', hair: '#fb923c', armor: '#7c2d12' },
  { id: 'h_ep_kestrel', name: 'เคสเทรล', title: 'เหยี่ยวสายฟ้า', rarity: 'epic', pool: 'standard', element: 'storm', role: 'assassin', weaponShape: 'sword', hair: '#93c5fd', armor: '#1e3a8a' },
  { id: 'h_ep_mordred', name: 'มอร์เดร็ด', title: 'อัศวินกบฏเงา', rarity: 'epic', pool: 'standard', element: 'shadow', role: 'striker', weaponShape: 'axe', hair: '#e2e8f0', armor: '#3f1d38' },
  { id: 'h_ep_clara', name: 'คลาร่า', title: 'นักบวชแสงจันทร์', rarity: 'epic', pool: 'standard', element: 'light', role: 'healer', weaponShape: 'staff', hair: '#fef08a', armor: '#4338ca' },
  { id: 'h_ep_fenrir', name: 'เฟนเรียร์', title: 'หมาป่าเหมันต์', rarity: 'epic', pool: 'standard', element: 'ice', role: 'striker', weaponShape: 'axe', hair: '#f1f5f9', armor: '#1e293b' },

  // ======================== 22 MORE RARE (5 LIMITED + 17 STANDARD) ========================
  { id: 'h_ra_hanabi', name: 'ฮานาบิ', title: 'สาวน้อยดอกไม้ไฟ (LIMITED)', rarity: 'rare', pool: 'limited', element: 'fire', role: 'mage', weaponShape: 'wand', hair: '#fda4af', armor: '#9f1239' },
  { id: 'h_ra_yuki', name: 'ยูกิ', title: 'ภูตหิมะฤดูหนาว (LIMITED)', rarity: 'rare', pool: 'limited', element: 'ice', role: 'healer', weaponShape: 'wand', hair: '#e0f2fe', armor: '#0369a1' },
  { id: 'h_ra_shinobi', name: 'ชิโนบิ', title: 'นินจาเงาเดือนมืด (LIMITED)', rarity: 'rare', pool: 'limited', element: 'shadow', role: 'assassin', weaponShape: 'katana', hair: '#a78bfa', armor: '#1e1b4b' },
  { id: 'h_ra_solis', name: 'โซลิส', title: 'องครักษ์เทศกาลแสง (LIMITED)', rarity: 'rare', pool: 'limited', element: 'light', role: 'tank', weaponShape: 'sword', hair: '#fde047', armor: '#854d0e' },
  { id: 'h_ra_gale', name: 'เกล', title: 'นักรบพายุฤดูร้อน (LIMITED)', rarity: 'rare', pool: 'limited', element: 'storm', role: 'striker', weaponShape: 'spear', hair: '#67e8f9', armor: '#1d4ed8' },

  { id: 'h_ra_leon', name: 'เลออน', title: 'อัศวินฝึกหัดราชวัง', rarity: 'rare', pool: 'standard', element: 'light', role: 'tank', weaponShape: 'sword', hair: '#fcd34d', armor: '#475569' },
  { id: 'h_ra_iris', name: 'ไอริส', title: 'นักธนูป่าหมอก', rarity: 'rare', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'bow', hair: '#86efac', armor: '#14532d' },
  { id: 'h_ra_flint', name: 'ฟลินท์', title: 'ช่างตีเหล็กนักสู้', rarity: 'rare', pool: 'standard', element: 'fire', role: 'tank', weaponShape: 'axe', hair: '#fb923c', armor: '#451a03' },
  { id: 'h_ra_mist', name: 'มิสต์', title: 'นักเวทสายหมอก', rarity: 'rare', pool: 'standard', element: 'ice', role: 'mage', weaponShape: 'wand', hair: '#bae6fd', armor: '#1e3a5f' },
  { id: 'h_ra_shade', name: 'เชด', title: 'โจรสลัดเงา', rarity: 'rare', pool: 'standard', element: 'shadow', role: 'assassin', weaponShape: 'sword', hair: '#c4b5fd', armor: '#27272a' },
  { id: 'h_ra_aria', name: 'อาเรีย', title: 'นักร้องประสานเสียง', rarity: 'rare', pool: 'standard', element: 'light', role: 'healer', weaponShape: 'wand', hair: '#fde68a', armor: '#6d28d9' },
  { id: 'h_ra_boris', name: 'บอริส', title: 'ยักษ์เฝ้าประตู', rarity: 'rare', pool: 'standard', element: 'ice', role: 'tank', weaponShape: 'axe', hair: '#cbd5e1', armor: '#334155' },
  { id: 'h_ra_ember', name: 'เอมเบอร์', title: 'เด็กสาวประกายไฟ', rarity: 'rare', pool: 'standard', element: 'fire', role: 'mage', weaponShape: 'wand', hair: '#fca5a5', armor: '#991b1b' },
  { id: 'h_ra_zephyr', name: 'เซเฟอร์', title: 'ทหารม้าวายุ', rarity: 'rare', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'spear', hair: '#7dd3fc', armor: '#1e40af' },
  { id: 'h_ra_nox', name: 'น็อกซ์', title: 'ผู้เฝ้าสุสาน', rarity: 'rare', pool: 'standard', element: 'shadow', role: 'tank', weaponShape: 'scythe', hair: '#d8b4fe', armor: '#312e81' },
  { id: 'h_ra_fiona', name: 'ฟีโอน่า', title: 'อัศวินกุหลาบขาว', rarity: 'rare', pool: 'standard', element: 'light', role: 'striker', weaponShape: 'sword', hair: '#f8fafc', armor: '#9f1239' },
  { id: 'h_ra_frost', name: 'ฟรอสต์', title: 'พรานแดนเหนือ', rarity: 'rare', pool: 'standard', element: 'ice', role: 'assassin', weaponShape: 'bow', hair: '#cffafe', armor: '#155e75' },
  { id: 'h_ra_spark', name: 'สปาร์ค', title: 'นักประดิษฐ์สายฟ้า', rarity: 'rare', pool: 'standard', element: 'storm', role: 'mage', weaponShape: 'wand', hair: '#fde047', armor: '#1e3a8a' },
  { id: 'h_ra_ruby', name: 'รูบี้', title: 'นักดาบอัญมณีแดง', rarity: 'rare', pool: 'standard', element: 'fire', role: 'striker', weaponShape: 'sword', hair: '#f87171', armor: '#7f1d1d' },
  { id: 'h_ra_mira', name: 'มิร่า', title: 'หมอสมุนไพรศักดิ์สิทธิ์', rarity: 'rare', pool: 'standard', element: 'light', role: 'healer', weaponShape: 'staff', hair: '#bbf7d0', armor: '#166534' },
  { id: 'h_ra_vayne', name: 'เวน', title: 'มือสังหารรัตติกาล', rarity: 'rare', pool: 'standard', element: 'shadow', role: 'assassin', weaponShape: 'katana', hair: '#94a3b8', armor: '#18181b' },
  { id: 'h_ra_talia', name: 'ทาเลีย', title: 'หอกวารีน้ำแข็ง', rarity: 'rare', pool: 'standard', element: 'ice', role: 'striker', weaponShape: 'spear', hair: '#a5f3fc', armor: '#0c4a6e' },

  // ======================== 25 COMMON HEROES (STANDARD) ========================
  { id: 'h_cm_01', name: 'อาร์เธอร์น้อย', title: 'ทหารราบอาสา', rarity: 'common', pool: 'standard', element: 'light', role: 'tank', weaponShape: 'sword', hair: '#d6d3d1', armor: '#475569' },
  { id: 'h_cm_02', name: 'โรบิน', title: 'พลธนูลาดตระเวน', rarity: 'common', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'bow', hair: '#a3e635', armor: '#3f6212' },
  { id: 'h_cm_03', name: 'ลูคัส', title: 'ศิษย์เวทไฟฝึกหัด', rarity: 'common', pool: 'standard', element: 'fire', role: 'mage', weaponShape: 'wand', hair: '#fb923c', armor: '#7c2d12' },
  { id: 'h_cm_04', name: 'เอมม่า', title: 'ผู้ช่วยนักบวช', rarity: 'common', pool: 'standard', element: 'light', role: 'healer', weaponShape: 'wand', hair: '#fde68a', armor: '#64748b' },
  { id: 'h_cm_05', name: 'เรน', title: 'หน่วยสอดแนมเงา', rarity: 'common', pool: 'standard', element: 'shadow', role: 'assassin', weaponShape: 'sword', hair: '#a1a1aa', armor: '#27272a' },
  { id: 'h_cm_06', name: 'บรูโน่', title: 'ทหารยามหมู่บ้าน', rarity: 'common', pool: 'standard', element: 'fire', role: 'tank', weaponShape: 'axe', hair: '#b45309', armor: '#44403c' },
  { id: 'h_cm_07', name: 'นีน่า', title: 'นักเรียนเวทน้ำแข็ง', rarity: 'common', pool: 'standard', element: 'ice', role: 'mage', weaponShape: 'wand', hair: '#bae6fd', armor: '#1e3a5f' },
  { id: 'h_cm_08', name: 'โทมัส', title: 'พลหอกแนวหน้า', rarity: 'common', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'spear', hair: '#cbd5e1', armor: '#334155' },
  { id: 'h_cm_09', name: 'มินะ', title: 'แม่ครัวผู้กล้า', rarity: 'common', pool: 'standard', element: 'fire', role: 'healer', weaponShape: 'wand', hair: '#fda4af', armor: '#881337' },
  { id: 'h_cm_10', name: 'แจ็ค', title: 'นักผจญภัยหน้าใหม่', rarity: 'common', pool: 'standard', element: 'light', role: 'striker', weaponShape: 'sword', hair: '#fcd34d', armor: '#3f3f46' },
  { id: 'h_cm_11', name: 'ฮานะ', title: 'ผู้ส่งสารวายุ', rarity: 'common', pool: 'standard', element: 'storm', role: 'assassin', weaponShape: 'katana', hair: '#7dd3fc', armor: '#1e293b' },
  { id: 'h_cm_12', name: 'คาร์ล', title: 'คนตัดไม้ภูเขา', rarity: 'common', pool: 'standard', element: 'ice', role: 'tank', weaponShape: 'axe', hair: '#94a3b8', armor: '#374151' },
  { id: 'h_cm_13', name: 'โซเฟีย', title: 'นักปรุงยาฝึกหัด', rarity: 'common', pool: 'standard', element: 'ice', role: 'healer', weaponShape: 'wand', hair: '#a5f3fc', armor: '#155e75' },
  { id: 'h_cm_14', name: 'มาร์โค', title: 'ทหารรับจ้างพเนจร', rarity: 'common', pool: 'standard', element: 'fire', role: 'striker', weaponShape: 'sword', hair: '#f87171', armor: '#52525b' },
  { id: 'h_cm_15', name: 'วิคเตอร์', title: 'นักเวทฝึกหัดสายเงา', rarity: 'common', pool: 'standard', element: 'shadow', role: 'mage', weaponShape: 'wand', hair: '#c4b5fd', armor: '#312e81' },
  { id: 'h_cm_16', name: 'เคนจิ', title: 'โรนินพเนจร', rarity: 'common', pool: 'standard', element: 'storm', role: 'assassin', weaponShape: 'katana', hair: '#e2e8f0', armor: '#1f2937' },
  { id: 'h_cm_17', name: 'เบลล่า', title: 'นักธนูประจำป้อม', rarity: 'common', pool: 'standard', element: 'light', role: 'striker', weaponShape: 'bow', hair: '#fef08a', armor: '#4b5563' },
  { id: 'h_cm_18', name: 'โอเว่น', title: 'อัศวินโล่ไม้', rarity: 'common', pool: 'standard', element: 'light', role: 'tank', weaponShape: 'sword', hair: '#d6d3d1', armor: '#57534e' },
  { id: 'h_cm_19', name: 'โคลอี้', title: 'ผู้เฝ้าหอสมุดเวท', rarity: 'common', pool: 'standard', element: 'storm', role: 'mage', weaponShape: 'staff', hair: '#93c5fd', armor: '#1e3a8a' },
  { id: 'h_cm_20', name: 'ดีแลน', title: 'นักล่าสัตว์ป่า', rarity: 'common', pool: 'standard', element: 'ice', role: 'striker', weaponShape: 'bow', hair: '#cbd5e1', armor: '#1e293b' },
  { id: 'h_cm_21', name: 'ยูริ', title: 'พยาบาลภาคสนาม', rarity: 'common', pool: 'standard', element: 'light', role: 'healer', weaponShape: 'wand', hair: '#fbcfe8', armor: '#4c1d95' },
  { id: 'h_cm_22', name: 'ไซรัส', title: 'โจรลอบเร้น', rarity: 'common', pool: 'standard', element: 'shadow', role: 'assassin', weaponShape: 'sword', hair: '#a1a1aa', armor: '#18181b' },
  { id: 'h_cm_23', name: 'เกร็ก', title: 'ผู้คุมเหมืองแร่', rarity: 'common', pool: 'standard', element: 'fire', role: 'tank', weaponShape: 'axe', hair: '#fdba74', armor: '#451a03' },
  { id: 'h_cm_24', name: 'ลูน่า', title: 'นักดูดาวฝึกหัด', rarity: 'common', pool: 'standard', element: 'shadow', role: 'mage', weaponShape: 'wand', hair: '#d8b4fe', armor: '#2e1065' },
  { id: 'h_cm_25', name: 'ฟินน์', title: 'เด็กหนุ่มดาบไม้', rarity: 'common', pool: 'standard', element: 'storm', role: 'striker', weaponShape: 'sword', hair: '#67e8f9', armor: '#334155' },
];

export const EXPANSION_HEROES: HeroDef[] = [
  FEATURED_EVENT_HERO,
  ...EXPANSION_BLUEPRINTS.map((bp, idx) => hydrateHero(bp, idx)),
];
