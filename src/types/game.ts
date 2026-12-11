export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'secret';

export type PoolType = 'standard' | 'limited' | 'secret' | 'retired';

export type GearSlot = 'weapon' | 'offhand' | 'hat' | 'armor' | 'wings';

export type HeroElement = 'fire' | 'ice' | 'light' | 'shadow' | 'storm';

export type HeroRole = 'tank' | 'striker' | 'mage' | 'healer' | 'assassin';

export type SetId = 'iron' | 'frost' | 'shadow' | 'flame' | 'celestial' | 'abyss';

export type BannerId = 'hero_limited' | 'hero_standard' | 'gear_limited' | 'gear_standard';

export type TabKey = 'battle' | 'modes' | 'gacha' | 'party' | 'forge';

export type BattleMode = 'campaign' | 'dungeon' | 'tower' | 'monthly' | 'event';

export type CampaignDifficulty = 'normal' | 'hard' | 'hell';

export interface CampaignProgress {
  zone: number;
  stage: number;
  highestZoneUnlocked: number;
}

export type DungeonId =
  | 'potion_sanctum'
  | 'ascension_ruins'
  | 'forge_cavern'
  | 'gem_vault'
  | 'rune_sanctum';

export type DungeonTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type RuneSetId = 'swift' | 'fatal' | 'rage' | 'guard' | 'vampire' | 'fortune';

export type RuneSlot = 1 | 2 | 3 | 4;

export type RuneMainStatType = 'atkFlat' | 'hpFlat' | 'defFlat' | 'spd' | 'crit' | 'atkPct';

export type SkillTargetType = 'single_enemy' | 'all_enemies' | 'all_allies' | 'self';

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
  | 'blizzard'
  | 'thunder'
  | 'dragon_breath'
  | 'void_hole'
  | 'divine_beam'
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

export interface HeroAppearance {
  hair: string;
  hairLight: string;
  eye: string;
  trim: string;
  armorPrimary: string;
  armorSecondary: string;
  weaponShape: string;
  auraColor: string;
  portraitAsset: string;
}

export type SignatureExtraEffect =
  | 'burn_burst'
  | 'lifesteal'
  | 'shield_wave'
  | 'execute_nova'
  | 'storm_chain';

export interface SignatureWeaponBonus {
  title: string;
  desc: string;
  skillDmgPct: number; // e.g., 25..45% bonus skill power
  bonusCrit: number;
  bonusSpd: number;
  vfxColor: string;
  extraEffect: SignatureExtraEffect;
}

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  pool: PoolType;
  element: HeroElement;
  role: HeroRole;
  description: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseCrit: number;
  baseSpd: number;
  hasBigUltCutIn: boolean;
  ultCatchphrase: string;
  signatureWeaponId?: string;
  appearance: HeroAppearance;
  skills: SkillDef[];
}

export interface OwnedHero {
  heroId: string;
  level: number; // 1..100
  exp: number;
  ascension: number; // 0..4 (raises level cap + evolves visual appearance!)
  stars: number; // 1..5 (awaken from duplicate shards + evolves visual appearance!)
  shards: number; // duplicate copies waiting to be used for Awakening
  equipped: Record<GearSlot, string | null>;
  equippedRunes: Record<RuneSlot, string | null>; // 4 Rune slots per hero!
}

export interface GearSubStat {
  type: 'atkPct' | 'hpPct' | 'crit' | 'luck' | 'defFlat' | 'spd';
  value: number;
}

export interface RuneSetBonusDef {
  id: RuneSetId;
  name: string;
  color: string;
  bonus2Text: string;
  bonus2: { atkPct?: number; hpPct?: number; defPct?: number; crit?: number; luck?: number; spdPct?: number };
}

export interface OwnedRune {
  id: string;
  setId: RuneSetId;
  slot: RuneSlot;
  rarity: Exclude<Rarity, 'common'>;
  mainStat: { type: RuneMainStatType; value: number };
  subStats: GearSubStat[];
  enhanceLevel: number; // +0..+15
  enhanceFailStacks?: number; // +10% pity bonus per failed enhance
}

