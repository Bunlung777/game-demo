import { describe, expect, it } from 'vitest';
import {
  applyBattleVictoryRewards,
  canUseSkill,
  createBattle,
  executeAllySkill,
  executeNextEnemyTurn,
  getEffectiveHeroSkills,
  getNextCampaignStageCoords,
  getRemainingSkillCooldown,
  getSkillCooldown,
  pickEnemyIntent,
  sweepDungeonStage,
} from './battleEngine';
import {
  ALL_SLOTS,
  ascendHero,
  attemptEnhanceItem,
  attemptEnhanceRune,
  awakenHeroWithShard,
  claimBeginnerGrandReward,
  claimBeginnerQuest,
  claimFeaturedEventMission,
  claimMonthlyQuest,
  computeHeroStats,
  createInitialSave,
  enhanceItem,
  enhanceRune,
  equipItemForHero,
  equipRuneForHero,
  evolveItemWithDuplicate,
  feedHeroPotion,
  getClaimableQuestCount,
  getEnhanceSuccessRate,
  getHeroLevelCap,
  getLevelUpPotionPreview,
  grantHeroToRoster,
  grantItemToInventory,
  isFreshUnplayedSave,
  pullGacha,
  rerollItemSubStats,
  shouldPreferCloudSave,
  toggleHeroInActiveTeam,
} from './gameEngine';
import { PITY_MYTHIC_LIMIT } from '../data/banners';
import { DUNGEONS } from '../data/dungeons';
import { HERO_MAP, HERO_ROSTER } from '../data/heroes';
import { getHeroPassive } from '../data/heroPassives';
import { GEAR_ITEMS, GEAR_MAP, RARITY_ORDER } from '../data/items';
import { generateFarmedRune } from '../data/runes';
import { resolveEncounterInfo, STAGES_PER_ZONE, ZONES } from '../data/zones';

