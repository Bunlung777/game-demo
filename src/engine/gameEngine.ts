import {
  CODEX_CLAIM_GEMS,
  GACHA_BANNER_MAP,
  GACHA_SINGLE_GEM_COST,
  GACHA_TEN_GEM_COST,
  MYTHIC_DROP_RATE,
  PITY_EPIC_LIMIT,
  PITY_LEGENDARY_LIMIT,
  PITY_MYTHIC_LIMIT,
  SECRET_DROP_RATE,
} from '../data/banners';
import {
  FEATURED_EVENT_ID,
  FEATURED_EVENT_MISSIONS,
} from '../data/featuredEvent';
import { HERO_MAP, HERO_ROSTER, STARTER_HERO_IDS } from '../data/heroes';
import { GEAR_ITEMS, GEAR_MAP, GEAR_SETS, RARITY_ORDER } from '../data/items';
import {
  BEGINNER_GRAND_REQUIRED,
  BEGINNER_QUESTS,
  getCurrentMonthKey,
  MONTHLY_QUESTS,
  type RpgQuestReward,
} from '../data/rpgQuests';
import {
  getEffectiveRuneMainValue,
  getRunePowerScore,
  rollInitialSubStatsForRarity,
  rollRandomSubStat,
  RUNE_SETS,
} from '../data/runes';
import type {
  ActiveRuneSetStatus,
  ActiveSetStatus,
  BannerId,
  CampaignDifficulty,
  CampaignProgress,
  GachaPullEntry,
  GachaPullResult,
  GearItem,
  GearSlot,
  HeroComputedStats,
  HeroDef,
  MonthlyProgress,
  OwnedHero,
  OwnedItem,
  PityState,
  Rarity,
  RuneSetId,
  RuneSlot,
  SaveState,
  SetId,
} from '../types/game';

export const SAVE_STORAGE_KEY = 'questbit_save_v4';
export const LEGACY_V3_KEY = 'questbit_save_v3';
export const SAVE_VERSION = 4;
export const MAX_STARS = 5;
export const MAX_ASCENSION = 9; // Max Level 20 -> 40 -> 60 -> 80 -> 100 -> 120 -> 140 -> 160 -> 180 -> 200!
export const MAX_ENHANCE = 20;
export const MAX_CRIT_CHANCE = 95;
export const ALL_SLOTS: GearSlot[] = ['weapon', 'offhand', 'hat', 'armor', 'wings'];
export const ALL_RUNE_SLOTS: RuneSlot[] = [1, 2, 3, 4];

export function emptySlotRecord(): Record<GearSlot, string | null> {
  return { weapon: null, offhand: null, hat: null, armor: null, wings: null };
}

export function emptyRuneRecord(): Record<RuneSlot, string | null> {
  return { 1: null, 2: null, 3: null, 4: null };
}

export function getHeroLevelCap(ascension: number): number {
  return 20 + Math.min(MAX_ASCENSION, Math.max(0, ascension)) * 20;
}

export function expForHeroLevel(level: number): number {
  return Math.round(70 + (Math.max(1, level) - 1) * 35);
}

export function getAscensionCost(currentAscension: number): { shards: number; coins: number } {
  const shardCosts = [6, 14, 26, 42, 64, 92, 128, 172, 225];
  const coinCosts = [140, 320, 620, 1080, 1750, 2650, 3900, 5600, 7800];
  const idx = Math.min(shardCosts.length - 1, Math.max(0, currentAscension));
  return { shards: shardCosts[idx], coins: coinCosts[idx] };
}

export function getEnhanceCost(currentEnhance: number): { forgeStones: number; coins: number } {
  return {
    forgeStones: 3 + Math.round(currentEnhance * 2.5),
    coins: 50 + currentEnhance * 55,
  };
}

const ENHANCE_BASE_RATES = [
  100, 95, 88, 80, 72, 64, 54, 46, 38, 32, 26, 22, 18, 15, 12, 10, 8, 7, 6, 5,
];
export const ENHANCE_FAIL_PITY_BONUS_PCT = 10;

export function getEnhanceSuccessRate(
  currentEnhance: number,
  failStacks = 0
): { baseRatePct: number; bonusRatePct: number; totalRatePct: number } {
  const idx = Math.min(ENHANCE_BASE_RATES.length - 1, Math.max(0, currentEnhance));
  const baseRatePct = ENHANCE_BASE_RATES[idx];
  const bonusRatePct = Math.max(0, failStacks) * ENHANCE_FAIL_PITY_BONUS_PCT;
  const totalRatePct = Math.min(100, baseRatePct + bonusRatePct);
  return { baseRatePct, bonusRatePct, totalRatePct };
}

export interface EnhanceAttemptResult {
  nextState: SaveState;
  succeeded: boolean;
  ratePct: number;
  nextLevel: number;
  failStacks: number;
}

export function getHeroVisualTier(owned: OwnedHero): number {
  return Math.min(4, owned.ascension + Math.max(0, owned.stars - 1));
}

export function getGearVisualTier(owned: OwnedItem | null | undefined): number {
  if (!owned) return 0;
  return Math.min(4, Math.max(owned.stars - 1, Math.floor(owned.enhanceLevel / 4)));
}

/** Explicit Main Stat label for each equipment slot so players see Main vs Random Sub-stats! */
export function getGearMainStatLabel(item: GearItem, owned: Pick<OwnedItem, 'stars' | 'enhanceLevel' | 'subStats'>): string {
  const s = getEffectiveItemStats(item, owned);
  switch (item.slot) {
    case 'weapon':
      return `ค่าหลัก: ATK +${s.atk * 2}`;
    case 'offhand':
      return `ค่าหลัก: DEF +${s.defBonus} · HP +${s.hpBonus}`;
    case 'hat':
      return `ค่าหลัก: CRIT +${s.mainCrit}% · HP +${s.hpBonus}`;
    case 'armor':
      return `ค่าหลัก: HP +${s.hpBonus} · DEF +${s.defBonus}`;
    case 'wings':
      return `ค่าหลัก: SPD +${s.mainSpd} · LUCK +${s.mainLuck}%`;
  }
}

export function getEffectiveItemStats(
  item: GearItem,
  owned: Pick<OwnedItem, 'stars' | 'enhanceLevel' | 'subStats'>
): {
  atk: number;
  luck: number;
  crit: number;
  spd: number;
  mainCrit: number;
  mainLuck: number;
  mainSpd: number;
  hpBonus: number;
  defBonus: number;
  atkPct: number;
  hpPct: number;
} {
  const starMult = 1 + (Math.max(1, owned.stars) - 1) * 0.28;
  const enhanceMult = 1 + Math.max(0, owned.enhanceLevel) * 0.11;
  const mult = starMult * enhanceMult;
  const tier = RARITY_ORDER[item.rarity];

  let atk = Math.round(item.atk * mult);
  const mainLuck = Math.round(item.luck * (1 + (owned.stars - 1) * 0.2));
  const mainCrit = Math.round(item.crit * (1 + (owned.stars - 1) * 0.2));
  // Wings naturally grant Main Speed (SPD)!
  const mainSpd =
    item.slot === 'wings'
      ? Math.round((4 + tier * 2.5) * (1 + owned.enhanceLevel * 0.08 + (owned.stars - 1) * 0.2))
      : 0;

  let luck = mainLuck;
  let crit = mainCrit;
  let spd = mainSpd;
  let hpBonus =
    item.slot === 'armor' || item.slot === 'offhand'
      ? Math.round((50 + tier * 20 + owned.enhanceLevel * 14) * starMult)
      : Math.round((14 + owned.enhanceLevel * 5) * starMult);
  let defBonus =
    item.slot === 'armor' || item.slot === 'offhand'
      ? Math.round((7 + tier * 3 + owned.enhanceLevel * 2) * starMult)
      : Math.round((2 + Math.floor(owned.enhanceLevel * 0.6)) * starMult);
  let atkPct = 0;
  let hpPct = 0;

  for (const sub of owned.subStats ?? []) {
    if (sub.type === 'atkPct') atkPct += sub.value;
    else if (sub.type === 'hpPct') hpPct += sub.value;
    else if (sub.type === 'crit') crit += sub.value;
    else if (sub.type === 'luck') luck += sub.value;
    else if (sub.type === 'defFlat') defBonus += sub.value;
    else if (sub.type === 'spd') spd += sub.value;
  }

  return { atk, luck, crit, spd, mainCrit, mainLuck, mainSpd, hpBonus, defBonus, atkPct, hpPct };
}

export function getItemPowerScore(
  item: GearItem,
  owned: Pick<OwnedItem, 'stars' | 'enhanceLevel' | 'subStats'>
): number {
  const s = getEffectiveItemStats(item, owned);
  return Math.round(
    s.atk * 2.5 +
      s.atkPct * 3 +
      s.spd * 7 +
      s.crit * 1.6 +
      s.luck * 1.2 +
      s.hpBonus * 0.18 +
      s.hpPct * 2 +
      s.defBonus * 1.4
  );
}

