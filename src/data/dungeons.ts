import type { DungeonId } from '../types/game';

export interface DungeonTierDef {
  tier: 1 | 2 | 3;
  label: string;
  recommendedCp: number;
  hpScale: number;
  atkScale: number;
  rewardCoins: number;
  rewardGems: number;
  rewardExp: number;
  ticketChancePct: number;
  gearDropRarity?: 'rare' | 'epic' | 'legendary';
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
    id: 'gold_mine',
    name: 'เหมืองทองคำต้องสาป',
    subtitle: 'ฟาร์มเหรียญทองก้อนโตเพื่อนำไปอัปเกรดค่าพลัง ATK / LUCK / CRIT ของทีม',
    accentColor: '#ffd166',
    rewardTag: 'ฟาร์มเหรียญทอง',
    zoneVisualIndex: 2,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (มือใหม่)',
        recommendedCp: 450,
        hpScale: 1.0,
        atkScale: 1.0,
        rewardCoins: 120,
        rewardGems: 25,
        rewardExp: 45,
        ticketChancePct: 10,
      },
      {
        tier: 2,
        label: 'ระดับ 2 (นักผจญภัย)',
        recommendedCp: 1200,
        hpScale: 2.4,
        atkScale: 2.0,
        rewardCoins: 290,
        rewardGems: 45,
        rewardExp: 95,
        ticketChancePct: 18,
      },
      {
        tier: 3,
        label: 'ระดับ 3 (จอมทัพ)',
        recommendedCp: 2800,
        hpScale: 5.5,
        atkScale: 3.8,
        rewardCoins: 620,
        rewardGems: 80,
        rewardExp: 185,
        ticketChancePct: 28,
      },
    ],
  },
  {
    id: 'gem_vault',
    name: 'ถ้ำผลึกเพชรกาชา',
    subtitle: 'ล่าอสูรคริสตัลเพื่อเก็บเพชรกาชาและตั๋วสุ่มไปหมุนตู้ 10x!',
    accentColor: '#67e8f9',
    rewardTag: 'ฟาร์มเพชร + ตั๋วสุ่ม',
    zoneVisualIndex: 1,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (มือใหม่)',
        recommendedCp: 500,
        hpScale: 1.15,
        atkScale: 1.05,
        rewardCoins: 45,
        rewardGems: 95,
        rewardExp: 50,
        ticketChancePct: 25,
      },
      {
        tier: 2,
        label: 'ระดับ 2 (นักผจญภัย)',
        recommendedCp: 1400,
        hpScale: 2.7,
        atkScale: 2.15,
        rewardCoins: 95,
        rewardGems: 175,
        rewardExp: 110,
        ticketChancePct: 40,
      },
      {
        tier: 3,
        label: 'ระดับ 3 (จอมทัพ)',
        recommendedCp: 3200,
        hpScale: 6.2,
        atkScale: 4.1,
        rewardCoins: 180,
        rewardGems: 290,
        rewardExp: 210,
        ticketChancePct: 60,
      },
    ],
  },
  {
    id: 'relic_armory',
    name: 'คลังแสงโบราณแห่งตำนาน',
    subtitle: 'ท้าชนบอสผู้พิทักษ์คลังแสง การันตีดรอปอุปกรณ์ Rare ถึง Legendary ทันที!',
    accentColor: '#ff70a6',
    rewardTag: 'ดรอปอุปกรณ์โดยตรง',
    zoneVisualIndex: 4,
    tiers: [
      {
        tier: 1,
        label: 'ระดับ 1 (การันตี Rare+)',
        recommendedCp: 650,
        hpScale: 1.4,
        atkScale: 1.2,
        rewardCoins: 60,
        rewardGems: 40,
        rewardExp: 65,
        ticketChancePct: 15,
        gearDropRarity: 'rare',
      },
      {
        tier: 2,
        label: 'ระดับ 2 (การันตี Epic+)',
        recommendedCp: 1700,
        hpScale: 3.4,
        atkScale: 2.5,
        rewardCoins: 130,
        rewardGems: 75,
        rewardExp: 140,
        ticketChancePct: 25,
        gearDropRarity: 'epic',
      },
      {
        tier: 3,
        label: 'ระดับ 3 (การันตี Legendary!)',
        recommendedCp: 3800,
        hpScale: 7.4,
        atkScale: 4.6,
        rewardCoins: 260,
        rewardGems: 120,
        rewardExp: 260,
        ticketChancePct: 40,
        gearDropRarity: 'legendary',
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
  rewardExp: number;
  guaranteedGearRarity?: 'epic' | 'legendary';
} {
  const safeFloor = Math.max(1, floor);
  const isBossFloor = safeFloor % 5 === 0;
  const rewardCoins = Math.round(55 + safeFloor * 26 + (isBossFloor ? 120 : 0));
  const rewardGems = Math.round(50 + safeFloor * 8 + (isBossFloor ? 160 : 0));
  const rewardTickets = isBossFloor ? (safeFloor % 10 === 0 ? 3 : 2) : 0;
  const rewardExp = Math.round(40 + safeFloor * 14);
  const guaranteedGearRarity =
    safeFloor % 10 === 0 ? 'legendary' : isBossFloor ? 'epic' : undefined;

  return {
    floor: safeFloor,
    isBossFloor,
    rewardCoins,
    rewardGems,
    rewardTickets,
    rewardExp,
    guaranteedGearRarity,
  };
}
