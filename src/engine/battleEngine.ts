import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import {
  FEATURED_EVENT_HERO_ID,
  FEATURED_EVENT_STAGES,
  FEATURED_EVENT_WEAPON_ID,
} from '../data/featuredEvent';
import { HERO_MAP, TOWER_DUNGEON_BG_ASSET, ZONE_BG_ASSETS } from '../data/heroes';
import { GEAR_ITEMS, GEAR_MAP } from '../data/items';
import { MONTHLY_EVENT_STAGES } from '../data/rpgQuests';
import { generateFarmedRune } from '../data/runes';
import {
  CAMPAIGN_DIFFICULTY_META,
  resolveEncounterInfo,
  STAGES_PER_ZONE,
  ZONES,
} from '../data/zones';
import {
  computeActiveTeamPower,
  computeHeroStats,
  ensureCurrentMonth,
  grantItemToInventory,
} from './gameEngine';
import type {
  BattleHitPopup,
  BattleMode,
  BattleRewardSummary,
  BattleState,
  BattleUnit,
  CampaignDifficulty,
  DungeonId,
  DungeonSweepSummary,
  DungeonTier,
  EnemyIntent,
  MonsterDef,
  OwnedRune,
  SaveState,
  SkillDef,
  TurnOrderEntry,
} from '../types/game';

const ACTION_THRESHOLD = 1000;
let actionSeqCounter = 0;

function pickEnemyIntent(enemy: BattleUnit, turnNumber: number, rng: () => number): EnemyIntent {
  if (enemy.isBoss && turnNumber % 3 === 0) {
    return { type: 'aoe', label: 'ชาร์จโจมตีหมู่!', multiplier: 1.35 };
  }
  if (rng() < 0.28) {
    return { type: 'heavy', label: 'โจมตีหนัก', multiplier: 1.45 };
  }
  return { type: 'single', label: 'โจมตี', multiplier: 1.0 };
}

function buildEnemyUnit(
  monster: MonsterDef,
  slotIndex: number,
  hpMult: number,
  atkMult: number,
  spdBonus = 0,
  nameSuffix = '',
  rng: () => number = Math.random
): BattleUnit {
  const maxHp = Math.max(50, Math.round(monster.baseHp * 8 * hpMult));
  const atk = Math.max(12, Math.round((15 + Math.sqrt(monster.baseHp) * 3.5) * atkMult));
  const def = Math.round(atk * 0.28);
  const baseSpd = monster.isBoss ? 17 : monster.archetype === 'wolf' || monster.archetype === 'vampire' ? 18 : 13;
  const spd = Math.max(10, Math.round(baseSpd + spdBonus + slotIndex));

  const unit: BattleUnit = {
    id: `enemy_${slotIndex}_${monster.id}`,
    side: 'enemy',
    slotIndex,
    name: `${monster.name}${nameSuffix}`,
    monsterDef: monster,
    isBoss: monster.isBoss,
    maxHp,
    hp: maxHp,
    shield: 0,
    maxMp: 100,
    mp: 0,
    ult: 0,
    atk,
    def,
    crit: monster.isBoss ? 18 : 10,
    spd,
    actionGauge: 0,
    atkBuffTurns: 0,
    critBuffTurns: 0,
    skillCooldowns: {},
  };
  unit.intent = pickEnemyIntent(unit, 1, rng);
  return unit;
}

function buildAllyParty(state: SaveState): BattleUnit[] {
  const teamIds = state.activeTeamIds.filter((id) => Boolean(HERO_MAP[id] && state.ownedHeroes[id]));
  return teamIds.map((heroId, idx) => {
    const def = HERO_MAP[heroId];
    const stats = computeHeroStats(state, heroId)!;
    return {
      id: `ally_${heroId}`,
      side: 'ally',
      slotIndex: idx,
      name: def.name,
      heroId,
      visualTier: stats.visualTier,
      maxHp: stats.maxHp,
      hp: stats.maxHp,
      shield: 0,
      maxMp: 100,
      mp: 45,
      ult: 35,
      atk: stats.atk,
      def: stats.def,
      crit: stats.crit,
      spd: stats.spd,
      actionGauge: 0,
      signatureActive: stats.signatureActive,
      signatureWeaponName: stats.signatureWeapon?.name,
      signatureBonus: stats.signatureWeapon?.signatureBonus,
      atkBuffTurns: 0,
      critBuffTurns: 0,
      skillCooldowns: {},
    };
  });
}

function buildTrialFeaturedHeroUnit(): BattleUnit {
  const def = HERO_MAP[FEATURED_EVENT_HERO_ID];
  const sigWeapon = GEAR_MAP[FEATURED_EVENT_WEAPON_ID];
  return {
    id: `ally_${def.id}`,
    side: 'ally',
    slotIndex: 0,
    name: `${def.name} (ทดลอง)`,
    heroId: def.id,
    visualTier: 3,
    maxHp: 1120,
    hp: 1120,
    shield: 0,
    maxMp: 100,
    mp: 70,
    ult: 85, // Starts almost ready to unleash her Signature Ultimate!
    atk: 185,
    def: 65,
    crit: 52,
    spd: 44,
    actionGauge: 0,
    signatureActive: true,
    signatureWeaponName: sigWeapon?.name ?? 'ดาบจันทราสุริยคราส',
    signatureBonus: sigWeapon?.signatureBonus,
    isTrialGuest: true,
    atkBuffTurns: 0,
    critBuffTurns: 0,
    skillCooldowns: {},
  };
}

// ============================================================================
// TRUE SPEED-BASED TURN ORDER SIMULATION (Action Gauge 0..1000!)
// ============================================================================
function pickNextActingUnit(units: BattleUnit[]): { actor: BattleUnit; ticks: number } | null {
  const alive = units.filter((u) => u.hp > 0);
  if (alive.length === 0) return null;

  let minTicks = Infinity;
  for (const u of alive) {
    const remaining = Math.max(0, ACTION_THRESHOLD - u.actionGauge);
    const ticks = remaining / Math.max(1, u.spd);
    if (ticks < minTicks) minTicks = ticks;
  }

  for (const u of alive) {
    u.actionGauge += u.spd * minTicks;
  }

  // Tie-break: highest actionGauge -> highest SPD -> allies before enemies
  const ready = alive
    .filter((u) => u.actionGauge >= ACTION_THRESHOLD - 0.001)
    .sort((a, b) => {
      if (Math.abs(b.actionGauge - a.actionGauge) > 0.01) return b.actionGauge - a.actionGauge;
      if (b.spd !== a.spd) return b.spd - a.spd;
      if (a.side !== b.side) return a.side === 'ally' ? -1 : 1;
      return a.slotIndex - b.slotIndex;
    });

  const actor = ready[0] ?? alive[0];
  actor.actionGauge = Math.max(0, actor.actionGauge - ACTION_THRESHOLD);
  return { actor, ticks: minTicks };
}