export function computeHeroStats(state: SaveState, heroId: string): HeroComputedStats | null {
  const def = HERO_MAP[heroId];
  const owned = state.ownedHeroes[heroId];
  if (!def || !owned) return null;

  const levelCap = getHeroLevelCap(owned.ascension);
  const visualTier = getHeroVisualTier(owned);
  const ascMult = 1 + owned.ascension * 0.24;
  // Duplicate-shard stars focus on unlocking real Skill Abilities (2★-5★) with modest +6% stat bonus per star!
  const starMult = 1 + (owned.stars - 1) * 0.06;
  const growthMult = ascMult * starMult;

  // Rarity-scaled per-level growth so 0.05% Secret 1★ grows ~29% faster than Mythic all the way to LV.200!
  const RARITY_LEVEL_GROWTH: Record<Rarity, number> = {
    common: 0.72,
    rare: 0.85,
    epic: 0.96,
    legendary: 1.08,
    mythic: 1.24,
    secret: 1.6,
  };
  const lvScale = RARITY_LEVEL_GROWTH[def.rarity] ?? 1.0;

  let maxHp = Math.round((def.baseHp + (owned.level - 1) * 26 * lvScale) * growthMult);
  let atk = Math.round((def.baseAtk + (owned.level - 1) * 4.5 * lvScale) * growthMult);
  let defStat = Math.round((def.baseDef + (owned.level - 1) * 2.2 * lvScale) * growthMult);
  let luck = 6 + owned.ascension * 3 + (owned.stars - 1) * 1;
  let crit = def.baseCrit + owned.ascension * 2 + (owned.stars - 1) * 1;
  let spd = def.baseSpd + owned.ascension * 2 + Math.floor(owned.level / 5);

  let totalAtkPct = 0;
  let totalHpPct = 0;
  let totalDefPct = 0;
  let totalSpdPct = 0;

  // 1. Equipped 6 Gear Slots + Gear Set Bonuses
  const setCounts: Partial<Record<SetId, number>> = {};
  for (const slot of ALL_SLOTS) {
    const eqId = owned.equipped[slot];
    if (!eqId) continue;
    const item = GEAR_MAP[eqId];
    const ownedItem = state.ownedItems[eqId];
    if (!item || !ownedItem) continue;
    const eff = getEffectiveItemStats(item, ownedItem);
    atk += eff.atk * 2;
    maxHp += eff.hpBonus + eff.atk * 3;
    defStat += eff.defBonus;
    luck += eff.luck;
    crit += eff.crit;
    spd += eff.spd;
    totalAtkPct += eff.atkPct;
    totalHpPct += eff.hpPct;
    if (item.setId) {
      setCounts[item.setId] = (setCounts[item.setId] ?? 0) + 1;
    }
  }

  const activeSets: ActiveSetStatus[] = [];
  for (const [setKey, count] of Object.entries(setCounts) as Array<[SetId, number]>) {
    if (!count || count < 2) continue;
    const setDef = GEAR_SETS[setKey];
    if (!setDef) continue;
    const active2 = count >= 2;
    const active4 = count >= 4;
    if (active2) {
      totalAtkPct += setDef.bonus2.atkPct ?? 0;
      luck += setDef.bonus2.luck ?? 0;
      crit += setDef.bonus2.crit ?? 0;
    }
    if (active4) {
      totalAtkPct += setDef.bonus4.atkPct ?? 0;
      luck += setDef.bonus4.luck ?? 0;
      crit += setDef.bonus4.crit ?? 0;
    }
    activeSets.push({ set: setDef, equippedCount: count, active2, active4 });
  }

  // 2. Equipped 4 Rune Slots + 2-Piece Rune Set Bonuses (Farm-Only!)
  const runeCounts: Partial<Record<RuneSetId, number>> = {};
  const equippedRunes = owned.equippedRunes ?? emptyRuneRecord();

  for (const rSlot of ALL_RUNE_SLOTS) {
    const runeId = equippedRunes[rSlot];
    if (!runeId) continue;
    const rune = state.ownedRunes?.[runeId];
    if (!rune) continue;

    const mainVal = getEffectiveRuneMainValue(rune);
    switch (rune.mainStat.type) {
      case 'atkFlat':
        atk += mainVal;
        break;
      case 'hpFlat':
        maxHp += mainVal;
        break;
      case 'defFlat':
        defStat += mainVal;
        break;
      case 'spd':
        spd += mainVal;
        break;
      case 'crit':
        crit += mainVal;
        break;
      case 'atkPct':
        totalAtkPct += mainVal;
        break;
    }

    for (const sub of rune.subStats) {
      if (sub.type === 'atkPct') totalAtkPct += sub.value;
      else if (sub.type === 'hpPct') totalHpPct += sub.value;
      else if (sub.type === 'crit') crit += sub.value;
      else if (sub.type === 'luck') luck += sub.value;
      else if (sub.type === 'defFlat') defStat += sub.value;
      else if (sub.type === 'spd') spd += sub.value;
    }

    runeCounts[rune.setId] = (runeCounts[rune.setId] ?? 0) + 1;
  }

  const activeRuneSets: ActiveRuneSetStatus[] = [];
  for (const [rKey, pieces] of Object.entries(runeCounts) as Array<[RuneSetId, number]>) {
    if (!pieces || pieces < 2) continue;
    const setDef = RUNE_SETS[rKey];
    if (!setDef) continue;
    const activeCount = Math.floor(pieces / 2); // 1 for 2pc, 2 for 4pc!
    totalAtkPct += (setDef.bonus2.atkPct ?? 0) * activeCount;
    totalHpPct += (setDef.bonus2.hpPct ?? 0) * activeCount;
    totalDefPct += (setDef.bonus2.defPct ?? 0) * activeCount;
    crit += (setDef.bonus2.crit ?? 0) * activeCount;
    luck += (setDef.bonus2.luck ?? 0) * activeCount;
    totalSpdPct += (setDef.bonus2.spdPct ?? 0) * activeCount;
    activeRuneSets.push({ set: setDef, pieces, activeCount });
  }

  // 3. Signature Weapon Passive Resonance (High-tier heroes wielding their own Signature Weapon!)
  const equippedWeapon = owned.equipped.weapon ? GEAR_MAP[owned.equipped.weapon] : undefined;
  const signatureActive = Boolean(
    def.signatureWeaponId &&
      equippedWeapon &&
      equippedWeapon.id === def.signatureWeaponId &&
      equippedWeapon.signatureBonus
  );
  if (signatureActive && equippedWeapon?.signatureBonus) {
    totalAtkPct += 14;
    crit += equippedWeapon.signatureBonus.bonusCrit;
    spd += equippedWeapon.signatureBonus.bonusSpd;
  }

  const finalAtk = Math.round(atk * (1 + totalAtkPct / 100));
  const finalHp = Math.round(maxHp * (1 + totalHpPct / 100));
  const finalDef = Math.round(defStat * (1 + totalDefPct / 100));
  const finalSpd = Math.max(10, Math.round(spd * (1 + totalSpdPct / 100)));
  const finalCrit = Math.min(MAX_CRIT_CHANCE, crit);

  const powerRating = Math.round(
    finalAtk * 7.5 +
      finalHp * 0.55 +
      finalDef * 4 +
      finalCrit * 4 +
      finalSpd * 9 +
      luck * 2.5 +
      (signatureActive ? 150 : 0)
  );

  return {
    heroId,
    maxHp: finalHp,
    atk: finalAtk,
    def: finalDef,
    luck,
    crit: finalCrit,
    spd: finalSpd,
    powerRating,
    visualTier,
    levelCap,
    signatureActive,
    signatureWeapon: signatureActive ? equippedWeapon : undefined,
    activeSets,
    activeRuneSets,
  };
}

export function computeActiveTeamPower(state: SaveState): { totalPower: number; partyLuck: number } {
  let totalPower = 0;
  let totalLuck = 0;
  let count = 0;
  for (const hId of state.activeTeamIds) {
    const s = computeHeroStats(state, hId);
    if (!s) continue;
    totalPower += s.powerRating;
    totalLuck += s.luck;
    count += 1;
  }
  return {
    totalPower,
    partyLuck: count > 0 ? Math.round(totalLuck / count) : 5,
  };
}

function makeStarterOwnedHero(
  heroId: string,
  equipped?: Partial<Record<GearSlot, string | null>>
): OwnedHero {
  return {
    heroId,
    level: 1,
    exp: 0,
    ascension: 0,
    stars: 1,
    shards: 0,
    equipped: { ...emptySlotRecord(), ...(equipped ?? {}) },
    equippedRunes: emptyRuneRecord(),
  };
}

