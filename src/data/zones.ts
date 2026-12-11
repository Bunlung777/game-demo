import type { CampaignDifficulty, MonsterDef, ZoneDef } from '../types/game';

export const STAGES_PER_ZONE = 6; // Stages 0,1 = normal, 2 = Mini-Boss, 3,4 = elite, 5 = Zone Final Boss!

export interface CampaignDifficultyMeta {
  id: CampaignDifficulty;
  label: string;
  badge: string;
  color: string;
  hpMult: number;
  atkMult: number;
  spdBonus: number;
  rewardMult: number;
  desc: string;
}

export const CAMPAIGN_DIFFICULTIES: CampaignDifficulty[] = ['normal', 'hard', 'hell'];

export const CAMPAIGN_DIFFICULTY_META: Record<CampaignDifficulty, CampaignDifficultyMeta> = {
  normal: {
    id: 'normal',
    label: 'ปกติ',
    badge: 'NORMAL',
    color: '#5ec8ff',
    hpMult: 1.0,
    atkMult: 1.0,
    spdBonus: 0,
    rewardMult: 1.0,
    desc: 'เนื้อเรื่องหลักมาตรฐาน 60 ด่าน เหมาะสำหรับเริ่มต้นผจญภัย',
  },
  hard: {
    id: 'hard',
    label: 'ยาก',
    badge: 'HARD',
    color: '#ff9f43',
    hpMult: 6.5,
    atkMult: 3.4,
    spdBonus: 14,
    rewardMult: 2.6,
    desc: 'โหมดยาก (HP 6.5x · ATK 3.4x · SPD +14) รางวัล x2.6 + ดรอปรูน Epic–Legendary!',
  },
  hell: {
    id: 'hell',
    label: 'นรก',
    badge: 'HELL',
    color: '#ff2e63',
    hpMult: 32.0,
    atkMult: 11.5,
    spdBonus: 30,
    rewardMult: 5.5,
    desc: 'โหมดนรกสุดโหด (HP 32x · ATK 11.5x · SPD +30) รางวัล x5.5 + รูน Legendary–Mythic + ตั๋วเพิ่ม!',
  },
};

