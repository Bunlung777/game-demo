import {
  CODEX_CLAIM_GEMS,
  GACHA_BANNER_MAP,
  GACHA_SINGLE_GEM_COST,
  GACHA_TEN_GEM_COST,
  PITY_EPIC_LIMIT,
  PITY_LEGENDARY_LIMIT,
  PITY_MYTHIC_LIMIT,
} from '../data/banners';
import { GEAR_ITEMS, GEAR_MAP, GEAR_SETS, RARITY_META, RARITY_ORDER } from '../data/items';
import { BUILTIN_QUESTS, ENERGY_META } from '../data/quests';
import { resolveEncounterInfo } from '../data/zones';
import type {
  ActiveSetStatus,
  BannerId,
  ComputedStats,
  EnergyLevel,
  GachaPullEntry,
  GachaPullResult,
  GearItem,
  GearSlot,
  HeroClass,
  Quest,
  QuestCompletionResult,
  Rarity,
  SaveState,
  SetId,
  StatKey,
} from '../types/game';

export const SAVE_STORAGE_KEY = 'questbit_save_v2';
export const LEGACY_V1_KEY = 'questbit_save_v1';
export const SAVE_VERSION = 2;
export const MAX_ITEM_STARS = 5;
export const MAX_FIDGET_COINS_PER_CYCLE = 30;
export const MAX_CRIT_CHANCE = 85;
export const ALL_SLOTS: GearSlot[] = ['weapon', 'offhand', 'hat', 'armor', 'wings', 'pet'];

export function expForNextLevel(level: number): number {
  return Math.round(32 + (Math.max(1, level) - 1) * 20);
}

export function getUpgradeCost(stat: StatKey, currentRank: number): number {
  const base = stat === 'atk' ? 15 : 14;
  return Math.round(base * Math.pow(1.42, Math.max(0, currentRank)));
}

export function getStarMultiplier(stars: number): number {
  return 1 + (Math.max(1, stars) - 1) * 0.25;
}

export function getEffectiveItemStats(
  item: GearItem,
  stars: number
): { atk: number; luck: number; crit: number } {
  const mult = getStarMultiplier(stars);
  return {
    atk: Math.round(item.atk * mult),
    luck: Math.round(item.luck * mult),
    crit: Math.round(item.crit * mult),
  };
}

export function getItemPowerScore(item: GearItem, stars: number): number {
  const stats = getEffectiveItemStats(item, stars);
  return stats.atk * 2.2 + stats.luck * 1.25 + stats.crit * 1.4;
}

export function computeTotalStats(state: SaveState): ComputedStats {
  let atk = 9 + (state.heroLevel - 1) * 2 + state.upgrades.atk * 2;
  let luck = 5 + state.upgrades.luck * 3;
  let crit = 10 + state.upgrades.crit * 3;

  const setCounts: Partial<Record<SetId, number>> = {};

  for (const slot of ALL_SLOTS) {
    const equippedId = state.equipped[slot];
    if (!equippedId) continue;
    const item = GEAR_MAP[equippedId];
    const owned = state.ownedItems[equippedId];
    if (!item || !owned) continue;
    const bonus = getEffectiveItemStats(item, owned.stars);
    atk += bonus.atk;
    luck += bonus.luck;
    crit += bonus.crit;
    if (item.setId) {
      setCounts[item.setId] = (setCounts[item.setId] ?? 0) + 1;
    }
  }

  let totalAtkPct = 0;
  const activeSets: ActiveSetStatus[] = [];

  for (const [setKey, count] of Object.entries(setCounts) as Array<[SetId, number]>) {
    if (!count || count < 1) continue;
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
    if (active2) {
      activeSets.push({ set: setDef, equippedCount: count, active2, active4 });
    }
  }

  const finalAtk = Math.round(atk * (1 + totalAtkPct / 100));
  const finalCrit = Math.min(MAX_CRIT_CHANCE, crit);
  const powerRating = Math.round(finalAtk * 12 + finalCrit * 6 + luck * 5 + state.heroLevel * 15);

  return {
    atk: finalAtk,
    luck,
    crit: finalCrit,
    powerRating,
    activeSets,
  };
}