export function createEmptyMonthly(monthKey: string = getCurrentMonthKey()): MonthlyProgress {
  return {
    monthKey,
    battlesWon: 0,
    bossesDefeated: 0,
    pullsDone: 0,
    enhancesDone: 0,
    clearedStageIndices: [],
    claimedQuestIds: [],
  };
}

export function ensureCurrentMonth(state: SaveState): SaveState {
  const currentKey = getCurrentMonthKey();
  if (state.monthly?.monthKey === currentKey) return state;
  return {
    ...state,
    monthly: createEmptyMonthly(currentKey),
  };
}

export function createInitialSave(): SaveState {
  const mkItem = (id: string): OwnedItem => ({
    itemId: id,
    stars: 1,
    duplicates: 0,
    enhanceLevel: 0,
    subStats: rollInitialSubStatsForRarity(GEAR_MAP[id]?.rarity ?? 'common'),
    count: 1,
  });

  return {
    version: SAVE_VERSION,
    coins: 250,
    gems: 1800,
    tickets: 5,
    materials: {
      expPotions: 12,
      ascensionShards: 6,
      forgeStones: 15,
      sweepTickets: 10,
    },
    ownedHeroes: {
      h_kaelos: makeStarterOwnedHero('h_kaelos', { weapon: 'w_iron_sword', offhand: 'o_wood_buckler' }),
      h_seraphina: makeStarterOwnedHero('h_seraphina', { armor: 'a_mage_robe' }),
      h_kai: makeStarterOwnedHero('h_kai', { offhand: 'o_iron_dagger' }),
    },
    activeTeamIds: [...STARTER_HERO_IDS],
    ownedItems: {
      w_iron_sword: mkItem('w_iron_sword'),
      o_wood_buckler: mkItem('o_wood_buckler'),
      a_mage_robe: mkItem('a_mage_robe'),
      o_iron_dagger: mkItem('o_iron_dagger'),
    },
    ownedRunes: {}, // Runes are 100% farm-only from Rune Sanctum & Bosses!
    claimedCodexIds: [],
    claimedBeginnerQuestIds: [],
    claimedBeginnerGrandReward: false,
    questCounters: {
      dungeonsCleared: 0,
      enhancesDone: 0,
      ascensionsDone: 0,
    },
    monthly: createEmptyMonthly(),
    featuredEvent: {
      eventId: FEATURED_EVENT_ID,
      clearedStageIndices: [],
      claimedMissionIds: [],
      limitedPullsDone: 0,
    },
    campaignZone: 0,
    campaignStage: 0,
    highestZoneUnlocked: 0,
    campaignProgressByDiff: {
      normal: { zone: 0, stage: 0, highestZoneUnlocked: 0 },
      hard: { zone: 0, stage: 0, highestZoneUnlocked: 0 },
      hell: { zone: 0, stage: 0, highestZoneUnlocked: 0 },
    },
    highestTowerFloor: 0,
    clearedDungeonTiers: {},
    heroPity: { epic: 0, legendary: 0, mythic: 0, guaranteedFeatured: false },
    gearPity: { epic: 0, legendary: 0, mythic: 0, guaranteedFeatured: false },
    totalPulls: 0,
    totalBattlesWon: 0,
    totalBossesDefeated: 0,
    soundEnabled: true,
    updatedAtMs: 0,
  };
}

/**
 * Returns true when a save is a brand-new, unplayed starter save.
 * Used during Cloud Sync so a fresh device NEVER overwrites a progressed Cloud save.
 */
export function isFreshUnplayedSave(state: SaveState): boolean {
  if (
    state.totalPulls > 0 ||
    state.totalBattlesWon > 0 ||
    state.totalBossesDefeated > 0 ||
    state.highestTowerFloor > 0 ||
    state.highestZoneUnlocked > 0 ||
    state.campaignZone > 0 ||
    state.campaignStage > 0 ||
    state.questCounters.dungeonsCleared > 0 ||
    state.questCounters.enhancesDone > 0 ||
    state.questCounters.ascensionsDone > 0 ||
    state.claimedCodexIds.length > 0 ||
    state.claimedBeginnerQuestIds.length > 0 ||
    Object.keys(state.ownedRunes).length > 0 ||
    Object.keys(state.ownedHeroes).length > STARTER_HERO_IDS.length
  ) {
    return false;
  }
  const heroes = Object.values(state.ownedHeroes);
  if (heroes.some((h) => h.level > 1 || h.exp > 0 || h.ascension > 0 || h.stars > 1 || h.shards > 0)) {
    return false;
  }
  const items = Object.values(state.ownedItems);
  if (items.some((i) => i.enhanceLevel > 0 || i.stars > 1 || i.duplicates > 0)) {
    return false;
  }
  return true;
}

/**
 * Determines whether the remote Cloud save should win over the local device save on sign-in.
 */
export function shouldPreferCloudSave(local: SaveState, cloud: SaveState): boolean {
  const localFresh = isFreshUnplayedSave(local);
  const cloudFresh = isFreshUnplayedSave(cloud);
  if (localFresh && !cloudFresh) return true;
  if (!localFresh && cloudFresh) return false;
  return cloud.updatedAtMs > local.updatedAtMs;
}

// ============================================================================
// HERO PROGRESSION
// ============================================================================
export const EXP_PER_POTION = 120;

export interface LevelUpPotionPreview {
  targetLevel: number;
  levelsGained: number;
  potionsNeeded: number;
  potionsToUse: number;
  resultingLevel: number;
  canAffordExact: boolean;
  canUse: boolean;
}

/**
 * Calculates exact EXP potions required to raise a hero by +N levels or to current Level Cap ('max').
 * Also computes the highest level reachable when availablePotions < potionsNeeded for 'max' mode.
 */
export function getLevelUpPotionPreview(
  owned: OwnedHero,
  availablePotions: number,
  mode: number | 'max'
): LevelUpPotionPreview {
  const cap = getHeroLevelCap(owned.ascension);
  if (owned.level >= cap) {
    return {
      targetLevel: cap,
      levelsGained: 0,
      potionsNeeded: 0,
      potionsToUse: 0,
      resultingLevel: cap,
      canAffordExact: false,
      canUse: false,
    };
  }

  const targetLevel = mode === 'max' ? cap : Math.min(cap, owned.level + Math.max(1, mode));
  let neededExp = 0;
  for (let lv = owned.level; lv < targetLevel; lv += 1) {
    neededExp += expForHeroLevel(lv);
  }
  neededExp = Math.max(0, neededExp - owned.exp);
  const potionsNeeded = Math.max(1, Math.ceil(neededExp / EXP_PER_POTION));

  const safeAvail = Math.max(0, availablePotions);
  const canAffordExact = safeAvail >= potionsNeeded;

  if (mode === 'max') {
    const potionsToUse = Math.min(safeAvail, potionsNeeded);
    let simLevel = owned.level;
    let simExp = owned.exp + potionsToUse * EXP_PER_POTION;
    while (simLevel < cap && simExp >= expForHeroLevel(simLevel)) {
      simExp -= expForHeroLevel(simLevel);
      simLevel += 1;
    }
    return {
      targetLevel,
      levelsGained: targetLevel - owned.level,
      potionsNeeded,
      potionsToUse,
      resultingLevel: simLevel,
      canAffordExact,
      canUse: potionsToUse > 0,
    };
  }

  return {
    targetLevel,
    levelsGained: targetLevel - owned.level,
    potionsNeeded,
    potionsToUse: canAffordExact ? potionsNeeded : 0,
    resultingLevel: canAffordExact ? targetLevel : owned.level,
    canAffordExact,
    canUse: canAffordExact && targetLevel > owned.level,
  };
}

export function feedHeroPotion(state: SaveState, heroId: string, potionCount = 1): SaveState {
  const owned = state.ownedHeroes[heroId];
  if (!owned || state.materials.expPotions <= 0 || potionCount <= 0) return state;

  const cap = getHeroLevelCap(owned.ascension);
  if (owned.level >= cap) return state;

  // Never consume more potions than needed to reach the hero's current Level Cap!
  const maxPreview = getLevelUpPotionPreview(owned, state.materials.expPotions, 'max');
  const usable = Math.min(potionCount, maxPreview.potionsToUse);
  if (usable <= 0) return state;

  let level = owned.level;
  let exp = owned.exp + usable * EXP_PER_POTION;

  while (level < cap && exp >= expForHeroLevel(level)) {
    exp -= expForHeroLevel(level);
    level += 1;
  }
  if (level >= cap) exp = 0;

  return {
    ...state,
    materials: { ...state.materials, expPotions: state.materials.expPotions - usable },
    ownedHeroes: { ...state.ownedHeroes, [heroId]: { ...owned, level, exp } },
    updatedAtMs: Date.now(),
  };
}

