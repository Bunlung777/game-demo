import type { MonsterDef, ZoneDef } from '../types/game';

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
        baseHp: 20,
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
        baseHp: 56,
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
        baseHp: 42,
        isBoss: false,
        palette: { main: '#9a54ff', light: '#dbb8ff', dark: '#471b8a', accent: '#ff4d6d', eye: '#ff5277' },
      },
      {
        id: 'm_2_2',
        name: 'หมาป่าผลึกน้ำแข็ง',
        title: 'เขี้ยวเหมันต์',
        archetype: 'wolf',
        baseHp: 55,
        isBoss: false,
        palette: { main: '#4ecbff', light: '#c7f4ff', dark: '#1a6896', accent: '#ffffff', eye: '#ffe66d' },
      },
      {
        id: 'm_2_3',
        name: 'โกเลมรูนเหล็ก',
        title: 'ปราการมีชีวิต',
        archetype: 'golem',
        baseHp: 72,
        isBoss: false,
        palette: { main: '#7482a6', light: '#b8c4e0', dark: '#39435e', accent: '#67e8f9', eye: '#67e8f9' },
      },
      {
        id: 'm_2_boss',
        name: 'จักรพรรดิโกเลมคริสตัล',
        title: 'BOSS โซน 2',
        archetype: 'golem',
        baseHp: 145,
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
        baseHp: 96,
        isBoss: false,
        palette: { main: '#ff5733', light: '#ffbd69', dark: '#8c1c13', accent: '#ffe66d', eye: '#fff59d' },
      },
      {
        id: 'm_3_2',
        name: 'อัศวินเกราะลาวา',
        title: 'นักรบเถ้าถ่าน',
        archetype: 'skeleton',
        baseHp: 122,
        isBoss: false,
        palette: { main: '#5c4b51', light: '#ff924c', dark: '#261c21', accent: '#ff3838', eye: '#ffd166' },
      },
      {
        id: 'm_3_3',
        name: 'ไวเวิร์นเพลิงแดง',
        title: 'นักล่าเวหา',
        archetype: 'wyvern',
        baseHp: 150,
        isBoss: false,
        palette: { main: '#e63946', light: '#ff9b85', dark: '#751521', accent: '#ffd166', eye: '#78f5ff' },
      },
      {
        id: 'm_3_boss',
        name: 'มังกรเพลิงทมิฬ',
        title: 'BOSS โซน 3',
        archetype: 'dragon',
        baseHp: 310,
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
        baseHp: 210,
        isBoss: false,
        palette: { main: '#f0b643', light: '#fff0b3', dark: '#8f5f14', accent: '#67e8f9', eye: '#67e8f9' },
      },
      {
        id: 'm_4_2',
        name: 'อัศวินแสงสุริยัน',
        title: 'เทวทูตเหล็กกล้า',
        archetype: 'lich',
        baseHp: 260,
        isBoss: false,
        palette: { main: '#ffe184', light: '#ffffff', dark: '#9e7521', accent: '#5ec8ff', eye: '#5ec8ff' },
      },
      {
        id: 'm_4_3',
        name: 'ไวเวิร์นเมฆาทอง',
        title: 'สัตว์เทพเวหา',
        archetype: 'wyvern',
        baseHp: 320,
        isBoss: false,
        palette: { main: '#ffd166', light: '#fff7d6', dark: '#a66b12', accent: '#7be8ff', eye: '#ffffff' },
      },
      {
        id: 'm_4_boss',
        name: 'ฟีนิกซ์สุริยันนิรันดร์',
        title: 'BOSS โซน 4',
        archetype: 'phoenix',
        baseHp: 640,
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
        baseHp: 420,
        isBoss: false,
        palette: { main: '#c026d3', light: '#f5b8ff', dark: '#4a044e', accent: '#ff4d6d', eye: '#ffe66d' },
      },
      {
        id: 'm_5_2',
        name: 'มังกรอวกาศเงา',
        title: 'ผู้กลืนกินดาว',
        archetype: 'dragon',
        baseHp: 530,
        isBoss: false,
        palette: { main: '#4338ca', light: '#a5b4fc', dark: '#1e1b4b', accent: '#ff4d8d', eye: '#56e39f' },
      },
      {
        id: 'm_5_3',
        name: 'โกเลมหลุมดำ',
        title: 'ผู้พิทักษ์ประตูมิติ',
        archetype: 'golem',
        baseHp: 660,
        isBoss: false,
        palette: { main: '#272038', light: '#c084fc', dark: '#0d0917', accent: '#ff3864', eye: '#ff3864' },
      },
      {
        id: 'm_5_boss',
        name: 'จอมมารแห่งห้วงมิติ',
        title: 'FINAL BOSS โซน 5',
        archetype: 'overlord',
        baseHp: 1280,
        isBoss: true,
        palette: { main: '#6d1b7b', light: '#ff66a3', dark: '#170724', accent: '#ffd166', eye: '#ff2e63' },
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
}

export function resolveEncounterInfo(zoneIndex: number, stageIndex: number): ResolvedEncounterInfo {
  const safeZone = Math.max(0, zoneIndex);
  const safeStage = Math.min(3, Math.max(0, stageIndex));
  const endlessCycle = Math.floor(safeZone / ZONES.length);
  const baseZone = ZONES[safeZone % ZONES.length];
  const monster = baseZone.monsters[safeStage];
  const hpMultiplier = endlessCycle === 0 ? 1 : Math.pow(1.75, endlessCycle);
  const scaledMaxHp = Math.round(monster.baseHp * hpMultiplier);

  const displayZoneName =
    endlessCycle === 0
      ? baseZone.name
      : `หอคอยจอมมาร ชั้น ${safeZone - ZONES.length + 1} (${baseZone.name})`;

  const displayMonsterName =
    endlessCycle === 0 ? monster.name : `${monster.name} ระดับตำนาน+${endlessCycle}`;

  return {
    zoneDef: baseZone,
    displayZoneName,
    stageCode: `${safeZone + 1}-${safeStage + 1}`,
    monster,
    displayMonsterName,
    scaledMaxHp,
    endlessCycle,
  };
}
