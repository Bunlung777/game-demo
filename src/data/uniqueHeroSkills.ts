import type { HeroElement, HeroRole, Rarity, SkillDef, SkillVfxType } from '../types/game';

interface SkillSeed {
  name: string;
  targetType: SkillDef['targetType'];
  dmg?: number;
  heal?: number;
  shield?: number;
  bonusCrit?: number;
  armorPierce?: number;
  executeBonus?: number;
  lifesteal?: number;
  revive?: boolean;
  teamMp?: number;
  buffAtk?: number;
  buffCrit?: number;
  mpCost: number;
  mpGain: number;
  ultCost: number;
  ultGain: number;
  vfx: SkillVfxType;
  color: string;
}

function toSkillDef(id: string, s: SkillSeed): SkillDef {
  const parts: string[] = [];
  if (s.dmg) {
    const scope = s.targetType === 'all_enemies' ? 'หมู่' : 'เดี่ยว';
    parts.push(`${scope} ${Math.round(s.dmg * 100)}%`);
  }
  if (s.heal) parts.push(`ฮีล ${Math.round(s.heal * 100)}%`);
  if (s.shield) parts.push(`โล่ ${Math.round(s.shield * 100)}%`);
  if (s.revive) parts.push('ชุบเพื่อน');
  if (s.bonusCrit) parts.push(`คริ+${s.bonusCrit}%`);
  if (s.armorPierce) parts.push(`เจาะเกราะ ${Math.round(s.armorPierce * 100)}%`);
  if (s.executeBonus) parts.push('ปลิดชีพ');
  if (s.lifesteal) parts.push(`ดูดเลือด ${Math.round(s.lifesteal * 100)}%`);
  if (s.teamMp) parts.push(`ฟื้น ${s.teamMp} MP`);
  if (s.buffAtk) parts.push('ATK+30%');
  if (s.buffCrit) parts.push('CRIT+20%');
  const tail = s.ultCost > 0 ? '(ULT)' : s.mpCost > 0 ? `(${s.mpCost} MP)` : `· +${s.mpGain} MP`;

  return {
    id,
    name: s.name,
    shortDesc: `${parts.join(' + ')} ${tail}`.trim(),
    mpCost: s.mpCost,
    ultCost: s.ultCost,
    mpGain: s.mpGain,
    ultGain: s.ultGain,
    targetType: s.targetType,
    dmgMultiplier: s.dmg,
    healMultiplier: s.heal,
    shieldMultiplier: s.shield,
    bonusCrit: s.bonusCrit,
    armorPierce: s.armorPierce,
    executeBonus: s.executeBonus,
    lifestealRatio: s.lifesteal,
    reviveAllies: s.revive,
    teamMpRestore: s.teamMp,
    buffAtkTurns: s.buffAtk,
    buffCritTurns: s.buffCrit,
    vfxType: s.vfx,
    accentColor: s.color,
  };
}

function makeKit(prefix: string, seeds: [SkillSeed, SkillSeed, SkillSeed, SkillSeed]): SkillDef[] {
  return [
    toSkillDef(`${prefix}_s1`, seeds[0]),
    toSkillDef(`${prefix}_s2`, seeds[1]),
    toSkillDef(`${prefix}_s3`, seeds[2]),
    toSkillDef(`${prefix}_ult`, seeds[3]),
  ];
}

