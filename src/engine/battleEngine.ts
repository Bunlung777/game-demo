import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import { GEAR_ITEMS, HERO_CLASS_META } from '../data/items';
import { HERO_SKILLS, TOWER_DUNGEON_BG_ASSET, ZONE_BG_ASSETS } from '../data/skills';
import { resolveEncounterInfo, ZONES } from '../data/zones';
import {
  addPartyExp,
  computePartyStats,
  grantItemToInventory,
  PARTY_CLASSES,
} from './gameEngine';
import type {
  BattleHitPopup,
  BattleMode,
  BattleRewardSummary,
  BattleState,
  BattleUnit,
  DungeonId,
  EnemyIntent,
  MonsterDef,
  SaveState,
  SkillDef,
} from '../types/game';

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
  nameSuffix = '',
  rng: () => number = Math.random
): BattleUnit {
  const maxHp = Math.max(40, Math.round(monster.baseHp * 7.5 * hpMult));
  const atk = Math.max(12, Math.round((14 + Math.sqrt(monster.baseHp) * 3.4) * atkMult));
  const def = Math.round(atk * 0.28);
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
    spd: monster.isBoss ? 15 : 13,
    atkBuffTurns: 0,
    critBuffTurns: 0,
  };
  unit.intent = pickEnemyIntent(unit, 1, rng);
  return unit;
}

function buildAllyParty(state: SaveState): BattleUnit[] {
  const stats = computePartyStats(state);
  return PARTY_CLASSES.map((cls, idx) => {
    const s = stats.heroes[cls];
    return {
      id: `ally_${cls}`,
      side: 'ally',
      slotIndex: idx,
      name: HERO_CLASS_META[cls].name,
      heroClass: cls,
      maxHp: s.maxHp,
      hp: s.maxHp,
      shield: 0,
      maxMp: 100,
      mp: 40, // Start with enough MP to cast a skill immediately!
      ult: 25,
      atk: s.atk,
      def: s.def,
      crit: s.crit,
      spd: s.spd,
      atkBuffTurns: 0,
      critBuffTurns: 0,
    };
  });
}