export const ZONES: ZoneDef[] = [
  {
    id: 0,
    name: 'ป่าต้องสาปแสงจันทร์',
    subtitle: 'ป่าโบราณใต้แสงจันทร์เต็มดวง แหล่งซ่องสุมกองทัพโครงกระดูก',
    theme: {
      skyTop: '#0d1629',
      skyMid: '#182b45',
      skyBottom: '#233f52',
      groundTop: '#245247',
      groundBottom: '#15332d',
      accent: '#63f5b2',
      decorType: 'forest',
    },
    monsters: [
      {
        id: 'm_1_1',
        name: 'ก๊อบลินนักรบ',
        title: 'หน่วยลาดตระเวน',
        archetype: 'goblin',
        baseHp: 14,
        isBoss: false,
        palette: { main: '#4ec46a', light: '#96f2a6', dark: '#246b38', accent: '#c98542', eye: '#ffe66d' },
      },
      {
        id: 'm_1_2',
        name: 'หมาป่าเงาจันทร์',
        title: 'นักล่าแห่งพุ่มไม้',
        archetype: 'wolf',
        baseHp: 21,
        isBoss: false,
        palette: { main: '#4c5778', light: '#8c99bd', dark: '#23293d', accent: '#7be8ff', eye: '#5ec8ff' },
      },
      {
        id: 'm_1_3',
        name: 'อัศวินโครงกระดูก',
        title: 'องครักษ์สุสาน',
        archetype: 'skeleton',
        baseHp: 28,
        isBoss: false,
        palette: { main: '#d8e2f0', light: '#ffffff', dark: '#7c8ba3', accent: '#ff5e7e', eye: '#ff4d6d' },
      },
      {
        id: 'm_1_boss',
        name: 'ราชาโครงกระดูกต้องสาป',
        title: 'BOSS โซน 1',
        archetype: 'lich',
        baseHp: 62,
        isBoss: true,
        palette: { main: '#7b4dff', light: '#e8dcff', dark: '#301a6e', accent: '#63f5b2', eye: '#56ffab' },
      },
    ],
  },
  {
    id: 1,
    name: 'ป้อมปราการคริสตัล',
    subtitle: 'วิหารอัญมณีน้ำแข็งที่ถูกเฝ้าโดยแวมไพร์และหุ่นรูนโบราณ',
    theme: {
      skyTop: '#140f2e',
      skyMid: '#251a54',
      skyBottom: '#392875',
      groundTop: '#3e548a',
      groundBottom: '#233159',
      accent: '#67e8f9',
      decorType: 'crystal',
    },
    monsters: [
      {
        id: 'm_2_1',
        name: 'แวมไพร์ปีกคริสตัล',
        title: 'ขุนนางรัตติกาล',
        archetype: 'vampire',
        baseHp: 46,
        isBoss: false,
        palette: { main: '#9a54ff', light: '#dbb8ff', dark: '#471b8a', accent: '#ff4d6d', eye: '#ff5277' },
      },
      {
        id: 'm_2_2',
        name: 'หมาป่าผลึกน้ำแข็ง',
        title: 'เขี้ยวเหมันต์',
        archetype: 'wolf',
        baseHp: 60,
        isBoss: false,
        palette: { main: '#4ecbff', light: '#c7f4ff', dark: '#1a6896', accent: '#ffffff', eye: '#ffe66d' },
      },
      {
        id: 'm_2_3',
        name: 'โกเลมรูนเหล็ก',
        title: 'ปราการมีชีวิต',
        archetype: 'golem',
        baseHp: 78,
        isBoss: false,
        palette: { main: '#7482a6', light: '#b8c4e0', dark: '#39435e', accent: '#67e8f9', eye: '#67e8f9' },
      },
      {
        id: 'm_2_boss',
        name: 'จักรพรรดิโกเลมคริสตัล',
        title: 'BOSS โซน 2',
        archetype: 'golem',
        baseHp: 160,
        isBoss: true,
        palette: { main: '#4d79ff', light: '#b5f3ff', dark: '#1c2b70', accent: '#ffd166', eye: '#ff66e0' },
      },
    ],
  },
  {
    id: 2,
    name: 'หุบเขาเพลิงอสูร',
    subtitle: 'ภูเขาไฟหินออบซิเดียน อาณาเขตของราชันย์มังกรเพลิงทมิฬ',
    theme: {
      skyTop: '#240b14',
      skyMid: '#47151f',
      skyBottom: '#78261e',
      groundTop: '#4a282c',
      groundBottom: '#261419',
      accent: '#ff7b3b',
      decorType: 'volcano',
    },
    monsters: [
      {
        id: 'm_3_1',
        name: 'อิมป์หอกเพลิง',
        title: 'ปีศาจลาวา',
        archetype: 'imp',
        baseHp: 108,
        isBoss: false,
        palette: { main: '#ff5733', light: '#ffbd69', dark: '#8c1c13', accent: '#ffe66d', eye: '#fff59d' },
      },
      {
        id: 'm_3_2',
        name: 'อัศวินเกราะลาวา',
        title: 'นักรบเถ้าถ่าน',
        archetype: 'skeleton',
        baseHp: 138,
        isBoss: false,
        palette: { main: '#5c4b51', light: '#ff924c', dark: '#261c21', accent: '#ff3838', eye: '#ffd166' },
      },
      {
        id: 'm_3_3',
        name: 'ไวเวิร์นเพลิงแดง',
        title: 'นักล่าเวหา',
        archetype: 'wyvern',
        baseHp: 170,
        isBoss: false,
        palette: { main: '#e63946', light: '#ff9b85', dark: '#751521', accent: '#ffd166', eye: '#78f5ff' },
      },
      {
        id: 'm_3_boss',
        name: 'มังกรเพลิงทมิฬ',
        title: 'BOSS โซน 3',
        archetype: 'dragon',
        baseHp: 350,
        isBoss: true,
        palette: { main: '#382a3d', light: '#ff7b3b', dark: '#170f1c', accent: '#ffd166', eye: '#ff3864' },
      },
    ],
  },
  {
    id: 3,
    name: 'วิหารสุริยันลอยฟ้า',
    subtitle: 'นครศักดิ์สิทธิ์เหนือเมฆาที่เปล่งประกายดั่งดวงอาทิตย์',
    theme: {
      skyTop: '#1a2757',
      skyMid: '#374c8f',
      skyBottom: '#786aa8',
      groundTop: '#c4a974',
      groundBottom: '#826b42',
      accent: '#ffe066',
      decorType: 'celestial',
    },
    monsters: [
      {
        id: 'm_4_1',
        name: 'นกฮูกดาราศักดิ์สิทธิ์',
        title: 'ผู้พิทักษ์หอคอย',
        archetype: 'owl',
        baseHp: 240,
        isBoss: false,
        palette: { main: '#f0b643', light: '#fff0b3', dark: '#8f5f14', accent: '#67e8f9', eye: '#67e8f9' },
      },
      {
        id: 'm_4_2',
        name: 'อัศวินแสงสุริยัน',
        title: 'เทวทูตเหล็กกล้า',
        archetype: 'lich',
        baseHp: 295,
        isBoss: false,
        palette: { main: '#ffe184', light: '#ffffff', dark: '#9e7521', accent: '#5ec8ff', eye: '#5ec8ff' },
      },
      {
        id: 'm_4_3',
        name: 'ไวเวิร์นเมฆาทอง',
        title: 'สัตว์เทพเวหา',
        archetype: 'wyvern',
        baseHp: 360,
        isBoss: false,
        palette: { main: '#ffd166', light: '#fff7d6', dark: '#a66b12', accent: '#7be8ff', eye: '#ffffff' },
      },
      {
        id: 'm_4_boss',
        name: 'ฟีนิกซ์สุริยันนิรันดร์',
        title: 'BOSS โซน 4',
        archetype: 'phoenix',
        baseHp: 740,
        isBoss: true,
        palette: { main: '#ff8c2b', light: '#fff199', dark: '#b3281b', accent: '#ff3864', eye: '#ffffff' },
      },
    ],
  },
  {
    id: 4,
    name: 'บัลลังก์ห้วงมิติ',
    subtitle: 'รอยแยกแห่งจักรวาล ดินแดนของจอมมารผู้ปกครองความมืด',
    theme: {
      skyTop: '#0b0617',
      skyMid: '#1f0d38',
      skyBottom: '#3b114d',
      groundTop: '#331c4f',
      groundBottom: '#160b26',
      accent: '#ff4d8d',
      decorType: 'abyss',
    },
    monsters: [
      {
        id: 'm_5_1',
        name: 'แวมไพร์ห้วงมิติ',
        title: 'นักล่าวิญญาณ',
        archetype: 'vampire',
        baseHp: 490,
        isBoss: false,
        palette: { main: '#c026d3', light: '#f5b8ff', dark: '#4a044e', accent: '#ff4d6d', eye: '#ffe66d' },
      },
      {
        id: 'm_5_2',
        name: 'มังกรอวกาศเงา',
        title: 'ผู้กลืนกินดาว',
        archetype: 'dragon',
        baseHp: 610,
        isBoss: false,
        palette: { main: '#4338ca', light: '#a5b4fc', dark: '#1e1b4b', accent: '#ff4d8d', eye: '#56e39f' },
      },
      {
        id: 'm_5_3',
        name: 'โกเลมหลุมดำ',
        title: 'ผู้พิทักษ์ประตูมิติ',
        archetype: 'golem',
        baseHp: 750,
        isBoss: false,
        palette: { main: '#272038', light: '#c084fc', dark: '#0d0917', accent: '#ff3864', eye: '#ff3864' },
      },
      {
        id: 'm_5_boss',
        name: 'จอมมารแห่งห้วงมิติ',
        title: 'BOSS โซน 5',
        archetype: 'overlord',
        baseHp: 1480,
        isBoss: true,
        palette: { main: '#6d1b7b', light: '#ff66a3', dark: '#170724', accent: '#ffd166', eye: '#ff2e63' },
      },
    ],
  },
  // ======================== NEW STORY ZONES 6–10 (HARD ESCALATION!) ========================
  {
    id: 5,
    name: 'สุสานราชันย์น้ำแข็ง',
    subtitle: 'ดินแดนหนาวเหน็บเหนือกาลเวลา กองทัพอันเดดเยือกแข็งตื่นขึ้นอีกครั้ง',
    theme: {
      skyTop: '#0b192c',
      skyMid: '#1b3b5c',
      skyBottom: '#2c5d82',
      groundTop: '#7cc6e8',
      groundBottom: '#2d5773',
      accent: '#67e8f9',
      decorType: 'crystal',
    },
    monsters: [
      {
        id: 'm_6_1',
        name: 'โครงกระดูกน้ำแข็ง',
        title: 'นักรบเยือกแข็ง',
        archetype: 'skeleton',
        baseHp: 940,
        isBoss: false,
        palette: { main: '#bae6fd', light: '#ffffff', dark: '#0369a1', accent: '#38bdf8', eye: '#67e8f9' },
      },
      {
        id: 'm_6_2',
        name: 'หมาป่าพายุหิมะ',
        title: 'จ่าฝูงเหมันต์',
        archetype: 'wolf',
        baseHp: 1180,
        isBoss: false,
        palette: { main: '#38bdf8', light: '#e0f2fe', dark: '#0c4a6e', accent: '#ffd166', eye: '#ffffff' },
      },
      {
        id: 'm_6_3',
        name: 'ไวเวิร์นหิมะ',
        title: 'มังกรน้ำแข็ง',
        archetype: 'wyvern',
        baseHp: 1450,
        isBoss: false,
        palette: { main: '#0284c7', light: '#a5f3fc', dark: '#082f49', accent: '#ffffff', eye: '#ffe66d' },
      },
      {
        id: 'm_6_boss',
        name: 'ลิชเหมันต์นิรันดร์',
        title: 'BOSS โซน 6',
        archetype: 'lich',
        baseHp: 2850,
        isBoss: true,
        palette: { main: '#0ea5e9', light: '#e0f2fe', dark: '#082f49', accent: '#67e8f9', eye: '#ff4d8d' },
      },
    ],
  },
  {
    id: 6,
    name: 'นครจักรกลรูนโบราณ',
    subtitle: 'เมืองป้อมปราการที่ขับเคลื่อนด้วยหุ่นไททันและอักขระเวทต้องห้าม',
    theme: {
      skyTop: '#141926',
      skyMid: '#263147',
      skyBottom: '#3c4d69',
      groundTop: '#64748b',
      groundBottom: '#334155',
      accent: '#fbbf24',
      decorType: 'forest',
    },
    monsters: [
      {
        id: 'm_7_1',
        name: 'ก๊อบลินช่างจักรกล',
        title: 'มือวางระเบิดรูน',
        archetype: 'goblin',
        baseHp: 1820,
        isBoss: false,
        palette: { main: '#94a3b8', light: '#f1f5f9', dark: '#334155', accent: '#fbbf24', eye: '#ff5733' },
      },
      {
        id: 'm_7_2',
        name: 'นกฮูกจักรกลทอง',
        title: 'หน่วยสอดแนมเวหา',
        archetype: 'owl',
        baseHp: 2260,
        isBoss: false,
        palette: { main: '#d97706', light: '#fef08a', dark: '#78350f', accent: '#38bdf8', eye: '#38bdf8' },
      },
      {
        id: 'm_7_3',
        name: 'โกเลมอัสนีรูน',
        title: 'หุ่นรบทำลายล้าง',
        archetype: 'golem',
        baseHp: 2780,
        isBoss: false,
        palette: { main: '#475569', light: '#cbd5e1', dark: '#0f172a', accent: '#38bdf8', eye: '#fbbf24' },
      },
      {
        id: 'm_7_boss',
        name: 'ไททันจักรกลทมิฬ',
        title: 'BOSS โซน 7',
        archetype: 'golem',
        baseHp: 5400,
        isBoss: true,
        palette: { main: '#1e293b', light: '#fbbf24', dark: '#090d16', accent: '#ff3864', eye: '#38bdf8' },
      },
    ],
  },
  {
    id: 7,
    name: 'ทะเลทรายสุริยุปราคา',
    subtitle: 'ดินแดนต้องคำสาปใต้เงาสุริยุปราคา ที่ซึ่งราชามังกรทรายเพลิงหลับใหล',
    theme: {
      skyTop: '#2b0d0a',
      skyMid: '#591c12',
      skyBottom: '#993d18',
      groundTop: '#c27834',
      groundBottom: '#783c14',
      accent: '#ff9f43',
      decorType: 'volcano',
    },
    monsters: [
      {
        id: 'm_8_1',
        name: 'อิมป์พายุทราย',
        title: 'ปีศาจแดดเดือด',
        archetype: 'imp',
        baseHp: 3500,
        isBoss: false,
        palette: { main: '#f59e0b', light: '#fef08a', dark: '#92400e', accent: '#ff3864', eye: '#ffffff' },
      },
      {
        id: 'm_8_2',
        name: 'แวมไพร์สุริยุปราคา',
        title: 'จ้าวเงาทะเลทราย',
        archetype: 'vampire',
        baseHp: 4350,
        isBoss: false,
        palette: { main: '#b91c1c', light: '#fca5a5', dark: '#450a0a', accent: '#ffd166', eye: '#ffd166' },
      },
      {
        id: 'm_8_3',
        name: 'อัศวินเพลิงต้องสาป',
        title: 'องครักษ์มังกร',
        archetype: 'skeleton',
        baseHp: 5300,
        isBoss: false,
        palette: { main: '#dc2626', light: '#fde047', dark: '#450a0a', accent: '#ff7b3b', eye: '#ffffff' },
      },
      {
        id: 'm_8_boss',
        name: 'ราชามังกรทรายเพลิง',
        title: 'BOSS โซน 8',
        archetype: 'dragon',
        baseHp: 10200,
        isBoss: true,
        palette: { main: '#b45309', light: '#fde047', dark: '#451a03', accent: '#ff2e63', eye: '#67e8f9' },
      },
    ],
  },
  {
    id: 8,
    name: 'สวนสวรรค์เทวทูตตกสวรรค์',
    subtitle: 'วิหารเทพเจ้าที่ถูกความมืดกลืนกิน เหล่าสัตว์เทพคุ้มคลั่งไร้การควบคุม',
    theme: {
      skyTop: '#24143d',
      skyMid: '#4c2673',
      skyBottom: '#853c7e',
      groundTop: '#d6c1e8',
      groundBottom: '#6a4c8a',
      accent: '#ff70a6',
      decorType: 'celestial',
    },
    monsters: [
      {
        id: 'm_9_1',
        name: 'นกฮูกเทวทูตมืด',
        title: 'ผู้ส่งสารต้องสาป',
        archetype: 'owl',
        baseHp: 6700,
        isBoss: false,
        palette: { main: '#a855f7', light: '#f3e8ff', dark: '#3b0764', accent: '#ffd166', eye: '#ff2e63' },
      },
      {
        id: 'm_9_2',
        name: 'ไวเวิร์นแสงทมิฬ',
        title: 'สัตว์เทพกลายพันธุ์',
        archetype: 'wyvern',
        baseHp: 8300,
        isBoss: false,
        palette: { main: '#ec4899', light: '#fbcfe8', dark: '#831843', accent: '#ffd166', eye: '#ffffff' },
      },
      {
        id: 'm_9_3',
        name: 'ลิชเทวทูตตกสวรรค์',
        title: 'แม่ทัพวิหารมืด',
        archetype: 'lich',
        baseHp: 10100,
        isBoss: false,
        palette: { main: '#f43f5e', light: '#ffe4e6', dark: '#4c0519', accent: '#ffd166', eye: '#67e8f9' },
      },
      {
        id: 'm_9_boss',
        name: 'ฟีนิกซ์ทมิฬแห่งหายนะ',
        title: 'BOSS โซน 9',
        archetype: 'phoenix',
        baseHp: 19500,
        isBoss: true,
        palette: { main: '#be123c', light: '#ffd166', dark: '#240014', accent: '#c084fc', eye: '#ffffff' },
      },
    ],
  },
  {
    id: 9,
    name: 'ปลายขอบจักรวาลอเวจี',
    subtitle: 'สมรภูมิสุดท้ายเหนือมิติเวลา เผชิญหน้ามหาเทพจอมมารแห่งจุดจบ!',
    theme: {
      skyTop: '#06030d',
      skyMid: '#1a062b',
      skyBottom: '#3d0930',
      groundTop: '#4a154b',
      groundBottom: '#14051c',
      accent: '#ff2e63',
      decorType: 'abyss',
    },
    monsters: [
      {
        id: 'm_10_1',
        name: 'มังกรอเวจีกลืนดาว',
        title: 'องครักษ์จักรวาล',
        archetype: 'dragon',
        baseHp: 12800,
        isBoss: false,
        palette: { main: '#581c87', light: '#ff4d8d', dark: '#0f031c', accent: '#ffd166', eye: '#67e8f9' },
      },
      {
        id: 'm_10_2',
        name: 'ฟีนิกซ์สุริยุปราคา',
        title: 'ผู้พิทักษ์ประตูอเวจี',
        archetype: 'phoenix',
        baseHp: 15800,
        isBoss: false,
        palette: { main: '#e11d48', light: '#fde047', dark: '#1f0411', accent: '#67e8f9', eye: '#ffffff' },
      },
      {
        id: 'm_10_3',
        name: 'จอมมารเงาจำแลง',
        title: 'ร่างแยกแห่งจุดจบ',
        archetype: 'overlord',
        baseHp: 19500,
        isBoss: false,
        palette: { main: '#7e22ce', light: '#f0abfc', dark: '#140424', accent: '#ff2e63', eye: '#ffd166' },
      },
      {
        id: 'm_10_boss',
        name: 'มหาเทพจอมมารแห่งจุดจบ',
        title: 'FINAL BOSS โซน 10',
        archetype: 'overlord',
        baseHp: 38000,
        isBoss: true,
        palette: { main: '#9f1239', light: '#ffd166', dark: '#0b0314', accent: '#67e8f9', eye: '#ff2e63' },
      },
    ],
  },
];

