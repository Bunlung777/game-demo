/**
 * Star Awakening (2★ - 5★) Skill Evolution System for QuestBit Pixel RPG!
 *
 * Instead of pure stat inflation (+22%/star), duplicate-shard Awakening grants
 * a modest +6% stat bonus per star AND unlocks 4 genuine tactical Skill Abilities
 * that transform how each hero plays in battle:
 * - 2★: Opening Resonance (+25 MP & +25% ULT at battle start) + S1 Skill Evolution
 * - 3★: Cooldown Mastery (-1 CD & -5 MP on S2/S3) + Elemental S2/S3 Upgrade
 * - 4★: Role Opening Passive (Battle-start Shield/Counter/ATK/SPD/MP/Gauge) + +15% Skill Power
 * - 5★: Ultimate Ascension (Game-changing ULT upgrade per hero role + signature bonus!)
 */

import { getAwakened5StarForm } from './bespokeSprites';
import type { HeroDef, HeroElement, HeroRole, SkillDef } from '../types/game';

export interface StarAwakeningTierInfo {
  star: 2 | 3 | 4 | 5;
  title: string;
  desc: string;
  badge: string;
}

const ELEMENT_STAR3_LABEL: Record<HeroElement, { title: string; desc: string }> = {
  fire: {
    title: 'เปลวเพลิงลุกลาม',
    desc: 'ลด CD สกิล S2/S3 ลง 1 เทิร์น · ลดค่า MP ลง 5 · S2/S3 เผาไหม้เพิ่ม +1 เทิร์นและแรงขึ้น +15%',
  },
  ice: {
    title: 'เยือกแข็งสะกดเทิร์น',
    desc: 'ลด CD สกิล S2/S3 ลง 1 เทิร์น · ลดค่า MP ลง 5 · S2/S3 ผลักเกจศัตรู -15% และเพิ่มโอกาสมึนงง +15%',
  },
  storm: {
    title: 'สายฟ้าทะลวงเกราะ',
    desc: 'ลด CD สกิล S2/S3 ลง 1 เทิร์น · ลดค่า MP ลง 5 · S2/S3 ติดเกราะแตก 2 เทิร์นและแรงตาม SPD เพิ่มขึ้น',
  },
  shadow: {
    title: 'เงากลืนโลหิต',
    desc: 'ลด CD สกิล S2/S3 ลง 1 เทิร์น · ลดค่า MP ลง 5 · S2/S3 ติดเลือดไหล 2 เทิร์นและดูดเลือดเพิ่ม +15%',
  },
  light: {
    title: 'แสงศักดิ์สิทธิ์ทะลวงจุดตาย',
    desc: 'ลด CD สกิล S2/S3 ลง 1 เทิร์น · ลดค่า MP ลง 5 · สายดาเมจ/แทงก์ติดประทับตรา +30% และเจาะเกราะ +15% · สายซัพดึงเกจทีม +12%',
  },
};

const ROLE_STAR2_LABEL: Record<HeroRole, { title: string; desc: string }> = {
  tank: {
    title: 'ปราการแนวหน้า (2★)',
    desc: 'เปิดศึกได้ +25 MP/+25% ULT · ท่า S1 เพิ่มโล่ป้องกันให้ตัวเอง 45% และลด ATK ศัตรู',
  },
  striker: {
    title: 'จิตสังหารตื่นรู้ (2★)',
    desc: 'เปิดศึกได้ +25 MP/+25% ULT · ท่า S1 แรงขึ้น +18% และดูดเลือด 15%',
  },
  assassin: {
    title: 'คมมีดปลิดชีพ (2★)',
    desc: 'เปิดศึกได้ +25 MP/+25% ULT · ท่า S1 คริ +15% และเจาะเกราะเพิ่ม +15%',
  },
  mage: {
    title: 'กระแสมานาล้นหลาม (2★)',
    desc: 'เปิดศึกได้ +25 MP/+25% ULT · ท่า S1 แรงขึ้น +18% และฟื้น MP เพิ่มอีก +10',
  },
  healer: {
    title: 'พรฟื้นฟูต่อเนื่อง (2★)',
    desc: 'เปิดศึกได้ +25 MP/+25% ULT · ท่า S1 ฟื้นเลือดทั้งทีม 45% และเติม MP เพิ่ม +8',
  },
};