export function createBattle(
  state: SaveState,
  opts: {
    mode: BattleMode;
    zoneIndex?: number;
    stageIndex?: number;
    dungeonId?: DungeonId;
    dungeonTier?: 1 | 2 | 3;
    towerFloor?: number;
  },
  rng: () => number = Math.random
): BattleState {
  const allies = buildAllyParty(state);
  let enemies: BattleUnit[] = [];
  let title = '';
  let subtitle = '';
  let bgAsset = ZONE_BG_ASSETS[0];
  let zoneIndex = opts.zoneIndex ?? state.campaignZone;
  let stageIndex = opts.stageIndex ?? state.campaignStage;

  if (opts.mode === 'campaign') {
    const info = resolveEncounterInfo(zoneIndex, stageIndex);
    bgAsset = ZONE_BG_ASSETS[zoneIndex % ZONE_BG_ASSETS.length];
    title = `ด่าน ${info.stageCode} · ${info.displayZoneName}`;
    subtitle = info.monster.isBoss
      ? `ศึกบอสประจำโซน: ${info.displayMonsterName}`
      : `กองกำลังศัตรูประจำด่าน`;

    const zoneMonsters = info.zoneDef.monsters;
    const cycleScale = info.endlessCycle === 0 ? 1 : Math.pow(1.65, info.endlessCycle);

    if (info.monster.isBoss) {
      // Boss + 2 escort minions!
      enemies = [
        buildEnemyUnit(zoneMonsters[0], 0, 0.72 * cycleScale, 0.85 * cycleScale, '', rng),
        buildEnemyUnit(info.monster, 1, 1.05 * cycleScale, 1.05 * cycleScale, '', rng),
        buildEnemyUnit(zoneMonsters[1], 2, 0.72 * cycleScale, 0.85 * cycleScale, '', rng),
      ];
    } else {
      // 2-3 enemy team!
      const second = zoneMonsters[(stageIndex + 1) % 3];
      enemies = [
        buildEnemyUnit(info.monster, 0, 0.85 * cycleScale, 0.9 * cycleScale, ' A', rng),
        buildEnemyUnit(second, 1, 0.9 * cycleScale, 0.95 * cycleScale, '', rng),
      ];
      if (stageIndex >= 1) {
        enemies.push(
          buildEnemyUnit(info.monster, 2, 0.8 * cycleScale, 0.85 * cycleScale, ' B', rng)
        );
      }
    }
  } else if (opts.mode === 'dungeon') {
    const dungeon = DUNGEONS.find((d) => d.id === opts.dungeonId) ?? DUNGEONS[0];
    const tierDef = dungeon.tiers.find((t) => t.tier === (opts.dungeonTier ?? 1)) ?? dungeon.tiers[0];
    zoneIndex = dungeon.zoneVisualIndex;
    stageIndex = tierDef.tier;
    bgAsset =
      dungeon.id === 'gem_vault'
        ? ZONE_BG_ASSETS[1]
        : dungeon.id === 'gold_mine'
          ? TOWER_DUNGEON_BG_ASSET
          : ZONE_BG_ASSETS[4];
    title = `${dungeon.name} · ${tierDef.label}`;
    subtitle = dungeon.rewardTag;

    const zMonsters = ZONES[dungeon.zoneVisualIndex % ZONES.length].monsters;
    enemies = [
      buildEnemyUnit(zMonsters[0], 0, 0.85 * tierDef.hpScale, 0.85 * tierDef.atkScale, '', rng),
      buildEnemyUnit(zMonsters[3], 1, 0.95 * tierDef.hpScale, 0.95 * tierDef.atkScale, '', rng),
      buildEnemyUnit(zMonsters[2], 2, 0.85 * tierDef.hpScale, 0.85 * tierDef.atkScale, '', rng),
    ];
  } else {
    // Challenge Tower!
    const floor = Math.max(1, opts.towerFloor ?? state.highestTowerFloor + 1);
    const preview = getTowerFloorPreview(floor);
    const zIdx = (floor - 1) % ZONES.length;
    const zMonsters = ZONES[zIdx].monsters;
    const hpScale = 0.85 * Math.pow(1.13, floor - 1);
    const atkScale = 0.85 * Math.pow(1.09, floor - 1);

    zoneIndex = zIdx;
    stageIndex = preview.isBossFloor ? 3 : (floor - 1) % 3;
    bgAsset = preview.isBossFloor ? ZONE_BG_ASSETS[zIdx] : TOWER_DUNGEON_BG_ASSET;
    title = `หอคอยท้าทาย ชั้น ${floor}`;
    subtitle = preview.isBossFloor
      ? 'ชั้นบอส Milestone! ชนะรับเพชร+ตั๋ว+อุปกรณ์แรร์'
      : 'เอาชนะทีมศัตรูเพื่อไต่สู่ชั้นถัดไป';

    if (preview.isBossFloor) {
      enemies = [
        buildEnemyUnit(zMonsters[1], 0, 0.8 * hpScale, 0.85 * atkScale, '', rng),
        buildEnemyUnit(zMonsters[3], 1, 1.25 * hpScale, 1.05 * atkScale, ` (ชั้น ${floor})`, rng),
        buildEnemyUnit(zMonsters[2], 2, 0.8 * hpScale, 0.85 * atkScale, '', rng),
      ];
    } else {
      enemies = [
        buildEnemyUnit(zMonsters[0], 0, 0.85 * hpScale, 0.85 * atkScale, '', rng),
        buildEnemyUnit(zMonsters[1], 1, 0.95 * hpScale, 0.9 * atkScale, '', rng),
        buildEnemyUnit(zMonsters[2], 2, 0.85 * hpScale, 0.85 * atkScale, '', rng),
      ];
    }
  }

  return {
    mode: opts.mode,
    title,
    subtitle,
    bgAsset,
    zoneIndex,
    stageIndex,
    dungeonId: opts.dungeonId,
    dungeonTier: opts.dungeonTier,
    towerFloor: opts.towerFloor,
    allies,
    enemies,
    turnNumber: 1,
    phase: 'player_turn',
    activeAllyId: allies[0]?.id ?? null,
    actedAllyIds: [],
    pendingEnemyIds: [],
    selectedEnemyId: enemies.find((e) => e.isBoss)?.id ?? enemies[0]?.id ?? null,
    logs: [`เริ่มการต่อสู้: ${title}! เลือกเป้าหมายและสกิลให้ ${allies[0]?.name}`],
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
      ult: unit.hp > 0 ? Math.min(100, unit.ult + 12) : unit.ult,
    },
    absorbed,
  };
}

