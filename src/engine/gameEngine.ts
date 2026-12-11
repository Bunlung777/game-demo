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
import type {
  ActiveSetStatus,
  BannerId,
  GachaPullEntry,
  GachaPullResult,
  GearItem,
  GearSlot,
  HeroClass,
  HeroStats,
  PartyComputedStats,
  PartyEquipment,
  Rarity,
  SaveState,
  SetId,
  StatKey,
} from '../types/game';

export const SAVE_STORAGE_KEY = 'questbit_save_v3';
export const LEGACY_V2_KEY = 'questbit_save_v2';
export const SAVE_VERSION = 3;
export const MAX_ITEM_STARS = 5;
export const MAX_CRIT_CHANCE = 90;
export const ALL_SLOTS: GearSlot[] = ['weapon', 'offhand', 'hat', 'armor', 'wings', 'pet'];
export const PARTY_CLASSES: HeroClass[] = ['knight', 'mage', 'assassin'];

const CLASS_BASE_PROFILE: Record<
  HeroClass,
  { hp: number; atk: number; def: number; crit: number; spd: number }
> = {
  knight: { hp: 220, atk: 24, def: 18, crit: 12, spd: 14 },
  mage: { hp: 165, atk: 28, def: 11, crit: 15, spd: 16 },
  assassin: { hp: 175, atk: 30, def: 12, crit: 24, spd: 20 },
};

export function expForNextLevel(level: number): number {
  return Math.round(80 + (Math.max(1, level) - 1) * 45);
}

