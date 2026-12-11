import type { SaveState } from '../types/game';

export interface RpgQuestReward {
  coins?: number;
  gems?: number;
  tickets?: number;
  expPotions?: number;
  ascensionShards?: number;
  forgeStones?: number;
}

export interface RpgQuestDef {
  id: string;
  title: string;
  description: string;
  target: number;
  getProgress: (state: SaveState) => number;
  reward: RpgQuestReward;
}

export interface MonthlyEventStageDef {
  index: number; // 0..4
  name: string;
  subtitle: string;
  recommendedCp: number;
  zoneVisualIndex: number;
  hpScale: number;
  atkScale: number;
  firstClearGems: number;
  firstClearTickets: number;
  repeatCoins: number;
  repeatPotions: number;
  repeatShards: number;
  repeatForgeStones: number;
  guaranteedGearRarity?: 'epic' | 'legendary';
}

export function getCurrentMonthKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getCurrentMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-');
  const thaiMonths = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม',
  ];
  const mIdx = Math.max(0, Math.min(11, Number(m) - 1));
  return `${thaiMonths[mIdx]} ${y}`;
}

// ============================================================================
// 1. BEGINNER QUESTS (10 Exciting Guided Milestones + Grand Legendary/Mythic Hero Reward!)
// ============================================================================
export const BEGINNER_QUESTS: RpgQuestDef[] = [
  {
    id: 'bq_first_win',
    title: 'ชัยชนะก้าวแรก',
    description: 'ชนะการต่อสู้ในโหมดใดก็ได้ 1 ครั้ง',
    target: 1,
    getProgress: (s) => s.totalBattlesWon,
    reward: { gems: 180, expPotions: 6, coins: 120 },
  },
  {
    id: 'bq_first_pull',
    title: 'เปิดประตูอัญเชิญ',
    description: 'สุ่มกาชาตู้ฮีโร่หรือตู้อุปกรณ์ครบ 1 ครั้ง',
    target: 1,
    getProgress: (s) => s.totalPulls,
    reward: { tickets: 2, coins: 150 },
  },
  {
    id: 'bq_hero_lv5',
    title: 'ปลุกพลังนักผจญภัย',
    description: 'ใช้น้ำยา EXP อัปเลเวลฮีโร่ตัวใดก็ได้ถึง LV.5',
    target: 5,
    getProgress: (s) => Math.max(1, ...Object.values(s.ownedHeroes).map((h) => h.level)),
    reward: { gems: 180, ascensionShards: 6 },
  },
  {
    id: 'bq_forge_plus3',
    title: 'ช่างตีเหล็กฝึกหัด',
    description: 'ตีบวกอาวุธ/อุปกรณ์ชิ้นใดก็ได้ถึง +3 เพื่อปลดล็อกออปชันรอง',
    target: 3,
    getProgress: (s) => Math.max(0, ...Object.values(s.ownedItems).map((i) => i.enhanceLevel)),
    reward: { forgeStones: 12, coins: 220 },
  },
  {
    id: 'bq_clear_zone1',
    title: 'พิชิตป่าต้องสาปแสงจันทร์',
    description: 'ปราบบอสโซน 1 (ด่าน 1-6) เพื่อปลดล็อกโซน 2',
    target: 1,
    getProgress: (s) => s.highestZoneUnlocked,
    reward: { gems: 300, tickets: 2, expPotions: 8 },
  },
  {
    id: 'bq_dungeon_2',
    title: 'นักล่าขุมทรัพย์ดันเจี้ยน',
    description: 'เคลียร์ดันเจี้ยนฟาร์มใดก็ได้ครบ 2 ครั้ง',
    target: 2,
    getProgress: (s) => s.questCounters.dungeonsCleared,
    reward: { expPotions: 10, forgeStones: 10, ascensionShards: 6 },
  },
  {
    id: 'bq_ascend_1',
    title: 'วิวัฒนาการร่างแรก!',
    description: 'เลื่อนขั้นตัวละครครั้งแรก (ขั้น 1 เปลี่ยนหน้าตา!)',
    target: 1,
    getProgress: (s) => Math.max(0, ...Object.values(s.ownedHeroes).map((h) => h.ascension)),
    reward: { gems: 320, tickets: 2 },
  },
  {
    id: 'bq_tower_5',
    title: 'ผู้พิชิตหอคอยชั้น 5',
    description: 'ไต่หอคอยท้าทายผ่านบอสชั้น 5',
    target: 5,
    getProgress: (s) => s.highestTowerFloor,
    reward: { gems: 360, tickets: 3, forgeStones: 15 },
  },
  {
    id: 'bq_collect_5_heroes',
    title: 'รวมพลกองทัพฮีโร่',
    description: 'สะสมฮีโร่ในคลังอย่างน้อย 5 ตัว',
    target: 5,
    getProgress: (s) => Object.keys(s.ownedHeroes).length,
    reward: { gems: 420, ascensionShards: 12 },
  },
  {
    id: 'bq_pull_20',
    title: 'นักอัญเชิญหน้าใหม่ไฟแรง',
    description: 'สุ่มกาชาสะสมครบ 20 โรล',
    target: 20,
    getProgress: (s) => s.totalPulls,
    reward: { gems: 500, tickets: 3 },
  },
];

