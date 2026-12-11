import type { HeroElement, HeroRole, Rarity, SkillDef, SkillVfxType } from '../types/game';

interface SkillSeed {
  name: string;
  targetType: 'single_enemy' | 'all_enemies' | 'all_allies' | 'self';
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
  buffDef?: number;
  buffCrit?: number;
  buffSpd?: number;
  buffCounter?: number;
  buffTaunt?: number;
  buffInvincible?: number;
  cleanse?: boolean;
  teamGauge?: number;
  teamUlt?: number;
  extraTurn?: boolean;
  burn?: number;
  bleed?: number;
  poison?: number;
  stun?: number;
  defBreak?: number;
  atkDown?: number;
  mark?: number;
  gaugeReduce?: number;
  detonate?: boolean;
  hits?: number;
  perDebuff?: number;
  berserk?: number;
  hpCost?: number;
  shieldScale?: boolean;
  spdScale?: number;
  gainStack?: number;
  consumeStacks?: boolean;
  stackLabel?: string;
  playstyleTag?: string;
  mpCost: number;
  mpGain: number;
  ultCost: number;
  ultGain: number;
  vfx: SkillVfxType;
  color: string;
  desc?: string;
}

function buildAutoDesc(s: SkillSeed): string {
  const parts: string[] = [];
  if (s.dmg) {
    const scope = s.targetType === 'all_enemies' ? 'หมู่' : 'เดี่ยว';
    const hitStr = s.hits && s.hits > 1 ? ` ${s.hits}ฮิต` : '';
    parts.push(`${scope}${hitStr} ${Math.round(s.dmg * 100)}%`);
  }
  if (s.hpCost) parts.push(`สละเลือด ${Math.round(s.hpCost * 100)}%`);
  if (s.consumeStacks) parts.push(`ผลาญสแต็ก (+28%/ชั้น)`);
  if (s.gainStack) parts.push(`+${s.gainStack} ${s.stackLabel ?? 'สแต็ก'}`);
  if (s.detonate) parts.push('จุดระเบิด DoT ทันที');
  if (s.berserk) parts.push(`ยิ่งเลือดน้อยยิ่งแรง +${Math.round(s.berserk * 100)}%`);
  if (s.perDebuff) parts.push(`+${Math.round(s.perDebuff * 100)}%/ดีบัฟ`);
  if (s.shieldScale) parts.push('แรงตามค่าโล่');
  if (s.spdScale) parts.push('แรงตาม SPD');
  if (s.armorPierce) parts.push(`เจาะเกราะ ${Math.round(s.armorPierce * 100)}%`);
  if (s.bonusCrit) parts.push(`คริ+${s.bonusCrit}%`);
  if (s.executeBonus) parts.push('แรงเพิ่มเมื่อศัตรูเลือดต่ำ');
  if (s.lifesteal) parts.push(`ดูดเลือด ${Math.round(s.lifesteal * 100)}%`);
  if (s.burn) parts.push(`เผาไหม้ ${s.burn}T`);
  if (s.bleed) parts.push(`เลือดไหล ${s.bleed}T`);
  if (s.poison) parts.push(`พิษ ${s.poison}T`);
  if (s.defBreak) parts.push(`เกราะแตก ${s.defBreak}T`);
  if (s.atkDown) parts.push(`ลดATK ${s.atkDown}T`);
  if (s.mark) parts.push(`ประทับตรา +30% (${s.mark}T)`);
  if (s.stun) parts.push(`มึนงง ${Math.round(s.stun * 100)}%`);
  if (s.gaugeReduce) parts.push(`ผลักเกจ -${s.gaugeReduce}%`);
  const isSelf = s.targetType === 'self';
  if (s.revive) parts.push('ชุบชีวิตเพื่อน');
  if (s.cleanse) parts.push(isSelf ? 'ล้างดีบัฟตัวเอง' : 'ล้างดีบัฟทีม');
  if (s.heal) parts.push(isSelf ? `ฮีลตัวเอง ${Math.round(s.heal * 100)}%` : `ฮีลทีม ${Math.round(s.heal * 100)}%`);
  if (s.shield) parts.push(isSelf ? `โล่ตัวเอง ${Math.round(s.shield * 100)}%` : `โล่ทีม ${Math.round(s.shield * 100)}%`);
  if (s.teamGauge) parts.push(`ดึงเกจทีม +${s.teamGauge}%`);
  if (s.teamUlt) parts.push(`ULTทีม +${s.teamUlt}%`);
  if (s.teamMp) parts.push(`MPทีม +${s.teamMp}`);
  if (s.buffInvincible) parts.push(s.targetType === 'all_allies' ? `อมตะทีม ${s.buffInvincible}T` : `อมตะตัวเอง ${s.buffInvincible}T`);
  if (s.buffCounter) parts.push(s.targetType === 'all_allies' ? `เคาน์เตอร์ทีม ${s.buffCounter}T` : `เคาน์เตอร์ตัวเอง ${s.buffCounter}T`);
  if (s.buffTaunt) parts.push(`ยั่วยุ ${s.buffTaunt}T`);
  if (s.buffDef) parts.push(isSelf ? `เกราะตัวเอง DEF+45%` : `เกราะทีม DEF+45%`);
  if (s.buffSpd) parts.push(isSelf ? `บัฟตัวเอง SPD+30%` : `SPDทีม +30%`);
  if (s.buffAtk) parts.push(isSelf ? `บัฟตัวเอง ATK+30%` : `ATKทีม +30%`);
  if (s.buffCrit) parts.push(isSelf ? `บัฟตัวเอง CRIT+20%` : `CRITทีม +20%`);
  if (s.extraTurn) parts.push('ได้เทิร์นเสริมทันที!');
  if (s.mpCost === 0 && s.ultCost === 0 && s.mpGain > 0) parts.push(`+${s.mpGain} MP`);
  return parts.join(' · ');
}