const ROLE_STAR4_LABEL: Record<HeroRole, { title: string; desc: string }> = {
  tank: {
    title: 'เกราะเริ่มต้นไร้พ่าย (4★)',
    desc: 'เริ่มศึกกางโล่ทั้งทีม + ตั้งท่าเคาน์เตอร์ 2 เทิร์นทันที · โล่และฮีลทุกสกิลแรงขึ้น +20%',
  },
  striker: {
    title: 'ออกตัวเดือดพล่าน (4★)',
    desc: 'เริ่มศึกได้ ATK+30% (2 เทิร์น) + สแต็กเริ่มต้น x1 · ทุกสกิลแรงขึ้น +15% และเจาะเกราะ +15%',
  },
  assassin: {
    title: 'ความเร็วเหนือแสง (4★)',
    desc: 'เริ่มศึกได้ SPD+30% และ CRIT+20% (2 เทิร์น) · ทุกสกิลแรงขึ้น +15% และเจาะเกราะ +15%',
  },
  mage: {
    title: 'ห้วงมานาสมบูรณ์ (4★)',
    desc: 'เริ่มศึก MP เต็ม 100 ทันที + สแต็กเริ่มต้น x1 · ทุกสกิลแรงขึ้น +15% และเจาะเกราะ +15%',
  },
  healer: {
    title: 'จังหวะเปิดศึกศักดิ์สิทธิ์ (4★)',
    desc: 'เริ่มศึกดึงเกจทั้งทีม +20% + กางโล่เริ่มต้น · โล่และฮีลทุกสกิลแรงขึ้น +20%',
  },
};

const ROLE_STAR5_LABEL: Record<HeroRole, { title: string; desc: string }> = {
  tank: {
    title: 'จุติไม้ตาย: ปราการอมตะ (5★)',
    desc: 'ไม้ตาย (ULT) ปลดล็อก อมตะ 1 เทิร์นให้ทั้งทีม + ยั่วยุ 2 เทิร์น + ดาเมจ/โล่เพิ่ม +25%',
  },
  striker: {
    title: 'จุติไม้ตาย: ปลดล็อกไร้ขีดจำกัด (5★)',
    desc: 'ไม้ตาย (ULT) แรงขึ้น +30% · เจาะเกราะเพิ่ม +20% · ฟื้นเกจ ULT คืนทันที 35% หลังใช้งาน!',
  },
  assassin: {
    title: 'จุติไม้ตาย: เทิร์นสังหารต่อเนื่อง (5★)',
    desc: 'ไม้ตาย (ULT) แรงขึ้น +25% · ดูดเลือด 35% · ปลดล็อก ได้เทิร์นเสริมทันที (Extra Turn)!',
  },
  mage: {
    title: 'จุติไม้ตาย: มหาเวททำลายล้าง (5★)',
    desc: 'ไม้ตาย (ULT) แรงขึ้น +25% · ติดเกราะแตก 2 เทิร์น · จุดระเบิด DoT ทั้งหมดบนศัตรูทันที!',
  },
  healer: {
    title: 'จุติไม้ตาย: ปาฏิหาริย์นิรันดร์ (5★)',
    desc: 'ไม้ตาย (ULT) ปลดล็อก ชุบชีวิต + ล้างดีบัฟ + อมตะ 1 เทิร์น + เติม ULT ทั้งทีม +30%!',
  },
};

