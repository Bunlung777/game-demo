export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type GearSlot = 'weapon' | 'offhand' | 'hat' | 'armor' | 'wings' | 'pet';

export type HeroClass = 'knight' | 'mage' | 'assassin';

export type SetId = 'iron' | 'frost' | 'shadow' | 'flame' | 'celestial' | 'abyss';

export type StatKey = 'atk' | 'luck' | 'crit';

export type BannerId = 'standard' | 'armory' | 'celestial_pets';

export type TabKey = 'battle' | 'modes' | 'gacha' | 'party' | 'upgrade';

export type BattleMode = 'campaign' | 'dungeon' | 'tower';

export type DungeonId = 'gold_mine' | 'gem_vault' | 'relic_armory';

export type SkillTargetType = 'single_enemy' | 'all_enemies' | 'all_allies';

export type SkillVfxType =
  | 'slash'
  | 'shield'
  | 'pierce'
  | 'judgment'
  | 'arcane_bolt'
  | 'fire_rain'
  | 'heal'
  | 'supernova'
  | 'shadow_stab'
  | 'assassinate'
  | 'buff'
  | 'blade_dance'
  | 'enemy_hit'
  | 'enemy_aoe';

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

export interface HeroStats {
  heroClass: HeroClass;
  maxHp: number;
  atk: number;
  def: number;
  luck: number;
  crit: number;
  spd: number;
  powerRating: number;
  activeSets: ActiveSetStatus[];
}

export interface PartyComputedStats {
  heroes: Record<HeroClass, HeroStats>;
  totalPower: number;
  partyLuck: number;
}

export interface SkillDef {
  id: string;
  heroClass: HeroClass;
  name: string;
  shortDesc: string;
  mpCost: number;
  ultCost: number; // 0 or 100
  mpGain: number;
  ultGain: number;
  targetType: SkillTargetType;
  dmgMultiplier?: number;
  healMultiplier?: number;
  shieldMultiplier?: number;
  bonusCrit?: number;
  armorPierce?: number; // 0..1
  executeBonus?: number; // bonus multiplier when target HP < 50%
  buffAtkTurns?: number;
  buffCritTurns?: number;
  vfxType: SkillVfxType;
  accentColor: string;
}

export interface EnemyIntent {
  type: 'single' | 'heavy' | 'aoe';
  label: string;
  multiplier: number;
}

export interface BattleUnit {
  id: string;
  side: 'ally' | 'enemy';
  slotIndex: number; // 0, 1, 2
  name: string;
  heroClass?: HeroClass;
  monsterDef?: MonsterDef;
  isBoss?: boolean;
  maxHp: number;
  hp: number;
  shield: number;
  maxMp: number;
  mp: number;
  ult: number; // 0..100
  atk: number;
  def: number;
  crit: number;
  spd: number;
  atkBuffTurns: number;
  critBuffTurns: number;
  intent?: EnemyIntent;
}

export interface BattleHitPopup {
  unitId: string;
  text: string;
  color: string;
  isCrit?: boolean;
}

export interface BattleActionVisual {
  seq: number;
  actorId: string;
  actorSide: 'ally' | 'enemy';
  targetIds: string[];
  vfxType: SkillVfxType;
  accentColor: string;
  skillName: string;
  popups: BattleHitPopup[];
}

export interface BattleRewardSummary {
  coins: number;
  gems: number;
  tickets: number;
  exp: number;
  leveledUp: boolean;
  newLevel: number;
  unlockedNewZone?: string;
  newTowerRecord?: number;
  droppedItem?: {
    item: GearItem;
    outcome: 'new' | 'upgraded' | 'maxed';
    newStars: number;
    bonusCoins: number;
  };
}

export interface BattleState {
  mode: BattleMode;
  title: string;
  subtitle: string;
  bgAsset: string;
  zoneIndex: number;
  stageIndex: number;
  dungeonId?: DungeonId;
  dungeonTier?: 1 | 2 | 3;
  towerFloor?: number;
  allies: BattleUnit[];
  enemies: BattleUnit[];
  turnNumber: number;
  phase: 'player_turn' | 'enemy_turn' | 'victory' | 'defeat';
  activeAllyId: string | null;
  actedAllyIds: string[];
  pendingEnemyIds: string[];
  selectedEnemyId: string | null;
  logs: string[];
  lastAction: BattleActionVisual | null;
  rewards: BattleRewardSummary | null;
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

export interface PityState {
  epic: number;
  legendary: number;
  mythic: number;
}

export type PartyEquipment = Record<HeroClass, Record<GearSlot, string | null>>;

export interface SaveState {
  version: number;
  partyLevel: number;
  partyExp: number;
  coins: number;
  gems: number;
  tickets: number;
  upgrades: Record<StatKey, number>;
  ownedItems: Record<string, OwnedItem>;
  claimedCodexIds: string[];
  partyEquipped: PartyEquipment;
  campaignZone: number;
  campaignStage: number; // 0..3
  highestZoneUnlocked: number;
  highestTowerFloor: number; // 0 means hasn't cleared floor 1 yet
  pity: PityState;
  totalPulls: number;
  totalBattlesWon: number;
  totalBossesDefeated: number;
  soundEnabled: boolean;
  updatedAtMs: number;
}
