import type { GachaBannerDef } from '../types/game';

export const GACHA_SINGLE_GEM_COST = 100;
export const GACHA_TEN_GEM_COST = 900;
export const SECRET_DROP_RATE = 0.05; // Exact 0.05% for Secret Heroes & Secret Gear!
export const MYTHIC_DROP_RATE = 0.25; // Exact 0.25% for Mythic!
export const PITY_EPIC_LIMIT = 10;
export const PITY_LEGENDARY_LIMIT = 30;
export const PITY_MYTHIC_LIMIT = 100;
export const CODEX_CLAIM_GEMS = 30;

export const GACHA_BANNERS: GachaBannerDef[] = [
  {
    id: 'hero_limited',
    kind: 'hero',
    isLimited: true,
    name: 'ตู้ฮีโร่ลิมิเต็ด: เซียนหกวิถี & เหล่าตำนาน Limited',
    subtitle:
      'รวมฮีโร่ Limited พิเศษ (มาดาระ, เซเบอร์, สุคุนะ, ริมุรุ, คิริโตะ ฯลฯ) — ออก Mythic การันตีสาย Limited 100% (ไม่ล็อกหน้าตู้) + ลุ้นตัวลับ 0.05%!',
    tag: 'EVENT LIMITED',
    accentColor: '#ffd166',
    bgGradient: 'linear-gradient(135deg, #4a154b 0%, #1c103b 100%)',
    rateUpSlots: [],
    featuredIds: ['h_madara_sixpaths', 'h_myth_valkyria', 'h_sec_aether'],
    rateUpHeroOrGearId: 'h_madara_sixpaths',
  },
  {
    id: 'hero_standard',
    kind: 'hero',
    isLimited: false,
    name: 'ตู้ฮีโร่ถาวร (อนิเมะ Pixel RPG 110 ตัว + เทพเจ้า 10 ตัว)',
    subtitle:
      'รวมฮีโร่เทพเจ้าอนิเมะ 32-bit 128x128 ท่านบีรุส มาโดกะ ชินระ วิส อควา ไซตามะ ไอนซ์ ยูโน่ แอสต้า เมเรโอเลโอน่า + ตัวลับ 0.05%!',
    tag: 'ฮีโร่ถาวร',
    accentColor: '#ff4d8d',
    bgGradient: 'linear-gradient(135deg, #3e113d 0%, #1d143d 100%)',
    rateUpSlots: [],
    featuredIds: ['h_sec_beerus', 'h_sec_madoka', 'h_myth_ainz', 'h_myth_saitama'],
  },
  {
    id: 'gear_limited',
    kind: 'gear',
    isLimited: true,
    name: 'ตู้อาวุธประจำตัว & อุปกรณ์ลิมิเต็ด',
    subtitle:
      'รวมอาวุธประจำตัว & อุปกรณ์ Limited 5 ช่อง — ออก Mythic การันตีสาย Limited 100% (ไม่ล็อกหน้าตู้) + ลุ้นอุปกรณ์ลับ 0.05% (ไม่มีสัตว์เลี้ยง)',
    tag: 'SIGNATURE LIMITED',
    accentColor: '#00f5d4',
    bgGradient: 'linear-gradient(135deg, #0c3547 0%, #2b1445 100%)',
    rateUpSlots: ['weapon'],
    featuredIds: ['w_madara_sixpaths_staff', 'c_lim_eclipse_wings', 'w_sig_sec_aether'],
    rateUpHeroOrGearId: 'w_madara_sixpaths_staff',
  },
  {
    id: 'gear_standard',
    kind: 'gear',
    isLimited: false,
    name: 'ตู้อุปกรณ์ถาวร 5 ช่อง',
    subtitle:
      'รวมอาวุธประจำตัวสายถาวร โล่ หมวก เกราะ และปีก (ไม่มีสัตว์เลี้ยง) พร้อมสุ่มค่ารองติดตัว + ลุ้นอุปกรณ์ลับ 0.05%',
    tag: 'อุปกรณ์ถาวร',
    accentColor: '#5ec8ff',
    bgGradient: 'linear-gradient(135deg, #162947 0%, #241b4a 100%)',
    rateUpSlots: [],
    featuredIds: ['w_excalibur_prism', 'w_abyss_scythe', 'w_sig_sec_ignis'],
  },
];

export const GACHA_BANNER_MAP = Object.fromEntries(
  GACHA_BANNERS.map((b) => [b.id, b])
) as Record<GachaBannerDef['id'], GachaBannerDef>;