const BESPOKE_STAR5_TITLE: Record<string, string> = {
  h_sec_aether: '5★ ไร้ขีดจำกัดสมบูรณ์: Hollow Purple จุดระเบิด+เกราะแตก',
  h_sec_nyx: '5★ สุซาโนะโอสมบูรณ์: ดาบโทสึกะได้เทิร์นเสริม+ดูดเลือด',
  h_sec_ignis: '5★ บาเรียนโหมดเต็มพิกัด: แรง+30% คืนเกจ ULT 35%',
  h_sec_glacia: '5★ เทพพระอาทิตย์นิกะตื่นรู้: หมัดยักษ์แรง+30% คืน ULT 35%',
  h_sec_zeus: '5★ มุเก็ทสึไร้ขอบเขต: เจาะเกราะ+20% แรง+30% คืน ULT 35%',
  h_madara_sixpaths: '5★ จันทรานิรันดร์หกวิถี: อุกกาบาตคู่แรง+30% เจาะเกราะ+20% คืน ULT 35%',
  h_selena_eclipse: '5★ สุริยคราสนิรันดร์: แรง+30% เจาะเกราะ+20% คืน ULT 35%',
  h_chronos: '5★ ราชันย์นรกอาชูร่า: แรง+30% เจาะเกราะ+20% คืน ULT 35%',
  h_phoenixia: '5★ ปราณตะวันนิรันดร์: แรง+30% เจาะเกราะ+20% คืน ULT 35%',
  h_obsidian: '5★ เนตรสังสาระสมบูรณ์: แรง+30% เจาะเกราะ+20% คืน ULT 35%',
  h_sec_madoka: '5★ กฎแห่งวัฏจักรนิรันดร์: ชุบ+ล้าง+อมตะ+เติม ULT ทีม 30%',
  h_sec_beerus: '5★ มหาเทพทำลายล้างสมบูรณ์: ฮาไคเกราะแตก+จุดระเบิด+แรง 25%',
  h_sec_shinra: '5★ อะโดลล่าเพลิงสร้างโลก: แรง+25% เกราะแตก+จุดระเบิดทั้งสนาม',
  h_myth_whis: '5★ เทวดาเหนือกาลเวลา: ชุบ+ล้าง+อมตะ+เติม ULT ทีม 30%',
  h_myth_aqua: '5★ มหาวารีศักดิ์สิทธิ์สมบูรณ์: ชุบ+ล้าง+อมตะ+เติม ULT ทีม 30%',
  h_myth_saitama: '5★ ไร้ขีดจำกัดสมบูรณ์: อมตะทั้งทีม+ยั่วยุ 2T+หมัดแรง 25%',
  h_myth_ainz: '5★ อภิมหาเวทสุสานนาซาริค: จุดระเบิด DoT+เกราะแตก+แรง 25%',
  h_myth_yuno: '5★ จักรพรรดิภูตลมสมบูรณ์: พายุโบเรียสเกราะแตก+จุดระเบิด+แรง 25%',
  h_myth_asta: '5★ ยูเนียนปีศาจสมบูรณ์: อมตะทั้งทีม+ยั่วยุ 2T+ฟาดแรง 25%',
  h_myth_mereo: '5★ ราชสีห์เพลิงอมตะ: แรง+30% เจาะเกราะ+20% คืน ULT 35%',
};

export function getHeroStarAwakeningTiers(hero: HeroDef): StarAwakeningTierInfo[] {
  const s2 = ROLE_STAR2_LABEL[hero.role];
  const s3 = ELEMENT_STAR3_LABEL[hero.element];
  const s4 = ROLE_STAR4_LABEL[hero.role];
  const s5 = ROLE_STAR5_LABEL[hero.role];
  const trueForm = getAwakened5StarForm(hero.id);
  const isGodTier = hero.rarity === 'secret' || hero.rarity === 'mythic';

  return [
    {
      star: 2,
      badge: '2★',
      title: s2.title,
      desc: `${s2.desc} · ปลดล็อกเอฟเฟกต์วงเวทออร่าพื้น + ละอองพลัง 2★`,
    },
    {
      star: 3,
      badge: '3★',
      title: `${s3.title} (3★)`,
      desc: `${s3.desc} · ปลดล็อกรัศมีธาตุ + ดาวหมุนรอบตัว 3★`,
    },
    {
      star: 4,
      badge: '4★',
      title: s4.title,
      desc: `${s4.desc} · ปลดล็อกวงแหวนพลัง + สายฟ้าประจุเทพ 4★`,
    },
    {
      star: 5,
      badge: '5★',
      title: trueForm
        ? `5★ เปลี่ยนร่างจุติ: ${trueForm.formName}`
        : BESPOKE_STAR5_TITLE[hero.id] ?? s5.title,
      desc: trueForm
        ? `[เปลี่ยนสไปรต์ร่างจุติ 5★ ทันที!] ${trueForm.formDesc} · ${s5.desc}`
        : isGodTier
          ? `[ปลดล็อกออร่าเทพเจ้า 5★ สูงสุด + วงแหวนดาวหกแฉก!] ${s5.desc}`
          : s5.desc,
    },
  ];
}