// ============================================================================
// 1. BESPOKE 4-SKILL KITS FOR ALL 30 ICONIC ANIME HEROES!
// ============================================================================
export const BESPOKE_HERO_SKILLS: Record<string, SkillDef[]> = {
  // ---- 5 SECRET (0.05% UR+) ----
  h_sec_aether: makeKit('gojo', [
    { name: 'มุเก็น: แรงผลักไร้ขีดจำกัด', targetType: 'single_enemy', dmg: 1.45, armorPierce: 0.35, mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 30, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'ไสยเวทหมุนตาม: อาโอะ (Blue)', targetType: 'all_enemies', dmg: 2.35, armorPierce: 0.5, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'void_hole', color: '#38bdf8' },
    { name: 'ไสยเวทย้อนกลับ: อากะ (Red)', targetType: 'all_enemies', dmg: 2.75, bonusCrit: 30, shield: 1.25, mpCost: 38, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'supernova', color: '#ef4444' },
    { name: 'ไม้ตายลับ: ม่วงกลวง ฮอลโลว์เพอร์เพิล', targetType: 'all_enemies', dmg: 5.85, bonusCrit: 40, armorPierce: 0.75, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#a855f7' },
  ]),
  h_sec_nyx: makeKit('itachi', [
    { name: 'คาถาดาวกระจายอีกาเงา', targetType: 'single_enemy', dmg: 1.45, bonusCrit: 25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#ef4444' },
    { name: 'เพลิงทมิฬ อามาเทราสึ', targetType: 'single_enemy', dmg: 3.1, bonusCrit: 35, armorPierce: 0.65, executeBonus: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'fire_rain', color: '#dc2626' },
    { name: 'อ่านจันทรา ซึคุโยมิ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, shield: 1.3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#c084fc' },
    { name: 'ไม้ตายลับ: ดาบโทสึกะ สุซาโนะโอ', targetType: 'single_enemy', dmg: 7.2, bonusCrit: 50, armorPierce: 0.75, lifesteal: 0.35, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff4d4d' },
  ]),
  h_sec_ignis: makeKit('naruto', [
    { name: 'กระสุนวงจักร (Rasengan)', targetType: 'single_enemy', dmg: 1.45, armorPierce: 0.3, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'pierce', color: '#38bdf8' },
    { name: 'แยกเงาพันร่างรุมทะลวง', targetType: 'all_enemies', dmg: 2.35, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'slash', color: '#f97316' },
    { name: 'ดาวกระจายวงจักรเก้าหาง', targetType: 'all_enemies', dmg: 2.75, armorPierce: 0.55, lifesteal: 0.25, mpCost: 38, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'dragon_breath', color: '#fb923c' },
    { name: 'ไม้ตายลับ: บาเรียน ราเซ็นชูริเคน', targetType: 'all_enemies', dmg: 5.9, bonusCrit: 40, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ff6b1a' },
  ]),
  h_sec_glacia: makeKit('luffy', [
    { name: 'หมัดยางยืด เจ็ตพิสทอล', targetType: 'single_enemy', dmg: 1.45, bonusCrit: 20, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ffd166' },
    { name: 'เกียร์ 5: จับสายฟ้าฟาดพิภพ', targetType: 'all_enemies', dmg: 2.45, bonusCrit: 30, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'thunder', color: '#fde047' },
    { name: 'กลองแห่งการปลดปล่อย นิกะ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, heal: 1.45, teamMp: 22, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'buff', color: '#ffffff' },
    { name: 'ไม้ตายลับ: บาจแรงกัน หมัดเทพสุริยัน', targetType: 'all_enemies', dmg: 6.0, bonusCrit: 45, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),
  h_sec_zeus: makeKit('ichigo', [
    { name: 'เก็ทสึกะ เท็นโช คลื่นจันทรา', targetType: 'single_enemy', dmg: 1.5, bonusCrit: 25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เท็นสะ ซันเงสึ ฟันพริบตา', targetType: 'single_enemy', dmg: 2.95, armorPierce: 0.65, bonusCrit: 35, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'pierce', color: '#ff2e63' },
    { name: 'ซีโร่ทมิฬ แห่งฮอลโลว์สมบูรณ์', targetType: 'all_enemies', dmg: 2.65, lifesteal: 0.3, armorPierce: 0.5, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'void_hole', color: '#dc2626' },
    { name: 'ไม้ตายลับ: มุเก็ทสึ จันทราดับสูญ', targetType: 'all_enemies', dmg: 6.1, bonusCrit: 45, armorPierce: 0.75, lifesteal: 0.3, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff2e63' },
  ]),

  // ---- 3 CORE MYTHIC (Zoro, Tanjiro, Sasuke) ----
  h_chronos: makeKit('zoro', [
    { name: 'วิชาสามดาบ: โอนิกิริ', targetType: 'single_enemy', dmg: 1.45, bonusCrit: 25, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'slash', color: '#4ade80' },
    { name: 'พายุมังกรสามดาบ ทัตสึมากิ', targetType: 'all_enemies', dmg: 2.25, armorPierce: 0.5, bonusCrit: 20, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#22c55e' },
    { name: 'ปลุกฮาคิราชันย์ ดาบเอ็นมะ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, teamMp: 28, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#4ade80' },
    { name: 'ไม้ตายเทพ: เก้าดาบอาชูร่า สะบั้นนรก', targetType: 'all_enemies', dmg: 4.95, bonusCrit: 40, armorPierce: 0.68, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#22c55e' },
  ]),
  h_phoenixia: makeKit('tanjiro', [
    { name: 'ปราณวารี: กงล้อวารี', targetType: 'single_enemy', dmg: 1.4, heal: 0.45, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#38bdf8' },
    { name: 'ฮิโนคามิ: วงล้อเพลิงตะวัน', targetType: 'all_enemies', dmg: 2.3, bonusCrit: 25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ff7b3b' },
    { name: 'เปลวใจนักล่าอสูรฟื้นพลัง', targetType: 'all_allies', heal: 2.2, revive: true, buffAtk: 3, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'heal', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: ฮิโนคามิ คางุระ สิบสามท่า', targetType: 'all_enemies', dmg: 4.85, bonusCrit: 35, armorPierce: 0.6, heal: 1.5, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),
  h_obsidian: makeKit('sasuke', [
    { name: 'พันปักษา (Chidori)', targetType: 'single_enemy', dmg: 1.5, bonusCrit: 25, armorPierce: 0.35, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#c084fc' },
    { name: 'ดาบสายฟ้าคุซานางิ เพลิงทมิฬ', targetType: 'all_enemies', dmg: 2.4, armorPierce: 0.55, lifesteal: 0.25, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'void_hole', color: '#a855f7' },
    { name: 'เนตรสังสาระ อะเมโนะเทจิคาระ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, shield: 1.35, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#c084fc' },
    { name: 'ไม้ตายเทพ: ลูกศรแห่งอินทรา สุซาโนะโอ', targetType: 'all_enemies', dmg: 5.15, bonusCrit: 40, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#a855f7' },
  ]),

  // ---- 6 EXPANSION MYTHIC ----
  h_myth_valkyria: makeKit('saber', [
    { name: 'ดาบสายลมล่องหน (Invisible Air)', targetType: 'single_enemy', dmg: 1.35, armorPierce: 0.3, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#67e8f9' },
    { name: 'เกราะศักดิ์สิทธิ์ อวาลอน', targetType: 'all_allies', shield: 1.85, heal: 0.9, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#ffd166' },
    { name: 'สไตรค์แอร์ วายุทลายทัพ', targetType: 'all_enemies', dmg: 2.2, armorPierce: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'judgment', color: '#facc15' },
    { name: 'ไม้ตายเทพ: เอ็กซ์คาลิเบอร์ แสงชัยชนะ', targetType: 'all_enemies', dmg: 4.8, shield: 1.65, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),
  h_myth_crimson: makeKit('sukuna', [
    { name: 'ฟันแยก ไค (Dismantle)', targetType: 'single_enemy', dmg: 1.45, bonusCrit: 25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เฉือนละเอียด ฮาจิ (Cleave)', targetType: 'single_enemy', dmg: 2.85, armorPierce: 0.65, executeBonus: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#dc2626' },
    { name: 'ศรเพลิง ฟูกะ (Fuga)', targetType: 'all_enemies', dmg: 2.45, bonusCrit: 25, lifesteal: 0.25, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'dragon_breath', color: '#f97316' },
    { name: 'ไม้ตายเทพ: อารามสงฆ์ซ่อนมาร', targetType: 'all_enemies', dmg: 5.1, bonusCrit: 40, armorPierce: 0.7, lifesteal: 0.25, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),
  h_myth_borealis: makeKit('rimuru', [
    { name: 'คมน้ำ วอเตอร์เบลด', targetType: 'single_enemy', dmg: 1.35, mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'กลืนกิน เบลเซบับ', targetType: 'all_enemies', dmg: 2.15, lifesteal: 0.35, armorPierce: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#67e8f9' },
    { name: 'ราชาปัญญา ราฟาเอล เสริมทัพ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, teamMp: 30, shield: 1.1, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: เมกิดโด พิพากษาเทพแสง', targetType: 'all_enemies', dmg: 4.9, bonusCrit: 35, armorPierce: 0.68, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#67e8f9' },
  ]),
  h_myth_zephyrus: makeKit('kirito', [
    { name: 'วอร์ปาล สไตรค์ ดาบดำ', targetType: 'single_enemy', dmg: 1.4, bonusCrit: 25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'โซนิคลีป สลับดาบคู่', targetType: 'single_enemy', dmg: 2.75, bonusCrit: 35, armorPierce: 0.6, executeBonus: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'สกิลดับเบิลวีลด์ เร่งสมาธิ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: สตาร์เบิร์สต์ สตรีม 16 คอมโบ', targetType: 'single_enemy', dmg: 6.2, bonusCrit: 50, armorPierce: 0.72, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),
  h_myth_solarius: makeKit('escanor', [
    { name: 'ขวานสุริยัน ริตต้าผ่าศึก', targetType: 'single_enemy', dmg: 1.45, bonusCrit: 20, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#fbbf24' },
    { name: 'ครูเอลซัน ดวงอาทิตย์โหดเหี้ยม', targetType: 'all_enemies', dmg: 2.35, armorPierce: 0.55, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'supernova', color: '#f97316' },
    { name: 'อัตตาเที่ยงวัน เดอะวัน', targetType: 'all_allies', buffAtk: 3, shield: 1.5, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: เดอะวัน ซุปเปอร์สแลช', targetType: 'all_enemies', dmg: 5.05, bonusCrit: 40, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),
  h_myth_morpheus: makeKit('guts', [
    { name: 'ฟาดดาบยักษ์ ดราก้อนสเลเยอร์', targetType: 'single_enemy', dmg: 1.5, armorPierce: 0.35, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#dc2626' },
    { name: 'ปืนใหญ่แขนซ้ายระเบิดเกราะ', targetType: 'single_enemy', dmg: 2.7, armorPierce: 0.68, bonusCrit: 30, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'pierce', color: '#f97316' },
    { name: 'ปลดผนึกเกราะนักรบคลั่ง', targetType: 'all_enemies', dmg: 2.25, lifesteal: 0.35, bonusCrit: 25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'blade_dance', color: '#ef4444' },
    { name: 'ไม้ตายเทพ: สะบั้นอเวจี เบอร์เซิร์กเกอร์', targetType: 'all_enemies', dmg: 5.1, bonusCrit: 45, armorPierce: 0.72, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#dc2626' },
  ]),

  // ---- 3 CORE LEGENDARY (Vegeta, Killua, Asuna) ----
  h_drago: makeKit('vegeta', [
    { name: 'ปืนใหญ่กาลิค (Galick Gun)', targetType: 'single_enemy', dmg: 1.35, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#a855f7' },
    { name: 'จิตวิญญาณอัตนิยม อัลตร้าอีโก้', targetType: 'all_allies', shield: 1.9, buffAtk: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#c084fc' },
    { name: 'บิ๊กแบง แอตแทค ระเบิดพลัง', targetType: 'all_enemies', dmg: 2.0, armorPierce: 0.45, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'supernova', color: '#9333ea' },
    { name: 'ไม้ตายตำนาน: ไฟนอลแฟลช ฮาไค', targetType: 'all_enemies', dmg: 3.95, shield: 1.4, armorPierce: 0.55, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#c084fc' },
  ]),
  h_noctis: makeKit('killua', [
    { name: 'กรงเล็บนักฆ่าโซลดิ๊ก', targetType: 'single_enemy', dmg: 1.35, bonusCrit: 20, lifesteal: 0.25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'ฝ่ามืออัสนี ไลท์นิ่งปาล์ม', targetType: 'single_enemy', dmg: 2.6, bonusCrit: 35, executeBonus: 0.5, armorPierce: 0.55, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'thunder', color: '#67e8f9' },
    { name: 'สายฟ้าฟาด นารุคามิ', targetType: 'all_enemies', dmg: 1.95, bonusCrit: 25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คามุรุ ก๊อดสปีด', targetType: 'single_enemy', dmg: 4.75, bonusCrit: 48, armorPierce: 0.7, lifesteal: 0.35, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#67e8f9' },
  ]),
  h_aurora: makeKit('asuna', [
    { name: 'แทงตรง ลิเนียร์ (Linear)', targetType: 'single_enemy', dmg: 1.35, armorPierce: 0.35, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'เสียงเชียร์อัศวินโลหิต', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, heal: 1.25, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#ef4444' },
    { name: 'สตาร์สแปลช แปดกระบวนท่า', targetType: 'all_enemies', dmg: 2.05, armorPierce: 0.45, bonusCrit: 20, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: มาเธอร์ส โรซาริโอ', targetType: 'all_enemies', dmg: 3.95, armorPierce: 0.58, buffAtk: 3, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // ---- 12 EXPANSION LEGENDARY ----
  h_leg_kagura: makeKit('nezuko', [
    { name: 'ลูกเตะอสูรโลหิต', targetType: 'single_enemy', dmg: 1.25, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'fire_rain', color: '#fb7185' },
    { name: 'เพลิงโลหิตชำระล้าง', targetType: 'all_allies', heal: 1.85, shield: 1.1, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#f472b6' },
    { name: 'สายเลือดอสูรปลุกใจทีม', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, teamMp: 24, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#fb7185' },
    { name: 'ไม้ตายตำนาน: มนต์อสูรโลหิต ระเบิดเพลิง', targetType: 'all_allies', heal: 2.8, shield: 1.5, revive: true, buffAtk: 3, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ff4d8d' },
  ]),
  h_leg_ryoma: makeKit('giyu', [
    { name: 'ปราณวารีที่ 1: ผิวน้ำสงบ', targetType: 'single_enemy', dmg: 1.3, bonusCrit: 20, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#38bdf8' },
    { name: 'ปราณวารีที่ 10: มังกรพลิกผัน', targetType: 'single_enemy', dmg: 2.55, armorPierce: 0.58, executeBonus: 0.4, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'ปราณวารีที่ 11: นิ่งสงบ (Dead Calm)', targetType: 'all_allies', shield: 1.65, buffCrit: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คลื่นวารีเสาหลักพิฆาต', targetType: 'single_enemy', dmg: 4.85, bonusCrit: 45, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),
  h_leg_freya: makeKit('frieren', [
    { name: 'โซลแทรค เวทสังหารพื้นฐาน', targetType: 'single_enemy', dmg: 1.35, armorPierce: 0.3, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#67e8f9' },
    { name: 'ม่านเวทป้องกันหกเหลี่ยม', targetType: 'all_allies', shield: 1.55, teamMp: 24, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#ffd166' },
    { name: 'จูดราจิลิม สายฟ้าทำลายล้าง', targetType: 'all_enemies', dmg: 2.15, bonusCrit: 25, armorPierce: 0.45, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: วอลซานเบล เพลิงจอมเวทพันปี', targetType: 'all_enemies', dmg: 4.05, bonusCrit: 32, armorPierce: 0.65, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),
  h_leg_lucifer: makeKit('denji', [
    { name: 'สับเลื่อยยนต์คู่คลั่ง', targetType: 'single_enemy', dmg: 1.35, lifesteal: 0.2, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#f97316' },
    { name: 'โซ่เลื่อยเกี่ยวฉีกเกราะ', targetType: 'single_enemy', dmg: 2.45, armorPierce: 0.6, lifesteal: 0.25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ef4444' },
    { name: 'กระชากสายสตาร์ทคลั่งเลือด', targetType: 'all_enemies', dmg: 2.0, lifesteal: 0.3, bonusCrit: 20, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: ฮีโร่แห่งนรก สับไม่เลี้ยง', targetType: 'all_enemies', dmg: 4.1, bonusCrit: 38, armorPierce: 0.65, lifesteal: 0.35, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),
  h_leg_apollo: makeKit('gilgamesh', [
    { name: 'ศาสตราคลังสมบัติบาบิโลน', targetType: 'single_enemy', dmg: 1.35, armorPierce: 0.3, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'โซ่สวรรค์ เอนคิดูพันธนาการ', targetType: 'single_enemy', dmg: 2.45, armorPierce: 0.6, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#facc15' },
    { name: 'เกตออฟบาบิโลน ฝนศาสตราทอง', targetType: 'all_enemies', dmg: 2.1, armorPierce: 0.45, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: เอนูม่า เอลิช ผ่าโลกา', targetType: 'all_enemies', dmg: 4.15, bonusCrit: 35, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),
  h_leg_leviathan: makeKit('levi', [
    { name: 'พุ่งฟันสามมิติเฉือนเร็ว', targetType: 'single_enemy', dmg: 1.35, bonusCrit: 25, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'พายุลูกข่างเฉือนท้ายทอย', targetType: 'single_enemy', dmg: 2.6, bonusCrit: 35, executeBonus: 0.5, armorPierce: 0.6, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'คำสั่งถวายหัวใจหน่วยสำรวจ', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#56e39f' },
    { name: 'ไม้ตายตำนาน: ลูกข่างสายฟ้าพิฆาตไททัน', targetType: 'single_enemy', dmg: 4.95, bonusCrit: 48, armorPierce: 0.72, lifesteal: 0.25, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),
  h_leg_titus: makeKit('allmight', [
    { name: 'ดีทรอยต์ สแมช', targetType: 'single_enemy', dmg: 1.3, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ffd166' },
    { name: 'สัญลักษณ์แห่งสันติภาพ พลัสอัลตร้า', targetType: 'all_allies', shield: 1.85, heal: 0.7, buffAtk: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#38bdf8' },
    { name: 'เท็กซัส สแมช คลื่นอัดอากาศ', targetType: 'all_enemies', dmg: 2.0, armorPierce: 0.45, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: ยูไนเต็ด สเตทส์ ออฟ สแมช', targetType: 'all_enemies', dmg: 3.75, shield: 1.75, armorPierce: 0.55, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),
  h_leg_sylvia: makeKit('makima', [
    { name: 'นิ้วปืนสังหาร แบง! (Bang)', targetType: 'single_enemy', dmg: 1.35, armorPierce: 0.35, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#ef4444' },
    { name: 'โซ่พันธสัญญาบงการจิต', targetType: 'all_enemies', dmg: 1.9, lifesteal: 0.25, armorPierce: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#fb7185' },
    { name: 'คำสั่งปีศาจควบคุม', targetType: 'all_enemies', dmg: 2.2, bonusCrit: 25, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: พิพากษาพันธสัญญาไร้ทางหนี', targetType: 'all_enemies', dmg: 4.05, bonusCrit: 35, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#ef4444' },
  ]),
  h_leg_dante: makeKit('rengoku', [
    { name: 'ปราณเพลิงที่ 1: ศิรานุอิ', targetType: 'single_enemy', dmg: 1.35, bonusCrit: 20, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ff7b3b' },
    { name: 'ปราณเพลิงที่ 4: คลื่นเพลิงโหม', targetType: 'single_enemy', dmg: 2.4, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'fire_rain', color: '#f97316' },
    { name: 'ปราณเพลิงที่ 5: เสือเพลิงคำราม', targetType: 'all_enemies', dmg: 2.05, lifesteal: 0.2, bonusCrit: 20, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#fbbf24' },
    { name: 'ไม้ตายตำนาน: ปราณเพลิงที่ 9 เร็นโงคุ', targetType: 'all_enemies', dmg: 4.15, bonusCrit: 38, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),
  h_leg_lilith: makeKit('mikasa', [
    { name: 'เฉือนคมใบมีดแอคเคอร์แมน', targetType: 'single_enemy', dmg: 1.35, bonusCrit: 22, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'หอกสายฟ้าระเบิดเกราะไททัน', targetType: 'single_enemy', dmg: 2.55, armorPierce: 0.62, executeBonus: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ffd166' },
    { name: 'คำปฏิญาณผ้าพันคอแดง', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, shield: 0.9, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#ef4444' },
    { name: 'ไม้ตายตำนาน: ระบำดาบคู่แอคเคอร์แมน', targetType: 'single_enemy', dmg: 4.9, bonusCrit: 45, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ffd166' },
  ]),
  h_leg_seraph: makeKit('emilia', [
    { name: 'ศรผลึกน้ำแข็ง ฮูม่า', targetType: 'single_enemy', dmg: 1.2, mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'อ้อมกอดภูตน้ำแข็งเงิน', targetType: 'all_allies', heal: 1.9, shield: 1.1, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#a855f7' },
    { name: 'คำอวยพรแพ็คและบุปผาเหมันต์', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, teamMp: 24, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: แอ็บโซลูท ซีโร่ ฟื้นชีพ', targetType: 'all_allies', heal: 2.9, shield: 1.55, revive: true, buffAtk: 3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#67e8f9' },
  ]),
  h_leg_bjorn: makeKit('goku', [
    { name: 'หมัดอัตนิยมไร้ช่องโหว่', targetType: 'single_enemy', dmg: 1.35, bonusCrit: 22, mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#e0f2fe' },
    { name: 'คลื่นเต่าสะท้านฟ้า คาเมฮาเมฮ่า', targetType: 'single_enemy', dmg: 2.5, armorPierce: 0.58, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'divine_beam', color: '#38bdf8' },
    { name: 'จิตวิญญาณอวตาร อัลตร้าอินสติงต์', targetType: 'all_enemies', dmg: 2.05, bonusCrit: 25, lifesteal: 0.2, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: อัลตร้า คาเมฮาเมฮ่า', targetType: 'all_enemies', dmg: 4.15, bonusCrit: 40, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#e0f2fe' },
  ]),
};

// ============================================================================
// 2. UNIQUE CHARACTER-THEMED SKILL SETS FOR ALL 64 FANTASY ANIME RPG HEROES!
//    Guaranteed 100% unique skill names across the entire 100-hero roster!
// ============================================================================
const FANTASY_SKILL_NAMES: Record<string, [string, string, string, string]> = {
  // 17 Epic
  h_ep_sakura: ['กรีดกลีบซากุระ', 'ระบำบุปผาปลิดชีพ', 'ลมหายใจฤดูใบไม้ผลิ', 'ไม้ตาย: พายุพันกลีบซากุระ'],
  h_ep_kurogane: ['ฟาดเกราะเหล็กทมิฬ', 'กำแพงนิลกาลพิทักษ์', 'คลื่นเหล็กดำบดขยี้', 'ไม้ตาย: ปราการเหล็กทมิฬทลายฟ้า'],
  h_ep_marina: ['หยาดคลื่นเยือกแข็ง', 'วารีธาราเยียวยา', 'บทสวดเกลียวคลื่นสมุทร', 'ไม้ตาย: มหาสมุทรเหมันต์ฟื้นชีวิต'],
  h_ep_blaze: ['ยิงศรเพลิงสุริยัน', 'กระสุนอัคคีทะลุเกราะ', 'ฝนลูกไฟถล่มปฐพี', 'ไม้ตาย: กระสุนสุริยะล้างสนาม'],
  h_ep_volt: ['ประกายไฟโวลต์แรงสูง', 'พายุสนามแม่เหล็กไฟฟ้า', 'สายฟ้าฟาดพันโวลต์', 'ไม้ตาย: กัมปนาทโวลต์คลั่ง'],
  h_ep_vesper: ['เกี่ยวเงาจันทร์เสี้ยว', 'เคียวรัตติกาลตัดชีพ', 'พรแห่งคืนเดือนมืด', 'ไม้ตาย: จันทร์เสี้ยวกลืนวิญญาณ'],
  h_ep_garen: ['ฟาดดาบสิงโตเหล็ก', 'คำรามเกราะสิงโตทอง', 'หมุนดาบพายุราชสีห์', 'ไม้ตาย: พิพากษาดาบยักษ์ราชสีห์'],
  h_ep_lyra: ['ศรเสียงพิณสายลม', 'ทำนองวายุสมานแผล', 'บทเพลงเร่งจังหวะศึก', 'ไม้ตาย: มหาซิมโฟนีแห่งสายลม'],
  h_ep_ignatius: ['แทงหอกเพลิงแดง', 'หอกอัคคีเจาะปราการ', 'พายุทวนเพลิงโหม', 'ไม้ตาย: ทวนอัศวินเพลิงผ่าฟ้า'],
  h_ep_raven: ['คมปีกอีกาเงา', 'จู่โจมฝูงอีกาสังหาร', 'ม่านหมอกอีกาเร้นกาย', 'ไม้ตาย: รัตติกาลฝูงอีกาปลิดชีพ'],
  h_ep_elsa: ['แทงหอกผลึกเหมันต์', 'กำแพงผลึกน้ำแข็งใส', 'พายุหนามคริสตัล', 'ไม้ตาย: ปราสาทเหมันต์นิรันดร์'],
  h_ep_orion: ['ศรแสงกลุ่มดาวนายพราน', 'ลูกธนูดาวตกเจาะเกราะ', 'ฝนดาวหางพิฆาต', 'ไม้ตาย: มหานักษัตรโอไรออน'],
  h_ep_pyra: ['ลูกไฟภูเขาไฟปะทุ', 'ธารลาวาแผดเผา', 'ฝนเถ้าถ่านภูเขาไฟ', 'ไม้ตาย: ปากปล่องภูเขาไฟถล่มโลก'],
  h_ep_kestrel: ['โฉบฟันเหยี่ยวสายฟ้า', 'กรงเล็บเวหาปลิดชีพ', 'สายลมเหยี่ยวเร่งความเร็ว', 'ไม้ตาย: เหยี่ยวอัสนีทะลวงเมฆ'],
  h_ep_mordred: ['สับขวานอัศวินกบฏ', 'คลื่นเงาทรยศเจาะเกราะ', 'พายุขวานคลั่งอเวจี', 'ไม้ตาย: คลื่นกบฏทลายบัลลังก์'],
  h_ep_clara: ['แสงนวลแห่งดวงจันทร์', 'ศีลแสงจันทร์เยียวยา', 'พรจันทราเติมพลังเวท', 'ไม้ตาย: อัศจรรย์แสงจันทร์เต็มดวง'],
  h_ep_fenrir: ['ขย้ำขวานหมาป่าเหมันต์', 'คมเขี้ยวเหมันต์ฉีกเกราะ', 'พายุหิมะฝูงหมาป่า', 'ไม้ตาย: เฟนเรียร์กลืนสุริยัน'],

  // 22 Rare
  h_ra_hanabi: ['ประกายดอกไม้ไฟ', 'ระเบิดพลุสีชาด', 'พายุดอกไม้ไฟเทศกาล', 'ไม้ตาย: ดอกไม้ไฟยักษ์สะเทือนฟ้า'],
  h_ra_yuki: ['เกล็ดหิมะโปรยปราย', 'ลมหนาวโอบกอดรักษา', 'มนต์หิมะขาวเร่งพลัง', 'ไม้ตาย: ปาฏิหาริย์ภูตหิมะเหมันต์'],
  h_ra_shinobi: ['ปามีดคุไนเดือนมืด', 'วิชานินจาเชือดเงา', 'ระเบิดควันปลุกจิตสังหาร', 'ไม้ตาย: คาถาเงาพันคมมีด'],
  h_ra_solis: ['ฟันดาบองครักษ์แสง', 'โล่เทศกาลสุริยัน', 'คลื่นแสงองครักษ์', 'ไม้ตาย: ปราการแสงเทศกาลนิรันดร์'],
  h_ra_gale: ['พุ่งหอกวายุฤดูร้อน', 'ทวนลมกรดเจาะทะลุ', 'พายุหมุนเกลียวลม', 'ไม้ตาย: มหาวายุฤดูร้อนกระหน่ำ'],
  h_ra_leon: ['ฟันดาบฝึกหัดราชวัง', 'ตั้งโล่เกียรติยศอัศวิน', 'พุ่งชนแนวหน้าศึก', 'ไม้ตาย: ปฏิญาณอัศวินราชวัง'],
  h_ra_iris: ['ยิงธนูป่าหมอก', 'ศรสายลมทะลวงเป้า', 'ฝนลูกธนูมรกต', 'ไม้ตาย: ศรวายุผ่าพงไพร'],
  h_ra_flint: ['ทุบค้อนช่างตีเหล็ก', 'เกราะเตาหลอมเหล็กร้อน', 'สะเก็ดไฟทั่งตีเหล็ก', 'ไม้ตาย: ค้อนเพลิงหลอมศิลา'],
  h_ra_mist: ['ศรหมอกเยือกเย็น', 'คลื่นไอหมอกน้ำแข็ง', 'ม่านหมอกเยือกแข็ง', 'ไม้ตาย: มหาหมอกเหมันต์กลืนฟ้า'],
  h_ra_shade: ['ฟันดาบโค้งโจรสลัด', 'ลอบแทงธงดำปลิดชีพ', 'เสียงโห่โจรสลัดเงา', 'ไม้ตาย: ปล้นวิญญาณทะเลมืด'],
  h_ra_aria: ['โน้ตเสียงแสงสวรรค์', 'บทเพลงประสานรักษา', 'ทำนองก้องกังวานเสริมพลัง', 'ไม้ตาย: มหาเพลงประสานรุ่งอรุณ'],
  h_ra_boris: ['เหวี่ยงขวานยักษ์เฝ้าประตู', 'กำแพงศิลากันทัพ', 'กระทืบพื้นน้ำแข็งสั่น', 'ไม้ตาย: ปราการยักษ์เฝ้าป้อม'],
  h_ra_ember: ['ลูกไฟน้อยประกายส้ม', 'พายุสะเก็ดไฟเริงระบำ', 'เปลวถ่านร้อนระอุ', 'ไม้ตาย: ดอกไฟปะทุแผดเผา'],
  h_ra_zephyr: ['แทงหอกทหารม้าวายุ', 'ควบอาชาทะลวงแนว', 'พายุฝีเท้าอาชาวายุ', 'ไม้ตาย: กองทหารม้าพายุฟ้า'],
  h_ra_nox: ['เกี่ยวเคียวเฝ้าสุสาน', 'ม่านวิญญาณคุ้มครอง', 'คลื่นสุสานสั่นสะเทือน', 'ไม้ตาย: พิพากษาผู้เฝ้าสุสาน'],
  h_ra_fiona: ['ฟันดาบกุหลาบขาว', 'หนามกุหลาบเจาะเกราะ', 'พายุกลีบกุหลาบขาว', 'ไม้ตาย: สวนกุหลาบศักดิ์สิทธิ์'],
  h_ra_frost: ['ยิงศรพรานแดนเหนือ', 'ลูกธนูน้ำแข็งลอบยิง', 'สายตานักล่าหิมะ', 'ไม้ตาย: ศรเหมันต์ปลิดชีพไร้เสียง'],
  h_ra_spark: ['ช็อตคทาประดิษฐ์สายฟ้า', 'ขดลวดเทสลาฟาดหมู่', 'คลื่นไฟฟ้ากระตุ้นวงจร', 'ไม้ตาย: มหาประจุไฟฟ้าทะลุพิกัด'],
  h_ra_ruby: ['ฟันดาบอัญมณีแดง', 'ประกายทับทิมทะลวงเกราะ', 'พายุผลึกทับทิมเพลิง', 'ไม้ตาย: คมดาบทับทิมสุริยัน'],
  h_ra_mira: ['กิ่งสมุนไพรแสงฟาด', 'ยาต้มสมุนไพรฟื้นฟูทีม', 'กลิ่นหอมพฤกษาเติมมานา', 'ไม้ตาย: สวนสมุนไพรศักดิ์สิทธิ์'],
  h_ra_vayne: ['แทงดาบรัตติกาล', 'เชือดเงาไร้ร่องรอย', 'จิตสังหารยามวิกาล', 'ไม้ตาย: ระบำมือสังหารรัตติกาล'],
  h_ra_talia: ['แทงหอกวารีน้ำแข็ง', 'คมหอกเกล็ดหิมะทะลวง', 'คลื่นน้ำแข็งซัดสาด', 'ไม้ตาย: มหาทวนวารีเหมันต์'],

  // 25 Common
  h_cm_01: ['ฟาดดาบทหารราบ', 'ตั้งโล่อาสาคุ้มกัน', 'พุ่งกระแทกแนวหน้า', 'ไม้ตาย: ใจกล้าทหารราบอาสา'],
  h_cm_02: ['ยิงศรลาดตระเวน', 'ลูกธนูเล็งจุดอ่อน', 'ยิงปูพรมแนวป่า', 'ไม้ตาย: ศรวายุลาดตระเวน'],
  h_cm_03: ['จุดคบไฟเวทฝึกหัด', 'คลื่นไฟเล็กปะทุ', 'วงเวทไฟศิษย์ฝึกหัด', 'ไม้ตาย: บอลเพลิงเต็มกำลัง'],
  h_cm_04: ['ประกายแสงผู้ช่วยนักบวช', 'พันแผลแสงฟื้นฟู', 'บทสวดกำลังใจทีม', 'ไม้ตาย: คำภาวนาแห่งความหวัง'],
  h_cm_05: ['มีดสั้นหน่วยสอดแนม', 'ลอบแทงจากพุ่มเงา', 'สัญญาณหน่วยสอดแนม', 'ไม้ตาย: จู่โจมเงาฉับพลัน'],
  h_cm_06: ['ฟาดขวานยามหมู่บ้าน', 'ตั้งแนวรั้วป้องกัน', 'เหวี่ยงขวานกวาดศัตรู', 'ไม้ตาย: ศึกปกป้องหมู่บ้าน'],
  h_cm_07: ['ก้อนน้ำแข็งนักเรียนเวท', 'พายุหิมะตำราเรียน', 'เกล็ดน้ำแข็งกระจาย', 'ไม้ตาย: สอบผ่านเวทเหมันต์'],
  h_cm_08: ['แทงหอกพลทหารแนวหน้า', 'หอกตรงทะลุโล่', 'กวาดหอกแนวขวาง', 'ไม้ตาย: กองหอกประจัญบาน'],
  h_cm_09: ['หวดทัพพีแม่ครัว', 'ซุปร้อนเติมพลังทีม', 'อาหารจานเด็ดเพิ่มแรง', 'ไม้ตาย: มื้อใหญ่ฟื้นฟูทั้งปาร์ตี้'],
  h_cm_10: ['ฟันดาบนักผจญภัย', 'ท่าฟันไขว้มือใหม่', 'กวาดดาบเปิดทาง', 'ไม้ตาย: ก้าวแรกสู่ตำนาน'],
  h_cm_11: ['ปามีดผู้ส่งสารวายุ', 'ฟันเฉียงความเร็วลม', 'เร่งฝีเท้าสายลม', 'ไม้ตาย: สาส์นสายลมปลิดชีพ'],
  h_cm_12: ['สับขวานคนตัดไม้', 'ท่อนซุงรับแรงกระแทก', 'เหวี่ยงขวานโค่นไม้ยักษ์', 'ไม้ตาย: ขวานภูเขาผ่าพสุธา'],
  h_cm_13: ['ปาขวดยาปรุงฝึกหัด', 'น้ำยาสมุนไพรฟื้นฟู', 'ยาชูกำลังสูตรพิเศษ', 'ไม้ตาย: น้ำยาวิเศษกู้ชีพ'],
  h_cm_14: ['ฟันดาบทหารรับจ้าง', 'แทงเฉือนแลกค่าจ้าง', 'เหวี่ยงดาบพเนจร', 'ไม้ตาย: ภารกิจปิดบัญชี'],
  h_cm_15: ['ศรเงาฝึกหัด', 'หมอกมืดกลืนกิน', 'วงเวทเงาเรืองแสง', 'ไม้ตาย: พายุเงาศิษย์อเวจี'],
  h_cm_16: ['ชักดาบโรนินพเนจร', 'อิไอพริบตาริมทาง', 'จิตดาบพเนจร', 'ไม้ตาย: ดาบเดียวสะบั้นสายลม'],
  h_cm_17: ['ยิงธนูจากหอคอยป้อม', 'ศรเจาะเกราะประจำป้อม', 'ระดมยิงป้องกันป้อม', 'ไม้ตาย: ห่าฝนธนูพิทักษ์ป้อม'],
  h_cm_18: ['กระแทกโล่ไม้', 'ตั้งกำแพงโล่ไม้กล้า', 'พุ่งชนสุดแรง', 'ไม้ตาย: โล่ไม้ไม่ยอมถอย'],
  h_cm_19: ['ศรเวทหอสมุด', 'คลื่นตำราเวทปลิวว่อน', 'อักขระโบราณโจมตี', 'ไม้ตาย: พิพากษาคัมภีร์หอสมุด'],
  h_cm_20: ['ยิงธนูนักล่าสัตว์ป่า', 'ศรกับดักเจาะจุดตาย', 'ห่าลูกศรแดนเถื่อน', 'ไม้ตาย: ศรพรานป่าไร้พลาด'],
  h_cm_21: ['เข็มแสงพยาบาลสนาม', 'ปฐมพยาบาลเร่งด่วน', 'ยาฉีดกระตุ้นกำลังใจ', 'ไม้ตาย: หน่วยกู้ชีพฉุกเฉิน'],
  h_cm_22: ['มีดสั้นโจรลอบเร้น', 'ล้วงจุดตายฉับไว', 'กลยุทธ์โจรเงา', 'ไม้ตาย: ปล้นชัยกลางความมืด'],
  h_cm_23: ['หวดอีเต้อเหมืองแร่', 'เกราะหินแกรนิตเหมือง', 'ระเบิดหินผาถล่ม', 'ไม้ตาย: อีเต้อทลายขุนเขา'],
  h_cm_24: ['ประกายดาวนักดูดาว', 'ฝนดาวตกฝึกหัด', 'กลุ่มดาวเรืองแสง', 'ไม้ตาย: ดาราจักรยามค่ำคืน'],
  h_cm_25: ['หวดดาบไม้เต็มแรง', 'ฟันต่อเนื่องเด็กหนุ่ม', 'หมุนตัวฟาดดาบไม้', 'ไม้ตาย: ดาบไม้แห่งความฝัน'],
};

const ELEMENT_VFX: Record<HeroElement, { color: string; vfx: SkillVfxType; ult: SkillVfxType }> = {
  fire: { color: '#ff7b3b', vfx: 'fire_rain', ult: 'dragon_breath' },
  ice: { color: '#67e8f9', vfx: 'blizzard', ult: 'blizzard' },
  light: { color: '#ffd166', vfx: 'judgment', ult: 'divine_beam' },
  shadow: { color: '#c084fc', vfx: 'shadow_stab', ult: 'void_hole' },
  storm: { color: '#38bdf8', vfx: 'thunder', ult: 'thunder' },
};

const RARITY_ULT_MULT: Record<Rarity, number> = {
  common: 1.95,
  rare: 2.3,
  epic: 3.1,
  legendary: 3.9,
  mythic: 4.85,
  secret: 5.75,
};

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns a 100% unique 4-skill kit for EVERY hero in the 100-hero roster!
 */
export function buildUniqueSkillsForHero(
  id: string,
  name: string,
  role: HeroRole,
  element: HeroElement,
  rarity: Rarity
): SkillDef[] {
  const bespoke = BESPOKE_HERO_SKILLS[id];
  if (bespoke) return bespoke;

  const names = FANTASY_SKILL_NAMES[id] ?? [
    `โจมตีเฉพาะตัวของ${name}`,
    `กระบวนท่าพิเศษของ${name}`,
    `พลังแฝงแห่ง${name}`,
    `ไม้ตาย: ท่าลับของ${name}`,
  ];
  const ev = ELEMENT_VFX[element];
  const ultM = RARITY_ULT_MULT[rarity];
  const h = hashStr(id);
  const variant = h % 3;

  if (role === 'tank') {
    return makeKit(id, [
      {
        name: names[0],
        targetType: 'single_enemy',
        dmg: variant === 0 ? 1.18 : 1.12,
        shield: variant === 2 ? 0.35 : undefined,
        mpCost: 0,
        mpGain: 26,
        ultCost: 0,
        ultGain: 26,
        vfx: 'slash',
        color: ev.color,
      },
      {
        name: names[1],
        targetType: 'all_allies',
        shield: 1.35 + variant * 0.1,
        heal: variant === 1 ? 0.65 : 0.45,
        buffAtk: variant === 2 ? 2 : undefined,
        mpCost: 30,
        mpGain: 0,
        ultCost: 0,
        ultGain: 30,
        vfx: 'shield',
        color: ev.color,
      },
      {
        name: names[2],
        targetType: 'all_enemies',
        dmg: 1.7 + variant * 0.08,
        armorPierce: 0.4 + variant * 0.05,
        mpCost: 35,
        mpGain: 0,
        ultCost: 0,
        ultGain: 34,
        vfx: ev.vfx,
        color: ev.color,
      },
      {
        name: names[3],
        targetType: 'all_enemies',
        dmg: Number((ultM * 0.85).toFixed(2)),
        shield: 1.55 + variant * 0.1,
        armorPierce: 0.5,
        mpCost: 0,
        mpGain: 20,
        ultCost: 100,
        ultGain: 0,
        vfx: ev.ult,
        color: ev.color,
      },
    ]);
  }

  if (role === 'healer') {
    return makeKit(id, [
      {
        name: names[0],
        targetType: 'single_enemy',
        dmg: 1.1,
        heal: variant === 1 ? 0.3 : undefined,
        mpCost: 0,
        mpGain: 28,
        ultCost: 0,
        ultGain: 26,
        vfx: 'arcane_bolt',
        color: ev.color,
      },
      {
        name: names[1],
        targetType: 'all_allies',
        heal: 1.55 + variant * 0.12,
        shield: 0.85,
        mpCost: 28,
        mpGain: 0,
        ultCost: 0,
        ultGain: 32,
        vfx: 'heal',
        color: '#56e39f',
      },
      {
        name: names[2],
        targetType: 'all_allies',
        buffAtk: 3,
        buffCrit: variant !== 2 ? 3 : undefined,
        teamMp: 20 + variant * 4,
        mpCost: 30,
        mpGain: 0,
        ultCost: 0,
        ultGain: 34,
        vfx: 'buff',
        color: ev.color,
      },
      {
        name: names[3],
        targetType: 'all_allies',
        heal: Number((ultM * 0.68).toFixed(2)),
        shield: 1.4,
        revive: true,
        buffAtk: 3,
        mpCost: 0,
        mpGain: 24,
        ultCost: 100,
        ultGain: 0,
        vfx: 'heal',
        color: '#ffd166',
      },
    ]);
  }

  if (role === 'assassin') {
    return makeKit(id, [
      {
        name: names[0],
        targetType: 'single_enemy',
        dmg: 1.24 + variant * 0.03,
        bonusCrit: 15 + variant * 4,
        mpCost: 0,
        mpGain: 26,
        ultCost: 0,
        ultGain: 26,
        vfx: 'shadow_stab',
        color: ev.color,
      },
      {
        name: names[1],
        targetType: 'single_enemy',
        dmg: 2.3 + variant * 0.1,
        bonusCrit: 25,
        armorPierce: 0.55,
        executeBonus: 0.4,
        mpCost: 32,
        mpGain: 0,
        ultCost: 0,
        ultGain: 34,
        vfx: 'assassinate',
        color: ev.color,
      },
      {
        name: names[2],
        targetType: 'all_allies',
        buffAtk: 2,
        buffCrit: 3,
        teamMp: variant === 2 ? 15 : undefined,
        mpCost: 28,
        mpGain: 0,
        ultCost: 0,
        ultGain: 32,
        vfx: 'buff',
        color: ev.color,
      },
      {
        name: names[3],
        targetType: 'single_enemy',
        dmg: Number((ultM * 1.25).toFixed(2)),
        bonusCrit: 45,
        armorPierce: 0.7,
        executeBonus: 0.5,
        lifesteal: 0.3,
        mpCost: 0,
        mpGain: 22,
        ultCost: 100,
        ultGain: 0,
        vfx: 'blade_dance',
        color: ev.color,
      },
    ]);
  }

  if (role === 'mage') {
    return makeKit(id, [
      {
        name: names[0],
        targetType: 'single_enemy',
        dmg: 1.2 + variant * 0.04,
        mpCost: 0,
        mpGain: 28,
        ultCost: 0,
        ultGain: 26,
        vfx: 'arcane_bolt',
        color: ev.color,
      },
      {
        name: names[1],
        targetType: 'all_enemies',
        dmg: 1.7 + variant * 0.08,
        armorPierce: 0.4,
        mpCost: 32,
        mpGain: 0,
        ultCost: 0,
        ultGain: 32,
        vfx: ev.vfx,
        color: ev.color,
      },
      {
        name: names[2],
        targetType: 'all_enemies',
        dmg: 2.0 + variant * 0.08,
        bonusCrit: 20,
        lifesteal: variant === 2 ? 0.2 : undefined,
        mpCost: 38,
        mpGain: 0,
        ultCost: 0,
        ultGain: 35,
        vfx: ev.ult,
        color: ev.color,
      },
      {
        name: names[3],
        targetType: 'all_enemies',
        dmg: ultM,
        bonusCrit: 30,
        armorPierce: 0.65,
        mpCost: 0,
        mpGain: 24,
        ultCost: 100,
        ultGain: 0,
        vfx: ev.ult,
        color: ev.color,
      },
    ]);
  }

  // striker
  return makeKit(id, [
    {
      name: names[0],
      targetType: 'single_enemy',
      dmg: 1.2 + variant * 0.04,
      bonusCrit: variant === 1 ? 15 : undefined,
      mpCost: 0,
      mpGain: 26,
      ultCost: 0,
      ultGain: 26,
      vfx: 'slash',
      color: ev.color,
    },
    {
      name: names[1],
      targetType: 'single_enemy',
      dmg: 2.2 + variant * 0.1,
      armorPierce: 0.55,
      mpCost: 32,
      mpGain: 0,
      ultCost: 0,
      ultGain: 32,
      vfx: 'pierce',
      color: ev.color,
    },
    {
      name: names[2],
      targetType: 'all_enemies',
      dmg: 1.85 + variant * 0.08,
      lifesteal: 0.2,
      mpCost: 36,
      mpGain: 0,
      ultCost: 0,
      ultGain: 34,
      vfx: ev.vfx,
      color: ev.color,
    },
    {
      name: names[3],
      targetType: 'all_enemies',
      dmg: Number((ultM * 1.02).toFixed(2)),
      bonusCrit: 35,
      armorPierce: 0.65,
      lifesteal: 0.25,
      mpCost: 0,
      mpGain: 22,
      ultCost: 100,
      ultGain: 0,
      vfx: ev.ult,
      color: ev.color,
    },
  ]);
}