export function ascendHero(state: SaveState, heroId: string): SaveState {
  const owned = state.ownedHeroes[heroId];
  if (!owned || owned.ascension >= MAX_ASCENSION) return state;

  const cost = getAscensionCost(owned.ascension);
  if (state.materials.ascensionShards < cost.shards || state.coins < cost.coins) return state;

  return {
    ...state,
    coins: state.coins - cost.coins,
    materials: { ...state.materials, ascensionShards: state.materials.ascensionShards - cost.shards },
    questCounters: { ...state.questCounters, ascensionsDone: state.questCounters.ascensionsDone + 1 },
    ownedHeroes: { ...state.ownedHeroes, [heroId]: { ...owned, ascension: owned.ascension + 1 } },
    updatedAtMs: Date.now(),
  };
}

export function awakenHeroWithShard(state: SaveState, heroId: string): SaveState {
  const owned = state.ownedHeroes[heroId];
  if (!owned || owned.stars >= MAX_STARS || owned.shards < 1) return state;

  return {
    ...state,
    ownedHeroes: {
      ...state.ownedHeroes,
      [heroId]: { ...owned, stars: owned.stars + 1, shards: owned.shards - 1 },
    },
    updatedAtMs: Date.now(),
  };
}

export function toggleHeroInActiveTeam(state: SaveState, heroId: string): SaveState {
  if (!state.ownedHeroes[heroId]) return state;
  const inTeam = state.activeTeamIds.includes(heroId);
  if (inTeam) {
    if (state.activeTeamIds.length <= 1) return state;
    return {
      ...state,
      activeTeamIds: state.activeTeamIds.filter((id) => id !== heroId),
      updatedAtMs: Date.now(),
    };
  }
  const nextTeam =
    state.activeTeamIds.length >= 3
      ? [...state.activeTeamIds.slice(0, 2), heroId]
      : [...state.activeTeamIds, heroId];
  return { ...state, activeTeamIds: nextTeam, updatedAtMs: Date.now() };
}

// ============================================================================
// WEAPON & GEAR FORGE (+0..+15 WITH SUCCESS RATE & PITY, SUB-STATS, EVOLUTION)
// ============================================================================
export function attemptEnhanceItem(
  state: SaveState,
  itemId: string,
  rng: () => number = Math.random
): EnhanceAttemptResult {
  const owned = state.ownedItems[itemId];
  const item = GEAR_MAP[itemId];
  if (!owned || !item || owned.enhanceLevel >= MAX_ENHANCE) {
    return {
      nextState: state,
      succeeded: false,
      ratePct: 0,
      nextLevel: owned?.enhanceLevel ?? 0,
      failStacks: owned?.enhanceFailStacks ?? 0,
    };
  }

  const cost = getEnhanceCost(owned.enhanceLevel);
  if (state.materials.forgeStones < cost.forgeStones || state.coins < cost.coins) {
    return {
      nextState: state,
      succeeded: false,
      ratePct: getEnhanceSuccessRate(owned.enhanceLevel, owned.enhanceFailStacks ?? 0).totalRatePct,
      nextLevel: owned.enhanceLevel,
      failStacks: owned.enhanceFailStacks ?? 0,
    };
  }

  const rateInfo = getEnhanceSuccessRate(owned.enhanceLevel, owned.enhanceFailStacks ?? 0);
  const succeeded = rng() * 100 < rateInfo.totalRatePct;
  const synced = ensureCurrentMonth(state);

  if (!succeeded) {
    const nextStacks = (owned.enhanceFailStacks ?? 0) + 1;
    const nextState: SaveState = {
      ...synced,
      coins: synced.coins - cost.coins,
      materials: { ...synced.materials, forgeStones: synced.materials.forgeStones - cost.forgeStones },
      ownedItems: {
        ...synced.ownedItems,
        [itemId]: { ...owned, enhanceFailStacks: nextStacks },
      },
      updatedAtMs: Date.now(),
    };
    return {
      nextState,
      succeeded: false,
      ratePct: rateInfo.totalRatePct,
      nextLevel: owned.enhanceLevel,
      failStacks: nextStacks,
    };
  }

  const nextEnhance = owned.enhanceLevel + 1;
  const nextSubStats = [...owned.subStats];
  if (nextEnhance % 3 === 0) {
    if (nextSubStats.length < 4) {
      nextSubStats.push(rollRandomSubStat(item.rarity, rng, nextSubStats.map((s) => s.type)));
    } else {
      const idx = Math.floor(rng() * nextSubStats.length);
      const bump = nextSubStats[idx].type === 'spd' ? 2 : 2 + Math.floor(RARITY_ORDER[item.rarity] / 2);
      nextSubStats[idx] = { ...nextSubStats[idx], value: nextSubStats[idx].value + bump };
    }
  }

  const nextState: SaveState = {
    ...synced,
    coins: synced.coins - cost.coins,
    materials: { ...synced.materials, forgeStones: synced.materials.forgeStones - cost.forgeStones },
    questCounters: { ...synced.questCounters, enhancesDone: synced.questCounters.enhancesDone + 1 },
    monthly: { ...synced.monthly, enhancesDone: synced.monthly.enhancesDone + 1 },
    ownedItems: {
      ...synced.ownedItems,
      [itemId]: {
        ...owned,
        enhanceLevel: nextEnhance,
        enhanceFailStacks: 0,
        subStats: nextSubStats,
      },
    },
    updatedAtMs: Date.now(),
  };

  return {
    nextState,
    succeeded: true,
    ratePct: rateInfo.totalRatePct,
    nextLevel: nextEnhance,
    failStacks: 0,
  };
}

export function enhanceItem(
  state: SaveState,
  itemId: string,
  rng: () => number = Math.random
): SaveState {
  return attemptEnhanceItem(state, itemId, rng).nextState;
}

export function rerollItemSubStats(
  state: SaveState,
  itemId: string,
  rng: () => number = Math.random
): SaveState {
  const owned = state.ownedItems[itemId];
  const item = GEAR_MAP[itemId];
  if (!owned || !item || owned.subStats.length === 0) return state;
  if (state.materials.forgeStones < 3 || state.coins < 80) return state;

  const rerolled: typeof owned.subStats = [];
  for (let i = 0; i < owned.subStats.length; i += 1) {
    rerolled.push(rollRandomSubStat(item.rarity, rng, rerolled.map((s) => s.type)));
  }

  return {
    ...state,
    coins: state.coins - 80,
    materials: { ...state.materials, forgeStones: state.materials.forgeStones - 3 },
    ownedItems: { ...state.ownedItems, [itemId]: { ...owned, subStats: rerolled } },
    updatedAtMs: Date.now(),
  };
}

export function evolveItemWithDuplicate(state: SaveState, itemId: string): SaveState {
  const owned = state.ownedItems[itemId];
  if (!owned || owned.stars >= MAX_STARS || owned.duplicates < 1) return state;

  return {
    ...state,
    ownedItems: {
      ...state.ownedItems,
      [itemId]: { ...owned, stars: owned.stars + 1, duplicates: owned.duplicates - 1 },
    },
    updatedAtMs: Date.now(),
  };
}

// ============================================================================
// FARM-ONLY RUNE MANAGEMENT (EQUIP 4 SLOTS, ENHANCE +15, REROLL SUB-STATS)
// ============================================================================
export function findRuneWearer(state: SaveState, runeId: string): string | null {
  for (const [heroId, owned] of Object.entries(state.ownedHeroes)) {
    const eqRunes = owned.equippedRunes ?? emptyRuneRecord();
    for (const s of ALL_RUNE_SLOTS) {
      if (eqRunes[s] === runeId) return heroId;
    }
  }
  return null;
}

export function equipRuneForHero(state: SaveState, heroId: string, runeId: string): SaveState {
  const rune = state.ownedRunes[runeId];
  if (!rune || !state.ownedHeroes[heroId]) return state;

  const nextHeroes: Record<string, OwnedHero> = {};
  for (const [hId, owned] of Object.entries(state.ownedHeroes)) {
    const nextR = { ...(owned.equippedRunes ?? emptyRuneRecord()) };
    if (nextR[rune.slot] === runeId) nextR[rune.slot] = null;
    if (hId === heroId) nextR[rune.slot] = runeId;
    nextHeroes[hId] = { ...owned, equippedRunes: nextR };
  }

  return { ...state, ownedHeroes: nextHeroes, updatedAtMs: Date.now() };
}

export function unequipRuneFromHero(state: SaveState, heroId: string, slot: RuneSlot): SaveState {
  const owned = state.ownedHeroes[heroId];
  if (!owned) return state;
  const nextR = { ...(owned.equippedRunes ?? emptyRuneRecord()), [slot]: null };
  return {
    ...state,
    ownedHeroes: { ...state.ownedHeroes, [heroId]: { ...owned, equippedRunes: nextR } },
    updatedAtMs: Date.now(),
  };
}