export const BEGINNER_GRAND_REQUIRED = 8; // Claim grand reward after completing 8/10 beginner quests!

// ============================================================================
// 2. MONTHLY QUESTS (8 Quests Resetting Every Month!)
// ============================================================================
export const MONTHLY_QUESTS: RpgQuestDef[] = [
  {
    id: 'mq_win_5',
    title: 'อุ่นเครื่องประจำเดือน (5 ศึก)',
    description: 'ชนะการต่อสู้ในเดือนนี้ครบ 5 ครั้ง',
    target: 5,
    getProgress: (s) => s.monthly.battlesWon,
    reward: { gems: 200, expPotions: 10 },
  },
  {
    id: 'mq_win_20',
    title: 'จอมทัพผู้ไม่หยุดยั้ง (20 ศึก)',
    description: 'ชนะการต่อสู้ในเดือนนี้ครบ 20 ครั้ง',
    target: 20,
    getProgress: (s) => s.monthly.battlesWon,
    reward: { gems: 450, tickets: 3, coins: 500 },
  },
  {
    id: 'mq_boss_5',
    title: 'นักล่าบอสประจำเดือน (5 ตัว)',
    description: 'โค่นบอสในโหมดใดก็ได้เดือนนี้ครบ 5 ตัว',
    target: 5,
    getProgress: (s) => s.monthly.bossesDefeated,
    reward: { gems: 320, ascensionShards: 12 },
  },
  {
    id: 'mq_enhance_5',
    title: 'เพลิงแห่งโรงตีเหล็ก (ตีบวก 5 ครั้ง)',
    description: 'ตีบวกอาวุธ/อุปกรณ์ในเดือนนี้ครบ 5 ครั้ง',
    target: 5,
    getProgress: (s) => s.monthly.enhancesDone,
    reward: { forgeStones: 20, coins: 400 },
  },
  {
    id: 'mq_pull_10',
    title: 'คำอธิษฐานประจำเดือน (10 โรล)',
    description: 'สุ่มกาชาในเดือนนี้ครบ 10 โรล',
    target: 10,
    getProgress: (s) => s.monthly.pullsDone,
    reward: { gems: 250, tickets: 2 },
  },
  {
    id: 'mq_pull_30',
    title: 'มหาพิธีอัญเชิญประจำเดือน (30 โรล)',
    description: 'สุ่มกาชาในเดือนนี้ครบ 30 โรล',
    target: 30,
    getProgress: (s) => s.monthly.pullsDone,
    reward: { gems: 600, tickets: 5 },
  },
  {
    id: 'mq_event_3',
    title: 'ท้าทายด่านอีเวนต์ประจำเดือน (3 ด่าน)',
    description: 'ผ่านด่านอีเวนต์ประจำเดือนอย่างน้อย 3 ด่าน',
    target: 3,
    getProgress: (s) => s.monthly.clearedStageIndices.length,
    reward: { gems: 400, tickets: 3, ascensionShards: 14 },
  },
  {
    id: 'mq_event_5',
    title: 'ผู้พิชิตศึกประจำเดือนสมบูรณ์ (ครบ 5 ด่าน!)',
    description: 'ปราบบอสสูงสุดของด่านประจำเดือนครบทั้ง 5 ด่าน',
    target: 5,
    getProgress: (s) => s.monthly.clearedStageIndices.length,
    reward: { gems: 900, tickets: 5, forgeStones: 30, expPotions: 25 },
  },
];