export function getAllQuests(state: SaveState): Quest[] {
  return [...BUILTIN_QUESTS, ...state.customQuests];
}

export function getVisibleQuests(state: SaveState, energy?: EnergyLevel): Quest[] {
  const hiddenSet = new Set(state.hiddenQuestIds);
  const all = getAllQuests(state).filter((q) => !hiddenSet.has(q.id));
  if (!energy) return all;
  const byEnergy = all.filter((q) => q.energy === energy);
  return byEnergy.length > 0 ? byEnergy : all;
}

export function createInitialSave(): SaveState {
  const firstEncounter = resolveEncounterInfo(0, 0);
  return {
    version: SAVE_VERSION,
    heroClass: 'knight',
    heroLevel: 1,
    heroExp: 0,
    coins: 0,
    gems: 300, // Welcome summon gems
    tickets: 2, // Welcome free summon tickets
    upgrades: { atk: 0, luck: 0, crit: 0 },
    ownedItems: {},
    claimedCodexIds: [],
    equipped: {
      weapon: null,
      offhand: null,
      hat: null,
      armor: null,
      wings: null,
      pet: null,
    },
    encounter: {
      zoneIndex: 0,
      stageIndex: 0,
      currentHp: firstEncounter.scaledMaxHp,
      maxHp: firstEncounter.scaledMaxHp,
    },
    highestZoneUnlocked: 0,
    selectedEnergy: 'normal',
    activeQuestId: null,
    lastQuestId: null,
    customQuests: [],
    hiddenQuestIds: [],
    pity: { epic: 0, legendary: 0, mythic: 0 },
    totalPulls: 0,
    fidgetCoinsThisCycle: 0,
    totalQuestsCompleted: 0,
    totalBossesDefeated: 0,
    soundEnabled: true,
  };
}

export function rollQuest(
  state: SaveState,
  energy: EnergyLevel = state.selectedEnergy,
  rng: () => number = Math.random
): { nextState: SaveState; quest: Quest } {
  const pool = getVisibleQuests(state, energy);
  const safePool = pool.length > 0 ? pool : BUILTIN_QUESTS;
  const excludeId = state.activeQuestId ?? state.lastQuestId;
  const filtered =
    safePool.length > 1 && excludeId ? safePool.filter((q) => q.id !== excludeId) : safePool;

  const picked = filtered[Math.floor(rng() * filtered.length)] ?? safePool[0];
  return {
    nextState: {
      ...state,
      selectedEnergy: energy,
      activeQuestId: picked.id,
      lastQuestId: picked.id,
    },
    quest: picked,
  };
}