export function autoEquipRunesForHero(state: SaveState, heroId: string): SaveState {
  if (!state.ownedHeroes[heroId]) return state;
  let working = state;
  for (const slot of ALL_RUNE_SLOTS) {
    const candidates = Object.values(working.ownedRunes)
      .filter((r) => {
        if (r.slot !== slot) return false;
        const wearer = findRuneWearer(working, r.id);
        return wearer === null || wearer === heroId;
      })
      .sort((a, b) => getRunePowerScore(b) - getRunePowerScore(a));
    if (candidates[0]) {
      working = equipRuneForHero(working, heroId, candidates[0].id);
    }
  }
  return working;
}

export function attemptEnhanceRune(
  state: SaveState,
  runeId: string,
  rng: () => number = Math.random
): EnhanceAttemptResult {
  const rune = state.ownedRunes[runeId];
  if (!rune || rune.enhanceLevel >= MAX_ENHANCE) {
    return {
      nextState: state,
      succeeded: false,
      ratePct: 0,
      nextLevel: rune?.enhanceLevel ?? 0,
      failStacks: rune?.enhanceFailStacks ?? 0,
    };
  }

  const cost = getEnhanceCost(rune.enhanceLevel);
  if (state.materials.forgeStones < cost.forgeStones || state.coins < cost.coins) {
    return {
      nextState: state,
      succeeded: false,
      ratePct: getEnhanceSuccessRate(rune.enhanceLevel, rune.enhanceFailStacks ?? 0).totalRatePct,
      nextLevel: rune.enhanceLevel,
      failStacks: rune.enhanceFailStacks ?? 0,
    };
  }

  const rateInfo = getEnhanceSuccessRate(rune.enhanceLevel, rune.enhanceFailStacks ?? 0);
  const succeeded = rng() * 100 < rateInfo.totalRatePct;
  const synced = ensureCurrentMonth(state);

  if (!succeeded) {
    const nextStacks = (rune.enhanceFailStacks ?? 0) + 1;
    const nextState: SaveState = {
      ...synced,
      coins: synced.coins - cost.coins,
      materials: { ...synced.materials, forgeStones: synced.materials.forgeStones - cost.forgeStones },
      ownedRunes: {
        ...synced.ownedRunes,
        [runeId]: { ...rune, enhanceFailStacks: nextStacks },
      },
      updatedAtMs: Date.now(),
    };
    return {
      nextState,
      succeeded: false,
      ratePct: rateInfo.totalRatePct,
      nextLevel: rune.enhanceLevel,
      failStacks: nextStacks,
    };
  }

  const nextEnhance = rune.enhanceLevel + 1;
  const nextSubs = [...rune.subStats];
  if (nextEnhance % 3 === 0) {
    if (nextSubs.length < 4) {
      nextSubs.push(rollRandomSubStat(rune.rarity, rng, nextSubs.map((s) => s.type)));
    } else {
      const idx = Math.floor(rng() * nextSubs.length);
      const bump = nextSubs[idx].type === 'spd' ? 2 : 2 + Math.floor(RARITY_ORDER[rune.rarity] / 2);
      nextSubs[idx] = { ...nextSubs[idx], value: nextSubs[idx].value + bump };
    }
  }

  const nextState: SaveState = {
    ...synced,
    coins: synced.coins - cost.coins,
    materials: { ...synced.materials, forgeStones: synced.materials.forgeStones - cost.forgeStones },
    questCounters: { ...synced.questCounters, enhancesDone: synced.questCounters.enhancesDone + 1 },
    monthly: { ...synced.monthly, enhancesDone: synced.monthly.enhancesDone + 1 },
    ownedRunes: {
      ...synced.ownedRunes,
      [runeId]: { ...rune, enhanceLevel: nextEnhance, enhanceFailStacks: 0, subStats: nextSubs },
    },
    updatedAtMs: Date.now(),
  };

  return {
    nextState,
    succeeded: true,
    ratePct: rateInfo.totalRatePct,
    nextLevel: nextEnhance,
    failStacks: 0,
  };
}

export function enhanceRune(
  state: SaveState,
  runeId: string,
  rng: () => number = Math.random
): SaveState {
  return attemptEnhanceRune(state, runeId, rng).nextState;
}

export function rerollRuneSubStats(
  state: SaveState,
  runeId: string,
  rng: () => number = Math.random
): SaveState {
  const rune = state.ownedRunes[runeId];
  if (!rune || state.materials.forgeStones < 3 || state.coins < 80) return state;

  const rerolled: typeof rune.subStats = [];
  for (let i = 0; i < Math.max(1, rune.subStats.length); i += 1) {
    rerolled.push(rollRandomSubStat(rune.rarity, rng, rerolled.map((s) => s.type)));
  }

  return {
    ...state,
    coins: state.coins - 80,
    materials: { ...state.materials, forgeStones: state.materials.forgeStones - 3 },
    ownedRunes: { ...state.ownedRunes, [runeId]: { ...rune, subStats: rerolled } },
    updatedAtMs: Date.now(),
  };
}

// ============================================================================
// INVENTORY GRANTS (ALWAYS ROLL RANDOM INITIAL SUB-STATS ON NEW GEAR!)
// ============================================================================
export function grantItemToInventory(
  state: SaveState,
  item: GearItem,
  rng: () => number = Math.random
): { nextState: SaveState; isNew: boolean } {
  const existing = state.ownedItems[item.id];
  const nextOwned = { ...state.ownedItems };

  if (!existing) {
    nextOwned[item.id] = {
      itemId: item.id,
      stars: 1,
      duplicates: 0,
      enhanceLevel: 0,
      subStats: rollInitialSubStatsForRarity(item.rarity, rng),
      count: 1,
    };
    return {
      nextState: { ...state, ownedItems: nextOwned, updatedAtMs: Date.now() },
      isNew: true,
    };
  }

  nextOwned[item.id] = {
    ...existing,
    duplicates: existing.duplicates + 1,
    count: existing.count + 1,
  };
  return {
    nextState: { ...state, ownedItems: nextOwned, updatedAtMs: Date.now() },
    isNew: false,
  };
}

export function grantHeroToRoster(
  state: SaveState,
  hero: HeroDef
): { nextState: SaveState; isNew: boolean } {
  const existing = state.ownedHeroes[hero.id];
  const nextHeroes = { ...state.ownedHeroes };

  if (!existing) {
    nextHeroes[hero.id] = makeStarterOwnedHero(hero.id);
    return {
      nextState: { ...state, ownedHeroes: nextHeroes, updatedAtMs: Date.now() },
      isNew: true,
    };
  }

  nextHeroes[hero.id] = { ...existing, shards: existing.shards + 1 };
  return {
    nextState: { ...state, ownedHeroes: nextHeroes, updatedAtMs: Date.now() },
    isNew: false,
  };
}

export function findItemWearer(state: SaveState, itemId: string): string | null {
  for (const [heroId, owned] of Object.entries(state.ownedHeroes)) {
    for (const slot of ALL_SLOTS) {
      if (owned.equipped[slot] === itemId) return heroId;
    }
  }
  return null;
}

export function equipItemForHero(state: SaveState, heroId: string, itemId: string): SaveState {
  const item = GEAR_MAP[itemId];
  if (!item || !state.ownedItems[itemId] || !state.ownedHeroes[heroId]) return state;

  const nextHeroes: Record<string, OwnedHero> = {};
  for (const [hId, owned] of Object.entries(state.ownedHeroes)) {
    const nextEq = { ...owned.equipped };
    if (nextEq[item.slot] === itemId) nextEq[item.slot] = null;
    if (hId === heroId) nextEq[item.slot] = itemId;
    nextHeroes[hId] = { ...owned, equipped: nextEq };
  }

  return { ...state, ownedHeroes: nextHeroes, updatedAtMs: Date.now() };
}

export function autoEquipActiveTeam(state: SaveState): SaveState {
  const nextHeroes: Record<string, OwnedHero> = {};
  for (const [hId, owned] of Object.entries(state.ownedHeroes)) {
    nextHeroes[hId] = { ...owned, equipped: emptySlotRecord() };
  }

  const teamIds = state.activeTeamIds.filter((id) => Boolean(nextHeroes[id]));
  const claimedWeaponIds = new Set<string>();

  // Step 1: Always pair high-tier heroes with their own Signature Weapon first!
  for (const heroId of teamIds) {
    const sigId = HERO_MAP[heroId]?.signatureWeaponId;
    if (sigId && state.ownedItems[sigId] && GEAR_MAP[sigId] && !claimedWeaponIds.has(sigId)) {
      nextHeroes[heroId].equipped.weapon = sigId;
      claimedWeaponIds.add(sigId);
    }
  }

  for (const slot of ALL_SLOTS) {
    const sorted = Object.values(state.ownedItems)
      .map((owned) => ({ owned, item: GEAR_MAP[owned.itemId] }))
      .filter(
        (x): x is { owned: OwnedItem; item: GearItem } =>
          Boolean(x.item && x.item.slot === slot && !claimedWeaponIds.has(x.item.id))
      )
      .sort((a, b) => getItemPowerScore(b.item, b.owned) - getItemPowerScore(a.item, a.owned));

    let cursor = 0;
    for (const heroId of teamIds) {
      if (nextHeroes[heroId].equipped[slot]) continue;
      if (sorted[cursor]) {
        nextHeroes[heroId].equipped[slot] = sorted[cursor].item.id;
        cursor += 1;
      }
    }
  }

  return { ...state, ownedHeroes: nextHeroes, updatedAtMs: Date.now() };
}