export function computeTurnOrderPreview(
  allies: BattleUnit[],
  enemies: BattleUnit[],
  currentActorId: string | null,
  count = 6
): TurnOrderEntry[] {
  const sim = [...allies, ...enemies]
    .filter((u) => u.hp > 0)
    .map((u) => ({ ...u }));
  if (sim.length === 0) return [];

  const list: TurnOrderEntry[] = [];
  if (currentActorId) {
    const cur = sim.find((u) => u.id === currentActorId);
    if (cur) {
      list.push({
        unitId: cur.id,
        name: cur.name,
        side: cur.side,
        spd: cur.spd,
        heroId: cur.heroId,
        isBoss: cur.isBoss,
      });
    }
  }

  while (list.length < count) {
    const next = pickNextActingUnit(sim);
    if (!next) break;
    list.push({
      unitId: next.actor.id,
      name: next.actor.name,
      side: next.actor.side,
      spd: next.actor.spd,
      heroId: next.actor.heroId,
      isBoss: next.actor.isBoss,
    });
  }
  return list;
}

function advanceSpeedQueue(
  allies: BattleUnit[],
  enemies: BattleUnit[],
  turnNumber: number
): {
  phase: 'player_turn' | 'enemy_turn' | 'victory' | 'defeat';
  activeAllyId: string | null;
  activeEnemyId: string | null;
  nextTurnNumber: number;
  turnOrderPreview: TurnOrderEntry[];
} {
  const aliveAllies = allies.filter((a) => a.hp > 0);
  const aliveEnemies = enemies.filter((e) => e.hp > 0);

  if (aliveEnemies.length === 0) {
    return {
      phase: 'victory',
      activeAllyId: null,
      activeEnemyId: null,
      nextTurnNumber: turnNumber,
      turnOrderPreview: [],
    };
  }
  if (aliveAllies.length === 0) {
    return {
      phase: 'defeat',
      activeAllyId: null,
      activeEnemyId: null,
      nextTurnNumber: turnNumber,
      turnOrderPreview: [],
    };
  }

  const picked = pickNextActingUnit([...allies, ...enemies]);
  if (!picked) {
    return {
      phase: 'defeat',
      activeAllyId: null,
      activeEnemyId: null,
      nextTurnNumber: turnNumber,
      turnOrderPreview: [],
    };
  }

  const actor = picked.actor;
  const preview = computeTurnOrderPreview(allies, enemies, actor.id, 6);
  return {
    phase: actor.side === 'ally' ? 'player_turn' : 'enemy_turn',
    activeAllyId: actor.side === 'ally' ? actor.id : null,
    activeEnemyId: actor.side === 'enemy' ? actor.id : null,
    nextTurnNumber: turnNumber + 1,
    turnOrderPreview: preview,
  };
}

