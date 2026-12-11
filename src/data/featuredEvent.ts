import type { SaveState } from '../types/game';
import type { RpgQuestReward } from './rpgQuests';

export interface FeaturedEventStageDef {
  index: number;
  name: string;
  subtitle: string;
  isTrialStage: boolean; // Lets players test-drive Selena + her Signature Weapon!
  zoneVisualIndex: number;
  recommendedCp: number;
  hpScale: number;
  atkScale: number;
  firstClearGems: number;
  firstClearTickets: number;
  repeatPotions: number;
  repeatForgeStones: number;
  runeDropRarity?: 'epic' | 'legendary';
}

export interface FeaturedEventMissionDef {
  id: string;
  title: string;
  description: string;
  target: number;
  getProgress: (s: SaveState) => number;
  reward: RpgQuestReward;
  rewardText: string;
}

export const FEATURED_EVENT_ID = 'event_madara_sixpaths_v2';
export const FEATURED_EVENT_TITLE = 'อีเวนต์หน้าตู้: เซียนหกวิถี อุจิวะ มาดาระ';
export const FEATURED_EVENT_HERO_ID = 'h_madara_sixpaths';
export const FEATURED_EVENT_WEAPON_ID = 'w_madara_sixpaths_staff';
export const FEATURED_EVENT_SUBTITLE =
  'ทดลองทีมรวมดาราอนิเมะ! "อุจิวะ มาดาระ เซียนหกวิถี (Limited)" + "โกโจ ซาโตรุ (ตัวลับ 0.05%)" + "อุจิวะ อิทาจิ (ตัวลับ 0.05%)" พร้อมอาวุธประจำตัวเต็มรูปแบบ!';

export const FEATURED_EVENT_STAGES: FeaturedEventStageDef[] = [
  {
    index: 0,
    name: 'บทที่ 1: ทดลองทีม มาดาระ + โกโจ + อิทาจิ!',
    subtitle: 'ทีมฮีโร่อนิเมะ 32-bit 128x128 พร้อมอาวุธประจำตัวครบทีมให้กดสกิลและชมคัตอินไม้ตายฟรี!',
    isTrialStage: true,
    zoneVisualIndex: 3,
    recommendedCp: 400,
    hpScale: 1.0,
    atkScale: 0.9,
    firstClearGems: 250,
    firstClearTickets: 2,
    repeatPotions: 3,
    repeatForgeStones: 3,
  },
  {
    index: 1,
    name: 'บทที่ 2: สงครามนินจาโลก ร่างแยกเงาลิมโบ้',
    subtitle: 'นำทีมของคุณฝ่ากองทัพเงาลิมโบ้ รับเพชร ตั๋ว และรูนระดับ Epic!',
    isTrialStage: false,
    zoneVisualIndex: 1,
    recommendedCp: 2200,
    hpScale: 2.8,
    atkScale: 1.95,
    firstClearGems: 350,
    firstClearTickets: 2,
    repeatPotions: 5,
    repeatForgeStones: 5,
    runeDropRarity: 'epic',
  },
  {
    index: 2,
    name: 'บทที่ 3: จันทรานิรันดร์ ร่างสถิตสิบหาง',
    subtitle: 'ด่านบอสสูงสุดประจำอีเวนต์! ปราบเพื่อรับ 500 เพชร + 3 ตั๋ว + รูน Legendary!',
    isTrialStage: false,
    zoneVisualIndex: 4,
    recommendedCp: 4800,
    hpScale: 4.8,
    atkScale: 2.75,
    firstClearGems: 500,
    firstClearTickets: 3,
    repeatPotions: 7,
    repeatForgeStones: 8,
    runeDropRarity: 'legendary',
  },
];

export const FEATURED_EVENT_MISSIONS: FeaturedEventMissionDef[] = [
  {
    id: 'ev_m1_trial',
    title: 'ทดลองพลังเซียนหกวิถี มาดาระ',
    description: 'ผ่านด่านกิจกรรม บทที่ 1 (ทดลองเล่นตัวละครลิมิเต็ดพร้อมอาวุธประจำตัว)',
    target: 1,
    getProgress: (s) => (s.featuredEvent.clearedStageIndices.includes(0) ? 1 : 0),
    reward: { gems: 300, tickets: 2 },
    rewardText: '+300 เพชร · +2 ตั๋วสุ่ม',
  },
  {
    id: 'ev_m2_clear_all',
    title: 'พิชิตอีเวนต์เซียนหกวิถีครบ 3 บท',
    description: 'เคลียร์ด่านอีเวนต์หน้าตู้ครบทั้ง 3 บท',
    target: 3,
    getProgress: (s) => s.featuredEvent.clearedStageIndices.length,
    reward: { gems: 600, tickets: 3, forgeStones: 10 },
    rewardText: '+600 เพชร · +3 ตั๋ว · +10 หินตีบวก',
  },
  {
    id: 'ev_m3_pull5',
    title: 'อัญเชิญตู้ลิมิเต็ด 5 ครั้ง',
    description: 'สุ่มตู้ฮีโร่หรืออุปกรณ์ลิมิเต็ดหน้าตู้ครบ 5 ครั้ง',
    target: 5,
    getProgress: (s) => s.featuredEvent.limitedPullsDone,
    reward: { tickets: 2, expPotions: 10 },
    rewardText: '+2 ตั๋วสุ่ม · +10 น้ำยา EXP',
  },
  {
    id: 'ev_m4_pull15',
    title: 'อัญเชิญตู้ลิมิเต็ด 15 ครั้ง',
    description: 'สุ่มตู้ลิมิเต็ดหน้าตู้สะสมครบ 15 ครั้ง',
    target: 15,
    getProgress: (s) => s.featuredEvent.limitedPullsDone,
    reward: { gems: 500, tickets: 3, ascensionShards: 12 },
    rewardText: '+500 เพชร · +3 ตั๋ว · +12 ชิ้นส่วนเลื่อนขั้น',
  },
  {
    id: 'ev_m5_roster8',
    title: 'สะสมกองทัพฮีโร่ 8 ตัว',
    description: 'ครอบครองฮีโร่ไม่ซ้ำกันครบ 8 ตัวขึ้นไป',
    target: 8,
    getProgress: (s) => Object.keys(s.ownedHeroes).length,
    reward: { gems: 450, tickets: 4 },
    rewardText: '+450 เพชร · +4 ตั๋วสุ่ม',
  },
  {
    id: 'ev_m6_win10',
    title: 'ชัยชนะแห่งเซียนหกวิถี',
    description: 'ชนะการต่อสู้โหมดใดก็ได้ครบ 10 ครั้ง',
    target: 10,
    getProgress: (s) => s.totalBattlesWon,
    reward: { gems: 400, forgeStones: 15, expPotions: 12 },
    rewardText: '+400 เพชร · +15 หินตีบวก · +12 น้ำยา EXP',
  },
];
