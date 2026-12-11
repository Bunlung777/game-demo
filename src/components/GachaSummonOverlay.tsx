import React, { useEffect, useState } from 'react';
import { GEAR_SETS, RARITY_META, SLOT_META } from '../data/items';
import { getEffectiveItemStats } from '../engine/gameEngine';
import type { GachaPullResult } from '../types/game';
import { GearIconCanvas } from './PixelPreviews';

interface GachaSummonOverlayProps {
  result: GachaPullResult;
  onAutoEquipAll: () => void;
  onEquipSingle: (itemId: string) => void;
  onClose: () => void;
}

export const GachaSummonOverlay: React.FC<GachaSummonOverlayProps> = ({
  result,
  onAutoEquipAll,
  onEquipSingle,
  onClose,
}) => {
  const [phase, setPhase] = useState<'charging' | 'revealed'>('charging');

  useEffect(() => {
    setPhase('charging');
    const t = window.setTimeout(() => setPhase('revealed'), 760);
    return () => window.clearTimeout(t);
  }, [result]);

  const topRarityMeta = RARITY_META[result.highestRarity];
  const isSingle = result.entries.length === 1;
  const singleEntry = result.entries[0];
  const hasStrongerGear = result.entries.some((e) => e.isStrongerThanEquipped);

  const newCount = result.entries.filter((e) => e.outcome === 'new').length;
  const upgradedCount = result.entries.filter((e) => e.outcome === 'upgraded').length;

  return (
    <div
      className="modal-backdrop summon-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="ผลการอัญเชิญกาชา"
      onClick={() => {
        if (phase === 'charging') setPhase('revealed');
      }}
    >
      {phase === 'charging' ? (
        <div className="summon-portal-stage">
          <div
            className="summon-beam"
            style={{
              background:
                result.highestRarity === 'mythic'
                  ? 'linear-gradient(180deg, #ff2e63, #ffd166, #67e8f9)'
                  : topRarityMeta.border,
              boxShadow: `0 0 42px ${topRarityMeta.border}`,
            }}
          />
          <div
            className="summon-ring"
            style={{
              borderColor: topRarityMeta.border,
              boxShadow: `0 0 28px ${topRarityMeta.border}`,
            }}
          >
            <span className="summon-rune-text" style={{ color: topRarityMeta.color }}>
              {result.highestRarity === 'mythic'
                ? 'MYTHIC!!'
                : result.highestRarity === 'legendary'
                  ? 'LEGENDARY!'
                  : result.highestRarity === 'epic'
                    ? 'EPIC!'
                    : 'SUMMON!'}
            </span>
          </div>
          <p className="summon-skip-hint">แตะหน้าจอเพื่อเปิดทันที</p>
        </div>
      ) : (
        <div
          className={`pixel-panel summon-result-modal ${isSingle ? 'summon-single-modal' : 'summon-ten-modal'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="summon-result-header">
            <span
              className="pixel-badge"
              style={{
                color: topRarityMeta.color,
                borderColor: topRarityMeta.border,
                backgroundColor: topRarityMeta.bg,
              }}
            >
              {isSingle ? 'ผลการอัญเชิญ 1x' : 'ผลการอัญเชิญ 10x'} · สูงสุด: {topRarityMeta.label}
            </span>
            {!isSingle && (
              <p className="summon-summary-sub">
                ได้ของใหม่ {newCount} ชิ้น · หลอมอัปดาว {upgradedCount} ชิ้น
                {result.totalBonusCoins > 0 ? ` · โบนัสดาวเต็ม +${result.totalBonusCoins}G` : ''}
              </p>
            )}
          </div>

          {isSingle && singleEntry ? (
            (() => {
              const rMeta = RARITY_META[singleEntry.item.rarity];
              const eff = getEffectiveItemStats(singleEntry.item, singleEntry.newStars);
              const setInfo = singleEntry.item.setId ? GEAR_SETS[singleEntry.item.setId] : null;
              return (
                <div
                  className={`reveal-card ${singleEntry.item.rarity === 'mythic' ? 'mythic-glow-card' : ''}`}
                  style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                >
                  <div className="reveal-badges">
                    <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
                      {rMeta.label}
                    </span>
                    <span className="slot-pill">{SLOT_META[singleEntry.item.slot].label}</span>
                  </div>

                  <div className="reveal-sprite-box">
                    <GearIconCanvas item={singleEntry.item} size={86} />
                  </div>

                  <h3 className="reveal-item-name">{singleEntry.item.name}</h3>
                  <div className="stars-row">
                    {'★'.repeat(singleEntry.newStars)}
                    {'☆'.repeat(5 - singleEntry.newStars)}
                  </div>

                  {setInfo && (
                    <span className="set-tag-pill" style={{ borderColor: setInfo.color, color: setInfo.color }}>
                      {setInfo.name}
                    </span>
                  )}

                  {singleEntry.outcome === 'new' && (
                    <div className="outcome-banner outcome-new">ไอเทมใหม่! รับ +30 เพชรได้ในสมุดสะสม</div>
                  )}
                  {singleEntry.outcome === 'upgraded' && (
                    <div className="outcome-banner outcome-upgrade">
                      หลอมของซ้ำอัตโนมัติ! อัปดาวเป็น {singleEntry.newStars}★
                    </div>
                  )}
                  {singleEntry.outcome === 'maxed' && (
                    <div className="outcome-banner outcome-maxed">
                      ดาวเต็ม 5★ แล้ว! รับโบนัส +{singleEntry.bonusCoins} เหรียญ
                    </div>
                  )}

                  <p className="reveal-desc">{singleEntry.item.description}</p>

                  <div className="stat-chips-row">
                    {eff.atk > 0 && <span className="stat-chip">ATK +{eff.atk}</span>}
                    {eff.luck > 0 && <span className="stat-chip">LUCK +{eff.luck}%</span>}
                    {eff.crit > 0 && <span className="stat-chip">CRIT +{eff.crit}%</span>}
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="ten-pull-grid">
              {result.entries.map((entry, idx) => {
                const rMeta = RARITY_META[entry.item.rarity];
                return (
                  <div
                    key={`${entry.item.id}_${idx}`}
                    className={`ten-card ${entry.item.rarity === 'mythic' ? 'mythic-glow-card' : ''}`}
                    style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                  >
                    <div className="ten-card-top">
                      <span style={{ color: rMeta.color }} className="ten-rarity">
                        {rMeta.label}
                      </span>
                      {entry.outcome === 'new' && <span className="badge-new">NEW</span>}
                      {entry.outcome === 'upgraded' && (
                        <span className="badge-up">{entry.newStars}★</span>
                      )}
                      {entry.outcome === 'maxed' && (
                        <span className="badge-coin">+{entry.bonusCoins}G</span>
                      )}
                    </div>
                    <GearIconCanvas item={entry.item} size={46} />
                    <div className="ten-item-name">{entry.item.name}</div>
                    <small className="ten-slot-label">{SLOT_META[entry.item.slot].shortLabel}</small>
                  </div>
                );
              })}
            </div>
          )}

          <div className="gacha-reveal-actions">
            {isSingle && singleEntry?.isStrongerThanEquipped && (
              <button
                type="button"
                className="pixel-btn pixel-btn-success"
                onClick={() => onEquipSingle(singleEntry.item.id)}
              >
                สวมใส่ทันที
              </button>
            )}
            {!isSingle && hasStrongerGear && (
              <button
                type="button"
                className="pixel-btn pixel-btn-success"
                onClick={onAutoEquipAll}
              >
                สวมชุดที่แรงที่สุดทั้งหมดทันที
              </button>
            )}
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={onClose}>
              ตกลง
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