export function completeActiveQuest(
  state: SaveState,
  rng: () => number = Math.random
): { nextState: SaveState; result: QuestCompletionResult } {
  const allQuests = getAllQuests(state);
  const activeQuest = allQuests.find((q) => q.id === state.activeQuestId);
  const energy: EnergyLevel = activeQuest?.energy ?? state.selectedEnergy;
  const energyInfo = ENERGY_META[energy];
  const stats = computeTotalStats(state);
  const encounterInfo = resolveEncounterInfo(state.encounter.zoneIndex, state.encounter.stageIndex);

  const isCrit = rng() * 100 < stats.crit;
  const variance = 0.95 + rng() * 0.1;
  const rawDamage = stats.atk * energyInfo.dmgMult * (isCrit ? 1.85 : 1.0) * variance;
  const damage = Math.max(1, Math.round(rawDamage));

  const zoneBonus = state.encounter.zoneIndex * 8;
  const luckCoinBonus = Math.round(stats.luck * 0.22);
  let coinsEarned = Math.round((14 + zoneBonus + luckCoinBonus) * energyInfo.coinMult);
  let gemsEarned = Math.round((40 + state.encounter.zoneIndex * 8) * energyInfo.coinMult);
  let ticketsEarned = 0;
  const expEarned = Math.round((18 + state.encounter.zoneIndex * 10) * energyInfo.expMult);

  let nextExp = state.heroExp + expEarned;
  let nextLevel = state.heroLevel;
  let leveledUp = false;
  while (nextExp >= expForNextLevel(nextLevel)) {
    nextExp -= expForNextLevel(nextLevel);
    nextLevel += 1;
    leveledUp = true;
    gemsEarned += 60;
  }

  const remainingHp = Math.max(0, state.encounter.currentHp - damage);
  const monsterDefeated = remainingHp === 0;
  const wasBoss = encounterInfo.monster.isBoss;

  let nextZoneIndex = state.encounter.zoneIndex;
  let nextStageIndex = state.encounter.stageIndex;
  let nextHighestZone = state.highestZoneUnlocked;
  let unlockedNewZone = false;
  let newZoneName: string | undefined;

  if (monsterDefeated) {
    if (wasBoss) {
      coinsEarned += 40 + state.encounter.zoneIndex * 16;
      gemsEarned += 150 + state.encounter.zoneIndex * 25;
      ticketsEarned += 2;
      nextZoneIndex = state.encounter.zoneIndex + 1;
      nextStageIndex = 0;
      if (nextZoneIndex > nextHighestZone) {
        nextHighestZone = nextZoneIndex;
        unlockedNewZone = true;
        newZoneName = resolveEncounterInfo(nextZoneIndex, 0).displayZoneName;
      }
    } else {
      coinsEarned += 14 + state.encounter.zoneIndex * 6;
      gemsEarned += 50 + state.encounter.zoneIndex * 10;
      const ticketChance = Math.min(60, 24 + stats.luck * 0.5);
      if (rng() * 100 < ticketChance) {
        ticketsEarned += 1;
      }
      nextStageIndex = state.encounter.stageIndex + 1;
    }
  }

  const nextEncounterInfo = resolveEncounterInfo(nextZoneIndex, nextStageIndex);
  const nextEncounter = monsterDefeated
    ? {
        zoneIndex: nextZoneIndex,
        stageIndex: nextStageIndex,
        currentHp: nextEncounterInfo.scaledMaxHp,
        maxHp: nextEncounterInfo.scaledMaxHp,
      }
    : {
        ...state.encounter,
        currentHp: remainingHp,
      };

  const nextState: SaveState = {
    ...state,
    heroLevel: nextLevel,
    heroExp: nextExp,
    coins: state.coins + coinsEarned,
    gems: state.gems + gemsEarned,
    tickets: state.tickets + ticketsEarned,
    encounter: nextEncounter,
    highestZoneUnlocked: nextHighestZone,
    activeQuestId: null,
    fidgetCoinsThisCycle: 0,
    totalQuestsCompleted: state.totalQuestsCompleted + 1,
    totalBossesDefeated: state.totalBossesDefeated + (monsterDefeated && wasBoss ? 1 : 0),
  };

  return {
    nextState,
    result: {
      damage,
      isCrit,
      coinsEarned,
      gemsEarned,
      ticketsEarned,
      expEarned,
      leveledUp,
      newLevel: nextLevel,
      monsterDefeated,
      wasBoss,
      defeatedMonsterName: encounterInfo.displayMonsterName,
      unlockedNewZone,
      newZoneName,
    },
  };
}

export function getPullCostPreview(
  state: SaveState,
  count: 1 | 10
): { canAfford: boolean; useTickets: number; useGems: number } {
  if (count === 1) {
    if (state.tickets >= 1) return { canAfford: true, useTickets: 1, useGems: 0 };
    return {
      canAfford: state.gems >= GACHA_SINGLE_GEM_COST,
      useTickets: 0,
      useGems: GACHA_SINGLE_GEM_COST,
    };
  }
  // 10x pull: use available tickets first, cover remainder at discounted 90 gems/pull
  const useTickets = Math.min(10, state.tickets);
  const remainingPulls = 10 - useTickets;
  const useGems =
    remainingPulls === 10 ? GACHA_TEN_GEM_COST : remainingPulls * 90;
  return {
    canAfford: state.gems >= useGems,
    useTickets,
    useGems,
  };
}

