import type { DungeonId, DungeonTier } from '../types/game';

export interface DungeonTierDef {
  tier: DungeonTier;
  label: string;
  recommendedCp: number;
  hpScale: number;
  atkScale: number;
  rewardCoins: number;
  rewardGems: number;
  rewardPotions: number;
  rewardShards: number;
  rewardForgeStones: number;
  ticketChancePct: number;
  sweepTicketChancePct: number;
  gearDropRarity?: 'rare' | 'epic' | 'legendary' | 'mythic';
  runeDropCount?: number;
  runeDropRarity?: 'rare' | 'epic' | 'legendary' | 'mythic';
}

export interface DungeonDef {
  id: DungeonId;
  name: string;
  shortName: string;
  subtitle: string;
  accentColor: string;
  rewardTag: string;
  zoneVisualIndex: number;
  tiers: DungeonTierDef[];
}

const TIER_TITLES: Record<DungeonTier, string> = {
  1: 'ด่าน 1 (มือใหม่)',
  2: 'ด่าน 2 (ฝึกหัด)',
  3: 'ด่าน 3 (นักผจญภัย)',
  4: 'ด่าน 4 (ผู้กล้า)',
  5: 'ด่าน 5 (อัศวิน)',
  6: 'ด่าน 6 (จอมทัพ)',
  7: 'ด่าน 7 (ราชันย์)',
  8: 'ด่าน 8 (มหาเทพ)',
  9: 'ด่าน 9 (ตำนานนิรันดร์)',
  10: 'ด่าน 10 (ห้วงอเวจีสุดขีด)',
};

const ALL_TIERS: DungeonTier[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// Hardcore Farming & Gear-Hunt 10-stage scaling curve: late tiers (6-10) demand high-ascension teams!
const TIER_CP_BASE = [1100, 2600, 5600, 10800, 20000, 38000, 70000, 125000, 215000, 360000];
const TIER_HP_SCALE = [1.55, 3.2, 6.2, 11.8, 22.0, 40.0, 74.0, 135.0, 240.0, 420.0];
const TIER_ATK_SCALE = [1.35, 2.35, 3.85, 6.1, 9.5, 14.8, 23.0, 35.5, 54.0, 82.0];

function buildPotionTiers(): DungeonTierDef[] {
  const potions = [8, 12, 19, 29, 42, 60, 84, 116, 160, 220];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: TIER_CP_BASE[i],
    hpScale: TIER_HP_SCALE[i],
    atkScale: TIER_ATK_SCALE[i],
    rewardCoins: Math.round(52 * Math.pow(1.38, i)),
    rewardGems: Math.round(20 + i * 12 + (tier >= 9 ? 25 : 0)),
    rewardPotions: potions[i],
    rewardShards: Math.max(1, Math.round(1 + i * 0.9)),
    rewardForgeStones: Math.round(2 + i * 1.6),
    ticketChancePct: Math.min(42, 6 + i * 4),
    sweepTicketChancePct: Math.min(48, 12 + i * 4),
  }));
}

function buildAscensionTiers(): DungeonTierDef[] {
  const shards = [5, 9, 14, 21, 31, 44, 62, 85, 118, 165];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.14),
    hpScale: Number((TIER_HP_SCALE[i] * 1.15).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.1).toFixed(2)),
    rewardCoins: Math.round(60 * Math.pow(1.38, i)),
    rewardGems: Math.round(22 + i * 13 + (tier >= 9 ? 30 : 0)),
    rewardPotions: Math.round(2 + i * 1.8),
    rewardShards: shards[i],
    rewardForgeStones: Math.round(2 + i * 1.8),
    ticketChancePct: Math.min(44, 7 + i * 4),
    sweepTicketChancePct: Math.min(50, 14 + i * 4),
  }));
}

function buildForgeTiers(): DungeonTierDef[] {
  const stones = [8, 18, 25, 36, 52, 74, 102, 140, 190, 260];
  const gearByTier: Array<'rare' | 'epic' | 'legendary' | 'mythic'> = [
    'rare',
    'epic',
    'epic',
    'epic',
    'epic',
    'legendary',
    'legendary',
    'legendary',
    'mythic',
    'mythic',
  ];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: `${TIER_TITLES[tier]} · การันตี ${gearByTier[i].toUpperCase()}`,
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.2),
    hpScale: Number((TIER_HP_SCALE[i] * 1.22).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.15).toFixed(2)),
    rewardCoins: Math.round(135 * Math.pow(1.4, i)),
    rewardGems: Math.round(24 + i * 14 + (tier >= 9 ? 30 : 0)),
    rewardPotions: Math.round(2 + i * 1.5),
    rewardShards: Math.round(1 + i * 1.1),
    rewardForgeStones: stones[i],
    ticketChancePct: Math.min(46, 8 + i * 4),
    sweepTicketChancePct: Math.min(52, 14 + i * 4),
    gearDropRarity: gearByTier[i],
  }));
}

