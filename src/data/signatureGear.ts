import type { GearItem, SignatureWeaponBonus } from '../types/game';

function mkSigWeapon(
  id: string,
  name: string,
  rarity: GearItem['rarity'],
  pool: GearItem['pool'],
  signatureHeroId: string,
  shape: string,
  atk: number,
  crit: number,
  luck: number,
  palette: GearItem['palette'],
  signatureBonus: SignatureWeaponBonus
): GearItem {
  return {
    id,
    name,
    slot: 'weapon',
    rarity,
    pool,
    signatureHeroId,
    signatureBonus,
    description: `อาวุธประจำตัว! เมื่อสวมให้เจ้าของจะปลดล็อก "${signatureBonus.title}": ${signatureBonus.desc}`,
    atk,
    luck,
    crit,
    shape,
    palette,
  };
}

export const SIGNATURE_AND_LIMITED_GEAR: GearItem[] = [
  // =========================================================
  // FEATURED LIMITED EVENT SIGNATURE WEAPON (SIX PATHS MADARA!)
  // =========================================================
  mkSigWeapon(
    'w_madara_sixpaths_staff',
    'คทาเซียนหกวิถี & ลูกแก้วแสวงสัจจะ',
    'mythic',
    'limited',
    'h_madara_sixpaths',
    'staff',
    50,
    22,
    20,
    { primary: '#e2e8f0', secondary: '#18181b', accent: '#a855f7', glow: '#c084fc' },
    {
      title: 'สัจจะหกวิถีไร้เทียมทาน',
      desc: 'สกิลแรงขึ้น +38%, SPD +8, CRIT +16% และระเบิดลูกแก้วแสวงสัจจะเสริมทุกสกิล!',
      skillDmgPct: 38,
      bonusCrit: 16,
      bonusSpd: 8,
      vfxColor: '#c084fc',
      extraEffect: 'burn_burst',
    }
  ),

  // =========================================================
  // RETIRED LEGACY LIMITED SIGNATURE WEAPON (SELENA — OFF-BANNER)
  // =========================================================
  mkSigWeapon(
    'w_eclipse_solblade',
    'ดาบจันทราสุริยคราส',
    'mythic',
    'retired',
    'h_selena_eclipse',
    'dragonblade',
    48,
    20,
    18,
    { primary: '#fff5b8', secondary: '#581c87', accent: '#ff4d8d', glow: '#ffd166' },
    {
      title: 'สุริยคราสซ้อนทับ',
      desc: 'สกิลแรงขึ้น +35%, SPD +8, CRIT +15% และระเบิดคลื่นสุริยคราสเสริมทุกสกิล!',
      skillDmgPct: 35,
      bonusCrit: 15,
      bonusSpd: 8,
      vfxColor: '#ffd166',
      extraEffect: 'burn_burst',
    }
  ),

  // =========================================================
  // 5 SECRET SIGNATURE WEAPONS (0.05% ULTRA-RARE!)
  // =========================================================
  mkSigWeapon(
    'w_sig_sec_aether',
    'หอกพลิกฟ้าอามะโนะฮาโกะ',
    'secret',
    'secret',
    'h_sec_aether',
    'staff',
    62,
    24,
    24,
    { primary: '#67fff0', secondary: '#0f172a', accent: '#c084fc', glow: '#00f5d4' },
    {
      title: 'มุเก็น ไร้ขีดจำกัด',
      desc: 'อาวุธประจำตัวโกโจ! สกิลแรงขึ้น +45%, SPD +14, CRIT +20% ปล่อยคลื่นฟ้าม่วงฟาดทั้งสนาม!',
      skillDmgPct: 45,
      bonusCrit: 20,
      bonusSpd: 14,
      vfxColor: '#00f5d4',
      extraEffect: 'storm_chain',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_nyx',
    'ดาบโทสึกะแห่งซุซาโนะโอะ',
    'secret',
    'secret',
    'h_sec_nyx',
    'katana',
    64,
    28,
    18,
    { primary: '#ef4444', secondary: '#18181b', accent: '#ff2e63', glow: '#ef4444' },
    {
      title: 'เนตรวงแหวนหมื่นบุปผา',
      desc: 'อาวุธประจำตัวอุจิวะ อิทาจิ! สกิลแรงขึ้น +45%, SPD +15, CRIT +25% ปลดปล่อยเปลวเพลิงทมิฬและคมดาบปลิดชีพ!',
      skillDmgPct: 45,
      bonusCrit: 25,
      bonusSpd: 15,
      vfxColor: '#ef4444',
      extraEffect: 'execute_nova',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_ignis',
    'วงจักรดาวกระจายบาเรียน',
    'secret',
    'secret',
    'h_sec_ignis',
    'dragonblade',
    66,
    24,
    18,
    { primary: '#ff7b3b', secondary: '#450a0a', accent: '#fde047', glow: '#ff5733' },
    {
      title: 'จักระเก้าหางบาเรียน',
      desc: 'อาวุธประจำตัวนารูโตะ! สกิลแรงขึ้น +45%, SPD +12, CRIT +20% ระเบิดเพลิงทองทะลุเกราะ!',
      skillDmgPct: 45,
      bonusCrit: 20,
      bonusSpd: 12,
      vfxColor: '#ff5733',
      extraEffect: 'burn_burst',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_glacia',
    'สนับมือสายฟ้าแห่งนิกะ',
    'secret',
    'secret',
    'h_sec_glacia',
    'dragonblade',
    64,
    22,
    26,
    { primary: '#ffffff', secondary: '#f59e0b', accent: '#fde047', glow: '#ffd166' },
    {
      title: 'จังหวะกลองแห่งเสรีภาพ',
      desc: 'อาวุธประจำตัวลูฟี่ เกียร์ 5! สกิลแรงขึ้น +45%, SPD +13 พร้อมกางโล่เมฆขาวทั้งทีม!',
      skillDmgPct: 45,
      bonusCrit: 18,
      bonusSpd: 13,
      vfxColor: '#ffd166',
      extraEffect: 'shield_wave',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_zeus',
    'ดาบเท็นสะ ซันเงสึ (True Bankai)',
    'secret',
    'secret',
    'h_sec_zeus',
    'katana',
    64,
    24,
    20,
    { primary: '#18181b', secondary: '#f8fafc', accent: '#ff2e63', glow: '#ff2e63' },
    {
      title: 'เขี้ยวจันทราทมิฬ (Getsuga)',
      desc: 'อาวุธประจำตัวอิจิโกะ! สกิลแรงขึ้น +45%, SPD +14 ฟาดสายฟ้าโลหิตทั้งสนาม + ฟื้น MP!',
      skillDmgPct: 45,
      bonusCrit: 20,
      bonusSpd: 14,
      vfxColor: '#ff2e63',
      extraEffect: 'storm_chain',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_madoka',
    'ธนูกฎแห่งวัฏจักรนิรันดร์',
    'secret',
    'secret',
    'h_sec_madoka',
    'bow',
    62,
    26,
    20,
    { primary: '#fdf2f8', secondary: '#ec4899', accent: '#f9a8d4', glow: '#f472b6' },
    {
      title: 'ศรแห่งความหวังนิรันดร์',
      desc: 'อาวุธประจำตัวอัลติเมท มาโดกะ! สกิลแรง/ฮีลขึ้น +45%, SPD +13 พร้อมกางโล่แสงคุ้มครองทั้งทีม!',
      skillDmgPct: 45,
      bonusCrit: 18,
      bonusSpd: 13,
      vfxColor: '#f472b6',
      extraEffect: 'shield_wave',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_beerus',
    'ลูกแก้วเทพทำลายล้างฮาไค',
    'secret',
    'secret',
    'h_sec_beerus',
    'staff',
    65,
    24,
    24,
    { primary: '#a855f7', secondary: '#1e1b4b', accent: '#e879f9', glow: '#d946ef' },
    {
      title: 'เจตจำนงแห่งการลบสสาร',
      desc: 'อาวุธประจำตัวท่านบีรุส! สกิลแรงขึ้น +45%, SPD +13, CRIT +22% ระเบิดคลื่นฮาไคทะลุเกราะ!',
      skillDmgPct: 45,
      bonusCrit: 22,
      bonusSpd: 13,
      vfxColor: '#d946ef',
      extraEffect: 'burn_burst',
    }
  ),
  mkSigWeapon(
    'w_sig_sec_shinra',
    'ปีกสุริยันอะโดลล่า',
    'secret',
    'secret',
    'h_sec_shinra',
    'dragonblade',
    64,
    24,
    24,
    { primary: '#fef08a', secondary: '#dc2626', accent: '#fb923c', glow: '#fbbf24' },
    {
      title: 'เปลวเพลิงปฐมกาลสร้างโลก',
      desc: 'อาวุธประจำตัวชินระ บันโชแมน! สกิลแรงขึ้น +45%, SPD +14, CRIT +22% ฟาดคลื่นไฟทั้งสนาม + ฟื้น MP!',
      skillDmgPct: 45,
      bonusCrit: 22,
      bonusSpd: 14,
      vfxColor: '#fb923c',
      extraEffect: 'storm_chain',
    }
  ),

  // =========================================================
  // 7 MYTHIC SIGNATURE WEAPONS (4 LIMITED + 3 STANDARD)
  // (h_obsidian uses w_abyss_scythe, h_myth_solarius uses w_excalibur_prism)
  // =========================================================
  mkSigWeapon(
    'w_sig_valkyria',
    'ทวนปีกทองวัลคีเรีย',
    'mythic',
    'limited',
    'h_myth_valkyria',
    'spear',
    46,
    18,
    16,
    { primary: '#fef08a', secondary: '#92400e', accent: '#ffffff', glow: '#ffd166' },
    {
      title: 'เกราะปีกเทพธิดา',
      desc: 'สกิลแรงขึ้น +32%, SPD +7, กางโล่แสงทั้งทีมทุกครั้งที่ออกสกิล!',
      skillDmgPct: 32,
      bonusCrit: 12,
      bonusSpd: 7,
      vfxColor: '#ffd166',
      extraEffect: 'shield_wave',
    }
  ),
  mkSigWeapon(
    'w_sig_crimson',
    'ดาบใหญ่โลหิตมังกร',
    'mythic',
    'limited',
    'h_myth_crimson',
    'greatsword',
    49,
    19,
    12,
    { primary: '#ff3b3b', secondary: '#450a0a', accent: '#ffd166', glow: '#ef4444' },
    {
      title: 'คลั่งโลหิตมังกร',
      desc: 'สกิลแรงขึ้น +35%, CRIT +16%, ดูดเลือดฟื้นฟูทุกครั้งที่โจมตี!',
      skillDmgPct: 35,
      bonusCrit: 16,
      bonusSpd: 6,
      vfxColor: '#ff4d6d',
      extraEffect: 'lifesteal',
    }
  ),
  mkSigWeapon(
    'w_sig_borealis',
    'คทาแสงเหนือบอเรลิส',
    'mythic',
    'limited',
    'h_myth_borealis',
    'staff',
    45,
    17,
    18,
    { primary: '#67e8f9', secondary: '#155e75', accent: '#a855f7', glow: '#67e8f9' },
    {
      title: 'ม่านแสงเหนือ',
      desc: 'สกิลแรงขึ้น +34%, SPD +8, สายฟ้าแสงเหนือชิ่งศัตรูทุกตัว!',
      skillDmgPct: 34,
      bonusCrit: 14,
      bonusSpd: 8,
      vfxColor: '#67e8f9',
      extraEffect: 'storm_chain',
    }
  ),
  mkSigWeapon(
    'w_sig_zephyrus',
    'คาตานะพายุพันคม',
    'mythic',
    'limited',
    'h_myth_zephyrus',
    'katana',
    47,
    22,
    14,
    { primary: '#7dd3fc', secondary: '#1e3a8a', accent: '#ffffff', glow: '#38bdf8' },
    {
      title: 'สายลมปลิดชีพ',
      desc: 'สกิลแรงขึ้น +34%, SPD +11, CRIT +18% ปลิดชีพศัตรูสุดโหด!',
      skillDmgPct: 34,
      bonusCrit: 18,
      bonusSpd: 11,
      vfxColor: '#38bdf8',
      extraEffect: 'execute_nova',
    }
  ),
  mkSigWeapon(
    'w_sig_chronos',
    'คทาห้วงเวลาโครนอส',
    'mythic',
    'standard',
    'h_chronos',
    'staff',
    44,
    17,
    16,
    { primary: '#38bdf8', secondary: '#1e1b4b', accent: '#ffd166', glow: '#38bdf8' },
    {
      title: 'นาฬิกาหยุดเวลา',
      desc: 'สกิลแรงขึ้น +32%, SPD +10, ฟาดสายฟ้าเวลาและฟื้น MP!',
      skillDmgPct: 32,
      bonusCrit: 12,
      bonusSpd: 10,
      vfxColor: '#38bdf8',
      extraEffect: 'storm_chain',
    }
  ),
  mkSigWeapon(
    'w_sig_phoenixia',
    'คทาขนนกฟีนิกซ์สุริยัน',
    'mythic',
    'standard',
    'h_phoenixia',
    'staff',
    43,
    15,
    18,
    { primary: '#ff9f43', secondary: '#991b1b', accent: '#fff199', glow: '#ffd166' },
    {
      title: 'เปลวไฟคืนชีพ',
      desc: 'สกิลฮีล/โจมตีแรงขึ้น +32%, SPD +7, แจกโล่เปลวไฟทั้งทีม!',
      skillDmgPct: 32,
      bonusCrit: 10,
      bonusSpd: 7,
      vfxColor: '#ff9f43',
      extraEffect: 'shield_wave',
    }
  ),
  mkSigWeapon(
    'w_sig_morpheus',
    'เคียวจันทราทมิฬ',
    'mythic',
    'standard',
    'h_myth_morpheus',
    'scythe',
    45,
    19,
    14,
    { primary: '#c084fc', secondary: '#2e1065', accent: '#ff4d8d', glow: '#c084fc' },
    {
      title: 'นิทราไร้สิ้นสุด',
      desc: 'สกิลแรงขึ้น +34%, CRIT +15%, ดูดกลืนพลังชีวิตศัตรู!',
      skillDmgPct: 34,
      bonusCrit: 15,
      bonusSpd: 7,
      vfxColor: '#c084fc',
      extraEffect: 'lifesteal',
    }
  ),

  // =========================================================
  // 13 LEGENDARY SIGNATURE WEAPONS (6 LIMITED + 7 STANDARD)
  // (h_drago uses w_flame_greatsword, h_aurora uses w_solar_lance)
  // =========================================================
  mkSigWeapon('w_sig_noctis', 'คมเขี้ยวเงาจันทรา', 'legendary', 'standard', 'h_noctis', 'katana', 28, 16, 8, { primary: '#d8b4fe', secondary: '#3b0764', accent: '#ff4d8d', glow: '#c084fc' }, { title: 'รอยฟันเงาคู่', desc: 'สกิลแรงขึ้น +26%, SPD +6, CRIT +12% ปลิดชีพเฉียบขาด!', skillDmgPct: 26, bonusCrit: 12, bonusSpd: 6, vfxColor: '#c084fc', extraEffect: 'execute_nova' }),
  mkSigWeapon('w_sig_kagura', 'คทากระดิ่งมิโกะ', 'legendary', 'limited', 'h_leg_kagura', 'staff', 27, 11, 14, { primary: '#fda4af', secondary: '#991b1b', accent: '#ffd166', glow: '#ff70a6' }, { title: 'รำเพลิงศักดิ์สิทธิ์', desc: 'สกิลแรง/ฮีล +28%, กางโล่คุ้มกันทั้งทีม!', skillDmgPct: 28, bonusCrit: 10, bonusSpd: 6, vfxColor: '#ff70a6', extraEffect: 'shield_wave' }),
  mkSigWeapon('w_sig_ryoma', 'คาตานะอัสนีขาว', 'legendary', 'limited', 'h_leg_ryoma', 'katana', 30, 17, 10, { primary: '#f8fafc', secondary: '#1e3a8a', accent: '#38bdf8', glow: '#7dd3fc' }, { title: 'อิไอชั่วพริบตา', desc: 'สกิลแรงขึ้น +28%, SPD +9, CRIT +14%!', skillDmgPct: 28, bonusCrit: 14, bonusSpd: 9, vfxColor: '#38bdf8', extraEffect: 'execute_nova' }),
  mkSigWeapon('w_sig_freya', 'ธนูเกล็ดหิมะเหมันต์', 'legendary', 'limited', 'h_leg_freya', 'bow', 29, 15, 11, { primary: '#67e8f9', secondary: '#0c4a6e', accent: '#ffffff', glow: '#67e8f9' }, { title: 'ศรน้ำแข็งกระจาย', desc: 'สกิลแรงขึ้น +28%, ชิ่งพลังเย็นทั่วสนาม!', skillDmgPct: 28, bonusCrit: 12, bonusSpd: 7, vfxColor: '#67e8f9', extraEffect: 'storm_chain' }),
  mkSigWeapon('w_sig_lucifer', 'ดาบใหญ่ปีกทมิฬ', 'legendary', 'limited', 'h_leg_lucifer', 'greatsword', 31, 14, 9, { primary: '#a855f7', secondary: '#1e1b4b', accent: '#ff4d6d', glow: '#c084fc' }, { title: 'ทัณฑ์ทูตตกสวรรค์', desc: 'สกิลแรงขึ้น +28%, ดูดเลือดศัตรูทุกสกิล!', skillDmgPct: 28, bonusCrit: 12, bonusSpd: 5, vfxColor: '#c084fc', extraEffect: 'lifesteal' }),
  mkSigWeapon('w_sig_apollo', 'ธนูทองคำสุริยเทพ', 'legendary', 'limited', 'h_leg_apollo', 'bow', 30, 16, 12, { primary: '#fde047', secondary: '#b45309', accent: '#ffffff', glow: '#ffd166' }, { title: 'ศรตะวันแผดเผา', desc: 'สกิลแรงขึ้น +28%, ระเบิดไฟสุริยันเสริม!', skillDmgPct: 28, bonusCrit: 14, bonusSpd: 7, vfxColor: '#ffd166', extraEffect: 'burn_burst' }),
  mkSigWeapon('w_sig_leviathan', 'ตรีศูลมหาสมุทร', 'legendary', 'limited', 'h_leg_leviathan', 'spear', 28, 12, 12, { primary: '#38bdf8', secondary: '#0c4a6e', accent: '#67e8f9', glow: '#38bdf8' }, { title: 'คลื่นยักษ์พิทักษ์', desc: 'สกิลแรงขึ้น +26%, มอบโล่น้ำแข็งทั้งทีม!', skillDmgPct: 26, bonusCrit: 10, bonusSpd: 6, vfxColor: '#38bdf8', extraEffect: 'shield_wave' }),
  mkSigWeapon('w_sig_titus', 'ขวานราชันย์ทองคำ', 'legendary', 'standard', 'h_leg_titus', 'axe', 27, 11, 10, { primary: '#fbbf24', secondary: '#78350f', accent: '#ffffff', glow: '#ffd166' }, { title: 'ปราการทองคำ', desc: 'สกิลแรงขึ้น +25%, โล่ทัพหน้าสุดแกร่ง!', skillDmgPct: 25, bonusCrit: 10, bonusSpd: 5, vfxColor: '#ffd166', extraEffect: 'shield_wave' }),
  mkSigWeapon('w_sig_sylvia', 'คทามหาวายุคราม', 'legendary', 'standard', 'h_leg_sylvia', 'staff', 28, 13, 11, { primary: '#60a5fa', secondary: '#1e3a8a', accent: '#e0f2fe', glow: '#38bdf8' }, { title: 'พายุสายฟ้าชิ่ง', desc: 'สกิลแรงขึ้น +26%, ชิ่งสายฟ้าทั้งสนาม + ฟื้น MP!', skillDmgPct: 26, bonusCrit: 11, bonusSpd: 7, vfxColor: '#38bdf8', extraEffect: 'storm_chain' }),
  mkSigWeapon('w_sig_dante', 'ดาบเพลิงนักล่าปีศาจ', 'legendary', 'standard', 'h_leg_dante', 'sword', 29, 15, 9, { primary: '#ef4444', secondary: '#450a0a', accent: '#fde047', glow: '#ff5733' }, { title: 'คอมโบเพลิงคลั่ง', desc: 'สกิลแรงขึ้น +26%, ระเบิดไฟเสริมทุกจังหวะ!', skillDmgPct: 26, bonusCrit: 13, bonusSpd: 7, vfxColor: '#ff5733', extraEffect: 'burn_burst' }),
  mkSigWeapon('w_sig_lilith', 'เคียวแม่มดจันทรา', 'legendary', 'standard', 'h_leg_lilith', 'scythe', 28, 14, 11, { primary: '#f0abfc', secondary: '#4a044e', accent: '#ff4d8d', glow: '#e879f9' }, { title: 'ดูดวิญญาณรัตติกาล', desc: 'สกิลแรงขึ้น +26%, ดูดเลือดฟื้นฟูตัวเอง!', skillDmgPct: 26, bonusCrit: 12, bonusSpd: 6, vfxColor: '#e879f9', extraEffect: 'lifesteal' }),
  mkSigWeapon('w_sig_seraph', 'คทาอรุณรุ่งศักดิ์สิทธิ์', 'legendary', 'standard', 'h_leg_seraph', 'staff', 26, 10, 14, { primary: '#fef9c3', secondary: '#ca8a04', accent: '#ffffff', glow: '#ffd166' }, { title: 'พรแสงบริสุทธิ์', desc: 'สกิลฮีล/โล่แรงขึ้น +26%, แจกโล่แสงทั้งทีม!', skillDmgPct: 26, bonusCrit: 10, bonusSpd: 6, vfxColor: '#ffd166', extraEffect: 'shield_wave' }),
  mkSigWeapon('w_sig_bjorn', 'ขวานยักษ์ทุ่งหิมะ', 'legendary', 'standard', 'h_leg_bjorn', 'axe', 28, 12, 9, { primary: '#93c5fd', secondary: '#1e293b', accent: '#e0f2fe', glow: '#67e8f9' }, { title: 'พายุขวานเหมันต์', desc: 'สกิลแรงขึ้น +25%, กางโล่น้ำแข็งให้ทีม!', skillDmgPct: 25, bonusCrit: 11, bonusSpd: 5, vfxColor: '#67e8f9', extraEffect: 'shield_wave' }),

  // =========================================================
  // LIMITED & SECRET NON-WEAPON EQUIPMENT (NO PETS!)
  // =========================================================
  { id: 'o_lim_eclipse_aegis', name: 'พัดกุนไบอุจิวะ (LIMITED)', slot: 'offhand', rarity: 'mythic', pool: 'limited', setId: 'celestial', description: 'พัดศึกในตำนานของมาดาระ สะท้อนแรงปะทะและเสริมเกราะมหาศาล', atk: 30, luck: 18, crit: 16, shape: 'aegis', palette: { primary: '#e2e8f0', secondary: '#4c1d95', accent: '#a855f7', glow: '#c084fc' } },
  { id: 'h_lim_eclipse_crown', name: 'หน้าผากเนตรสังสาระหกวิถี (LIMITED)', slot: 'hat', rarity: 'mythic', pool: 'limited', setId: 'celestial', description: 'พลังเนตรสังสาระลิมิเต็ด เพิ่มคริติคอลและพลังจักระขั้นสูงสุด', atk: 28, luck: 18, crit: 20, shape: 'crown', palette: { primary: '#f8fafc', secondary: '#581c87', accent: '#ef4444', glow: '#c084fc' } },
  { id: 'a_lim_eclipse_gown', name: 'เสื้อคลุมเซียนหกวิถี (LIMITED)', slot: 'armor', rarity: 'legendary', pool: 'limited', setId: 'celestial', description: 'เสื้อคลุมสีขาวประดับมากาทามะของร่างสถิตสิบหาง', atk: 21, luck: 14, crit: 12, shape: 'dragon_plate', palette: { primary: '#f1f5f9', secondary: '#18181b', accent: '#a855f7', glow: '#c084fc' } },
  { id: 'c_lim_eclipse_wings', name: 'วงแหวนลูกแก้วแสวงสัจจะ (LIMITED)', slot: 'wings', rarity: 'mythic', pool: 'limited', setId: 'celestial', description: 'ลูกแก้วแสวงสัจจะ 6 ลูกหมุนรอบหลัง เร่งความเร็ว SPD ขั้นสุด!', atk: 31, luck: 20, crit: 18, shape: 'angel_wings', palette: { primary: '#18181b', secondary: '#4c1d95', accent: '#c084fc', glow: '#e879f9' } },

  { id: 'o_lim_storm_tome', name: 'ตำราอัสนีสวรรค์ (LIMITED)', slot: 'offhand', rarity: 'epic', pool: 'limited', description: 'คัมภีร์สายฟ้าลิมิเต็ด เพิ่มคริติคอลและสปีด', atk: 13, luck: 9, crit: 10, shape: 'tome', palette: { primary: '#38bdf8', secondary: '#1e3a8a', accent: '#ffd166', glow: '#38bdf8' } },
  { id: 'h_lim_sakura_tiara', name: 'รัดเกล้าซากุระ (LIMITED)', slot: 'hat', rarity: 'epic', pool: 'limited', description: 'รัดเกล้าเทศกาลลิมิเต็ด งามสง่าและเสริมคริ', atk: 12, luck: 10, crit: 11, shape: 'tiara', palette: { primary: '#fbcfe8', secondary: '#9d174d', accent: '#ffd166', glow: '#f472b6' } },
  { id: 'a_lim_frost_cloak', name: 'เกราะแสงเหนือ (LIMITED)', slot: 'armor', rarity: 'epic', pool: 'limited', description: 'ชุดเกราะเหมันต์ลิมิเต็ดทนทานสูง', atk: 14, luck: 9, crit: 8, shape: 'plate', palette: { primary: '#67e8f9', secondary: '#164e63', accent: '#ffffff', glow: '#67e8f9' } },
  { id: 'c_lim_cyber_scarf', name: 'ผ้าพันคอสายฟ้า (LIMITED)', slot: 'wings', rarity: 'rare', pool: 'limited', description: 'ผ้าพันคอลิมิเต็ดเพิ่มความเร็ว SPD โดดเด่น', atk: 7, luck: 8, crit: 6, shape: 'scarf', palette: { primary: '#38bdf8', secondary: '#0f172a', accent: '#ffd166', glow: '#38bdf8' } },

  // 4 SECRET (0.05%) NON-WEAPON GEAR ACROSS OFFHAND / HAT / ARMOR / WINGS
  { id: 'o_sec_aegis', name: 'โล่ปฐมกาลนิรันดร์ (ตัวลับ)', slot: 'offhand', rarity: 'secret', pool: 'secret', setId: 'celestial', description: 'อุปกรณ์ลับระดับ 0.05%! โล่แห่งผู้สร้างจักรวาล', atk: 44, luck: 26, crit: 24, shape: 'aegis', palette: { primary: '#67fff0', secondary: '#0f172a', accent: '#ffd166', glow: '#00f5d4' } },
  { id: 'h_sec_halo', name: 'วงแหวนดาราจักร (ตัวลับ)', slot: 'hat', rarity: 'secret', pool: 'secret', setId: 'celestial', description: 'อุปกรณ์ลับระดับ 0.05%! มงกุฎแสงแห่งจุดเริ่มต้น', atk: 42, luck: 26, crit: 26, shape: 'halo', palette: { primary: '#00f5d4', secondary: '#1e1b4b', accent: '#ffd166', glow: '#67fff0' } },
  { id: 'a_sec_plate', name: 'เกราะมิติอนันต์ (ตัวลับ)', slot: 'armor', rarity: 'secret', pool: 'secret', setId: 'abyss', description: 'อุปกรณ์ลับระดับ 0.05%! เกราะที่ไร้รอยขีดข่วนจากทุกมิติ', atk: 46, luck: 24, crit: 22, shape: 'dragon_plate', palette: { primary: '#00f5d4', secondary: '#190a2c', accent: '#ffd166', glow: '#67fff0' } },
  { id: 'c_sec_wings', name: 'ปีกห้วงจักรวาล (ตัวลับ)', slot: 'wings', rarity: 'secret', pool: 'secret', setId: 'celestial', description: 'อุปกรณ์ลับระดับ 0.05%! ปีกแสงเร่งความเร็ว SPD เหนือทุกสิ่ง', atk: 46, luck: 28, crit: 24, shape: 'angel_wings', palette: { primary: '#67fff0', secondary: '#1e1b4b', accent: '#ffd166', glow: '#00f5d4' } },
];
