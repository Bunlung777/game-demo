import type { GachaBannerDef } from '../types/game';

export const GACHA_SINGLE_GEM_COST = 100;
export const GACHA_TEN_GEM_COST = 900;
export const PITY_EPIC_LIMIT = 10;
export const PITY_LEGENDARY_LIMIT = 30;
export const PITY_MYTHIC_LIMIT = 60;
export const CODEX_CLAIM_GEMS = 30;

export const GACHA_BANNERS: GachaBannerDef[] = [
  {
    id: 'standard',
    name: 'ตู้ผจญภัยรวมตำนาน',
    subtitle: 'รวมอุปกรณ์ครบทั้ง 6 ช่อง 60 ชิ้น โอกาสออกสมดุลทุกสาย',
    tag: 'ALL 60 ITEMS',
    accentColor: '#5ec8ff',
    bgGradient: 'linear-gradient(135deg, #162947 0%, #241b4a 100%)',
    rateUpSlots: [],
    featuredItemIds: ['w_excalibur_prism', 'c_abyss_wings', 'p_azure_dragon'],
  },
  {
    id: 'armory',
    name: 'ตู้คลังศาสตราและชุดเกราะ',
    subtitle: 'Rate-Up x2.5 อาวุธหลัก · โล่/อาวุธรอง · ชุดเกราะ ล่าเซ็ตตีแรง!',
    tag: 'RATE UP อาวุธ/เกราะ',
    accentColor: '#ff7b3b',
    bgGradient: 'linear-gradient(135deg, #421722 0%, #2b1838 100%)',
    rateUpSlots: ['weapon', 'offhand', 'armor'],
    featuredItemIds: ['w_abyss_scythe', 'a_abyss_armor', 'o_abyss_grimoire'],
  },
  {
    id: 'celestial_pets',
    name: 'ตู้ปีกเทพและสัตว์อสูร',
    subtitle: 'Rate-Up x2.5 ปีก/ผ้าคลุม · สัตว์เลี้ยงเทพ · หมวก/มงกุฎ สุดอลังการ!',
    tag: 'RATE UP ปีก/สัตว์เทพ',
    accentColor: '#ffd166',
    bgGradient: 'linear-gradient(135deg, #3d2c10 0%, #2e1945 100%)',
    rateUpSlots: ['wings', 'pet', 'hat'],
    featuredItemIds: ['c_phoenix_wings', 'p_abyss_eye', 'h_seraph_halo'],
  },
];

export const GACHA_BANNER_MAP = Object.fromEntries(
  GACHA_BANNERS.map((b) => [b.id, b])
) as Record<GachaBannerDef['id'], GachaBannerDef>;