function buildRuneTiers(): DungeonTierDef[] {
  const runeRarity: Array<'rare' | 'epic' | 'legendary' | 'mythic'> = [
    'rare',
    'rare',
    'epic',
    'epic',
    'epic',
    'legendary',
    'legendary',
    'legendary',
    'mythic',
    'mythic',
  ];
  const runeCounts = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: `${TIER_TITLES[tier]} · รูน ${runeRarity[i].toUpperCase()} x${runeCounts[i]}`,
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.18),
    hpScale: Number((TIER_HP_SCALE[i] * 1.18).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.12).toFixed(2)),
    rewardCoins: Math.round(70 * Math.pow(1.36, i)),
    rewardGems: Math.round(20 + i * 13 + (tier >= 9 ? 25 : 0)),
    rewardPotions: Math.round(2 + i * 1.4),
    rewardShards: Math.round(1 + i * 1.0),
    rewardForgeStones: Math.round(3 + i * 2.2),
    ticketChancePct: Math.min(44, 6 + i * 4),
    sweepTicketChancePct: Math.min(48, 12 + i * 4),
    runeDropCount: runeCounts[i],
    runeDropRarity: runeRarity[i],
  }));
}

function buildGemTiers(): DungeonTierDef[] {
  const gems = [85, 130, 185, 255, 340, 440, 560, 700, 870, 1080];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.12),
    hpScale: Number((TIER_HP_SCALE[i] * 1.12).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.08).toFixed(2)),
    rewardCoins: Math.round(48 * Math.pow(1.36, i)),
    rewardGems: gems[i],
    rewardPotions: Math.round(2 + i * 1.4),
    rewardShards: Math.round(1 + i * 1.0),
    rewardForgeStones: Math.round(2 + i * 1.9),
    ticketChancePct: Math.min(68, 16 + i * 6),
    sweepTicketChancePct: Math.min(58, 18 + i * 4),
  }));
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'potion_sanctum',
    name: 'วิหารน้ำยา EXP (10 ด่าน)',
    shortName: 'น้ำยา EXP',
    subtitle: 'ฟาร์ม "น้ำยาอัปเวล" 10 ระดับความยาก ยิ่งด่านสูงยิ่งดรอปน้ำยามหาศาล!',
    accentColor: '#56e39f',
    rewardTag: 'ฟาร์มน้ำยาอัปเวล',
    zoneVisualIndex: 0,
    tiers: buildPotionTiers(),
  },
  {
    id: 'ascension_ruins',
    name: 'โบราณสถานเลื่อนขั้น (10 ด่าน)',
    shortName: 'เลื่อนขั้น',
    subtitle: 'ฟาร์ม "ชิ้นส่วนเลื่อนขั้น" 10 ระดับ เพื่อจุติปลดล็อกเลเวลและวิวัฒนาการฮีโร่!',
    accentColor: '#c084fc',
    rewardTag: 'ฟาร์มชิ้นส่วนเลื่อนขั้น',
    zoneVisualIndex: 3,
    tiers: buildAscensionTiers(),
  },
  {
    id: 'forge_cavern',
    name: 'โรงตีเหล็กมังกรเพลิง (10 ด่าน)',
    shortName: 'หินตีบวก',
    subtitle: 'ฟาร์ม "หินตีบวก + เหรียญ + อุปกรณ์" สูงสุดถึงระดับ MYTHIC ในด่าน 9–10!',
    accentColor: '#ff7b3b',
    rewardTag: 'ฟาร์มหินตีบวก + อุปกรณ์',
    zoneVisualIndex: 2,
    tiers: buildForgeTiers(),
  },
  {
    id: 'rune_sanctum',
    name: 'วิหารรูนโบราณ (10 ด่าน)',
    shortName: 'ฟาร์มรูน',
    subtitle: 'ฟาร์มรูน 6 เซ็ต (มี SPD!) ด่าน 9–10 การันตีรูน MYTHIC สูงสุด 4 ก้อนต่อรอบ!',
    accentColor: '#38bdf8',
    rewardTag: 'ฟาร์มรูน 6 เซ็ต (SPD)',
    zoneVisualIndex: 4,
    tiers: buildRuneTiers(),
  },
  {
    id: 'gem_vault',
    name: 'ถ้ำผลึกเพชรกาชา (10 ด่าน)',
    shortName: 'เพชร+ตั๋ว',
    subtitle: 'ล่าอสูรคริสตัล 10 ระดับ ฟาร์มเพชรกาชา ตั๋วสุ่ม และตั๋วกวาดล้าง!',
    accentColor: '#67e8f9',
    rewardTag: 'ฟาร์มเพชร + ตั๋วสุ่ม',
    zoneVisualIndex: 1,
    tiers: buildGemTiers(),
  },
];

export function getTowerFloorPreview(floor: number): {
  floor: number;
  isBossFloor: boolean;
  rewardCoins: number;
  rewardGems: number;
  rewardTickets: number;
  rewardPotions: number;
  rewardShards: number;
  rewardForgeStones: number;
  guaranteedGearRarity?: 'epic' | 'legendary';
} {
  const safeFloor = Math.max(1, floor);
  const isBossFloor = safeFloor % 5 === 0;
  return {
    floor: safeFloor,
    isBossFloor,
    rewardCoins: Math.round(70 + safeFloor * 30 + (isBossFloor ? 160 : 0)),
    rewardGems: Math.round(60 + safeFloor * 10 + (isBossFloor ? 180 : 0)),
    rewardTickets: isBossFloor ? (safeFloor % 10 === 0 ? 3 : 2) : 0,
    rewardPotions: Math.round(3 + safeFloor * 0.6 + (isBossFloor ? 8 : 0)),
    rewardShards: Math.round(2 + safeFloor * 0.4 + (isBossFloor ? 6 : 0)),
    rewardForgeStones: Math.round(3 + safeFloor * 0.6 + (isBossFloor ? 10 : 0)),
    guaranteedGearRarity:
      safeFloor % 10 === 0 ? 'legendary' : isBossFloor ? 'epic' : undefined,
  };
}