// ============================================================================
// GACHA SYSTEM (HEROES + GEAR ONLY — RUNES ARE FARM-ONLY!)
// ============================================================================
export function getPullCostPreview(
  state: SaveState,
  count: 1 | 10 | 100
): { canAfford: boolean; useTickets: number; useGems: number } {
  if (count === 1) {
    if (state.tickets >= 1) return { canAfford: true, useTickets: 1, useGems: 0 };
    return {
      canAfford: state.gems >= GACHA_SINGLE_GEM_COST,
      useTickets: 0,
      useGems: GACHA_SINGLE_GEM_COST,
    };
  }
  const useTickets = Math.min(count, state.tickets);
  const remainingPulls = count - useTickets;
  const useGems =
    count === 10 && remainingPulls === 10 ? GACHA_TEN_GEM_COST : remainingPulls * 90;
  return { canAfford: state.gems >= useGems, useTickets, useGems };
}

function rollRarityWithPity(
  pity: PityState,
  luck: number,
  rng: () => number
): Rarity {
  const nextEpic = pity.epic + 1;
  const nextLeg = pity.legendary + 1;
  const nextMythic = pity.mythic + 1;

  const luckCap = Math.min(60, luck);
  const secretRate = SECRET_DROP_RATE; // Strictly 0.05% for Secret Heroes & Gear!
  const mythicRate = MYTHIC_DROP_RATE; // Strictly 0.25% for Mythic!
  const legRate = 6.0 + luckCap * 0.06;
  const epicRate = 18.0 + luckCap * 0.12;
  const rareRate = 34.95;
  const roll = rng() * 100;

  // Ultra-rare 0.05% Secret check runs first on every single roll!
  if (roll < secretRate) return 'secret';

  // Hard Pity at 60 pulls -> guaranteed Mythic!
  if (nextMythic >= PITY_MYTHIC_LIMIT) return 'mythic';
  if (nextLeg >= PITY_LEGENDARY_LIMIT) return roll < secretRate + mythicRate ? 'mythic' : 'legendary';
  if (nextEpic >= PITY_EPIC_LIMIT) {
    if (roll < secretRate + mythicRate) return 'mythic';
    if (roll < secretRate + mythicRate + legRate) return 'legendary';
    return 'epic';
  }

  if (roll < secretRate + mythicRate) return 'mythic';
  if (roll < secretRate + mythicRate + legRate) return 'legendary';
  if (roll < secretRate + mythicRate + legRate + epicRate) return 'epic';
  if (roll < secretRate + mythicRate + legRate + epicRate + rareRate) return 'rare';
  return 'common';
}

function advancePity(pity: PityState, rolled: Rarity): PityState {
  if (rolled === 'secret') {
    // Ultra-rare Secret resets counters without consuming Limited Featured 100% guarantee!
    return { ...pity, epic: 0, legendary: 0, mythic: 0 };
  }
  if (rolled === 'mythic') return { ...pity, epic: 0, legendary: 0, mythic: 0 };
  if (rolled === 'legendary') return { ...pity, epic: 0, legendary: 0, mythic: pity.mythic + 1 };
  if (rolled === 'epic') return { ...pity, epic: 0, legendary: pity.legendary + 1, mythic: pity.mythic + 1 };
  return {
    ...pity,
    epic: pity.epic + 1,
    legendary: pity.legendary + 1,
    mythic: pity.mythic + 1,
  };
}

