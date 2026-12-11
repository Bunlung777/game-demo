import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import {
  FEATURED_EVENT_HERO_ID,
  FEATURED_EVENT_STAGES,
  FEATURED_EVENT_WEAPON_ID,
} from '../data/featuredEvent';
import { HERO_MAP, TOWER_DUNGEON_BG_ASSET, ZONE_BG_ASSETS } from '../data/heroes';
import { getHeroPassive } from '../data/heroPassives';
import { getAwakenedSkillDef } from '../data/starAwakening';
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

export function pickEnemyIntent(enemy: BattleUnit, turnNumber: number, rng: () => number): EnemyIntent {
  const archetype = enemy.monsterDef?.archetype ?? 'goblin';
  const accent = enemy.monsterDef?.palette.accent ?? '#ff4d6d';
  const isEndgameBoss = Boolean(enemy.isBoss && enemy.maxHp >= 6000);

  // Endgame Bosses rotate dramatic signature mechanics
  if (isEndgameBoss) {
    if (turnNumber % 3 === 0) {
      return {
        type: 'aoe',
        label: 'พายุทมิฬล้างโลก!',
        multiplier: 1.55,
        effect: 'def_break',
        vfxType: 'supernova',
        accentColor: '#ff2e63',
      };
    }
    if (turnNumber % 4 === 2 && enemy.shield <= 0) {
      return {
        type: 'buff',
        label: 'พลังจอมมารคลั่ง!',
        multiplier: 0,
        effect: 'shield_enrage',
        vfxType: 'buff',
        accentColor: '#f43f5e',
      };
    }
    if (rng() < 0.5) {
      return {
        type: 'heavy',
        label: 'ดาบพิพากษาทะลุเกราะ!',
        multiplier: 1.72,
        armorPierce: 0.35,
        effect: 'mark',
        vfxType: 'judgment',
        accentColor: '#ffd166',
      };
    }
    return {
      type: 'single',
      label: 'ฟาดคลื่นสังหาร 2 ฮิต',
      multiplier: 1.32,
      hits: 2,
      effect: 'bleed',
      vfxType: 'void_hole',
      accentColor: accent,
    };
  }

  // Regular Bosses telegraph AoE / Enrage / Heavy Piercing moves
  if (enemy.isBoss) {
    if (turnNumber % 3 === 0) {
      if (archetype === 'dragon' || archetype === 'phoenix' || archetype === 'wyvern') {
        return {
          type: 'aoe',
          label: 'ลมหายใจเพลิงนรก!',
          multiplier: 1.28,
          effect: 'burn',
          vfxType: 'fire_rain',
          accentColor: '#f97316',
        };
      }
      if (archetype === 'lich') {
        return {
          type: 'aoe',
          label: 'สายฟ้าคำสาปหมู่!',
          multiplier: 1.25,
          effect: 'def_break',
          vfxType: 'thunder',
          accentColor: '#a855f7',
        };
      }
      if (archetype === 'golem') {
        return {
          type: 'aoe',
          label: 'แผ่นดินไหวสะเทือน!',
          multiplier: 1.25,
          effect: 'atk_down',
          vfxType: 'supernova',
          accentColor: '#f59e0b',
        };
      }
      return {
        type: 'aoe',
        label: 'คลื่นทมิฬกวาดทีม!',
        multiplier: 1.3,
        effect: 'gauge_pushback',
        vfxType: 'supernova',
        accentColor: '#ff4d8d',
      };
    }
    if (turnNumber % 4 === 2 && enemy.shield <= 0 && rng() < 0.65) {
      return {
        type: 'buff',
        label: 'คำรามเสริมเกราะคลั่ง',
        multiplier: 0,
        effect: 'shield_enrage',
        vfxType: 'shield',
        accentColor: '#67e8f9',
      };
    }
  }

  // Archetype-flavored tactical attacks for every monster!
  const roll = rng();
  switch (archetype) {
    case 'wolf':
      if (roll < 0.42) {
        return {
          type: 'single',
          label: 'เขี้ยวขย้ำคู่',
          multiplier: 1.18,
          hits: 2,
          effect: 'bleed',
          vfxType: 'blade_dance',
          accentColor: '#ef4444',
        };
      }
      if (roll < 0.7) {
        return {
          type: 'heavy',
          label: 'กระโจนฉีกเกราะ',
          multiplier: 1.35,
          effect: 'def_break',
          vfxType: 'slash',
          accentColor: '#fb923c',
        };
      }
      return { type: 'single', label: 'กัดขย้ำ', multiplier: 1.0, vfxType: 'slash', accentColor: accent };

    case 'vampire':
      if (roll < 0.48) {
        return {
          type: 'single',
          label: 'ดูดโลหิตสีชาด',
          multiplier: 1.15,
          effect: 'lifesteal',
          vfxType: 'shadow_stab',
          accentColor: '#e11d48',
        };
      }
      if (roll < 0.76) {
        return {
          type: 'aoe',
          label: 'ฝูงค้างคาวคลั่ง',
          multiplier: 0.92,
          effect: 'bleed',
          vfxType: 'void_hole',
          accentColor: '#be123c',
        };
      }
      return { type: 'single', label: 'กรงเล็บเงา', multiplier: 1.02, vfxType: 'shadow_stab', accentColor: accent };

    case 'goblin':
    case 'imp':
      if (roll < 0.4) {
        return {
          type: 'single',
          label: 'ฟันซ้ำ 2 จังหวะ',
          multiplier: 1.14,
          hits: 2,
          effect: 'multi_hit',
          vfxType: 'blade_dance',
          accentColor: '#f59e0b',
        };
      }
      if (roll < 0.68) {
        return {
          type: 'single',
          label: 'ปาระเบิดพิษ',
          multiplier: 1.05,
          effect: 'poison',
          vfxType: 'fire_rain',
          accentColor: '#a855f7',
        };
      }
      return { type: 'single', label: 'ฟาดกระบอง', multiplier: 1.0, vfxType: 'enemy_hit', accentColor: accent };

    case 'skeleton':
      if (roll < 0.42) {
        return {
          type: 'heavy',
          label: 'ดาบคำสาปผ่าเกราะ',
          multiplier: 1.32,
          effect: 'def_break',
          vfxType: 'void_hole',
          accentColor: '#c084fc',
        };
      }
      if (roll < 0.7) {
        return {
          type: 'single',
          label: 'แทงกระชากเกจ',
          multiplier: 1.08,
          effect: 'gauge_pushback',
          vfxType: 'pierce',
          accentColor: '#38bdf8',
        };
      }
      return { type: 'single', label: 'ฟันกระดูก', multiplier: 1.0, vfxType: 'slash', accentColor: accent };

    case 'golem':
      if (roll < 0.34 && enemy.shield <= 0) {
        return {
          type: 'buff',
          label: 'เกราะศิลา+คำราม',
          multiplier: 0,
          effect: 'shield_enrage',
          vfxType: 'shield',
          accentColor: '#67e8f9',
        };
      }
      if (roll < 0.68) {
        return {
          type: 'aoe',
          label: 'ทุบแผ่นดินสั่น',
          multiplier: 0.96,
          effect: 'atk_down',
          vfxType: 'supernova',
          accentColor: '#f59e0b',
        };
      }
      return { type: 'heavy', label: 'กำปั้นหินยักษ์', multiplier: 1.34, vfxType: 'supernova', accentColor: accent };

    case 'lich':
      if (roll < 0.42) {
        return {
          type: 'single',
          label: 'สูบวิญญาณต้องสาป',
          multiplier: 1.12,
          effect: 'lifesteal',
          vfxType: 'arcane_bolt',
          accentColor: '#c084fc',
        };
      }
      if (roll < 0.72) {
        return {
          type: 'aoe',
          label: 'สายฟ้ามืดฟาดหมู่',
          multiplier: 0.92,
          effect: 'atk_down',
          vfxType: 'thunder',
          accentColor: '#a855f7',
        };
      }
      return { type: 'single', label: 'ศรมนตร์ดำ', multiplier: 1.04, vfxType: 'arcane_bolt', accentColor: accent };

    case 'owl':
      if (roll < 0.42) {
        return {
          type: 'single',
          label: 'จิกสายฟ้า 3 ฮิต',
          multiplier: 1.2,
          hits: 3,
          effect: 'multi_hit',
          vfxType: 'thunder',
          accentColor: '#fde047',
        };
      }
      if (roll < 0.72) {
        return {
          type: 'aoe',
          label: 'พายุขนดารา',
          multiplier: 0.94,
          effect: 'gauge_pushback',
          vfxType: 'blizzard',
          accentColor: '#38bdf8',
        };
      }
      return { type: 'single', label: 'โฉบสายลม', multiplier: 1.02, vfxType: 'pierce', accentColor: accent };

    case 'wyvern':
    case 'dragon':
    case 'phoenix':
      if (roll < 0.45) {
        return {
          type: 'aoe',
          label: 'พ่นไฟแผดเผา',
          multiplier: 1.0,
          effect: 'burn',
          vfxType: 'fire_rain',
          accentColor: '#f97316',
        };
      }
      if (roll < 0.75) {
        return {
          type: 'heavy',
          label: 'พุ่งชนอุกกาบาต',
          multiplier: 1.38,
          armorPierce: 0.25,
          effect: 'burn',
          vfxType: 'supernova',
          accentColor: '#ef4444',
        };
      }
      return { type: 'single', label: 'กรงเล็บมังกร', multiplier: 1.08, vfxType: 'slash', accentColor: accent };

    case 'overlord':
      if (roll < 0.42) {
        return {
          type: 'heavy',
          label: 'คมดาบประทับตรา',
          multiplier: 1.42,
          armorPierce: 0.3,
          effect: 'mark',
          vfxType: 'judgment',
          accentColor: '#ffd166',
        };
      }
      if (roll < 0.74) {
        return {
          type: 'aoe',
          label: 'คลื่นมืดสลายเกราะ',
          multiplier: 1.02,
          effect: 'def_break',
          vfxType: 'void_hole',
          accentColor: '#ff2e63',
        };
      }
      return { type: 'single', label: 'ฟันมิติทมิฬ', multiplier: 1.15, vfxType: 'void_hole', accentColor: accent };

    default:
      if (roll < 0.35) {
        return { type: 'heavy', label: 'โจมตีหนัก', multiplier: 1.38, vfxType: 'slash', accentColor: '#ffd166' };
      }
      return { type: 'single', label: 'โจมตี', multiplier: 1.0, vfxType: 'enemy_hit', accentColor: accent };
  }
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
  const units: BattleUnit[] = teamIds.map((heroId, idx) => {
    const def = HERO_MAP[heroId];
    const owned = state.ownedHeroes[heroId];
    const stars = owned?.stars ?? 1;
    const stats = computeHeroStats(state, heroId)!;
    const stackSkill = def.skills.find((s) => Boolean(s.stackLabel));

    // 2★ Opening Resonance (+25 MP / +25% ULT) & 4★ Role Opening Passive!
    const startMp = stars >= 4 && def.role === 'mage' ? 100 : Math.min(100, 45 + (stars >= 2 ? 25 : 0));
    const startUlt = Math.min(100, 35 + (stars >= 2 ? 25 : 0));

    return {
      id: `ally_${heroId}`,
      side: 'ally',
      slotIndex: idx,
      name: def.name,
      heroId,
      stars,
      visualTier: stats.visualTier,
      maxHp: stats.maxHp,
      hp: stats.maxHp,
      shield: 0,
      maxMp: 100,
      mp: startMp,
      ult: startUlt,
      atk: stats.atk,
      def: stats.def,
      crit: stats.crit,
      spd: stats.spd,
      actionGauge: 0,
      signatureActive: stats.signatureActive,
      signatureWeaponName: stats.signatureWeapon?.name,
      signatureBonus: stats.signatureWeapon?.signatureBonus,
      atkBuffTurns: stars >= 4 && def.role === 'striker' ? 2 : 0,
      critBuffTurns: stars >= 4 && def.role === 'assassin' ? 2 : 0,
      spdBuffTurns: stars >= 4 && def.role === 'assassin' ? 2 : 0,
      counterTurns: stars >= 4 && def.role === 'tank' ? 2 : 0,
      heroStacks: stars >= 4 && (def.role === 'striker' || def.role === 'mage') && stackSkill ? 1 : 0,
      heroStackLabel: stackSkill?.stackLabel,
      skillCooldowns: {},
    };
  });

  // Apply Opening Signature Passives (Team ATK/DEF/SPD Buffers & Tank Retaliators!) + 4★ Passives
  for (const u of units) {
    const def = u.heroId ? HERO_MAP[u.heroId] : null;
    if (!def) continue;
    const passive = getHeroPassive(def);

    if (
      passive.kind === 'madoka_miracle' ||
      passive.kind === 'saber_avalon' ||
      passive.kind === 'team_def_fortress'
    ) {
      const sh = Math.round(u.atk * (passive.kind === 'saber_avalon' ? 1.25 : 1.0));
      const defT = passive.kind === 'saber_avalon' ? 3 : 2;
      for (const ally of units) {
        ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + sh);
        ally.defBuffTurns = Math.max(ally.defBuffTurns ?? 0, defT);
      }
    } else if (passive.kind === 'madara_sixpaths') {
      for (const ally of units) {
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 2);
        ally.defBuffTurns = Math.max(ally.defBuffTurns ?? 0, 2);
      }
    } else if (
      passive.kind === 'aqua_war_aura' ||
      passive.kind === 'selena_eclipse_twin' ||
      passive.kind === 'team_atk_banner'
    ) {
      for (const ally of units) {
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 2);
        if (passive.kind !== 'team_atk_banner') {
          ally.critBuffTurns = Math.max(ally.critBuffTurns, 2);
        }
      }
    } else if (passive.kind === 'whis_rewind_aura' || passive.kind === 'team_spd_haste') {
      const gaugeBoost = passive.kind === 'whis_rewind_aura' ? 200 : 150;
      for (const ally of units) {
        ally.spdBuffTurns = Math.max(ally.spdBuffTurns ?? 0, 2);
        ally.actionGauge = Math.min(ACTION_THRESHOLD * 1.1, ally.actionGauge + gaugeBoost);
      }
    } else if (passive.kind === 'iron_retaliator') {
      u.counterTurns = Math.max(u.counterTurns ?? 0, 2);
    }

    if ((u.stars ?? 1) < 4) continue;
    if (def.role === 'tank') {
      const sh = Math.round(u.atk * 1.15);
      for (const ally of units) {
        ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + sh);
      }
    } else if (def.role === 'healer') {
      const sh = Math.round(u.atk * 0.8);
      for (const ally of units) {
        ally.actionGauge = Math.min(ACTION_THRESHOLD * 1.2, ally.actionGauge + 200);
        ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + sh);
      }
    }
  }

  return units;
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
    signatureWeaponName: sigWeapon?.name ?? 'คทาเซียนหกวิถี & ลูกแก้วแสวงสัจจะ',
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
function getEffectiveSpd(u: BattleUnit): number {
  return Math.max(1, Math.round(u.spd * ((u.spdBuffTurns ?? 0) > 0 ? 1.3 : 1.0)));
}