describe('QuestBit V4 Hero-Gacha, Evolution, Weapon Forge & Turn-Based Engine', () => {
  it('pulls heroes from Hero Gacha, adds new heroes, and grants shards on duplicates for Awakening', () => {
    let state = createInitialSave();
    state = { ...state, heroPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: false } };

    // First pull hits Mythic pity (rng 0.01 > 0.0005 secret threshold) -> unlocks Mythic hero!
    const p1 = pullGacha(state, 'hero_standard', 1, () => 0.01);
    expect(p1).not.toBeNull();
    const mythicHero = p1!.result.entries[0].hero!;
    expect(mythicHero.rarity).toBe('mythic');
    expect(mythicHero.pool).toBe('standard');
    expect(p1!.result.entries[0].isNew).toBe(true);
    expect(p1!.nextState.ownedHeroes[mythicHero.id]).toBeDefined();

    // Put Mythic hero into active team!
    state = toggleHeroInActiveTeam(p1!.nextState, mythicHero.id);
    expect(state.activeTeamIds).toContain(mythicHero.id);

    // Pull same Mythic hero again -> grants duplicate shard -> Awaken to 2★ & visualTier rises!
    state = { ...state, heroPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: false } };
    const p2 = pullGacha(state, 'hero_standard', 1, () => 0.01);
    expect(p2!.result.entries[0].isNew).toBe(false);
    expect(p2!.nextState.ownedHeroes[mythicHero.id].shards).toBe(1);

    const beforeStats = computeHeroStats(p2!.nextState, mythicHero.id)!;
    const awakened = awakenHeroWithShard(p2!.nextState, mythicHero.id);
    const afterStats = computeHeroStats(awakened, mythicHero.id)!;
    expect(awakened.ownedHeroes[mythicHero.id].stars).toBe(2);
    expect(afterStats.visualTier).toBeGreaterThan(beforeStats.visualTier);
    expect(afterStats.atk).toBeGreaterThan(beforeStats.atk);
  });

  it('levels hero with EXP Potions and ascends with Dungeon Shards raising level cap & visualTier', () => {
    let state = createInitialSave();
    const before = computeHeroStats(state, 'h_kaelos')!;

    state = feedHeroPotion(state, 'h_kaelos', 5);
    expect(state.ownedHeroes.h_kaelos.level).toBeGreaterThan(1);
    expect(state.materials.expPotions).toBe(7);

    const ascended = ascendHero(state, 'h_kaelos');
    expect(ascended.ownedHeroes.h_kaelos.ascension).toBe(1);
    expect(getHeroLevelCap(ascended.ownedHeroes.h_kaelos.ascension)).toBe(40);
    const after = computeHeroStats(ascended, 'h_kaelos')!;
    expect(after.visualTier).toBeGreaterThan(before.visualTier);
    expect(after.atk).toBeGreaterThan(before.atk);

    // Verify exact +1 / +5 / +10 / MAX potion previews and zero-waste cap leveling
    const richState = {
      ...ascended,
      materials: { ...ascended.materials, expPotions: 500 },
    };
    const p1 = getLevelUpPotionPreview(richState.ownedHeroes.h_kaelos, 500, 1);
    const p5 = getLevelUpPotionPreview(richState.ownedHeroes.h_kaelos, 500, 5);
    const p10 = getLevelUpPotionPreview(richState.ownedHeroes.h_kaelos, 500, 10);
    const pMax = getLevelUpPotionPreview(richState.ownedHeroes.h_kaelos, 500, 'max');
    expect(p1.potionsNeeded).toBeGreaterThan(0);
    expect(p5.potionsNeeded).toBeGreaterThan(p1.potionsNeeded);
    expect(p10.potionsNeeded).toBeGreaterThan(p5.potionsNeeded);
    expect(pMax.targetLevel).toBe(40);
    expect(pMax.canAffordExact).toBe(true);

    // Feeding MAX potions hits exact level cap 40 and never wastes extra potions!
    const maxed = feedHeroPotion(richState, 'h_kaelos', pMax.potionsNeeded + 50);
    expect(maxed.ownedHeroes.h_kaelos.level).toBe(40);
    expect(maxed.materials.expPotions).toBe(500 - pMax.potionsNeeded);
  });

  it('enhances weapons to +3 unlocking sub-stats, rerolls sub-stats, and evolves duplicate star tier', () => {
    let state = createInitialSave();
    state = {
      ...state,
      coins: 2000,
      materials: { ...state.materials, forgeStones: 50 },
    };

    // Enhance starter sword 3 times (+3 adds/upgrades sub-stat)
    const initialSubCount = state.ownedItems.w_iron_sword.subStats.length;
    expect(initialSubCount).toBeGreaterThanOrEqual(1);
    state = enhanceItem(state, 'w_iron_sword', () => 0.1);
    state = enhanceItem(state, 'w_iron_sword', () => 0.1);
    state = enhanceItem(state, 'w_iron_sword', () => 0.1);
    expect(state.ownedItems.w_iron_sword.enhanceLevel).toBe(3);
    expect(state.ownedItems.w_iron_sword.subStats.length).toBeGreaterThanOrEqual(initialSubCount + 1);

    // Reroll sub-stat
    const countBeforeReroll = state.ownedItems.w_iron_sword.subStats.length;
    state = rerollItemSubStats(state, 'w_iron_sword', () => 0.9);
    expect(state.ownedItems.w_iron_sword.subStats).toHaveLength(countBeforeReroll);

    // Duplicate star evolution
    state.ownedItems.w_iron_sword.duplicates = 1;
    state = evolveItemWithDuplicate(state, 'w_iron_sword');
    expect(state.ownedItems.w_iron_sword.stars).toBe(2);
    expect(state.ownedItems.w_iron_sword.duplicates).toBe(0);
  });

  it('triggers Big Ultimate Cut-In flag for Epic/Legendary/Mythic hero ultimates in Turn-Based battle', () => {
    let state = createInitialSave();
    const mythPull = pullGacha(
      { ...state, heroPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: false } },
      'hero_standard',
      1,
      () => 0.01
    )!;
    const mythicId = mythPull.result.entries[0].hero!.id;
    state = { ...mythPull.nextState, activeTeamIds: [mythicId, 'h_kaelos', 'h_seraphina'] };

    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 1 }, () => 0.5);
    // Force mythic hero to be active actor & charge ULT to 100
    battle.phase = 'player_turn';
    battle.activeAllyId = `ally_${mythicId}`;
    battle.allies[0].ult = 100;
    const ultSkill = HERO_MAP[mythicId].skills[3];

    battle = executeAllySkill(battle, ultSkill.id, () => 0.5);
    expect(battle.lastAction?.isBigUltCutIn).toBe(true);
    expect(battle.lastAction?.ultCatchphrase).toBeTruthy();
  });

  it('awards dungeon-specific farming materials (potions, ascension shards, forge stones) and 10x gacha works', () => {
    const state = createInitialSave();
    const potionBattle = createBattle(state, {
      mode: 'dungeon',
      dungeonId: 'potion_sanctum',
      dungeonTier: 1,
    });
    const res = applyBattleVictoryRewards(state, potionBattle, () => 0.2);
    expect(res.rewards.expPotions).toBeGreaterThanOrEqual(8);

    const forgeBattle = createBattle(res.nextState, {
      mode: 'dungeon',
      dungeonId: 'forge_cavern',
      dungeonTier: 2,
    });
    const fRes = applyBattleVictoryRewards(res.nextState, forgeBattle, () => 0.2);
    expect(fRes.rewards.forgeStones).toBeGreaterThanOrEqual(18);
    expect(fRes.rewards.droppedItem?.item.rarity).toBe('epic');

    // Verify enemy turn executes cleanly
    let b = createBattle(fRes.nextState, { mode: 'tower', towerFloor: 1 }, () => 0.5);
    b.phase = 'enemy_turn';
    b.activeEnemyId = b.enemies[0].id;
    b = executeNextEnemyTurn(b, () => 0.5);
    expect(b.lastAction?.actorSide).toBe('enemy');

    // Verify 10x Hero Gacha
    const tenHero = pullGacha(fRes.nextState, 'hero_limited', 10, () => 0.99);
    expect(tenHero).not.toBeNull();
    expect(tenHero!.result.entries).toHaveLength(10);
    expect(RARITY_ORDER[tenHero!.result.highestRarity]).toBeGreaterThanOrEqual(RARITY_ORDER.epic);
  });

  it('tracks Beginner Quests, Monthly Event Stages, Monthly Quests, and 10 Story Zones (60 stages)', () => {
    expect(ZONES).toHaveLength(10);
    expect(STAGES_PER_ZONE).toBe(6);
    expect(resolveEncounterInfo(9, 5).isZoneBoss).toBe(true);
    expect(resolveEncounterInfo(9, 5).scaledMaxHp).toBeGreaterThan(
      resolveEncounterInfo(0, 5).scaledMaxHp * 100
    );

    let state = createInitialSave();
    // Win Monthly Event Stage 1 -> clears monthly stage 0 & counts toward beginner/monthly quests
    const monthlyBattle = createBattle(state, { mode: 'monthly', monthlyStageIndex: 0 });
    const monthlyOutcome = applyBattleVictoryRewards(state, monthlyBattle, () => 0.5);
    state = monthlyOutcome.nextState;
    expect(state.monthly.clearedStageIndices).toContain(0);
    expect(monthlyOutcome.rewards.gems).toBe(220);
    expect(getClaimableQuestCount(state)).toBeGreaterThanOrEqual(1);

    // Claim Beginner first win quest
    const beforeGems = state.gems;
    state = claimBeginnerQuest(state, 'bq_first_win');
    expect(state.gems).toBe(beforeGems + 180);
    expect(state.claimedBeginnerQuestIds).toContain('bq_first_win');

    // Simulate clearing all 5 monthly event stages -> claim mq_event_5
    state.monthly.clearedStageIndices = [0, 1, 2, 3, 4];
    const beforeMonthlyGems = state.gems;
    state = claimMonthlyQuest(state, 'mq_event_5');
    expect(state.gems).toBe(beforeMonthlyGems + 900);

    // Simulate meeting 8 beginner quests -> claim Grand Legendary/Mythic Hero reward!
    state = {
      ...state,
      totalBattlesWon: 25,
      totalPulls: 25,
      highestZoneUnlocked: 2,
      highestTowerFloor: 6,
      questCounters: { dungeonsCleared: 5, enhancesDone: 5, ascensionsDone: 2 },
    };
    state.ownedHeroes.h_kaelos.level = 10;
    state.ownedHeroes.h_kaelos.ascension = 1;
    state.ownedItems.w_iron_sword.enhanceLevel = 3;
    const grand = claimBeginnerGrandReward(state, () => 0.2);
    expect(grand).not.toBeNull();
    expect(['legendary', 'mythic']).toContain(grand!.hero.rarity);
    expect(grand!.nextState.claimedBeginnerGrandReward).toBe(true);
  });

  it('orders turns strictly by Speed (SPD), drops farm-only Runes in Rune Sanctum, and applies Swift Rune +25% SPD set bonus', () => {
    let state = createInitialSave();
    // Every starter item has random initial sub-stats rolled on creation
    expect(state.ownedItems.w_iron_sword.subStats.length).toBeGreaterThanOrEqual(1);
    // Normalize starter sub-stats for deterministic base-SPD ordering check (Kai 20 > Seraphina 16 > Kaelos 14)
    for (const key of Object.keys(state.ownedItems)) {
      state.ownedItems[key] = { ...state.ownedItems[key], subStats: [{ type: 'atkPct', value: 3 }] };
    }
    const battle1 = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    expect(battle1.activeAllyId).toBe('ally_h_kai');
    expect(battle1.turnOrderPreview.length).toBeGreaterThanOrEqual(4);

    // Farm Rune Sanctum -> drops 2 runes directly into ownedRunes!
    const runeBattle = createBattle(state, { mode: 'dungeon', dungeonId: 'rune_sanctum', dungeonTier: 2 });
    const runeRes = applyBattleVictoryRewards(state, runeBattle, () => 0.4);
    expect(runeRes.rewards.droppedRunes).toHaveLength(2);
    state = runeRes.nextState;

    // Equip 2 Swift Runes with high SPD onto slow Kaelos -> Kaelos SPD surpasses Kai & acts first!
    const r1 = { ...generateFarmedRune('legendary', () => 0.2), id: 'test_swift_1', setId: 'swift' as const, slot: 1 as const, mainStat: { type: 'spd' as const, value: 14 } };
    const r2 = { ...generateFarmedRune('legendary', () => 0.2), id: 'test_swift_2', setId: 'swift' as const, slot: 2 as const, mainStat: { type: 'spd' as const, value: 14 } };
    state.ownedRunes[r1.id] = r1;
    state.ownedRunes[r2.id] = r2;

    const beforeSpd = computeHeroStats(state, 'h_kaelos')!.spd;
    state = equipRuneForHero(state, 'h_kaelos', r1.id);
    state = equipRuneForHero(state, 'h_kaelos', r2.id);
    const afterStats = computeHeroStats(state, 'h_kaelos')!;
    expect(afterStats.spd).toBeGreaterThan(beforeSpd + 25);
    expect(afterStats.activeRuneSets.some((rs) => rs.set.id === 'swift')).toBe(true);

    // Now Kaelos is the fastest unit in the entire battle and acts first!
    const battle2 = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    expect(battle2.activeAllyId).toBe('ally_h_kaelos');

    // Enhance a rune -> raises enhanceLevel
    state = { ...state, coins: 500, materials: { ...state.materials, forgeStones: 20 } };
    const enhanced = enhanceRune(state, r1.id, () => 0.3);
    expect(enhanced.ownedRunes[r1.id].enhanceLevel).toBe(1);
  });

  it('has 111 heroes (including Madara Limited + Retired Selena + 10 God heroes), zero pets, exact 0.05% secret rate, Limited vs Standard vs Retired pools, Signature Weapon effects, and Featured Event', () => {
    // 1. Exactly 111 unique heroes & zero pets!
    expect(HERO_ROSTER).toHaveLength(111);
    expect(new Set(HERO_ROSTER.map((h) => h.id)).size).toBe(111);
    expect(ALL_SLOTS).toEqual(['weapon', 'offhand', 'hat', 'armor', 'wings']);
    expect(GEAR_ITEMS.every((g) => (g.slot as string) !== 'pet')).toBe(true);

    // 2. Exact 0.05% Secret rate (0.0004 * 100 = 0.04% -> secret; 0.0006 * 100 = 0.06% -> mythic)
    let state = { ...createInitialSave(), gems: 5000 };
    const secHeroPull = pullGacha(state, 'hero_standard', 1, () => 0.0004)!;
    expect(secHeroPull.result.entries[0].rarity).toBe('secret');
    expect(secHeroPull.result.entries[0].hero?.pool).toBe('secret');

    const nonSecPull = pullGacha(state, 'hero_standard', 1, () => 0.0006)!;
    expect(nonSecPull.result.entries[0].rarity).toBe('mythic');
    expect(nonSecPull.result.entries[0].hero?.pool).toBe('standard'); // Standard NEVER drops Limited or Retired!

    // 3. Limited Banner hits Featured Six Paths Madara + Limited Signature Weapon & increments limitedPullsDone
    const limHeroPull = pullGacha(state, 'hero_limited', 1, () => 0.002)!;
    expect(limHeroPull.result.entries[0].hero?.id).toBe('h_madara_sixpaths');
    expect(limHeroPull.nextState.featuredEvent.limitedPullsDone).toBe(1);

    const limGearPull = pullGacha(limHeroPull.nextState, 'gear_limited', 1, () => 0.002)!;
    expect(limGearPull.result.entries[0].item?.id).toBe('w_madara_sixpaths_staff');

    // Retired Legacy Selena & her sword stay playable for owners, but NEVER drop from ANY Gacha banner!
    expect(HERO_MAP.h_selena_eclipse.pool).toBe('retired');
    expect(GEAR_MAP.w_eclipse_solblade.pool).toBe('retired');
    const retiredCheckState = { ...createInitialSave(), gems: 500000 };
    const hundredLim = pullGacha(retiredCheckState, 'hero_limited', 100, () => 0.99)!;
    const hundredStd = pullGacha(retiredCheckState, 'hero_standard', 100, () => 0.0006)!;
    expect(hundredLim.result.entries.every((e) => e.hero?.id !== 'h_selena_eclipse')).toBe(true);
    expect(hundredStd.result.entries.every((e) => e.hero?.id !== 'h_selena_eclipse')).toBe(true);

    // 4. Signature Weapon activates resonance stats & special battle VFX/extra damage (works for BOTH Madara & legacy Selena!)
    state = grantHeroToRoster(state, HERO_MAP.h_madara_sixpaths).nextState;
    state = grantItemToInventory(state, GEAR_MAP.w_madara_sixpaths_staff).nextState;
    const beforeSig = computeHeroStats(state, 'h_madara_sixpaths')!;
    expect(beforeSig.signatureActive).toBe(false);

    state = equipItemForHero(state, 'h_madara_sixpaths', 'w_madara_sixpaths_staff');
    const afterSig = computeHeroStats(state, 'h_madara_sixpaths')!;
    expect(afterSig.signatureActive).toBe(true);
    expect(afterSig.spd).toBeGreaterThan(beforeSig.spd);

    // 5. Featured Event Trial Stage injects Six Paths Madara with Signature Weapon & triggers signature VFX!
    let evBattle = createBattle(state, { mode: 'event', eventStageIndex: 0 }, () => 0.5);
    expect(evBattle.allies[0].heroId).toBe('h_madara_sixpaths');
    expect(evBattle.allies[0].signatureActive).toBe(true);
    evBattle.phase = 'player_turn';
    evBattle.activeAllyId = evBattle.allies[0].id;
    evBattle = executeAllySkill(evBattle, HERO_MAP.h_madara_sixpaths.skills[0].id, () => 0.5);
    expect(evBattle.lastAction?.isSignatureBurst).toBe(true);
    expect(evBattle.lastAction?.signatureWeaponName).toBe('คทาเซียนหกวิถี & ลูกแก้วแสวงสัจจะ');

    // Completing Event Stage 0 unlocks Event Mission ev_m1_trial!
    const evWin = applyBattleVictoryRewards(state, evBattle, () => 0.5);
    expect(evWin.nextState.featuredEvent.clearedStageIndices).toContain(0);
    const claimedEv = claimFeaturedEventMission(evWin.nextState, 'ev_m1_trial');
    expect(claimedEv.featuredEvent.claimedMissionIds).toContain('ev_m1_trial');
    expect(claimedEv.gems).toBeGreaterThan(evWin.nextState.gems);
  });

  it('enforces exact 0.25% Mythic rate and 100-pull 50/50 -> next 100-pull 100% Featured guarantee', () => {
    let state = { ...createInitialSave(), gems: 5000 };

    // 1. Exact 0.25% Mythic rate (0.05%..0.30%): 0.002 -> 0.20% hits Mythic; 0.0035 -> 0.35% hits Legendary (NOT Mythic)
    const hitMythic = pullGacha(state, 'hero_standard', 1, () => 0.002)!;
    expect(hitMythic.result.entries[0].rarity).toBe('mythic');

    const missMythic = pullGacha(state, 'hero_standard', 1, () => 0.0035)!;
    expect(missMythic.result.entries[0].rarity).toBe('legendary');

    // 2. First 100-pull pity on Limited Banner loses 50/50 (rng 0.8 >= 0.5) -> off-banner Mythic + guaranteedFeatured = true
    state = {
      ...state,
      heroPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: false },
    };
    const lost5050 = pullGacha(state, 'hero_limited', 1, () => 0.8)!;
    expect(lost5050.result.entries[0].rarity).toBe('mythic');
    expect(lost5050.result.entries[0].hero?.id).not.toBe('h_madara_sixpaths');
    expect(lost5050.result.entries[0].hero?.id).not.toBe('h_selena_eclipse');
    expect(lost5050.nextState.heroPity.mythic).toBe(0);
    expect(lost5050.nextState.heroPity.guaranteedFeatured).toBe(true);

    // 3. Next 60-pull pity with guaranteedFeatured = true -> 100% GUARANTEED Featured Selena even when rng = 0.99!
    const next60State = {
      ...lost5050.nextState,
      heroPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: true },
    };
    const won100 = pullGacha(next60State, 'hero_limited', 1, () => 0.99)!;
    expect(won100.result.entries[0].rarity).toBe('mythic');
    expect(won100.result.entries[0].hero?.id).toBe('h_madara_sixpaths');
    expect(won100.nextState.heroPity.guaranteedFeatured).toBe(false);

    // 4. Same 50/50 -> 100% guarantee works for Limited Signature Gear Banner!
    const gearLoseState = {
      ...state,
      gearPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: false },
    };
    const gearLost = pullGacha(gearLoseState, 'gear_limited', 1, () => 0.8)!;
    expect(gearLost.result.entries[0].item?.id).not.toBe('w_madara_sixpaths_staff');
    expect(gearLost.result.entries[0].item?.id).not.toBe('w_eclipse_solblade');
    expect(gearLost.nextState.gearPity.guaranteedFeatured).toBe(true);

    const gearWon = pullGacha(
      {
        ...gearLost.nextState,
        gearPity: { epic: 0, legendary: 0, mythic: PITY_MYTHIC_LIMIT - 1, guaranteedFeatured: true },
      },
      'gear_limited',
      1,
      () => 0.99
    )!;
    expect(gearWon.result.entries[0].item?.id).toBe('w_madara_sixpaths_staff');
    expect(gearWon.nextState.gearPity.guaranteedFeatured).toBe(false);
  });

  it('scales skill cooldowns by skill strength and ticks down per hero action', () => {
    const gojo = HERO_MAP.h_sec_aether;
    const starter = HERO_MAP.h_kaelos;
    expect(getSkillCooldown(starter.skills[0])).toBe(0);
    expect(getSkillCooldown(gojo.skills[0])).toBe(0);
    expect(getSkillCooldown(gojo.skills[2])).toBeGreaterThanOrEqual(2);
    expect(getSkillCooldown(gojo.skills[3])).toBeGreaterThan(getSkillCooldown(gojo.skills[2]));

    let state = createInitialSave();
    state = grantHeroToRoster(state, gojo).nextState;
    state = { ...state, activeTeamIds: [gojo.id, 'h_kaelos', 'h_seraphina'] };

    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    // Keep enemy alive across multiple turns & force Gojo to act cleanly
    battle.enemies[0] = { ...battle.enemies[0], maxHp: 50000, hp: 50000 };
    const s1 = gojo.skills[0];
    const s3 = gojo.skills[2];
    const s3Cd = getSkillCooldown(s3);
    expect(s3Cd).toBeGreaterThanOrEqual(2);

    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: `ally_${gojo.id}`,
      allies: battle.allies.map((a) => (a.heroId === gojo.id ? { ...a, mp: 100 } : a)),
    };

    battle = executeAllySkill(battle, s3.id, () => 0.5);
    let gojoUnit = battle.allies.find((a) => a.heroId === gojo.id)!;
    expect(getRemainingSkillCooldown(gojoUnit, s3.id)).toBe(s3Cd);
    expect(canUseSkill({ ...gojoUnit, mp: 100 }, s3)).toBe(false);
    expect(canUseSkill(gojoUnit, s1)).toBe(true);

    // Each turn Gojo uses S1, existing S3 cooldown ticks down by 1 until ready again
    for (let turn = s3Cd; turn > 1; turn -= 1) {
      battle = {
        ...battle,
        phase: 'player_turn',
        activeAllyId: `ally_${gojo.id}`,
      };
      battle = executeAllySkill(battle, s1.id, () => 0.5);
      gojoUnit = battle.allies.find((a) => a.heroId === gojo.id)!;
      expect(getRemainingSkillCooldown(gojoUnit, s3.id)).toBe(turn - 1);
      expect(canUseSkill({ ...gojoUnit, mp: 100 }, s3)).toBe(false);
    }

    // Final basic action clears remaining 1-turn cooldown
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: `ally_${gojo.id}`,
    };
    battle = executeAllySkill(battle, s1.id, () => 0.5);
    gojoUnit = battle.allies.find((a) => a.heroId === gojo.id)!;
    expect(getRemainingSkillCooldown(gojoUnit, s3.id)).toBe(0);
    expect(canUseSkill({ ...gojoUnit, mp: 100 }, s3)).toBe(true);
  });

  it('provides 10 progressive tiers for all 5 dungeons and supports instant Sweep Tickets only on cleared stages', () => {
    expect(DUNGEONS).toHaveLength(5);
    for (const d of DUNGEONS) {
      expect(d.tiers).toHaveLength(10);
      for (let i = 1; i < d.tiers.length; i += 1) {
        expect(d.tiers[i].recommendedCp).toBeGreaterThan(d.tiers[i - 1].recommendedCp);
        expect(d.tiers[i].hpScale).toBeGreaterThan(d.tiers[i - 1].hpScale);
        expect(d.tiers[i].atkScale).toBeGreaterThan(d.tiers[i - 1].atkScale);
      }
    }

    let state = createInitialSave();
    expect(state.materials.sweepTickets).toBeGreaterThanOrEqual(10);

    // Cannot sweep an uncleared dungeon tier
    expect(sweepDungeonStage(state, 'potion_sanctum', 1, 1, () => 0.5)).toBeNull();

    // Clear potion_sanctum tier 1 -> unlocks Sweep and awards bonus sweep tickets on first clear
    const dBattle = createBattle(state, { mode: 'dungeon', dungeonId: 'potion_sanctum', dungeonTier: 1 });
    const winRes = applyBattleVictoryRewards(state, dBattle, () => 0.5);
    state = winRes.nextState;
    expect(state.clearedDungeonTiers.potion_sanctum).toContain(1);
    expect(winRes.rewards.sweepTickets).toBeGreaterThanOrEqual(2);

    // Now Sweep x5 succeeds immediately, consumes 5 sweep tickets, and awards 5x potions!
    const beforePotions = state.materials.expPotions;
    const beforeTickets = state.materials.sweepTickets;
    const sweepRes = sweepDungeonStage(state, 'potion_sanctum', 1, 5, () => 0.5);
    expect(sweepRes).not.toBeNull();
    expect(sweepRes!.summary.runs).toBe(5);
    expect(sweepRes!.summary.expPotions).toBe(40);
    expect(sweepRes!.nextState.materials.expPotions).toBe(beforePotions + 40);
    expect(sweepRes!.nextState.materials.sweepTickets).toBe(beforeTickets - 5);
  });

  it('applies enhance success rates with +10% pity bonus on failure and supports Hard/Hell campaign modes', () => {
    let state = createInitialSave();
    state = {
      ...state,
      coins: 5000,
      materials: { ...state.materials, forgeStones: 200 },
      ownedItems: {
        ...state.ownedItems,
        w_iron_sword: { ...state.ownedItems.w_iron_sword, enhanceLevel: 6, enhanceFailStacks: 0 },
      },
    };

    const rateAt6 = getEnhanceSuccessRate(6, 0);
    expect(rateAt6.baseRatePct).toBeLessThan(100);

    // Force failure with rng = 0.99 -> level stays 6, failStacks increments to 1 (+10% pity!)
    const failRes = attemptEnhanceItem(state, 'w_iron_sword', () => 0.99);
    expect(failRes.succeeded).toBe(false);
    expect(failRes.nextState.ownedItems.w_iron_sword.enhanceLevel).toBe(6);
    expect(failRes.nextState.ownedItems.w_iron_sword.enhanceFailStacks).toBe(1);
    expect(getEnhanceSuccessRate(6, 1).totalRatePct).toBe(rateAt6.baseRatePct + 10);

    // Next attempt succeeds with low rng -> level advances to 7 & failStacks resets to 0
    const okRes = attemptEnhanceItem(failRes.nextState, 'w_iron_sword', () => 0.05);
    expect(okRes.succeeded).toBe(true);
    expect(okRes.nextState.ownedItems.w_iron_sword.enhanceLevel).toBe(7);
    expect(okRes.nextState.ownedItems.w_iron_sword.enhanceFailStacks).toBe(0);

    // Same for Runes
    const rune = { ...generateFarmedRune('epic', () => 0.2), id: 'r_rate_test', enhanceLevel: 8 };
    const runeState = { ...okRes.nextState, ownedRunes: { [rune.id]: rune } };
    const rFail = attemptEnhanceRune(runeState, rune.id, () => 0.99);
    expect(rFail.succeeded).toBe(false);
    expect(rFail.nextState.ownedRunes[rune.id].enhanceLevel).toBe(8);
    expect(rFail.nextState.ownedRunes[rune.id].enhanceFailStacks).toBe(1);

    // Campaign Normal vs Hard vs Hell difficulty scaling & separate progression!
    const bNorm = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0, campaignDifficulty: 'normal' }, () => 0.5);
    const bHard = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0, campaignDifficulty: 'hard' }, () => 0.5);
    const bHell = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0, campaignDifficulty: 'hell' }, () => 0.5);
    expect(bHard.enemies[0].maxHp).toBeGreaterThan(bNorm.enemies[0].maxHp * 2);
    expect(bHell.enemies[0].maxHp).toBeGreaterThan(bHard.enemies[0].maxHp * 2);
    expect(bHell.enemies[0].spd).toBeGreaterThan(bHard.enemies[0].spd);

    const normWin = applyBattleVictoryRewards(state, bNorm, () => 0.5);
    const hardWin = applyBattleVictoryRewards(state, bHard, () => 0.5);
    const hellWin = applyBattleVictoryRewards(state, bHell, () => 0.5);
    expect(hardWin.rewards.gems).toBeGreaterThan(normWin.rewards.gems * 2);
    expect(hellWin.rewards.gems).toBeGreaterThan(hardWin.rewards.gems * 1.8);
    expect(hellWin.nextState.campaignProgressByDiff.hell.stage).toBe(1);
    expect(hellWin.nextState.campaignProgressByDiff.normal.stage).toBe(0);
  });

  it('supports 100x Gacha pulls using tickets + gems and triggers 100-pull Mythic hard pity', () => {
    const rich = { ...createInitialSave(), gems: 9000, tickets: 10 };
    // 100 rolls with 10 tickets -> uses 10 tickets + 90 * 90 = 8100 gems!
    const hundred = pullGacha(rich, 'hero_limited', 100, () => 0.99);
    expect(hundred).not.toBeNull();
    expect(hundred!.result.entries).toHaveLength(100);
    expect(hundred!.result.usedTickets).toBe(10);
    expect(hundred!.result.usedGems).toBe(8100);
    expect(hundred!.nextState.tickets).toBe(0);
    expect(hundred!.nextState.gems).toBe(900);
    expect(hundred!.nextState.totalPulls).toBe(100);
    expect(hundred!.result.entries.some((e) => e.rarity === 'mythic')).toBe(true);
    expect(RARITY_ORDER[hundred!.result.highestRarity]).toBeGreaterThanOrEqual(RARITY_ORDER.mythic);
  });

  it('gives every single one of the 111 heroes 4 completely unique skills (444 unique skill names and IDs)', () => {
    const allSkills = HERO_ROSTER.flatMap((h) =>
      h.skills.map((s) => ({ heroId: h.id, heroName: h.name, id: s.id, name: s.name }))
    );
    expect(HERO_ROSTER).toHaveLength(111);
    expect(HERO_ROSTER.every((h) => h.skills.length === 4)).toBe(true);
    expect(allSkills).toHaveLength(444);

    // Check zero duplicate skill IDs
    const idCounts = new Map<string, string[]>();
    for (const s of allSkills) {
      idCounts.set(s.id, [...(idCounts.get(s.id) ?? []), `${s.heroId}:${s.name}`]);
    }
    const dupIds = [...idCounts.entries()].filter(([, list]) => list.length > 1);
    expect(dupIds).toEqual([]);

    // Check zero duplicate skill names across all 100 heroes
    const nameCounts = new Map<string, string[]>();
    for (const s of allSkills) {
      nameCounts.set(s.name, [...(nameCounts.get(s.name) ?? []), `${s.heroId}(${s.heroName})`]);
    }
    const dupNames = [...nameCounts.entries()].filter(([, list]) => list.length > 1);
    expect(dupNames).toEqual([]);

    // Ensure zero heroes fell back to generic placeholder text
    expect(allSkills.every((s) => !s.name.startsWith('โจมตีเฉพาะตัวของ'))).toBe(true);

    // Spot-check iconic anime hero bespoke kits
    expect(HERO_MAP.h_sec_aether.skills[3].name).toContain('ฮอลโลว์เพอร์เพิล');
    expect(HERO_MAP.h_chronos.skills[3].name).toContain('อาชูร่า');
    expect(HERO_MAP.h_phoenixia.skills[3].name).toContain('ฮิโนคามิ');
    expect(HERO_MAP.h_sec_glacia.skills[3].name).toContain('บาจแรงกัน');
    // Every hero has a playstyle tag explaining their unique combat identity
    expect(HERO_ROSTER.every((h) => Boolean(h.skills[0]?.playstyleTag))).toBe(true);
  });

  it('executes unique tactical skill mechanics: Stacks, Invincible, Burn Detonation, Extra Turn, Stun, and Counterattack', () => {
    let state = createInitialSave();
    state = grantHeroToRoster(state, HERO_MAP.h_sec_aether).nextState; // Gojo
    state = grantHeroToRoster(state, HERO_MAP.h_sec_nyx).nextState; // Itachi
    state = grantHeroToRoster(state, HERO_MAP.h_obsidian).nextState; // Sasuke
    state = { ...state, activeTeamIds: ['h_sec_aether', 'h_sec_nyx', 'h_obsidian'] };

    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    // Give enemy massive HP so we can test all combos cleanly
    battle.enemies[0] = { ...battle.enemies[0], maxHp: 50000, hp: 50000 };
    battle.selectedEnemyId = battle.enemies[0].id;

    // 1. Gojo S1 grants Stack x1 & pushes enemy action gauge back!
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: 'ally_h_sec_aether',
      allies: battle.allies.map((a) => ({ ...a, mp: 100, ult: 100 })),
      enemies: battle.enemies.map((e, i) => (i === 0 ? { ...e, actionGauge: 600 } : e)),
    };
    battle = executeAllySkill(battle, HERO_MAP.h_sec_aether.skills[0].id, () => 0.5);
    const gojoAfterS1 = battle.allies.find((a) => a.heroId === 'h_sec_aether')!;
    expect(gojoAfterS1.heroStacks).toBe(1);
    expect(battle.enemies[0].actionGauge).toBeLessThan(600);

    // 2. Itachi S2 applies Burn (3T) + DEF Break (2T), then Itachi ULT detonates Burn immediately!
    battle = { ...battle, phase: 'player_turn', activeAllyId: 'ally_h_sec_nyx' };
    battle = executeAllySkill(battle, HERO_MAP.h_sec_nyx.skills[1].id, () => 0.5);
    expect(battle.enemies[0].burnTurns).toBe(3);
    expect(battle.enemies[0].defBreakTurns).toBe(2);

    battle = { ...battle, phase: 'player_turn', activeAllyId: 'ally_h_sec_nyx' };
    battle = executeAllySkill(battle, HERO_MAP.h_sec_nyx.skills[3].id, () => 0.5);
    expect(battle.enemies[0].burnTurns).toBe(0); // Detonated!
    expect(battle.lastAction?.popups.some((p) => p.text.includes('ระเบิดสถานะ'))).toBe(true);

    // 3. Sasuke S3 grants Extra Turn immediately (stays on Sasuke's turn!)
    battle = { ...battle, phase: 'player_turn', activeAllyId: 'ally_h_obsidian' };
    battle = executeAllySkill(battle, HERO_MAP.h_obsidian.skills[2].id, () => 0.5);
    expect(battle.phase).toBe('player_turn');
    expect(battle.activeAllyId).toBe('ally_h_obsidian');

    // 4. Stun skips enemy turn cleanly!
    battle = {
      ...battle,
      phase: 'enemy_turn',
      activeEnemyId: battle.enemies[0].id,
      enemies: battle.enemies.map((e, i) => (i === 0 ? { ...e, stunTurns: 1 } : e)),
    };
    const hpBeforeStun = battle.allies.map((a) => a.hp);
    battle = executeNextEnemyTurn(battle, () => 0.5);
    expect(battle.allies.map((a) => a.hp)).toEqual(hpBeforeStun);
    expect(battle.enemies[0].stunTurns).toBe(0);

    // 5. Counterattack stance retaliates when enemy hits!
    battle = {
      ...battle,
      phase: 'enemy_turn',
      activeEnemyId: battle.enemies[0].id,
      allies: battle.allies.map((a) => ({ ...a, counterTurns: 2, invincibleTurns: 0, tauntTurns: a.heroId === 'h_sec_aether' ? 2 : 0 })),
    };
    const enemyHpBefore = battle.enemies[0].hp;
    battle = executeNextEnemyTurn(battle, () => 0.5);
    expect(battle.enemies[0].hp).toBeLessThan(enemyHpBefore);
    expect(battle.lastAction?.popups.some((p) => p.text.includes('เคาน์เตอร์'))).toBe(true);
  });

  it('reduces raw star stat bloat and unlocks real 2★-5★ Skill Abilities in battle', () => {
    let state = createInitialSave();
    state = grantHeroToRoster(state, HERO_MAP.h_chronos).nextState; // Zoro (Striker)
    state = grantHeroToRoster(state, HERO_MAP.h_sec_aether).nextState; // Gojo (Mage)
    state = grantHeroToRoster(state, HERO_MAP.h_kaelos).nextState; // Kaelos (Tank)

    // 1. Modest stat gain per star (+6% instead of bloated +22%)
    const s1Stats = computeHeroStats(state, 'h_chronos')!;
    const s2State = {
      ...state,
      ownedHeroes: {
        ...state.ownedHeroes,
        h_chronos: { ...state.ownedHeroes.h_chronos, stars: 2 },
      },
    };
    const s2Stats = computeHeroStats(s2State, 'h_chronos')!;
    expect(s2Stats.atk).toBeGreaterThan(s1Stats.atk);
    expect(s2Stats.atk).toBeLessThan(Math.round(s1Stats.atk * 1.12));

    // 2. 3★ reduces S2/S3 MP cost and Cooldown!
    const zoro1 = getEffectiveHeroSkills('h_chronos', 1);
    const zoro3 = getEffectiveHeroSkills('h_chronos', 3);
    expect(zoro3[1].mpCost).toBeLessThan(zoro1[1].mpCost);
    expect(getSkillCooldown(zoro3[1])).toBeLessThanOrEqual(getSkillCooldown(zoro1[1]));

    // 3. 4★/5★ opening passives & Ultimate Ascension work in real battle!
    const maxStarState = {
      ...state,
      activeTeamIds: ['h_chronos', 'h_sec_aether', 'h_kaelos'],
      ownedHeroes: {
        ...state.ownedHeroes,
        h_chronos: { ...state.ownedHeroes.h_chronos, stars: 5 },
        h_sec_aether: { ...state.ownedHeroes.h_sec_aether, stars: 5 },
        h_kaelos: { ...state.ownedHeroes.h_kaelos, stars: 5 },
      },
    };
    let battle = createBattle(maxStarState, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    battle.enemies[0] = { ...battle.enemies[0], maxHp: 50000, hp: 50000 };

    const zoroUnit = battle.allies.find((a) => a.heroId === 'h_chronos')!;
    const gojoUnit = battle.allies.find((a) => a.heroId === 'h_sec_aether')!;
    const kaelosUnit = battle.allies.find((a) => a.heroId === 'h_kaelos')!;

    // 2★/4★ Opening bonuses active immediately on Turn 1!
    expect(zoroUnit.ult).toBe(60); // 35 base + 25 from 2★
    expect(zoroUnit.atkBuffTurns).toBe(2); // 4★ Striker opening ATK buff
    expect(zoroUnit.heroStacks).toBe(1); // 4★ Striker opening stack
    expect(gojoUnit.mp).toBe(100); // 4★ Mage starts at full 100 MP
    expect(kaelosUnit.counterTurns).toBe(2); // 4★ Tank starts with Counter stance + team shield!
    expect(zoroUnit.shield).toBeGreaterThan(0);

    // 5★ Striker ULT refunds 35% ULT immediately after firing!
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: zoroUnit.id,
      allies: battle.allies.map((a) => (a.heroId === 'h_chronos' ? { ...a, ult: 100 } : a)),
    };
    battle = executeAllySkill(battle, HERO_MAP.h_chronos.skills[3].id, () => 0.5);
    const zoroAfterUlt = battle.allies.find((a) => a.heroId === 'h_chronos')!;
    expect(zoroAfterUlt.ult).toBe(35);

    // 5★ Tank ULT grants team-wide Invincible (1T)!
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: kaelosUnit.id,
      allies: battle.allies.map((a) => (a.heroId === 'h_kaelos' ? { ...a, ult: 100 } : a)),
    };
    battle = executeAllySkill(battle, HERO_MAP.h_kaelos.skills[3].id, () => 0.5);
    expect(battle.allies.every((a) => (a.invincibleTurns ?? 0) >= 1)).toBe(true);
  });

  it('gives every hero an irreplaceable Signature Passive, supports self-buff stances, DEF+ team buffers, and live passive combat triggers', () => {
    // 1. All 111 heroes have a valid Signature Passive; all 26 Secret/Mythic heroes have unique bespoke passives!
    expect(HERO_ROSTER.every((h) => Boolean(getHeroPassive(h).name && getHeroPassive(h).desc))).toBe(true);
    const highTier = HERO_ROSTER.filter((h) => h.rarity === 'secret' || h.rarity === 'mythic');
    expect(highTier).toHaveLength(26);
    expect(new Set(highTier.map((h) => getHeroPassive(h).kind)).size).toBe(26);

    // 2. Verify diverse kit mechanics exist across roster: Self-Buff stances ('self') & Team DEF+ buffers
    expect(HERO_ROSTER.some((h) => h.skills.some((s) => s.targetType === 'self'))).toBe(true);
    expect(HERO_ROSTER.some((h) => h.skills.some((s) => Boolean(s.buffDefTurns)))).toBe(true);

    // 3. Test live battle execution of Self-Buff Stance (Escanor S3), Opening Team Buffers (Saber + Aqua),
    //    Escanor High Noon Ramp, Beerus Hakai Execute, Gojo Limitless Nullify, and Guts 1-HP Immortal Endure!
    let state = createInitialSave();
    for (const id of ['h_myth_solarius', 'h_myth_morpheus', 'h_sec_beerus', 'h_myth_valkyria']) {
      state = grantHeroToRoster(state, HERO_MAP[id]).nextState;
    }
    state = {
      ...state,
      activeTeamIds: ['h_myth_solarius', 'h_myth_morpheus', 'h_sec_beerus', 'h_myth_valkyria'],
    };

    let battle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 }, () => 0.5);
    // Saber Avalon opening passive grants Shield + DEF+45% (3T) to ALL allies on Turn 1!
    expect(battle.allies.every((a) => a.shield > 0 && (a.defBuffTurns ?? 0) >= 3)).toBe(true);

    // Escanor uses S3 'self' stance -> buffs ONLY Escanor (ATK+30%, Counter, Extra Turn) + High Noon ramp!
    const esc = battle.allies.find((a) => a.heroId === 'h_myth_solarius')!;
    const gutsBefore = battle.allies.find((a) => a.heroId === 'h_myth_morpheus')!;
    expect(gutsBefore.atkBuffTurns).toBe(0);
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: esc.id,
      allies: battle.allies.map((a) => (a.id === esc.id ? { ...a, mp: 100 } : a)),
    };
    battle = executeAllySkill(battle, HERO_MAP.h_myth_solarius.skills[2].id, () => 0.5);
    const escAfter = battle.allies.find((a) => a.heroId === 'h_myth_solarius')!;
    const gutsAfter = battle.allies.find((a) => a.heroId === 'h_myth_morpheus')!;
    expect(escAfter.atkBuffTurns).toBeGreaterThanOrEqual(3);
    expect(escAfter.counterTurns).toBeGreaterThanOrEqual(2);
    expect(escAfter.passiveStacks).toBe(1); // High Noon ramp!
    expect(gutsAfter.atkBuffTurns).toBe(0); // Self-buff did NOT leak to teammates!
    expect(battle.activeAllyId).toBe(esc.id); // Extra turn granted!

    // Beerus Hakai Execute: instantly erases non-boss enemy below 22% HP!
    const beerus = battle.allies.find((a) => a.heroId === 'h_sec_beerus')!;
    battle = {
      ...battle,
      phase: 'player_turn',
      activeAllyId: beerus.id,
      selectedEnemyId: battle.enemies[0].id,
      enemies: battle.enemies.map((e, i) =>
        i === 0 ? { ...e, isBoss: false, maxHp: 10000, hp: 1800 } : e
      ),
    };
    battle = executeAllySkill(battle, HERO_MAP.h_sec_beerus.skills[0].id, () => 0.5);
    expect(battle.enemies[0].hp).toBe(0);
    expect(battle.lastAction?.popups.some((p) => p.text.includes('ฮาไค'))).toBe(true);

    // Guts Immortal Endure: survives fatal 99999 enemy hit once at HP=1 + Invincible + Full ULT!
    const guts = battle.allies.find((a) => a.heroId === 'h_myth_morpheus')!;
    battle = {
      ...battle,
      phase: 'enemy_turn',
      activeEnemyId: battle.enemies[1].id,
      allies: battle.allies.map((a) =>
        a.id === guts.id
          ? { ...a, hp: 10, shield: 0, tauntTurns: 2, invincibleTurns: 0, ult: 0, passiveTriggered: false }
          : { ...a, tauntTurns: 0 }
      ),
      enemies: battle.enemies.map((e, i) =>
        i === 1 ? { ...e, hp: 5000, atk: 5000, intent: { type: 'single', label: 'ฟาดสังหาร', multiplier: 2.0 } } : e
      ),
    };
    battle = executeNextEnemyTurn(battle, () => 0.5);
    const gutsEndured = battle.allies.find((a) => a.heroId === 'h_myth_morpheus')!;
    expect(gutsEndured.hp).toBe(1);
    expect(gutsEndured.passiveTriggered).toBe(true);
    expect(gutsEndured.ult).toBe(100);
    expect(gutsEndured.invincibleTurns).toBeGreaterThanOrEqual(1);

    // 4. Rarity-scaled level growth: Secret 1★ stays stronger than Mythic 4★ all the way to LV.200!
    let scaleState = createInitialSave();
    scaleState = grantHeroToRoster(scaleState, HERO_MAP.h_sec_ignis).nextState; // Naruto (Secret Striker)
    scaleState = grantHeroToRoster(scaleState, HERO_MAP.h_myth_solarius).nextState; // Escanor (Mythic Striker)
    scaleState = {
      ...scaleState,
      ownedHeroes: {
        ...scaleState.ownedHeroes,
        h_sec_ignis: { ...scaleState.ownedHeroes.h_sec_ignis, level: 200, ascension: 9, stars: 1 },
        h_myth_solarius: { ...scaleState.ownedHeroes.h_myth_solarius, level: 200, ascension: 9, stars: 4 },
      },
    };
    const sec200 = computeHeroStats(scaleState, 'h_sec_ignis')!;
    const myth200s4 = computeHeroStats(scaleState, 'h_myth_solarius')!;
    expect(sec200.atk).toBeGreaterThan(myth200s4.atk);
    expect(sec200.maxHp).toBeGreaterThan(myth200s4.maxHp);
    // All 8 Secret heroes have their own Secret Signature Weapon!
    const secretHeroes = HERO_ROSTER.filter((h) => h.rarity === 'secret');
    expect(secretHeroes).toHaveLength(8);
    expect(secretHeroes.every((h) => Boolean(h.signatureWeaponId && GEAR_MAP[h.signatureWeaponId]))).toBe(true);
  });

  it('prevents a fresh device starter save from overwriting a progressed Cloud save across devices', () => {
    const freshDeviceB = createInitialSave();
    expect(freshDeviceB.updatedAtMs).toBe(0);
    expect(isFreshUnplayedSave(freshDeviceB)).toBe(true);

    // Device A played earlier and synced to Cloud
    const pulled = pullGacha(createInitialSave(), 'hero_standard', 1, () => 0.1)!;
    const cloudFromDeviceA = { ...pulled.nextState, updatedAtMs: 1_700_000_000_000 };
    expect(isFreshUnplayedSave(cloudFromDeviceA)).toBe(false);

    // Even if Device B somehow had a newer clock timestamp, fresh starter save must NEVER beat real Cloud progress
    const freshWithClockSkew = { ...freshDeviceB, updatedAtMs: 1_900_000_000_000 };
    expect(shouldPreferCloudSave(freshWithClockSkew, cloudFromDeviceA)).toBe(true);

    // Conversely, a progressed local save beats a fresh/empty Cloud save
    expect(shouldPreferCloudSave(cloudFromDeviceA, freshDeviceB)).toBe(false);

    // When both devices have progress, the newer updatedAtMs wins
    const newerCloud = { ...cloudFromDeviceA, coins: cloudFromDeviceA.coins + 500, updatedAtMs: 1_700_000_050_000 };
    expect(shouldPreferCloudSave(cloudFromDeviceA, newerCloud)).toBe(true);
    expect(shouldPreferCloudSave(newerCloud, cloudFromDeviceA)).toBe(false);
  });

  it('advances campaign stage coordinates sequentially across stages and zone bosses for auto-next story mode', () => {
    expect(getNextCampaignStageCoords(0, 0)).toEqual({ zoneIndex: 0, stageIndex: 1 });
    expect(getNextCampaignStageCoords(0, 4)).toEqual({ zoneIndex: 0, stageIndex: 5 });
    expect(getNextCampaignStageCoords(0, 5)).toEqual({ zoneIndex: 1, stageIndex: 0 });
    expect(getNextCampaignStageCoords(9, 5)).toEqual({ zoneIndex: 10, stageIndex: 0 });

    const state = createInitialSave();
    const b1 = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 5, campaignDifficulty: 'hard' });
    const winRes = applyBattleVictoryRewards(state, b1, () => 0.5);
    const nextCoords = getNextCampaignStageCoords(b1.zoneIndex, b1.stageIndex);
    const b2 = createBattle(winRes.nextState, {
      mode: 'campaign',
      zoneIndex: nextCoords.zoneIndex,
      stageIndex: nextCoords.stageIndex,
      campaignDifficulty: 'hard',
    });
    expect(b2.zoneIndex).toBe(1);
    expect(b2.stageIndex).toBe(0);
    expect(b2.campaignDifficulty).toBe('hard');
  });

  it('executes enemy tactical attacks: multi-hit combos, lifesteal, shield/enrage buff, debuffs, and gauge pushback', () => {
    const state = createInitialSave();
    const baseBattle = createBattle(state, { mode: 'campaign', zoneIndex: 0, stageIndex: 0 });
    const enemy0 = baseBattle.enemies[0];

    // 1. Multi-hit + Bleed enemy attack
    const multiBattle = {
      ...baseBattle,
      phase: 'enemy_turn' as const,
      activeAllyId: null,
      activeEnemyId: enemy0.id,
      enemies: baseBattle.enemies.map((e, i) =>
        i === 0
          ? {
              ...e,
              intent: {
                type: 'single' as const,
                label: 'เขี้ยวขย้ำคู่',
                multiplier: 1.2,
                hits: 2,
                effect: 'bleed' as const,
                vfxType: 'blade_dance' as const,
                accentColor: '#ef4444',
              },
            }
          : e
      ),
    };
    const afterMulti = executeNextEnemyTurn(multiBattle, () => 0.1);
    expect(afterMulti.lastAction?.vfxType).toBe('blade_dance');
    expect(afterMulti.lastAction?.skillTier).toBe('s2');
    expect(afterMulti.allies.some((a) => (a.bleedTurns ?? 0) >= 2)).toBe(true);

    // 2. Enemy Lifesteal attack heals injured enemy
    const injuredEnemy = { ...enemy0, maxHp: 500, hp: 250 };
    const drainBattle = {
      ...baseBattle,
      allies: baseBattle.allies.map((a) => ({ ...a, counterTurns: 0 })),
      phase: 'enemy_turn' as const,
      activeAllyId: null,
      activeEnemyId: enemy0.id,
      enemies: baseBattle.enemies.map((e, i) =>
        i === 0
          ? {
              ...injuredEnemy,
              intent: {
                type: 'single' as const,
                label: 'ดูดโลหิตสีชาด',
                multiplier: 1.2,
                effect: 'lifesteal' as const,
                vfxType: 'shadow_stab' as const,
                accentColor: '#e11d48',
              },
            }
          : e
      ),
    };
    const afterDrain = executeNextEnemyTurn(drainBattle, () => 0.5);
    expect(afterDrain.enemies[0].hp).toBeGreaterThan(injuredEnemy.hp);
    expect(afterDrain.lastAction?.popups.some((p) => p.text.includes('ดูดเลือด'))).toBe(true);

    // 3. Enemy Shield + Enrage Buff intent
    const buffBattle = {
      ...baseBattle,
      phase: 'enemy_turn' as const,
      activeAllyId: null,
      activeEnemyId: enemy0.id,
      enemies: baseBattle.enemies.map((e, i) =>
        i === 0
          ? {
              ...e,
              shield: 0,
              atkBuffTurns: 0,
              intent: {
                type: 'buff' as const,
                label: 'เกราะศิลา+คำราม',
                multiplier: 0,
                effect: 'shield_enrage' as const,
                vfxType: 'shield' as const,
                accentColor: '#67e8f9',
              },
            }
          : e
      ),
    };
    const afterBuff = executeNextEnemyTurn(buffBattle, () => 0.5);
    expect(afterBuff.enemies[0].shield).toBeGreaterThan(0);
    expect(afterBuff.enemies[0].atkBuffTurns).toBeGreaterThanOrEqual(2);

    // 4. Archetype intent variety check
    const wolfIntent = pickEnemyIntent(
      {
        ...enemy0,
        monsterDef: { ...enemy0.monsterDef!, archetype: 'wolf' },
      },
      2,
      () => 0.1
    );
    expect(wolfIntent.hits).toBe(2);
    expect(wolfIntent.effect).toBe('bleed');
  });
});
