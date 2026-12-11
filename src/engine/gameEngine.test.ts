import { describe, expect, it } from 'vitest';
import {
  addCustomQuest,
  applyFidgetTap,
  autoEquipBest,
  claimCodexReward,
  completeActiveQuest,
  computeTotalStats,
  createInitialSave,
  equipItem,
  getPullCostPreview,
  getUpgradeCost,
  MAX_FIDGET_COINS_PER_CYCLE,
  MAX_ITEM_STARS,
  pullGacha,
  rollQuest,
  toggleQuestHidden,
  upgradeStat,
} from './gameEngine';
import { CODEX_CLAIM_GEMS, PITY_LEGENDARY_LIMIT, PITY_MYTHIC_LIMIT } from '../data/banners';
import { GEAR_ITEMS, RARITY_ORDER } from '../data/items';
import { BUILTIN_QUESTS } from '../data/quests';
import { resolveEncounterInfo } from '../data/zones';

describe('QuestBit V2 Core RPG & Gacha Engine', () => {
  it('rolls a quest matching energy and never repeats immediately previous quest', () => {
    let state = createInitialSave();
    const first = rollQuest(state, 'light', () => 0);
    state = first.nextState;
    expect(first.quest.energy).toBe('light');

    const second = rollQuest(state, 'light', () => 0);
    expect(second.quest.energy).toBe('light');
    expect(second.quest.id).not.toBe(first.quest.id);
  });

  it('falls back safely if all quests in selected tier are hidden', () => {
    let state = createInitialSave();
    const lightIds = BUILTIN_QUESTS.filter((q) => q.energy === 'light').map((q) => q.id);
    for (const id of lightIds) {
      state = toggleQuestHidden(state, id);
    }
    const rolled = rollQuest(state, 'light', () => 0);
    expect(rolled.quest).toBeDefined();
    expect(rolled.quest.energy).not.toBe('light');
  });

  it('completes quest, awards coins & gems, and boss kill unlocks next zone + tickets', () => {
    let state = createInitialSave();
    const bossInfo = resolveEncounterInfo(0, 3);
    state = {
      ...state,
      encounter: {
        zoneIndex: 0,
        stageIndex: 3,
        currentHp: 5,
        maxHp: bossInfo.scaledMaxHp,
      },
    };
    const rolled = rollQuest(state, 'normal', () => 0.2);
    const { nextState, result } = completeActiveQuest(rolled.nextState, () => 0.9);

    expect(result.monsterDefeated).toBe(true);
    expect(result.wasBoss).toBe(true);
    expect(result.unlockedNewZone).toBe(true);
    expect(result.gemsEarned).toBeGreaterThanOrEqual(150);
    expect(result.ticketsEarned).toBeGreaterThanOrEqual(2);
    expect(nextState.highestZoneUnlocked).toBe(1);
    expect(nextState.encounter.zoneIndex).toBe(1);
    expect(nextState.encounter.stageIndex).toBe(0);
  });

  it('10x gacha pull guarantees Epic+, uses tickets + gems hybrid, and tracks pity', () => {
    let state = createInitialSave();
    state = { ...state, tickets: 2, gems: 1000 };

    const cost = getPullCostPreview(state, 10);
    expect(cost.canAfford).toBe(true);
    expect(cost.useTickets).toBe(2);
    expect(cost.useGems).toBe(720);

    // Always return 0.99 (worst roll) -> Epic pity at 10th pull must still trigger!
    const pulled = pullGacha(state, 'armory', 10, () => 0.99);
    expect(pulled).not.toBeNull();
    expect(pulled!.result.entries).toHaveLength(10);
    expect(RARITY_ORDER[pulled!.result.highestRarity]).toBeGreaterThanOrEqual(RARITY_ORDER.epic);
    expect(pulled!.nextState.tickets).toBe(0);
    expect(pulled!.nextState.gems).toBe(1000 - 720);
    expect(pulled!.nextState.totalPulls).toBe(10);
  });

  it('triggers Legendary pity at 30 and Mythic pity at 60', () => {
    let state = createInitialSave();
    state = {
      ...state,
      tickets: 5,
      pity: { epic: 0, legendary: PITY_LEGENDARY_LIMIT - 1, mythic: 29 },
    };
    const legPull = pullGacha(state, 'standard', 1, () => 0.99);
    expect(legPull!.result.entries[0].item.rarity).toBe('legendary');
    expect(legPull!.nextState.pity.legendary).toBe(0);

    state = {
      ...legPull!.nextState,
      pity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1 },
    };
    const mythicPull = pullGacha(state, 'celestial_pets', 1, () => 0.99);
    expect(mythicPull!.result.entries[0].item.rarity).toBe('mythic');
    expect(mythicPull!.nextState.pity.mythic).toBe(0);
  });

  it('auto-merges duplicates up to 5 stars and converts maxed pulls to bonus coins', () => {
    let state = createInitialSave();
    const mythics = GEAR_ITEMS.filter((i) => i.rarity === 'mythic');
    const firstMythic = mythics[0];
    state = {
      ...state,
      tickets: 5,
      ownedItems: { [firstMythic.id]: { itemId: firstMythic.id, stars: MAX_ITEM_STARS - 1, count: 4 } },
      pity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1 },
    };

    const merged = pullGacha(state, 'standard', 1, () => 0);
    expect(merged!.result.entries[0].item.id).toBe(firstMythic.id);
    expect(merged!.result.entries[0].outcome).toBe('upgraded');
    expect(merged!.result.entries[0].newStars).toBe(MAX_ITEM_STARS);

    const overflowState = {
      ...merged!.nextState,
      pity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1 },
    };
    const overflow = pullGacha(overflowState, 'standard', 1, () => 0);
    expect(overflow!.result.entries[0].outcome).toBe('maxed');
    expect(overflow!.result.entries[0].bonusCoins).toBeGreaterThan(0);
  });

  it('computes 2-piece and 4-piece set bonuses and auto-equips strongest gear across 6 slots', () => {
    let state = createInitialSave();
    const abyssItems = GEAR_ITEMS.filter((i) => i.setId === 'abyss').slice(0, 4);
    for (const item of abyssItems) {
      state.ownedItems[item.id] = { itemId: item.id, stars: 1, count: 1 };
    }
    state = autoEquipBest(state);
    const stats = computeTotalStats(state);
    const abyssSet = stats.activeSets.find((s) => s.set.id === 'abyss');
    expect(abyssSet).toBeDefined();
    expect(abyssSet!.active2).toBe(true);
    expect(abyssSet!.active4).toBe(true);
    expect(stats.powerRating).toBeGreaterThan(1000);
  });

  it('claims Codex gem rewards only once per discovered item', () => {
    let state = createInitialSave();
    state.ownedItems[GEAR_ITEMS[0].id] = { itemId: GEAR_ITEMS[0].id, stars: 1, count: 1 };
    state.ownedItems[GEAR_ITEMS[1].id] = { itemId: GEAR_ITEMS[1].id, stars: 1, count: 1 };
    const startGems = state.gems;

    const claimed = claimCodexReward(state);
    expect(claimed.claimedCount).toBe(2);
    expect(claimed.gemsGained).toBe(2 * CODEX_CLAIM_GEMS);
    expect(claimed.nextState.gems).toBe(startGems + 2 * CODEX_CLAIM_GEMS);

    const repeat = claimCodexReward(claimed.nextState);
    expect(repeat.claimedCount).toBe(0);
    expect(repeat.gemsGained).toBe(0);
  });

  it('handles fidget tap cap, upgrades, equip, and custom quests', () => {
    let state = createInitialSave();
    for (let i = 0; i < MAX_FIDGET_COINS_PER_CYCLE + 5; i += 1) {
      state = applyFidgetTap(state).nextState;
    }
    expect(state.coins).toBe(MAX_FIDGET_COINS_PER_CYCLE);

    const cost = getUpgradeCost('atk', 0);
    state = upgradeStat(state, 'atk');
    expect(state.coins).toBe(MAX_FIDGET_COINS_PER_CYCLE - cost);

    state.ownedItems[GEAR_ITEMS[0].id] = { itemId: GEAR_ITEMS[0].id, stars: 1, count: 1 };
    state = equipItem(state, GEAR_ITEMS[0].id);
    expect(state.equipped.weapon).toBe(GEAR_ITEMS[0].id);

    state = addCustomQuest(state, 'เก็บโต๊ะ 1 นาที', 'light');
    expect(state.customQuests).toHaveLength(1);
  });
});