export interface ResolvedEncounterInfo {
  zoneDef: ZoneDef;
  displayZoneName: string;
  stageCode: string;
  monster: MonsterDef;
  displayMonsterName: string;
  scaledMaxHp: number;
  endlessCycle: number;
  isMiniBoss: boolean;
  isZoneBoss: boolean;
}

export function resolveEncounterInfo(zoneIndex: number, stageIndex: number): ResolvedEncounterInfo {
  const safeZone = Math.max(0, zoneIndex);
  const safeStage = Math.min(STAGES_PER_ZONE - 1, Math.max(0, stageIndex));
  const endlessCycle = Math.floor(safeZone / ZONES.length);
  const baseZone = ZONES[safeZone % ZONES.length];

  const isMiniBoss = safeStage === 2;
  const isZoneBoss = safeStage === STAGES_PER_ZONE - 1;

  // Map 6 stages cleanly onto the zone's 4 monster defs with rising difficulty!
  const monsterIdx = isZoneBoss ? 3 : isMiniBoss ? 2 : safeStage % 3;
  const baseMonster = baseZone.monsters[monsterIdx];
  const monster: MonsterDef =
    isMiniBoss && !baseMonster.isBoss
      ? {
          ...baseMonster,
          name: `หัวหน้า${baseMonster.name}`,
          title: `MINI-BOSS ด่าน ${safeZone + 1}-3`,
          isBoss: true,
          baseHp: Math.round(baseMonster.baseHp * 1.45),
        }
      : baseMonster;

  const stageStepMult = 1 + safeStage * 0.14;
  const cycleMult = endlessCycle === 0 ? 1 : Math.pow(1.85, endlessCycle);
  const scaledMaxHp = Math.round(monster.baseHp * stageStepMult * cycleMult);

  const displayZoneName =
    endlessCycle === 0
      ? baseZone.name
      : `โหมดนิรันดร์ โซน ${safeZone + 1} (${baseZone.name})`;

  const displayMonsterName =
    endlessCycle === 0 ? monster.name : `${monster.name} ระดับนรก+${endlessCycle}`;

  return {
    zoneDef: baseZone,
    displayZoneName,
    stageCode: `${safeZone + 1}-${safeStage + 1}`,
    monster,
    displayMonsterName,
    scaledMaxHp,
    endlessCycle,
    isMiniBoss,
    isZoneBoss,
  };
}