function rollSingleRarityWithPity(
  pity: { epic: number; legendary: number; mythic: number },
  luck: number,
  rng: () => number
): Rarity {
  const nextEpic = pity.epic + 1;
  const nextLeg = pity.legendary + 1;
  const nextMythic = pity.mythic + 1;

  const luckCap = Math.min(60, luck);
  const mythicRate = 1.5 + luckCap * 0.04;
  const legRate = 6.5 + luckCap * 0.08;
  const epicRate = 18.0 + luckCap * 0.14;
  const rareRate = 34.0;

  let rolled: Rarity;
  const roll = rng() * 100;

  if (nextMythic >= PITY_MYTHIC_LIMIT) {
    rolled = 'mythic';
  } else if (nextLeg >= PITY_LEGENDARY_LIMIT) {
    rolled = roll < mythicRate * 2 ? 'mythic' : 'legendary';
  } else if (nextEpic >= PITY_EPIC_LIMIT) {
    if (roll < mythicRate) rolled = 'mythic';
    else if (roll < mythicRate + legRate) rolled = 'legendary';
    else rolled = 'epic';
  } else {
    if (roll < mythicRate) rolled = 'mythic';
    else if (roll < mythicRate + legRate) rolled = 'legendary';
    else if (roll < mythicRate + legRate + epicRate) rolled = 'epic';
    else if (roll < mythicRate + legRate + epicRate + rareRate) rolled = 'rare';
    else rolled = 'common';
  }

  return rolled;
}

