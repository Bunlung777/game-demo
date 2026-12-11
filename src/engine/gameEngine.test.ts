import { describe, expect, it } from 'vitest';
import {
  applyBattleVictoryRewards,
  createBattle,
  executeAllySkill,
  executeNextEnemyTurn,
  pickAutoSkillId,
} from './battleEngine';
import {
  autoEquipBestParty,
  claimCodexReward,
  computePartyStats,
  createInitialSave,
  equipItemForHero,
  pullGacha,
  upgradeStat,
} from './gameEngine';
import { CODEX_CLAIM_GEMS, PITY_LEGENDARY_LIMIT, PITY_MYTHIC_LIMIT } from '../data/banners';
import { GEAR_ITEMS, RARITY_ORDER } from '../data/items';
import { HERO_SKILLS } from '../data/skills';

describe('QuestBit V3 Turn-Based Party RPG & Gacha Engine', () => {
  it('runs full 3v3 turn-based round: all 3 allies act, then enemy team attacks back', () => {
    const state = createInitialSave();
    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 1 }, () => 0.5);

    expect(battle.allies).toHaveLength(3);
    expect(battle.enemies.length).toBeGreaterThanOrEqual(2);
    expect(battle.phase).toBe('player_turn');
    expect(battle.activeAllyId).toBe('ally_knight');

    // Ally 1 (Knight) casts basic slash
    battle = executeAllySkill(battle, HERO_SKILLS.knight[0].id, () => 0.5);
    if (battle.phase === 'player_turn') {
      expect(battle.activeAllyId).toBe('ally_mage');
      // Ally 2 (Mage) casts AoE Fire Rain
      battle = executeAllySkill(battle, HERO_SKILLS.mage[1].id, () => 0.5);
    }
    if (battle.phase === 'player_turn') {
      expect(battle.activeAllyId).toBe('ally_assassin');
      // Ally 3 (Assassin) casts Shadow Buff
      battle = executeAllySkill(battle, HERO_SKILLS.assassin[2].id, () => 0.5);
    }

    // If enemies survived, it transitions to enemy_turn and enemies strike back!
    if (battle.phase === 'enemy_turn') {
      const startHpSum = battle.allies.reduce((s, a) => s + a.hp + a.shield, 0);
      while (battle.phase === 'enemy_turn') {
        battle = executeNextEnemyTurn(battle, () => 0.5);
      }
      const endHpSum = battle.allies.reduce((s, a) => s + a.hp + a.shield, 0);
      expect(endHpSum).toBeLessThan(startHpSum);
      expect(battle.phase).toBe('player_turn');
      expect(battle.turnNumber).toBe(2);
    }
  });

  it('auto-battle skill picker selects valid skills until victory', () => {
    let state = createInitialSave();
    state = { ...state, partyLevel: 8 };
    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);

    let steps = 0;
    while ((battle.phase === 'player_turn' || battle.phase === 'enemy_turn') && steps < 60) {
      if (battle.phase === 'player_turn') {
        const sk = pickAutoSkillId(battle);
        expect(sk).not.toBeNull();
        battle = executeAllySkill(battle, sk!, () => 0.5);
      } else {
        battle = executeNextEnemyTurn(battle, () => 0.5);
      }
      steps += 1;
    }
    expect(battle.phase).toBe('victory');
  });

  it('awards Relic Armory dungeon gear drops and Challenge Tower boss milestones', () => {
    const state = createInitialSave();
    const relicBattle = createBattle(state, {
      mode: 'dungeon',
      dungeonId: 'relic_armory',
      dungeonTier: 2,
    });
    const relicOutcome = applyBattleVictoryRewards(state, relicBattle, () => 0.2);
    expect(relicOutcome.rewards.droppedItem).toBeDefined();
    expect(relicOutcome.rewards.droppedItem!.item.rarity).toBe('epic');

    const towerBattle = createBattle(state, { mode: 'tower', towerFloor: 5 });
    const towerOutcome = applyBattleVictoryRewards(state, towerBattle, () => 0.2);
    expect(towerOutcome.nextState.highestTowerFloor).toBe(5);
    expect(towerOutcome.rewards.tickets).toBeGreaterThanOrEqual(2);
    expect(towerOutcome.rewards.droppedItem?.item.rarity).toBe('epic');
  });

  it('distributes gear cleanly across all 3 heroes with autoEquipBestParty and no duplicate wearer', () => {
    let state = createInitialSave();
    const weapons = GEAR_ITEMS.filter((i) => i.slot === 'weapon').slice(0, 3);
    for (const w of weapons) {
      state.ownedItems[w.id] = { itemId: w.id, stars: 1, count: 1 };
    }
    state = autoEquipBestParty(state);
    const equippedWeapons = [
      state.partyEquipped.knight.weapon,
      state.partyEquipped.mage.weapon,
      state.partyEquipped.assassin.weapon,
    ].filter(Boolean);
    expect(new Set(equippedWeapons).size).toBe(3);

    // Moving a weapon to knight unequips it from previous wearer
    const mageWeapon = state.partyEquipped.mage.weapon!;
    state = equipItemForHero(state, 'knight', mageWeapon);
    expect(state.partyEquipped.knight.weapon).toBe(mageWeapon);
    expect(state.partyEquipped.mage.weapon).toBeNull();
  });

  it('supports 10x gacha pull, Epic/Legendary/Mythic pity, upgrades, and Codex rewards', () => {
    let state = createInitialSave();
    const pulled = pullGacha(state, 'armory', 10, () => 0.99);
    expect(pulled).not.toBeNull();
    expect(pulled!.result.entries).toHaveLength(10);
    expect(RARITY_ORDER[pulled!.result.highestRarity]).toBeGreaterThanOrEqual(RARITY_ORDER.epic);

    state = {
      ...pulled!.nextState,
      tickets: 5,
      pity: { epic: 0, legendary: PITY_LEGENDARY_LIMIT - 1, mythic: 29 },
    };
    const leg = pullGacha(state, 'standard', 1, () => 0.99);
    expect(leg!.result.entries[0].item.rarity).toBe('legendary');

    state = {
      ...leg!.nextState,
      pity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1 },
    };
    const myth = pullGacha(state, 'celestial_pets', 1, () => 0.99);
    expect(myth!.result.entries[0].item.rarity).toBe('mythic');

    const codex = claimCodexReward(myth!.nextState);
    expect(codex.gemsGained).toBe(codex.claimedCount * CODEX_CLAIM_GEMS);

    const beforeAtk = computePartyStats(codex.nextState).heroes.knight.atk;
    const upgraded = upgradeStat({ ...codex.nextState, coins: 500 }, 'atk');
    expect(computePartyStats(upgraded).heroes.knight.atk).toBeGreaterThan(beforeAtk);
  });
});