function pickHeroForBanner(
  rarity: Rarity,
  bannerId: BannerId,
  guaranteedFeatured: boolean,
  rng: () => number
): { hero: HeroDef; nextGuaranteedFeatured: boolean } {
  const banner = GACHA_BANNER_MAP[bannerId];
  if (rarity === 'secret') {
    const secrets = HERO_ROSTER.filter((h) => h.rarity === 'secret');
    return {
      hero: secrets[Math.floor(rng() * secrets.length)] ?? HERO_ROSTER[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  // Standard banner NEVER drops Limited heroes and never modifies Limited 50/50 state!
  if (!banner?.isLimited) {
    const stdPool = HERO_ROSTER.filter((h) => h.rarity === rarity && h.pool === 'standard');
    const fallback = HERO_ROSTER.filter((h) => h.pool === 'standard');
    return {
      hero: stdPool[Math.floor(rng() * stdPool.length)] ?? fallback[0] ?? HERO_ROSTER[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  // Limited Event Banner Mythic: 50/50 on first 60 -> if lost, 100% GUARANTEED Featured on next 60!
  if (rarity === 'mythic' && banner.rateUpHeroOrGearId) {
    const featured = HERO_MAP[banner.rateUpHeroOrGearId];
    const hitFeatured = guaranteedFeatured || rng() < 0.5;
    if (hitFeatured && featured) {
      return { hero: featured, nextGuaranteedFeatured: false };
    }
    const offBannerMythics = HERO_ROSTER.filter(
      (h) =>
        h.rarity === 'mythic' &&
        h.id !== banner.rateUpHeroOrGearId &&
        (h.pool === 'standard' || h.pool === 'limited')
    );
    const pickedOff =
      offBannerMythics[Math.floor(rng() * offBannerMythics.length)] ?? featured ?? HERO_ROSTER[0];
    return { hero: pickedOff, nextGuaranteedFeatured: true };
  }

  const limitedPool = HERO_ROSTER.filter((h) => h.rarity === rarity && h.pool === 'limited');
  if (limitedPool.length > 0 && rng() < 0.5) {
    return {
      hero: limitedPool[Math.floor(rng() * limitedPool.length)] ?? limitedPool[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  const combined = HERO_ROSTER.filter(
    (h) => h.rarity === rarity && (h.pool === 'standard' || h.pool === 'limited')
  );
  return {
    hero: combined[Math.floor(rng() * combined.length)] ?? HERO_ROSTER[0],
    nextGuaranteedFeatured: guaranteedFeatured,
  };
}

function pickWeightedGear(
  rarity: Rarity,
  bannerId: BannerId,
  guaranteedFeatured: boolean,
  rng: () => number
): { item: GearItem; nextGuaranteedFeatured: boolean } {
  const banner = GACHA_BANNER_MAP[bannerId];
  if (rarity === 'secret') {
    const secrets = GEAR_ITEMS.filter((i) => i.rarity === 'secret');
    return {
      item: secrets[Math.floor(rng() * secrets.length)] ?? GEAR_ITEMS[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  // Standard gear banner NEVER drops Limited gear and never modifies Limited 50/50 state!
  if (!banner?.isLimited) {
    const stdPool = GEAR_ITEMS.filter((i) => i.rarity === rarity && i.pool === 'standard');
    const fallback = GEAR_ITEMS.filter((i) => i.pool === 'standard');
    return {
      item: stdPool[Math.floor(rng() * stdPool.length)] ?? fallback[0] ?? GEAR_ITEMS[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  // Limited Signature Gear Banner Mythic: 50/50 on first 60 -> if lost, 100% GUARANTEED Featured on next 60!
  if (rarity === 'mythic' && banner.rateUpHeroOrGearId) {
    const featured = GEAR_MAP[banner.rateUpHeroOrGearId];
    const hitFeatured = guaranteedFeatured || rng() < 0.5;
    if (hitFeatured && featured) {
      return { item: featured, nextGuaranteedFeatured: false };
    }
    const offBannerMythics = GEAR_ITEMS.filter(
      (i) =>
        i.rarity === 'mythic' &&
        i.id !== banner.rateUpHeroOrGearId &&
        (i.pool === 'standard' || i.pool === 'limited')
    );
    const pickedOff =
      offBannerMythics[Math.floor(rng() * offBannerMythics.length)] ?? featured ?? GEAR_ITEMS[0];
    return { item: pickedOff, nextGuaranteedFeatured: true };
  }

  const limitedPool = GEAR_ITEMS.filter((i) => i.rarity === rarity && i.pool === 'limited');
  if (limitedPool.length > 0 && rng() < 0.5) {
    return {
      item: limitedPool[Math.floor(rng() * limitedPool.length)] ?? limitedPool[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }

  const candidates = GEAR_ITEMS.filter(
    (i) => i.rarity === rarity && (i.pool === 'standard' || i.pool === 'limited')
  );
  if (candidates.length === 0) {
    return { item: GEAR_ITEMS[0], nextGuaranteedFeatured: guaranteedFeatured };
  }
  if (banner.rateUpSlots.length === 0) {
    return {
      item: candidates[Math.floor(rng() * candidates.length)] ?? candidates[0],
      nextGuaranteedFeatured: guaranteedFeatured,
    };
  }
  const set = new Set(banner.rateUpSlots);
  const weights = candidates.map((i) => (set.has(i.slot) ? 2.2 : 1.0));
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = rng() * total;
  for (let i = 0; i < candidates.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) return { item: candidates[i], nextGuaranteedFeatured: guaranteedFeatured };
  }
  return { item: candidates[candidates.length - 1], nextGuaranteedFeatured: guaranteedFeatured };
}

export function pullGacha(
  state: SaveState,
  bannerId: BannerId,
  count: 1 | 10 | 100,
  rng: () => number = Math.random
): { nextState: SaveState; result: GachaPullResult } | null {
  const cost = getPullCostPreview(state, count);
  if (!cost.canAfford) return null;

  const banner = GACHA_BANNER_MAP[bannerId];
  const isHero = banner.kind === 'hero';
  const { partyLuck } = computeActiveTeamPower(state);

  let workingState: SaveState = {
    ...state,
    tickets: state.tickets - cost.useTickets,
    gems: state.gems - cost.useGems,
    heroPity: { ...state.heroPity },
    gearPity: { ...state.gearPity },
  };

  const entries: GachaPullEntry[] = [];
  let highestRarity: Rarity = 'common';

  for (let i = 0; i < count; i += 1) {
    const activePity = isHero ? workingState.heroPity : workingState.gearPity;
    const rarity = rollRarityWithPity(activePity, partyLuck, rng);
    const updatedPity = advancePity(activePity, rarity);

    if (RARITY_ORDER[rarity] > RARITY_ORDER[highestRarity]) highestRarity = rarity;

    if (isHero) {
      const { hero: picked, nextGuaranteedFeatured } = pickHeroForBanner(
        rarity,
        bannerId,
        updatedPity.guaranteedFeatured,
        rng
      );
      workingState.heroPity = { ...updatedPity, guaranteedFeatured: nextGuaranteedFeatured };
      const granted = grantHeroToRoster(workingState, picked);
      workingState = granted.nextState;
      entries.push({
        kind: 'hero',
        hero: picked,
        rarity: picked.rarity,
        isNew: granted.isNew,
        shardsOrDupsGained: granted.isNew ? 0 : 1,
      });
    } else {
      const { item: picked, nextGuaranteedFeatured } = pickWeightedGear(
        rarity,
        bannerId,
        updatedPity.guaranteedFeatured,
        rng
      );
      workingState.gearPity = { ...updatedPity, guaranteedFeatured: nextGuaranteedFeatured };
      const granted = grantItemToInventory(workingState, picked, rng);
      workingState = granted.nextState;
      entries.push({
        kind: 'gear',
        item: picked,
        rarity: picked.rarity,
        isNew: granted.isNew,
        shardsOrDupsGained: granted.isNew ? 0 : 1,
      });
    }
  }

  const syncedWorking = ensureCurrentMonth(workingState);
  workingState = {
    ...syncedWorking,
    totalPulls: syncedWorking.totalPulls + count,
    monthly: { ...syncedWorking.monthly, pullsDone: syncedWorking.monthly.pullsDone + count },
    featuredEvent: {
      ...syncedWorking.featuredEvent,
      limitedPullsDone:
        syncedWorking.featuredEvent.limitedPullsDone + (banner.isLimited ? count : 0),
    },
    updatedAtMs: Date.now(),
  };

  return {
    nextState: workingState,
    result: {
      bannerId,
      kind: banner.kind,
      entries,
      highestRarity,
      usedTickets: cost.useTickets,
      usedGems: cost.useGems,
    },
  };
}

// ============================================================================
// BEGINNER QUESTS, MONTHLY QUESTS & CODEX
// ============================================================================
function applyQuestReward(state: SaveState, reward: RpgQuestReward): SaveState {
  return {
    ...state,
    coins: state.coins + (reward.coins ?? 0),
    gems: state.gems + (reward.gems ?? 0),
    tickets: state.tickets + (reward.tickets ?? 0),
    materials: {
      expPotions: state.materials.expPotions + (reward.expPotions ?? 0),
      ascensionShards: state.materials.ascensionShards + (reward.ascensionShards ?? 0),
      forgeStones: state.materials.forgeStones + (reward.forgeStones ?? 0),
      sweepTickets: (state.materials.sweepTickets ?? 0) + 1,
    },
    updatedAtMs: Date.now(),
  };
}

export function claimBeginnerQuest(state: SaveState, questId: string): SaveState {
  if (state.claimedBeginnerQuestIds.includes(questId)) return state;
  const q = BEGINNER_QUESTS.find((x) => x.id === questId);
  if (!q || q.getProgress(state) < q.target) return state;

  const rewarded = applyQuestReward(state, q.reward);
  return { ...rewarded, claimedBeginnerQuestIds: [...rewarded.claimedBeginnerQuestIds, questId] };
}

export function claimBeginnerGrandReward(
  state: SaveState,
  rng: () => number = Math.random
): { nextState: SaveState; hero: HeroDef; isNew: boolean } | null {
  if (state.claimedBeginnerGrandReward) return null;
  const completedCount = BEGINNER_QUESTS.filter((q) => q.getProgress(state) >= q.target).length;
  if (completedCount < BEGINNER_GRAND_REQUIRED) return null;

  const highHeroes = HERO_ROSTER.filter(
    (h) => (h.rarity === 'legendary' || h.rarity === 'mythic') && h.pool === 'standard'
  );
  const picked = highHeroes[Math.floor(rng() * highHeroes.length)] ?? highHeroes[0];
  const granted = grantHeroToRoster(state, picked);

  const rewarded = applyQuestReward(granted.nextState, {
    gems: 1000,
    tickets: 5,
    expPotions: 15,
    ascensionShards: 10,
  });

  return {
    nextState: { ...rewarded, claimedBeginnerGrandReward: true },
    hero: picked,
    isNew: granted.isNew,
  };
}

export function claimMonthlyQuest(state: SaveState, questId: string): SaveState {
  const synced = ensureCurrentMonth(state);
  if (synced.monthly.claimedQuestIds.includes(questId)) return synced;
  const q = MONTHLY_QUESTS.find((x) => x.id === questId);
  if (!q || q.getProgress(synced) < q.target) return synced;

  const rewarded = applyQuestReward(synced, q.reward);
  return {
    ...rewarded,
    monthly: { ...rewarded.monthly, claimedQuestIds: [...rewarded.monthly.claimedQuestIds, questId] },
  };
}

export function getClaimableQuestCount(state: SaveState): number {
  const synced = ensureCurrentMonth(state);
  let count = 0;
  let beginnerDone = 0;
  for (const q of BEGINNER_QUESTS) {
    const done = q.getProgress(synced) >= q.target;
    if (done) {
      beginnerDone += 1;
      if (!synced.claimedBeginnerQuestIds.includes(q.id)) count += 1;
    }
  }
  if (!synced.claimedBeginnerGrandReward && beginnerDone >= BEGINNER_GRAND_REQUIRED) count += 1;
  for (const q of MONTHLY_QUESTS) {
    if (q.getProgress(synced) >= q.target && !synced.monthly.claimedQuestIds.includes(q.id)) {
      count += 1;
    }
  }
  return count;
}

export function claimFeaturedEventMission(state: SaveState, missionId: string): SaveState {
  const ev = state.featuredEvent;
  if (ev.claimedMissionIds.includes(missionId)) return state;
  const m = FEATURED_EVENT_MISSIONS.find((x) => x.id === missionId);
  if (!m || m.getProgress(state) < m.target) return state;

  const rewarded = applyQuestReward(state, m.reward);
  return {
    ...rewarded,
    featuredEvent: {
      ...rewarded.featuredEvent,
      claimedMissionIds: [...rewarded.featuredEvent.claimedMissionIds, missionId],
    },
  };
}

export function getClaimableEventMissionCount(state: SaveState): number {
  let count = 0;
  for (const m of FEATURED_EVENT_MISSIONS) {
    if (
      m.getProgress(state) >= m.target &&
      !state.featuredEvent.claimedMissionIds.includes(m.id)
    ) {
      count += 1;
    }
  }
  return count;
}

export function getUnclaimedCodexIds(state: SaveState): string[] {
  const claimedSet = new Set(state.claimedCodexIds);
  const itemIds = Object.keys(state.ownedItems).filter((id) => Boolean(GEAR_MAP[id]) && !claimedSet.has(id));
  const heroIds = Object.keys(state.ownedHeroes).filter((id) => Boolean(HERO_MAP[id]) && !claimedSet.has(id));
  return [...heroIds, ...itemIds];
}

export function claimCodexReward(
  state: SaveState,
  targetId?: string
): { nextState: SaveState; gemsGained: number; claimedCount: number } {
  const unclaimed = getUnclaimedCodexIds(state);
  const targets = targetId ? unclaimed.filter((id) => id === targetId) : unclaimed;
  if (targets.length === 0) return { nextState: state, gemsGained: 0, claimedCount: 0 };
  const gemsGained = targets.length * CODEX_CLAIM_GEMS;
  return {
    nextState: {
      ...state,
      gems: state.gems + gemsGained,
      claimedCodexIds: [...state.claimedCodexIds, ...targets],
      updatedAtMs: Date.now(),
    },
    gemsGained,
    claimedCount: targets.length,
  };
}

export function parseSaveJson(raw: string): SaveState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const initial = createInitialSave();
    const ownedHeroes: Record<string, OwnedHero> = {};
    const rawHeroes = parsed.ownedHeroes ?? initial.ownedHeroes;
    for (const [hId, h] of Object.entries(rawHeroes)) {
      if (!HERO_MAP[hId]) continue;
      ownedHeroes[hId] = {
        heroId: hId,
        level: h.level ?? 1,
        exp: h.exp ?? 0,
        ascension: h.ascension ?? 0,
        stars: h.stars ?? 1,
        shards: h.shards ?? 0,
        equipped: {
          weapon: h.equipped?.weapon && GEAR_MAP[h.equipped.weapon] ? h.equipped.weapon : null,
          offhand: h.equipped?.offhand && GEAR_MAP[h.equipped.offhand] ? h.equipped.offhand : null,
          hat: h.equipped?.hat && GEAR_MAP[h.equipped.hat] ? h.equipped.hat : null,
          armor: h.equipped?.armor && GEAR_MAP[h.equipped.armor] ? h.equipped.armor : null,
          wings: h.equipped?.wings && GEAR_MAP[h.equipped.wings] ? h.equipped.wings : null,
        },
        equippedRunes: { ...emptyRuneRecord(), ...(h.equippedRunes ?? {}) },
      };
    }
    if (Object.keys(ownedHeroes).length === 0) Object.assign(ownedHeroes, initial.ownedHeroes);

    const ownedItems: Record<string, OwnedItem> = {};
    const rawItems = parsed.ownedItems ?? initial.ownedItems;
    for (const [iId, it] of Object.entries(rawItems)) {
      const def = GEAR_MAP[iId];
      if (!def) continue;
      const existingSubs = Array.isArray(it.subStats) && it.subStats.length > 0
        ? it.subStats
        : rollInitialSubStatsForRarity(def.rarity);
      ownedItems[iId] = {
        itemId: iId,
        stars: it.stars ?? 1,
        duplicates: it.duplicates ?? 0,
        enhanceLevel: it.enhanceLevel ?? 0,
        enhanceFailStacks: typeof it.enhanceFailStacks === 'number' ? it.enhanceFailStacks : 0,
        subStats: existingSubs,
        count: it.count ?? 1,
      };
    }

    const validTeam = (
      Array.isArray(parsed.activeTeamIds) ? parsed.activeTeamIds : initial.activeTeamIds
    ).filter((id) => Boolean(ownedHeroes[id]));

    const normalized: SaveState = {
      ...initial,
      ...parsed,
      version: SAVE_VERSION,
      materials: {
        ...initial.materials,
        ...(parsed.materials ?? {}),
        sweepTickets:
          typeof parsed.materials?.sweepTickets === 'number'
            ? parsed.materials.sweepTickets
            : initial.materials.sweepTickets,
      },
      clearedDungeonTiers:
        parsed.clearedDungeonTiers && typeof parsed.clearedDungeonTiers === 'object'
          ? parsed.clearedDungeonTiers
          : {},
      campaignProgressByDiff: {
        normal: parsed.campaignProgressByDiff?.normal ?? {
          zone: typeof parsed.campaignZone === 'number' ? parsed.campaignZone : 0,
          stage: typeof parsed.campaignStage === 'number' ? parsed.campaignStage : 0,
          highestZoneUnlocked:
            typeof parsed.highestZoneUnlocked === 'number' ? parsed.highestZoneUnlocked : 0,
        },
        hard: parsed.campaignProgressByDiff?.hard ?? {
          zone: 0,
          stage: 0,
          highestZoneUnlocked: 0,
        },
        hell: parsed.campaignProgressByDiff?.hell ?? {
          zone: 0,
          stage: 0,
          highestZoneUnlocked: 0,
        },
      } as Record<CampaignDifficulty, CampaignProgress>,
      heroPity: {
        ...initial.heroPity,
        ...(parsed.heroPity ?? {}),
        guaranteedFeatured: Boolean(parsed.heroPity?.guaranteedFeatured),
      },
      gearPity: {
        ...initial.gearPity,
        ...(parsed.gearPity ?? {}),
        guaranteedFeatured: Boolean(parsed.gearPity?.guaranteedFeatured),
      },
      questCounters: { ...initial.questCounters, ...(parsed.questCounters ?? {}) },
      monthly: {
        ...initial.monthly,
        ...(parsed.monthly ?? {}),
        clearedStageIndices: Array.isArray(parsed.monthly?.clearedStageIndices)
          ? parsed.monthly.clearedStageIndices
          : [],
        claimedQuestIds: Array.isArray(parsed.monthly?.claimedQuestIds)
          ? parsed.monthly.claimedQuestIds
          : [],
      },
      featuredEvent: {
        eventId: FEATURED_EVENT_ID,
        clearedStageIndices:
          parsed.featuredEvent?.eventId === FEATURED_EVENT_ID &&
          Array.isArray(parsed.featuredEvent?.clearedStageIndices)
            ? parsed.featuredEvent.clearedStageIndices
            : [],
        claimedMissionIds:
          parsed.featuredEvent?.eventId === FEATURED_EVENT_ID &&
          Array.isArray(parsed.featuredEvent?.claimedMissionIds)
            ? parsed.featuredEvent.claimedMissionIds
            : [],
        limitedPullsDone:
          parsed.featuredEvent?.eventId === FEATURED_EVENT_ID &&
          typeof parsed.featuredEvent?.limitedPullsDone === 'number'
            ? parsed.featuredEvent.limitedPullsDone
            : 0,
      },
      claimedBeginnerQuestIds: Array.isArray(parsed.claimedBeginnerQuestIds)
        ? parsed.claimedBeginnerQuestIds
        : [],
      claimedBeginnerGrandReward: Boolean(parsed.claimedBeginnerGrandReward),
      ownedHeroes,
      ownedItems,
      ownedRunes: parsed.ownedRunes && typeof parsed.ownedRunes === 'object' ? parsed.ownedRunes : {},
      activeTeamIds: validTeam.length > 0 ? validTeam.slice(0, 3) : Object.keys(ownedHeroes).slice(0, 3),
      claimedCodexIds: Array.isArray(parsed.claimedCodexIds) ? parsed.claimedCodexIds : [],
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : 0,
    };
    return ensureCurrentMonth(normalized);
  } catch {
    return null;
  }
}

export function loadSave(): SaveState {
  try {
    const rawV4 = localStorage.getItem(SAVE_STORAGE_KEY);
    if (rawV4) {
      const parsed = parseSaveJson(rawV4);
      if (parsed) return parsed;
    }

    const rawV3 = localStorage.getItem(LEGACY_V3_KEY);
    if (rawV3) {
      const old = JSON.parse(rawV3) as Record<string, unknown>;
      const initial = createInitialSave();
      const oldItems = (old.ownedItems as Record<string, { itemId: string; stars?: number; count?: number }>) ?? {};
      const mergedItems: Record<string, OwnedItem> = { ...initial.ownedItems };
      for (const [id, it] of Object.entries(oldItems)) {
        const def = GEAR_MAP[id];
        if (!def) continue;
        mergedItems[id] = {
          itemId: id,
          stars: it.stars ?? 1,
          duplicates: 0,
          enhanceLevel: 0,
          subStats: rollInitialSubStatsForRarity(def.rarity),
          count: it.count ?? 1,
        };
      }
      return autoEquipActiveTeam({
        ...initial,
        coins: (typeof old.coins === 'number' ? old.coins : 0) + 400,
        gems: (typeof old.gems === 'number' ? old.gems : 0) + 1800,
        tickets: (typeof old.tickets === 'number' ? old.tickets : 0) + 5,
        ownedItems: mergedItems,
        highestZoneUnlocked: typeof old.highestZoneUnlocked === 'number' ? old.highestZoneUnlocked : 0,
        highestTowerFloor: typeof old.highestTowerFloor === 'number' ? old.highestTowerFloor : 0,
        soundEnabled: typeof old.soundEnabled === 'boolean' ? old.soundEnabled : true,
      });
    }

    return createInitialSave();
  } catch {
    return createInitialSave();
  }
}

export function persistSave(state: SaveState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}
