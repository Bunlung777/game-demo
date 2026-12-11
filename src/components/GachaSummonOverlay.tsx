import React, { useEffect, useState } from 'react';
import { ELEMENT_META, ROLE_META } from '../data/heroes';
import { RARITY_META, SLOT_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { GachaPullResult } from '../types/game';
import { GearIconCanvas, HeroPreviewCanvas } from './PixelPreviews';

interface GachaSummonOverlayProps {
  result: GachaPullResult;
  onGoToPartyOrForge: (target: 'party' | 'forge') => void;
  onClose: () => void;
}

export const GachaSummonOverlay: React.FC<GachaSummonOverlayProps> = ({
  result,
  onGoToPartyOrForge,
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
  const newCount = result.entries.filter((e) => e.isNew).length;
  const dupCount = result.entries.length - newCount;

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
                result.highestRarity === 'secret'
                  ? 'linear-gradient(180deg, #00f5d4, #ffd166, #ff4d8d, #a855f7)'
                  : result.highestRarity === 'mythic'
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
              {result.highestRarity === 'secret'
                ? 'SECRET 0.05%!!'
                : result.highestRarity === 'mythic'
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
              {result.kind === 'hero' ? 'อัญเชิญฮีโร่' : 'อัญเชิญอุปกรณ์'}{' '}
              {isSingle ? '1x' : '10x'} · สูงสุด: {topRarityMeta.label}
            </span>
            {!isSingle && (
              <p className="summon-summary-sub">
                ได้ใหม่ {newCount} · ได้ซ้ำไว้ปลุกพลัง/อัปขั้น {dupCount}
              </p>
            )}
          </div>

          {isSingle && singleEntry ? (
            (() => {
              const rMeta = RARITY_META[singleEntry.rarity];
              if (singleEntry.kind === 'hero' && singleEntry.hero) {
                const h = singleEntry.hero;
                return (
                  <div
                    className={`reveal-card ${
                      h.rarity === 'secret'
                        ? 'secret-glow-card'
                        : h.rarity === 'mythic'
                          ? 'mythic-glow-card'
                          : ''
                    }`}
                    style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                  >
                    <div className="reveal-badges">
                      <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
                        {rMeta.label}
                      </span>
                      {h.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
                      {h.pool === 'secret' && <span className="mini-pool-tag pool-sec">ตัวลับ 0.05%</span>}
                      <span className="slot-pill">
                        {ELEMENT_META[h.element].label} · {ROLE_META[h.role].label}
                      </span>
                    </div>
                    <HeroPreviewCanvas
                      heroId={h.id}
                      visualTier={h.rarity === 'secret' ? 3 : h.rarity === 'mythic' ? 2 : 0}
                      equipped={emptySlotRecord()}
                      size={112}
                    />
                    <h3 className="reveal-item-name">
                      {h.name} — {h.title}
                    </h3>
                    {h.hasBigUltCutIn && (
                      <div className="outcome-banner outcome-upgrade">
                        มีแอนิเมชันไม้ตายคัตอินใหญ่เต็มจอ!
                      </div>
                    )}
                    <div className={`outcome-banner ${singleEntry.isNew ? 'outcome-new' : 'outcome-upgrade'}`}>
                      {singleEntry.isNew
                        ? 'ฮีโร่ใหม่! จัดเข้าทีม 3 ตัวได้ที่แท็บฮีโร่'
                        : 'ได้ฮีโร่ซ้ำ! รับ +1 เศษปลุกพลัง (ใช้เปลี่ยนหน้าตาอัปดาว ★)'}
                    </div>
                    <p className="reveal-desc">{h.description}</p>
                  </div>
                );
              }
              const item = singleEntry.item!;
              return (
                <div
                  className={`reveal-card ${
                    item.rarity === 'secret'
                      ? 'secret-glow-card'
                      : item.rarity === 'mythic'
                        ? 'mythic-glow-card'
                        : ''
                  }`}
                  style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                >
                  <div className="reveal-badges">
                    <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
                      {rMeta.label}
                    </span>
                    {item.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
                    {item.pool === 'secret' && <span className="mini-pool-tag pool-sec">ลับ 0.05%</span>}
                    <span className="slot-pill">{SLOT_META[item.slot].label}</span>
                  </div>
                  <div className="reveal-sprite-box">
                    <GearIconCanvas item={item} size={86} />
                  </div>
                  <h3 className="reveal-item-name">{item.name}</h3>
                  {item.signatureBonus && (
                    <div className="outcome-banner outcome-upgrade">
                      ✦ อาวุธประจำตัว: {item.signatureBonus.title}
                    </div>
                  )}
                  <div className={`outcome-banner ${singleEntry.isNew ? 'outcome-new' : 'outcome-upgrade'}`}>
                    {singleEntry.isNew
                      ? 'อุปกรณ์ใหม่! นำไปตีบวก +15 ที่โรงตีเหล็กได้'
                      : 'ได้ใบซ้ำ +1! นำไปหลอมอัปขั้นเปลี่ยนหน้าตาที่โรงตีเหล็ก'}
                  </div>
                  <p className="reveal-desc">{item.description}</p>
                </div>
              );
            })()
          ) : (
            <div className="ten-pull-grid">
              {result.entries.map((entry, idx) => {
                const rMeta = RARITY_META[entry.rarity];
                if (entry.kind === 'hero' && entry.hero) {
                  const h = entry.hero;
                  return (
                    <div
                      key={`${h.id}_${idx}`}
                      className={`ten-card ${
                        h.rarity === 'secret'
                          ? 'secret-glow-card'
                          : h.rarity === 'mythic'
                            ? 'mythic-glow-card'
                            : ''
                      }`}
                      style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                    >
                      <div className="ten-card-top">
                        <span style={{ color: rMeta.color }}>{rMeta.label}</span>
                        {entry.isNew ? (
                          <span className="badge-new">NEW</span>
                        ) : (
                          <span className="badge-up">+1 เศษ★</span>
                        )}
                      </div>
                      <HeroPreviewCanvas heroId={h.id} visualTier={0} equipped={emptySlotRecord()} size={58} />
                      <div className="ten-item-name">{h.name}</div>
                      <small className="ten-slot-label">{h.title}</small>
                    </div>
                  );
                }
                const item = entry.item!;
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className={`ten-card ${
                      item.rarity === 'secret'
                        ? 'secret-glow-card'
                        : item.rarity === 'mythic'
                          ? 'mythic-glow-card'
                          : ''
                    }`}
                    style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                  >
                    <div className="ten-card-top">
                      <span style={{ color: rMeta.color }}>{rMeta.label}</span>
                      {entry.isNew ? (
                        <span className="badge-new">NEW</span>
                      ) : (
                        <span className="badge-up">+1 ใบซ้ำ</span>
                      )}
                    </div>
                    <GearIconCanvas item={item} size={46} />
                    <div className="ten-item-name">{item.name}</div>
                    <small className="ten-slot-label">{SLOT_META[item.slot].shortLabel}</small>
                  </div>
                );
              })}
            </div>
          )}

          <div className="gacha-reveal-actions">
            <button
              type="button"
              className="pixel-btn pixel-btn-success"
              onClick={() => onGoToPartyOrForge(result.kind === 'hero' ? 'party' : 'forge')}
            >
              {result.kind === 'hero'
                ? 'ไปจัดทีม / ปลุกพลังฮีโร่ทันที'
                : 'ไปโรงตีเหล็กตีบวก / หลอมอัปขั้น'}
            </button>
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={onClose}>
              ตกลง
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
