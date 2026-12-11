import type { DungeonId } from '../types/game';

export interface DungeonTierDef {
  tier: 1 | 2 | 3;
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
  gearDropRarity?: 'rare' | 'epic' | 'legendary';
  runeDropCount?: number;
  runeDropRarity?: 'rare' | 'epic' | 'legendary' | 'mythic';
}

export interface DungeonDef {
  id: DungeonId;
  name: string;
  subtitle: string;
  accentColor: string;
  rewardTag: string;
  zoneVisualIndex: number;
  tiers: DungeonTierDef[];
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'potion_sanctum',
    name: 'วิหารน้ำยา EXP',
    subtitle: 'ฟาร์ม "น้ำยาอัปเวล" เพื่อนำไปอัปเลเวลฮีโร่แต่ละตัวให้แกร่งขึ้น!',
    accentColor: '#56e39f',
    rewardTag: 'ฟาร์มน้ำยาอัปเวล',
    zoneVisualIndex: 0,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (มือใหม่)',
        recommendedCp: 600,
        hpScale: 0.9,
        atkScale: 0.85,
        rewardCoins: 60,
        rewardGems: 25,
        rewardPotions: 8,
        rewardShards: 1,
        rewardForgeStones: 2,
        ticketChancePct: 10,
      },
      {
        tier: 2,
        label: 'ระดับ 2 (นักผจญภัย)',
        recommendedCp: 1600,
        hpScale: 2.2,
        atkScale: 1.9,
        rewardCoins: 140,
        rewardGems: 45,
        rewardPotions: 18,
        rewardShards: 2,
        rewardForgeStones: 4,
        ticketChancePct: 18,
      },
      {
        tier: 3,
        label: 'ระดับ 3 (จอมทัพ)',
        recommendedCp: 3600,
        hpScale: 5.0,
        atkScale: 3.6,
        rewardCoins: 300,
        rewardGems: 75,
        rewardPotions: 38,
        rewardShards: 4,
        rewardForgeStones: 8,
        ticketChancePct: 28,
      },
    ],
  },
  {
    id: 'ascension_ruins',
    name: 'โบราณสถานเลื่อนขั้น',
    subtitle: 'ฟาร์ม "ชิ้นส่วนเลื่อนขั้น" เพื่อจุติฮีโร่ปลดล็อกเพดานเลเวลและเปลี่ยนรูปลักษณ์!',
    accentColor: '#c084fc',
    rewardTag: 'ฟาร์มชิ้นส่วนเลื่อนขั้น',
    zoneVisualIndex: 3,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (มือใหม่)',
        recommendedCp: 750,
        hpScale: 1.1,
        atkScale: 0.95,
        rewardCoins: 70,
        rewardGems: 30,
        rewardPotions: 3,
        rewardShards: 6,
        rewardForgeStones: 2,
        ticketChancePct: 12,
      },
      {
        tier: 2,
        label: 'ระดับ 2 (นักผจญภัย)',
        recommendedCp: 1900,
        hpScale: 2.6,
        atkScale: 2.1,
        rewardCoins: 160,
        rewardGems: 55,
        rewardPotions: 6,
        rewardShards: 14,
        rewardForgeStones: 5,
        ticketChancePct: 22,
      },
      {
        tier: 3,
        label: 'ระดับ 3 (จอมทัพ)',
        recommendedCp: 4200,
        hpScale: 5.8,
        atkScale: 4.0,
        rewardCoins: 340,
        rewardGems: 90,
        rewardPotions: 12,
        rewardShards: 28,
        rewardForgeStones: 10,
        ticketChancePct: 32,
      },
    ],
  },
  {
    id: 'forge_cavern',
    name: 'โรงตีเหล็กมังกรเพลิง',
    subtitle: 'ฟาร์ม "หินตีบวกอาวุธ" และเหรียญทอง พร้อมดรอปอุปกรณ์ไว้ตีบวก +15 และปลดออปชันรอง!',
    accentColor: '#ff7b3b',
    rewardTag: 'ฟาร์มหินตีบวก + เหรียญ',
    zoneVisualIndex: 2,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (การันตี Rare)',
        recommendedCp: 800,
        hpScale: 1.15,
        atkScale: 1.0,
        rewardCoins: 160,
        rewardGems: 30,
        rewardPotions: 2,
        rewardShards: 1,
        rewardForgeStones: 8,
        ticketChancePct: 14,
        gearDropRarity: 'rare',
      },
      {
        tier: 2,
        label: 'ระดับ 2 (การันตี Epic)',
        recommendedCp: 2100,
        hpScale: 2.9,
        atkScale: 2.3,
        rewardCoins: 380,
        rewardGems: 55,
        rewardPotions: 5,
        rewardShards: 3,
        rewardForgeStones: 18,
        ticketChancePct: 22,
        gearDropRarity: 'epic',
      },
      {
        tier: 3,
        label: 'ระดับ 3 (การันตี Legendary!)',
        recommendedCp: 4600,
        hpScale: 6.4,
        atkScale: 4.3,
        rewardCoins: 780,
        rewardGems: 95,
        rewardPotions: 10,
        rewardShards: 6,
        rewardForgeStones: 36,
        ticketChancePct: 35,
        gearDropRarity: 'legendary',
      },
    ],
  },
  {
    id: 'rune_sanctum',
    name: 'วิหารรูนโบราณ (ฟาร์มรูนเท่านั้น!)',
    subtitle: 'รูนหาได้จากการฟาร์มที่นี่เท่านั้น! ล่ารูน 6 เซ็ตพร้อมค่า SPD และค่ารองสุ่มมาใส่ให้ฮีโร่',
    accentColor: '#38bdf8',
    rewardTag: 'ฟาร์มรูน 6 เซ็ต (มี SPD!)',
    zoneVisualIndex: 4,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (ดรอปรูน Rare 2 ก้อน)',
        recommendedCp: 750,
        hpScale: 1.1,
        atkScale: 0.95,
        rewardCoins: 80,
        rewardGems: 25,
        rewardPotions: 2,
        rewardShards: 1,
        rewardForgeStones: 4,
        ticketChancePct: 10,
        runeDropCount: 2,
        runeDropRarity: 'rare',
      },
      {
        tier: 2,
        label: 'ระดับ 2 (ดรอปรูน Epic 2 ก้อน)',
        recommendedCp: 2000,
        hpScale: 2.7,
        atkScale: 2.2,
        rewardCoins: 180,
        rewardGems: 45,
        rewardPotions: 4,
        rewardShards: 2,
        rewardForgeStones: 8,
        ticketChancePct: 18,
        runeDropCount: 2,
        runeDropRarity: 'epic',
      },
      {
        tier: 3,
        label: 'ระดับ 3 (ดรอปรูน Legendary/Mythic 3 ก้อน!)',
        recommendedCp: 4500,
        hpScale: 6.0,
        atkScale: 4.1,
        rewardCoins: 360,
        rewardGems: 80,
        rewardPotions: 8,
        rewardShards: 4,
        rewardForgeStones: 16,
        ticketChancePct: 28,
        runeDropCount: 3,
        runeDropRarity: 'legendary',
      },
    ],
  },
  {
    id: 'gem_vault',
    name: 'ถ้ำผลึกเพชรกาชา',
    subtitle: 'ล่าอสูรคริสตัลฟาร์มเพชรและตั๋วสุ่มไปเปิดตู้ฮีโร่เทพเจ้า & อาวุธตำนาน!',
    accentColor: '#67e8f9',
    rewardTag: 'ฟาร์มเพชร + ตั๋วสุ่ม',
    zoneVisualIndex: 1,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (มือใหม่)',
        recommendedCp: 700,
        hpScale: 1.05,
        atkScale: 0.95,
        rewardCoins: 55,
        rewardGems: 110,
        rewardPotions: 2,
        rewardShards: 1,
        rewardForgeStones: 3,
        ticketChancePct: 28,
      },
      {
        tier: 2,
        label: 'ระดับ 2 (นักผจญภัย)',
        recommendedCp: 1800,
        hpScale: 2.5,
        atkScale: 2.05,
        rewardCoins: 120,
        rewardGems: 200,
        rewardPotions: 5,
        rewardShards: 3,
        rewardForgeStones: 6,
        ticketChancePct: 45,
      },
      {
        tier: 3,
        label: 'ระดับ 3 (จอมทัพ)',
        recommendedCp: 4000,
        hpScale: 5.8,
        atkScale: 3.9,
        rewardCoins: 240,
        rewardGems: 340,
        rewardPotions: 10,
        rewardShards: 6,
        rewardForgeStones: 12,
        ticketChancePct: 65,
      },
    ],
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