export function canUseSkill(unit: BattleUnit, skill: SkillDef): boolean {
  if (unit.hp <= 0) return false;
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
  if (!actor || !actor.heroClass) return battle;

  const skills = HERO_SKILLS[actor.heroClass];
  const skill = skills.find((s) => s.id === skillId) ?? skills[0];
  if (!canUseSkill(actor, skill)) return battle;

  let nextAllies = battle.allies.map((a) => ({ ...a }));
  let nextEnemies = battle.enemies.map((e) => ({ ...e }));

  const actorIdx = nextAllies.findIndex((a) => a.id === actor.id);
  const updatedActor = nextAllies[actorIdx];

  // Spend & gain MP / ULT
  updatedActor.mp = Math.min(
    updatedActor.maxMp,
    Math.max(0, updatedActor.mp - skill.mpCost + skill.mpGain)
  );
  updatedActor.ult =
    skill.ultCost > 0
      ? 0
      : Math.min(100, updatedActor.ult + skill.ultGain);

  const popups: BattleHitPopup[] = [];
  const targetIds: string[] = [];
  let logText = `${actor.name} ใช้ [${skill.name}]`;

  // Damage targets
  if (skill.dmgMultiplier && (skill.targetType === 'single_enemy' || skill.targetType === 'all_enemies')) {
    const aliveEnemies = nextEnemies.filter((e) => e.hp > 0);
    const targets =
      skill.targetType === 'all_enemies'
        ? aliveEnemies
        : [
            aliveEnemies.find((e) => e.id === battle.selectedEnemyId) ?? aliveEnemies[0],
          ].filter(Boolean);

    let totalDmg = 0;
    for (const target of targets) {
      const idx = nextEnemies.findIndex((e) => e.id === target.id);
      if (idx < 0) continue;
      const { damage, isCrit } = calcDamage(
        updatedActor,
        nextEnemies[idx],
        skill.dmgMultiplier,
        skill.bonusCrit ?? 0,
        skill.armorPierce ?? 0,
        skill.executeBonus ?? 0,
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
    }
    logText += ` สร้างความเสียหายรวม ${totalDmg}!`;
  }

  // Team heal / shield / buffs
  if (skill.healMultiplier || skill.shieldMultiplier || skill.buffAtkTurns || skill.buffCritTurns) {
    const aliveAllies = nextAllies.filter((a) => a.hp > 0);
    for (const ally of aliveAllies) {
      const idx = nextAllies.findIndex((a) => a.id === ally.id);
      if (idx < 0) continue;
      if (skill.healMultiplier) {
        const healAmt = Math.round(updatedActor.atk * skill.healMultiplier);
        nextAllies[idx].hp = Math.min(nextAllies[idx].maxHp, nextAllies[idx].hp + healAmt);
        popups.push({ unitId: ally.id, text: `+${healAmt} HP`, color: '#56e39f' });
      }
      if (skill.shieldMultiplier) {
        const shieldAmt = Math.round(updatedActor.atk * skill.shieldMultiplier);
        nextAllies[idx].shield = Math.min(
          Math.round(nextAllies[idx].maxHp * 0.8),
          nextAllies[idx].shield + shieldAmt
        );
        popups.push({ unitId: ally.id, text: `+${shieldAmt} โล่`, color: '#67e8f9' });
      }
      if (skill.buffAtkTurns) {
        nextAllies[idx].atkBuffTurns = Math.max(nextAllies[idx].atkBuffTurns, skill.buffAtkTurns);
        popups.push({ unitId: ally.id, text: 'ATK+30%', color: '#ffd166' });
      }
      if (skill.buffCritTurns) {
        nextAllies[idx].critBuffTurns = Math.max(nextAllies[idx].critBuffTurns, skill.buffCritTurns);
      }
      if (!targetIds.includes(ally.id)) targetIds.push(ally.id);
    }
    if (!skill.dmgMultiplier) {
      logText += ` เสริมพลังให้ทีม!`;
    }
  }

  // Decay buffs on actor after acting
  if (updatedActor.atkBuffTurns > 0) updatedActor.atkBuffTurns -= 1;
  if (updatedActor.critBuffTurns > 0) updatedActor.critBuffTurns -= 1;

  actionSeqCounter += 1;
  const lastAction = {
    seq: actionSeqCounter,
    actorId: actor.id,
    actorSide: 'ally' as const,
    targetIds,
    vfxType: skill.vfxType,
    accentColor: skill.accentColor,
    skillName: skill.name,
    popups,
  };

  // Check Victory!
  const remainingEnemies = nextEnemies.filter((e) => e.hp > 0);
  if (remainingEnemies.length === 0) {
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      phase: 'victory',
      activeAllyId: null,
      selectedEnemyId: null,
      logs: [`ชัยชนะ! ${logText}`, ...battle.logs].slice(0, 6),
      lastAction,
    };
  }

  const nextSelectedEnemy =
    remainingEnemies.find((e) => e.id === battle.selectedEnemyId)?.id ?? remainingEnemies[0].id;

  // Determine next living ally who hasn't acted this round
  const nextActed = [...battle.actedAllyIds, actor.id];
  const nextAlly = nextAllies.find((a) => a.hp > 0 && !nextActed.includes(a.id));

  if (nextAlly) {
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      actedAllyIds: nextActed,
      activeAllyId: nextAlly.id,
      selectedEnemyId: nextSelectedEnemy,
      logs: [logText, ...battle.logs].slice(0, 6),
      lastAction,
    };
  }

  // All allies acted -> Transition to Enemy Turn!
  return {
    ...battle,
    allies: nextAllies,
    enemies: nextEnemies,
    phase: 'enemy_turn',
    actedAllyIds: [],
    activeAllyId: null,
    pendingEnemyIds: remainingEnemies.map((e) => e.id),
    selectedEnemyId: nextSelectedEnemy,
    logs: [logText, ...battle.logs].slice(0, 6),
    lastAction,
  };
}

