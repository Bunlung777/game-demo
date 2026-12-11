import React, { useState } from 'react';
import { CODEX_CLAIM_GEMS } from '../data/banners';
import {
  GEAR_ITEMS,
  GEAR_MAP,
  GEAR_SETS,
  HERO_CLASS_META,
  RARITY_META,
  RARITY_ORDER,
  SLOT_META,
} from '../data/items';
import { ALL_SLOTS, getEffectiveItemStats } from '../engine/gameEngine';
import type { ComputedStats, GearSlot, HeroClass, OwnedItem } from '../types/game';
import { GearIconCanvas, HeroPreviewCanvas } from './PixelPreviews';

interface InventoryTabProps {
  heroClass: HeroClass;
  equipped: Record<GearSlot, string | null>;
  ownedItems: Record<string, OwnedItem>;
  claimedCodexIds: string[];
  stats: ComputedStats;
  heroLevel: number;
  onChangeClass: (heroClass: HeroClass) => void;
  onEquip: (itemId: string) => void;
  onAutoEquipBest: () => void;
  onClaimCodex: (itemId?: string) => void;
}

const CLASSES: HeroClass[] = ['knight', 'mage', 'assassin'];

export const InventoryTab: React.FC<InventoryTabProps> = ({
  heroClass,
  equipped,
  ownedItems,
  claimedCodexIds,
  stats,
  heroLevel,
  onChangeClass,
  onEquip,
  onAutoEquipBest,
  onClaimCodex,
}) => {
  const [subMode, setSubMode] = useState<'bag' | 'codex'>('bag');
  const [filterSlot, setFilterSlot] = useState<GearSlot | 'all'>('all');

  const ownedCount = Object.keys(ownedItems).length;
  const claimedSet = new Set(claimedCodexIds);
  const unclaimedIds = Object.keys(ownedItems).filter((id) => GEAR_MAP[id] && !claimedSet.has(id));

  const bagItems = GEAR_ITEMS.filter((item) => {
    if (filterSlot !== 'all' && item.slot !== filterSlot) return false;
    return Boolean(ownedItems[item.id]);
  }).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  const codexItems = GEAR_ITEMS.filter((item) =>
    filterSlot === 'all' ? true : item.slot === filterSlot
  ).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  return (
    <div className="tab-stack">
      {/* Hero 6-Slot Showcase */}
      <section className="pixel-panel hero-showcase">
        <div className="hero-showcase-top">
          <HeroPreviewCanvas heroClass={heroClass} equipped={equipped} size={124} />
          <div className="hero-showcase-info">
            <div className="hero-showcase-title">
              <h2>
                {HERO_CLASS_META[heroClass].name} <small>LV.{heroLevel}</small>
              </h2>
              <span className="cp-badge">พลังรบ CP {stats.powerRating.toLocaleString()}</span>
            </div>

            <div className="hero-stat-grid">
              <div className="mini-stat-box">
                <small>ATK</small>
                <strong>{stats.atk}</strong>
              </div>
              <div className="mini-stat-box">
                <small>LUCK</small>
                <strong>{stats.luck}%</strong>
              </div>
              <div className="mini-stat-box">
                <small>CRIT</small>
                <strong>{stats.crit}%</strong>
              </div>
            </div>

            <button
              type="button"
              className="pixel-btn pixel-btn-success auto-equip-btn"
              onClick={onAutoEquipBest}
              disabled={ownedCount === 0}
            >
              สวมชุดแรงสุดอัตโนมัติ
            </button>
          </div>
        </div>

        {/* Hero Class Selector */}
        <div className="class-picker-row">
          <span className="class-picker-label">สายอาชีพตัวละคร:</span>
          <div className="class-pills">
            {CLASSES.map((cls) => (
              <button
                key={cls}
                type="button"
                className={`class-pill ${heroClass === cls ? 'class-pill-active' : ''}`}
                style={
                  heroClass === cls
                    ? { borderColor: HERO_CLASS_META[cls].trim, color: '#fff' }
                    : undefined
                }
                onClick={() => onChangeClass(cls)}
              >
                {HERO_CLASS_META[cls].name}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Equipped Slots Grid */}
        <div className="equipped-slots-grid-6">
          {ALL_SLOTS.map((slot) => {
            const eqId = equipped[slot];
            const item = eqId ? GEAR_MAP[eqId] : null;
            const owned = eqId ? ownedItems[eqId] : null;
            const rarity = item ? RARITY_META[item.rarity] : null;
            return (
              <div
                key={slot}
                className="equipped-slot-card"
                style={rarity ? { borderColor: rarity.border, backgroundColor: rarity.bg } : undefined}
              >
                <span className="slot-caption">{SLOT_META[slot].shortLabel}</span>
                {item && owned ? (
                  <>
                    <GearIconCanvas item={item} size={42} />
                    <span className="slot-item-name">{item.name}</span>
                    <span className="slot-stars">{'★'.repeat(owned.stars)}</span>
                  </>
                ) : (
                  <div className="slot-empty">ยังว่าง</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Set Bonuses */}
        {stats.activeSets.length > 0 && (
          <div className="active-sets-box">
            <span className="active-sets-title">โบนัสเซ็ตที่ทำงานอยู่:</span>
            <div className="active-sets-list">
              {stats.activeSets.map((s) => (
                <div
                  key={s.set.id}
                  className="active-set-chip"
                  style={{ borderColor: s.set.color }}
                >
                  <strong style={{ color: s.set.color }}>
                    {s.set.name} ({s.equippedCount} ชิ้น)
                  </strong>
                  <small>
                    {s.active4 ? `2 ชิ้น: ${s.set.bonus2Text} · 4 ชิ้น: ${s.set.bonus4Text}` : `2 ชิ้น: ${s.set.bonus2Text}`}
                  </small>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bag / Codex Switcher */}
      <div className="submode-switch">
        <button
          type="button"
          className={`submode-btn ${subMode === 'bag' ? 'submode-btn-active' : ''}`}
          onClick={() => setSubMode('bag')}
        >
          กระเป๋าของฉัน ({ownedCount})
        </button>
        <button
          type="button"
          className={`submode-btn ${subMode === 'codex' ? 'submode-btn-active' : ''}`}
          onClick={() => setSubMode('codex')}
        >
          สมุดสะสม ({ownedCount}/{GEAR_ITEMS.length})
          {unclaimedIds.length > 0 && <span className="dot-badge">{unclaimedIds.length}</span>}
        </button>
      </div>

      {/* Bag or Codex Content */}
      <section className="pixel-panel inventory-list-panel">
        {subMode === 'codex' && unclaimedIds.length > 0 && (
          <button
            type="button"
            className="pixel-btn pixel-btn-primary full-width-btn codex-claim-all-btn"
            onClick={() => onClaimCodex()}
          >
            รับเพชรสมุดสะสมทั้งหมด (+{unclaimedIds.length * CODEX_CLAIM_GEMS} เพชร!)
          </button>
        )}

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

        {subMode === 'bag' ? (
          bagItems.length === 0 ? (
            <div className="empty-box">
              ยังไม่มีอุปกรณ์ในหมวดนี้ ลองไปหมุนตู้กาชาในแท็บ "กาชา" กันเลย!
            </div>
          ) : (
            <div className="gear-grid">
              {bagItems.map((item) => {
                const owned = ownedItems[item.id];
                const isEquipped = equipped[item.slot] === item.id;
                const rarity = RARITY_META[item.rarity];
                const eff = getEffectiveItemStats(item, owned.stars);
                const setInfo = item.setId ? GEAR_SETS[item.setId] : null;

                return (
                  <div
                    key={item.id}
                    className={`gear-card ${isEquipped ? 'gear-card-equipped' : ''}`}
                    style={{ borderColor: rarity.border }}
                  >
                    <div className="gear-card-head">
                      <span style={{ color: rarity.color }}>{rarity.label}</span>
                      <span className="gear-stars">{'★'.repeat(owned.stars)}</span>
                    </div>
                    <div className="gear-card-mid">
                      <GearIconCanvas item={item} size={46} />
                      <div className="gear-card-meta">
                        <div className="gear-name">{item.name}</div>
                        {setInfo && (
                          <div className="gear-set-mini" style={{ color: setInfo.color }}>
                            {setInfo.name}
                          </div>
                        )}
                        <div className="gear-stats-inline">
                          {eff.atk > 0 && <span>ATK+{eff.atk}</span>}
                          {eff.luck > 0 && <span>LUCK+{eff.luck}%</span>}
                          {eff.crit > 0 && <span>CRIT+{eff.crit}%</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pixel-btn gear-equip-btn ${isEquipped ? 'pixel-btn-ghost' : 'pixel-btn-primary'}`}
                      onClick={() => onEquip(item.id)}
                      disabled={isEquipped}
                    >
                      {isEquipped ? 'กำลังสวมใส่' : 'สวมใส่'}
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="gear-grid">
            {codexItems.map((item) => {
              const owned = ownedItems[item.id];
              const isOwned = Boolean(owned);
              const isUnclaimed = isOwned && !claimedSet.has(item.id);
              const rarity = RARITY_META[item.rarity];
              const setInfo = item.setId ? GEAR_SETS[item.setId] : null;

              return (
                <div
                  key={item.id}
                  className={`gear-card ${!isOwned ? 'codex-locked-card' : ''}`}
                  style={{ borderColor: isOwned ? rarity.border : '#2f294a' }}
                >
                  <div className="gear-card-head">
                    <span style={{ color: rarity.color }}>{rarity.label}</span>
                    <span className="slot-mini-tag">{SLOT_META[item.slot].shortLabel}</span>
                  </div>
                  <div className="gear-card-mid">
                    <GearIconCanvas item={item} size={46} silhouette={!isOwned} />
                    <div className="gear-card-meta">
                      <div className="gear-name">{isOwned ? item.name : '??? (ยังไม่ค้นพบ)'}</div>
                      {setInfo && (
                        <div className="gear-set-mini" style={{ color: setInfo.color }}>
                          {setInfo.name}
                        </div>
                      )}
                      {isOwned && (
                        <div className="gear-stats-inline">
                          <span>{'★'.repeat(owned.stars)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {isUnclaimed ? (
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-primary gear-equip-btn"
                      onClick={() => onClaimCodex(item.id)}
                    >
                      รับ +{CODEX_CLAIM_GEMS} เพชร
                    </button>
                  ) : (
                    <div className="codex-status-tag">
                      {isOwned ? 'รับรางวัลแล้ว' : 'สุ่มได้จากตู้กาชา'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
