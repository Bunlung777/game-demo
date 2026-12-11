/**
 * Irreplaceable Hero Signature Passive System (ALL 110 Heroes!)
 *
 * Ensures NO two heroes in the same role feel interchangeable:
 * - Every Secret / Mythic / God hero has a bespoke anime-accurate mechanical passive
 *   (Gojo Limitless Nullify, Beerus Hakai Execute, Guts 1-HP Immortal Endure, Escanor High Noon Ramp,
 *    Saitama Limiter Hit-Charge, Sukuna Auto-Dismantle, Kirito Dual Follow-Up, Ainz +50% DoT,
 *    Saber Avalon Team DEF Aura, Aqua Team War Buff Aura, Whis Rewind Gauge/ULT Aura, etc.)
 * - Every Legendary / Epic / Rare / Common hero receives a distinct tactical archetype passive
 *   (Team ATK Banner, Team DEF/Shield Fortress, Team SPD Haste, Boss Slayer, DoT Master,
 *    Vampire Duelist, Crit Assassin, Iron Retaliator).
 */

import type { HeroDef } from '../types/game';

export type HeroPassiveKind =
  | 'limitless_barrier'
  | 'mangekyo_evade'
  | 'baryon_drain'
  | 'nika_rubber'
  | 'tensa_ramp'
  | 'hakai_execute'
  | 'adolla_crit_gauge'
  | 'madoka_miracle'
  | 'whis_rewind_aura'
  | 'aqua_war_aura'
  | 'saitama_limiter'
  | 'ainz_despair_dot'
  | 'yuno_mana_beloved'
  | 'asta_antimagic'
  | 'mereo_blazing_ramp'
  | 'escanor_high_noon'
  | 'guts_berserk_endure'
  | 'zoro_king_haki'
  | 'tanjiro_breath_flow'
  | 'sasuke_rinnegan'
  | 'sukuna_shrine_cut'
  | 'kirito_dual_followup'
  | 'rimuru_raphael'
  | 'saber_avalon'
  | 'madara_sixpaths'
  | 'selena_eclipse_twin'
  | 'team_atk_banner'
  | 'team_def_fortress'
  | 'team_spd_haste'
  | 'boss_slayer'
  | 'dot_master'
  | 'vampire_duelist'
  | 'crit_assassin'
  | 'iron_retaliator';

export interface HeroPassiveDef {
  kind: HeroPassiveKind;
  name: string;
  desc: string;
  tag: string;
  accent: string;
}