export function executeNextEnemyTurn(
  battle: BattleState,
  rng: () => number = Math.random
): BattleState {
  if (battle.phase !== 'enemy_turn') return battle;

  const nextAllies = battle.allies.map((a) => ({ ...a }));
  const nextEnemies = battle.enemies.map((e) => ({ ...e }));

  // Find next alive pending enemy
  const alivePending = battle.pendingEnemyIds.filter((id) =>
    nextEnemies.some((e) => e.id === id && e.hp > 0)
  );

  if (alivePending.length === 0) {
    // Back to Player Turn (New Round!)
    const nextTurn = battle.turnNumber + 1;
    for (const enemy of nextEnemies) {
      if (enemy.hp > 0) {
        enemy.intent = pickEnemyIntent(enemy, nextTurn, rng);
      }
    }
    const firstAliveAlly = nextAllies.find((a) => a.hp > 0);
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      turnNumber: nextTurn,
      phase: firstAliveAlly ? 'player_turn' : 'defeat',
      activeAllyId: firstAliveAlly?.id ?? null,
      actedAllyIds: [],
      pendingEnemyIds: [],
      logs: [`เทิร์นที่ ${nextTurn}: ถึงตาทีมของคุณ!`, ...battle.logs].slice(0, 6),
    };
  }

  const enemyId = alivePending[0];
  const restEnemies = alivePending.slice(1);
  const enemy = nextEnemies.find((e) => e.id === enemyId)!;
  const intent = enemy.intent ?? { type: 'single', label: 'โจมตี', multiplier: 1.0 };

  const aliveAllies = nextAllies.filter((a) => a.hp > 0);
  if (aliveAllies.length === 0) {
    return { ...battle, phase: 'defeat', activeAllyId: null };
  }

  // Pick targets (Knight has higher taunt weight for single-target hits!)
  let targets: BattleUnit[] = [];
  if (intent.type === 'aoe') {
    targets = aliveAllies;
  } else {
    const weights = aliveAllies.map((a) => (a.heroClass === 'knight' ? 2.2 : 1.0));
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
    const { damage, isCrit } = calcDamage(
      enemy,
      nextAllies[idx],
      intent.multiplier,
      0,
      0,
      0,
      rng
    );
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

  const logText = `${enemy.name} ${intent.label} ใส่ทีมเรา (${totalDmg} ดาเมจ)!`;

  // Check Defeat
  const stillAliveAllies = nextAllies.filter((a) => a.hp > 0);
  if (stillAliveAllies.length === 0) {
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      phase: 'defeat',
      activeAllyId: null,
      pendingEnemyIds: [],
      logs: [`ทีมของคุณพ่ายแพ้! ลองอัปเกรดหรือสุ่มอุปกรณ์แล้วสู้ใหม่`, logText, ...battle.logs].slice(0, 6),
      lastAction,
    };
  }

  // If more enemies remain this round, stay in enemy_turn
  if (restEnemies.length > 0) {
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      pendingEnemyIds: restEnemies,
      logs: [logText, ...battle.logs].slice(0, 6),
      lastAction,
    };
  }

  // Otherwise start next Player Turn!
  const nextTurn = battle.turnNumber + 1;
  for (const e of nextEnemies) {
    if (e.hp > 0) {
      e.intent = pickEnemyIntent(e, nextTurn, rng);
    }
  }

  return {
    ...battle,
    allies: nextAllies,
    enemies: nextEnemies,
    turnNumber: nextTurn,
    phase: 'player_turn',
    activeAllyId: stillAliveAllies[0].id,
    actedAllyIds: [],
    pendingEnemyIds: [],
    logs: [logText, ...battle.logs].slice(0, 6),
    lastAction,
  };
}