function toSkillDef(id: string, s: SkillSeed): SkillDef {
  return {
    id,
    name: s.name,
    shortDesc: s.desc ?? buildAutoDesc(s),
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
    buffDefTurns: s.buffDef,
    buffCritTurns: s.buffCrit,
    buffSpdTurns: s.buffSpd,
    buffCounterTurns: s.buffCounter,
    buffTauntTurns: s.buffTaunt,
    buffInvincibleTurns: s.buffInvincible,
    cleanseDebuffs: s.cleanse,
    teamGaugeBoost: s.teamGauge,
    grantTeamUlt: s.teamUlt,
    extraTurn: s.extraTurn,
    applyBurnTurns: s.burn,
    applyBleedTurns: s.bleed,
    applyPoisonTurns: s.poison,
    applyStunChance: s.stun,
    applyDefBreakTurns: s.defBreak,
    applyAtkDownTurns: s.atkDown,
    applyMarkTurns: s.mark,
    gaugeReduce: s.gaugeReduce,
    detonateDots: s.detonate,
    hitCount: s.hits,
    bonusPerDebuff: s.perDebuff,
    berserkScaling: s.berserk,
    hpCostRatio: s.hpCost,
    shieldScaling: s.shieldScale,
    spdScaling: s.spdScale,
    gainStack: s.gainStack,
    consumeStacks: s.consumeStacks,
    stackLabel: s.stackLabel,
    playstyleTag: s.playstyleTag,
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
// 1. STRICT 5-ROLE TARGETING & IDENTITY FOR ALL 30 ICONIC ANIME HEROES!
//    - assassin (นักฆ่า): 4/4 SINGLE-TARGET ONLY (single_enemy) -> Boss-melting executioners!
//    - mage (จอมเวท): 4/4 AoE ONLY (all_enemies) -> Wave-clear & AoE CC/Debuff masters!
//    - striker (นักรบ): S1-S3 SINGLE-TARGET Bruiser/Duelist + ULT AoE Battlefield Cleave!
//    - tank (แทงก์): Shield / Taunt / Counter / Invincible / ATK Down / Stun / Shield-Slam!
//    - healer (ฮีล/ซัพ): EXCLUSIVE Team Heal / Revive / Cleanse / Team Buffs / Gauge-MP-ULT!
// ============================================================================
export const BESPOKE_HERO_SKILLS: Record<string, SkillDef[]> = {
  // ---- 5 SECRET (0.05% UR+) ----
  // GOJO: ผสมเดี่ยว+หมู่ คุมสนามไร้ขีดจำกัด (S1 เดี่ยวเจาะ / S2 อาโอะหมู่ดึงเกจ / S3 อากะเดี่ยวสตัน / ULT ม่วงกลวงหมู่)
  h_sec_aether: makeKit('gojo', [
    { name: 'มุเก็น: แรงผลักไร้ขีดจำกัด', targetType: 'single_enemy', dmg: 1.38, armorPierce: 0.45, gaugeReduce: 25, gainStack: 1, stackLabel: 'ไสยเวท', playstyleTag: 'จอมเวทไฮบริด · บล็อกทุก 2 ฮิต + ผสมเดี่ยว/หมู่', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 30, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'ไสยเวทหมุนตาม: อาโอะ (Blue)', targetType: 'all_enemies', dmg: 2.25, defBreak: 2, gaugeReduce: 35, gainStack: 1, stackLabel: 'ไสยเวท', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'void_hole', color: '#38bdf8' },
    { name: 'ไสยเวทย้อนกลับ: อากะ (Red)', targetType: 'single_enemy', dmg: 3.15, stun: 0.85, bonusCrit: 30, gainStack: 2, stackLabel: 'ไสยเวท', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'supernova', color: '#ef4444' },
    { name: 'ไม้ตายลับ: ม่วงกลวง ฮอลโลว์เพอร์เพิล', targetType: 'all_enemies', dmg: 5.65, consumeStacks: true, perDebuff: 0.25, armorPierce: 0.78, bonusCrit: 40, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#a855f7' },
  ]),

  // ITACHI: นักฆ่าลวงตา ผสมเผาหมู่ (S2) + ล็อกเป้าสตัน (S3) + สังหารบอสพร้อมอมตะตัวเอง (ULT)
  h_sec_nyx: makeKit('itachi', [
    { name: 'คาถาดาวกระจายอีกาเงา', targetType: 'single_enemy', dmg: 1.4, hits: 3, mark: 2, bonusCrit: 20, playstyleTag: 'นักฆ่าลวงตา · หลบ 35% + เผาหมู่ + สังหารบอส', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#ef4444' },
    { name: 'เพลิงทมิฬ อามาเทราสึ', targetType: 'all_enemies', dmg: 2.15, burn: 3, defBreak: 2, armorPierce: 0.55, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'fire_rain', color: '#dc2626' },
    { name: 'อ่านจันทรา ซึคุโยมิ', targetType: 'single_enemy', dmg: 2.45, stun: 0.95, mark: 2, atkDown: 2, gaugeReduce: 40, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#c084fc' },
    { name: 'ไม้ตายลับ: ดาบโทสึกะ สุซาโนะโอ', targetType: 'single_enemy', dmg: 6.5, detonate: true, perDebuff: 0.3, armorPierce: 0.78, lifesteal: 0.35, buffInvincible: 1, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff4d4d' },
  ]),

  // NARUTO BARYON: เปิดโหมดบาเรียนบัฟตัวเอง (self + Extra Turn) + ร่างแยกหมู่ -> บาเรียนลบหัวบอส 5 ฮิต!
  h_sec_ignis: makeKit('naruto', [
    { name: 'กระสุนวงจักร (Rasengan)', targetType: 'single_enemy', dmg: 1.45, defBreak: 2, gainStack: 1, stackLabel: 'จักระเก้าหาง', playstyleTag: 'โหมดบาเรียนบัฟตัวเอง + ร่างแยกหมู่ + ปิดบอส 5 ฮิต', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'pierce', color: '#38bdf8' },
    { name: 'แยกเงาพันร่างรุมทะลวง', targetType: 'all_enemies', dmg: 2.1, hits: 4, bonusCrit: 20, gainStack: 1, stackLabel: 'จักระเก้าหาง', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'slash', color: '#f97316' },
    { name: 'ดาวกระจายวงจักรเก้าหาง', targetType: 'self', buffAtk: 3, buffSpd: 3, shield: 1.1, gainStack: 2, stackLabel: 'จักระเก้าหาง', extraTurn: true, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#fb923c' },
    { name: 'ไม้ตายลับ: บาเรียน ราเซ็นชูริเคน', targetType: 'single_enemy', dmg: 6.45, hits: 5, consumeStacks: true, gaugeReduce: 50, armorPierce: 0.75, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ff6b1a' },
  ]),

  // LUFFY GEAR 5: กลองนิกะบัฟตัวเอง+ฮีลตัวเอง+เทิร์นเสริม (self!) + สายฟ้าหมู่ -> บาจแรงกันหมู่!
  h_sec_glacia: makeKit('luffy', [
    { name: 'หมัดยางยืด เจ็ตพิสทอล', targetType: 'single_enemy', dmg: 1.45, hits: 3, gainStack: 1, stackLabel: 'จังหวะนิกะ', playstyleTag: 'เกียร์ 5 บัฟ+ฮีลตัวเอง + สะท้อนยาง + สายฟ้าหมู่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ffd166' },
    { name: 'เกียร์ 5: จับสายฟ้าฟาดพิภพ', targetType: 'all_enemies', dmg: 2.15, stun: 0.7, gaugeReduce: 35, gainStack: 2, stackLabel: 'จังหวะนิกะ', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'thunder', color: '#fde047' },
    { name: 'กลองแห่งการปลดปล่อย นิกะ', targetType: 'self', heal: 1.65, buffAtk: 3, buffCrit: 3, gainStack: 2, stackLabel: 'จังหวะนิกะ', extraTurn: true, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#ffd166' },
    { name: 'ไม้ตายลับ: บาจแรงกัน หมัดเทพสุริยัน', targetType: 'all_enemies', dmg: 5.75, consumeStacks: true, defBreak: 2, stun: 0.85, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // ICHIGO BANKAI: สละเลือดเปิดฮอลโลว์บัฟตัวเอง 3 ค่า (self!) + เก็ทสึกะหมู่ -> มุเก็ทสึเจาะเกราะ 90% ปิดบอส!
  h_sec_zeus: makeKit('ichigo', [
    { name: 'เก็ทสึกะ เท็นโช คลื่นจันทรา', targetType: 'single_enemy', dmg: 1.45, bleed: 2, gainStack: 1, stackLabel: 'พลังฮอลโลว์', playstyleTag: 'ปลดฮอลโลว์บัฟตัวเอง + ยิ่งสู้ยิ่งแรง + มุเก็ทสึเดี่ยว', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เท็นสะ ซันเงสึ ฟันพริบตา', targetType: 'all_enemies', dmg: 2.1, spdScale: 1.7, bleed: 2, gainStack: 1, stackLabel: 'พลังฮอลโลว์', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ff2e63' },
    { name: 'ซีโร่ทมิฬ แห่งฮอลโลว์สมบูรณ์', targetType: 'self', hpCost: 0.12, buffAtk: 3, buffCrit: 3, buffSpd: 3, gainStack: 2, stackLabel: 'พลังฮอลโลว์', extraTurn: true, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'void_hole', color: '#dc2626' },
    { name: 'ไม้ตายลับ: มุเก็ทสึ จันทราดับสูญ', targetType: 'single_enemy', dmg: 6.75, hpCost: 0.15, consumeStacks: true, berserk: 1.1, armorPierce: 0.9, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff2e63' },
  ]),

  // ---- 3 CORE MYTHIC (Zoro, Tanjiro, Sasuke) ----
  // ZORO: พายุมังกรหมู่ (S2) + ปลุกฮาคิราชันย์บัฟตัวเอง+สวนกลับ (self S3!) -> เก้าดาบอาชูร่าสังหารบอสเดี่ยว!
  h_chronos: makeKit('zoro', [
    { name: 'วิชาสามดาบ: โอนิกิริ', targetType: 'single_enemy', dmg: 1.45, bleed: 2, defBreak: 2, gainStack: 1, stackLabel: 'ฮาคิราชันย์', playstyleTag: 'ปลุกฮาคิบัฟตัวเอง+สวน + คริ 100% ใส่เกราะแตก', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'slash', color: '#4ade80' },
    { name: 'พายุมังกรสามดาบ ทัตสึมากิ', targetType: 'all_enemies', dmg: 2.05, hits: 3, defBreak: 2, gainStack: 1, stackLabel: 'ฮาคิราชันย์', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#22c55e' },
    { name: 'ปลุกฮาคิราชันย์ ดาบเอ็นมะ', targetType: 'self', buffAtk: 3, buffCrit: 3, buffCounter: 2, gainStack: 2, stackLabel: 'ฮาคิราชันย์', extraTurn: true, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#4ade80' },
    { name: 'ไม้ตายเทพ: เก้าดาบอาชูร่า สะบั้นนรก', targetType: 'single_enemy', dmg: 5.95, hits: 5, consumeStacks: true, detonate: true, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#22c55e' },
  ]),

  // TANJIRO: นักรบสายฮีลตัวเอง+บัฟ ATK ทีม (S3) + เผาไหม้หมู่ -> ฮิโนคามิกวาดจุดระเบิด
  h_phoenixia: makeKit('tanjiro', [
    { name: 'ปราณวารี: กงล้อวารี', targetType: 'single_enemy', dmg: 1.4, defBreak: 2, gainStack: 1, stackLabel: 'ปราณตะวัน', playstyleTag: 'นักรบฮีลตัวเอง + ปลุกขวัญบัฟทีม + จุดระเบิดไฟ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#38bdf8' },
    { name: 'ฮิโนคามิ: วงล้อเพลิงตะวัน', targetType: 'all_enemies', dmg: 2.15, burn: 3, gainStack: 2, stackLabel: 'ปราณตะวัน', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ff7b3b' },
    { name: 'เปลวใจนักล่าอสูรฟื้นพลัง', targetType: 'all_allies', buffAtk: 3, buffDef: 2, heal: 1.15, gainStack: 2, stackLabel: 'ปราณตะวัน', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: ฮิโนคามิ คางุระ สิบสามท่า', targetType: 'all_enemies', dmg: 4.85, hits: 4, detonate: true, consumeStacks: true, armorPierce: 0.62, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),

  // SASUKE: สลับที่วาร์ปเร่งเกจ + ล็อกเป้าเดี่ยว -> ลูกศรอินทราสตันหมู่
  h_obsidian: makeKit('sasuke', [
    { name: 'พันปักษา (Chidori)', targetType: 'single_enemy', dmg: 1.45, spdScale: 1.5, defBreak: 2, playstyleTag: 'วาร์ปเร่งเกจต่อเนื่อง + ล็อกตรา + อินทราสตันหมู่', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#c084fc' },
    { name: 'ดาบสายฟ้าคุซานางิ เพลิงทมิฬ', targetType: 'single_enemy', dmg: 2.65, burn: 2, mark: 2, lifesteal: 0.25, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'void_hole', color: '#a855f7' },
    { name: 'เนตรสังสาระ อะเมโนะเทจิคาระ', targetType: 'self', buffSpd: 3, buffCrit: 3, extraTurn: true, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: '#c084fc' },
    { name: 'ไม้ตายเทพ: ลูกศรแห่งอินทรา สุซาโนะโอ', targetType: 'all_enemies', dmg: 4.95, stun: 0.8, perDebuff: 0.3, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#a855f7' },
  ]),

  // ---- 6 EXPANSION MYTHIC ----
  // SABER (Tank + Fortress DEF/Shield/ATK Buffer — อัศวินบัฟเกราะ+โจมตีทีม!)
  h_myth_valkyria: makeKit('saber', [
    { name: 'ดาบสายลมล่องหน (Invisible Air)', targetType: 'single_enemy', dmg: 1.35, atkDown: 2, buffTaunt: 2, playstyleTag: 'แทงก์บัฟโล่+เกราะ DEF+45% + บัฟ ATK ทีม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#67e8f9' },
    { name: 'เกราะศักดิ์สิทธิ์ อวาลอน', targetType: 'all_allies', shield: 2.15, buffDef: 3, buffInvincible: 1, buffTaunt: 2, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#ffd166' },
    { name: 'สไตรค์แอร์ วายุทลายทัพ', targetType: 'all_allies', buffAtk: 3, buffDef: 3, shield: 1.45, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'buff', color: '#facc15' },
    { name: 'ไม้ตายเทพ: เอ็กซ์คาลิเบอร์ แสงชัยชนะ', targetType: 'all_enemies', dmg: 4.55, shieldScale: true, shield: 1.65, defBreak: 2, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // SUKUNA (striker — S1-S3 SINGLE + ULT AoE): นักรบเลือดไหล+ไฟเดี่ยว -> อารามสงฆ์กวาด 5 ฮิตจุดระเบิด
  h_myth_crimson: makeKit('sukuna', [
    { name: 'ฟันแยก ไค (Dismantle)', targetType: 'single_enemy', dmg: 1.4, hits: 2, bleed: 2, playstyleTag: 'นักรบเลือดไหล/ไฟ + อารามสงฆ์กวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เฉือนละเอียด ฮาจิ (Cleave)', targetType: 'single_enemy', dmg: 2.7, perDebuff: 0.35, executeBonus: 0.45, armorPierce: 0.65, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#dc2626' },
    { name: 'ศรเพลิง ฟูกะ (Fuga)', targetType: 'single_enemy', dmg: 2.85, burn: 3, defBreak: 2, lifesteal: 0.25, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'dragon_breath', color: '#f97316' },
    { name: 'ไม้ตายเทพ: อารามสงฆ์ซ่อนมาร', targetType: 'all_enemies', dmg: 4.9, hits: 5, detonate: true, bleed: 2, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),

  // RIMURU (mage — 4/4 AoE): จอมเวทหมู่ 100% ลดเกราะ/ลดATK/ผลักเกจหมู่ -> เมกิดโด 4 ฮิตหมู่
  h_myth_borealis: makeKit('rimuru', [
    { name: 'คมน้ำ วอเตอร์เบลด', targetType: 'all_enemies', dmg: 1.08, defBreak: 2, gainStack: 1, stackLabel: 'ปัญญาราฟาเอล', playstyleTag: 'จอมเวทหมู่ 100% · ลดพลัง + ผลักเกจหมู่', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'กลืนกิน เบลเซบับ', targetType: 'all_enemies', dmg: 2.15, lifesteal: 0.4, atkDown: 2, gaugeReduce: 25, gainStack: 1, stackLabel: 'ปัญญาราฟาเอล', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#67e8f9' },
    { name: 'ราชาปัญญา ราฟาเอล เสริมทัพ', targetType: 'all_enemies', dmg: 2.45, mark: 2, defBreak: 2, gaugeReduce: 35, gainStack: 2, stackLabel: 'ปัญญาราฟาเอล', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'divine_beam', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: เมกิดโด พิพากษาเทพแสง', targetType: 'all_enemies', dmg: 4.8, hits: 4, consumeStacks: true, armorPierce: 0.7, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#67e8f9' },
  ]),

  // KIRITO: สมาธิดาบคู่บัฟตัวเอง (self + Extra Turn) + ฟันซ้ำฟรี 50% -> สตาร์เบิร์สต์สตรีม 6 ฮิต!
  h_myth_zephyrus: makeKit('kirito', [
    { name: 'วอร์ปาล สไตรค์ ดาบดำ', targetType: 'single_enemy', dmg: 1.4, spdScale: 1.6, gainStack: 1, stackLabel: 'คอมโบดาบคู่', playstyleTag: 'ดาบคู่ฟันซ้ำฟรี 50% + บัฟตัวเอง + 6 ฮิต', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'โซนิคลีป สลับดาบคู่', targetType: 'single_enemy', dmg: 2.6, hits: 2, mark: 2, executeBonus: 0.45, gainStack: 1, stackLabel: 'คอมโบดาบคู่', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'สกิลดับเบิลวีลด์ เร่งสมาธิ', targetType: 'self', buffSpd: 3, buffCrit: 3, gainStack: 2, stackLabel: 'คอมโบดาบคู่', extraTurn: true, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: สตาร์เบิร์สต์ สตรีม 16 คอมโบ', targetType: 'single_enemy', dmg: 6.1, hits: 6, spdScale: 2.2, consumeStacks: true, armorPierce: 0.72, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // ESCANOR: ไต่พลังเที่ยงตรง +90% + โหมดเดอะวันบัฟโล่+ATK+สวนให้ตัวเอง (self!) -> ครูเอลซันหมู่!
  h_myth_solarius: makeKit('escanor', [
    { name: 'ขวานสุริยัน ริตต้าผ่าศึก', targetType: 'single_enemy', dmg: 1.45, burn: 2, gainStack: 2, stackLabel: 'เที่ยงวัน', playstyleTag: 'ไต่พลัง +90% ATK + โหมดเดอะวันโล่/สวนตัวเอง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#fbbf24' },
    { name: 'ครูเอลซัน ดวงอาทิตย์โหดเหี้ยม', targetType: 'all_enemies', dmg: 2.2, burn: 3, defBreak: 2, armorPierce: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'supernova', color: '#f97316' },
    { name: 'อัตตาเที่ยงวัน เดอะวัน', targetType: 'self', shield: 1.55, buffAtk: 3, buffCounter: 2, gainStack: 2, stackLabel: 'เที่ยงวัน', extraTurn: true, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: เดอะวัน ซุปเปอร์สแลช', targetType: 'all_enemies', dmg: 4.95, consumeStacks: true, detonate: true, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),

  // GUTS: อมตะรอดตาย 1 ครั้ง + ปลดเกราะคลั่งสละเลือดบัฟตัวเอง+สวน (self!) -> สะบั้นอเวจีคลั่ง!
  h_myth_morpheus: makeKit('guts', [
    { name: 'ฟาดดาบยักษ์ ดราก้อนสเลเยอร์', targetType: 'single_enemy', dmg: 1.45, bleed: 2, berserk: 0.7, playstyleTag: 'รอดตาย 1 ครั้ง + ปลดเกราะคลั่งบัฟตัวเอง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#dc2626' },
    { name: 'ปืนใหญ่แขนซ้ายระเบิดเกราะ', targetType: 'single_enemy', dmg: 2.65, stun: 0.75, defBreak: 2, armorPierce: 0.7, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'pierce', color: '#f97316' },
    { name: 'ปลดผนึกเกราะนักรบคลั่ง', targetType: 'self', hpCost: 0.16, buffAtk: 3, buffCrit: 3, buffCounter: 2, extraTurn: true, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'buff', color: '#ef4444' },
    { name: 'ไม้ตายเทพ: สะบั้นอเวจี เบอร์เซิร์กเกอร์', targetType: 'all_enemies', dmg: 4.95, hpCost: 0.12, berserk: 1.25, detonate: true, armorPierce: 0.74, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#dc2626' },
  ]),

  // ---- 3 CORE LEGENDARY (Vegeta, Killua, Asuna) ----
  // VEGETA ULTRA EGO (tank)
  h_drago: makeKit('vegeta', [
    { name: 'ปืนใหญ่กาลิค (Galick Gun)', targetType: 'single_enemy', dmg: 1.35, defBreak: 2, gainStack: 1, stackLabel: 'อัตนิยม', playstyleTag: 'แทงก์ยั่วยุ + เคาน์เตอร์ + ยิ่งเจ็บยิ่งแรง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#a855f7' },
    { name: 'จิตวิญญาณอัตนิยม อัลตร้าอีโก้', targetType: 'all_allies', buffTaunt: 2, buffCounter: 2, shield: 1.95, gainStack: 2, stackLabel: 'อัตนิยม', mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#c084fc' },
    { name: 'บิ๊กแบง แอตแทค ระเบิดพลัง', targetType: 'all_enemies', dmg: 2.0, berserk: 0.85, shieldScale: true, armorPierce: 0.45, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'supernova', color: '#9333ea' },
    { name: 'ไม้ตายตำนาน: ไฟนอลแฟลช ฮาไค', targetType: 'all_enemies', dmg: 3.85, consumeStacks: true, berserk: 0.9, defBreak: 2, shield: 1.35, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#c084fc' },
  ]),

  // KILLUA (assassin — 4/4 SINGLE): นักฆ่าสายฟ้าเดี่ยว 100% แรงตาม SPD + สตันล็อก + เทิร์นเสริม!
  h_noctis: makeKit('killua', [
    { name: 'กรงเล็บนักฆ่าโซลดิ๊ก', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.6, bleed: 2, lifesteal: 0.25, playstyleTag: 'นักฆ่าเดี่ยว 100% · สายฟ้าSPD + สตัน', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'ฝ่ามืออัสนี ไลท์นิ่งปาล์ม', targetType: 'single_enemy', dmg: 2.5, stun: 0.75, gaugeReduce: 30, executeBonus: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'thunder', color: '#67e8f9' },
    { name: 'สายฟ้าฟาด นารุคามิ', targetType: 'single_enemy', dmg: 2.65, hits: 3, stun: 0.8, defBreak: 2, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คามุรุ ก๊อดสปีด', targetType: 'single_enemy', dmg: 4.65, hits: 4, spdScale: 2.2, extraTurn: true, armorPierce: 0.7, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#67e8f9' },
  ]),

  // ASUNA (striker — S1-S3 SINGLE + ULT AoE): นักรบกระบี่แสงรัวเดี่ยว + เทิร์นเสริม -> มาเธอร์สโรซาริโอกวาดสนาม
  h_aurora: makeKit('asuna', [
    { name: 'แทงตรง ลิเนียร์ (Linear)', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, defBreak: 2, playstyleTag: 'นักรบกระบี่แสงรัวเดี่ยว + กวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'เสียงเชียร์อัศวินโลหิต', targetType: 'single_enemy', dmg: 2.2, hits: 3, mark: 2, extraTurn: true, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'pierce', color: '#ef4444' },
    { name: 'สตาร์สแปลช แปดกระบวนท่า', targetType: 'single_enemy', dmg: 2.65, hits: 4, spdScale: 1.4, armorPierce: 0.45, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: มาเธอร์ส โรซาริโอ', targetType: 'all_enemies', dmg: 4.05, hits: 5, spdScale: 1.8, armorPierce: 0.58, bonusCrit: 30, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // ---- 12 EXPANSION LEGENDARY ----
  // NEZUKO (healer)
  h_leg_kagura: makeKit('nezuko', [
    { name: 'ลูกเตะอสูรโลหิต', targetType: 'single_enemy', dmg: 1.25, burn: 2, playstyleTag: 'ซัพล้างดีบัฟ + เติมULTทีม + ชุบอมตะ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'fire_rain', color: '#fb7185' },
    { name: 'เพลิงโลหิตชำระล้าง', targetType: 'all_allies', cleanse: true, heal: 1.9, shield: 1.1, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#f472b6' },
    { name: 'สายเลือดอสูรปลุกใจทีม', targetType: 'all_allies', teamUlt: 22, teamMp: 24, buffAtk: 3, buffCrit: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#fb7185' },
    { name: 'ไม้ตายตำนาน: มนต์อสูรโลหิต ระเบิดเพลิง', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.8, shield: 1.45, buffInvincible: 1, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ff4d8d' },
  ]),

  // GIYU (assassin — 4/4 SINGLE)
  h_leg_ryoma: makeKit('giyu', [
    { name: 'ปราณวารีที่ 1: ผิวน้ำสงบ', targetType: 'single_enemy', dmg: 1.35, atkDown: 2, gaugeReduce: 20, playstyleTag: 'นักฆ่าเดี่ยว 100% · นิ่งสงบสวนกลับ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#38bdf8' },
    { name: 'ปราณวารีที่ 10: มังกรพลิกผัน', targetType: 'single_enemy', dmg: 2.5, hits: 3, armorPierce: 0.58, executeBonus: 0.4, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'ปราณวารีที่ 11: นิ่งสงบ (Dead Calm)', targetType: 'single_enemy', dmg: 2.15, buffInvincible: 1, buffCounter: 2, gaugeReduce: 35, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'blizzard', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คลื่นวารีเสาหลักพิฆาต', targetType: 'single_enemy', dmg: 4.75, hits: 4, spdScale: 1.8, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // FRIEREN (mage — 4/4 AoE): จอมเวทหมู่ 100% เกราะแตกหมู่ + สตันหมู่ + วอลซานเบลหมู่
  h_leg_freya: makeKit('frieren', [
    { name: 'โซลแทรค เวทสังหารพื้นฐาน', targetType: 'all_enemies', dmg: 1.08, defBreak: 2, armorPierce: 0.35, playstyleTag: 'จอมเวทหมู่ 100% · สตัน + ตีตามดีบัฟ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#67e8f9' },
    { name: 'ม่านเวทป้องกันหกเหลี่ยม', targetType: 'all_enemies', dmg: 1.9, buffInvincible: 1, atkDown: 2, gaugeReduce: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'judgment', color: '#ffd166' },
    { name: 'จูดราจิลิม สายฟ้าทำลายล้าง', targetType: 'all_enemies', dmg: 2.15, stun: 0.65, gaugeReduce: 35, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: วอลซานเบล เพลิงจอมเวทพันปี', targetType: 'all_enemies', dmg: 4.0, burn: 3, perDebuff: 0.3, armorPierce: 0.65, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // DENJI (striker — S1-S3 SINGLE + ULT AoE): นักรบเลื่อยยนต์ดูดเลือดดวลเดี่ยว -> ไม้ตายสับกวาดสนาม
  h_leg_lucifer: makeKit('denji', [
    { name: 'สับเลื่อยยนต์คู่คลั่ง', targetType: 'single_enemy', dmg: 1.35, bleed: 2, lifesteal: 0.25, playstyleTag: 'นักรบเลือดไหล/ดูดเลือด + สับกวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#f97316' },
    { name: 'โซ่เลื่อยเกี่ยวฉีกเกราะ', targetType: 'single_enemy', dmg: 2.4, hits: 3, defBreak: 2, lifesteal: 0.3, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ef4444' },
    { name: 'กระชากสายสตาร์ทคลั่งเลือด', targetType: 'single_enemy', dmg: 2.65, hpCost: 0.12, berserk: 0.85, bleed: 3, lifesteal: 0.35, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: ฮีโร่แห่งนรก สับไม่เลี้ยง', targetType: 'all_enemies', dmg: 4.0, hits: 5, detonate: true, lifesteal: 0.4, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),

  // GILGAMESH (striker — S1-S3 SINGLE + ULT AoE): นักรบโซ่ล็อกสตัน+รัวศาสตราเดี่ยว -> เอนูม่าเอลิชกวาดโลกา
  h_leg_apollo: makeKit('gilgamesh', [
    { name: 'ศาสตราคลังสมบัติบาบิโลน', targetType: 'single_enemy', dmg: 1.35, mark: 2, armorPierce: 0.3, playstyleTag: 'นักรบโซ่สตัน + ศาสตรา + กวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'โซ่สวรรค์ เอนคิดูพันธนาการ', targetType: 'single_enemy', dmg: 2.4, stun: 0.85, defBreak: 2, gaugeReduce: 40, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#facc15' },
    { name: 'เกตออฟบาบิโลน ฝนศาสตราทอง', targetType: 'single_enemy', dmg: 2.65, hits: 4, bleed: 2, armorPierce: 0.5, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: เอนูม่า เอลิช ผ่าโลกา', targetType: 'all_enemies', dmg: 4.05, perDebuff: 0.32, gaugeReduce: 30, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // LEVI (assassin — 4/4 SINGLE)
  h_leg_leviathan: makeKit('levi', [
    { name: 'พุ่งฟันสามมิติเฉือนเร็ว', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.6, bleed: 2, playstyleTag: 'นักฆ่าเดี่ยว 100% · เทิร์นเสริม + ปิดฉาก', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'พายุลูกข่างเฉือนท้ายทอย', targetType: 'single_enemy', dmg: 2.55, hits: 3, mark: 2, executeBonus: 0.5, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'คำสั่งถวายหัวใจหน่วยสำรวจ', targetType: 'single_enemy', dmg: 2.15, bleed: 3, extraTurn: true, bonusCrit: 25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'blade_dance', color: '#56e39f' },
    { name: 'ไม้ตายตำนาน: ลูกข่างสายฟ้าพิฆาตไททัน', targetType: 'single_enemy', dmg: 4.85, hits: 5, spdScale: 2.0, detonate: true, armorPierce: 0.72, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // ALL MIGHT (tank)
  h_leg_titus: makeKit('allmight', [
    { name: 'ดีทรอยต์ สแมช', targetType: 'single_enemy', dmg: 1.3, atkDown: 2, gaugeReduce: 25, playstyleTag: 'แทงก์ยั่วยุ + แรงตามโล่ + สตันผลักเกจ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ffd166' },
    { name: 'สัญลักษณ์แห่งสันติภาพ พลัสอัลตร้า', targetType: 'all_allies', buffTaunt: 2, buffCounter: 2, shield: 2.0, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#38bdf8' },
    { name: 'เท็กซัส สแมช คลื่นอัดอากาศ', targetType: 'all_enemies', dmg: 2.0, shieldScale: true, gaugeReduce: 35, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: ยูไนเต็ด สเตทส์ ออฟ สแมช', targetType: 'all_enemies', dmg: 3.7, shieldScale: true, stun: 0.75, shield: 1.75, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),

  // MAKIMA (mage — 4/4 AoE): จอมเวทหมู่ 100% พิษหมู่+ควบคุมสตันหมู่ -> จุดระเบิดหมู่
  h_leg_sylvia: makeKit('makima', [
    { name: 'นิ้วปืนสังหาร แบง! (Bang)', targetType: 'all_enemies', dmg: 1.05, gaugeReduce: 25, armorPierce: 0.35, playstyleTag: 'จอมเวทหมู่ 100% · พิษฆ่าบอส + ควบคุม', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#ef4444' },
    { name: 'โซ่พันธสัญญาบงการจิต', targetType: 'all_enemies', dmg: 1.9, poison: 3, mark: 2, lifesteal: 0.25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#fb7185' },
    { name: 'คำสั่งปีศาจควบคุม', targetType: 'all_enemies', dmg: 2.15, stun: 0.6, defBreak: 2, atkDown: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: พิพากษาพันธสัญญาไร้ทางหนี', targetType: 'all_enemies', dmg: 3.9, detonate: true, perDebuff: 0.35, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#ef4444' },
  ]),

  // RENGOKU (striker — S1-S3 SINGLE + ULT AoE): นักรบเผาไหม้เดี่ยว + เคาน์เตอร์ -> เร็นโงคุกวาดจุดระเบิด
  h_leg_dante: makeKit('rengoku', [
    { name: 'ปราณเพลิงที่ 1: ศิรานุอิ', targetType: 'single_enemy', dmg: 1.35, burn: 2, gainStack: 1, stackLabel: 'เปลวใจ', playstyleTag: 'นักรบเผาไหม้ + เคาน์เตอร์ + กวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ff7b3b' },
    { name: 'ปราณเพลิงที่ 4: คลื่นเพลิงโหม', targetType: 'single_enemy', dmg: 2.35, burn: 3, defBreak: 2, gainStack: 1, stackLabel: 'เปลวใจ', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'fire_rain', color: '#f97316' },
    { name: 'ปราณเพลิงที่ 5: เสือเพลิงคำราม', targetType: 'single_enemy', dmg: 2.55, burn: 3, buffCounter: 2, gainStack: 2, stackLabel: 'เปลวใจ', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#fbbf24' },
    { name: 'ไม้ตายตำนาน: ปราณเพลิงที่ 9 เร็นโงคุ', targetType: 'all_enemies', dmg: 4.05, consumeStacks: true, detonate: true, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),

  // MIKASA (assassin — 4/4 SINGLE)
  h_leg_lilith: makeKit('mikasa', [
    { name: 'เฉือนคมใบมีดแอคเคอร์แมน', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, mark: 2, playstyleTag: 'นักฆ่าเดี่ยว 100% · ประทับตรา + สวนกลับ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'หอกสายฟ้าระเบิดเกราะไททัน', targetType: 'single_enemy', dmg: 2.5, stun: 0.6, defBreak: 2, armorPierce: 0.62, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ffd166' },
    { name: 'คำปฏิญาณผ้าพันคอแดง', targetType: 'single_enemy', dmg: 2.25, hits: 3, buffCounter: 2, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'blade_dance', color: '#ef4444' },
    { name: 'ไม้ตายตำนาน: ระบำดาบคู่แอคเคอร์แมน', targetType: 'single_enemy', dmg: 4.8, hits: 4, spdScale: 1.8, executeBonus: 0.5, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ffd166' },
  ]),

  // EMILIA (healer)
  h_leg_seraph: makeKit('emilia', [
    { name: 'ศรผลึกน้ำแข็ง ฮูม่า', targetType: 'single_enemy', dmg: 1.2, stun: 0.45, gaugeReduce: 20, playstyleTag: 'ซัพแช่แข็ง + ล้างดีบัฟ + ดึงเกจทีม', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'อ้อมกอดภูตน้ำแข็งเงิน', targetType: 'all_allies', cleanse: true, heal: 1.9, shield: 1.15, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#a855f7' },
    { name: 'คำอวยพรแพ็คและบุปผาเหมันต์', targetType: 'all_allies', teamGauge: 30, teamMp: 24, buffAtk: 3, buffCrit: 3, buffSpd: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: แอ็บโซลูท ซีโร่ ฟื้นชีพ', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.85, shield: 1.55, buffInvincible: 1, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#67e8f9' },
  ]),

  // GOKU ULTRA INSTINCT (striker — S1-S3 SINGLE + ULT AoE): นักรบหลบหลีกเคาน์เตอร์เดี่ยว -> คาเมฮาเมฮ่ากวาดสนาม
  h_leg_bjorn: makeKit('goku', [
    { name: 'หมัดอัตนิยมไร้ช่องโหว่', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, gainStack: 1, stackLabel: 'อัตนิยม', playstyleTag: 'นักรบหลบหลีกอมตะ + เคาน์เตอร์ + กวาด ULT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#e0f2fe' },
    { name: 'คลื่นเต่าสะท้านฟ้า คาเมฮาเมฮ่า', targetType: 'single_enemy', dmg: 2.45, hits: 3, armorPierce: 0.6, gainStack: 1, stackLabel: 'อัตนิยม', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'divine_beam', color: '#38bdf8' },
    { name: 'จิตวิญญาณอวตาร อัลตร้าอินสติงต์', targetType: 'single_enemy', dmg: 2.55, buffInvincible: 1, buffCounter: 2, gainStack: 2, stackLabel: 'อัตนิยม', mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: อัลตร้า คาเมฮาเมฮ่า', targetType: 'all_enemies', dmg: 4.05, consumeStacks: true, defBreak: 2, gaugeReduce: 35, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#e0f2fe' },
  ]),

  // ======================== 10 GOD / DEITY-TIER HEROES (3 SECRET + 7 MYTHIC) ========================

  // ULTIMATE MADOKA (SECRET Protector — เทพีคุ้มครอง: โล่+เกราะ DEF+45% + ชุบชีวิต + อมตะทีม 2T)
  h_sec_madoka: makeKit('madoka', [
    { name: 'ศรแสงแห่งความหวัง', targetType: 'single_enemy', dmg: 1.35, gaugeReduce: 25, teamMp: 12, playstyleTag: 'เทพีคุ้มครอง · โล่+เกราะ DEF+45% + ชุบชีวิตอมตะ 2T', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 30, vfx: 'judgment', color: '#f9a8d4' },
    { name: 'กฎแห่งวัฏจักรชำระล้าง', targetType: 'all_allies', cleanse: true, heal: 2.35, shield: 1.7, buffDef: 3, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'heal', color: '#fbcfe8' },
    { name: 'ธนูอวยพรแห่งนิรันดร์', targetType: 'all_allies', shield: 1.5, buffDef: 3, teamGauge: 35, teamUlt: 30, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'shield', color: '#ffd166' },
    { name: 'ไม้ตายเทพเจ้า: คำอธิษฐานเหนือกาลเวลา', targetType: 'all_allies', revive: true, cleanse: true, heal: 3.6, shield: 2.2, buffDef: 3, buffInvincible: 2, mpCost: 0, mpGain: 28, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#f472b6' },
  ]),

  // LORD BEERUS (SECRET Destroyer — ผสมลบเดี่ยว 80% เจาะเกราะ + กวาดหมู่ + ลบสสาร <22% HP)
  h_sec_beerus: makeKit('beerus', [
    { name: 'ดีดนิ้วทำลายล้าง', targetType: 'single_enemy', dmg: 1.4, defBreak: 2, gainStack: 1, stackLabel: 'ฮาไค', playstyleTag: 'เทพทำลายล้าง · ลบสสาร <22% HP + เจาะเกราะเดี่ยว/หมู่', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'void_hole', color: '#c084fc' },
    { name: 'ทรงกลมพลังทำลายล้าง ฮาไค', targetType: 'single_enemy', dmg: 3.1, armorPierce: 0.8, mark: 2, gainStack: 2, stackLabel: 'ฮาไค', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'void_hole', color: '#a855f7' },
    { name: 'พิโรธแห่งเทพเจ้าจักรวาลที่เจ็ด', targetType: 'all_enemies', dmg: 2.35, hits: 3, burn: 2, gaugeReduce: 30, gainStack: 2, stackLabel: 'ฮาไค', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'judgment', color: '#e879f9' },
    { name: 'ไม้ตายเทพเจ้า: มหาฮาไค ลบสสารจักรวาล', targetType: 'all_enemies', dmg: 4.55, consumeStacks: true, executeBonus: 0.55, armorPierce: 0.85, defBreak: 3, stun: 0.45, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#d946ef' },
  ]),

  // SHINRABANSHOMAN (SECRET Speedster — บัฟตัวเองความเร็วแสง S3 + คริแล้วดึงเกจ +25% + เผาหมู่)
  h_sec_shinra: makeKit('shinra', [
    { name: 'ลูกเตะความเร็วแสง อะโดลล่า', targetType: 'single_enemy', dmg: 1.38, spdScale: 1.6, burn: 2, gainStack: 1, stackLabel: 'อะโดลล่า', playstyleTag: 'ความเร็วแสง · คริแล้วดึงเกจ +25% + บัฟตัวเอง', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'fire_rain', color: '#fb923c' },
    { name: 'ปีกสุริยันผลาญมิติ', targetType: 'all_enemies', dmg: 2.15, hits: 2, burn: 3, detonate: true, gainStack: 2, stackLabel: 'อะโดลล่า', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'dragon_breath', color: '#f97316' },
    { name: 'เร่งเวลาเหนือกฎฟิสิกส์', targetType: 'self', buffSpd: 3, buffCrit: 3, extraTurn: true, gainStack: 2, stackLabel: 'อะโดลล่า', mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'buff', color: '#fde047' },
    { name: 'ไม้ตายเทพเจ้า: ปฐมกาลเพลิงสร้างโลก บันโชแมน', targetType: 'all_enemies', dmg: 4.45, hits: 4, consumeStacks: true, detonate: true, burn: 3, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#fbbf24' },
  ]),

  // WHIS (MYTHIC Speed/ULT Battery Buffer — เทวดาเร่งเกจ+บัฟความเร็ว+เติม ULT สูงสุด)
  h_myth_whis: makeKit('whis', [
    { name: 'คทาเทวดาสกัดจุด', targetType: 'single_enemy', dmg: 1.25, stun: 0.55, gaugeReduce: 30, playstyleTag: 'บัฟ SPD/เกจ/ULT สูงสุด · ดึงเกจ 50% + เติม ULT 40%', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 30, vfx: 'judgment', color: '#7dd3fc' },
    { name: 'ย้อนเวลากาลจักรวาล 3 นาที', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.0, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'heal', color: '#38bdf8' },
    { name: 'ฝึกฝนอัตนิยมสมบูรณ์แบบ', targetType: 'all_allies', teamGauge: 45, teamMp: 30, buffSpd: 3, buffCrit: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#bae6fd' },
    { name: 'ไม้ตายเทพ: เทวบัญชาเหนือห้วงเวลา', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.8, teamGauge: 50, teamUlt: 40, buffSpd: 3, mpCost: 0, mpGain: 26, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#7dd3fc' },
  ]),

  // AQUA (MYTHIC Hyper-Offense War Buffer — สายบัฟโจมตี+คริ+เกราะครบ 4 ค่าให้ทั้งทีม!)
  h_myth_aqua: makeKit('aqua', [
    { name: 'หมัดเทพี ก๊อดโบลว์', targetType: 'single_enemy', dmg: 1.25, defBreak: 2, atkDown: 2, playstyleTag: 'สายบัฟโจมตี/คริ/เกราะเต็มสูบ + ชำระล้าง', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 28, vfx: 'blizzard', color: '#38bdf8' },
    { name: 'เซเคร็ด เทิร์น อันเดด ชำระล้าง', targetType: 'all_allies', cleanse: true, heal: 2.1, teamMp: 28, buffDef: 2, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#67e8f9' },
    { name: 'พรเทพีแห่งวารีสวรรค์', targetType: 'all_allies', buffAtk: 3, buffCrit: 3, buffSpd: 3, buffDef: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#0ea5e9' },
    { name: 'ไม้ตายเทพ: เซเคร็ด เรเซอร์เรกชัน มหาวารี', targetType: 'all_allies', revive: true, cleanse: true, heal: 3.35, buffAtk: 3, buffCrit: 3, teamUlt: 25, mpCost: 0, mpGain: 26, ultCost: 100, ultGain: 0, vfx: 'blizzard', color: '#38bdf8' },
  ]),

  // SAITAMA (MYTHIC tank — แทงก์อมตะยั่วยุ + สวนหมัดแรงตามค่าโล่ + หมัดซีเรียสเจาะเกราะ 80%)
  h_myth_saitama: makeKit('saitama', [
    { name: 'หมัดธรรมดาต่อเนื่อง', targetType: 'single_enemy', dmg: 1.45, shieldScale: true, atkDown: 2, playstyleTag: 'แทงก์อมตะไร้รอยขีดข่วน · ยั่วยุ + สวนหมัดแรงตามค่าโล่', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#fde047' },
    { name: 'ยืนรับการโจมตีหน้าตาย', targetType: 'all_allies', shield: 2.05, buffTaunt: 3, buffCounter: 3, buffInvincible: 1, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'shield', color: '#facc15' },
    { name: 'หมัดจริงจังสะเทือนพสุธา', targetType: 'all_enemies', dmg: 2.05, shieldScale: true, stun: 0.65, atkDown: 2, gaugeReduce: 35, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#ef4444' },
    { name: 'ไม้ตายเทพ: หมัดซีเรียสผ่าเมฆา', targetType: 'all_enemies', dmg: 3.35, shieldScale: true, armorPierce: 0.8, stun: 0.75, shield: 1.6, buffCounter: 2, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#fde047' },
  ]),

  // AINZ OOAL GOWN (MYTHIC mage — 4/4 ALL_ENEMIES: พิษ/เผา/เลือดไหล + จุดระเบิด + พิพากษาความตาย)
  h_myth_ainz: makeKit('ainz', [
    { name: 'กราสป์ ฮาร์ต บีบหัวใจหมู่', targetType: 'all_enemies', dmg: 1.08, poison: 2, atkDown: 2, gainStack: 1, stackLabel: 'ความตาย', playstyleTag: 'จอมเวทอภิมหาเวท AoE 100% · พิษ/เผา/เลือดไหล + จุดระเบิด', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'void_hole', color: '#a855f7' },
    { name: 'ฟอลเลน ดาวน์ มหาเวทระดับสิบ', targetType: 'all_enemies', dmg: 2.15, hits: 2, burn: 2, defBreak: 2, gainStack: 2, stackLabel: 'ความตาย', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'divine_beam', color: '#fbbf24' },
    { name: 'อัญเชิญลูกแกะทมิฬแห่งความมืด', targetType: 'all_enemies', dmg: 2.0, poison: 3, bleed: 2, detonate: true, gaugeReduce: 25, gainStack: 2, stackLabel: 'ความตาย', mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#7e22ce' },
    { name: 'ไม้ตายเทพ: เป้าหมายแห่งทุกชีวิตคือความตาย', targetType: 'all_enemies', dmg: 4.1, consumeStacks: true, perDebuff: 0.28, detonate: true, armorPierce: 0.72, stun: 0.5, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#fbbf24' },
  ]),

  // YUNO SPIRIT DIVE (MYTHIC mage — 4/4 ALL_ENEMIES: จอมเวทวายุความเร็วสูง ผลักเกจ + เจาะเกราะ)
  h_myth_yuno: makeKit('yuno', [
    { name: 'คมหอกสายลม เซเฟอร์', targetType: 'all_enemies', dmg: 1.1, spdScale: 1.5, gainStack: 1, stackLabel: 'ภูตลม', playstyleTag: 'จอมเวทวายุความเร็วสูง AoE 100% · ผลักเกจ + เจาะเกราะ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'thunder', color: '#4ade80' },
    { name: 'พายุขวานวายุ สปิริต ออฟ โบเรียส', targetType: 'all_enemies', dmg: 2.15, hits: 3, defBreak: 2, spdScale: 1.6, gainStack: 2, stackLabel: 'ภูตลม', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#22c55e' },
    { name: 'ดาราจักรสี่ใบโคลเวอร์กวาดนภา', targetType: 'all_enemies', dmg: 2.1, gaugeReduce: 35, mark: 2, armorPierce: 0.58, gainStack: 2, stackLabel: 'ภูตลม', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'judgment', color: '#86efac' },
    { name: 'ไม้ตายเทพ: เซนต์ สปิริต ออฟ โบเรียส', targetType: 'all_enemies', dmg: 4.15, hits: 4, consumeStacks: true, spdScale: 1.8, armorPierce: 0.7, gaugeReduce: 40, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#4ade80' },
  ]),

  // ASTA DEVIL UNION (MYTHIC tank — แทงก์แอนตี้เมจิก: ยั่วยุ + อมตะ + สวนกลับ + เกราะแตกหมู่)
  h_myth_asta: makeKit('asta', [
    { name: 'ฟาดดาบทำลายเวท เดม่อนสเลเยอร์', targetType: 'single_enemy', dmg: 1.4, shieldScale: true, defBreak: 2, atkDown: 2, playstyleTag: 'แทงก์แอนตี้เมจิก · ยั่วยุ + อมตะ + สวนกลับเจาะเกราะ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#ef4444' },
    { name: 'เกราะปีศาจยูเนียน ลบล้างมนตรา', targetType: 'all_allies', shield: 1.95, buffTaunt: 3, buffCounter: 3, buffInvincible: 1, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'shield', color: '#dc2626' },
    { name: 'คลื่นแอนตี้เมจิก แบล็คเฮอริเคน', targetType: 'all_enemies', dmg: 1.95, shieldScale: true, atkDown: 2, gaugeReduce: 30, stun: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#991b1b' },
    { name: 'ไม้ตายเทพ: อินฟินิท สแลช อีควิน็อกซ์', targetType: 'all_enemies', dmg: 3.2, shieldScale: true, armorPierce: 0.78, defBreak: 3, shield: 1.55, buffTaunt: 2, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),

  // MEREOLEONA VERMILLION (MYTHIC striker — S1-S3 SINGLE + ULT AoE: นักรบคลั่งหมัดเพลิง 5 ฮิต)
  h_myth_mereo: makeKit('mereo', [
    { name: 'หมัดราชสีห์เพลิง คาลิดัส บราเคียม', targetType: 'single_enemy', dmg: 1.42, hits: 2, burn: 2, gainStack: 1, stackLabel: 'ราชสีห์เพลิง', playstyleTag: 'นักรบคลั่งหมัดเพลิง · เผาไหม้ + เคาน์เตอร์ + เทิร์นเสริม -> ULT หมู่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'fire_rain', color: '#f97316' },
    { name: 'หมัดอัคคีทะลวงเกราะ ซีโร่', targetType: 'single_enemy', dmg: 2.55, hits: 4, burn: 3, detonate: true, armorPierce: 0.58, gainStack: 2, stackLabel: 'ราชสีห์เพลิง', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#ef4444' },
    { name: 'จิตวิญญาณเพลิงอมตะ เฮลไฟร์ อินคาร์เนต', targetType: 'single_enemy', dmg: 2.3, berserk: 0.65, buffCounter: 2, lifesteal: 0.3, extraTurn: true, gainStack: 2, stackLabel: 'ราชสีห์เพลิง', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'fire_rain', color: '#fbbf24' },
    { name: 'ไม้ตายเทพ: เพอร์กาทอรี คาลิดัส บราเคียม', targetType: 'all_enemies', dmg: 4.15, hits: 5, consumeStacks: true, detonate: true, berserk: 0.55, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#f97316' },
  ]),
};

// ============================================================================
// 2. UNIQUE CHARACTER-THEMED SKILL SETS FOR ALL 64 FANTASY ANIME RPG HEROES!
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
 * Returns a 100% unique 4-skill kit with STRICT ROLE TARGETING & IDENTITY for EVERY hero!
 * - assassin (นักฆ่า): 4/4 single_enemy (Boss killer!)
 * - mage (จอมเวท): 4/4 all_enemies (Wave clear & AoE CC!)
 * - striker (นักรบ): S1-S3 single_enemy Bruiser + ULT all_enemies Cleave!
 * - tank (แทงก์): Shield / Taunt / Counter / Invincible / ATK Down / Stun!
 * - healer (ฮีล/ซัพ): Exclusive Team Heal / Revive / Cleanse / Team Buffs / Battery!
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
  const arch = h % 3;

  // ---- TANK (Fortress DEF/Shield Buffer vs Counter Duelist vs CC Warden) ----
  if (role === 'tank') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.15, buffTaunt: 1, atkDown: 2, playstyleTag: 'แทงก์บัฟโล่+เกราะทีม DEF+45% + ฟาดตามค่าโล่', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
        { name: names[1], targetType: 'all_allies', shield: 1.85, buffDef: 3, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'shield', color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.7, shieldScale: true, defBreak: 2, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.85).toFixed(2)), shieldScale: true, shield: 1.7, buffDef: 2, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.15, atkDown: 2, playstyleTag: 'แทงก์ปลุกขวัญทีม ATK/DEF + เคาน์เตอร์', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
        { name: names[1], targetType: 'all_allies', shield: 1.65, buffAtk: 2, buffDef: 2, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'buff', color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.7, atkDown: 2, burn: element === 'fire' ? 2 : undefined, bleed: element !== 'fire' ? 2 : undefined, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.88).toFixed(2)), buffCounter: 2, buffInvincible: 1, shield: 1.45, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.15, gaugeReduce: 20, playstyleTag: 'แทงก์คุมเกม + กางเกราะ + สตันผลักเกจ', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'all_allies', shield: 1.75, buffDef: 3, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'shield', color: ev.color },
      { name: names[2], targetType: 'all_enemies', dmg: 1.65, stun: 0.55, gaugeReduce: 30, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.85).toFixed(2)), stun: 0.7, shield: 1.55, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }

  // ---- HEALER / BUFFER (3 distinct Support/Buffer archetypes!) ----
  if (role === 'healer') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.1, atkDown: 2, playstyleTag: 'สายบัฟโจมตี/ความเร็วทีม + เร่งเกจ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_allies', heal: 1.7, cleanse: true, shield: 0.85, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#56e39f' },
        { name: names[2], targetType: 'all_allies', teamGauge: 32, buffSpd: 3, buffAtk: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
        { name: names[3], targetType: 'all_allies', revive: true, cleanse: true, heal: Number((ultM * 0.68).toFixed(2)), teamGauge: 25, buffAtk: 3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.1, defBreak: 2, playstyleTag: 'สายบัฟคริ/โจมตี + แบตเตอรี่เติม MP/ULT', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_allies', heal: 1.6, teamMp: 24, mpCost: 26, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#56e39f' },
        { name: names[2], targetType: 'all_allies', teamUlt: 24, buffAtk: 3, buffCrit: 3, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
        { name: names[3], targetType: 'all_allies', revive: true, heal: Number((ultM * 0.62).toFixed(2)), teamUlt: 25, teamMp: 25, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.1, stun: 0.35, playstyleTag: 'สายบัฟโล่+เกราะ DEF+45% + อมตะทีม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
      { name: names[1], targetType: 'all_allies', heal: 1.55, shield: 1.45, buffDef: 3, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#56e39f' },
      { name: names[2], targetType: 'all_allies', buffInvincible: 1, cleanse: true, buffDef: 3, teamMp: 18, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
      { name: names[3], targetType: 'all_allies', revive: true, heal: Number((ultM * 0.68).toFixed(2)), shield: 1.65, buffDef: 3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
    ]);
  }

  // ---- ASSASSIN (3 distinct builds: Self-Focus Duelist / Poison-Bleed Detonator / Hybrid Finisher) ----
  if (role === 'assassin') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.25, spdScale: 1.4, bonusCrit: 15, playstyleTag: 'นักฆ่าบัฟตัวเองเร่งสปีด+คริ · ปิดบอส 4 ฮิต', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
        { name: names[1], targetType: 'single_enemy', dmg: 2.35, hits: 3, spdScale: 1.5, executeBonus: 0.4, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
        { name: names[2], targetType: 'self', buffSpd: 3, buffCrit: 3, extraTurn: true, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'buff', color: ev.color },
        { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.24).toFixed(2)), hits: 4, spdScale: 1.8, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.25, bleed: 2, poison: element === 'shadow' ? 2 : undefined, playstyleTag: 'นักฆ่าวางพิษหมู่ + จุดระเบิดปิดบอสเดี่ยว', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
        { name: names[1], targetType: 'all_enemies', dmg: 1.75, bleed: 2, poison: 2, armorPierce: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
        { name: names[2], targetType: 'single_enemy', dmg: 2.45, hits: 3, bleed: 2, poison: 2, lifesteal: 0.25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'assassinate', color: ev.color },
        { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.25).toFixed(2)), detonate: true, lifesteal: 0.3, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.25, mark: 2, bonusCrit: 18, playstyleTag: 'นักฆ่าประทับตรา + เจาะเกราะ + กวาดปิดฉาก', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.45, perDebuff: 0.25, executeBonus: 0.5, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
      { name: names[2], targetType: 'single_enemy', dmg: 2.2, defBreak: 2, gaugeReduce: 30, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.05).toFixed(2)), bonusCrit: 45, executeBonus: 0.55, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
    ]);
  }

  // ---- MAGE (3 distinct builds: DoT Detonator / Freeze CC Controller / Self-Empower Arcanist) ----
  if (role === 'mage') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.2, burn: element === 'fire' || element === 'light' ? 2 : undefined, poison: element === 'shadow' || element === 'ice' || element === 'storm' ? 2 : undefined, playstyleTag: 'จอมเวทวางสถานะหมู่ + จุดระเบิด DoT', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_enemies', dmg: 1.65, burn: 3, defBreak: 2, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.95, poison: 3, mark: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: ev.ult, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: ultM, detonate: true, perDebuff: 0.22, armorPierce: 0.6, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.18, gaugeReduce: 22, playstyleTag: 'จอมเวทแช่แข็ง + ผลักเกจ + เจาะเดี่ยว', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_enemies', dmg: 1.65, stun: 0.55, gaugeReduce: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
        { name: names[2], targetType: 'single_enemy', dmg: 2.6, defBreak: 2, atkDown: 2, stun: 0.75, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: ev.ult, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: ultM, stun: 0.7, gaugeReduce: 35, armorPierce: 0.62, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.2, gainStack: 1, stackLabel: 'มนตรา', playstyleTag: 'จอมเวทบัฟตัวเอง+สะสมมนตรา -> ระเบิดหมู่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
      { name: names[1], targetType: 'all_enemies', dmg: 1.75, hits: 3, gainStack: 1, stackLabel: 'มนตรา', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
      { name: names[2], targetType: 'self', buffAtk: 3, buffCrit: 3, shield: 1.1, gainStack: 2, stackLabel: 'มนตรา', extraTurn: true, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'buff', color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: ultM, consumeStacks: true, bonusCrit: 30, armorPierce: 0.65, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }

  // ---- STRIKER / WARRIOR (3 distinct builds: Self-Berserker / Warlord Team ATK Buffer / Stack Cleaver) ----
  if (arch === 0) {
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.25, berserk: 0.6, lifesteal: 0.2, playstyleTag: 'นักรบคลั่งบัฟตัวเอง+สวนกลับ · ยิ่งเจ็บยิ่งแรง', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.35, hpCost: 0.1, berserk: 0.85, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[2], targetType: 'self', hpCost: 0.1, buffAtk: 3, buffCounter: 2, shield: 1.15, extraTurn: true, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.02).toFixed(2)), hpCost: 0.1, berserk: 1.0, lifesteal: 0.3, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }
  if (arch === 1) {
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.22, defBreak: 2, playstyleTag: 'นักรบแม่ทัพ · บัฟ ATK+CRIT ทีม + กวาด ULT', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.25, hits: 3, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[2], targetType: 'all_allies', buffAtk: 3, buffCrit: 2, shield: 0.9, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.02).toFixed(2)), hits: 4, defBreak: 2, bonusCrit: 35, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }
  return makeKit(id, [
    { name: names[0], targetType: 'single_enemy', dmg: 1.22, gainStack: 1, stackLabel: 'จิตนักรบ', playstyleTag: 'นักรบสะสมพลัง + ฟาดหมู่ + ปิดบอสเดี่ยว', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
    { name: names[1], targetType: 'all_enemies', dmg: 1.8, mark: 2, gainStack: 1, stackLabel: 'จิตนักรบ', armorPierce: 0.45, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
    { name: names[2], targetType: 'single_enemy', dmg: 2.45, gaugeReduce: 25, gainStack: 2, stackLabel: 'จิตนักรบ', lifesteal: 0.22, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
    { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.18).toFixed(2)), consumeStacks: true, bonusCrit: 35, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
  ]);
}