export function createBattle(
  state: SaveState,
  opts: {
    mode: BattleMode;
    zoneIndex?: number;
    stageIndex?: number;
    campaignDifficulty?: CampaignDifficulty;
    dungeonId?: DungeonId;
    dungeonTier?: DungeonTier;
    towerFloor?: number;
    monthlyStageIndex?: number;
    eventStageIndex?: number;
  },
  rng: () => number = Math.random
): BattleState {
  let allies = buildAllyParty(state);
  let enemies: BattleUnit[] = [];
  let title = '';
  let subtitle = '';
  let bgAsset = ZONE_BG_ASSETS[0];
  const campaignDifficulty: CampaignDifficulty = opts.campaignDifficulty ?? 'normal';
  const diffProg = state.campaignProgressByDiff?.[campaignDifficulty] ?? {
    zone: state.campaignZone,
    stage: state.campaignStage,
    highestZoneUnlocked: state.highestZoneUnlocked,
  };
  let zoneIndex = opts.zoneIndex ?? diffProg.zone;
  let stageIndex = opts.stageIndex ?? diffProg.stage;

  if (opts.mode === 'campaign') {
    const diffMeta = CAMPAIGN_DIFFICULTY_META[campaignDifficulty];
    const info = resolveEncounterInfo(zoneIndex, stageIndex);
    bgAsset = ZONE_BG_ASSETS[zoneIndex % ZONE_BG_ASSETS.length];
    const diffTag = campaignDifficulty === 'normal' ? '' : ` [${diffMeta.label}]`;
    title = `เนื้อเรื่อง${diffTag} ${info.stageCode} · ${info.displayZoneName}`;
    subtitle = info.isZoneBoss
      ? `ศึกบอสประจำโซน (${diffMeta.badge}): ${info.displayMonsterName}`
      : info.isMiniBoss
        ? `ศึกมินิบอสกลางทาง (${diffMeta.badge}): ${info.displayMonsterName}`
        : `กองกำลังศัตรูระดับ${diffMeta.label}`;

    const zoneMonsters = info.zoneDef.monsters;
    const stepMult = 1 + stageIndex * 0.14;
    const cycleScale = (info.endlessCycle === 0 ? 1 : Math.pow(1.85, info.endlessCycle)) * stepMult;
    const hpScale = cycleScale * diffMeta.hpMult;
    const atkScale = cycleScale * diffMeta.atkMult;
    const spdBonus = zoneIndex * 2 + stageIndex + diffMeta.spdBonus;

    if (info.isZoneBoss) {
      enemies = [
        buildEnemyUnit(zoneMonsters[0], 0, 0.78 * hpScale, 0.88 * atkScale, spdBonus, '', rng),
        buildEnemyUnit(info.monster, 1, 1.12 * hpScale, 1.08 * atkScale, spdBonus + 2, '', rng),
        buildEnemyUnit(zoneMonsters[1], 2, 0.78 * hpScale, 0.88 * atkScale, spdBonus, '', rng),
      ];
    } else if (info.isMiniBoss) {
      enemies = [
        buildEnemyUnit(zoneMonsters[0], 0, 0.75 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
        buildEnemyUnit(info.monster, 1, 0.98 * hpScale, 0.98 * atkScale, spdBonus + 1, '', rng),
        buildEnemyUnit(zoneMonsters[1], 2, 0.75 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
      ];
    } else {
      const second = zoneMonsters[(stageIndex + 1) % 3];
      enemies = [
        buildEnemyUnit(info.monster, 0, 0.82 * hpScale, 0.88 * atkScale, spdBonus, ' A', rng),
        buildEnemyUnit(second, 1, 0.88 * hpScale, 0.92 * atkScale, spdBonus, '', rng),
      ];
      if (stageIndex >= 1 || campaignDifficulty !== 'normal') {
        enemies.push(
          buildEnemyUnit(info.monster, 2, 0.78 * hpScale, 0.85 * atkScale, spdBonus, ' B', rng)
        );
      }
    }
  } else if (opts.mode === 'event') {
    const eIdx = Math.min(FEATURED_EVENT_STAGES.length - 1, Math.max(0, opts.eventStageIndex ?? 0));
    const eStage = FEATURED_EVENT_STAGES[eIdx];
    zoneIndex = eStage.zoneVisualIndex;
    stageIndex = eIdx;
    bgAsset = ZONE_BG_ASSETS[eStage.zoneVisualIndex % ZONE_BG_ASSETS.length];
    title = eStage.name;
    subtitle = eStage.subtitle;
    const spdBonus = eIdx * 4 + 2;

    // Trial stage: Dream Anime All-Star Squad (Selena + Gojo Satoru + Uchiha Itachi) with Signature Weapons!
    if (eStage.isTrialStage) {
      const trialSelena = buildTrialFeaturedHeroUnit();
      const gojo = HERO_MAP.h_sec_aether;
      const itachi = HERO_MAP.h_sec_nyx;
      const mkGuest = (hero: typeof gojo, sigId: string, slotIdx: number): BattleUnit => {
        const sig = GEAR_MAP[sigId];
        return {
          id: `ally_${hero.id}`,
          side: 'ally',
          slotIndex: slotIdx,
          name: `${hero.name} (ทดลอง)`,
          heroId: hero.id,
          visualTier: 3,
          maxHp: 1200,
          hp: 1200,
          shield: 0,
          maxMp: 100,
          mp: 80,
          ult: 100,
          atk: 210,
          def: 70,
          crit: 58,
          spd: 46 - slotIdx,
          actionGauge: 0,
          signatureActive: true,
          signatureWeaponName: sig?.name,
          signatureBonus: sig?.signatureBonus,
          isTrialGuest: true,
          atkBuffTurns: 0,
          critBuffTurns: 0,
          skillCooldowns: {},
        };
      };
      allies = [
        trialSelena,
        mkGuest(gojo, 'w_sig_sec_aether', 1),
        mkGuest(itachi, 'w_sig_sec_nyx', 2),
      ];
    }

    const zMonsters = ZONES[eStage.zoneVisualIndex % ZONES.length].monsters;
    enemies = [
      buildEnemyUnit(zMonsters[0], 0, 0.85 * eStage.hpScale, 0.85 * eStage.atkScale, spdBonus, '', rng),
      buildEnemyUnit(zMonsters[3], 1, 1.05 * eStage.hpScale, 1.0 * eStage.atkScale, spdBonus + 2, ' (สุริยคราส)', rng),
      buildEnemyUnit(zMonsters[2], 2, 0.85 * eStage.hpScale, 0.85 * eStage.atkScale, spdBonus, '', rng),
    ];
  } else if (opts.mode === 'monthly') {
    const mIdx = Math.min(MONTHLY_EVENT_STAGES.length - 1, Math.max(0, opts.monthlyStageIndex ?? 0));
    const mStage = MONTHLY_EVENT_STAGES[mIdx];
    zoneIndex = mStage.zoneVisualIndex;
    stageIndex = mIdx;
    bgAsset = ZONE_BG_ASSETS[mStage.zoneVisualIndex % ZONE_BG_ASSETS.length];
    title = mStage.name;
    subtitle = mStage.subtitle;
    const spdBonus = mIdx * 4 + 2;

    const zMonsters = ZONES[mStage.zoneVisualIndex % ZONES.length].monsters;
    enemies = [
      buildEnemyUnit(zMonsters[0], 0, 0.85 * mStage.hpScale, 0.85 * mStage.atkScale, spdBonus, '', rng),
      buildEnemyUnit(zMonsters[3], 1, 1.05 * mStage.hpScale, 1.02 * mStage.atkScale, spdBonus + 3, ' (ประจำเดือน)', rng),
      buildEnemyUnit(zMonsters[2], 2, 0.85 * mStage.hpScale, 0.85 * mStage.atkScale, spdBonus, '', rng),
    ];
  } else if (opts.mode === 'dungeon') {
    const dungeon = DUNGEONS.find((d) => d.id === opts.dungeonId) ?? DUNGEONS[0];
    const tierDef =
      dungeon.tiers.find((t) => t.tier === (opts.dungeonTier ?? 1)) ?? dungeon.tiers[0];
    zoneIndex = dungeon.zoneVisualIndex;
    stageIndex = tierDef.tier;
    bgAsset =
      dungeon.id === 'potion_sanctum'
        ? ZONE_BG_ASSETS[0]
        : dungeon.id === 'gem_vault'
          ? ZONE_BG_ASSETS[1]
          : dungeon.id === 'forge_cavern'
            ? ZONE_BG_ASSETS[2]
            : dungeon.id === 'rune_sanctum'
              ? ZONE_BG_ASSETS[4]
              : ZONE_BG_ASSETS[3];
    title = `${dungeon.name} · ${tierDef.label}`;
    subtitle = dungeon.rewardTag;
    const spdBonus = 2 + (tierDef.tier - 1) * 6;

    const zMonsters = ZONES[dungeon.zoneVisualIndex % ZONES.length].monsters;
    enemies = [
      buildEnemyUnit(zMonsters[0], 0, 0.92 * tierDef.hpScale, 0.92 * tierDef.atkScale, spdBonus, '', rng),
      buildEnemyUnit(zMonsters[3], 1, 1.18 * tierDef.hpScale, 1.08 * tierDef.atkScale, spdBonus + 3, '', rng),
      buildEnemyUnit(zMonsters[2], 2, 0.92 * tierDef.hpScale, 0.92 * tierDef.atkScale, spdBonus, '', rng),
    ];
  } else {
    const floor = Math.max(1, opts.towerFloor ?? state.highestTowerFloor + 1);
    const preview = getTowerFloorPreview(floor);
    const zIdx = (floor - 1) % ZONES.length;
    const zMonsters = ZONES[zIdx].monsters;
    const hpScale = 0.85 * Math.pow(1.13, floor - 1);
    const atkScale = 0.85 * Math.pow(1.09, floor - 1);
    const spdBonus = Math.floor(floor * 0.8);

    zoneIndex = zIdx;
    stageIndex = preview.isBossFloor ? 3 : (floor - 1) % 3;
    bgAsset = preview.isBossFloor ? ZONE_BG_ASSETS[zIdx % ZONE_BG_ASSETS.length] : TOWER_DUNGEON_BG_ASSET;
    title = `หอคอยท้าทาย ชั้น ${floor}`;
    subtitle = preview.isBossFloor
      ? 'ชั้นบอส Milestone! ชนะรับของใหญ่ + รูนพิเศษ'
      : 'เอาชนะทีมศัตรูเพื่อไต่สู่ชั้นถัดไป';

    if (preview.isBossFloor) {
      enemies = [
        buildEnemyUnit(zMonsters[1], 0, 0.8 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
        buildEnemyUnit(zMonsters[3], 1, 1.25 * hpScale, 1.05 * atkScale, spdBonus + 3, ` (ชั้น ${floor})`, rng),
        buildEnemyUnit(zMonsters[2], 2, 0.8 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
      ];
    } else {
      enemies = [
        buildEnemyUnit(zMonsters[0], 0, 0.85 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
        buildEnemyUnit(zMonsters[1], 1, 0.95 * hpScale, 0.9 * atkScale, spdBonus + 1, '', rng),
        buildEnemyUnit(zMonsters[2], 2, 0.85 * hpScale, 0.85 * atkScale, spdBonus, '', rng),
      ];
    }
  }

  // Advance Speed Gauge immediately to find the fastest first actor!
  const firstTurn = advanceSpeedQueue(allies, enemies, 0);
  const firstActorName =
    firstTurn.activeAllyId
      ? allies.find((a) => a.id === firstTurn.activeAllyId)?.name
      : enemies.find((e) => e.id === firstTurn.activeEnemyId)?.name;

  return {
    mode: opts.mode,
    title,
    subtitle,
    bgAsset,
    zoneIndex,
    stageIndex,
    campaignDifficulty: opts.mode === 'campaign' ? campaignDifficulty : undefined,
    dungeonId: opts.dungeonId,
    dungeonTier: opts.dungeonTier,
    towerFloor: opts.towerFloor,
    monthlyStageIndex: opts.monthlyStageIndex,
    eventStageIndex: opts.eventStageIndex,
    allies,
    enemies,
    turnNumber: 1,
    phase: firstTurn.phase,
    activeAllyId: firstTurn.activeAllyId,
    activeEnemyId: firstTurn.activeEnemyId,
    turnOrderPreview: firstTurn.turnOrderPreview,
    selectedEnemyId: enemies.find((e) => e.isBoss)?.id ?? enemies[0]?.id ?? null,
    logs: [`เริ่มศึก ${title}! ${firstActorName ?? ''} สปีดเร็วสุด ออกตัวก่อน!`],
    lastAction: null,
    rewards: null,
  };
}

function calcDamage(
  attacker: BattleUnit,
  defender: BattleUnit,
  multiplier: number,
  bonusCrit: number,
  armorPierce: number,
  executeBonus: number,
  rng: () => number
): { damage: number; isCrit: boolean } {
  const atkMult = attacker.atkBuffTurns > 0 ? 1.3 : 1.0;
  const critChance = Math.min(95, attacker.crit + (attacker.critBuffTurns > 0 ? 20 : 0) + bonusCrit);
  const isCrit = rng() * 100 < critChance;
  const execMult = executeBonus > 0 && defender.hp < defender.maxHp * 0.5 ? 1 + executeBonus : 1.0;

  const effectiveAtk = attacker.atk * atkMult * multiplier * execMult;
  const effectiveDef = defender.def * (1 - armorPierce);
  const mitigation = effectiveAtk / (effectiveAtk + effectiveDef * 0.9 + 12);
  const variance = 0.93 + rng() * 0.14;
  const raw = effectiveAtk * (0.55 + mitigation * 0.75) * (isCrit ? 1.75 : 1.0) * variance;

  return { damage: Math.max(4, Math.round(raw)), isCrit };
}

function applyDamageToUnit(unit: BattleUnit, dmg: number): { next: BattleUnit; absorbed: number } {
  const absorbed = Math.min(unit.shield, dmg);
  const remaining = dmg - absorbed;
  return {
    next: {
      ...unit,
      shield: Math.max(0, unit.shield - absorbed),
      hp: Math.max(0, unit.hp - remaining),
      ult: unit.hp > 0 ? Math.min(100, unit.ult + 14) : unit.ult,
    },
    absorbed,
  };
}

/** Computes balanced turn cooldown based on a skill's strength & combat effects! */
export function getSkillCooldown(skill: SkillDef): number {
  if (typeof skill.cooldown === 'number') {
    return Math.max(0, Math.round(skill.cooldown));
  }
  // Basic S1 skills (no MP / no ULT cost) always stay ready (0 CD) so heroes can always charge resources.
  if (skill.mpCost <= 0 && skill.ultCost <= 0) {
    return 0;
  }

  const dmgScore =
    (skill.dmgMultiplier ?? 0) * (skill.targetType === 'all_enemies' ? 1.35 : 1.0);
  const supportScore =
    (skill.healMultiplier ?? 0) * 1.15 +
    (skill.shieldMultiplier ?? 0) * 1.0 +
    (skill.reviveAllies ? 2.2 : 0) +
    (skill.teamMpRestore ?? 0) / 25 +
    (skill.buffAtkTurns ?? 0) * 0.45 +
    (skill.buffCritTurns ?? 0) * 0.35;
  const bonusScore =
    (skill.armorPierce ?? 0) * 1.2 +
    (skill.executeBonus ?? 0) * 1.0 +
    (skill.bonusCrit ?? 0) / 50 +
    (skill.lifestealRatio ?? 0) * 0.8;
  const powerScore = dmgScore + supportScore + bonusScore;

  if (skill.ultCost > 0) {
    if (powerScore >= 6.0) return 5;
    if (powerScore >= 4.2) return 4;
    return 3;
  }

  if (powerScore >= 3.45) return 3;
  if (powerScore >= 2.35) return 2;
  return 1;
}

export function getRemainingSkillCooldown(unit: BattleUnit, skillId: string): number {
  return Math.max(0, unit.skillCooldowns?.[skillId] ?? 0);
}

export function canUseSkill(unit: BattleUnit, skill: SkillDef): boolean {
  if (unit.hp <= 0) return false;
  if (getRemainingSkillCooldown(unit, skill.id) > 0) return false;
  if (skill.ultCost > 0 && unit.ult < skill.ultCost) return false;
  if (skill.mpCost > 0 && unit.mp < skill.mpCost) return false;
  return true;
}

export function executeAllySkill(
  battle: BattleState,
  skillId: string,
  rng: () => number = Math.random
): BattleState {
  if (battle.phase !== 'player_turn' || !battle.activeAllyId) return battle;

  const actor = battle.allies.find((a) => a.id === battle.activeAllyId && a.hp > 0);
  if (!actor || !actor.heroId) return battle;

  const heroDef = HERO_MAP[actor.heroId];
  if (!heroDef) return battle;

  const skill = heroDef.skills.find((s) => s.id === skillId) ?? heroDef.skills[0];
  if (!canUseSkill(actor, skill)) return battle;

  const nextAllies = battle.allies.map((a) => ({ ...a }));
  const nextEnemies = battle.enemies.map((e) => ({ ...e }));

  const actorIdx = nextAllies.findIndex((a) => a.id === actor.id);
  const updatedActor = nextAllies[actorIdx];

  updatedActor.mp = Math.min(
    updatedActor.maxMp,
    Math.max(0, updatedActor.mp - skill.mpCost + skill.mpGain)
  );
  updatedActor.ult = skill.ultCost > 0 ? 0 : Math.min(100, updatedActor.ult + skill.ultGain);

  const popups: BattleHitPopup[] = [];
  const targetIds: string[] = [];
  const sigBonus = updatedActor.signatureActive ? updatedActor.signatureBonus : undefined;
  const sigMult = sigBonus ? 1 + sigBonus.skillDmgPct / 100 : 1.0;
  let logText = `${actor.name} (SPD ${actor.spd}) ใช้ [${skill.name}]${sigBonus ? ` ✦[${sigBonus.title}]` : ''}`;
  let totalDmg = 0;

  if (
    skill.dmgMultiplier &&
    (skill.targetType === 'single_enemy' || skill.targetType === 'all_enemies')
  ) {
    const aliveEnemies = nextEnemies.filter((e) => e.hp > 0);
    const targets =
      skill.targetType === 'all_enemies'
        ? aliveEnemies
        : [aliveEnemies.find((e) => e.id === battle.selectedEnemyId) ?? aliveEnemies[0]].filter(
            Boolean
          );

    for (const target of targets) {
      const idx = nextEnemies.findIndex((e) => e.id === target.id);
      if (idx < 0) continue;
      const extraExec = sigBonus?.extraEffect === 'execute_nova' ? 0.35 : 0;
      const { damage, isCrit } = calcDamage(
        updatedActor,
        nextEnemies[idx],
        skill.dmgMultiplier * sigMult,
        (skill.bonusCrit ?? 0) + (sigBonus?.extraEffect === 'execute_nova' ? 15 : 0),
        skill.armorPierce ?? 0,
        (skill.executeBonus ?? 0) + extraExec,
        rng
      );
      const applied = applyDamageToUnit(nextEnemies[idx], damage);
      nextEnemies[idx] = applied.next;
      totalDmg += damage;
      targetIds.push(target.id);
      popups.push({
        unitId: target.id,
        text: isCrit ? `CRIT -${damage}!` : `-${damage}`,
        color: isCrit ? '#ffd166' : '#ffffff',
        isCrit,
      });

      // Signature Extra Effect: Burn Burst true bonus hit!
      if (sigBonus?.extraEffect === 'burn_burst' && nextEnemies[idx].hp > 0) {
        const burnDmg = Math.max(8, Math.round(damage * 0.25));
        const burnApplied = applyDamageToUnit(nextEnemies[idx], burnDmg);
        nextEnemies[idx] = burnApplied.next;
        totalDmg += burnDmg;
        popups.push({
          unitId: target.id,
          text: `✦ -${burnDmg}`,
          color: sigBonus.vfxColor,
          isCrit: true,
        });
      }
    }
    logText += ` ดาเมจ ${totalDmg}!`;

    const totalLifesteal =
      (skill.lifestealRatio ?? 0) + (sigBonus?.extraEffect === 'lifesteal' ? 0.22 : 0);
    if (totalLifesteal > 0 && totalDmg > 0) {
      const steal = Math.round(totalDmg * totalLifesteal);
      updatedActor.hp = Math.min(updatedActor.maxHp, updatedActor.hp + steal);
      popups.push({ unitId: updatedActor.id, text: `+${steal} ดูดเลือด`, color: '#56e39f' });
    }

    // Signature Extra Effect: Storm Chain splash + MP restore!
    if (sigBonus?.extraEffect === 'storm_chain') {
      const chainDmg = Math.max(10, Math.round(updatedActor.atk * 0.65));
      for (let idx = 0; idx < nextEnemies.length; idx += 1) {
        if (nextEnemies[idx].hp <= 0) continue;
        const chained = applyDamageToUnit(nextEnemies[idx], chainDmg);
        nextEnemies[idx] = chained.next;
        totalDmg += chainDmg;
        if (!targetIds.includes(nextEnemies[idx].id)) targetIds.push(nextEnemies[idx].id);
        popups.push({ unitId: nextEnemies[idx].id, text: `✦สายฟ้า -${chainDmg}`, color: sigBonus.vfxColor });
      }
      updatedActor.mp = Math.min(updatedActor.maxMp, updatedActor.mp + 12);
      popups.push({ unitId: updatedActor.id, text: '+12 MP', color: '#38bdf8' });
    }
  }

  // Signature Extra Effect: Shield Wave grants protective aura shield to all allies!
  if (sigBonus?.extraEffect === 'shield_wave') {
    const waveShield = Math.max(15, Math.round(updatedActor.atk * 0.55));
    for (const ally of nextAllies) {
      if (ally.hp <= 0) continue;
      ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + waveShield);
      popups.push({ unitId: ally.id, text: `✦+${waveShield} โล่`, color: sigBonus.vfxColor });
    }
  }

  if (
    skill.healMultiplier ||
    skill.shieldMultiplier ||
    skill.buffAtkTurns ||
    skill.buffCritTurns ||
    skill.reviveAllies ||
    skill.teamMpRestore
  ) {
    for (let idx = 0; idx < nextAllies.length; idx += 1) {
      const ally = nextAllies[idx];
      if (ally.hp <= 0) {
        if (skill.reviveAllies) {
          const revHp = Math.round(ally.maxHp * 0.65);
          ally.hp = revHp;
          ally.actionGauge = 0;
          popups.push({ unitId: ally.id, text: `ชุบชีวิต! +${revHp}`, color: '#ffe066' });
          if (!targetIds.includes(ally.id)) targetIds.push(ally.id);
        } else {
          continue;
        }
      }
      if (skill.healMultiplier) {
        const healAmt = Math.round(updatedActor.atk * skill.healMultiplier * sigMult);
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        popups.push({ unitId: ally.id, text: `+${healAmt} HP`, color: '#56e39f' });
      }
      if (skill.shieldMultiplier) {
        const shieldAmt = Math.round(updatedActor.atk * skill.shieldMultiplier * sigMult);
        ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + shieldAmt);
        popups.push({ unitId: ally.id, text: `+${shieldAmt} โล่`, color: '#67e8f9' });
      }
      if (skill.teamMpRestore) {
        ally.mp = Math.min(ally.maxMp, ally.mp + skill.teamMpRestore);
        popups.push({ unitId: ally.id, text: `+${skill.teamMpRestore} MP`, color: '#38bdf8' });
      }
      if (skill.buffAtkTurns) {
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, skill.buffAtkTurns);
        popups.push({ unitId: ally.id, text: 'ATK+30%', color: '#ffd166' });
      }
      if (skill.buffCritTurns) {
        ally.critBuffTurns = Math.max(ally.critBuffTurns, skill.buffCritTurns);
      }
      if (!targetIds.includes(ally.id)) targetIds.push(ally.id);
    }
    if (!skill.dmgMultiplier) logText += ' เสริมพลังทั้งทีม!';
  }

  if (updatedActor.atkBuffTurns > 0) updatedActor.atkBuffTurns -= 1;
  if (updatedActor.critBuffTurns > 0) updatedActor.critBuffTurns -= 1;

  // Tick existing skill cooldowns down by 1 turn for this hero, then apply the used skill's cooldown!
  const nextCooldowns: Record<string, number> = {};
  for (const [k, v] of Object.entries(updatedActor.skillCooldowns ?? {})) {
    if (v > 1) nextCooldowns[k] = v - 1;
  }
  const usedCooldown = getSkillCooldown(skill);
  if (usedCooldown > 0) {
    nextCooldowns[skill.id] = usedCooldown;
  }
  updatedActor.skillCooldowns = nextCooldowns;

  actionSeqCounter += 1;
  const skillIdx = heroDef.skills.findIndex((s) => s.id === skill.id);
  const skillTier: 's1' | 's2' | 's3' | 'ult' =
    skill.ultCost > 0 ? 'ult' : skillIdx === 2 ? 's3' : skillIdx === 1 ? 's2' : 's1';
  // Epic Seven style: Every hero's Ultimate plays an S3 Anime Cut-In (with deluxe aura for Epic+/Secret/Signature!)
  const isBigUltCutIn = skill.ultCost > 0;
  const lastAction = {
    seq: actionSeqCounter,
    actorId: actor.id,
    actorHeroId: actor.heroId,
    actorVisualTier: actor.visualTier ?? 0,
    actorSide: 'ally' as const,
    targetIds,
    vfxType: skill.vfxType,
    accentColor: sigBonus ? sigBonus.vfxColor : skill.accentColor,
    skillName: skill.name,
    skillTier,
    isBigUltCutIn,
    isSignatureBurst: Boolean(sigBonus),
    signatureWeaponName: updatedActor.signatureWeaponName,
    signatureVfxColor: sigBonus?.vfxColor,
    ultCatchphrase: isBigUltCutIn ? heroDef.ultCatchphrase : undefined,
    popups,
  };

  const remainingEnemies = nextEnemies.filter((e) => e.hp > 0);
  const nextSelectedEnemy =
    remainingEnemies.find((e) => e.id === battle.selectedEnemyId)?.id ??
    remainingEnemies[0]?.id ??
    null;

  // Advance Speed Queue to the next fastest unit (ally OR enemy!)
  const nextQ = advanceSpeedQueue(nextAllies, nextEnemies, battle.turnNumber);

  return {
    ...battle,
    allies: nextAllies,
    enemies: nextEnemies,
    turnNumber: nextQ.nextTurnNumber,
    phase: nextQ.phase,
    activeAllyId: nextQ.activeAllyId,
    activeEnemyId: nextQ.activeEnemyId,
    turnOrderPreview: nextQ.turnOrderPreview,
    selectedEnemyId: nextSelectedEnemy,
    logs: [
      nextQ.phase === 'victory' ? `ชัยชนะ! ${logText}` : logText,
      ...battle.logs,
    ].slice(0, 6),
    lastAction,
  };
}

export function executeNextEnemyTurn(
  battle: BattleState,
  rng: () => number = Math.random
): BattleState {
  if (battle.phase !== 'enemy_turn' || !battle.activeEnemyId) return battle;

  const nextAllies = battle.allies.map((a) => ({ ...a }));
  const nextEnemies = battle.enemies.map((e) => ({ ...e }));

  const enemy = nextEnemies.find((e) => e.id === battle.activeEnemyId && e.hp > 0);
  if (!enemy) {
    const nextQ = advanceSpeedQueue(nextAllies, nextEnemies, battle.turnNumber);
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      turnNumber: nextQ.nextTurnNumber,
      phase: nextQ.phase,
      activeAllyId: nextQ.activeAllyId,
      activeEnemyId: nextQ.activeEnemyId,
      turnOrderPreview: nextQ.turnOrderPreview,
    };
  }

  const intent = enemy.intent ?? { type: 'single', label: 'โจมตี', multiplier: 1.0 };
  const aliveAllies = nextAllies.filter((a) => a.hp > 0);
  if (aliveAllies.length === 0) {
    return { ...battle, phase: 'defeat', activeAllyId: null, activeEnemyId: null };
  }

  let targets: BattleUnit[] = [];
  if (intent.type === 'aoe') {
    targets = aliveAllies;
  } else {
    const weights = aliveAllies.map((a) => {
      const role = a.heroId ? HERO_MAP[a.heroId]?.role : undefined;
      return role === 'tank' ? 2.4 : 1.0;
    });
    const totalW = weights.reduce((s, w) => s + w, 0);
    let cursor = rng() * totalW;
    let picked = aliveAllies[0];
    for (let i = 0; i < aliveAllies.length; i += 1) {
      cursor -= weights[i];
      if (cursor <= 0) {
        picked = aliveAllies[i];
        break;
      }
    }
    targets = [picked];
  }

  const popups: BattleHitPopup[] = [];
  const targetIds: string[] = [];
  let totalDmg = 0;

  for (const target of targets) {
    const idx = nextAllies.findIndex((a) => a.id === target.id);
    if (idx < 0) continue;
    const { damage, isCrit } = calcDamage(enemy, nextAllies[idx], intent.multiplier, 0, 0, 0, rng);
    const applied = applyDamageToUnit(nextAllies[idx], damage);
    nextAllies[idx] = applied.next;
    totalDmg += damage;
    targetIds.push(target.id);
    popups.push({
      unitId: target.id,
      text:
        applied.absorbed >= damage
          ? `ป้องกัน! (${damage})`
          : isCrit
            ? `CRIT -${damage}!`
            : `-${damage}`,
      color: applied.absorbed >= damage ? '#67e8f9' : '#ff6b81',
      isCrit,
    });
  }

  // Pick next intent for this enemy
  enemy.intent = pickEnemyIntent(enemy, battle.turnNumber + 1, rng);

  actionSeqCounter += 1;
  const lastAction = {
    seq: actionSeqCounter,
    actorId: enemy.id,
    actorSide: 'enemy' as const,
    targetIds,
    vfxType: intent.type === 'aoe' ? ('enemy_aoe' as const) : ('enemy_hit' as const),
    accentColor: enemy.monsterDef?.palette.accent ?? '#ff4d6d',
    skillName: intent.label,
    popups,
  };

  const logText = `${enemy.name} (SPD ${enemy.spd}) ${intent.label} (${totalDmg} ดาเมจ)!`;
  const nextQ = advanceSpeedQueue(nextAllies, nextEnemies, battle.turnNumber);

  return {
    ...battle,
    allies: nextAllies,
    enemies: nextEnemies,
    turnNumber: nextQ.nextTurnNumber,
    phase: nextQ.phase,
    activeAllyId: nextQ.activeAllyId,
    activeEnemyId: nextQ.activeEnemyId,
    turnOrderPreview: nextQ.turnOrderPreview,
    logs: [
      nextQ.phase === 'defeat'
        ? 'ทีมพ่ายแพ้! ลองใส่รูนเพิ่ม SPD, อัปเวล หรือตีบวกอาวุธแล้วแก้มือใหม่'
        : logText,
      ...battle.logs,
    ].slice(0, 6),
    lastAction,
  };
}

export function pickAutoSkillId(battle: BattleState): string | null {
  if (battle.phase !== 'player_turn' || !battle.activeAllyId) return null;
  const actor = battle.allies.find((a) => a.id === battle.activeAllyId && a.hp > 0);
  if (!actor || !actor.heroId) return null;
  const heroDef = HERO_MAP[actor.heroId];
  if (!heroDef) return null;

  const skills = heroDef.skills;
  if (canUseSkill(actor, skills[3])) return skills[3].id;
  const needsHeal = battle.allies.some((a) => a.hp <= 0 || a.hp < a.maxHp * 0.65);
  const healSkill = skills.find((s) => (s.healMultiplier || s.reviveAllies) && s.ultCost === 0);
  if (needsHeal && healSkill && canUseSkill(actor, healSkill)) return healSkill.id;
  const mpSkills = skills.filter((s) => s.mpCost > 0 && canUseSkill(actor, s));
  if (mpSkills.length > 0) return mpSkills[mpSkills.length - 1].id;
  return skills[0].id;
}

export function applyBattleVictoryRewards(
  state: SaveState,
  battle: BattleState,
  rng: () => number = Math.random
): { nextState: SaveState; rewards: BattleRewardSummary } {
  const synced = ensureCurrentMonth(state);
  const { partyLuck } = computeActiveTeamPower(synced);
  const luckMult = 1 + Math.min(0.6, partyLuck * 0.006);

  let coins = 0;
  let gems = 0;
  let tickets = 0;
  let sweepTickets = 0;
  let expPotions = 0;
  let ascensionShards = 0;
  let forgeStones = 0;
  let unlockedNewZone: string | undefined;
  let newTowerRecord: number | undefined;
  let guaranteedGearRarity: 'rare' | 'epic' | 'legendary' | 'mythic' | undefined;
  let runeDropCount = 0;
  let runeDropRarity: 'rare' | 'epic' | 'legendary' | 'mythic' = 'rare';

  const defeatedBoss = battle.enemies.some((e) => e.isBoss);
  let nextState: SaveState = {
    ...synced,
    totalBattlesWon: synced.totalBattlesWon + 1,
    totalBossesDefeated: synced.totalBossesDefeated + (defeatedBoss ? 1 : 0),
    questCounters: {
      ...synced.questCounters,
      dungeonsCleared: synced.questCounters.dungeonsCleared + (battle.mode === 'dungeon' ? 1 : 0),
    },
    monthly: {
      ...synced.monthly,
      battlesWon: synced.monthly.battlesWon + 1,
      bossesDefeated: synced.monthly.bossesDefeated + (defeatedBoss ? 1 : 0),
    },
  };

  if (battle.mode === 'campaign') {
    const diff: CampaignDifficulty = battle.campaignDifficulty ?? 'normal';
    const diffMeta = CAMPAIGN_DIFFICULTY_META[diff];
    const rMult = diffMeta.rewardMult;
    const isZoneBoss = battle.stageIndex === STAGES_PER_ZONE - 1;
    const isMiniBoss = battle.stageIndex === 2;
    coins = Math.round(
      (55 + battle.zoneIndex * 38 + battle.stageIndex * 14 + (isZoneBoss ? 110 : isMiniBoss ? 50 : 0)) *
        luckMult *
        rMult
    );
    gems = Math.round((60 + battle.zoneIndex * 20 + (isZoneBoss ? 180 : isMiniBoss ? 80 : 0)) * rMult);
    const diffExtraTickets = diff === 'hell' ? (isZoneBoss ? 2 : 1) : diff === 'hard' && isZoneBoss ? 1 : 0;
    tickets = (isZoneBoss ? 2 : isMiniBoss ? 1 : rng() < 0.25 ? 1 : 0) + diffExtraTickets;
    expPotions = Math.round((3 + battle.zoneIndex * 2 + (isZoneBoss ? 6 : isMiniBoss ? 3 : 0)) * rMult);
    ascensionShards = Math.round((1 + battle.zoneIndex + (isZoneBoss ? 4 : isMiniBoss ? 2 : 0)) * rMult);
    forgeStones = Math.round((3 + battle.zoneIndex * 2 + (isZoneBoss ? 6 : isMiniBoss ? 3 : 0)) * rMult);
    sweepTickets =
      (isZoneBoss ? 2 : isMiniBoss ? 1 : rng() < 0.35 ? 1 : 0) +
      (diff === 'hell' ? 2 : diff === 'hard' ? 1 : 0);

    if (isZoneBoss || (diff !== 'normal' && isMiniBoss)) {
      runeDropCount = diff === 'hell' ? 2 : 1;
      runeDropRarity =
        diff === 'hell'
          ? battle.zoneIndex >= 4
            ? 'mythic'
            : 'legendary'
          : diff === 'hard'
            ? battle.zoneIndex >= 4
              ? 'legendary'
              : 'epic'
            : battle.zoneIndex >= 5
              ? 'legendary'
              : battle.zoneIndex >= 2
                ? 'epic'
                : 'rare';
    }

    const baseDiffMap = nextState.campaignProgressByDiff ?? {
      normal: {
        zone: synced.campaignZone,
        stage: synced.campaignStage,
        highestZoneUnlocked: synced.highestZoneUnlocked,
      },
      hard: { zone: 0, stage: 0, highestZoneUnlocked: 0 },
      hell: { zone: 0, stage: 0, highestZoneUnlocked: 0 },
    };
    const curProg = baseDiffMap[diff] ?? { zone: 0, stage: 0, highestZoneUnlocked: 0 };

    if (battle.zoneIndex === curProg.zone && battle.stageIndex === curProg.stage) {
      let nextZone = curProg.zone;
      let nextStage = curProg.stage;
      let nextHighest = curProg.highestZoneUnlocked;
      if (isZoneBoss) {
        nextZone = curProg.zone + 1;
        nextStage = 0;
        if (nextZone > nextHighest) {
          nextHighest = nextZone;
          unlockedNewZone = `${resolveEncounterInfo(nextZone, 0).displayZoneName}${
            diff === 'normal' ? '' : ` (${diffMeta.label})`
          }`;
        }
      } else {
        nextStage = curProg.stage + 1;
      }

      nextState.campaignProgressByDiff = {
        ...baseDiffMap,
        [diff]: { zone: nextZone, stage: nextStage, highestZoneUnlocked: nextHighest },
      };

      if (diff === 'normal') {
        nextState.campaignZone = nextZone;
        nextState.campaignStage = nextStage;
        nextState.highestZoneUnlocked = nextHighest;
      }
    }
  } else if (battle.mode === 'event') {
    const eIdx = battle.eventStageIndex ?? 0;
    const eStage = FEATURED_EVENT_STAGES[eIdx] ?? FEATURED_EVENT_STAGES[0];
    const isFirstClear = !nextState.featuredEvent.clearedStageIndices.includes(eIdx);

    coins = Math.round((120 + eIdx * 80) * luckMult);
    gems = isFirstClear ? eStage.firstClearGems : Math.round(eStage.firstClearGems * 0.2);
    tickets = isFirstClear ? eStage.firstClearTickets : rng() < 0.25 ? 1 : 0;
    expPotions = eStage.repeatPotions;
    ascensionShards = 2 + eIdx * 2;
    forgeStones = eStage.repeatForgeStones;
    if (eStage.runeDropRarity) {
      runeDropCount = 1;
      runeDropRarity = eStage.runeDropRarity;
    }

    if (isFirstClear) {
      nextState.featuredEvent = {
        ...nextState.featuredEvent,
        clearedStageIndices: [...nextState.featuredEvent.clearedStageIndices, eIdx],
      };
    }
  } else if (battle.mode === 'monthly') {
    const mIdx = battle.monthlyStageIndex ?? 0;
    const mStage = MONTHLY_EVENT_STAGES[mIdx] ?? MONTHLY_EVENT_STAGES[0];
    const isFirstClear = !nextState.monthly.clearedStageIndices.includes(mIdx);

    coins = Math.round(mStage.repeatCoins * luckMult);
    gems = isFirstClear ? mStage.firstClearGems : Math.round(mStage.firstClearGems * 0.25);
    tickets = isFirstClear ? mStage.firstClearTickets : rng() < 0.2 ? 1 : 0;
    expPotions = mStage.repeatPotions;
    ascensionShards = mStage.repeatShards;
    forgeStones = mStage.repeatForgeStones;
    guaranteedGearRarity = isFirstClear ? mStage.guaranteedGearRarity : undefined;
    if (mIdx >= 2) {
      runeDropCount = 1;
      runeDropRarity = mIdx >= 4 ? 'mythic' : mIdx >= 3 ? 'legendary' : 'epic';
    }

    if (isFirstClear) {
      nextState.monthly = {
        ...nextState.monthly,
        clearedStageIndices: [...nextState.monthly.clearedStageIndices, mIdx],
      };
    }
  } else if (battle.mode === 'dungeon') {
    const dungeon = DUNGEONS.find((d) => d.id === battle.dungeonId) ?? DUNGEONS[0];
    const tierDef =
      dungeon.tiers.find((t) => t.tier === (battle.dungeonTier ?? 1)) ?? dungeon.tiers[0];
    const prevCleared = nextState.clearedDungeonTiers?.[dungeon.id] ?? [];
    const isFirstClearTier = !prevCleared.includes(tierDef.tier);

    coins = Math.round(tierDef.rewardCoins * luckMult);
    gems = tierDef.rewardGems;
    expPotions = tierDef.rewardPotions;
    ascensionShards = tierDef.rewardShards;
    forgeStones = tierDef.rewardForgeStones;
    tickets = rng() * 100 < tierDef.ticketChancePct + partyLuck * 0.3 ? 1 : 0;
    sweepTickets =
      (isFirstClearTier ? 2 : 0) +
      (rng() * 100 < tierDef.sweepTicketChancePct + partyLuck * 0.25 ? 1 : 0);
    guaranteedGearRarity = tierDef.gearDropRarity;
    if (tierDef.runeDropCount && tierDef.runeDropRarity) {
      runeDropCount = tierDef.runeDropCount;
      runeDropRarity = tierDef.runeDropRarity;
    }

    if (isFirstClearTier) {
      nextState.clearedDungeonTiers = {
        ...(nextState.clearedDungeonTiers ?? {}),
        [dungeon.id]: [...prevCleared, tierDef.tier].sort((a, b) => a - b),
      };
    }
  } else {
    const floor = battle.towerFloor ?? 1;
    const preview = getTowerFloorPreview(floor);
    coins = Math.round(preview.rewardCoins * luckMult);
    gems = preview.rewardGems;
    tickets = preview.rewardTickets;
    sweepTickets = preview.isBossFloor ? 2 : rng() < 0.4 ? 1 : 0;
    expPotions = preview.rewardPotions;
    ascensionShards = preview.rewardShards;
    forgeStones = preview.rewardForgeStones;
    guaranteedGearRarity = preview.guaranteedGearRarity;
    if (preview.isBossFloor) {
      runeDropCount = 1;
      runeDropRarity = floor >= 20 ? 'mythic' : floor >= 10 ? 'legendary' : 'epic';
    }
    if (floor > nextState.highestTowerFloor) {
      nextState.highestTowerFloor = floor;
      newTowerRecord = floor;
    }
  }

  // Generate Farm-Only Runes!
  const droppedRunes: OwnedRune[] = [];
  const nextRunes = { ...(nextState.ownedRunes ?? {}) };
  for (let i = 0; i < runeDropCount; i += 1) {
    // 22% lucky upgrade to Mythic on Legendary drops!
    const actualRarity =
      runeDropRarity === 'legendary' && rng() < 0.22 ? 'mythic' : runeDropRarity;
    const rune = generateFarmedRune(actualRarity, rng);
    nextRunes[rune.id] = rune;
    droppedRunes.push(rune);
  }

  nextState = {
    ...nextState,
    coins: nextState.coins + coins,
    gems: nextState.gems + gems,
    tickets: nextState.tickets + tickets,
    materials: {
      expPotions: nextState.materials.expPotions + expPotions,
      ascensionShards: nextState.materials.ascensionShards + ascensionShards,
      forgeStones: nextState.materials.forgeStones + forgeStones,
      sweepTickets: (nextState.materials.sweepTickets ?? 0) + sweepTickets,
    },
    ownedRunes: nextRunes,
    updatedAtMs: Date.now(),
  };

  let droppedItem: BattleRewardSummary['droppedItem'];
  if (guaranteedGearRarity) {
    const pool = GEAR_ITEMS.filter((i) => i.rarity === guaranteedGearRarity);
    const picked = pool[Math.floor(rng() * pool.length)] ?? GEAR_ITEMS[0];
    const granted = grantItemToInventory(nextState, picked, rng);
    nextState = granted.nextState;
    droppedItem = { item: picked, isNew: granted.isNew };
  }

  return {
    nextState,
    rewards: {
      coins,
      gems,
      tickets,
      sweepTickets: sweepTickets > 0 ? sweepTickets : undefined,
      expPotions,
      ascensionShards,
      forgeStones,
      unlockedNewZone,
      newTowerRecord,
      droppedItem,
      droppedRunes: droppedRunes.length > 0 ? droppedRunes : undefined,
    },
  };
}

/**
 * Instant Sweep (กวาดล้างด่านด้วยตั๋ว) for already-cleared Dungeon tiers!
 * Consumes `runs` Sweep Tickets and awards full loot immediately without playing the battle.
 */
export function sweepDungeonStage(
  state: SaveState,
  dungeonId: DungeonId,
  tier: DungeonTier,
  runs: 1 | 5 | 10 = 1,
  rng: () => number = Math.random
): { nextState: SaveState; summary: DungeonSweepSummary } | null {
  const synced = ensureCurrentMonth(state);
  const clearedTiers = synced.clearedDungeonTiers?.[dungeonId] ?? [];
  if (!clearedTiers.includes(tier)) return null;

  const availableTickets = synced.materials.sweepTickets ?? 0;
  if (availableTickets < runs) return null;

  const dungeon = DUNGEONS.find((d) => d.id === dungeonId);
  const tierDef = dungeon?.tiers.find((t) => t.tier === tier);
  if (!dungeon || !tierDef) return null;

  const { partyLuck } = computeActiveTeamPower(synced);
  const luckMult = 1 + Math.min(0.6, partyLuck * 0.006);

  let totalCoins = 0;
  let totalGems = 0;
  let totalTickets = 0;
  let totalPotions = 0;
  let totalShards = 0;
  let totalForgeStones = 0;
  const droppedItems: Array<{ item: (typeof GEAR_ITEMS)[number]; isNew: boolean }> = [];
  const droppedRunes: OwnedRune[] = [];

  let workingState: SaveState = {
    ...synced,
    materials: {
      ...synced.materials,
      sweepTickets: availableTickets - runs,
    },
    ownedRunes: { ...(synced.ownedRunes ?? {}) },
  };

  for (let r = 0; r < runs; r += 1) {
    totalCoins += Math.round(tierDef.rewardCoins * luckMult);
    totalGems += tierDef.rewardGems;
    totalPotions += tierDef.rewardPotions;
    totalShards += tierDef.rewardShards;
    totalForgeStones += tierDef.rewardForgeStones;
    if (rng() * 100 < tierDef.ticketChancePct + partyLuck * 0.3) {
      totalTickets += 1;
    }

    if (tierDef.gearDropRarity) {
      const pool = GEAR_ITEMS.filter((i) => i.rarity === tierDef.gearDropRarity);
      const picked = pool[Math.floor(rng() * pool.length)] ?? GEAR_ITEMS[0];
      const granted = grantItemToInventory(workingState, picked, rng);
      workingState = granted.nextState;
      droppedItems.push({ item: picked, isNew: granted.isNew });
    }

    if (tierDef.runeDropCount && tierDef.runeDropRarity) {
      for (let k = 0; k < tierDef.runeDropCount; k += 1) {
        const actualRarity =
          tierDef.runeDropRarity === 'legendary' && rng() < 0.22
            ? 'mythic'
            : tierDef.runeDropRarity;
        const rune = generateFarmedRune(actualRarity, rng);
        workingState.ownedRunes[rune.id] = rune;
        droppedRunes.push(rune);
      }
    }
  }

  const nextState: SaveState = {
    ...workingState,
    coins: workingState.coins + totalCoins,
    gems: workingState.gems + totalGems,
    tickets: workingState.tickets + totalTickets,
    materials: {
      ...workingState.materials,
      expPotions: workingState.materials.expPotions + totalPotions,
      ascensionShards: workingState.materials.ascensionShards + totalShards,
      forgeStones: workingState.materials.forgeStones + totalForgeStones,
    },
    totalBattlesWon: workingState.totalBattlesWon + runs,
    questCounters: {
      ...workingState.questCounters,
      dungeonsCleared: workingState.questCounters.dungeonsCleared + runs,
    },
    monthly: {
      ...workingState.monthly,
      battlesWon: workingState.monthly.battlesWon + runs,
    },
    updatedAtMs: Date.now(),
  };

  return {
    nextState,
    summary: {
      dungeonId,
      dungeonName: dungeon.name,
      tier,
      tierLabel: tierDef.label,
      runs,
      coins: totalCoins,
      gems: totalGems,
      tickets: totalTickets,
      expPotions: totalPotions,
      ascensionShards: totalShards,
      forgeStones: totalForgeStones,
      droppedItems,
      droppedRunes,
    },
  };
}