export function pickAutoSkillId(battle: BattleState): string | null {
  if (battle.phase !== 'player_turn' || !battle.activeAllyId) return null;
  const actor = battle.allies.find((a) => a.id === battle.activeAllyId && a.hp > 0);
  if (!actor || !actor.heroClass) return null;

  const skills = HERO_SKILLS[actor.heroClass];
  // 1. Always fire Ultimate if ready!
  if (canUseSkill(actor, skills[3])) return skills[3].id;
  // 2. If Mage & any ally < 65% HP, cast Heal!
  if (actor.heroClass === 'mage') {
    const needsHeal = battle.allies.some((a) => a.hp > 0 && a.hp < a.maxHp * 0.65);
    if (needsHeal && canUseSkill(actor, skills[2])) return skills[2].id;
    if (canUseSkill(actor, skills[1])) return skills[1].id;
  }
  // 3. If Knight & team low on shields/HP, cast Shield
  if (actor.heroClass === 'knight') {
    const lowShield = battle.allies.some((a) => a.hp > 0 && a.shield === 0);
    if (lowShield && battle.turnNumber % 2 === 1 && canUseSkill(actor, skills[1])) {
      return skills[1].id;
    }
    if (canUseSkill(actor, skills[2])) return skills[2].id;
  }
  // 4. If Assassin, buff on turn 1 or assassinate
  if (actor.heroClass === 'assassin') {
    if (actor.atkBuffTurns === 0 && canUseSkill(actor, skills[2])) return skills[2].id;
    if (canUseSkill(actor, skills[1])) return skills[1].id;
  }
  return skills[0].id;
}

