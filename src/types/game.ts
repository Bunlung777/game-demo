export type EnergyLevel = 'light' | 'normal' | 'high';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type GearSlot = 'weapon' | 'offhand' | 'hat' | 'armor' | 'wings' | 'pet';

export type HeroClass = 'knight' | 'mage' | 'assassin';

export type SetId = 'iron' | 'frost' | 'shadow' | 'flame' | 'celestial' | 'abyss';

export type StatKey = 'atk' | 'luck' | 'crit';

export type BannerId = 'standard' | 'armory' | 'celestial_pets';

export type TabKey = 'adventure' | 'gacha' | 'inventory' | 'upgrade' | 'map';

export type MonsterArchetype =
  | 'goblin'
  | 'wolf'
  | 'skeleton'
  | 'lich'
  | 'vampire'
  | 'golem'
  | 'imp'
  | 'wyvern'
  | 'dragon'
  | 'owl'
  | 'phoenix'
  | 'overlord';

export interface Quest {
  id: string;
  title: string;
  energy: EnergyLevel;
  suggestedSec: number;
  custom?: boolean;
}

export interface GearItem {
  id: string;
  name: string;
  slot: GearSlot;
  rarity: Rarity;
  setId?: SetId;
  description: string;
  atk: number;
  luck: number;
  crit: number;
  shape: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    glow?: string;
  };
}

export interface OwnedItem {
  itemId: string;
  stars: number; // 1 to 5
  count: number;
}

export interface GearSetBonus {
  id: SetId;
  name: string;
  color: string;
  bonus2Text: string;
  bonus4Text: string;
  bonus2: { atkPct?: number; luck?: number; crit?: number };
  bonus4: { atkPct?: number; luck?: number; crit?: number };
}

export interface ActiveSetStatus {
  set: GearSetBonus;
  equippedCount: number;
  active2: boolean;
  active4: boolean;
}

export interface GachaBannerDef {
  id: BannerId;
  name: string;
  subtitle: string;
  tag: string;
  accentColor: string;
  bgGradient: string;
  rateUpSlots: GearSlot[];
  featuredItemIds: string[];
}

export interface GachaPullEntry {
  item: GearItem;
  outcome: 'new' | 'upgraded' | 'maxed';
  newStars: number;
  bonusCoins: number;
  isStrongerThanEquipped: boolean;
}

export interface GachaPullResult {
  bannerId: BannerId;
  entries: GachaPullEntry[];
  highestRarity: Rarity;
  usedTickets: number;
  usedGems: number;
  totalBonusCoins: number;
}

export interface MonsterDef {
  id: string;
  name: string;
  title: string;
  archetype: MonsterArchetype;
  baseHp: number;
  isBoss: boolean;
  palette: {
    main: string;
    light: string;
    dark: string;
    accent: string;
    eye: string;
  };
}

export interface ZoneDef {
  id: number;
  name: string;
  subtitle: string;
  theme: {
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    groundTop: string;
    groundBottom: string;
    accent: string;
    decorType: 'forest' | 'crystal' | 'volcano' | 'celestial' | 'abyss';
  };
  monsters: MonsterDef[]; // 3 normal + 1 boss
}

export interface ComputedStats {
  atk: number;
  luck: number;
  crit: number;
  powerRating: number;
  activeSets: ActiveSetStatus[];
}

export interface QuestCompletionResult {
  damage: number;
  isCrit: boolean;
  coinsEarned: number;
  gemsEarned: number;
  ticketsEarned: number;
  expEarned: number;
  leveledUp: boolean;
  newLevel: number;
  monsterDefeated: boolean;
  wasBoss: boolean;
  defeatedMonsterName: string;
  unlockedNewZone: boolean;
  newZoneName?: string;
}

export interface ActiveEncounter {
  zoneIndex: number;
  stageIndex: number; // 0, 1, 2, 3 (3 = boss)
  currentHp: number;
  maxHp: number;
}

export interface PityState {
  epic: number; // guarantees Epic+ at 10
  legendary: number; // guarantees Legendary+ at 30
  mythic: number; // guarantees Mythic at 60
}

export interface SaveState {
  version: number;
  heroClass: HeroClass;
  heroLevel: number;
  heroExp: number;
  coins: number;
  gems: number;
  tickets: number;
  upgrades: Record<StatKey, number>;
  ownedItems: Record<string, OwnedItem>;
  claimedCodexIds: string[];
  equipped: Record<GearSlot, string | null>;
  encounter: ActiveEncounter;
  highestZoneUnlocked: number;
  selectedEnergy: EnergyLevel;
  activeQuestId: string | null;
  lastQuestId: string | null;
  customQuests: Quest[];
  hiddenQuestIds: string[];
  pity: PityState;
  totalPulls: number;
  fidgetCoinsThisCycle: number;
  totalQuestsCompleted: number;
  totalBossesDefeated: number;
  soundEnabled: boolean;
}