export function getUpgradeCost(stat: StatKey, currentRank: number): number {
  const base = stat === 'atk' ? 40 : 35;
  return Math.round(base * Math.pow(1.36, Math.max(0, currentRank)));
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

export function emptySlotRecord(): Record<GearSlot, string | null> {
  return {
    weapon: null,
    offhand: null,
    hat: null,
    armor: null,
    wings: null,
    pet: null,
  };
}

export function emptyPartyEquipment(): PartyEquipment {
  return {
    knight: emptySlotRecord(),
    mage: emptySlotRecord(),
    assassin: emptySlotRecord(),
  };
}

export function computeHeroStats(state: SaveState, heroClass: HeroClass): HeroStats {
  const base = CLASS_BASE_PROFILE[heroClass];
  const lvl = Math.max(1, state.partyLevel);
  const eq = state.partyEquipped[heroClass] ?? emptySlotRecord();

  let maxHp = base.hp + (lvl - 1) * 28 + state.upgrades.atk * 14;
  let atk = base.atk + (lvl - 1) * 4 + state.upgrades.atk * 4;
  let def = base.def + (lvl - 1) * 2 + Math.floor(state.upgrades.atk * 1.5);
  let luck = 5 + state.upgrades.luck * 3;
  let crit = base.crit + state.upgrades.crit * 3;
  const spd = base.spd + Math.floor(lvl / 3);

  const setCounts: Partial<Record<SetId, number>> = {};

  for (const slot of ALL_SLOTS) {
    const equippedId = eq[slot];
    if (!equippedId) continue;
    const item = GEAR_MAP[equippedId];
    const owned = state.ownedItems[equippedId];
    if (!item || !owned) continue;
    const bonus = getEffectiveItemStats(item, owned.stars);
    atk += bonus.atk * 2;
    maxHp += bonus.atk * 5 + (slot === 'armor' || slot === 'offhand' ? 40 : 12);
    def += Math.round(bonus.atk * 0.7) + (slot === 'armor' || slot === 'offhand' ? 6 : 2);
    luck += bonus.luck;
    crit += bonus.crit;
    if (item.setId) {
      setCounts[item.setId] = (setCounts[item.setId] ?? 0) + 1;
    }
  }

  let totalAtkPct = 0;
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

  const finalAtk = Math.round(atk * (1 + totalAtkPct / 100));
  const finalCrit = Math.min(MAX_CRIT_CHANCE, crit);
  const powerRating = Math.round(finalAtk * 7 + maxHp * 0.6 + def * 4 + finalCrit * 4 + luck * 3);

  return {
    heroClass,
    maxHp,
    atk: finalAtk,
    def,
    luck,
    crit: finalCrit,
    spd,
    powerRating,
    activeSets,
  };
}

export function computePartyStats(state: SaveState): PartyComputedStats {
  const knight = computeHeroStats(state, 'knight');
  const mage = computeHeroStats(state, 'mage');
  const assassin = computeHeroStats(state, 'assassin');
  const totalPower = knight.powerRating + mage.powerRating + assassin.powerRating;
  const partyLuck = Math.round((knight.luck + mage.luck + assassin.luck) / 3);
  return {
    heroes: { knight, mage, assassin },
    totalPower,
    partyLuck,
  };
}

export function createInitialSave(): SaveState {
  return {
    version: SAVE_VERSION,
    partyLevel: 1,
    partyExp: 0,
    coins: 120,
    gems: 900, // Enough for an exciting first 10x Gacha pull right away!
    tickets: 3,
    upgrades: { atk: 0, luck: 0, crit: 0 },
    ownedItems: {
      w_iron_sword: { itemId: 'w_iron_sword', stars: 1, count: 1 },
      o_wood_buckler: { itemId: 'o_wood_buckler', stars: 1, count: 1 },
      a_mage_robe: { itemId: 'a_mage_robe', stars: 1, count: 1 },
    },
    claimedCodexIds: [],
    partyEquipped: {
      knight: { ...emptySlotRecord(), weapon: 'w_iron_sword', offhand: 'o_wood_buckler' },
      mage: { ...emptySlotRecord(), armor: 'a_mage_robe' },
      assassin: emptySlotRecord(),
    },
    campaignZone: 0,
    campaignStage: 0,
    highestZoneUnlocked: 0,
    highestTowerFloor: 0,
    pity: { epic: 0, legendary: 0, mythic: 0 },
    totalPulls: 0,
    totalBattlesWon: 0,
    totalBossesDefeated: 0,
    soundEnabled: true,
    updatedAtMs: Date.now(),
  };
}

export function grantItemToInventory(
  state: SaveState,
  item: GearItem
): {
  nextState: SaveState;
  outcome: 'new' | 'upgraded' | 'maxed';
  newStars: number;
  bonusCoins: number;
} {
  const existing = state.ownedItems[item.id];
  const nextOwned = { ...state.ownedItems };
  let outcome: 'new' | 'upgraded' | 'maxed';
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
    nextOwned[item.id] = { ...existing, count: existing.count + 1 };
  }

  return {
    nextState: {
      ...state,
      coins: state.coins + bonusCoins,
      ownedItems: nextOwned,
      updatedAtMs: Date.now(),
    },
    outcome,
    newStars,
    bonusCoins,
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
  const useTickets = Math.min(10, state.tickets);
  const remainingPulls = 10 - useTickets;
  const useGems = remainingPulls === 10 ? GACHA_TEN_GEM_COST : remainingPulls * 90;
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
  const roll = rng() * 100;

  if (nextMythic >= PITY_MYTHIC_LIMIT) return 'mythic';
  if (nextLeg >= PITY_LEGENDARY_LIMIT) return roll < mythicRate * 2 ? 'mythic' : 'legendary';
  if (nextEpic >= PITY_EPIC_LIMIT) {
    if (roll < mythicRate) return 'mythic';
    if (roll < mythicRate + legRate) return 'legendary';
    return 'epic';
  }

  if (roll < mythicRate) return 'mythic';
  if (roll < mythicRate + legRate) return 'legendary';
  if (roll < mythicRate + legRate + epicRate) return 'epic';
  if (roll < mythicRate + legRate + epicRate + rareRate) return 'rare';
  return 'common';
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

  const partyStats = computePartyStats(state);
  let workingState: SaveState = {
    ...state,
    tickets: state.tickets - cost.useTickets,
    gems: state.gems - cost.useGems,
    pity: { ...state.pity },
  };

  const entries: GachaPullEntry[] = [];
  let highestRarity: Rarity = 'common';
  let totalBonusCoins = 0;

  for (let i = 0; i < count; i += 1) {
    const rarity = rollSingleRarityWithPity(workingState.pity, partyStats.partyLuck, rng);

    if (rarity === 'mythic') {
      workingState.pity = { epic: 0, legendary: 0, mythic: 0 };
    } else if (rarity === 'legendary') {
      workingState.pity = {
        epic: 0,
        legendary: 0,
        mythic: workingState.pity.mythic + 1,
      };
    } else if (rarity === 'epic') {
      workingState.pity = {
        epic: 0,
        legendary: workingState.pity.legendary + 1,
        mythic: workingState.pity.mythic + 1,
      };
    } else {
      workingState.pity = {
        epic: workingState.pity.epic + 1,
        legendary: workingState.pity.legendary + 1,
        mythic: workingState.pity.mythic + 1,
      };
    }

    if (RARITY_ORDER[rarity] > RARITY_ORDER[highestRarity]) {
      highestRarity = rarity;
    }

    const item = pickWeightedBannerItem(rarity, bannerId, rng);
    const granted = grantItemToInventory(workingState, item);
    workingState = granted.nextState;
    totalBonusCoins += granted.bonusCoins;

    // Check if stronger than at least one hero's slot
    const newPower = getItemPowerScore(item, granted.newStars);
    const isStrongerThanEquipped = PARTY_CLASSES.some((cls) => {
      const eqId = workingState.partyEquipped[cls][item.slot];
      if (!eqId) return true;
      const eqItem = GEAR_MAP[eqId];
      const eqOwned = workingState.ownedItems[eqId];
      if (!eqItem || !eqOwned) return true;
      return newPower > getItemPowerScore(eqItem, eqOwned.stars);
    });

    entries.push({
      item,
      outcome: granted.outcome,
      newStars: granted.newStars,
      bonusCoins: granted.bonusCoins,
      isStrongerThanEquipped,
    });
  }

  workingState = {
    ...workingState,
    totalPulls: workingState.totalPulls + count,
    updatedAtMs: Date.now(),
  };

  return {
    nextState: workingState,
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

export function findItemWearer(state: SaveState, itemId: string): HeroClass | null {
  for (const cls of PARTY_CLASSES) {
    for (const slot of ALL_SLOTS) {
      if (state.partyEquipped[cls][slot] === itemId) return cls;
    }
  }
  return null;
}

export function equipItemForHero(
  state: SaveState,
  heroClass: HeroClass,
  itemId: string
): SaveState {
  const item = GEAR_MAP[itemId];
  if (!item || !state.ownedItems[itemId]) return state;

  const nextParty: PartyEquipment = {
    knight: { ...state.partyEquipped.knight },
    mage: { ...state.partyEquipped.mage },
    assassin: { ...state.partyEquipped.assassin },
  };

  // Unequip from any other hero currently wearing the exact same item
  for (const cls of PARTY_CLASSES) {
    if (nextParty[cls][item.slot] === itemId) {
      nextParty[cls][item.slot] = null;
    }
  }

  nextParty[heroClass][item.slot] = itemId;

  return {
    ...state,
    partyEquipped: nextParty,
    updatedAtMs: Date.now(),
  };
}

export function autoEquipBestParty(state: SaveState): SaveState {
  const nextParty = emptyPartyEquipment();

  for (const slot of ALL_SLOTS) {
    const ownedForSlot = Object.values(state.ownedItems)
      .map((o) => ({ owned: o, item: GEAR_MAP[o.itemId] }))
      .filter((x): x is { owned: typeof x.owned; item: GearItem } => Boolean(x.item && x.item.slot === slot))
      .sort(
        (a, b) =>
          getItemPowerScore(b.item, b.owned.stars) - getItemPowerScore(a.item, a.owned.stars)
      );

    // Distribute top 3 unique items across Assassin -> Mage -> Knight (or Knight -> Mage -> Assassin)
    const priorityOrder: HeroClass[] =
      slot === 'offhand' || slot === 'armor'
        ? ['knight', 'assassin', 'mage']
        : slot === 'weapon'
          ? ['assassin', 'mage', 'knight']
          : ['mage', 'assassin', 'knight'];

    priorityOrder.forEach((cls, idx) => {
      if (ownedForSlot[idx]) {
        nextParty[cls][slot] = ownedForSlot[idx].item.id;
      }
    });
  }

  return {
    ...state,
    partyEquipped: nextParty,
    updatedAtMs: Date.now(),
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
      updatedAtMs: Date.now(),
    },
    gemsGained,
    claimedCount: targets.length,
  };
}

export function upgradeStat(state: SaveState, stat: StatKey): SaveState {
  const currentRank = state.upgrades[stat];
  const cost = getUpgradeCost(stat, currentRank);
  if (state.coins < cost) return state;
  return {
    ...state,
    coins: state.coins - cost,
    upgrades: {
      ...state.upgrades,
      [stat]: currentRank + 1,
    },
    updatedAtMs: Date.now(),
  };
}

export function addPartyExp(
  state: SaveState,
  expGain: number
): { nextState: SaveState; leveledUp: boolean; newLevel: number; levelGems: number } {
  let exp = state.partyExp + expGain;
  let level = state.partyLevel;
  let leveledUp = false;
  let levelGems = 0;

  while (exp >= expForNextLevel(level)) {
    exp -= expForNextLevel(level);
    level += 1;
    leveledUp = true;
    levelGems += 80;
  }

  return {
    nextState: {
      ...state,
      partyLevel: level,
      partyExp: exp,
      gems: state.gems + levelGems,
      updatedAtMs: Date.now(),
    },
    leveledUp,
    newLevel: level,
    levelGems,
  };
}

export function parseSaveJson(raw: string): SaveState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const initial = createInitialSave();
    const eq = parsed.partyEquipped ?? initial.partyEquipped;
    return {
      ...initial,
      ...parsed,
      version: SAVE_VERSION,
      upgrades: { ...initial.upgrades, ...(parsed.upgrades ?? {}) },
      pity: { ...initial.pity, ...(parsed.pity ?? {}) },
      ownedItems: parsed.ownedItems ?? initial.ownedItems,
      claimedCodexIds: Array.isArray(parsed.claimedCodexIds) ? parsed.claimedCodexIds : [],
      partyEquipped: {
        knight: { ...emptySlotRecord(), ...(eq.knight ?? {}) },
        mage: { ...emptySlotRecord(), ...(eq.mage ?? {}) },
        assassin: { ...emptySlotRecord(), ...(eq.assassin ?? {}) },
      },
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : Date.now(),
    };
  } catch {
    return null;
  }
}

