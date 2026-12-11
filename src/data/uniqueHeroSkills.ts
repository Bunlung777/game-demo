import type { HeroElement, HeroRole, Rarity, SkillDef, SkillVfxType } from '../types/game';

interface SkillSeed {
  name: string;
  targetType: 'single_enemy' | 'all_enemies' | 'all_allies';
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
  if (s.revive) parts.push('ชุบชีวิตเพื่อน');
  if (s.cleanse) parts.push('ล้างดีบัฟทีม');
  if (s.heal) parts.push(`ฮีลทีม ${Math.round(s.heal * 100)}%`);
  if (s.shield) parts.push(`โล่ทีม ${Math.round(s.shield * 100)}%`);
  if (s.teamGauge) parts.push(`ดึงเกจทีม +${s.teamGauge}%`);
  if (s.teamUlt) parts.push(`ULTทีม +${s.teamUlt}%`);
  if (s.teamMp) parts.push(`MPทีม +${s.teamMp}`);
  if (s.buffInvincible) parts.push(s.targetType === 'all_allies' ? `อมตะทีม ${s.buffInvincible}T` : `อมตะตัวเอง ${s.buffInvincible}T`);
  if (s.buffCounter) parts.push(s.targetType === 'all_allies' ? `เคาน์เตอร์ทีม ${s.buffCounter}T` : `เคาน์เตอร์ตัวเอง ${s.buffCounter}T`);
  if (s.buffTaunt) parts.push(`ยั่วยุ ${s.buffTaunt}T`);
  if (s.buffSpd) parts.push(`SPDทีม +30%`);
  if (s.buffAtk) parts.push(`ATKทีม +30%`);
  if (s.buffCrit) parts.push(`CRITทีม +20%`);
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
// 1. BESPOKE 4-SKILL KITS WITH STRICT ROLE IDENTITY FOR ALL 30 ICONIC ANIME HEROES!
//    - striker / assassin / mage: PURE OFFENSE & ENEMY CONTROL (Zero team heals/buffs/shields!)
//    - tank: SHIELD / TAUNT / COUNTER / ATK-DOWN / STUN / SHIELD-SLAM (Zero team ATK/CRIT/Heal!)
//    - healer: EXCLUSIVE TEAM HEAL / REVIVE / CLEANSE / TEAM BUFFS / GAUGE-MP-ULT BATTERY!
// ============================================================================
export const BESPOKE_HERO_SKILLS: Record<string, SkillDef[]> = {
  // ---- 5 SECRET (0.05% UR+) ----
  // GOJO (mage): คุมสนามผลักเกจ+สตัน + สะสมไสยเวท -> ระเบิด Hollow Purple
  h_sec_aether: makeKit('gojo', [
    { name: 'มุเก็น: แรงผลักไร้ขีดจำกัด', targetType: 'single_enemy', dmg: 1.45, armorPierce: 0.35, gaugeReduce: 20, gainStack: 1, stackLabel: 'ไสยเวท', playstyleTag: 'จอมเวทคุมสนาม + ผลักเกจ + สแต็กนุ๊ก', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 30, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'ไสยเวทหมุนตาม: อาโอะ (Blue)', targetType: 'all_enemies', dmg: 2.3, defBreak: 2, gaugeReduce: 35, gainStack: 1, stackLabel: 'ไสยเวท', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'void_hole', color: '#38bdf8' },
    { name: 'ไสยเวทย้อนกลับ: อากะ (Red)', targetType: 'all_enemies', dmg: 2.75, stun: 0.65, bonusCrit: 25, gainStack: 2, stackLabel: 'ไสยเวท', mpCost: 38, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'supernova', color: '#ef4444' },
    { name: 'ไม้ตายลับ: ม่วงกลวง ฮอลโลว์เพอร์เพิล', targetType: 'all_enemies', dmg: 5.65, consumeStacks: true, perDebuff: 0.25, armorPierce: 0.75, bonusCrit: 40, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#a855f7' },
  ]),

  // ITACHI (assassin): นักฆ่าเนตรลวงตา ประทับตรา + เผาไหม้อามาเทราสึ + ซึคุโยมิสตัน -> สุซาโนะโอจุดระเบิดไฟ
  h_sec_nyx: makeKit('itachi', [
    { name: 'คาถาดาวกระจายอีกาเงา', targetType: 'single_enemy', dmg: 1.4, hits: 3, mark: 2, bonusCrit: 20, playstyleTag: 'นักฆ่าวางไฟอามาเทราสึ + สตันจุดระเบิด', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#ef4444' },
    { name: 'เพลิงทมิฬ อามาเทราสึ', targetType: 'single_enemy', dmg: 2.85, burn: 3, defBreak: 2, armorPierce: 0.6, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'fire_rain', color: '#dc2626' },
    { name: 'อ่านจันทรา ซึคุโยมิ', targetType: 'single_enemy', dmg: 2.35, stun: 0.85, mark: 2, atkDown: 2, gaugeReduce: 35, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#c084fc' },
    { name: 'ไม้ตายลับ: ดาบโทสึกะ สุซาโนะโอ', targetType: 'single_enemy', dmg: 6.5, detonate: true, perDebuff: 0.3, armorPierce: 0.75, lifesteal: 0.35, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff4d4d' },
  ]),

  // NARUTO (striker): ดาเมจรัวร่างแยก + เจาะเกราะ + ผลาญจักระเก้าหางผลักเกจศัตรู
  h_sec_ignis: makeKit('naruto', [
    { name: 'กระสุนวงจักร (Rasengan)', targetType: 'single_enemy', dmg: 1.45, defBreak: 2, gainStack: 1, stackLabel: 'จักระเก้าหาง', playstyleTag: 'ดาเมจรัวร่างแยก + สแต็กจักระเก้าหาง', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'pierce', color: '#38bdf8' },
    { name: 'แยกเงาพันร่างรุมทะลวง', targetType: 'all_enemies', dmg: 2.35, hits: 4, bonusCrit: 20, gainStack: 1, stackLabel: 'จักระเก้าหาง', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'slash', color: '#f97316' },
    { name: 'ดาวกระจายวงจักรเก้าหาง', targetType: 'all_enemies', dmg: 2.75, hits: 3, armorPierce: 0.55, lifesteal: 0.25, gainStack: 2, stackLabel: 'จักระเก้าหาง', mpCost: 38, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'dragon_breath', color: '#fb923c' },
    { name: 'ไม้ตายลับ: บาเรียน ราเซ็นชูริเคน', targetType: 'all_enemies', dmg: 5.65, consumeStacks: true, gaugeReduce: 40, atkDown: 2, armorPierce: 0.7, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ff6b1a' },
  ]),

  // LUFFY GEAR 5 (striker): ดาเมจป่วนเทิร์น รัวหมัดยางยืด + จับสายฟ้าสตัน + หมัดยักษ์บาจแรงกัน
  h_sec_glacia: makeKit('luffy', [
    { name: 'หมัดยางยืด เจ็ตพิสทอล', targetType: 'single_enemy', dmg: 1.45, hits: 3, gainStack: 1, stackLabel: 'จังหวะนิกะ', playstyleTag: 'ดาเมจป่วนเทิร์น + สตันสายฟ้า + หมัดยักษ์', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ffd166' },
    { name: 'เกียร์ 5: จับสายฟ้าฟาดพิภพ', targetType: 'all_enemies', dmg: 2.4, stun: 0.7, gaugeReduce: 30, gainStack: 2, stackLabel: 'จังหวะนิกะ', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'thunder', color: '#fde047' },
    { name: 'กลองแห่งการปลดปล่อย นิกะ', targetType: 'all_enemies', dmg: 2.55, defBreak: 2, gaugeReduce: 35, extraTurn: true, gainStack: 1, stackLabel: 'จังหวะนิกะ', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'supernova', color: '#ffd166' },
    { name: 'ไม้ตายลับ: บาจแรงกัน หมัดเทพสุริยัน', targetType: 'all_enemies', dmg: 5.75, consumeStacks: true, defBreak: 2, stun: 0.85, armorPierce: 0.72, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // ICHIGO (striker): ดาเมจสละเลือดคลั่ง (Berserk) + เทิร์นเสริม -> ผ่าจอมุเก็ทสึ
  h_sec_zeus: makeKit('ichigo', [
    { name: 'เก็ทสึกะ เท็นโช คลื่นจันทรา', targetType: 'single_enemy', dmg: 1.45, bleed: 2, gainStack: 1, stackLabel: 'พลังฮอลโลว์', playstyleTag: 'ดาเมจแลกเลือดคลั่ง + เทิร์นเสริม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เท็นสะ ซันเงสึ ฟันพริบตา', targetType: 'single_enemy', dmg: 2.55, spdScale: 1.8, extraTurn: true, gainStack: 1, stackLabel: 'พลังฮอลโลว์', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ff2e63' },
    { name: 'ซีโร่ทมิฬ แห่งฮอลโลว์สมบูรณ์', targetType: 'all_enemies', dmg: 2.65, hpCost: 0.12, berserk: 0.9, lifesteal: 0.35, gainStack: 2, stackLabel: 'พลังฮอลโลว์', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 38, vfx: 'void_hole', color: '#dc2626' },
    { name: 'ไม้ตายลับ: มุเก็ทสึ จันทราดับสูญ', targetType: 'all_enemies', dmg: 5.8, hpCost: 0.15, consumeStacks: true, berserk: 1.1, armorPierce: 0.8, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ff2e63' },
  ]),

  // ---- 3 CORE MYTHIC (Zoro, Tanjiro, Sasuke) ----
  // ZORO (striker): ดาเมจสามดาบ เลือดไหล + ตั้งท่าเคาน์เตอร์ตัวเอง -> อาชูร่า 5 ฮิตจุดระเบิด
  h_chronos: makeKit('zoro', [
    { name: 'วิชาสามดาบ: โอนิกิริ', targetType: 'single_enemy', dmg: 1.45, bleed: 2, gainStack: 1, stackLabel: 'ฮาคิราชันย์', playstyleTag: 'ดาเมจเลือดไหล + เคาน์เตอร์ตัวเอง + รัวฮิต', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'slash', color: '#4ade80' },
    { name: 'พายุมังกรสามดาบ ทัตสึมากิ', targetType: 'all_enemies', dmg: 2.2, hits: 3, defBreak: 2, gainStack: 1, stackLabel: 'ฮาคิราชันย์', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#22c55e' },
    { name: 'ปลุกฮาคิราชันย์ ดาบเอ็นมะ', targetType: 'all_enemies', dmg: 2.35, bleed: 3, buffCounter: 2, gainStack: 2, stackLabel: 'ฮาคิราชันย์', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#4ade80' },
    { name: 'ไม้ตายเทพ: เก้าดาบอาชูร่า สะบั้นนรก', targetType: 'all_enemies', dmg: 4.85, hits: 5, consumeStacks: true, detonate: true, armorPierce: 0.68, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#22c55e' },
  ]),

  // TANJIRO (striker): ดาเมจสลับปราณวารี (เกราะแตก) + ปราณตะวัน (เผาไหม้ + จุดระเบิดไฟ)
  h_phoenixia: makeKit('tanjiro', [
    { name: 'ปราณวารี: กงล้อวารี', targetType: 'single_enemy', dmg: 1.4, defBreak: 2, gainStack: 1, stackLabel: 'ปราณตะวัน', playstyleTag: 'ดาเมจสลับปราณ + เผาไหม้ + จุดระเบิดไฟ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#38bdf8' },
    { name: 'ฮิโนคามิ: วงล้อเพลิงตะวัน', targetType: 'all_enemies', dmg: 2.25, burn: 3, gainStack: 2, stackLabel: 'ปราณตะวัน', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ff7b3b' },
    { name: 'เปลวใจนักล่าอสูรฟื้นพลัง', targetType: 'single_enemy', dmg: 2.65, hits: 3, burn: 2, lifesteal: 0.35, gainStack: 2, stackLabel: 'ปราณตะวัน', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: ฮิโนคามิ คางุระ สิบสามท่า', targetType: 'all_enemies', dmg: 4.85, hits: 4, detonate: true, consumeStacks: true, armorPierce: 0.6, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),

  // SASUKE (striker): ดาเมจวาร์ปเทิร์นเสริม + เผาไหม้/ประทับตรา -> ลูกศรอินทราสตันแรงตามดีบัฟ
  h_obsidian: makeKit('sasuke', [
    { name: 'พันปักษา (Chidori)', targetType: 'single_enemy', dmg: 1.45, spdScale: 1.5, defBreak: 2, playstyleTag: 'ดาเมจวาร์ปเทิร์นเสริม + สตันตามดีบัฟ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#c084fc' },
    { name: 'ดาบสายฟ้าคุซานางิ เพลิงทมิฬ', targetType: 'all_enemies', dmg: 2.3, burn: 2, mark: 2, lifesteal: 0.25, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'void_hole', color: '#a855f7' },
    { name: 'เนตรสังสาระ อะเมโนะเทจิคาระ', targetType: 'single_enemy', dmg: 2.2, mark: 2, gaugeReduce: 30, extraTurn: true, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: '#c084fc' },
    { name: 'ไม้ตายเทพ: ลูกศรแห่งอินทรา สุซาโนะโอ', targetType: 'all_enemies', dmg: 4.95, stun: 0.8, perDebuff: 0.3, armorPierce: 0.7, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#a855f7' },
  ]),

  // ---- 6 EXPANSION MYTHIC ----
  // SABER (tank): แทงก์ยั่วยุ + โล่และอมตะอวาลอน + ตีแรงตามค่าโล่ (ไม่บัฟ ATK/ไม่ฮีล!)
  h_myth_valkyria: makeKit('saber', [
    { name: 'ดาบสายลมล่องหน (Invisible Air)', targetType: 'single_enemy', dmg: 1.35, atkDown: 2, buffTaunt: 2, playstyleTag: 'แทงก์ยั่วยุ + อมตะทีม + ฟาดตามค่าโล่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#67e8f9' },
    { name: 'เกราะศักดิ์สิทธิ์ อวาลอน', targetType: 'all_allies', shield: 2.05, buffInvincible: 1, buffTaunt: 2, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#ffd166' },
    { name: 'สไตรค์แอร์ วายุทลายทัพ', targetType: 'all_enemies', dmg: 2.15, shieldScale: true, gaugeReduce: 35, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'judgment', color: '#facc15' },
    { name: 'ไม้ตายเทพ: เอ็กซ์คาลิเบอร์ แสงชัยชนะ', targetType: 'all_enemies', dmg: 4.55, shieldScale: true, shield: 1.65, defBreak: 2, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // SUKUNA (striker): ราชาคำสาป เลือดไหล + เผาไหม้ + เฉือนตามดีบัฟ -> อาณาเขต 5 ฮิตจุดระเบิด
  h_myth_crimson: makeKit('sukuna', [
    { name: 'ฟันแยก ไค (Dismantle)', targetType: 'single_enemy', dmg: 1.4, hits: 2, bleed: 2, playstyleTag: 'ดาเมจเลือดไหล + ไฟ + จุดระเบิดหมู่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#ef4444' },
    { name: 'เฉือนละเอียด ฮาจิ (Cleave)', targetType: 'single_enemy', dmg: 2.65, perDebuff: 0.35, executeBonus: 0.45, armorPierce: 0.65, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#dc2626' },
    { name: 'ศรเพลิง ฟูกะ (Fuga)', targetType: 'all_enemies', dmg: 2.4, burn: 3, defBreak: 2, lifesteal: 0.25, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'dragon_breath', color: '#f97316' },
    { name: 'ไม้ตายเทพ: อารามสงฆ์ซ่อนมาร', targetType: 'all_enemies', dmg: 4.9, hits: 5, detonate: true, bleed: 2, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),

  // RIMURU (mage): จอมเวทคำนวณ วางเกราะแตก/ลดATK/ผลักเกจ + สะสมปัญญาราฟาเอล -> เมกิดโด 4 ฮิต
  h_myth_borealis: makeKit('rimuru', [
    { name: 'คมน้ำ วอเตอร์เบลด', targetType: 'single_enemy', dmg: 1.35, defBreak: 2, gainStack: 1, stackLabel: 'ปัญญาราฟาเอล', playstyleTag: 'จอมเวทลดพลังศัตรู + ผลักเกจ + รัวฮิต', mpCost: 0, mpGain: 32, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#38bdf8' },
    { name: 'กลืนกิน เบลเซบับ', targetType: 'all_enemies', dmg: 2.15, lifesteal: 0.4, atkDown: 2, gaugeReduce: 25, gainStack: 1, stackLabel: 'ปัญญาราฟาเอล', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#67e8f9' },
    { name: 'ราชาปัญญา ราฟาเอล เสริมทัพ', targetType: 'all_enemies', dmg: 2.45, mark: 2, defBreak: 2, gaugeReduce: 35, gainStack: 2, stackLabel: 'ปัญญาราฟาเอล', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'divine_beam', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: เมกิดโด พิพากษาเทพแสง', targetType: 'all_enemies', dmg: 4.8, hits: 4, consumeStacks: true, armorPierce: 0.7, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#67e8f9' },
  ]),

  // KIRITO (assassin): นักฆ่าดาบคู่ SPD สูง + เทิร์นเสริม + สตาร์เบิร์สต์สตรีม 6 ฮิต!
  h_myth_zephyrus: makeKit('kirito', [
    { name: 'วอร์ปาล สไตรค์ ดาบดำ', targetType: 'single_enemy', dmg: 1.4, spdScale: 1.6, gainStack: 1, stackLabel: 'คอมโบดาบคู่', playstyleTag: 'นักฆ่าเทิร์นเสริม + แรงตามSPD + 6ฮิต', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'โซนิคลีป สลับดาบคู่', targetType: 'single_enemy', dmg: 2.6, hits: 2, mark: 2, executeBonus: 0.45, gainStack: 1, stackLabel: 'คอมโบดาบคู่', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'สกิลดับเบิลวีลด์ เร่งสมาธิ', targetType: 'single_enemy', dmg: 2.25, hits: 3, spdScale: 1.7, extraTurn: true, gainStack: 2, stackLabel: 'คอมโบดาบคู่', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'blade_dance', color: '#38bdf8' },
    { name: 'ไม้ตายเทพ: สตาร์เบิร์สต์ สตรีม 16 คอมโบ', targetType: 'single_enemy', dmg: 5.9, hits: 6, spdScale: 2.2, consumeStacks: true, armorPierce: 0.72, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // ESCANOR (striker): ดาเมจสะสมพลังเที่ยงวัน + เผาไหม้ + เคาน์เตอร์ตัวเอง -> จุดระเบิดไฟสุริยัน
  h_myth_solarius: makeKit('escanor', [
    { name: 'ขวานสุริยัน ริตต้าผ่าศึก', targetType: 'single_enemy', dmg: 1.45, burn: 2, gainStack: 2, stackLabel: 'เที่ยงวัน', playstyleTag: 'ดาเมจสะสมแต้มไว + ระเบิดไฟสุริยัน', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#fbbf24' },
    { name: 'ครูเอลซัน ดวงอาทิตย์โหดเหี้ยม', targetType: 'all_enemies', dmg: 2.35, burn: 3, defBreak: 2, armorPierce: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'supernova', color: '#f97316' },
    { name: 'อัตตาเที่ยงวัน เดอะวัน', targetType: 'single_enemy', dmg: 2.85, burn: 2, buffCounter: 2, gainStack: 2, stackLabel: 'เที่ยงวัน', mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#ffd166' },
    { name: 'ไม้ตายเทพ: เดอะวัน ซุปเปอร์สแลช', targetType: 'all_enemies', dmg: 4.85, consumeStacks: true, detonate: true, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),

  // GUTS (striker): เบอร์เซิร์กเกอร์สละเลือดยิ่งใกล้ตายยิ่งตีแรง + เคาน์เตอร์ตัวเอง + จุดระเบิดเลือดไหล
  h_myth_morpheus: makeKit('guts', [
    { name: 'ฟาดดาบยักษ์ ดราก้อนสเลเยอร์', targetType: 'single_enemy', dmg: 1.45, bleed: 2, berserk: 0.7, playstyleTag: 'ดาเมจสละเลือดคลั่ง + เคาน์เตอร์ตัวเอง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 30, vfx: 'slash', color: '#dc2626' },
    { name: 'ปืนใหญ่แขนซ้ายระเบิดเกราะ', targetType: 'single_enemy', dmg: 2.6, stun: 0.65, defBreak: 2, armorPierce: 0.68, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'pierce', color: '#f97316' },
    { name: 'ปลดผนึกเกราะนักรบคลั่ง', targetType: 'all_enemies', dmg: 2.25, hpCost: 0.14, berserk: 1.0, buffCounter: 2, lifesteal: 0.4, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 36, vfx: 'blade_dance', color: '#ef4444' },
    { name: 'ไม้ตายเทพ: สะบั้นอเวจี เบอร์เซิร์กเกอร์', targetType: 'all_enemies', dmg: 4.9, hpCost: 0.12, berserk: 1.25, detonate: true, armorPierce: 0.72, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#dc2626' },
  ]),

  // ---- 3 CORE LEGENDARY (Vegeta, Killua, Asuna) ----
  // VEGETA ULTRA EGO (tank): แทงก์ยั่วยุรับดาเมจยิ่งเจ็บยิ่งแรง + โล่และเคาน์เตอร์ (ไม่บัฟ ATK ทีม!)
  h_drago: makeKit('vegeta', [
    { name: 'ปืนใหญ่กาลิค (Galick Gun)', targetType: 'single_enemy', dmg: 1.35, defBreak: 2, gainStack: 1, stackLabel: 'อัตนิยม', playstyleTag: 'แทงก์ยั่วยุ + เคาน์เตอร์ + ยิ่งเจ็บยิ่งแรง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#a855f7' },
    { name: 'จิตวิญญาณอัตนิยม อัลตร้าอีโก้', targetType: 'all_allies', buffTaunt: 2, buffCounter: 2, shield: 1.95, gainStack: 2, stackLabel: 'อัตนิยม', mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#c084fc' },
    { name: 'บิ๊กแบง แอตแทค ระเบิดพลัง', targetType: 'all_enemies', dmg: 2.0, berserk: 0.85, shieldScale: true, armorPierce: 0.45, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'supernova', color: '#9333ea' },
    { name: 'ไม้ตายตำนาน: ไฟนอลแฟลช ฮาไค', targetType: 'all_enemies', dmg: 3.85, consumeStacks: true, berserk: 0.9, defBreak: 2, shield: 1.35, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#c084fc' },
  ]),

  // KILLUA (assassin): นักฆ่าสายฟ้า แรงตาม SPD + สตันล็อก + ไม้ตายได้เทิร์นเสริมทันที!
  h_noctis: makeKit('killua', [
    { name: 'กรงเล็บนักฆ่าโซลดิ๊ก', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.6, bleed: 2, lifesteal: 0.25, playstyleTag: 'นักฆ่าสายฟ้าSPD + สตัน + เทิร์นเสริม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'ฝ่ามืออัสนี ไลท์นิ่งปาล์ม', targetType: 'single_enemy', dmg: 2.5, stun: 0.75, gaugeReduce: 30, executeBonus: 0.5, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'thunder', color: '#67e8f9' },
    { name: 'สายฟ้าฟาด นารุคามิ', targetType: 'all_enemies', dmg: 1.95, stun: 0.55, defBreak: 2, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คามุรุ ก๊อดสปีด', targetType: 'single_enemy', dmg: 4.5, hits: 4, spdScale: 2.2, extraTurn: true, armorPierce: 0.7, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'thunder', color: '#67e8f9' },
  ]),

  // ASUNA (striker): ดาเมจกระบี่แสงรัวฮิตความเร็วสูง + ประทับตรา + เทิร์นเสริม (ไม่มีฮีล/บัฟทีม!)
  h_aurora: makeKit('asuna', [
    { name: 'แทงตรง ลิเนียร์ (Linear)', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, defBreak: 2, playstyleTag: 'ดาเมจรัวกระบี่แสง + แรงตามSPD + เทิร์นเสริม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'เสียงเชียร์อัศวินโลหิต', targetType: 'single_enemy', dmg: 2.15, hits: 3, mark: 2, extraTurn: true, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'pierce', color: '#ef4444' },
    { name: 'สตาร์สแปลช แปดกระบวนท่า', targetType: 'all_enemies', dmg: 2.1, hits: 4, spdScale: 1.4, armorPierce: 0.45, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: มาเธอร์ส โรซาริโอ', targetType: 'all_enemies', dmg: 4.05, hits: 5, spdScale: 1.8, armorPierce: 0.58, bonusCrit: 30, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // ---- 12 EXPANSION LEGENDARY ----
  // NEZUKO (healer): สายฮีล/ซัพเต็มตัว! ล้างดีบัฟ + ฮีล + เติม ULT ทีม + ชุบชีวิตอมตะ
  h_leg_kagura: makeKit('nezuko', [
    { name: 'ลูกเตะอสูรโลหิต', targetType: 'single_enemy', dmg: 1.25, burn: 2, playstyleTag: 'ซัพล้างดีบัฟ + เติมULTทีม + ชุบอมตะ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'fire_rain', color: '#fb7185' },
    { name: 'เพลิงโลหิตชำระล้าง', targetType: 'all_allies', cleanse: true, heal: 1.9, shield: 1.1, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#f472b6' },
    { name: 'สายเลือดอสูรปลุกใจทีม', targetType: 'all_allies', teamUlt: 22, teamMp: 24, buffAtk: 3, buffCrit: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#fb7185' },
    { name: 'ไม้ตายตำนาน: มนต์อสูรโลหิต ระเบิดเพลิง', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.8, shield: 1.45, buffInvincible: 1, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ff4d8d' },
  ]),

  // GIYU (assassin): นักฆ่าวารี เคาน์เตอร์นิ่งสงบ (เฉพาะตัวเอง!) + ผลักเกจ + รัวฮิตตาม SPD
  h_leg_ryoma: makeKit('giyu', [
    { name: 'ปราณวารีที่ 1: ผิวน้ำสงบ', targetType: 'single_enemy', dmg: 1.35, atkDown: 2, gaugeReduce: 20, playstyleTag: 'นักฆ่าสวนกลับ + อมตะตัวเอง + ผลักเกจ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#38bdf8' },
    { name: 'ปราณวารีที่ 10: มังกรพลิกผัน', targetType: 'single_enemy', dmg: 2.5, hits: 3, armorPierce: 0.58, executeBonus: 0.4, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'ปราณวารีที่ 11: นิ่งสงบ (Dead Calm)', targetType: 'single_enemy', dmg: 2.15, buffInvincible: 1, buffCounter: 2, gaugeReduce: 35, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'blizzard', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: คลื่นวารีเสาหลักพิฆาต', targetType: 'single_enemy', dmg: 4.75, hits: 4, spdScale: 1.8, armorPierce: 0.7, lifesteal: 0.3, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // FRIEREN (mage): จอมเวททำลายล้าง เกราะแตก + อมตะส่วนตัว + สายฟ้าสตัน + วอลซานเบลตีตามดีบัฟ
  h_leg_freya: makeKit('frieren', [
    { name: 'โซลแทรค เวทสังหารพื้นฐาน', targetType: 'single_enemy', dmg: 1.35, defBreak: 2, armorPierce: 0.35, playstyleTag: 'จอมเวทสตัน + เกราะแตก + ตีตามดีบัฟ', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#67e8f9' },
    { name: 'ม่านเวทป้องกันหกเหลี่ยม', targetType: 'all_enemies', dmg: 1.9, buffInvincible: 1, atkDown: 2, gaugeReduce: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'judgment', color: '#ffd166' },
    { name: 'จูดราจิลิม สายฟ้าทำลายล้าง', targetType: 'all_enemies', dmg: 2.15, stun: 0.65, gaugeReduce: 35, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#38bdf8' },
    { name: 'ไม้ตายตำนาน: วอลซานเบล เพลิงจอมเวทพันปี', targetType: 'all_enemies', dmg: 4.0, burn: 3, perDebuff: 0.3, armorPierce: 0.65, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // DENJI (striker): ดาเมจเลื่อยยนต์ สละเลือด-ดูดเลือดกลับ + เลือดไหลจุดระเบิด
  h_leg_lucifer: makeKit('denji', [
    { name: 'สับเลื่อยยนต์คู่คลั่ง', targetType: 'single_enemy', dmg: 1.35, bleed: 2, lifesteal: 0.25, playstyleTag: 'ดาเมจเลือดไหล + ดูดเลือด + คลั่ง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#f97316' },
    { name: 'โซ่เลื่อยเกี่ยวฉีกเกราะ', targetType: 'single_enemy', dmg: 2.4, hits: 3, defBreak: 2, lifesteal: 0.3, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ef4444' },
    { name: 'กระชากสายสตาร์ทคลั่งเลือด', targetType: 'all_enemies', dmg: 2.05, hpCost: 0.12, berserk: 0.85, bleed: 2, lifesteal: 0.35, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'blade_dance', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: ฮีโร่แห่งนรก สับไม่เลี้ยง', targetType: 'all_enemies', dmg: 4.0, hits: 5, detonate: true, lifesteal: 0.4, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ef4444' },
  ]),

  // GILGAMESH (striker): ดาเมจล็อกสตันเอนคิดู + เกตออฟบาบิโลน 4 ฮิต -> เอนูม่าเอลิชตีตามดีบัฟ
  h_leg_apollo: makeKit('gilgamesh', [
    { name: 'ศาสตราคลังสมบัติบาบิโลน', targetType: 'single_enemy', dmg: 1.35, mark: 2, armorPierce: 0.3, playstyleTag: 'ดาเมจล็อกสตัน + รัวศาสตรา + ตีตามดีบัฟ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'pierce', color: '#ffd166' },
    { name: 'โซ่สวรรค์ เอนคิดูพันธนาการ', targetType: 'single_enemy', dmg: 2.4, stun: 0.85, defBreak: 2, gaugeReduce: 40, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#facc15' },
    { name: 'เกตออฟบาบิโลน ฝนศาสตราทอง', targetType: 'all_enemies', dmg: 2.1, hits: 4, bleed: 2, armorPierce: 0.45, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'fire_rain', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: เอนูม่า เอลิช ผ่าโลกา', targetType: 'all_enemies', dmg: 4.05, perDebuff: 0.32, gaugeReduce: 30, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#ffd166' },
  ]),

  // LEVI (assassin): นักฆ่าความเร็วเหนือเสียง เทิร์นเสริม + รัว 5 ฮิตจุดระเบิดเลือดไหล
  h_leg_leviathan: makeKit('levi', [
    { name: 'พุ่งฟันสามมิติเฉือนเร็ว', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.6, bleed: 2, playstyleTag: 'นักฆ่าเทิร์นเสริม + แรงตามSPD + ปิดฉาก', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#38bdf8' },
    { name: 'พายุลูกข่างเฉือนท้ายทอย', targetType: 'single_enemy', dmg: 2.55, hits: 3, mark: 2, executeBonus: 0.5, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: '#67e8f9' },
    { name: 'คำสั่งถวายหัวใจหน่วยสำรวจ', targetType: 'single_enemy', dmg: 2.15, bleed: 3, extraTurn: true, bonusCrit: 25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'blade_dance', color: '#56e39f' },
    { name: 'ไม้ตายตำนาน: ลูกข่างสายฟ้าพิฆาตไททัน', targetType: 'single_enemy', dmg: 4.85, hits: 5, spdScale: 2.0, detonate: true, armorPierce: 0.72, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#38bdf8' },
  ]),

  // ALL MIGHT (tank): แทงก์ยั่วยุ + โล่ยักษ์ + ผลักเกจสตันตามค่าโล่ (ไม่บัฟ ATK ทีม!)
  h_leg_titus: makeKit('allmight', [
    { name: 'ดีทรอยต์ สแมช', targetType: 'single_enemy', dmg: 1.3, atkDown: 2, gaugeReduce: 25, playstyleTag: 'แทงก์ยั่วยุ + แรงตามโล่ + สตันผลักเกจ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ffd166' },
    { name: 'สัญลักษณ์แห่งสันติภาพ พลัสอัลตร้า', targetType: 'all_allies', buffTaunt: 2, buffCounter: 2, shield: 2.0, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'shield', color: '#38bdf8' },
    { name: 'เท็กซัส สแมช คลื่นอัดอากาศ', targetType: 'all_enemies', dmg: 2.0, shieldScale: true, gaugeReduce: 35, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'judgment', color: '#ffd166' },
    { name: 'ไม้ตายตำนาน: ยูไนเต็ด สเตทส์ ออฟ สแมช', targetType: 'all_enemies', dmg: 3.7, shieldScale: true, stun: 0.75, shield: 1.75, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: 'supernova', color: '#ffd166' },
  ]),

  // MAKIMA (mage): จอมเวทวางพิษฆ่าบอส + ประทับตรา + สตันควบคุม -> ระเบิดตามดีบัฟ
  h_leg_sylvia: makeKit('makima', [
    { name: 'นิ้วปืนสังหาร แบง! (Bang)', targetType: 'single_enemy', dmg: 1.35, gaugeReduce: 30, armorPierce: 0.35, playstyleTag: 'จอมเวทพิษฆ่าบอส + ควบคุม + จุดระเบิด', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: '#ef4444' },
    { name: 'โซ่พันธสัญญาบงการจิต', targetType: 'all_enemies', dmg: 1.9, poison: 3, mark: 2, lifesteal: 0.25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'void_hole', color: '#fb7185' },
    { name: 'คำสั่งปีศาจควบคุม', targetType: 'all_enemies', dmg: 2.15, stun: 0.6, defBreak: 2, atkDown: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'ไม้ตายตำนาน: พิพากษาพันธสัญญาไร้ทางหนี', targetType: 'all_enemies', dmg: 3.9, detonate: true, perDebuff: 0.35, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'void_hole', color: '#ef4444' },
  ]),

  // RENGOKU (striker): ดาเมจเผาไหม้ซ้อน + สะสมเปลวใจ + เคาน์เตอร์ตัวเอง -> เร็นโงคุจุดระเบิดไฟ
  h_leg_dante: makeKit('rengoku', [
    { name: 'ปราณเพลิงที่ 1: ศิรานุอิ', targetType: 'single_enemy', dmg: 1.35, burn: 2, gainStack: 1, stackLabel: 'เปลวใจ', playstyleTag: 'ดาเมจเผาไหม้ซ้อน + เคาน์เตอร์ + ระเบิดไฟ', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#ff7b3b' },
    { name: 'ปราณเพลิงที่ 4: คลื่นเพลิงโหม', targetType: 'single_enemy', dmg: 2.35, burn: 3, defBreak: 2, gainStack: 1, stackLabel: 'เปลวใจ', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'fire_rain', color: '#f97316' },
    { name: 'ปราณเพลิงที่ 5: เสือเพลิงคำราม', targetType: 'all_enemies', dmg: 2.05, burn: 2, buffCounter: 2, gainStack: 2, stackLabel: 'เปลวใจ', mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'dragon_breath', color: '#fbbf24' },
    { name: 'ไม้ตายตำนาน: ปราณเพลิงที่ 9 เร็นโงคุ', targetType: 'all_enemies', dmg: 4.05, consumeStacks: true, detonate: true, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'dragon_breath', color: '#ff5733' },
  ]),

  // MIKASA (assassin): นักฆ่าประทับตรา + หอกสายฟ้าสตัน + เคาน์เตอร์ตัวเอง + รัว 4 ฮิตตาม SPD
  h_leg_lilith: makeKit('mikasa', [
    { name: 'เฉือนคมใบมีดแอคเคอร์แมน', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, mark: 2, playstyleTag: 'นักฆ่าประทับตรา + สตัน + เคาน์เตอร์ตัวเอง', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'shadow_stab', color: '#dc2626' },
    { name: 'หอกสายฟ้าระเบิดเกราะไททัน', targetType: 'single_enemy', dmg: 2.5, stun: 0.6, defBreak: 2, armorPierce: 0.62, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'pierce', color: '#ffd166' },
    { name: 'คำปฏิญาณผ้าพันคอแดง', targetType: 'single_enemy', dmg: 2.25, hits: 3, buffCounter: 2, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'blade_dance', color: '#ef4444' },
    { name: 'ไม้ตายตำนาน: ระบำดาบคู่แอคเคอร์แมน', targetType: 'single_enemy', dmg: 4.8, hits: 4, spdScale: 1.8, executeBonus: 0.5, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: '#ffd166' },
  ]),

  // EMILIA (healer): สายฮีล/ซัพเต็มตัว! แช่แข็ง + ล้างดีบัฟ + ดึงเกจทีม + ชุบชีวิตอมตะ
  h_leg_seraph: makeKit('emilia', [
    { name: 'ศรผลึกน้ำแข็ง ฮูม่า', targetType: 'single_enemy', dmg: 1.2, stun: 0.45, gaugeReduce: 20, playstyleTag: 'ซัพแช่แข็ง + ล้างดีบัฟ + ดึงเกจทีม', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'blizzard', color: '#67e8f9' },
    { name: 'อ้อมกอดภูตน้ำแข็งเงิน', targetType: 'all_allies', cleanse: true, heal: 1.9, shield: 1.15, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#a855f7' },
    { name: 'คำอวยพรแพ็คและบุปผาเหมันต์', targetType: 'all_allies', teamGauge: 30, teamMp: 24, buffAtk: 3, buffCrit: 3, buffSpd: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: แอ็บโซลูท ซีโร่ ฟื้นชีพ', targetType: 'all_allies', revive: true, cleanse: true, heal: 2.85, shield: 1.55, buffInvincible: 1, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#67e8f9' },
  ]),

  // GOKU ULTRA INSTINCT (striker): ดาเมจหลบหลีกอมตะส่วนตัว + เคาน์เตอร์ตัวเอง + ผลาญอัตนิยมยิงคาเมฮาเมฮ่า!
  h_leg_bjorn: makeKit('goku', [
    { name: 'หมัดอัตนิยมไร้ช่องโหว่', targetType: 'single_enemy', dmg: 1.35, spdScale: 1.5, gainStack: 1, stackLabel: 'อัตนิยม', playstyleTag: 'ดาเมจหลบหลีกอมตะ + เคาน์เตอร์ + สแต็ก', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 28, vfx: 'slash', color: '#e0f2fe' },
    { name: 'คลื่นเต่าสะท้านฟ้า คาเมฮาเมฮ่า', targetType: 'single_enemy', dmg: 2.45, hits: 3, armorPierce: 0.6, gainStack: 1, stackLabel: 'อัตนิยม', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'divine_beam', color: '#38bdf8' },
    { name: 'จิตวิญญาณอวตาร อัลตร้าอินสติงต์', targetType: 'all_enemies', dmg: 2.1, buffInvincible: 1, buffCounter: 2, gainStack: 2, stackLabel: 'อัตนิยม', mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 35, vfx: 'thunder', color: '#67e8f9' },
    { name: 'ไม้ตายตำนาน: อัลตร้า คาเมฮาเมฮ่า', targetType: 'all_enemies', dmg: 4.05, consumeStacks: true, defBreak: 2, gaugeReduce: 35, armorPierce: 0.68, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: 'divine_beam', color: '#e0f2fe' },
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
 * Returns a 100% unique 4-skill kit with STRICT ROLE IDENTITY for EVERY hero!
 * - tank: Shields, Taunt, Counter, Invincible, ATK Down, Stun, Shield-Slam (NO team heal/ATK/CRIT buffs!)
 * - healer: Exclusive Team Heal, Revive, Cleanse, Team ATK/CRIT/SPD Buffs, Team MP/Gauge/ULT Boost!
 * - striker / assassin / mage: 100% PURE OFFENSE / DEBUFF / CC / SELF-COMBO (NO team buffs/heals/shields!)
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

  // ---- TANK ARCHETYPES (Shield / Taunt / Counter / ATK Down / Stun / Shield-Slam ONLY!) ----
  if (role === 'tank') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.15, buffTaunt: 1, atkDown: 2, playstyleTag: 'แทงก์ยั่วยุ + ฟาดตามค่าโล่', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
        { name: names[1], targetType: 'all_allies', shield: 1.75, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'shield', color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.7, shieldScale: true, defBreak: 2, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.85).toFixed(2)), shieldScale: true, shield: 1.7, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.15, atkDown: 2, playstyleTag: 'แทงก์เคาน์เตอร์ + ลดพลังศัตรู', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
        { name: names[1], targetType: 'all_allies', shield: 1.65, buffCounter: 2, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'shield', color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.7, atkDown: 2, burn: element === 'fire' ? 2 : undefined, bleed: element !== 'fire' ? 2 : undefined, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.88).toFixed(2)), buffCounter: 2, buffInvincible: 1, shield: 1.45, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.15, gaugeReduce: 20, playstyleTag: 'แทงก์คุมเกม + สตันผลักเกจ', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'all_allies', shield: 1.75, buffTaunt: 2, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'shield', color: ev.color },
      { name: names[2], targetType: 'all_enemies', dmg: 1.65, stun: 0.5, gaugeReduce: 30, mpCost: 35, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 0.85).toFixed(2)), stun: 0.7, shield: 1.55, mpCost: 0, mpGain: 20, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }

  // ---- HEALER / SUPPORT ARCHETYPES (THE EXCLUSIVE TEAM HEAL / BUFF / CLEANSE / REVIVE / BATTERY!) ----
  if (role === 'healer') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.1, atkDown: 2, playstyleTag: 'ซัพล้างดีบัฟ + เร่งเกจและสปีดทีม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_allies', heal: 1.7, cleanse: true, shield: 0.85, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#56e39f' },
        { name: names[2], targetType: 'all_allies', teamGauge: 30, buffSpd: 3, buffAtk: 3, mpCost: 30, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
        { name: names[3], targetType: 'all_allies', revive: true, cleanse: true, heal: Number((ultM * 0.68).toFixed(2)), teamGauge: 25, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.1, defBreak: 2, playstyleTag: 'ซัพแบตเตอรี่เติม MP/ULT + บัฟทีม', mpCost: 0, mpGain: 30, ultCost: 0, ultGain: 28, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_allies', heal: 1.6, teamMp: 22, mpCost: 26, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#56e39f' },
        { name: names[2], targetType: 'all_allies', teamUlt: 22, buffAtk: 3, buffCrit: 3, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
        { name: names[3], targetType: 'all_allies', revive: true, heal: Number((ultM * 0.62).toFixed(2)), teamUlt: 25, teamMp: 25, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.1, stun: 0.35, playstyleTag: 'ซัพกางเกราะอมตะ + ชุบชีวิตทีม', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
      { name: names[1], targetType: 'all_allies', heal: 1.55, shield: 1.25, mpCost: 28, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'heal', color: '#56e39f' },
      { name: names[2], targetType: 'all_allies', buffInvincible: 1, cleanse: true, buffCrit: 3, teamMp: 18, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'buff', color: ev.color },
      { name: names[3], targetType: 'all_allies', revive: true, heal: Number((ultM * 0.68).toFixed(2)), shield: 1.55, buffAtk: 3, mpCost: 0, mpGain: 25, ultCost: 100, ultGain: 0, vfx: 'heal', color: '#ffd166' },
    ]);
  }

  // ---- ASSASSIN ARCHETYPES (100% PURE OFFENSE! Zero team buffs/heals/shields!) ----
  if (role === 'assassin') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.25, spdScale: 1.4, bonusCrit: 15, playstyleTag: 'นักฆ่าเทิร์นเสริม + แรงตาม SPD', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
        { name: names[1], targetType: 'single_enemy', dmg: 2.3, hits: 3, spdScale: 1.5, executeBonus: 0.4, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
        { name: names[2], targetType: 'single_enemy', dmg: 1.9, mark: 2, extraTurn: true, bonusCrit: 20, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 30, vfx: 'pierce', color: ev.color },
        { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.22).toFixed(2)), hits: 4, spdScale: 1.8, armorPierce: 0.68, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.25, bleed: 2, poison: element === 'shadow' ? 2 : undefined, playstyleTag: 'นักฆ่าพิษ/เลือดไหล + จุดระเบิด', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
        { name: names[1], targetType: 'single_enemy', dmg: 2.3, bleed: 3, poison: 2, armorPierce: 0.5, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.85, bleed: 2, poison: 2, lifesteal: 0.25, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
        { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.2).toFixed(2)), detonate: true, lifesteal: 0.3, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.25, mark: 2, bonusCrit: 18, playstyleTag: 'มือสังหารประทับตรา + ปิดฉาก', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'shadow_stab', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.4, perDebuff: 0.25, executeBonus: 0.5, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 34, vfx: 'assassinate', color: ev.color },
      { name: names[2], targetType: 'single_enemy', dmg: 2.15, defBreak: 2, gaugeReduce: 30, bonusCrit: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[3], targetType: 'single_enemy', dmg: Number((ultM * 1.25).toFixed(2)), bonusCrit: 45, executeBonus: 0.6, gaugeReduce: 35, armorPierce: 0.7, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: 'blade_dance', color: ev.color },
    ]);
  }

  // ---- MAGE ARCHETYPES (100% PURE AoE MAGIC & CC! Zero team buffs/heals/shields!) ----
  if (role === 'mage') {
    if (arch === 0) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.2, burn: element === 'fire' || element === 'light' ? 2 : undefined, poison: element === 'shadow' || element === 'ice' || element === 'storm' ? 2 : undefined, playstyleTag: 'จอมเวทวางสถานะ + จุดระเบิดหมู่', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_enemies', dmg: 1.65, burn: 3, defBreak: 2, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.95, poison: 3, mark: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: ev.ult, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: ultM, detonate: true, perDebuff: 0.22, armorPierce: 0.6, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    if (arch === 1) {
      return makeKit(id, [
        { name: names[0], targetType: 'single_enemy', dmg: 1.2, gaugeReduce: 20, playstyleTag: 'จอมเวทแช่แข็ง + ผลักเกจคุมเทิร์น', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
        { name: names[1], targetType: 'all_enemies', dmg: 1.65, stun: 0.5, gaugeReduce: 25, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
        { name: names[2], targetType: 'all_enemies', dmg: 1.95, defBreak: 2, atkDown: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 35, vfx: ev.ult, color: ev.color },
        { name: names[3], targetType: 'all_enemies', dmg: ultM, stun: 0.7, gaugeReduce: 35, armorPierce: 0.62, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
      ]);
    }
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.2, gainStack: 1, stackLabel: 'มนตรา', playstyleTag: 'จอมเวทสะสมมนตรา + ยิงหมู่แรงสุดขีด', mpCost: 0, mpGain: 28, ultCost: 0, ultGain: 26, vfx: 'arcane_bolt', color: ev.color },
      { name: names[1], targetType: 'all_enemies', dmg: 1.7, hits: 3, gainStack: 1, stackLabel: 'มนตรา', mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: ev.vfx, color: ev.color },
      { name: names[2], targetType: 'all_enemies', dmg: 2.0, bonusCrit: 20, gainStack: 2, stackLabel: 'มนตรา', lifesteal: 0.2, mpCost: 38, mpGain: 0, ultCost: 0, ultGain: 35, vfx: ev.ult, color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: ultM, consumeStacks: true, bonusCrit: 30, armorPierce: 0.65, mpCost: 0, mpGain: 24, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }

  // ---- STRIKER ARCHETYPES (100% PURE DAMAGE! Zero team buffs/heals/shields!) ----
  if (arch === 0) {
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.22, berserk: 0.6, lifesteal: 0.2, playstyleTag: 'ดาเมจนักรบคลั่ง ยิ่งเลือดน้อยยิ่งแรง', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.25, hpCost: 0.1, berserk: 0.85, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[2], targetType: 'all_enemies', dmg: 1.85, buffCounter: 2, lifesteal: 0.3, mpCost: 34, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.02).toFixed(2)), hpCost: 0.1, berserk: 1.0, lifesteal: 0.3, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }
  if (arch === 1) {
    return makeKit(id, [
      { name: names[0], targetType: 'single_enemy', dmg: 1.2, defBreak: 2, playstyleTag: 'ดาเมจรัวฮิต + เจาะเกราะศัตรู', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
      { name: names[1], targetType: 'single_enemy', dmg: 2.2, hits: 3, armorPierce: 0.55, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
      { name: names[2], targetType: 'all_enemies', dmg: 1.85, hits: 3, bleed: 2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
      { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.02).toFixed(2)), hits: 4, defBreak: 2, bonusCrit: 35, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
    ]);
  }
  return makeKit(id, [
    { name: names[0], targetType: 'single_enemy', dmg: 1.2, gainStack: 1, stackLabel: 'จิตนักรบ', playstyleTag: 'ดาเมจสะสมพลัง + ปิดฉากไม้ตาย', mpCost: 0, mpGain: 26, ultCost: 0, ultGain: 26, vfx: 'slash', color: ev.color },
    { name: names[1], targetType: 'single_enemy', dmg: 2.25, mark: 2, gainStack: 1, stackLabel: 'จิตนักรบ', armorPierce: 0.5, mpCost: 32, mpGain: 0, ultCost: 0, ultGain: 32, vfx: 'pierce', color: ev.color },
    { name: names[2], targetType: 'all_enemies', dmg: 1.9, gaugeReduce: 20, gainStack: 2, stackLabel: 'จิตนักรบ', lifesteal: 0.2, mpCost: 36, mpGain: 0, ultCost: 0, ultGain: 34, vfx: ev.vfx, color: ev.color },
    { name: names[3], targetType: 'all_enemies', dmg: Number((ultM * 1.02).toFixed(2)), consumeStacks: true, bonusCrit: 35, armorPierce: 0.65, mpCost: 0, mpGain: 22, ultCost: 100, ultGain: 0, vfx: ev.ult, color: ev.color },
  ]);
}