export function applyBattleVictoryRewards(
  state: SaveState,
  battle: BattleState,
  rng: () => number = Math.random
): { nextState: SaveState; rewards: BattleRewardSummary } {
  const partyStats = computePartyStats(state);
  const luckMult = 1 + Math.min(0.6, partyStats.partyLuck * 0.006);

  let coins = 0;
  let gems = 0;
  let tickets = 0;
  let exp = 0;
  let unlockedNewZone: string | undefined;
  let newTowerRecord: number | undefined;
  let guaranteedGearRarity: 'rare' | 'epic' | 'legendary' | undefined;

  let nextState: SaveState = {
    ...state,
    totalBattlesWon: state.totalBattlesWon + 1,
    totalBossesDefeated:
      state.totalBossesDefeated + (battle.enemies.some((e) => e.isBoss) ? 1 : 0),
  };

  if (battle.mode === 'campaign') {
    const isBoss = battle.stageIndex === 3;
    coins = Math.round((45 + battle.zoneIndex * 28 + (isBoss ? 75 : 0)) * luckMult);
    gems = Math.round(55 + battle.zoneIndex * 18 + (isBoss ? 140 : 0));
    tickets = isBoss ? 2 : rng() < 0.25 ? 1 : 0;
    exp = Math.round(45 + battle.zoneIndex * 22 + (isBoss ? 55 : 0));

    // Advance campaign frontier if cleared current stage
    if (
      battle.zoneIndex === state.campaignZone &&
      battle.stageIndex === state.campaignStage
    ) {
      if (isBoss) {
        const nextZone = state.campaignZone + 1;
        nextState.campaignZone = nextZone;
        nextState.campaignStage = 0;
        if (nextZone > nextState.highestZoneUnlocked) {
          nextState.highestZoneUnlocked = nextZone;
          unlockedNewZone = resolveEncounterInfo(nextZone, 0).displayZoneName;
        }
      } else {
        nextState.campaignStage = state.campaignStage + 1;
      }
    }
  } else if (battle.mode === 'dungeon') {
    const dungeon = DUNGEONS.find((d) => d.id === battle.dungeonId) ?? DUNGEONS[0];
    const tierDef =
      dungeon.tiers.find((t) => t.tier === (battle.dungeonTier ?? 1)) ?? dungeon.tiers[0];
    coins = Math.round(tierDef.rewardCoins * luckMult);
    gems = tierDef.rewardGems;
    exp = tierDef.rewardExp;
    tickets = rng() * 100 < tierDef.ticketChancePct + partyStats.partyLuck * 0.3 ? 1 : 0;
    guaranteedGearRarity = tierDef.gearDropRarity;
  } else {
    const floor = battle.towerFloor ?? 1;
    const preview = getTowerFloorPreview(floor);
    coins = Math.round(preview.rewardCoins * luckMult);
    gems = preview.rewardGems;
    tickets = preview.rewardTickets;
    exp = preview.rewardExp;
    guaranteedGearRarity = preview.guaranteedGearRarity;
    if (floor > nextState.highestTowerFloor) {
      nextState.highestTowerFloor = floor;
      newTowerRecord = floor;
    }
  }

  nextState.coins += coins;
  nextState.gems += gems;
  nextState.tickets += tickets;

  const expResult = addPartyExp(nextState, exp);
  nextState = expResult.nextState;
  gems += expResult.levelGems;

  let droppedItem: BattleRewardSummary['droppedItem'];
  if (guaranteedGearRarity) {
    const pool = GEAR_ITEMS.filter((i) => i.rarity === guaranteedGearRarity);
    const picked = pool[Math.floor(rng() * pool.length)] ?? GEAR_ITEMS[0];
    const granted = grantItemToInventory(nextState, picked);
    nextState = granted.nextState;
    droppedItem = {
      item: picked,
      outcome: granted.outcome,
      newStars: granted.newStars,
      bonusCoins: granted.bonusCoins,
    };
  }

  return {
    nextState,
    rewards: {
      coins,
      gems,
      tickets,
      exp,
      leveledUp: expResult.leveledUp,
      newLevel: expResult.newLevel,
      unlockedNewZone,
      newTowerRecord,
      droppedItem,
    },
  };
}