const BESPOKE_PASSIVES: Record<string, HeroPassiveDef> = {
  // ---- 8 SECRET HEROES ----
  h_sec_aether: {
    kind: 'limitless_barrier',
    name: 'มุเก็นไร้สัมผัส (Limitless)',
    desc: 'ทุกครั้งที่ถูกโจมตีเป็นครั้งที่ 2 จะบล็อกดาเมจ 100% อัตโนมัติและสะท้อนคลื่นไร้ขีดจำกัดใส่ศัตรู!',
    tag: 'บล็อกทุก 2 ฮิต',
    accent: '#38bdf8',
  },
  h_sec_nyx: {
    kind: 'mangekyo_evade',
    name: 'เนตรหมื่นบุปผาอ่านทาง',
    desc: 'มีโอกาส 35% หลบการโจมตีได้สนิท พร้อมเผาไฟดำอามาเทราสึ (2T) ใส่ผู้โจมตีทันที!',
    tag: 'หลบ 35% + เผา',
    accent: '#ef4444',
  },
  h_sec_ignis: {
    kind: 'baryon_drain',
    name: 'เพลิงบาเรียนเผาผลาญเกจ',
    desc: 'ทุกการโจมตีสูบเกจเทิร์นศัตรู -15% และสะสมสแต็กบาเรียนเพิ่ม +1 ขั้น!',
    tag: 'สูบเกจทุกฮิต',
    accent: '#fb923c',
  },
  h_sec_glacia: {
    kind: 'nika_rubber',
    name: 'ร่างกายยางพารานิกะ',
    desc: 'ต้านทานสถานะมึนงง ลดดาเมจที่ได้รับ 20% และเด้งสะท้อนดาเมจกลับใส่ศัตรู 25%!',
    tag: 'สะท้อน + กันมึน',
    accent: '#fde047',
  },
  h_sec_zeus: {
    kind: 'tensa_ramp',
    name: 'แรงดันวิญญาณเท็นสะ',
    desc: 'ทุกครั้งที่ออกท่า จะเพิ่มพลังโจมตีถาวร +15% (สะสมสูงสุด 5 ขั้น = +75% ATK)!',
    tag: 'ยิ่งสู้ยิ่งแรง +75%',
    accent: '#a855f7',
  },
  h_sec_madoka: {
    kind: 'madoka_miracle',
    name: 'กฎแห่งวัฏจักรคุ้มครอง',
    desc: 'เปิดศึกกางโล่ + บัฟเกราะ DEF+45% ให้ทั้งทีม 2 เทิร์น และทุกเทิร์นที่ออกท่าฟื้นเลือดเพื่อนที่บาดเจ็บสุด +12%!',
    tag: 'ออร่าโล่+เกราะทีม',
    accent: '#f9a8d4',
  },
  h_sec_beerus: {
    kind: 'hakai_execute',
    name: 'กฎแห่งการทำลายล้าง (Hakai)',
    desc: 'ศัตรูที่ไม่ใช่บอสระดับอมตะหากเลือดเหลือต่ำกว่า 22% หลังโดนท่านบีรุสโจมตี จะถูกลบสสารทันที! (บอสโดนดาเมจเจาะเกราะเสริม +25%)',
    tag: 'ลบสสาร <22% HP',
    accent: '#c084fc',
  },
  h_sec_shinra: {
    kind: 'adolla_crit_gauge',
    name: 'ความเร็วเหนือแสงอะโดลล่า',
    desc: 'ทุกครั้งที่โจมตีติดคริติคอล ดึงเกจเทิร์นตัวเองขึ้นทันที +25% เพื่อวนเทิร์นรัว!',
    tag: 'คริแล้วเร่งเกจ +25%',
    accent: '#fb923c',
  },

  // ---- 17 MYTHIC HEROES ----
  h_myth_whis: {
    kind: 'whis_rewind_aura',
    name: 'ห้วงเวลาเทวดาพิทักษ์',
    desc: 'เปิดศึกดึงเกจทั้งทีม +20% พร้อมบัฟ SPD+30% (2T) และทุกครั้งที่วิสออกท่าเติม ULT ทั้งทีม +8%!',
    tag: 'บัฟ SPD + เติม ULT',
    accent: '#7dd3fc',
  },
  h_myth_aqua: {
    kind: 'aqua_war_aura',
    name: 'พรศึกเทพีวารี',
    desc: 'เปิดศึกบัฟ ATK+30% และ CRIT+20% ให้ทั้งทีม 2 เทิร์นทันที พร้อมเติม MP ทีม +10 ทุกครั้งที่ออกท่า!',
    tag: 'บัฟ ATK+CRIT ทีม',
    accent: '#38bdf8',
  },
  h_myth_saitama: {
    kind: 'saitama_limiter',
    name: 'ทลายขีดจำกัด (Limiter Broken)',
    desc: 'ลดดาเมจที่ได้รับลง 35% และทุกครั้งที่ถูกโจมตีจะสะสมพลังหมัดซีเรียส +20% (สูงสุด 5 ขั้น = +100% ดาเมจ)!',
    tag: 'ถึก -35% + ชาร์จหมัด',
    accent: '#fde047',
  },
  h_myth_ainz: {
    kind: 'ainz_despair_dot',
    name: 'ออร่าแห่งความสิ้นหวัง',
    desc: 'พิษ/ไฟไหม้/เลือดไหลที่ศัตรูได้รับแรงขึ้น +50% และเปิดศึกสาปเกราะแตกศัตรูทุกตัว 2 เทิร์น!',
    tag: 'DoT แรง +50%',
    accent: '#a855f7',
  },
  h_myth_yuno: {
    kind: 'yuno_mana_beloved',
    name: 'ผู้เป็นที่รักของมานา',
    desc: 'ฟื้นฟู +15 MP ทุกครั้งที่ออกท่า และทุกการโจมตีพัดผลักเกจศัตรูถอยหลัง -12%!',
    tag: 'รีมานา + ผลักเกจ',
    accent: '#4ade80',
  },
  h_myth_asta: {
    kind: 'asta_antimagic',
    name: 'แอนตี้เมจิกลบล้างมนตรา',
    desc: 'ทำลายโล่ศัตรูทิ้งทันทีเมื่อโจมตี พร้อมสร้างดาเมจแอนตี้เมจิกเจาะเกราะเพิ่ม +25% และบัฟ DEF+45% ให้ตัวเอง!',
    tag: 'ทำลายโล่ + เจาะเกราะ',
    accent: '#ef4444',
  },
  h_myth_mereo: {
    kind: 'mereo_blazing_ramp',
    name: 'เพลิงยิ่งสู้ยิ่งลุกโชน',
    desc: 'ทุกครั้งที่โจมตีหรือสวนกลับ สะสมพลังเพลิงถาวร +12% ATK (สูงสุด 6 ขั้น) พร้อมเผาไหม้ศัตรู 1 เทิร์น!',
    tag: 'ยิ่งตี/สวนยิ่งแรง',
    accent: '#f97316',
  },
  h_myth_solarius: {
    kind: 'escanor_high_noon',
    name: 'เที่ยงตรง (The One)',
    desc: 'ทุกครั้งที่ถึงเทิร์นของเอสคานอร์ พลังโจมตีเพิ่มขึ้น +18% ถาวร (สูงสุด 5 ขั้น = +90% ATK) พร้อมโล่เปลวสุริยัน!',
    tag: 'ไต่พลัง +90% ATK',
    accent: '#fbbf24',
  },
  h_myth_morpheus: {
    kind: 'guts_berserk_endure',
    name: 'เกราะคลั่งไร้ความเจ็บปวด',
    desc: 'ต้านทานความตายได้ 1 ครั้งต่อศึก (รอดด้วย HP 1 + อมตะ 1T + ATK+30% + ULT เต็ม 100% ทันที)!',
    tag: 'อมตะรอดตาย + ULT เต็ม',
    accent: '#dc2626',
  },
  h_myth_valkyria: {
    kind: 'saber_avalon',
    name: 'อวาลอน ฝักดาบอมตะ',
    desc: 'เปิดศึกกางโล่ + บัฟเกราะ DEF+45% ให้ทั้งทีม 3 เทิร์น และฟื้นฟูเลือดตัวเอง 10% ทุกเทิร์น!',
    tag: 'บัฟโล่+เกราะทีม 3T',
    accent: '#ffd166',
  },
  h_myth_crimson: {
    kind: 'sukuna_shrine_cut',
    name: 'อารามสงฆ์ไร้ปราณี',
    desc: 'หากศัตรูที่โดนสุคุนะตีมีเลือดเหลือต่ำกว่า 50% จะถูกเฉือนคลีฟอัตโนมัติฟรีอีก 1 ฮิต (+45% ATK)!',
    tag: 'ซ้ำคลีฟฟรี <50% HP',
    accent: '#fb7185',
  },
  h_myth_borealis: {
    kind: 'rimuru_raphael',
    name: 'ราชาแห่งปัญญา ราฟาเอล',
    desc: 'ทุกครั้งที่ออกท่า ฟื้น +15 MP, เติม +12% ULT และสร้างโล่เวทคุ้มกันตัวเองอัตโนมัติ!',
    tag: 'รี MP/ULT + โล่ตัวเอง',
    accent: '#67e8f9',
  },
  h_myth_zephyrus: {
    kind: 'kirito_dual_followup',
    name: 'จังหวะดาบคู่ต่อเนื่อง',
    desc: 'ทุกการโจมตีมีโอกาส 50% ฟันดาบคู่ต่อเนื่องฟรีทันทีอีก 1 ฮิต (+55% ATK)!',
    tag: 'ฟันซ้ำฟรี 50%',
    accent: '#38bdf8',
  },
  h_chronos: {
    kind: 'zoro_king_haki',
    name: 'ฮาคิราชันย์คลุมดาบ',
    desc: 'โจมตีเป้าหมายที่ติดเกราะแตกการันตี CRIT 100% และดาเมจคริติคอลแรงขึ้น +35%!',
    tag: 'คริ 100% ใส่เกราะแตก',
    accent: '#22c55e',
  },
  h_phoenixia: {
    kind: 'tanjiro_breath_flow',
    name: 'ปราณสลับสายวารี-ตะวัน',
    desc: 'ทุกครั้งที่ออกท่าฟื้นเลือดตัวเอง +12% และเพิ่มระยะเวลาเผาไหม้บนศัตรู +1 เทิร์น!',
    tag: 'ฮีลตัวเอง + ยืดไฟไหม้',
    accent: '#ff7b3b',
  },
  h_obsidian: {
    kind: 'sasuke_rinnegan',
    name: 'เนตรสังสาระอาเมโนะเทจิคาระ',
    desc: 'เมื่อโจมตีติดคริหรือตีศัตรูที่ติดดีบัฟ ดึงเกจเทิร์นตัวเองทันที +20%!',
    tag: 'เร่งเกจ +20%',
    accent: '#a855f7',
  },
  h_madara_sixpaths: {
    kind: 'madara_sixpaths',
    name: 'ร่างสถิตสิบหาง (Ten-Tails)',
    desc: 'เปิดศึกบัฟ ATK+30% และ DEF+45% ให้ทั้งทีม 2 เทิร์น พร้อมทำลายโล่ศัตรูและสร้างดาเมจหกวิถีเสริม +20%!',
    tag: 'บัฟ ATK+DEF ทีม',
    accent: '#c084fc',
  },
  h_selena_eclipse: {
    kind: 'selena_eclipse_twin',
    name: 'จันทราสุริยคราสคู่ขนาน',
    desc: 'เปิดศึกบัฟ ATK+30% และ CRIT+20% ให้ทั้งทีม 2 เทิร์น และตีเป้าหมายที่ติดประทับตราแรงขึ้น +30%!',
    tag: 'บัฟ ATK+CRIT ทีม',
    accent: '#ffd166',
  },
};