// ============================================================================
// 3. MONTHLY EVENT CHALLENGE STAGES (5 Escalating Raid Boss Stages!)
// ============================================================================
export const MONTHLY_EVENT_STAGES: MonthlyEventStageDef[] = [
  {
    index: 0,
    name: 'ด่านประจำเดือน 1: แนวหน้าแสงจันทร์',
    subtitle: 'กองทัพลาดตระเวนประจำเดือน (เหมาะสำหรับมือใหม่)',
    recommendedCp: 700,
    zoneVisualIndex: 0,
    hpScale: 1.05,
    atkScale: 0.95,
    firstClearGems: 220,
    firstClearTickets: 1,
    repeatCoins: 110,
    repeatPotions: 6,
    repeatShards: 3,
    repeatForgeStones: 5,
  },
  {
    index: 1,
    name: 'ด่านประจำเดือน 2: ป้อมปราการเหมันต์',
    subtitle: 'ศึกปะทะองครักษ์ผลึกคริสตัล',
    recommendedCp: 1450,
    zoneVisualIndex: 5,
    hpScale: 2.3,
    atkScale: 1.85,
    firstClearGems: 300,
    firstClearTickets: 2,
    repeatCoins: 220,
    repeatPotions: 12,
    repeatShards: 6,
    repeatForgeStones: 10,
  },
  {
    index: 2,
    name: 'ด่านประจำเดือน 3: ราชันย์เพลิงสุริยุปราคา',
    subtitle: 'มังกรเพลิงและอัศวินลาวาบุกจู่โจม!',
    recommendedCp: 2800,
    zoneVisualIndex: 7,
    hpScale: 4.8,
    atkScale: 3.3,
    firstClearGems: 420,
    firstClearTickets: 2,
    repeatCoins: 380,
    repeatPotions: 18,
    repeatShards: 10,
    repeatForgeStones: 16,
    guaranteedGearRarity: 'epic',
  },
  {
    index: 3,
    name: 'ด่านประจำเดือน 4: วิหารเทวทูตต้องสาป',
    subtitle: 'ฟีนิกซ์ทมิฬและลิชเทวทูตระดับสูง!',
    recommendedCp: 5200,
    zoneVisualIndex: 8,
    hpScale: 9.2,
    atkScale: 5.5,
    firstClearGems: 600,
    firstClearTickets: 3,
    repeatCoins: 620,
    repeatPotions: 28,
    repeatShards: 16,
    repeatForgeStones: 24,
    guaranteedGearRarity: 'legendary',
  },
  {
    index: 4,
    name: 'ด่านประจำเดือน 5 (EXTREME): จักรพรรดิอเวจีประจำเดือน!',
    subtitle: 'ศึกบอสสุดโหดประจำเดือน ชนะรับรางวัลใหญ่ + การันตี Legendary!',
    recommendedCp: 9000,
    zoneVisualIndex: 9,
    hpScale: 16.5,
    atkScale: 8.5,
    firstClearGems: 1000,
    firstClearTickets: 5,
    repeatCoins: 1100,
    repeatPotions: 45,
    repeatShards: 26,
    repeatForgeStones: 40,
    guaranteedGearRarity: 'legendary',
  },
];