function pickWeightedBannerItem(
  rarity: Rarity,
  bannerId: BannerId,
  rng: () => number
): GearItem {
  const banner = GACHA_BANNER_MAP[bannerId];
  const candidates = GEAR_ITEMS.filter((item) => item.rarity === rarity);
  if (candidates.length === 0) return GEAR_ITEMS[0];

  if (!banner || banner.rateUpSlots.length === 0) {
    return candidates[Math.floor(rng() * candidates.length)] ?? candidates[0];
  }

  const slotSet = new Set(banner.rateUpSlots);
  const weights = candidates.map((item) => (slotSet.has(item.slot) ? 2.5 : 1.0));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let cursor = rng() * totalWeight;
  for (let i = 0; i < candidates.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

export function pullGacha(
  state: SaveState,
  bannerId: BannerId,
  count: 1 | 10,
  rng: () => number = Math.random
): { nextState: SaveState; result: GachaPullResult } | null {
  const cost = getPullCostPreview(state, count);
  if (!cost.canAfford) return null;

  const stats = computeTotalStats(state);
  const nextOwned = { ...state.ownedItems };
  const nextPity = { ...state.pity };
  const entries: GachaPullEntry[] = [];
  let highestRarity: Rarity = 'common';
  let totalBonusCoins = 0;

  for (let i = 0; i < count; i += 1) {
    const rarity = rollSingleRarityWithPity(nextPity, stats.luck, rng);

    // Update pity counters
    if (rarity === 'mythic') {
      nextPity.mythic = 0;
      nextPity.legendary = 0;
      nextPity.epic = 0;
    } else if (rarity === 'legendary') {
      nextPity.mythic += 1;
      nextPity.legendary = 0;
      nextPity.epic = 0;
    } else if (rarity === 'epic') {
      nextPity.mythic += 1;
      nextPity.legendary += 1;
      nextPity.epic = 0;
    } else {
      nextPity.mythic += 1;
      nextPity.legendary += 1;
      nextPity.epic += 1;
    }

    if (RARITY_ORDER[rarity] > RARITY_ORDER[highestRarity]) {
      highestRarity = rarity;
    }

    const item = pickWeightedBannerItem(rarity, bannerId, rng);
    const existing = nextOwned[item.id];
    let outcome: GachaPullEntry['outcome'];
    let newStars = 1;
    let bonusCoins = 0;

    if (!existing) {
      outcome = 'new';
      newStars = 1;
      nextOwned[item.id] = { itemId: item.id, stars: 1, count: 1 };
    } else if (existing.stars < MAX_ITEM_STARS) {
      outcome = 'upgraded';
      newStars = existing.stars + 1;
      nextOwned[item.id] = { ...existing, stars: newStars, count: existing.count + 1 };
    } else {
      outcome = 'maxed';
      newStars = MAX_ITEM_STARS;
      bonusCoins = RARITY_META[item.rarity].overflowCoins;
      totalBonusCoins += bonusCoins;
      nextOwned[item.id] = { ...existing, count: existing.count + 1 };
    }

    const eqId = state.equipped[item.slot];
    let isStrongerThanEquipped = false;
    if (!eqId) {
      isStrongerThanEquipped = true;
    } else if (eqId !== item.id) {
      const eqItem = GEAR_MAP[eqId];
      const eqOwned = nextOwned[eqId] ?? state.ownedItems[eqId];
      if (eqItem && eqOwned) {
        isStrongerThanEquipped =
          getItemPowerScore(item, newStars) > getItemPowerScore(eqItem, eqOwned.stars);
      }
    }

    entries.push({
      item,
      outcome,
      newStars,
      bonusCoins,
      isStrongerThanEquipped,
    });
  }

  const nextState: SaveState = {
    ...state,
    tickets: state.tickets - cost.useTickets,
    gems: state.gems - cost.useGems,
    coins: state.coins + totalBonusCoins,
    ownedItems: nextOwned,
    pity: nextPity,
    totalPulls: state.totalPulls + count,
  };

  return {
    nextState,
    result: {
      bannerId,
      entries,
      highestRarity,
      usedTickets: cost.useTickets,
      usedGems: cost.useGems,
      totalBonusCoins,
    },
  };
}

export function equipItem(state: SaveState, itemId: string): SaveState {
  const item = GEAR_MAP[itemId];
  if (!item || !state.ownedItems[itemId]) return state;
  return {
    ...state,
    equipped: {
      ...state.equipped,
      [item.slot]: itemId,
    },
  };
}

export function autoEquipBest(state: SaveState): SaveState {
  const nextEquipped = { ...state.equipped };
  for (const slot of ALL_SLOTS) {
    let bestId: string | null = nextEquipped[slot];
    let bestScore = -1;
    if (bestId && GEAR_MAP[bestId] && state.ownedItems[bestId]) {
      bestScore = getItemPowerScore(GEAR_MAP[bestId], state.ownedItems[bestId].stars);
    }
    for (const owned of Object.values(state.ownedItems)) {
      const item = GEAR_MAP[owned.itemId];
      if (!item || item.slot !== slot) continue;
      const score = getItemPowerScore(item, owned.stars);
      if (score > bestScore) {
        bestScore = score;
        bestId = item.id;
      }
    }
    nextEquipped[slot] = bestId;
  }
  return {
    ...state,
    equipped: nextEquipped,
  };
}

export function getUnclaimedCodexIds(state: SaveState): string[] {
  const claimedSet = new Set(state.claimedCodexIds);
  return Object.keys(state.ownedItems).filter((id) => Boolean(GEAR_MAP[id]) && !claimedSet.has(id));
}

export function claimCodexReward(
  state: SaveState,
  itemId?: string
): { nextState: SaveState; gemsGained: number; claimedCount: number } {
  const unclaimed = getUnclaimedCodexIds(state);
  const targets = itemId ? unclaimed.filter((id) => id === itemId) : unclaimed;
  if (targets.length === 0) {
    return { nextState: state, gemsGained: 0, claimedCount: 0 };
  }
  const gemsGained = targets.length * CODEX_CLAIM_GEMS;
  return {
    nextState: {
      ...state,
      gems: state.gems + gemsGained,
      claimedCodexIds: [...state.claimedCodexIds, ...targets],
    },
    gemsGained,
    claimedCount: targets.length,
  };
}

export function setHeroClass(state: SaveState, heroClass: HeroClass): SaveState {
  return { ...state, heroClass };
}

export function upgradeStat(state: SaveState, stat: StatKey): SaveState {
  const currentRank = state.upgrades[stat];
  const cost = getUpgradeCost(stat, currentRank);
  if (state.coins < cost) return state;
  if (stat === 'crit' && computeTotalStats(state).crit >= MAX_CRIT_CHANCE) {
    return state;
  }
  return {
    ...state,
    coins: state.coins - cost,
    upgrades: {
      ...state.upgrades,
      [stat]: currentRank + 1,
    },
  };
}

export function applyFidgetTap(state: SaveState): { nextState: SaveState; gainedCoin: boolean } {
  if (state.fidgetCoinsThisCycle >= MAX_FIDGET_COINS_PER_CYCLE) {
    return { nextState: state, gainedCoin: false };
  }
  return {
    nextState: {
      ...state,
      coins: state.coins + 1,
      fidgetCoinsThisCycle: state.fidgetCoinsThisCycle + 1,
    },
    gainedCoin: true,
  };
}

export function travelToZone(state: SaveState, zoneIndex: number): SaveState {
  if (zoneIndex < 0 || zoneIndex > state.highestZoneUnlocked) return state;
  const info = resolveEncounterInfo(zoneIndex, 0);
  return {
    ...state,
    encounter: {
      zoneIndex,
      stageIndex: 0,
      currentHp: info.scaledMaxHp,
      maxHp: info.scaledMaxHp,
    },
  };
}

export function addCustomQuest(state: SaveState, title: string, energy: EnergyLevel): SaveState {
  const trimmed = title.trim();
  if (!trimmed) return state;
  const suggestedSec = energy === 'light' ? 60 : energy === 'normal' ? 120 : 180;
  const newQuest: Quest = {
    id: `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title: trimmed,
    energy,
    suggestedSec,
    custom: true,
  };
  return {
    ...state,
    customQuests: [newQuest, ...state.customQuests],
  };
}

export function deleteCustomQuest(state: SaveState, questId: string): SaveState {
  return {
    ...state,
    customQuests: state.customQuests.filter((q) => q.id !== questId),
    activeQuestId: state.activeQuestId === questId ? null : state.activeQuestId,
  };
}

export function toggleQuestHidden(state: SaveState, questId: string): SaveState {
  const isHidden = state.hiddenQuestIds.includes(questId);
  if (isHidden) {
    return {
      ...state,
      hiddenQuestIds: state.hiddenQuestIds.filter((id) => id !== questId),
    };
  }
  const visible = getVisibleQuests(state);
  if (visible.length <= 1 && visible[0]?.id === questId) {
    return state;
  }
  return {
    ...state,
    hiddenQuestIds: [...state.hiddenQuestIds, questId],
    activeQuestId: state.activeQuestId === questId ? null : state.activeQuestId,
  };
}

export function loadSave(): SaveState {
  try {
    const rawV2 = localStorage.getItem(SAVE_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveState>;
      if (parsed && typeof parsed === 'object') {
        const initial = createInitialSave();
        return {
          ...initial,
          ...parsed,
          upgrades: { ...initial.upgrades, ...(parsed.upgrades ?? {}) },
          equipped: { ...initial.equipped, ...(parsed.equipped ?? {}) },
          encounter: { ...initial.encounter, ...(parsed.encounter ?? {}) },
          pity: { ...initial.pity, ...(parsed.pity ?? {}) },
          ownedItems: parsed.ownedItems ?? {},
          claimedCodexIds: Array.isArray(parsed.claimedCodexIds) ? parsed.claimedCodexIds : [],
          customQuests: Array.isArray(parsed.customQuests) ? parsed.customQuests : [],
          hiddenQuestIds: Array.isArray(parsed.hiddenQuestIds) ? parsed.hiddenQuestIds : [],
        };
      }
    }

    // Smoothly migrate V1 save if present
    const rawV1 = localStorage.getItem(LEGACY_V1_KEY);
    if (rawV1) {
      const old = JSON.parse(rawV1) as Partial<SaveState>;
      const initial = createInitialSave();
      return {
        ...initial,
        heroLevel: old.heroLevel ?? 1,
        heroExp: old.heroExp ?? 0,
        coins: old.coins ?? 0,
        gems: 900, // Generous V2 migration bonus (1 free 10x pull!)
        tickets: 3,
        upgrades: { ...initial.upgrades, ...(old.upgrades ?? {}) },
        highestZoneUnlocked: old.highestZoneUnlocked ?? 0,
        customQuests: Array.isArray(old.customQuests) ? old.customQuests : [],
        hiddenQuestIds: Array.isArray(old.hiddenQuestIds) ? old.hiddenQuestIds : [],
        totalQuestsCompleted: old.totalQuestsCompleted ?? 0,
        totalBossesDefeated: old.totalBossesDefeated ?? 0,
        soundEnabled: old.soundEnabled ?? true,
      };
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
    // Ignore private mode / storage errors
  }
}