export function loadSave(): SaveState {
  try {
    const rawV3 = localStorage.getItem(SAVE_STORAGE_KEY);
    if (rawV3) {
      const parsed = parseSaveJson(rawV3);
      if (parsed) return parsed;
    }

    // Smoothly migrate V2 save if user played earlier!
    const rawV2 = localStorage.getItem(LEGACY_V2_KEY);
    if (rawV2) {
      const old = JSON.parse(rawV2) as Record<string, unknown>;
      const initial = createInitialSave();
      const oldOwned = (old.ownedItems as SaveState['ownedItems']) ?? {};
      const mergedOwned = { ...initial.ownedItems, ...oldOwned };
      let migrated: SaveState = {
        ...initial,
        partyLevel: typeof old.heroLevel === 'number' ? old.heroLevel : 1,
        coins: (typeof old.coins === 'number' ? old.coins : 0) + 200,
        gems: (typeof old.gems === 'number' ? old.gems : 0) + 900,
        tickets: (typeof old.tickets === 'number' ? old.tickets : 0) + 3,
        ownedItems: mergedOwned,
        claimedCodexIds: Array.isArray(old.claimedCodexIds)
          ? (old.claimedCodexIds as string[])
          : [],
        highestZoneUnlocked:
          typeof old.highestZoneUnlocked === 'number' ? old.highestZoneUnlocked : 0,
        soundEnabled: typeof old.soundEnabled === 'boolean' ? old.soundEnabled : true,
      };
      migrated = autoEquipBestParty(migrated);
      return migrated;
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
    // Ignore private mode errors
  }
}
