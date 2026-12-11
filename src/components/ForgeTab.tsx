import React, { useState } from 'react';
import { HERO_MAP } from '../data/heroes';
import { GEAR_ITEMS, GEAR_MAP, RARITY_META, RARITY_ORDER, SLOT_META } from '../data/items';
import {
  getEffectiveRuneMainValue,
  getRunePowerScore,
  RUNE_MAIN_LABELS,
  RUNE_SETS,
  SUBSTAT_LABELS,
} from '../data/runes';
import {
  ALL_RUNE_SLOTS,
  ALL_SLOTS,
  findItemWearer,
  findRuneWearer,
  getEffectiveItemStats,
  getEnhanceCost,
  getEnhanceSuccessRate,
  getGearMainStatLabel,
  getGearVisualTier,
  MAX_ENHANCE,
  MAX_STARS,
} from '../engine/gameEngine';
import type { GearSlot, RuneMainStatType, RuneSlot, SaveState } from '../types/game';
import { GearIconCanvas } from './PixelPreviews';

const isPctRuneMain = (t: RuneMainStatType) => t === 'crit' || t === 'atkPct';

interface ForgeTabProps {
  state: SaveState;
  onEnhanceItem: (itemId: string) => void;
  onRerollSubStats: (itemId: string) => void;
  onEvolveItem: (itemId: string) => void;
  onEnhanceRune: (runeId: string) => void;
  onRerollRuneSubStats: (runeId: string) => void;
}

