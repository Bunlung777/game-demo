import { RARITY_ORDER } from './items';
import type {
  GearSubStat,
  OwnedRune,
  Rarity,
  RuneMainStatType,
  RuneSetBonusDef,
  RuneSetId,
  RuneSlot,
} from '../types/game';

export const RUNE_SETS: Record<RuneSetId, RuneSetBonusDef> = {
  swift: {
    id: 'swift',
    name: 'รูนวายุ',
    color: '#38bdf8',
    bonus2Text: 'SPD +25%',
    bonus2: { spdPct: 25 },
  },
  fatal: {
    id: 'fatal',
    name: 'รูนพละกำลัง',
    color: '#ff6b6b',
    bonus2Text: 'ATK +22%',
    bonus2: { atkPct: 22 },
  },
  rage: {
    id: 'rage',
    name: 'รูนสังหาร',
    color: '#ff4d8d',
    bonus2Text: 'CRIT +18%, ATK +10%',
    bonus2: { crit: 18, atkPct: 10 },
  },
  guard: {
    id: 'guard',
    name: 'รูนปราการ',
    color: '#56e39f',
    bonus2Text: 'HP +20%, DEF +18%',
    bonus2: { hpPct: 20, defPct: 18 },
  },
  vampire: {
    id: 'vampire',
    name: 'รูนวิญญาณ',
    color: '#c084fc',
    bonus2Text: 'ATK +14%, HP +14%',
    bonus2: { atkPct: 14, hpPct: 14 },
  },
  fortune: {
    id: 'fortune',
    name: 'รูนโชคชะตา',
    color: '#ffd166',
    bonus2Text: 'LUCK +18%, SPD +10%',
    bonus2: { luck: 18, spdPct: 10 },
  },
};

export const RUNE_SET_LIST: RuneSetId[] = ['swift', 'fatal', 'rage', 'guard', 'vampire', 'fortune'];

export const RUNE_MAIN_LABELS: Record<RuneMainStatType, string> = {
  atkFlat: 'ATK',
  hpFlat: 'HP',
  defFlat: 'DEF',
  spd: 'SPD',
  crit: 'CRIT%',
  atkPct: 'ATK%',
};

export const SUBSTAT_LABELS: Record<GearSubStat['type'], string> = {
  atkPct: 'ATK%',
  hpPct: 'HP%',
  crit: 'CRIT%',
  luck: 'LUCK%',
  defFlat: 'DEF',
  spd: 'SPD',
};

export function rollRandomSubStat(
  rarity: Rarity,
  rng: () => number = Math.random,
  excludeTypes: GearSubStat['type'][] = []
): GearSubStat {
  const tier = RARITY_ORDER[rarity];
  const allTypes: GearSubStat['type'][] = ['atkPct', 'hpPct', 'crit', 'luck', 'defFlat', 'spd'];
  const pool = allTypes.filter((t) => !excludeTypes.includes(t));
  const candidates = pool.length > 0 ? pool : allTypes;
  const type = candidates[Math.floor(rng() * candidates.length)] ?? 'atkPct';

  const base =
    type === 'spd'
      ? 2 + tier
      : type === 'atkPct'
        ? 3 + tier * 2
        : type === 'hpPct'
          ? 4 + tier * 2
          : type === 'crit'
            ? 2 + tier
            : type === 'luck'
              ? 2 + tier
              : 4 + tier * 2;
  const variance = Math.floor(rng() * 3);
  return { type, value: base + variance };
}

export function rollInitialSubStatsForRarity(
  rarity: Rarity,
  rng: () => number = Math.random
): GearSubStat[] {
  // Every item & rune gets random initial sub-stats scaled by rarity!
  const count =
    rarity === 'mythic'
      ? 4
      : rarity === 'legendary'
        ? 3
        : rarity === 'epic'
          ? 2
          : rarity === 'rare'
            ? 2
            : 1;
  const result: GearSubStat[] = [];
  for (let i = 0; i < count; i += 1) {
    const used = result.map((s) => s.type);
    result.push(rollRandomSubStat(rarity, rng, used));
  }
  return result;
}

const SLOT_MAIN_POOL: Record<RuneSlot, RuneMainStatType[]> = {
  1: ['atkFlat', 'atkPct'],
  2: ['spd', 'atkPct', 'hpFlat'],
  3: ['defFlat', 'hpFlat'],
  4: ['crit', 'atkPct', 'spd'],
};

let runeSeq = 0;

export function generateFarmedRune(
  rarity: Exclude<Rarity, 'common'>,
  rng: () => number = Math.random
): OwnedRune {
  runeSeq += 1;
  const setId = RUNE_SET_LIST[Math.floor(rng() * RUNE_SET_LIST.length)] ?? 'swift';
  const slot = ([1, 2, 3, 4][Math.floor(rng() * 4)] ?? 1) as RuneSlot;
  const mainPool = SLOT_MAIN_POOL[slot];
  const mainType = mainPool[Math.floor(rng() * mainPool.length)] ?? 'atkFlat';
  const tier = RARITY_ORDER[rarity];

  const mainValue =
    mainType === 'spd'
      ? 5 + tier * 2
      : mainType === 'atkFlat'
        ? 12 + tier * 6
        : mainType === 'hpFlat'
          ? 65 + tier * 35
          : mainType === 'defFlat'
            ? 8 + tier * 4
            : mainType === 'crit'
              ? 6 + tier * 3
              : 8 + tier * 4;

  const subStats = rollInitialSubStatsForRarity(rarity, rng);

  return {
    id: `rune_${Date.now()}_${runeSeq}_${Math.floor(rng() * 9999)}`,
    setId,
    slot,
    rarity,
    mainStat: { type: mainType, value: mainValue },
    subStats,
    enhanceLevel: 0,
  };
}

export function getEffectiveRuneMainValue(rune: OwnedRune): number {
  const perLvl =
    rune.mainStat.type === 'spd'
      ? 1.2
      : rune.mainStat.type === 'hpFlat'
        ? 18
        : rune.mainStat.type === 'atkFlat'
          ? 3.5
          : 1.8;
  return Math.round(rune.mainStat.value + rune.enhanceLevel * perLvl);
}

export function getRunePowerScore(rune: OwnedRune): number {
  const mainVal = getEffectiveRuneMainValue(rune);
  const mainWeight =
    rune.mainStat.type === 'spd'
      ? mainVal * 9
      : rune.mainStat.type === 'hpFlat'
        ? mainVal * 0.45
        : mainVal * 3.5;
  const subWeight = rune.subStats.reduce(
    (sum, s) => sum + (s.type === 'spd' ? s.value * 8 : s.value * 2.5),
    0
  );
  return Math.round(mainWeight + subWeight + RARITY_ORDER[rune.rarity] * 25);
}