/**
 * Returns the live evolved SkillDef after applying unlocked 2★..5★ Awakening abilities!
 * Used in both battleEngine.ts and UI inspection so displayed power/CD/effects are 100% accurate.
 */
export function getAwakenedSkillDef(
  hero: HeroDef,
  skill: SkillDef,
  stars: number,
  skillIndex: number,
  baseCooldown: number
): SkillDef {
  if (stars <= 1) return skill;

  const next: SkillDef = { ...skill };
  const extraNotes: string[] = [];
  const isS1 = skillIndex === 0;
  const isS2orS3 = skillIndex === 1 || skillIndex === 2;
  const isUlt = skill.ultCost > 0 || skillIndex === 3;

  // 2★: S1 Skill Evolution
  if (stars >= 2 && isS1) {
    if (hero.role === 'tank') {
      next.shieldMultiplier = Number(((next.shieldMultiplier ?? 0) + 0.45).toFixed(2));
      next.applyAtkDownTurns = Math.max(next.applyAtkDownTurns ?? 0, 2);
      extraNotes.push('2★ โล่+45%·ลดATK');
    } else if (hero.role === 'striker') {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.18).toFixed(2));
      next.lifestealRatio = Math.max(next.lifestealRatio ?? 0, 0.15);
      extraNotes.push('2★ แรง+18%·ดูดเลือด15%');
    } else if (hero.role === 'assassin') {
      next.bonusCrit = (next.bonusCrit ?? 0) + 15;
      next.armorPierce = Math.min(0.85, (next.armorPierce ?? 0) + 0.15);
      extraNotes.push('2★ คริ+15%·เจาะ+15%');
    } else if (hero.role === 'mage') {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.18).toFixed(2));
      next.mpGain = next.mpGain + 10;
      extraNotes.push('2★ แรง+18%·+10MP');
    } else {
      next.healMultiplier = Number(((next.healMultiplier ?? 0) + 0.45).toFixed(2));
      next.mpGain = next.mpGain + 8;
      extraNotes.push('2★ ฮีลทีม45%·+8MP');
    }
  }

  // 3★: Cooldown -1, MP Cost -5, & Elemental S2/S3 Evolution!
  if (stars >= 3 && isS2orS3) {
    if (next.mpCost > 0) {
      next.mpCost = Math.max(15, next.mpCost - 5);
    }
    if (baseCooldown > 1) {
      next.cooldown = Math.max(1, baseCooldown - 1);
    }
    if (hero.element === 'fire') {
      if (next.dmgMultiplier) {
        next.dmgMultiplier = Number((next.dmgMultiplier * 1.15).toFixed(2));
        next.applyBurnTurns = Math.max(next.applyBurnTurns ?? 0, 2) + 1;
      }
      extraNotes.push('3★ CD-1·เผาไหม้+');
    } else if (hero.element === 'ice') {
      if (next.dmgMultiplier) {
        next.gaugeReduce = (next.gaugeReduce ?? 0) + 15;
        next.applyStunChance = Math.min(0.9, (next.applyStunChance ?? 0) + 0.15);
      }
      extraNotes.push('3★ CD-1·ผลักเกจ/แช่แข็ง+');
    } else if (hero.element === 'storm') {
      if (next.dmgMultiplier) {
        next.applyDefBreakTurns = Math.max(next.applyDefBreakTurns ?? 0, 2);
        next.spdScaling = (next.spdScaling ?? 0) + 0.8;
      }
      extraNotes.push('3★ CD-1·เกราะแตก/SPD+');
    } else if (hero.element === 'shadow') {
      if (next.dmgMultiplier) {
        next.applyBleedTurns = Math.max(next.applyBleedTurns ?? 0, 2);
        next.lifestealRatio = Math.min(0.6, (next.lifestealRatio ?? 0) + 0.15);
      }
      extraNotes.push('3★ CD-1·เลือดไหล/ดูดเลือด+');
    } else {
      if (hero.role === 'healer') {
        next.teamGaugeBoost = (next.teamGaugeBoost ?? 0) + 12;
        next.cleanseDebuffs = true;
        extraNotes.push('3★ CD-1·ดึงเกจ+12%·ล้างดีบัฟ');
      } else {
        if (next.dmgMultiplier) {
          next.applyMarkTurns = Math.max(next.applyMarkTurns ?? 0, 2);
          next.armorPierce = Math.min(0.85, (next.armorPierce ?? 0) + 0.15);
        }
        extraNotes.push('3★ CD-1·ประทับตรา/เจาะเกราะ+');
      }
    }
  }

  // 4★: Global Skill Mastery (+15% Dmg & +15% Pierce OR +20% Heal/Shield)
  if (stars >= 4) {
    if (hero.role === 'tank' || hero.role === 'healer') {
      if (next.healMultiplier) next.healMultiplier = Number((next.healMultiplier * 1.2).toFixed(2));
      if (next.shieldMultiplier) next.shieldMultiplier = Number((next.shieldMultiplier * 1.2).toFixed(2));
    } else {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.15).toFixed(2));
      if (next.dmgMultiplier) next.armorPierce = Math.min(0.9, (next.armorPierce ?? 0) + 0.15);
    }
  }

  // 5★: Ultimate Ascension!
  if (stars >= 5 && isUlt) {
    if (hero.role === 'tank') {
      next.buffInvincibleTurns = Math.max(next.buffInvincibleTurns ?? 0, 1);
      next.buffTauntTurns = Math.max(next.buffTauntTurns ?? 0, 2);
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.25).toFixed(2));
      if (next.shieldMultiplier) next.shieldMultiplier = Number((next.shieldMultiplier * 1.25).toFixed(2));
      extraNotes.push('5★ อมตะทีม1T·ยั่วยุ2T');
    } else if (hero.role === 'striker') {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.3).toFixed(2));
      next.armorPierce = Math.min(0.92, (next.armorPierce ?? 0) + 0.2);
      next.ultGain = Math.max(next.ultGain, 35); // Refunds 35% ULT after firing!
      extraNotes.push('5★ แรง+30%·เจาะ+20%·คืนULT35%');
    } else if (hero.role === 'assassin') {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.25).toFixed(2));
      next.lifestealRatio = Math.max(next.lifestealRatio ?? 0, 0.35);
      next.extraTurn = true;
      extraNotes.push('5★ เทิร์นเสริมทันที·ดูดเลือด35%');
    } else if (hero.role === 'mage') {
      if (next.dmgMultiplier) next.dmgMultiplier = Number((next.dmgMultiplier * 1.25).toFixed(2));
      next.applyDefBreakTurns = Math.max(next.applyDefBreakTurns ?? 0, 2);
      next.detonateDots = true;
      extraNotes.push('5★ เกราะแตก2T·จุดระเบิดDoT');
    } else {
      next.reviveAllies = true;
      next.cleanseDebuffs = true;
      next.buffInvincibleTurns = Math.max(next.buffInvincibleTurns ?? 0, 1);
      next.grantTeamUlt = Math.max(next.grantTeamUlt ?? 0, 30);
      extraNotes.push('5★ ชุบ+ล้าง+อมตะ+ULTทีม30%');
    }
  }

  if (extraNotes.length > 0) {
    next.shortDesc = `${skill.shortDesc} · [${extraNotes.join(' · ')}]`;
  }
  return next;
}
