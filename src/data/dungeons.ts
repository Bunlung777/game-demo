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

// Escalated high-challenge 10-stage scaling curve: demands hero upgrades, runes & high-enhanced gear!
const TIER_CP_BASE = [900, 2000, 3800, 6800, 11500, 18500, 29000, 44000, 66000, 98000];
const TIER_HP_SCALE = [1.25, 2.4, 4.2, 7.2, 11.8, 18.5, 28.5, 43.0, 64.0, 95.0];
const TIER_ATK_SCALE = [1.15, 1.95, 3.0, 4.4, 6.2, 8.6, 11.8, 15.8, 21.0, 28.0];

function buildPotionTiers(): DungeonTierDef[] {
  const potions = [8, 14, 24, 38, 56, 80, 112, 155, 215, 300];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: TIER_CP_BASE[i],
    hpScale: TIER_HP_SCALE[i],
    atkScale: TIER_ATK_SCALE[i],
    rewardCoins: Math.round(60 * Math.pow(1.42, i)),
    rewardGems: Math.round(25 + i * 16 + (tier >= 8 ? 30 : 0)),
    rewardPotions: potions[i],
    rewardShards: Math.max(1, Math.round(1 + i * 1.2)),
    rewardForgeStones: Math.round(2 + i * 2.2),
    ticketChancePct: Math.min(65, 10 + i * 6),
    sweepTicketChancePct: Math.min(75, 24 + i * 5),
  }));
}

function buildAscensionTiers(): DungeonTierDef[] {
  const shards = [6, 11, 18, 28, 42, 60, 84, 116, 160, 225];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.12),
    hpScale: Number((TIER_HP_SCALE[i] * 1.12).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.08).toFixed(2)),
    rewardCoins: Math.round(70 * Math.pow(1.42, i)),
    rewardGems: Math.round(30 + i * 18 + (tier >= 8 ? 35 : 0)),
    rewardPotions: Math.round(3 + i * 2.4),
    rewardShards: shards[i],
    rewardForgeStones: Math.round(2 + i * 2.4),
    ticketChancePct: Math.min(68, 12 + i * 6),
    sweepTicketChancePct: Math.min(75, 25 + i * 5),
  }));
}

function buildForgeTiers(): DungeonTierDef[] {
  const stones = [8, 18, 30, 46, 66, 94, 130, 180, 245, 340];
  const gearByTier: Array<'rare' | 'epic' | 'legendary' | 'mythic'> = [
    'rare',
    'epic',
    'epic',
    'epic',
    'legendary',
    'legendary',
    'legendary',
    'mythic',
    'mythic',
    'mythic',
  ];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: `${TIER_TITLES[tier]} · การันตี ${gearByTier[i].toUpperCase()}`,
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.18),
    hpScale: Number((TIER_HP_SCALE[i] * 1.18).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.12).toFixed(2)),
    rewardCoins: Math.round(160 * Math.pow(1.44, i)),
    rewardGems: Math.round(30 + i * 19 + (tier >= 8 ? 40 : 0)),
    rewardPotions: Math.round(2 + i * 2),
    rewardShards: Math.round(1 + i * 1.5),
    rewardForgeStones: stones[i],
    ticketChancePct: Math.min(72, 14 + i * 6),
    sweepTicketChancePct: Math.min(78, 26 + i * 5),
    gearDropRarity: gearByTier[i],
  }));
}

function buildRuneTiers(): DungeonTierDef[] {
  const runeRarity: Array<'rare' | 'epic' | 'legendary' | 'mythic'> = [
    'rare',
    'rare',
    'epic',
    'epic',
    'legendary',
    'legendary',
    'legendary',
    'mythic',
    'mythic',
    'mythic',
  ];
  const runeCounts = [2, 2, 2, 3, 3, 3, 4, 4, 4, 5];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: `${TIER_TITLES[tier]} · รูน ${runeRarity[i].toUpperCase()} x${runeCounts[i]}`,
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.15),
    hpScale: Number((TIER_HP_SCALE[i] * 1.15).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.1).toFixed(2)),
    rewardCoins: Math.round(85 * Math.pow(1.4, i)),
    rewardGems: Math.round(25 + i * 17 + (tier >= 8 ? 35 : 0)),
    rewardPotions: Math.round(2 + i * 1.8),
    rewardShards: Math.round(1 + i * 1.3),
    rewardForgeStones: Math.round(4 + i * 3),
    ticketChancePct: Math.min(65, 10 + i * 6),
    sweepTicketChancePct: Math.min(75, 25 + i * 5),
    runeDropCount: runeCounts[i],
    runeDropRarity: runeRarity[i],
  }));
}

function buildGemTiers(): DungeonTierDef[] {
  const gems = [110, 175, 255, 350, 465, 600, 760, 950, 1180, 1480];
  return ALL_TIERS.map((tier, i) => ({
    tier,
    label: TIER_TITLES[tier],
    recommendedCp: Math.round(TIER_CP_BASE[i] * 1.08),
    hpScale: Number((TIER_HP_SCALE[i] * 1.08).toFixed(2)),
    atkScale: Number((TIER_ATK_SCALE[i] * 1.05).toFixed(2)),
    rewardCoins: Math.round(55 * Math.pow(1.4, i)),
    rewardGems: gems[i],
    rewardPotions: Math.round(2 + i * 1.8),
    rewardShards: Math.round(1 + i * 1.4),
    rewardForgeStones: Math.round(3 + i * 2.5),
    ticketChancePct: Math.min(95, 28 + i * 8),
    sweepTicketChancePct: Math.min(85, 32 + i * 6),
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
    subtitle: 'ฟาร์มรูน 6 เซ็ต (มี SPD!) ด่าน 8–10 การันตีรูน MYTHIC สูงสุด 5 ก้อนต่อรอบ!',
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