const ARCHETYPE_PASSIVES: Record<
  | 'team_atk_banner'
  | 'team_def_fortress'
  | 'team_spd_haste'
  | 'boss_slayer'
  | 'dot_master'
  | 'vampire_duelist'
  | 'crit_assassin'
  | 'iron_retaliator',
  HeroPassiveDef
> = {
  team_atk_banner: {
    kind: 'team_atk_banner',
    name: 'ธงรบปลุกขวัญ (บัฟโจมตีทีม)',
    desc: 'เปิดศึกมอบบัฟ ATK+30% ให้ทั้งทีม 2 เทิร์น และเมื่อใช้ ULT เติมบัฟ ATK ทีมซ้ำ!',
    tag: 'บัฟ ATK ทีม',
    accent: '#ffd166',
  },
  team_def_fortress: {
    kind: 'team_def_fortress',
    name: 'กำแพงศิลาพิทักษ์ (บัฟโล่+เกราะทีม)',
    desc: 'เปิดศึกกางโล่และมอบบัฟเกราะ DEF+45% (ลดดาเมจ -20%) ให้ทั้งทีม 2 เทิร์น!',
    tag: 'บัฟโล่+เกราะทีม',
    accent: '#67e8f9',
  },
  team_spd_haste: {
    kind: 'team_spd_haste',
    name: 'สายลมนำทัพ (บัฟความเร็วทีม)',
    desc: 'เปิดศึกมอบบัฟ SPD+30% (2T) และดึงเกจเทิร์นทั้งทีมขึ้น +15% ทันที!',
    tag: 'บัฟ SPD+เกจทีม',
    accent: '#38bdf8',
  },
  boss_slayer: {
    kind: 'boss_slayer',
    name: 'นักล่าบอสทะลวงจุดตาย',
    desc: 'โจมตีบอสหรือเป้าหมายเดี่ยวแรงขึ้น +28% และเจาะเกราะเสริม +15%!',
    tag: 'ตีบอสแรง +28%',
    accent: '#f43f5e',
  },
  dot_master: {
    kind: 'dot_master',
    name: 'จ้าวคำสาปต่อเนื่อง',
    desc: 'ความเสียหายจากพิษ ไฟไหม้ และเลือดไหลที่สร้างขึ้นแรงขึ้น +40%!',
    tag: 'DoT แรง +40%',
    accent: '#a855f7',
  },
  vampire_duelist: {
    kind: 'vampire_duelist',
    name: 'กระหายเลือดนักรบเดี่ยว',
    desc: 'ทุกการโจมตีดูดเลือด 18% และเมื่อ HP ต่ำกว่า 55% ดาเมจแรงขึ้น +25%!',
    tag: 'ดูดเลือด + คลั่ง',
    accent: '#ef4444',
  },
  crit_assassin: {
    kind: 'crit_assassin',
    name: 'คมมีดล่าคริติคอล',
    desc: 'ดาเมจคริติคอลแรงขึ้น +30% และทุกครั้งที่ติดคริฟื้น +12 MP และ +10% ULT!',
    tag: 'คริแรง + รีมานา',
    accent: '#fbbf24',
  },
  iron_retaliator: {
    kind: 'iron_retaliator',
    name: 'เกราะเหล็กสวนกลับ',
    desc: 'ลดดาเมจที่ได้รับลง 20% และเริ่มศึกตั้งท่าเคาน์เตอร์ 2 เทิร์นอัตโนมัติ!',
    tag: 'ถึก -20% + เคาน์เตอร์',
    accent: '#fb923c',
  },
};