function countActiveDebuffs(u: BattleUnit): number {
  let count = 0;
  if ((u.burnTurns ?? 0) > 0) count += 1;
  if ((u.bleedTurns ?? 0) > 0) count += 1;
  if ((u.poisonTurns ?? 0) > 0) count += 1;
  if ((u.stunTurns ?? 0) > 0) count += 1;
  if ((u.defBreakTurns ?? 0) > 0) count += 1;
  if ((u.atkDownTurns ?? 0) > 0) count += 1;
  if ((u.markTurns ?? 0) > 0) count += 1;
  return count;
}

function pickNextActingUnit(units: BattleUnit[]): { actor: BattleUnit; ticks: number } | null {
  const alive = units.filter((u) => u.hp > 0);
  if (alive.length === 0) return null;

  let minTicks = Infinity;
  for (const u of alive) {
    const remaining = Math.max(0, ACTION_THRESHOLD - u.actionGauge);
    const ticks = remaining / getEffectiveSpd(u);
    if (ticks < minTicks) minTicks = ticks;
  }

  for (const u of alive) {
    u.actionGauge += getEffectiveSpd(u) * minTicks;
  }

  // Tie-break: highest actionGauge -> highest effective SPD -> allies before enemies
  const ready = alive
    .filter((u) => u.actionGauge >= ACTION_THRESHOLD - 0.001)
    .sort((a, b) => {
      if (Math.abs(b.actionGauge - a.actionGauge) > 0.01) return b.actionGauge - a.actionGauge;
      const spdDiff = getEffectiveSpd(b) - getEffectiveSpd(a);
      if (spdDiff !== 0) return spdDiff;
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
    const stepMult = 1 + stageIndex * 0.1;
    const lateZoneHp = zoneIndex >= 5 ? Math.pow(1.12, zoneIndex - 4) : 1;
    const lateZoneAtk = zoneIndex >= 5 ? Math.pow(1.08, zoneIndex - 4) : 1;
    const cycleScale = (info.endlessCycle === 0 ? 1 : Math.pow(1.85, info.endlessCycle)) * stepMult;
    const hpScale = cycleScale * lateZoneHp * diffMeta.hpMult;
    const atkScale = cycleScale * lateZoneAtk * diffMeta.atkMult;
    const spdBonus =
      zoneIndex +
      Math.floor(stageIndex / 2) +
      diffMeta.spdBonus;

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
      buildEnemyUnit(zMonsters[3], 1, 1.05 * eStage.hpScale, 1.0 * eStage.atkScale, spdBonus + 2, ' (สิบหาง)', rng),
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
    const spdBonus = 2 + (tierDef.tier - 1) * 6 + (tierDef.tier >= 6 ? (tierDef.tier - 5) * 5 : 0);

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
    const lateTowerHp = floor > 15 ? Math.pow(1.16, floor - 15) : 1;
    const lateTowerAtk = floor > 15 ? Math.pow(1.11, floor - 15) : 1;
    const hpScale = 0.85 * Math.pow(1.15, floor - 1) * lateTowerHp;
    const atkScale = 0.85 * Math.pow(1.1, floor - 1) * lateTowerAtk;
    const spdBonus = Math.floor(floor * 1.1) + (floor > 15 ? (floor - 15) * 2 : 0);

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
  const hasAinzOpening = allies.some(
    (a) => a.heroId && HERO_MAP[a.heroId] && getHeroPassive(HERO_MAP[a.heroId]).kind === 'ainz_despair_dot'
  );
  if (hasAinzOpening) {
    for (const e of enemies) {
      e.defBreakTurns = Math.max(e.defBreakTurns ?? 0, 2);
    }
  }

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
  rng: () => number,
  extra?: {
    bonusPerDebuff?: number;
    berserkScaling?: number;
    shieldScaling?: boolean;
    spdScaling?: number;
    stackMult?: number;
    isSingleTarget?: boolean;
  }
): { damage: number; isCrit: boolean } {
  const attackerDef = attacker.heroId ? HERO_MAP[attacker.heroId] : undefined;
  const attackerPassive = attackerDef ? getHeroPassive(attackerDef).kind : undefined;
  const defenderDef = defender.heroId ? HERO_MAP[defender.heroId] : undefined;
  const defenderPassive = defenderDef ? getHeroPassive(defenderDef).kind : undefined;

  // Hero-unique Passive ATK/Ramp/Crit/Damage Modifiers!
  let passiveAtkMult = 1.0;
  let passiveArmorPierce = 0;
  let passiveCritDmg = 1.75;
  let forceCrit = false;
  const pStacks = attacker.passiveStacks ?? 0;

  if (attackerPassive === 'escanor_high_noon') passiveAtkMult += pStacks * 0.18;
  else if (attackerPassive === 'tensa_ramp') passiveAtkMult += pStacks * 0.15;
  else if (attackerPassive === 'mereo_blazing_ramp') passiveAtkMult += pStacks * 0.12;
  else if (attackerPassive === 'saitama_limiter') passiveAtkMult += pStacks * 0.2;
  else if (attackerPassive === 'boss_slayer' && (defender.isBoss || extra?.isSingleTarget)) {
    passiveAtkMult += 0.28;
    passiveArmorPierce += 0.15;
  } else if (attackerPassive === 'vampire_duelist' && attacker.hp < attacker.maxHp * 0.55) {
    passiveAtkMult += 0.25;
  } else if (attackerPassive === 'selena_eclipse_twin' && (defender.markTurns ?? 0) > 0) {
    passiveAtkMult += 0.3;
  } else if (attackerPassive === 'zoro_king_haki') {
    if ((defender.defBreakTurns ?? 0) > 0) forceCrit = true;
    passiveCritDmg = 2.1;
  } else if (attackerPassive === 'crit_assassin') {
    passiveCritDmg = 2.05;
  }

  const atkMult =
    (attacker.atkBuffTurns > 0 ? 1.3 : 1.0) *
    ((attacker.atkDownTurns ?? 0) > 0 ? 0.7 : 1.0) *
    passiveAtkMult;
  const critChance = forceCrit
    ? 100
    : Math.min(95, attacker.crit + (attacker.critBuffTurns > 0 ? 20 : 0) + bonusCrit);
  const isCrit = forceCrit || rng() * 100 < critChance;
  const execMult = executeBonus > 0 && defender.hp < defender.maxHp * 0.5 ? 1 + executeBonus : 1.0;

  const debuffMult =
    extra?.bonusPerDebuff && extra.bonusPerDebuff > 0
      ? 1 + countActiveDebuffs(defender) * extra.bonusPerDebuff
      : 1.0;
  const missingHpRatio = Math.max(0, Math.min(1, 1 - attacker.hp / Math.max(1, attacker.maxHp)));
  const berserkMult =
    extra?.berserkScaling && extra.berserkScaling > 0
      ? 1 + missingHpRatio * extra.berserkScaling
      : 1.0;
  const stackMult = extra?.stackMult ?? 1.0;

  const bonusAtkFlat =
    (extra?.shieldScaling ? attacker.shield * 0.65 : 0) +
    (extra?.spdScaling ? getEffectiveSpd(attacker) * extra.spdScaling : 0);

  const effectiveAtk =
    (attacker.atk + bonusAtkFlat) * atkMult * multiplier * execMult * debuffMult * berserkMult * stackMult;
  const defBuffMult = (defender.defBuffTurns ?? 0) > 0 ? 1.45 : 1.0;
  const defBreakMult = (defender.defBreakTurns ?? 0) > 0 ? 0.55 : 1.0;
  const totalPierce = Math.min(0.95, armorPierce + passiveArmorPierce);
  const effectiveDef = defender.def * defBuffMult * defBreakMult * (1 - totalPierce);
  const mitigation = effectiveAtk / (effectiveAtk + effectiveDef * 0.9 + 12);
  const variance = 0.93 + rng() * 0.14;
  const vulnMult =
    ((defender.markTurns ?? 0) > 0 ? 1.3 : 1.0) *
    ((defender.bleedTurns ?? 0) > 0 ? 1.12 : 1.0);
  // Damage Reduction from DEF+ Buff (-20%) & Defensive Passives (Saitama -35%, Luffy/Iron -20%)
  let dmgRedMult = (defender.defBuffTurns ?? 0) > 0 ? 0.8 : 1.0;
  if (defenderPassive === 'saitama_limiter') dmgRedMult *= 0.65;
  else if (defenderPassive === 'nika_rubber' || defenderPassive === 'iron_retaliator') dmgRedMult *= 0.8;

  const raw =
    effectiveAtk * (0.55 + mitigation * 0.75) * (isCrit ? passiveCritDmg : 1.0) * vulnMult * dmgRedMult * variance;

  return { damage: Math.max(4, Math.round(raw)), isCrit };
}

function applyDamageToUnit(
  unit: BattleUnit,
  dmg: number
): { next: BattleUnit; absorbed: number; invulnerable?: boolean } {
  if ((unit.invincibleTurns ?? 0) > 0) {
    return {
      next: { ...unit },
      absorbed: dmg,
      invulnerable: true,
    };
  }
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

export function getEffectiveHeroSkills(heroId: string, stars = 1): SkillDef[] {
  const def = HERO_MAP[heroId];
  if (!def) return [];
  return def.skills.map((sk, idx) =>
    getAwakenedSkillDef(def, sk, stars, idx, getSkillCooldown(sk))
  );
}

export function getEffectiveUnitSkills(unit: BattleUnit | null | undefined): SkillDef[] {
  if (!unit?.heroId) return [];
  return getEffectiveHeroSkills(unit.heroId, unit.stars ?? 1);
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

  const effectiveSkills = getEffectiveHeroSkills(actor.heroId, actor.stars ?? 1);
  const skill = effectiveSkills.find((s) => s.id === skillId) ?? effectiveSkills[0];
  if (!canUseSkill(actor, skill)) return battle;

  const nextAllies = battle.allies.map((a) => ({ ...a }));
  const nextEnemies = battle.enemies.map((e) => ({ ...e }));

  const actorIdx = nextAllies.findIndex((a) => a.id === actor.id);
  const updatedActor = nextAllies[actorIdx];

  updatedActor.mp = Math.min(
    updatedActor.maxMp,
    Math.max(0, updatedActor.mp - skill.mpCost + skill.mpGain)
  );
  // 5★ Striker ULT can refund ULT gauge (skill.ultGain > 0 even on ULT!)
  updatedActor.ult =
    skill.ultCost > 0
      ? Math.min(100, Math.max(0, skill.ultGain))
      : Math.min(100, updatedActor.ult + skill.ultGain);

  const popups: BattleHitPopup[] = [];
  const targetIds: string[] = [];
  const sigBonus = updatedActor.signatureActive ? updatedActor.signatureBonus : undefined;
  const sigMult = sigBonus ? 1 + sigBonus.skillDmgPct / 100 : 1.0;
  let logText = `${actor.name} (SPD ${getEffectiveSpd(actor)}) ใช้ [${skill.name}]${sigBonus ? ` ✦[${sigBonus.title}]` : ''}`;
  let totalDmg = 0;

  const actorPassive = getHeroPassive(heroDef);

  // Ally start-of-turn DoT ticks from enemy effects (capped to min 1 HP so hero always gets to act!)
  if ((updatedActor.burnTurns ?? 0) > 0) {
    const dot = Math.max(4, Math.round(updatedActor.maxHp * 0.045));
    const dmg = Math.min(Math.max(0, updatedActor.hp - 1), dot);
    if (dmg > 0) {
      updatedActor.hp -= dmg;
      popups.push({ unitId: updatedActor.id, text: `ไฟไหม้ -${dmg}`, color: '#fb923c' });
    }
    updatedActor.burnTurns = (updatedActor.burnTurns ?? 1) - 1;
  }
  if ((updatedActor.bleedTurns ?? 0) > 0) {
    const dot = Math.max(4, Math.round(updatedActor.maxHp * 0.045));
    const dmg = Math.min(Math.max(0, updatedActor.hp - 1), dot);
    if (dmg > 0) {
      updatedActor.hp -= dmg;
      popups.push({ unitId: updatedActor.id, text: `เลือดไหล -${dmg}`, color: '#f43f5e' });
    }
    updatedActor.bleedTurns = (updatedActor.bleedTurns ?? 1) - 1;
  }
  if ((updatedActor.poisonTurns ?? 0) > 0) {
    const dot = Math.max(4, Math.round(updatedActor.maxHp * 0.05));
    const dmg = Math.min(Math.max(0, updatedActor.hp - 1), dot);
    if (dmg > 0) {
      updatedActor.hp -= dmg;
      popups.push({ unitId: updatedActor.id, text: `พิษ -${dmg}`, color: '#c084fc' });
    }
    updatedActor.poisonTurns = (updatedActor.poisonTurns ?? 1) - 1;
  }

  // On-Action Signature Passives (Turn Ramp, Mana Regen, Aura Heals/Batteries!)
  if (actorPassive.kind === 'escanor_high_noon') {
    const nextP = Math.min(5, (updatedActor.passiveStacks ?? 0) + 1);
    updatedActor.passiveStacks = nextP;
    const noonShield = Math.round(updatedActor.atk * 0.45);
    updatedActor.shield = Math.min(Math.round(updatedActor.maxHp * 0.85), updatedActor.shield + noonShield);
    popups.push({ unitId: updatedActor.id, text: `เที่ยงตรง +${nextP * 18}% ATK!`, color: '#fbbf24' });
  } else if (actorPassive.kind === 'tensa_ramp') {
    const nextP = Math.min(5, (updatedActor.passiveStacks ?? 0) + 1);
    updatedActor.passiveStacks = nextP;
    popups.push({ unitId: updatedActor.id, text: `เท็นสะ +${nextP * 15}% ATK`, color: '#a855f7' });
  } else if (actorPassive.kind === 'mereo_blazing_ramp') {
    const nextP = Math.min(6, (updatedActor.passiveStacks ?? 0) + 1);
    updatedActor.passiveStacks = nextP;
    popups.push({ unitId: updatedActor.id, text: `เพลิงคลั่ง +${nextP * 12}% ATK`, color: '#f97316' });
  } else if (actorPassive.kind === 'yuno_mana_beloved') {
    updatedActor.mp = Math.min(updatedActor.maxMp, updatedActor.mp + 15);
    popups.push({ unitId: updatedActor.id, text: 'มานา +15', color: '#4ade80' });
  } else if (actorPassive.kind === 'rimuru_raphael') {
    updatedActor.mp = Math.min(updatedActor.maxMp, updatedActor.mp + 15);
    updatedActor.ult = Math.min(100, updatedActor.ult + 12);
    const sh = Math.round(updatedActor.atk * 0.55);
    updatedActor.shield = Math.min(Math.round(updatedActor.maxHp * 0.85), updatedActor.shield + sh);
    popups.push({ unitId: updatedActor.id, text: 'ราฟาเอล +MP/โล่!', color: '#67e8f9' });
  } else if (actorPassive.kind === 'tanjiro_breath_flow' && updatedActor.hp < updatedActor.maxHp) {
    const h = Math.round(updatedActor.maxHp * 0.12);
    updatedActor.hp = Math.min(updatedActor.maxHp, updatedActor.hp + h);
    popups.push({ unitId: updatedActor.id, text: `ปราณ +${h} HP`, color: '#56e39f' });
  } else if (actorPassive.kind === 'saber_avalon' && updatedActor.hp < updatedActor.maxHp) {
    const h = Math.round(updatedActor.maxHp * 0.1);
    updatedActor.hp = Math.min(updatedActor.maxHp, updatedActor.hp + h);
    popups.push({ unitId: updatedActor.id, text: `อวาลอน +${h} HP`, color: '#ffd166' });
  } else if (actorPassive.kind === 'madoka_miracle') {
    const injured = nextAllies
      .filter((a) => a.hp > 0 && a.hp < a.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (injured) {
      const h = Math.round(injured.maxHp * 0.12);
      injured.hp = Math.min(injured.maxHp, injured.hp + h);
      popups.push({ unitId: injured.id, text: `พรมาโดกะ +${h}`, color: '#f9a8d4' });
    }
  } else if (actorPassive.kind === 'whis_rewind_aura') {
    for (const a of nextAllies) {
      if (a.hp > 0) a.ult = Math.min(100, a.ult + 8);
    }
    popups.push({ unitId: updatedActor.id, text: 'เวลาวิส +8% ULT ทีม', color: '#7dd3fc' });
  } else if (actorPassive.kind === 'aqua_war_aura') {
    for (const a of nextAllies) {
      if (a.hp > 0) a.mp = Math.min(a.maxMp, a.mp + 10);
    }
  } else if (actorPassive.kind === 'team_atk_banner' && skill.ultCost > 0) {
    for (const a of nextAllies) {
      if (a.hp > 0) a.atkBuffTurns = Math.max(a.atkBuffTurns, 2);
    }
    popups.push({ unitId: updatedActor.id, text: 'ธงรบ ATK+30% ทีม!', color: '#ffd166' });
  }

  // HP Sacrifice mechanic (Berserker / Demon blood / Hollow power)
  if (skill.hpCostRatio && skill.hpCostRatio > 0 && updatedActor.hp > 1) {
    const costHp = Math.min(updatedActor.hp - 1, Math.max(1, Math.round(updatedActor.maxHp * skill.hpCostRatio)));
    updatedActor.hp -= costHp;
    popups.push({ unitId: updatedActor.id, text: `-${costHp} สละเลือด`, color: '#ff4d6d' });
  }

  // Hero-specific Resonance Stacks (Consume for mega burst, or Gain!)
  let stackMult = 1.0;
  if (skill.consumeStacks && (updatedActor.heroStacks ?? 0) > 0) {
    const consumed = updatedActor.heroStacks ?? 0;
    stackMult = 1 + consumed * 0.28;
    updatedActor.heroStacks = 0;
    popups.push({
      unitId: updatedActor.id,
      text: `ปลดปล่อย ${updatedActor.heroStackLabel ?? 'สแต็ก'} x${consumed}!`,
      color: '#ffd166',
      isCrit: true,
    });
  }
  if (skill.gainStack && skill.gainStack > 0) {
    const nextStacks = Math.min(5, (updatedActor.heroStacks ?? 0) + skill.gainStack);
    updatedActor.heroStacks = nextStacks;
    if (skill.stackLabel) updatedActor.heroStackLabel = skill.stackLabel;
    popups.push({
      unitId: updatedActor.id,
      text: `${skill.stackLabel ?? updatedActor.heroStackLabel ?? 'พลัง'} x${nextStacks}`,
      color: skill.accentColor,
    });
  }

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

    const hits = Math.max(1, skill.hitCount ?? 1);
    const perHitMult = hits > 1 ? (skill.dmgMultiplier * 1.04) / hits : skill.dmgMultiplier;

    for (const target of targets) {
      const idx = nextEnemies.findIndex((e) => e.id === target.id);
      if (idx < 0) continue;
      const extraExec = sigBonus?.extraEffect === 'execute_nova' ? 0.35 : 0;
      let targetSumDmg = 0;
      let anyCrit = false;

      for (let h = 0; h < hits; h += 1) {
        if (nextEnemies[idx].hp <= 0) break;
        const { damage, isCrit } = calcDamage(
          updatedActor,
          nextEnemies[idx],
          perHitMult * sigMult,
          (skill.bonusCrit ?? 0) + (sigBonus?.extraEffect === 'execute_nova' ? 15 : 0),
          skill.armorPierce ?? 0,
          (skill.executeBonus ?? 0) + extraExec,
          rng,
          {
            bonusPerDebuff: skill.bonusPerDebuff,
            berserkScaling: skill.berserkScaling,
            shieldScaling: skill.shieldScaling,
            spdScaling: skill.spdScaling,
            stackMult,
            isSingleTarget: skill.targetType === 'single_enemy',
          }
        );
        const applied = applyDamageToUnit(nextEnemies[idx], damage);
        nextEnemies[idx] = applied.next;
        totalDmg += damage;
        targetSumDmg += damage;
        if (isCrit) anyCrit = true;

        // Show up to 3 individual popups for multi-hit feel
        if (hits <= 3 || h < 3) {
          popups.push({
            unitId: target.id,
            text: isCrit ? `CRIT -${damage}!` : `-${damage}`,
            color: isCrit ? '#ffd166' : '#ffffff',
            isCrit,
          });
        }
      }
      if (hits > 3 && targetSumDmg > 0) {
        popups.push({
          unitId: target.id,
          text: `${hits} ฮิต รวม -${targetSumDmg}!`,
          color: skill.accentColor,
          isCrit: anyCrit,
        });
      }
      targetIds.push(target.id);

      // Apply Tactical Debuffs & Control Effects to living target!
      const tgt = nextEnemies[idx];
      if (tgt.hp > 0) {
        if (skill.applyBurnTurns) {
          tgt.burnTurns = Math.max(tgt.burnTurns ?? 0, skill.applyBurnTurns);
          tgt.burnPower = Math.max(tgt.burnPower ?? 0, Math.round(updatedActor.atk * 0.55));
          popups.push({ unitId: target.id, text: `เผาไหม้ ${skill.applyBurnTurns}T`, color: '#ff7b3b' });
        }
        if (skill.applyBleedTurns) {
          tgt.bleedTurns = Math.max(tgt.bleedTurns ?? 0, skill.applyBleedTurns);
          tgt.bleedPower = Math.max(tgt.bleedPower ?? 0, Math.round(updatedActor.atk * 0.58));
          popups.push({ unitId: target.id, text: `เลือดไหล ${skill.applyBleedTurns}T`, color: '#ff4d6d' });
        }
        if (skill.applyPoisonTurns) {
          tgt.poisonTurns = Math.max(tgt.poisonTurns ?? 0, skill.applyPoisonTurns);
          popups.push({ unitId: target.id, text: `ติดพิษ ${skill.applyPoisonTurns}T`, color: '#a855f7' });
        }
        if (skill.applyDefBreakTurns) {
          tgt.defBreakTurns = Math.max(tgt.defBreakTurns ?? 0, skill.applyDefBreakTurns);
          popups.push({ unitId: target.id, text: 'เกราะแตก!', color: '#f97316' });
        }
        if (skill.applyAtkDownTurns) {
          tgt.atkDownTurns = Math.max(tgt.atkDownTurns ?? 0, skill.applyAtkDownTurns);
          popups.push({ unitId: target.id, text: 'ATK-30%', color: '#94a3b8' });
        }
        if (skill.applyMarkTurns) {
          tgt.markTurns = Math.max(tgt.markTurns ?? 0, skill.applyMarkTurns);
          popups.push({ unitId: target.id, text: 'ประทับตรา +30%', color: '#f43f5e' });
        }
        if (skill.applyStunChance && rng() < skill.applyStunChance) {
          tgt.stunTurns = Math.max(tgt.stunTurns ?? 0, 1);
          popups.push({ unitId: target.id, text: 'มึนงง! ข้ามเทิร์น', color: '#67e8f9', isCrit: true });
        }
        if (skill.gaugeReduce && skill.gaugeReduce > 0) {
          tgt.actionGauge = Math.max(0, tgt.actionGauge - skill.gaugeReduce * 10);
          popups.push({ unitId: target.id, text: `-${skill.gaugeReduce}% เกจ`, color: '#38bdf8' });
        }
        // Detonate all active DoTs on target for instant explosive damage!
        if (skill.detonateDots) {
          const burnBurst = (tgt.burnTurns ?? 0) * (tgt.burnPower ?? Math.round(updatedActor.atk * 0.5));
          const bleedBurst = (tgt.bleedTurns ?? 0) * (tgt.bleedPower ?? Math.round(updatedActor.atk * 0.55));
          const poisonBurst = (tgt.poisonTurns ?? 0) * Math.round(tgt.maxHp * 0.07);
          const detDmg = Math.round((burnBurst + bleedBurst + poisonBurst) * 1.15);
          if (detDmg > 0) {
            const detApplied = applyDamageToUnit(tgt, detDmg);
            nextEnemies[idx] = {
              ...detApplied.next,
              burnTurns: 0,
              bleedTurns: 0,
              poisonTurns: 0,
            };
            totalDmg += detDmg;
            popups.push({
              unitId: target.id,
              text: `ระเบิดสถานะ -${detDmg}!`,
              color: '#ff5733',
              isCrit: true,
            });
          }
        }
      }

      // Signature Extra Effect: Burn Burst true bonus hit!
      if (sigBonus?.extraEffect === 'burn_burst' && nextEnemies[idx].hp > 0) {
        const burnDmg = Math.max(8, Math.round(targetSumDmg * 0.25));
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

      // Hero-Specific Offensive Passives (Irreplaceable Tactical Triggers!)
      if (actorPassive.kind === 'hakai_execute' && nextEnemies[idx].hp > 0) {
        if (!nextEnemies[idx].isBoss && nextEnemies[idx].hp <= nextEnemies[idx].maxHp * 0.22) {
          totalDmg += nextEnemies[idx].hp;
          nextEnemies[idx].hp = 0;
          popups.push({ unitId: target.id, text: 'ฮาไค! ลบสสาร!', color: '#d946ef', isCrit: true });
        } else if (nextEnemies[idx].isBoss) {
          const hakaiBonus = Math.max(10, Math.round(targetSumDmg * 0.25));
          nextEnemies[idx] = applyDamageToUnit(nextEnemies[idx], hakaiBonus).next;
          totalDmg += hakaiBonus;
          popups.push({ unitId: target.id, text: `ฮาไค -${hakaiBonus}!`, color: '#c084fc', isCrit: true });
        }
      } else if (
        actorPassive.kind === 'sukuna_shrine_cut' &&
        nextEnemies[idx].hp > 0 &&
        nextEnemies[idx].hp < nextEnemies[idx].maxHp * 0.5
      ) {
        const cleave = Math.max(10, Math.round(updatedActor.atk * 0.48));
        nextEnemies[idx] = applyDamageToUnit(nextEnemies[idx], cleave).next;
        totalDmg += cleave;
        popups.push({ unitId: target.id, text: `คลีฟซ้ำ! -${cleave}`, color: '#fb7185', isCrit: true });
      } else if (
        actorPassive.kind === 'kirito_dual_followup' &&
        nextEnemies[idx].hp > 0 &&
        rng() < 0.5
      ) {
        const follow = Math.max(10, Math.round(updatedActor.atk * 0.55));
        nextEnemies[idx] = applyDamageToUnit(nextEnemies[idx], follow).next;
        totalDmg += follow;
        popups.push({ unitId: target.id, text: `ดาบคู่ซ้ำ! -${follow}`, color: '#38bdf8', isCrit: true });
      } else if (actorPassive.kind === 'asta_antimagic' && nextEnemies[idx].hp > 0) {
        if (nextEnemies[idx].shield > 0) {
          nextEnemies[idx].shield = 0;
          popups.push({ unitId: target.id, text: 'ลบล้างโล่!', color: '#ef4444' });
        }
        const antiDmg = Math.max(8, Math.round(targetSumDmg * 0.25));
        nextEnemies[idx] = applyDamageToUnit(nextEnemies[idx], antiDmg).next;
        totalDmg += antiDmg;
        updatedActor.defBuffTurns = Math.max(updatedActor.defBuffTurns ?? 0, 2);
        popups.push({ unitId: target.id, text: `แอนตี้เมจิก -${antiDmg}`, color: '#ef4444' });
      } else if (actorPassive.kind === 'madara_sixpaths' && nextEnemies[idx].hp > 0) {
        if (nextEnemies[idx].shield > 0) {
          nextEnemies[idx].shield = 0;
          popups.push({ unitId: target.id, text: 'สัจจะลบล้างโล่!', color: '#c084fc' });
        }
        const sixDmg = Math.max(10, Math.round(targetSumDmg * 0.2));
        nextEnemies[idx] = applyDamageToUnit(nextEnemies[idx], sixDmg).next;
        totalDmg += sixDmg;
        popups.push({ unitId: target.id, text: `หกวิถี -${sixDmg}`, color: '#c084fc' });
      } else if (actorPassive.kind === 'baryon_drain' && nextEnemies[idx].hp > 0) {
        nextEnemies[idx].actionGauge = Math.max(0, nextEnemies[idx].actionGauge - 150);
        updatedActor.heroStacks = Math.min(5, (updatedActor.heroStacks ?? 0) + 1);
        popups.push({ unitId: target.id, text: 'บาเรียน -15% เกจ', color: '#fb923c' });
      } else if (actorPassive.kind === 'yuno_mana_beloved' && nextEnemies[idx].hp > 0) {
        nextEnemies[idx].actionGauge = Math.max(0, nextEnemies[idx].actionGauge - 120);
      } else if (actorPassive.kind === 'mereo_blazing_ramp' && nextEnemies[idx].hp > 0) {
        nextEnemies[idx].burnTurns = Math.max(nextEnemies[idx].burnTurns ?? 0, 1);
        nextEnemies[idx].burnPower = Math.max(nextEnemies[idx].burnPower ?? 0, Math.round(updatedActor.atk * 0.55));
      } else if (actorPassive.kind === 'tanjiro_breath_flow' && (nextEnemies[idx].burnTurns ?? 0) > 0) {
        nextEnemies[idx].burnTurns = (nextEnemies[idx].burnTurns ?? 0) + 1;
      }

      if (anyCrit) {
        if (actorPassive.kind === 'adolla_crit_gauge') {
          updatedActor.actionGauge = Math.min(ACTION_THRESHOLD * 1.2, updatedActor.actionGauge + 250);
          popups.push({ unitId: updatedActor.id, text: 'อะโดลล่า +25% เกจ!', color: '#fb923c' });
        } else if (actorPassive.kind === 'sasuke_rinnegan') {
          updatedActor.actionGauge = Math.min(ACTION_THRESHOLD * 1.2, updatedActor.actionGauge + 200);
          popups.push({ unitId: updatedActor.id, text: 'เนตรสังสาระ +20% เกจ!', color: '#a855f7' });
        } else if (actorPassive.kind === 'crit_assassin') {
          updatedActor.mp = Math.min(updatedActor.maxMp, updatedActor.mp + 12);
          updatedActor.ult = Math.min(100, updatedActor.ult + 10);
        }
      }
    }
    logText += ` ดาเมจ ${totalDmg}!`;

    const totalLifesteal =
      (skill.lifestealRatio ?? 0) +
      (sigBonus?.extraEffect === 'lifesteal' ? 0.22 : 0) +
      (actorPassive.kind === 'vampire_duelist' ? 0.18 : 0);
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

  // Self-only defensive/stance buffs (Taunt, Counter, Invincible on offensive skills)
  const teamInvincible = Boolean(
    skill.buffInvincibleTurns &&
      (skill.targetType === 'all_allies' || (heroDef.role === 'tank' && skill.ultCost > 0))
  );
  if (skill.buffTauntTurns) {
    updatedActor.tauntTurns = Math.max(updatedActor.tauntTurns ?? 0, skill.buffTauntTurns);
    popups.push({ unitId: updatedActor.id, text: `ยั่วยุ ${skill.buffTauntTurns}T`, color: '#ffd166' });
  }
  if (skill.buffCounterTurns && skill.targetType !== 'all_allies') {
    updatedActor.counterTurns = Math.max(updatedActor.counterTurns ?? 0, skill.buffCounterTurns);
    popups.push({ unitId: updatedActor.id, text: `เคาน์เตอร์ ${skill.buffCounterTurns}T`, color: '#fb923c' });
  }
  if (skill.buffInvincibleTurns && !teamInvincible) {
    updatedActor.invincibleTurns = Math.max(updatedActor.invincibleTurns ?? 0, skill.buffInvincibleTurns);
    popups.push({ unitId: updatedActor.id, text: `อมตะ ${skill.buffInvincibleTurns}T`, color: '#e0f2fe' });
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

  // Self-Only Stance / Transformation Skills (targetType === 'self')!
  if (skill.targetType === 'self') {
    if (skill.cleanseDebuffs) {
      updatedActor.burnTurns = 0;
      updatedActor.bleedTurns = 0;
      updatedActor.poisonTurns = 0;
      updatedActor.stunTurns = 0;
      updatedActor.defBreakTurns = 0;
      updatedActor.atkDownTurns = 0;
      updatedActor.markTurns = 0;
      popups.push({ unitId: updatedActor.id, text: 'ล้างดีบัฟ!', color: '#a5f3fc' });
    }
    if (skill.healMultiplier) {
      const healAmt = Math.round(updatedActor.atk * skill.healMultiplier * sigMult * stackMult);
      updatedActor.hp = Math.min(updatedActor.maxHp, updatedActor.hp + healAmt);
      popups.push({ unitId: updatedActor.id, text: `ฮีลตัวเอง +${healAmt}`, color: '#56e39f' });
    }
    if (skill.shieldMultiplier) {
      const shieldAmt = Math.round(updatedActor.atk * skill.shieldMultiplier * sigMult * stackMult);
      updatedActor.shield = Math.min(Math.round(updatedActor.maxHp * 0.85), updatedActor.shield + shieldAmt);
      popups.push({ unitId: updatedActor.id, text: `โล่ตัวเอง +${shieldAmt}`, color: '#67e8f9' });
    }
    if (skill.buffAtkTurns) {
      updatedActor.atkBuffTurns = Math.max(updatedActor.atkBuffTurns, skill.buffAtkTurns);
      popups.push({ unitId: updatedActor.id, text: 'บัฟตัวเอง ATK+30%', color: '#ffd166' });
    }
    if (skill.buffDefTurns) {
      updatedActor.defBuffTurns = Math.max(updatedActor.defBuffTurns ?? 0, skill.buffDefTurns);
      popups.push({ unitId: updatedActor.id, text: 'เกราะตัวเอง DEF+45%', color: '#67e8f9' });
    }
    if (skill.buffCritTurns) {
      updatedActor.critBuffTurns = Math.max(updatedActor.critBuffTurns, skill.buffCritTurns);
      popups.push({ unitId: updatedActor.id, text: 'CRIT+20%', color: '#fbbf24' });
    }
    if (skill.buffSpdTurns) {
      updatedActor.spdBuffTurns = Math.max(updatedActor.spdBuffTurns ?? 0, skill.buffSpdTurns);
      popups.push({ unitId: updatedActor.id, text: 'SPD+30%', color: '#38bdf8' });
    }
    if (!targetIds.includes(updatedActor.id)) targetIds.push(updatedActor.id);
    logText += ' เปิดโหมดเสริมพลังตัวเอง!';
  }

  if (
    skill.targetType !== 'self' &&
    (skill.healMultiplier ||
      skill.shieldMultiplier ||
      skill.buffAtkTurns ||
      skill.buffDefTurns ||
      skill.buffCritTurns ||
      skill.buffSpdTurns ||
      (skill.buffCounterTurns && skill.targetType === 'all_allies') ||
      (skill.buffInvincibleTurns && skill.targetType === 'all_allies') ||
      skill.cleanseDebuffs ||
      skill.teamGaugeBoost ||
      skill.grantTeamUlt ||
      skill.reviveAllies ||
      skill.teamMpRestore)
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
      if (skill.cleanseDebuffs) {
        ally.burnTurns = 0;
        ally.bleedTurns = 0;
        ally.poisonTurns = 0;
        ally.stunTurns = 0;
        ally.defBreakTurns = 0;
        ally.atkDownTurns = 0;
        ally.markTurns = 0;
        popups.push({ unitId: ally.id, text: 'ล้างดีบัฟ!', color: '#a5f3fc' });
      }
      if (skill.healMultiplier) {
        const healAmt = Math.round(updatedActor.atk * skill.healMultiplier * sigMult * stackMult);
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        popups.push({ unitId: ally.id, text: `+${healAmt} HP`, color: '#56e39f' });
      }
      if (skill.shieldMultiplier) {
        const shieldAmt = Math.round(updatedActor.atk * skill.shieldMultiplier * sigMult * stackMult);
        ally.shield = Math.min(Math.round(ally.maxHp * 0.85), ally.shield + shieldAmt);
        popups.push({ unitId: ally.id, text: `+${shieldAmt} โล่`, color: '#67e8f9' });
      }
      if (skill.teamMpRestore) {
        ally.mp = Math.min(ally.maxMp, ally.mp + skill.teamMpRestore);
        popups.push({ unitId: ally.id, text: `+${skill.teamMpRestore} MP`, color: '#38bdf8' });
      }
      if (skill.grantTeamUlt) {
        ally.ult = Math.min(100, ally.ult + skill.grantTeamUlt);
        popups.push({ unitId: ally.id, text: `+${skill.grantTeamUlt}% ULT`, color: '#ffd166' });
      }
      if (skill.teamGaugeBoost && skill.teamGaugeBoost > 0) {
        ally.actionGauge = Math.min(ACTION_THRESHOLD * 1.5, ally.actionGauge + skill.teamGaugeBoost * 10);
        popups.push({ unitId: ally.id, text: `+${skill.teamGaugeBoost}% เกจ`, color: '#38bdf8' });
      }
      if (skill.buffAtkTurns) {
        ally.atkBuffTurns = Math.max(ally.atkBuffTurns, skill.buffAtkTurns);
        popups.push({ unitId: ally.id, text: 'ATK+30%', color: '#ffd166' });
      }
      if (skill.buffDefTurns) {
        ally.defBuffTurns = Math.max(ally.defBuffTurns ?? 0, skill.buffDefTurns);
        popups.push({ unitId: ally.id, text: 'DEF+45%', color: '#67e8f9' });
      }
      if (skill.buffCritTurns) {
        ally.critBuffTurns = Math.max(ally.critBuffTurns, skill.buffCritTurns);
      }
      if (skill.buffSpdTurns) {
        ally.spdBuffTurns = Math.max(ally.spdBuffTurns ?? 0, skill.buffSpdTurns);
        popups.push({ unitId: ally.id, text: 'SPD+30%', color: '#38bdf8' });
      }
      if (skill.buffCounterTurns && skill.targetType === 'all_allies') {
        ally.counterTurns = Math.max(ally.counterTurns ?? 0, skill.buffCounterTurns);
        popups.push({ unitId: ally.id, text: 'เคาน์เตอร์!', color: '#fb923c' });
      }
      if (skill.buffInvincibleTurns && teamInvincible) {
        ally.invincibleTurns = Math.max(ally.invincibleTurns ?? 0, skill.buffInvincibleTurns);
        popups.push({ unitId: ally.id, text: 'อมตะ!', color: '#e0f2fe' });
      }
      if (!targetIds.includes(ally.id)) targetIds.push(ally.id);
    }
    if (!skill.dmgMultiplier) logText += ' เสริมพลังทั้งทีม!';
  }

  if (updatedActor.atkBuffTurns > 0 && !(skill.targetType === 'self' && skill.buffAtkTurns)) {
    updatedActor.atkBuffTurns -= 1;
  }
  if ((updatedActor.defBuffTurns ?? 0) > 0 && !skill.buffDefTurns) {
    updatedActor.defBuffTurns = (updatedActor.defBuffTurns ?? 1) - 1;
  }
  if (updatedActor.critBuffTurns > 0 && !(skill.targetType === 'self' && skill.buffCritTurns)) {
    updatedActor.critBuffTurns -= 1;
  }
  if ((updatedActor.spdBuffTurns ?? 0) > 0 && !(skill.targetType === 'self' && skill.buffSpdTurns)) {
    updatedActor.spdBuffTurns = (updatedActor.spdBuffTurns ?? 1) - 1;
  }
  if ((updatedActor.counterTurns ?? 0) > 0 && !skill.buffCounterTurns) {
    updatedActor.counterTurns = (updatedActor.counterTurns ?? 1) - 1;
  }
  if ((updatedActor.tauntTurns ?? 0) > 0 && !skill.buffTauntTurns) {
    updatedActor.tauntTurns = (updatedActor.tauntTurns ?? 1) - 1;
  }
  if ((updatedActor.invincibleTurns ?? 0) > 0 && !skill.buffInvincibleTurns) {
    updatedActor.invincibleTurns = (updatedActor.invincibleTurns ?? 1) - 1;
  }
  if ((updatedActor.defBreakTurns ?? 0) > 0) {
    updatedActor.defBreakTurns = (updatedActor.defBreakTurns ?? 1) - 1;
  }
  if ((updatedActor.atkDownTurns ?? 0) > 0) {
    updatedActor.atkDownTurns = (updatedActor.atkDownTurns ?? 1) - 1;
  }
  if ((updatedActor.markTurns ?? 0) > 0) {
    updatedActor.markTurns = (updatedActor.markTurns ?? 1) - 1;
  }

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
    skillId: skill.id,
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

  // Extra Turn mechanic: actor immediately gets another turn if enemies still live!
  if (skill.extraTurn && remainingEnemies.length > 0 && updatedActor.hp > 0) {
    popups.push({ unitId: updatedActor.id, text: 'เทิร์นเสริม!', color: '#ffd166', isCrit: true });
    return {
      ...battle,
      allies: nextAllies,
      enemies: nextEnemies,
      turnNumber: battle.turnNumber,
      phase: 'player_turn',
      activeAllyId: updatedActor.id,
      activeEnemyId: null,
      turnOrderPreview: computeTurnOrderPreview(nextAllies, nextEnemies, updatedActor.id),
      selectedEnemyId: nextSelectedEnemy,
      logs: [`${logText} + ได้เทิร์นเสริมทันที!`, ...battle.logs].slice(0, 6),
      lastAction,
    };
  }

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

  const enemyIdx = nextEnemies.findIndex((e) => e.id === battle.activeEnemyId && e.hp > 0);
  const enemy = enemyIdx >= 0 ? nextEnemies[enemyIdx] : undefined;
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

  const popups: BattleHitPopup[] = [];
  const targetIds: string[] = [];

  // 1. Start-of-turn DoT Ticks (Burn / Bleed / Poison) — boosted by Ainz (+50%) or DoT Master (+40%)!
  const dotAmp = nextAllies.some(
    (a) => a.hp > 0 && a.heroId && HERO_MAP[a.heroId] && getHeroPassive(HERO_MAP[a.heroId]).kind === 'ainz_despair_dot'
  )
    ? 1.5
    : nextAllies.some(
          (a) => a.hp > 0 && a.heroId && HERO_MAP[a.heroId] && getHeroPassive(HERO_MAP[a.heroId]).kind === 'dot_master'
        )
      ? 1.4
      : 1.0;

  let dotDmgTotal = 0;
  if ((enemy.burnTurns ?? 0) > 0) {
    const dmg = Math.max(8, Math.round((enemy.burnPower ?? Math.round(enemy.maxHp * 0.06)) * dotAmp));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.burnTurns = (enemy.burnTurns ?? 1) - 1;
    dotDmgTotal += dmg;
    popups.push({ unitId: enemy.id, text: `ไฟไหม้ -${dmg}`, color: '#ff7b3b' });
  }
  if (enemy.hp > 0 && (enemy.bleedTurns ?? 0) > 0) {
    const dmg = Math.max(8, Math.round((enemy.bleedPower ?? Math.round(enemy.maxHp * 0.06)) * dotAmp));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.bleedTurns = (enemy.bleedTurns ?? 1) - 1;
    dotDmgTotal += dmg;
    popups.push({ unitId: enemy.id, text: `เลือดไหล -${dmg}`, color: '#ff4d6d' });
  }
  if (enemy.hp > 0 && (enemy.poisonTurns ?? 0) > 0) {
    const dmg = Math.max(10, Math.round(enemy.maxHp * 0.07));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.poisonTurns = (enemy.poisonTurns ?? 1) - 1;
    dotDmgTotal += dmg;
    popups.push({ unitId: enemy.id, text: `พิษ -${dmg}`, color: '#a855f7' });
  }

  // If DoT finished the enemy off, skip their attack!
  if (enemy.hp <= 0) {
    actionSeqCounter += 1;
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
      selectedEnemyId: nextEnemies.find((e) => e.hp > 0)?.id ?? null,
      logs: [`${enemy.name} ล้มลงจากความเสียหายต่อเนื่อง (-${dotDmgTotal})!`, ...battle.logs].slice(0, 6),
      lastAction: {
        seq: actionSeqCounter,
        actorId: enemy.id,
        actorSide: 'enemy',
        targetIds: [enemy.id],
        vfxType: 'fire_rain',
        accentColor: '#ff7b3b',
        skillName: 'ความเสียหายต่อเนื่อง',
        popups,
      },
    };
  }

  // 2. Stun / Freeze check -> skips turn cleanly!
  if ((enemy.stunTurns ?? 0) > 0) {
    enemy.stunTurns = (enemy.stunTurns ?? 1) - 1;
    if ((enemy.defBreakTurns ?? 0) > 0) enemy.defBreakTurns = (enemy.defBreakTurns ?? 1) - 1;
    if ((enemy.atkDownTurns ?? 0) > 0) enemy.atkDownTurns = (enemy.atkDownTurns ?? 1) - 1;
    if ((enemy.markTurns ?? 0) > 0) enemy.markTurns = (enemy.markTurns ?? 1) - 1;
    actionSeqCounter += 1;
    popups.push({ unitId: enemy.id, text: 'มึนงง! ข้ามเทิร์น', color: '#67e8f9', isCrit: true });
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
      logs: [`${enemy.name} ติดสถานะมึนงง/แช่แข็ง ไม่สามารถออกท่าได้!`, ...battle.logs].slice(0, 6),
      lastAction: {
        seq: actionSeqCounter,
        actorId: enemy.id,
        actorSide: 'enemy',
        targetIds: [enemy.id],
        vfxType: 'blizzard',
        accentColor: '#67e8f9',
        skillName: 'ติดสถานะข้ามเทิร์น',
        popups,
      },
    };
  }

  const intent = enemy.intent ?? { type: 'single', label: 'โจมตี', multiplier: 1.0 };
  const aliveAllies = nextAllies.filter((a) => a.hp > 0);
  if (aliveAllies.length === 0) {
    return { ...battle, phase: 'defeat', activeAllyId: null, activeEnemyId: null };
  }

  let totalDmg = 0;
  let counterLog = '';
  let effectLog = '';

  // Handle Enemy Self-Buff / Shield Enrage Intent!
  if (intent.type === 'buff') {
    const shieldGain = Math.max(25, Math.round(enemy.maxHp * (enemy.isBoss ? 0.14 : 0.18)));
    enemy.shield = Math.min(Math.round(enemy.maxHp * 0.45), enemy.shield + shieldGain);
    enemy.atkBuffTurns = Math.max(enemy.atkBuffTurns, 2);
    if (enemy.isBoss) {
      enemy.spdBuffTurns = Math.max(enemy.spdBuffTurns ?? 0, 2);
    }
    targetIds.push(enemy.id);
    popups.push({ unitId: enemy.id, text: `เกราะ +${shieldGain}`, color: '#67e8f9', isCrit: true });
    popups.push({
      unitId: enemy.id,
      text: enemy.isBoss ? 'ATK+30% & SPD+!' : 'ATK+30%!',
      color: '#ffd166',
    });
    effectLog = ` · ได้เกราะ +${shieldGain} และบัฟคลั่ง!`;
  } else {
    let targets: BattleUnit[] = [];
    if (intent.type === 'aoe') {
      targets = aliveAllies;
    } else {
      const taunters = aliveAllies.filter((a) => (a.tauntTurns ?? 0) > 0);
      if (taunters.length > 0) {
        targets = [taunters[0]];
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
    }

    const hitCount = Math.max(1, intent.hits ?? 1);
    const perHitMult = intent.multiplier / hitCount;
    const armorPierce = intent.armorPierce ?? 0;
    let totalLifesteal = 0;

    for (const target of targets) {
      const idx = nextAllies.findIndex((a) => a.id === target.id);
      if (idx < 0) continue;
      const tHero = nextAllies[idx].heroId ? HERO_MAP[nextAllies[idx].heroId!] : undefined;
      const tPassive = tHero ? getHeroPassive(tHero).kind : undefined;

      // Gojo Limitless Passive: Every 2nd hit is 100% nullified + reflects pulse!
      if (tPassive === 'limitless_barrier') {
        const curHits = (nextAllies[idx].passiveHitCounter ?? 0) + 1;
        nextAllies[idx].passiveHitCounter = curHits;
        if (curHits % 2 === 0) {
          targetIds.push(target.id);
          popups.push({ unitId: target.id, text: 'มุเก็น! ไร้สัมผัส!', color: '#38bdf8', isCrit: true });
          if (enemy.hp > 0) {
            const pulse = Math.max(10, Math.round(nextAllies[idx].atk * 0.6));
            const cApplied = applyDamageToUnit(enemy, pulse);
            nextEnemies[enemyIdx] = cApplied.next;
            Object.assign(enemy, cApplied.next);
            popups.push({ unitId: enemy.id, text: `สะท้อนมุเก็น -${pulse}`, color: '#38bdf8' });
          }
          continue;
        }
      }

      // Itachi Mangekyo Evade Passive: 35% evade + Amaterasu Burn!
      if (tPassive === 'mangekyo_evade' && rng() < 0.35) {
        targetIds.push(target.id);
        popups.push({ unitId: target.id, text: 'หลบเนตรหมื่นบุปผา!', color: '#ef4444', isCrit: true });
        enemy.burnTurns = Math.max(enemy.burnTurns ?? 0, 2);
        enemy.burnPower = Math.max(enemy.burnPower ?? 0, Math.round(nextAllies[idx].atk * 0.6));
        popups.push({ unitId: enemy.id, text: 'อามาเทราสึ 2T!', color: '#dc2626' });
        continue;
      }

      let targetHitTotal = 0;
      let targetInvuln = false;
      for (let h = 0; h < hitCount; h += 1) {
        if (nextAllies[idx].hp <= 0) break;
        const { damage, isCrit } = calcDamage(
          enemy,
          nextAllies[idx],
          perHitMult,
          0,
          armorPierce,
          0,
          rng
        );
        const applied = applyDamageToUnit(nextAllies[idx], damage);
        nextAllies[idx] = applied.next;
        if (applied.invulnerable) targetInvuln = true;

        // Guts Berserker Endure Passive: Survive fatal damage once with 1 HP + Invincible + Full ULT!
        if (
          tPassive === 'guts_berserk_endure' &&
          nextAllies[idx].hp <= 0 &&
          !nextAllies[idx].passiveTriggered
        ) {
          nextAllies[idx].hp = 1;
          nextAllies[idx].passiveTriggered = true;
          nextAllies[idx].invincibleTurns = Math.max(nextAllies[idx].invincibleTurns ?? 0, 1);
          nextAllies[idx].atkBuffTurns = Math.max(nextAllies[idx].atkBuffTurns, 3);
          nextAllies[idx].ult = 100;
          popups.push({ unitId: target.id, text: 'เกราะคลั่ง! อมตะรอดตาย + ULT 100%!', color: '#dc2626', isCrit: true });
        }

        const dealt = applied.invulnerable ? 0 : damage;
        totalDmg += dealt;
        targetHitTotal += dealt;
        popups.push({
          unitId: target.id,
          text: applied.invulnerable
            ? 'อมตะ! ไร้ผล'
            : applied.absorbed >= damage
              ? `ป้องกัน! (${damage})`
              : isCrit
                ? `CRIT -${damage}!`
                : `-${damage}`,
          color: applied.invulnerable ? '#e0f2fe' : applied.absorbed >= damage ? '#67e8f9' : '#ff6b81',
          isCrit,
        });
      }

      targetIds.push(target.id);

      // Saitama Hit-Charge Passive: builds +20% Serious Punch per hit (max 5)!
      if (tPassive === 'saitama_limiter' && nextAllies[idx].hp > 0 && !targetInvuln) {
        const nextP = Math.min(5, (nextAllies[idx].passiveStacks ?? 0) + 1);
        nextAllies[idx].passiveStacks = nextP;
        popups.push({ unitId: target.id, text: `ชาร์จหมัดซีเรียส x${nextP}`, color: '#fde047' });
      }

      // Luffy Gear 5 Rubber Bounce Passive: reflects 25% damage back!
      if (tPassive === 'nika_rubber' && nextAllies[idx].hp > 0 && !targetInvuln && targetHitTotal > 0 && enemy.hp > 0) {
        const bounce = Math.max(8, Math.round(targetHitTotal * 0.25));
        const bApplied = applyDamageToUnit(enemy, bounce);
        nextEnemies[enemyIdx] = bApplied.next;
        Object.assign(enemy, bApplied.next);
        popups.push({ unitId: enemy.id, text: `ยางสะท้อน -${bounce}`, color: '#fde047' });
      }

      // Apply Enemy Tactical Riders (if ally survived and wasn't invulnerable!)
      if (nextAllies[idx].hp > 0 && !targetInvuln && intent.effect) {
        if (intent.effect === 'burn') {
          nextAllies[idx].burnTurns = Math.max(nextAllies[idx].burnTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'ติดไฟ 2T!', color: '#fb923c' });
          effectLog = ' · ติดเผาไหม้!';
        } else if (intent.effect === 'bleed') {
          nextAllies[idx].bleedTurns = Math.max(nextAllies[idx].bleedTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'เลือดไหล 2T!', color: '#f43f5e' });
          effectLog = ' · ติดเลือดไหล!';
        } else if (intent.effect === 'poison') {
          nextAllies[idx].poisonTurns = Math.max(nextAllies[idx].poisonTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'ติดพิษ 2T!', color: '#c084fc' });
          effectLog = ' · ติดพิษ!';
        } else if (intent.effect === 'def_break') {
          nextAllies[idx].defBreakTurns = Math.max(nextAllies[idx].defBreakTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'เกราะแตก 2T!', color: '#fb923c' });
          effectLog = ' · ทำลายเกราะ!';
        } else if (intent.effect === 'atk_down') {
          nextAllies[idx].atkDownTurns = Math.max(nextAllies[idx].atkDownTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'ATK-30% 2T', color: '#94a3b8' });
          effectLog = ' · ลดพลังโจมตี!';
        } else if (intent.effect === 'mark') {
          nextAllies[idx].markTurns = Math.max(nextAllies[idx].markTurns ?? 0, 2);
          popups.push({ unitId: target.id, text: 'ประทับตรา!', color: '#fda4af' });
          effectLog = ' · ประทับตรา +30% ดาเมจ!';
        } else if (intent.effect === 'gauge_pushback') {
          nextAllies[idx].actionGauge = Math.max(0, nextAllies[idx].actionGauge - 200);
          popups.push({ unitId: target.id, text: 'ผลักเกจ -20%', color: '#38bdf8' });
          effectLog = ' · ผลักเกจความเร็ว!';
        } else if (intent.effect === 'lifesteal' && targetHitTotal > 0) {
          totalLifesteal += Math.max(12, Math.round(targetHitTotal * 0.42));
        }
      }

      // Counterattack Stance!
      if (nextAllies[idx].hp > 0 && (nextAllies[idx].counterTurns ?? 0) > 0 && enemy.hp > 0) {
        if (tPassive === 'mereo_blazing_ramp') {
          nextAllies[idx].passiveStacks = Math.min(6, (nextAllies[idx].passiveStacks ?? 0) + 1);
        }
        const { damage: cDmg, isCrit: cCrit } = calcDamage(nextAllies[idx], enemy, 1.05, 15, 0.25, 0, rng);
        const cApplied = applyDamageToUnit(enemy, cDmg);
        nextEnemies[enemyIdx] = cApplied.next;
        Object.assign(enemy, cApplied.next);
        popups.push({
          unitId: enemy.id,
          text: cCrit ? `เคาน์เตอร์ CRIT -${cDmg}!` : `เคาน์เตอร์ -${cDmg}!`,
          color: '#fb923c',
          isCrit: cCrit,
        });
        counterLog += ` · ${nextAllies[idx].name} สวนกลับ -${cDmg}!`;
      }
    }

    if (totalLifesteal > 0 && enemy.hp > 0) {
      const healed = Math.min(enemy.maxHp - enemy.hp, totalLifesteal);
      if (healed > 0) {
        enemy.hp += healed;
        popups.push({ unitId: enemy.id, text: `ดูดเลือด +${healed}`, color: '#56e39f' });
        effectLog = ` · ดูดเลือดคืน +${healed}!`;
      }
    }
  }

  // Tick enemy buffs & debuffs after acting
  if (intent.type !== 'buff') {
    if (enemy.atkBuffTurns > 0) enemy.atkBuffTurns -= 1;
    if ((enemy.spdBuffTurns ?? 0) > 0) enemy.spdBuffTurns = (enemy.spdBuffTurns ?? 1) - 1;
  }
  if ((enemy.defBreakTurns ?? 0) > 0) enemy.defBreakTurns = (enemy.defBreakTurns ?? 1) - 1;
  if ((enemy.atkDownTurns ?? 0) > 0) enemy.atkDownTurns = (enemy.atkDownTurns ?? 1) - 1;
  if ((enemy.markTurns ?? 0) > 0) enemy.markTurns = (enemy.markTurns ?? 1) - 1;

  // Pick next intent for this enemy
  enemy.intent = pickEnemyIntent(enemy, battle.turnNumber + 1, rng);

  const enemySkillTier: 's1' | 's2' | 's3' =
    intent.type === 'aoe' || (enemy.isBoss && intent.type === 'heavy')
      ? 's3'
      : intent.type === 'heavy' || intent.type === 'buff' || Boolean(intent.effect) || (intent.hits ?? 1) > 1
        ? 's2'
        : 's1';

  actionSeqCounter += 1;
  const lastAction = {
    seq: actionSeqCounter,
    actorId: enemy.id,
    actorSide: 'enemy' as const,
    targetIds,
    vfxType: intent.vfxType ?? (intent.type === 'aoe' ? ('enemy_aoe' as const) : ('enemy_hit' as const)),
    accentColor: intent.accentColor ?? enemy.monsterDef?.palette.accent ?? '#ff4d6d',
    skillName: intent.label,
    skillTier: enemySkillTier,
    popups,
  };

  const logText =
    intent.type === 'buff'
      ? `${enemy.name} (SPD ${getEffectiveSpd(enemy)}) ใช้ [${intent.label}]${effectLog}`
      : `${enemy.name} (SPD ${getEffectiveSpd(enemy)}) ใช้ [${intent.label}] (${totalDmg} ดาเมจ)${effectLog}${counterLog}`;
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

  const skills = getEffectiveUnitSkills(actor);
  if (skills.length === 0) return null;
  if (canUseSkill(actor, skills[3])) return skills[3].id;
  const needsHeal = battle.allies.some((a) => a.hp <= 0 || a.hp < a.maxHp * 0.65);
  const healSkill = skills.find((s) => (s.healMultiplier || s.reviveAllies) && s.ultCost === 0);
  if (needsHeal && healSkill && canUseSkill(actor, healSkill)) return healSkill.id;
  const mpSkills = skills.filter((s) => s.mpCost > 0 && canUseSkill(actor, s));
  if (mpSkills.length > 0) return mpSkills[mpSkills.length - 1].id;
  return skills[0].id;
}

export function getNextCampaignStageCoords(
  zoneIndex: number,
  stageIndex: number
): { zoneIndex: number; stageIndex: number } {
  const safeZone = Math.max(0, Math.floor(zoneIndex));
  const safeStage = Math.max(0, Math.floor(stageIndex));
  if (safeStage >= STAGES_PER_ZONE - 1) {
    return { zoneIndex: safeZone + 1, stageIndex: 0 };
  }
  return { zoneIndex: safeZone, stageIndex: safeStage + 1 };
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