export const ForgeTab: React.FC<ForgeTabProps> = ({
  state,
  onEnhanceItem,
  onRerollSubStats,
  onEvolveItem,
  onEnhanceRune,
  onRerollRuneSubStats,
}) => {
  const ownedList = GEAR_ITEMS.filter((i) => Boolean(state.ownedItems[i.id])).sort(
    (a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]
  );
  const ownedRuneList = Object.values(state.ownedRunes ?? {}).sort(
    (a, b) => getRunePowerScore(b) - getRunePowerScore(a)
  );

  const [forgeMode, setForgeMode] = useState<'gear' | 'rune'>('gear');
  const [filterSlot, setFilterSlot] = useState<GearSlot | 'all'>('all');
  const [filterRuneSlot, setFilterRuneSlot] = useState<RuneSlot | 'all'>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>(ownedList[0]?.id ?? 'w_iron_sword');
  const [selectedRuneId, setSelectedRuneId] = useState<string>(ownedRuneList[0]?.id ?? '');

  const safeId = state.ownedItems[selectedItemId] ? selectedItemId : ownedList[0]?.id;
  const item = safeId ? GEAR_MAP[safeId] : null;
  const owned = safeId ? state.ownedItems[safeId] : null;

  const safeRuneId = state.ownedRunes?.[selectedRuneId] ? selectedRuneId : ownedRuneList[0]?.id;
  const selectedRune = safeRuneId ? state.ownedRunes?.[safeRuneId] ?? null : null;

  const filteredList = ownedList.filter((i) =>
    filterSlot === 'all' ? true : i.slot === filterSlot
  );
  const filteredRunes = ownedRuneList.filter((r) =>
    filterRuneSlot === 'all' ? true : r.slot === filterRuneSlot
  );

  const enhanceCost = owned ? getEnhanceCost(owned.enhanceLevel) : { forgeStones: 0, coins: 0 };
  const enhanceRate = owned
    ? getEnhanceSuccessRate(owned.enhanceLevel, owned.enhanceFailStacks ?? 0)
    : { baseRatePct: 100, bonusRatePct: 0, totalRatePct: 100 };
  const canEnhance =
    Boolean(owned) &&
    owned!.enhanceLevel < MAX_ENHANCE &&
    state.materials.forgeStones >= enhanceCost.forgeStones &&
    state.coins >= enhanceCost.coins;

  const canReroll =
    Boolean(owned) &&
    owned!.subStats.length > 0 &&
    state.materials.forgeStones >= 3 &&
    state.coins >= 80;

  const canEvolve =
    Boolean(owned) && owned!.stars < MAX_STARS && owned!.duplicates >= 1;

  const runeEnhanceCost = selectedRune
    ? getEnhanceCost(selectedRune.enhanceLevel)
    : { forgeStones: 0, coins: 0 };
  const runeEnhanceRate = selectedRune
    ? getEnhanceSuccessRate(selectedRune.enhanceLevel, selectedRune.enhanceFailStacks ?? 0)
    : { baseRatePct: 100, bonusRatePct: 0, totalRatePct: 100 };
  const canEnhanceRune =
    Boolean(selectedRune) &&
    selectedRune!.enhanceLevel < MAX_ENHANCE &&
    state.materials.forgeStones >= runeEnhanceCost.forgeStones &&
    state.coins >= runeEnhanceCost.coins;
  const canRerollRune =
    Boolean(selectedRune) && state.materials.forgeStones >= 3 && state.coins >= 80;

  const currentVisualTier = getGearVisualTier(owned);
  const nextVisualTier = Math.min(4, currentVisualTier + 1);
  const effStats = item && owned ? getEffectiveItemStats(item, owned) : null;
  const selectedItemWearerId = item ? findItemWearer(state, item.id) : null;
  const selectedItemWearer = selectedItemWearerId ? HERO_MAP[selectedItemWearerId] ?? null : null;
  const selectedRuneWearerId = selectedRune ? findRuneWearer(state, selectedRune.id) : null;
  const selectedRuneWearer = selectedRuneWearerId ? HERO_MAP[selectedRuneWearerId] ?? null : null;

  return (
    <div className="tab-stack">
      {/* Forge Materials Bar */}
      <section className="pixel-panel gacha-wallet-bar">
        <div className="wallet-item">
          <span className="wallet-label">เหรียญทอง</span>
          <strong className="coin-color">{state.coins}G</strong>
        </div>
        <div className="wallet-item">
          <span className="wallet-label">หินตีบวก (จากดันเจี้ยน)</span>
          <strong className="mat-forge">{state.materials.forgeStones} ก้อน</strong>
        </div>
        <div className="wallet-item">
          <span className="wallet-label">อุปกรณ์ / รูน</span>
          <strong>
            {ownedList.length} / {ownedRuneList.length}
          </strong>
        </div>
      </section>

      {/* Mode Switch: Gear Forge vs Rune Forge */}
      <div className="banner-tabs-grid-2">
        <button
          type="button"
          className={`banner-tab-btn ${forgeMode === 'gear' ? 'banner-tab-active' : ''}`}
          style={forgeMode === 'gear' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
          onClick={() => setForgeMode('gear')}
        >
          ตีบวกอุปกรณ์ ({ownedList.length})
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${forgeMode === 'rune' ? 'banner-tab-active' : ''}`}
          style={forgeMode === 'rune' ? { borderColor: '#38bdf8', color: '#38bdf8' } : undefined}
          onClick={() => setForgeMode('rune')}
        >
          ตีบวกรูน ({ownedRuneList.length})
        </button>
      </div>

      {/* GEAR FORGE MODE */}
      {forgeMode === 'gear' && item && owned && effStats && (
        <section
          className="pixel-panel forge-anvil-card"
          style={{ borderColor: RARITY_META[item.rarity].border }}
        >
          <div className="forge-top-row">
            <div className="forge-visual-compare">
              <div className="forge-preview-box" style={{ borderColor: RARITY_META[item.rarity].border }}>
                <GearIconCanvas item={item} size={74} visualTier={currentVisualTier} />
                <small>ร่างขั้น {currentVisualTier}/4</small>
              </div>
              {currentVisualTier < 4 && (
                <>
                  <span className="forge-arrow">→</span>
                  <div className="forge-preview-box forge-next-box">
                    <GearIconCanvas item={item} size={62} visualTier={nextVisualTier} />
                    <small>ร่างถัดไป</small>
                  </div>
                </>
              )}
            </div>

            <div className="forge-info-col">
              <div className="reveal-badges">
                <span
                  className="rarity-pill"
                  style={{
                    color: RARITY_META[item.rarity].color,
                    borderColor: RARITY_META[item.rarity].border,
                  }}
                >
                  {RARITY_META[item.rarity].label} · {SLOT_META[item.slot].label}
                </span>
                {item.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
                {item.pool === 'secret' && <span className="mini-pool-tag pool-sec">ลับ 0.05%</span>}
              </div>
              <h2 className="forge-item-name">
                {item.name} {owned.enhanceLevel > 0 ? `+${owned.enhanceLevel}` : ''}
              </h2>
              <div className={`forge-wearer-pill ${selectedItemWearer ? 'forge-wearer-active' : 'forge-wearer-idle'}`}>
                {selectedItemWearer
                  ? `กำลังสวมใส่โดย: ${selectedItemWearer.name}`
                  : 'สถานะ: ยังไม่มีฮีโร่สวมใส่'}
              </div>
              {item.signatureHeroId && item.signatureBonus && (
                <div className="signature-passive-pill">
                  ✦ อาวุธประจำตัว {HERO_MAP[item.signatureHeroId]?.name}: {item.signatureBonus.title} ({item.signatureBonus.desc})
                </div>
              )}
              <div className="stars-row">
                {'★'.repeat(owned.stars)}
                {'☆'.repeat(MAX_STARS - owned.stars)}
              </div>
              <div className="main-stat-line">{getGearMainStatLabel(item, owned)}</div>
              <div className="stat-chips-row" style={{ justifyContent: 'flex-start' }}>
                {effStats.atk > 0 && <span className="stat-chip">ATK +{effStats.atk * 2}</span>}
                {effStats.spd > 0 && <span className="stat-chip">SPD +{effStats.spd}</span>}
                {effStats.crit > 0 && <span className="stat-chip">CRIT +{effStats.crit}%</span>}
                {effStats.luck > 0 && <span className="stat-chip">LUCK +{effStats.luck}%</span>}
              </div>
            </div>
          </div>

          {/* Random Sub-Stats Box (Initial + Upgrades every +3/+6/+9/+12/+15) */}
          <div className="substats-box">
            <div className="upgrade-action-head">
              <strong>ค่ารองแบบสุ่ม (ติดมาตั้งแต่ได้ + อัปเพิ่มทุก +3/+6/+9/+12/+15)</strong>
              {owned.subStats.length > 0 && (
                <button
                  type="button"
                  className="mini-text-btn"
                  disabled={!canReroll}
                  onClick={() => onRerollSubStats(item.id)}
                >
                  สุ่มออปใหม่ (3 หิน + 80G)
                </button>
              )}
            </div>
            {owned.subStats.length === 0 ? (
              <p className="subtle-copy">ตีบวกถึง +3 เพื่อปลดล็อกออปชันสเตตัสรอง!</p>
            ) : (
              <div className="substats-grid">
                {owned.subStats.map((s, idx) => (
                  <span key={idx} className="substat-pill">
                    {SUBSTAT_LABELS[s.type]} +{s.value}
                    {s.type !== 'defFlat' && s.type !== 'spd' ? '%' : ''}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2 Forge Actions: Enhance (+1..+15 with Success Rate) & Evolve Star (Duplicates!) */}
          <div className="forge-actions-stack">
            {owned.enhanceLevel < MAX_ENHANCE && (
              <div className="enhance-rate-bar">
                <span>
                  โอกาสตีบวกสำเร็จ:{' '}
                  <strong
                    style={{
                      color:
                        enhanceRate.totalRatePct >= 80
                          ? '#56e39f'
                          : enhanceRate.totalRatePct >= 50
                            ? '#ffd166'
                            : '#ff5e7e',
                    }}
                  >
                    {enhanceRate.totalRatePct}%
                  </strong>
                  {enhanceRate.bonusRatePct > 0 && (
                    <small className="enhance-pity-tag">
                      {' '}
                      (พื้นฐาน {enhanceRate.baseRatePct}% + โบนัสพลาด +{enhanceRate.bonusRatePct}%)
                    </small>
                  )}
                </span>
                <small className="subtle-copy">พลาดไม่ลดขั้น · +10% โอกาสทุกครั้งที่พลาด</small>
              </div>
            )}
            <button
              type="button"
              className={`pixel-btn full-width-btn ${canEnhance ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
              disabled={!canEnhance}
              onClick={() => onEnhanceItem(item.id)}
            >
              {owned.enhanceLevel >= MAX_ENHANCE
                ? 'ตีบวกเต็ม +15 แล้ว!'
                : `ตีบวกเป็น +${owned.enhanceLevel + 1} (${enhanceRate.totalRatePct}% · ${enhanceCost.forgeStones} หิน + ${enhanceCost.coins}G)`}
            </button>

            <button
              type="button"
              className={`pixel-btn full-width-btn ${canEvolve ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
              disabled={!canEvolve}
              onClick={() => onEvolveItem(item.id)}
            >
              {owned.stars >= MAX_STARS
                ? 'หลอมอัปขั้นเต็ม 5★ แล้ว!'
                : `หลอมใบซ้ำอัปเป็น ${owned.stars + 1}★ เปลี่ยนหน้าตา! (มีใบซ้ำ ${owned.duplicates} ใบ)`}
            </button>
          </div>
        </section>
      )}

      {forgeMode === 'gear' && (
        <section className="pixel-panel">
          <h3 className="pity-heading" style={{ marginBottom: 8 }}>
            เลือกอาวุธ / อุปกรณ์ที่จะตีบวกหรือหลอมอัปขั้น
          </h3>
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${filterSlot === 'all' ? 'filter-pill-active' : ''}`}
              onClick={() => setFilterSlot('all')}
            >
              ทั้งหมด
            </button>
            {ALL_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`filter-pill ${filterSlot === slot ? 'filter-pill-active' : ''}`}
                onClick={() => setFilterSlot(slot)}
              >
                {SLOT_META[slot].shortLabel}
              </button>
            ))}
          </div>

          <div className="gear-grid">
            {filteredList.map((g) => {
              const o = state.ownedItems[g.id];
              const r = RARITY_META[g.rarity];
              const isSelected = g.id === safeId;
              const wearerId = findItemWearer(state, g.id);
              const wearer = wearerId ? HERO_MAP[wearerId] ?? null : null;
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`gear-card forge-select-btn ${isSelected ? 'gear-card-equipped' : ''}`}
                  style={{ borderColor: isSelected ? '#ffd166' : r.border }}
                  onClick={() => setSelectedItemId(g.id)}
                >
                  <div className="gear-card-head">
                    <span style={{ color: r.color }}>
                      {r.label} {o.enhanceLevel > 0 ? `+${o.enhanceLevel}` : ''}
                    </span>
                    <span className="gear-stars">{'★'.repeat(o.stars)}</span>
                  </div>
                  <div className="gear-card-mid">
                    <GearIconCanvas item={g} size={44} visualTier={getGearVisualTier(o)} />
                    <div className="gear-card-meta">
                      <div className="gear-name">{g.name}</div>
                      <small className="main-stat-mini">{getGearMainStatLabel(g, o)}</small>
                      {wearer && (
                        <span className="gear-wearer-tag">ใส่: {wearer.name}</span>
                      )}
                      {o.duplicates > 0 && (
                        <span className="badge-up">มีใบซ้ำ {o.duplicates} ใบ!</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* RUNE FORGE MODE */}
      {forgeMode === 'rune' && (
        <>
          {selectedRune ? (
            <section
              className="pixel-panel forge-anvil-card"
              style={{ borderColor: RARITY_META[selectedRune.rarity].border }}
            >
              <div className="forge-info-col">
                <div className="reveal-badges">
                  <span
                    className="rarity-pill"
                    style={{
                      color: RARITY_META[selectedRune.rarity].color,
                      borderColor: RARITY_META[selectedRune.rarity].border,
                    }}
                  >
                    {RARITY_META[selectedRune.rarity].label} · รูนช่อง {selectedRune.slot}
                  </span>
                  <span
                    className="slot-pill"
                    style={{ color: RUNE_SETS[selectedRune.setId].color }}
                  >
                    {RUNE_SETS[selectedRune.setId].name} ({RUNE_SETS[selectedRune.setId].bonus2Text})
                  </span>
                </div>
                <h2 className="forge-item-name">
                  {RUNE_SETS[selectedRune.setId].name} ช่อง {selectedRune.slot}{' '}
                  {selectedRune.enhanceLevel > 0 ? `+${selectedRune.enhanceLevel}` : ''}
                </h2>
                <div className={`forge-wearer-pill ${selectedRuneWearer ? 'forge-wearer-active' : 'forge-wearer-idle'}`}>
                  {selectedRuneWearer
                    ? `กำลังสวมใส่โดย: ${selectedRuneWearer.name}`
                    : 'สถานะ: ยังไม่มีฮีโร่สวมใส่'}
                </div>
                <div className="main-stat-line">
                  ค่าหลัก: {RUNE_MAIN_LABELS[selectedRune.mainStat.type]} +
                  {getEffectiveRuneMainValue(selectedRune)}
                  {isPctRuneMain(selectedRune.mainStat.type) ? '%' : ''}
                </div>
              </div>

              <div className="substats-box">
                <div className="upgrade-action-head">
                  <strong>ค่ารองรูน (เพิ่ม/อัปเกรดทุก +3/+6/+9/+12/+15)</strong>
                  <button
                    type="button"
                    className="mini-text-btn"
                    disabled={!canRerollRune}
                    onClick={() => onRerollRuneSubStats(selectedRune.id)}
                  >
                    สุ่มค่ารองใหม่ (3 หิน + 80G)
                  </button>
                </div>
                <div className="substats-grid">
                  {selectedRune.subStats.map((s, idx) => (
                    <span key={idx} className="substat-pill">
                      {SUBSTAT_LABELS[s.type]} +{s.value}
                      {s.type !== 'defFlat' && s.type !== 'spd' ? '%' : ''}
                    </span>
                  ))}
                </div>
              </div>

              {selectedRune.enhanceLevel < MAX_ENHANCE && (
                <div className="enhance-rate-bar">
                  <span>
                    โอกาสตีบวกรูนสำเร็จ:{' '}
                    <strong
                      style={{
                        color:
                          runeEnhanceRate.totalRatePct >= 80
                            ? '#56e39f'
                            : runeEnhanceRate.totalRatePct >= 50
                              ? '#ffd166'
                              : '#ff5e7e',
                      }}
                    >
                      {runeEnhanceRate.totalRatePct}%
                    </strong>
                    {runeEnhanceRate.bonusRatePct > 0 && (
                      <small className="enhance-pity-tag">
                        {' '}
                        (พื้นฐาน {runeEnhanceRate.baseRatePct}% + โบนัสพลาด +{runeEnhanceRate.bonusRatePct}%)
                      </small>
                    )}
                  </span>
                  <small className="subtle-copy">พลาดไม่ลดขั้น · +10% โอกาสทุกครั้งที่พลาด</small>
                </div>
              )}

              <button
                type="button"
                className={`pixel-btn full-width-btn ${canEnhanceRune ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                disabled={!canEnhanceRune}
                onClick={() => onEnhanceRune(selectedRune.id)}
              >
                {selectedRune.enhanceLevel >= MAX_ENHANCE
                  ? 'ตีบวกรูนเต็ม +15 แล้ว!'
                  : `ตีบวกรูนเป็น +${selectedRune.enhanceLevel + 1} (${runeEnhanceRate.totalRatePct}% · ${runeEnhanceCost.forgeStones} หิน + ${runeEnhanceCost.coins}G)`}
              </button>
            </section>
          ) : (
            <section className="pixel-panel" style={{ textAlign: 'center' }}>
              <strong>ยังไม่มีรูนให้ตีบวก!</strong>
              <p className="subtle-copy">
                ลงดันเจี้ยน "วิหารรูนโบราณ" หรือปราบบอสโซน/บอสหอคอย เพื่อฟาร์มรูนมาตีบวกเพิ่มความเร็ว SPD และพลังโจมตีได้เลย
              </p>
            </section>
          )}

          {ownedRuneList.length > 0 && (
            <section className="pixel-panel">
              <h3 className="pity-heading" style={{ marginBottom: 8 }}>
                เลือกรูนที่ฟาร์มได้เพื่อตีบวกหรือรีโรลค่ารอง
              </h3>
              <div className="filter-pills">
                <button
                  type="button"
                  className={`filter-pill ${filterRuneSlot === 'all' ? 'filter-pill-active' : ''}`}
                  onClick={() => setFilterRuneSlot('all')}
                >
                  ทั้งหมด
                </button>
                {ALL_RUNE_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`filter-pill ${filterRuneSlot === slot ? 'filter-pill-active' : ''}`}
                    onClick={() => setFilterRuneSlot(slot)}
                  >
                    ช่อง {slot}
                  </button>
                ))}
              </div>
              <div className="gear-grid">
                {filteredRunes.map((r) => {
                  const setDef = RUNE_SETS[r.setId];
                  const rMeta = RARITY_META[r.rarity];
                  const isSel = r.id === safeRuneId;
                  const wearerId = findRuneWearer(state, r.id);
                  const wearer = wearerId ? HERO_MAP[wearerId] ?? null : null;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`gear-card rune-card forge-select-btn ${isSel ? 'gear-card-equipped' : ''}`}
                      style={{ borderColor: isSel ? '#ffd166' : rMeta.border }}
                      onClick={() => setSelectedRuneId(r.id)}
                    >
                      <div className="gear-card-head">
                        <span style={{ color: rMeta.color }}>
                          {rMeta.label} {r.enhanceLevel > 0 ? `+${r.enhanceLevel}` : ''}
                        </span>
                        <span className="rune-slot-pill">ช่อง {r.slot}</span>
                      </div>
                      <div className="rune-card-set" style={{ color: setDef.color }}>
                        {setDef.name}
                      </div>
                      <div className="main-stat-mini">
                        {RUNE_MAIN_LABELS[r.mainStat.type]} +{getEffectiveRuneMainValue(r)}
                        {isPctRuneMain(r.mainStat.type) ? '%' : ''}
                      </div>
                      {wearer && (
                        <span className="gear-wearer-tag">ใส่: {wearer.name}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