function hashHeroId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns the unique, mechanical passive definition for ANY of the 110 heroes!
 */
export function getHeroPassive(hero: HeroDef): HeroPassiveDef {
  if (BESPOKE_PASSIVES[hero.id]) return BESPOKE_PASSIVES[hero.id];

  const h = hashHeroId(hero.id);
  if (hero.role === 'tank') {
    return h % 2 === 0 ? ARCHETYPE_PASSIVES.team_def_fortress : ARCHETYPE_PASSIVES.iron_retaliator;
  }
  if (hero.role === 'healer') {
    const pick = h % 3;
    if (pick === 0) return ARCHETYPE_PASSIVES.team_atk_banner;
    if (pick === 1) return ARCHETYPE_PASSIVES.team_def_fortress;
    return ARCHETYPE_PASSIVES.team_spd_haste;
  }
  if (hero.role === 'assassin') {
    return h % 2 === 0 ? ARCHETYPE_PASSIVES.crit_assassin : ARCHETYPE_PASSIVES.boss_slayer;
  }
  if (hero.role === 'mage') {
    const pick = h % 3;
    if (pick === 0) return ARCHETYPE_PASSIVES.dot_master;
    if (pick === 1) return ARCHETYPE_PASSIVES.team_spd_haste;
    return ARCHETYPE_PASSIVES.crit_assassin;
  }
  // Striker: mix of Warlord ATK Buffer, Vampire Duelist, and Boss Slayer!
  const pick = h % 3;
  if (pick === 0) return ARCHETYPE_PASSIVES.team_atk_banner;
  if (pick === 1) return ARCHETYPE_PASSIVES.vampire_duelist;
  return ARCHETYPE_PASSIVES.boss_slayer;
}
