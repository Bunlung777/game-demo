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
import { HERO_PORTRAITS } from '../data/skills';
import {
  ALL_SLOTS,
  findItemWearer,
  getEffectiveItemStats,
  PARTY_CLASSES,
} from '../engine/gameEngine';
import type { GearSlot, HeroClass, PartyComputedStats, SaveState } from '../types/game';
import { GearIconCanvas, HeroPreviewCanvas } from './PixelPreviews';

interface PartyTabProps {
  state: SaveState;
  partyStats: PartyComputedStats;
  onEquipForHero: (heroClass: HeroClass, itemId: string) => void;
  onAutoEquipParty: () => void;
  onClaimCodex: (itemId?: string) => void;
}

export const PartyTab: React.FC<PartyTabProps> = ({
  state,
  partyStats,
  onEquipForHero,
  onAutoEquipParty,
  onClaimCodex,
}) => {
  const [selectedHero, setSelectedHero] = useState<HeroClass>('knight');
  const [subMode, setSubMode] = useState<'bag' | 'codex'>('bag');
  const [filterSlot, setFilterSlot] = useState<GearSlot | 'all'>('all');

  const heroStats = partyStats.heroes[selectedHero];
  const heroEquipped = state.partyEquipped[selectedHero];
  const ownedCount = Object.keys(state.ownedItems).length;
  const claimedSet = new Set(state.claimedCodexIds);
  const unclaimedIds = Object.keys(state.ownedItems).filter(
    (id) => GEAR_MAP[id] && !claimedSet.has(id)
  );

  const bagItems = GEAR_ITEMS.filter((item) => {
    if (filterSlot !== 'all' && item.slot !== filterSlot) return false;
    return Boolean(state.ownedItems[item.id]);
  }).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  const codexItems = GEAR_ITEMS.filter((item) =>
    filterSlot === 'all' ? true : item.slot === filterSlot
  ).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  return (
    <div className="tab-stack">
      {/* 3-Hero Selector Header */}
      <section className="pixel-panel hero-showcase">
        <div className="party-header-row">
          <div>
            <h2 className="section-heading">จัดอุปกรณ์ปาร์ตี้ 3 ฮีโร่</h2>
            <span className="cp-badge">พลังรบทั้งทีม CP {partyStats.totalPower.toLocaleString()}</span>
          </div>
          <button
            type="button"
            className="pixel-btn pixel-btn-success auto-equip-btn"
            onClick={onAutoEquipParty}
            disabled={ownedCount === 0}
          >
            จัดชุดแรงสุดทั้งทีม
          </button>
        </div>

        {/* 3 Hero Selector Cards with 16-bit Portraits */}
        <div className="hero-select-grid">
          {PARTY_CLASSES.map((cls) => {
            const active = selectedHero === cls;
            const hStat = partyStats.heroes[cls];
            return (
              <button
                key={cls}
                type="button"
                className={`hero-select-card ${active ? 'hero-select-active' : ''}`}
                style={active ? { borderColor: HERO_CLASS_META[cls].trim } : undefined}
                onClick={() => setSelectedHero(cls)}
              >
                <img
                  src={HERO_PORTRAITS[cls]}
                  alt={HERO_CLASS_META[cls].name}
                  className="hero-portrait-md"
                />
                <span className="hero-select-name">{HERO_CLASS_META[cls].name}</span>
                <small className="hero-select-cp">CP {hStat.powerRating}</small>
              </button>
            );
          })}
        </div>

        {/* Selected Hero Live Paper-Doll Preview + Stats */}
        <div className="hero-showcase-top">
          <HeroPreviewCanvas heroClass={selectedHero} equipped={heroEquipped} size={124} />
          <div className="hero-showcase-info">
            <div className="hero-showcase-title">
              <h2>
                {HERO_CLASS_META[selectedHero].name} <small>LV.{state.partyLevel}</small>
              </h2>
              <span className="subtle-copy">{HERO_CLASS_META[selectedHero].title}</span>
            </div>
            <div className="hero-stat-grid-4">
              <div className="mini-stat-box">
                <small>HP</small>
                <strong>{heroStats.maxHp}</strong>
              </div>
              <div className="mini-stat-box">
                <small>ATK</small>
                <strong>{heroStats.atk}</strong>
              </div>
              <div className="mini-stat-box">
                <small>DEF</small>
                <strong>{heroStats.def}</strong>
              </div>
              <div className="mini-stat-box">
                <small>CRIT</small>
                <strong>{heroStats.crit}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Equipped Slots Grid */}
        <div className="equipped-slots-grid-6">
          {ALL_SLOTS.map((slot) => {
            const eqId = heroEquipped[slot];
            const item = eqId ? GEAR_MAP[eqId] : null;
            const owned = eqId ? state.ownedItems[eqId] : null;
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

        {/* Active Set Bonuses for Selected Hero */}
        {heroStats.activeSets.length > 0 && (
          <div className="active-sets-box">
            <span className="active-sets-title">
              โบนัสเซ็ตของ {HERO_CLASS_META[selectedHero].name}:
            </span>
            <div className="active-sets-list">
              {heroStats.activeSets.map((s) => (
                <div
                  key={s.set.id}
                  className="active-set-chip"
                  style={{ borderColor: s.set.color }}
                >
                  <strong style={{ color: s.set.color }}>
                    {s.set.name} ({s.equippedCount} ชิ้น)
                  </strong>
                  <small>
                    {s.active4
                      ? `2 ชิ้น: ${s.set.bonus2Text} · 4 ชิ้น: ${s.set.bonus4Text}`
                      : `2 ชิ้น: ${s.set.bonus2Text}`}
                  </small>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bag / Codex Switch */}
      <div className="submode-switch">
        <button
          type="button"
          className={`submode-btn ${subMode === 'bag' ? 'submode-btn-active' : ''}`}
          onClick={() => setSubMode('bag')}
        >
          กระเป๋าอุปกรณ์ ({ownedCount})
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

      {/* Bag / Codex List */}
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
            <div className="empty-box">ยังไม่มีอุปกรณ์ในหมวดนี้ ไปสุ่มกาชาหรือลงดันเจี้ยนคลังแสงได้เลย!</div>
          ) : (
            <div className="gear-grid">
              {bagItems.map((item) => {
                const owned = state.ownedItems[item.id];
                const wearer = findItemWearer(state, item.id);
                const isEquippedHere = wearer === selectedHero;
                const rarity = RARITY_META[item.rarity];
                const eff = getEffectiveItemStats(item, owned.stars);
                const setInfo = item.setId ? GEAR_SETS[item.setId] : null;

                return (
                  <div
                    key={item.id}
                    className={`gear-card ${isEquippedHere ? 'gear-card-equipped' : ''}`}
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
                          {eff.atk > 0 && <span>ATK+{eff.atk * 2}</span>}
                          {eff.luck > 0 && <span>LUCK+{eff.luck}%</span>}
                          {eff.crit > 0 && <span>CRIT+{eff.crit}%</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pixel-btn gear-equip-btn ${isEquippedHere ? 'pixel-btn-ghost' : 'pixel-btn-primary'}`}
                      onClick={() => onEquipForHero(selectedHero, item.id)}
                      disabled={isEquippedHere}
                    >
                      {isEquippedHere
                        ? 'ใส่อยู่แล้ว'
                        : wearer
                          ? `ย้ายจาก${HERO_CLASS_META[wearer].name.slice(0, 6)}`
                          : `ใส่ให้${HERO_CLASS_META[selectedHero].name.slice(0, 6)}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="gear-grid">
            {codexItems.map((item) => {
              const owned = state.ownedItems[item.id];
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
                      {isOwned ? 'รับรางวัลแล้ว' : 'สุ่มจากตู้กาชา'}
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
