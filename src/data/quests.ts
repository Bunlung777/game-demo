import type { EnergyLevel, Quest } from '../types/game';

export const ENERGY_META: Record<
  EnergyLevel,
  {
    label: string;
    timeLabel: string;
    dmgMult: number;
    coinMult: number;
    expMult: number;
    color: string;
  }
> = {
  light: {
    label: 'เบา',
    timeLabel: '~1 นาที',
    dmgMult: 1.0,
    coinMult: 1.0,
    expMult: 1.0,
    color: '#56e39f',
  },
  normal: {
    label: 'ปกติ',
    timeLabel: '~2 นาที',
    dmgMult: 1.25,
    coinMult: 1.3,
    expMult: 1.25,
    color: '#5ec8ff',
  },
  high: {
    label: 'ลุย',
    timeLabel: '~3 นาที',
    dmgMult: 1.55,
    coinMult: 1.65,
    expMult: 1.6,
    color: '#ff9f43',
  },
};

export const BUILTIN_QUESTS: Quest[] = [
  // เบา (10 เควสต์ — ~1 นาที แรงต้านต่ำมาก)
  { id: 'q_l1', title: 'ดื่มน้ำเปล่า 1 แก้ว แล้วพักสายตา 10 วินาที', energy: 'light', suggestedSec: 45 },
  { id: 'q_l2', title: 'หมุนไหล่ไปข้างหลัง 10 ครั้ง แล้วคลายบ่า', energy: 'light', suggestedSec: 30 },
  { id: 'q_l3', title: 'หายใจเข้าลึกๆ ช้าๆ แล้วผ่อนออก 3 รอบ', energy: 'light', suggestedSec: 30 },
  { id: 'q_l4', title: 'เก็บขยะใกล้ตัว 1 ชิ้นไปทิ้งถัง', energy: 'light', suggestedSec: 45 },
  { id: 'q_l5', title: 'ลุกขึ้นยืนยืดแขนชูขึ้นฟ้า 15 วินาที', energy: 'light', suggestedSec: 30 },
  { id: 'q_l6', title: 'เช็ดหน้าจอมือถือหรือแว่นตาให้ใสปิ๊ง', energy: 'light', suggestedSec: 45 },
  { id: 'q_l7', title: 'มองออกไปไกลๆ นอกหน้าต่าง 20 วินาทีพักตา', energy: 'light', suggestedSec: 30 },
  { id: 'q_l8', title: 'จัดหมอนหรือผ้าห่มตรงที่นั่งให้เรียบร้อย 1 จุด', energy: 'light', suggestedSec: 45 },
  { id: 'q_l9', title: 'ล้างมือด้วยสบู่ให้หอมสดชื่น', energy: 'light', suggestedSec: 45 },
  { id: 'q_l10', title: 'ปิดแท็บเบราว์เซอร์ที่เปิดค้างไว้ไม่ได้ใช้ 3 แท็บ', energy: 'light', suggestedSec: 45 },

  // ปกติ (10 เควสต์ — ~2 นาที ขยับตัวเบาๆ)
  { id: 'q_n1', title: 'เก็บของบนโต๊ะกลับเข้าที่ 3 ชิ้น', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n2', title: 'เดินยืดเส้นยืดสายรอบห้อง 1 นาที', energy: 'normal', suggestedSec: 60 },
  { id: 'q_n3', title: 'ล้างแก้วน้ำหรือขวดน้ำที่วางค้างไว้ 1 ใบ', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n4', title: 'หยิบเสื้อผ้าที่ใส่แล้วลงตะกร้าผ้า', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n5', title: 'เติมน้ำใส่ขวดหรือเหยือกมาวางไว้ใกล้มือ', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n6', title: 'เช็ดฝุ่นบนโต๊ะทำงานหรือคีย์บอร์ด 1 รอบ', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n7', title: 'จดเรื่องที่ค้างในหัวลงโน้ตสั้นๆ 1–2 บรรทัด', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n8', title: 'จัดสายชาร์จหรือปลั๊กไฟที่พันกันให้เข้าที่', energy: 'normal', suggestedSec: 120 },
  { id: 'q_n9', title: 'เดินไปล้างหน้าด้วยน้ำเย็นให้สมองตื่น', energy: 'normal', suggestedSec: 90 },
  { id: 'q_n10', title: 'ลบรูปภาพสกรีนช็อตที่ไม่ใช้แล้วในมือถือ 5 รูป', energy: 'normal', suggestedSec: 120 },

  // ลุย (10 เควสต์ — ~3 นาที รู้สึกภูมิใจชัดๆ)
  { id: 'q_h1', title: 'เคลียร์พื้นที่โต๊ะทำงานมุมหนึ่งให้โล่งสะอาด', energy: 'high', suggestedSec: 180 },
  { id: 'q_h2', title: 'ล้างจานหรือช้อนส้อมในซิงก์ให้ได้ 3 ชิ้น', energy: 'high', suggestedSec: 180 },
  { id: 'q_h3', title: 'กวาดพื้นมุมห้องที่เดินผ่านบ่อย 1 มุม', energy: 'high', suggestedSec: 180 },
  { id: 'q_h4', title: 'ตอบแชทหรืออีเมลสำคัญที่ดองไว้ 1 ข้อความ', energy: 'high', suggestedSec: 150 },
  { id: 'q_h5', title: 'พับผ้าหรือแขวนเสื้อที่วางกองไว้ 5 ตัว', energy: 'high', suggestedSec: 180 },
  { id: 'q_h6', title: 'จัดเตียงนอนให้เรียบตึงน่านอน', energy: 'high', suggestedSec: 150 },
  { id: 'q_h7', title: 'เคลียร์ของที่ไม่จำเป็นออกจากกระเป๋าที่พกประจำ', energy: 'high', suggestedSec: 180 },
  { id: 'q_h8', title: 'ยืดเหยียดกล้ามเนื้อขาและหลังเบาๆ 2 นาที', energy: 'high', suggestedSec: 120 },
  { id: 'q_h9', title: 'รวบรวมขยะในห้องใส่ถุงเตรียมนำไปทิ้ง', energy: 'high', suggestedSec: 180 },
  { id: 'q_h10', title: 'เปิดงานที่ผัดวันไว้ แล้วลงมือทำแค่ 2 นาทีแรกพอ', energy: 'high', suggestedSec: 120 },
];