export interface GearItem {
  id: string;
  name: string;
  slot: GearSlot;
  rarity: Rarity;
  pool: PoolType;
  setId?: SetId;
  signatureHeroId?: string;
  signatureBonus?: SignatureWeaponBonus;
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
  stars: number; // 1..5 (Refinement / Evolution tier — visibly evolves gear look!)
  duplicates: number; // extra copies waiting to be fused to evolve star tier!
  enhanceLevel: number; // +0..+15 (forged with Forge Stones + Coins)
  enhanceFailStacks?: number; // +10% pity bonus per failed enhance
  subStats: GearSubStat[]; // unlocked at +3, +6, +9, +12, +15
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

export interface ActiveRuneSetStatus {
  set: RuneSetBonusDef;
  pieces: number;
  activeCount: number; // 1 for 2-piece, 2 for 4-piece!
}

export interface HeroComputedStats {
  heroId: string;
  maxHp: number;
  atk: number;
  def: number;
  luck: number;
  crit: number;
  spd: number;
  powerRating: number;
  visualTier: number; // 0..4 visual evolution stage!
  levelCap: number;
  signatureActive: boolean;
  signatureWeapon?: GearItem;
  activeSets: ActiveSetStatus[];
  activeRuneSets: ActiveRuneSetStatus[];
}

export interface SkillDef {
  id: string;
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
  armorPierce?: number;
  executeBonus?: number;
  lifestealRatio?: number;
  reviveAllies?: boolean;
  teamMpRestore?: number;
  buffAtkTurns?: number;
  buffDefTurns?: number; // +45% DEF & -20% damage taken
  buffCritTurns?: number;
  buffSpdTurns?: number; // +30% SPD
  buffCounterTurns?: number; // Auto-counterattack when hit by enemy!
  buffTauntTurns?: number; // Forces single-target enemies to hit this unit!
  buffInvincibleTurns?: number; // Blocks 100% incoming damage!
  cleanseDebuffs?: boolean; // Cleanses Burn/Bleed/Poison/DEF Break/ATK Down/Stun on allies
  teamGaugeBoost?: number; // Pushes all allies' speed gauge forward (0..100%)
  grantTeamUlt?: number; // Grants ULT gauge to all allies
  extraTurn?: boolean; // Grants an immediate extra turn to the caster!
  // Offensive debuffs & tactical control
  applyBurnTurns?: number; // DoT fire damage each turn
  applyBleedTurns?: number; // DoT bleed + target takes +12% more damage
  applyPoisonTurns?: number; // % MaxHP poison DoT each turn
  applyStunChance?: number; // 0..1 chance to stun/freeze enemy (skip next turn!)
  applyDefBreakTurns?: number; // -45% DEF on enemy
  applyAtkDownTurns?: number; // -30% ATK on enemy
  applyMarkTurns?: number; // Enemy takes +30% damage from all hits
  gaugeReduce?: number; // Pulls enemy speed gauge back (0..100%)
  detonateDots?: boolean; // Immediately detonates all remaining Burn/Bleed/Poison damage!
  // Unique scaling & combo mechanics
  hitCount?: number; // Multi-hit strike (e.g., 3..6 hits with individual crit rolls)
  bonusPerDebuff?: number; // +X% damage per active debuff on target (e.g. 0.2 = +20%)
  berserkScaling?: number; // Bonus dmg up to +X% as caster's missing HP grows
  hpCostRatio?: number; // Sacrifices X% of current/max HP to unleash power
  shieldScaling?: boolean; // Adds caster's active shield value into skill damage
  spdScaling?: number; // Bonus damage scaled by caster's SPD
  gainStack?: number; // Gains hero-specific resonance stacks (max 5)
  consumeStacks?: boolean; // Consumes all hero stacks for +28% bonus dmg/heal per stack!
  stackLabel?: string; // Display name of this hero's stack mechanic
  playstyleTag?: string; // Short tactical role/combo hint
  cooldown?: number; // Optional explicit cooldown override in turns (otherwise computed by skill power!)
  vfxType: SkillVfxType;
  accentColor: string;
}

export type EnemyIntentEffect =
  | 'bleed'
  | 'burn'
  | 'poison'
  | 'def_break'
  | 'atk_down'
  | 'lifesteal'
  | 'multi_hit'
  | 'shield_enrage'
  | 'gauge_pushback'
  | 'mark';

export interface EnemyIntent {
  type: 'single' | 'heavy' | 'aoe' | 'buff';
  label: string;
  multiplier: number;
  hits?: number;
  armorPierce?: number;
  effect?: EnemyIntentEffect;
  vfxType?: SkillVfxType;
  accentColor?: string;
}

export interface BattleUnit {
  id: string;
  side: 'ally' | 'enemy';
  slotIndex: number;
  name: string;
  heroId?: string;
  stars?: number;
  visualTier?: number;
  monsterDef?: MonsterDef;
  isBoss?: boolean;
  maxHp: number;
  hp: number;
  shield: number;
  maxMp: number;
  mp: number;
  ult: number;
  atk: number;
  def: number;
  crit: number;
  spd: number;
  actionGauge: number; // Speed-based turn gauge (reaches 1000 to act!)
  signatureActive?: boolean;
  signatureWeaponName?: string;
  signatureBonus?: SignatureWeaponBonus;
  isTrialGuest?: boolean;
  atkBuffTurns: number;
  defBuffTurns?: number; // +45% DEF & -20% incoming damage!
  critBuffTurns: number;
  spdBuffTurns?: number;
  counterTurns?: number;
  tauntTurns?: number;
  invincibleTurns?: number;
  passiveStacks?: number; // Hero-unique ramping stacks (Escanor Noon, Saitama Hit-Charge, Ichigo/Mereo Ramp)
  passiveHitCounter?: number; // Hit tracker (Gojo Limitless every 2nd hit!)
  passiveTriggered?: boolean; // One-time trigger flag (Guts 1-HP Immortal Endure!)
  burnTurns?: number;
  burnPower?: number;
  bleedTurns?: number;
  bleedPower?: number;
  poisonTurns?: number;
  stunTurns?: number;
  defBreakTurns?: number;
  atkDownTurns?: number;
  markTurns?: number;
  heroStacks?: number;
  heroStackLabel?: string;
  skillCooldowns?: Record<string, number>; // Remaining turn cooldowns per skillId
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
  actorHeroId?: string;
  actorVisualTier?: number;
  actorSide: 'ally' | 'enemy';
  targetIds: string[];
  vfxType: SkillVfxType;
  accentColor: string;
  skillId?: string;
  skillName: string;
  skillTier?: 's1' | 's2' | 's3' | 'ult';
  isBigUltCutIn?: boolean;
  isSignatureBurst?: boolean;
  signatureWeaponName?: string;
  signatureVfxColor?: string;
  ultCatchphrase?: string;
  popups: BattleHitPopup[];
}

export interface MaterialBag {
  expPotions: number; // น้ำยาอัปเวลตัวละคร
  ascensionShards: number; // ชิ้นส่วนเลื่อนขั้นตัวละคร
  forgeStones: number; // หินตีบวกอาวุธ/อุปกรณ์
  sweepTickets: number; // ตั๋วกวาดล้างด่านที่ผ่านแล้วเพื่อรับของทันที!
}

export interface BattleRewardSummary {
  coins: number;
  gems: number;
  tickets: number;
  sweepTickets?: number;
  expPotions: number;
  ascensionShards: number;
  forgeStones: number;
  unlockedNewZone?: string;
  newTowerRecord?: number;
  droppedItem?: {
    item: GearItem;
    isNew: boolean;
  };
  droppedRunes?: OwnedRune[];
}

export interface DungeonSweepSummary {
  dungeonId: DungeonId;
  dungeonName: string;
  tier: DungeonTier;
  tierLabel: string;
  runs: number;
  coins: number;
  gems: number;
  tickets: number;
  expPotions: number;
  ascensionShards: number;
  forgeStones: number;
  droppedItems: Array<{ item: GearItem; isNew: boolean }>;
  droppedRunes: OwnedRune[];
}

export interface TurnOrderEntry {
  unitId: string;
  name: string;
  side: 'ally' | 'enemy';
  spd: number;
  heroId?: string;
  isBoss?: boolean;
}

export interface BattleState {
  mode: BattleMode;
  title: string;
  subtitle: string;
  bgAsset: string;
  zoneIndex: number;
  stageIndex: number;
  campaignDifficulty?: CampaignDifficulty;
  dungeonId?: DungeonId;
  dungeonTier?: DungeonTier;
  towerFloor?: number;
  monthlyStageIndex?: number; // 0..4
  eventStageIndex?: number; // 0..2 (Featured Limited Hero Event!)
  allies: BattleUnit[];
  enemies: BattleUnit[];
  turnNumber: number;
  phase: 'player_turn' | 'enemy_turn' | 'victory' | 'defeat';
  activeAllyId: string | null;
  activeEnemyId: string | null;
  turnOrderPreview: TurnOrderEntry[];
  selectedEnemyId: string | null;
  logs: string[];
  lastAction: BattleActionVisual | null;
  rewards: BattleRewardSummary | null;
}

export interface GachaBannerDef {
  id: BannerId;
  kind: 'hero' | 'gear';
  isLimited: boolean;
  name: string;
  subtitle: string;
  tag: string;
  accentColor: string;
  bgGradient: string;
  rateUpSlots: GearSlot[];
  featuredIds: string[];
  rateUpHeroOrGearId?: string;
}

export interface GachaPullEntry {
  kind: 'hero' | 'gear';
  hero?: HeroDef;
  item?: GearItem;
  rarity: Rarity;
  isNew: boolean;
  shardsOrDupsGained: number;
}

export interface GachaPullResult {
  bannerId: BannerId;
  kind: 'hero' | 'gear';
  entries: GachaPullEntry[];
  highestRarity: Rarity;
  usedTickets: number;
  usedGems: number;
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
  monsters: MonsterDef[];
}

export interface PityState {
  epic: number;
  legendary: number;
  mythic: number;
  guaranteedFeatured: boolean; // true after losing 50/50 -> next Mythic (<=60 pulls) is 100% Featured!
}

export interface MonthlyProgress {
  monthKey: string; // e.g. '2026-12'
  battlesWon: number;
  bossesDefeated: number;
  pullsDone: number;
  enhancesDone: number;
  clearedStageIndices: number[]; // 0..4
  claimedQuestIds: string[];
}

export interface QuestCounters {
  dungeonsCleared: number;
  enhancesDone: number;
  ascensionsDone: number;
}

export interface FeaturedEventProgress {
  eventId: string;
  clearedStageIndices: number[]; // 0..2
  claimedMissionIds: string[];
  limitedPullsDone: number;
}

export interface SaveState {
  version: number;
  coins: number;
  gems: number;
  tickets: number;
  materials: MaterialBag;
  ownedHeroes: Record<string, OwnedHero>;
  activeTeamIds: string[]; // up to 3 hero IDs!
  ownedItems: Record<string, OwnedItem>;
  ownedRunes: Record<string, OwnedRune>; // Farm-only runes!
  claimedCodexIds: string[];
  claimedBeginnerQuestIds: string[];
  claimedBeginnerGrandReward: boolean;
  questCounters: QuestCounters;
  monthly: MonthlyProgress;
  featuredEvent: FeaturedEventProgress;
  campaignZone: number;
  campaignStage: number; // 0..5 (6 stages per zone!)
  highestZoneUnlocked: number;
  campaignProgressByDiff: Record<CampaignDifficulty, CampaignProgress>;
  highestTowerFloor: number;
  clearedDungeonTiers: Partial<Record<DungeonId, number[]>>;
  heroPity: PityState;
  gearPity: PityState;
  totalPulls: number;
  totalBattlesWon: number;
  totalBossesDefeated: number;
  soundEnabled: boolean;
  updatedAtMs: number;
}
