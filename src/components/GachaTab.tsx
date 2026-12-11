import React, { useState } from 'react';
import {
  GACHA_BANNERS,
  MYTHIC_DROP_RATE,
  PITY_EPIC_LIMIT,
  PITY_LEGENDARY_LIMIT,
  PITY_MYTHIC_LIMIT,
  SECRET_DROP_RATE,
} from '../data/banners';
import { ELEMENT_META, HERO_MAP, HERO_ROSTER } from '../data/heroes';
import { GEAR_MAP, RARITY_META } from '../data/items';
import { emptySlotRecord, getPullCostPreview } from '../engine/gameEngine';
import type { BannerId, SaveState } from '../types/game';
import { GearIconCanvas, HeroPortraitCanvas } from './PixelPreviews';

interface GachaTabProps {
  state: SaveState;
  luckStat: number;
  eventClaimableCount: number;
  onPull: (bannerId: BannerId, count: 1 | 10 | 100) => void;
  onOpenEvent: () => void;
}

export const GachaTab: React.FC<GachaTabProps> = ({
  state,
  luckStat,
  eventClaimableCount,
  onPull,
  onOpenEvent,
}) => {
  const [selectedBanner, setSelectedBanner] = useState<BannerId>('hero_limited');
  const [showRates, setShowRates] = useState(false);

  const banner = GACHA_BANNERS.find((b) => b.id === selectedBanner) ?? GACHA_BANNERS[0];
  const isHeroBanner = banner.kind === 'hero';
  const activePity = isHeroBanner ? state.heroPity : state.gearPity;
  const cost1 = getPullCostPreview(state, 1);
  const cost10 = getPullCostPreview(state, 10);
  const cost100 = getPullCostPreview(state, 100);

  const formatCostLabel = (cost: { useTickets: number; useGems: number }) => {
    if (cost.useTickets > 0 && cost.useGems > 0) return `${cost.useTickets} ตั๋ว + ${cost.useGems} เพชร`;
    if (cost.useTickets > 0) return `${cost.useTickets} ตั๋วสุ่ม`;
    return `${cost.useGems} เพชร`;
  };

  const luckCap = Math.min(60, luckStat);
  const mythicRate = MYTHIC_DROP_RATE.toFixed(2);
  const legRate = (6.0 + luckCap * 0.06).toFixed(2);
  const epicRate = (18.0 + luckCap * 0.12).toFixed(2);

  return (
    <div className="tab-stack">
      <section className="pixel-panel gacha-wallet-bar">
        <div className="wallet-item">
          <span className="wallet-label">เพชรกาชา</span>
          <strong className="wallet-gem">{state.gems} เพชร</strong>
        </div>
        <div className="wallet-item">
          <span className="wallet-label">ตั๋วสุ่มฟรี</span>
          <strong className="wallet-ticket">{state.tickets} ใบ</strong>
        </div>
        <div className="wallet-item">
          <span className="wallet-label">ฮีโร่สะสม</span>
          <strong>
            {Object.keys(state.ownedHeroes).length}/{HERO_ROSTER.length}
          </strong>
        </div>
      </section>

      {/* Featured Event Quick Banner */}
      <button type="button" className="pixel-panel event-promo-strip" onClick={onOpenEvent}>
        <div>
          <span className="pixel-badge limited-badge">กิจกรรมหน้าตู้ตัวใหม่!</span>
          <strong style={{ display: 'block', marginTop: 3 }}>
            อีเวนต์เซียนหกวิถี: ทดลองเล่นอุจิวะ มาดาระ + รับเพชรและตั๋วสุ่มฟรี!
          </strong>
        </div>
        <span className="event-promo-cta">
          เข้ากิจกรรม {eventClaimableCount > 0 ? `(${eventClaimableCount})` : '→'}
        </span>
      </button>

      {/* 4 Banners: Hero Limited | Hero Standard | Gear Limited | Gear Standard (NO PETS!) */}
      <div className="banner-tabs-grid-4" role="tablist" aria-label="เลือกตู้กาชา">
        {GACHA_BANNERS.map((b) => {
          const active = b.id === selectedBanner;
          const shortLabel =
            b.id === 'hero_limited'
              ? 'ฮีโร่ Limited'
              : b.id === 'hero_standard'
                ? 'ฮีโร่ถาวร'
                : b.id === 'gear_limited'
                  ? 'อาวุธ Limited'
                  : 'อุปกรณ์ถาวร';
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`banner-tab-btn ${active ? 'banner-tab-active' : ''}`}
              style={active ? { borderColor: b.accentColor, color: b.accentColor } : undefined}
              onClick={() => setSelectedBanner(b.id)}
            >
              {shortLabel}
            </button>
          );
        })}
      </div>

      <section
        className="pixel-panel banner-hero-card"
        style={{ background: banner.bgGradient, borderColor: banner.accentColor }}
      >
        <div className="banner-hero-top">
          <span
            className="pixel-badge"
            style={{ color: banner.accentColor, borderColor: banner.accentColor, background: '#141026' }}
          >
            {banner.tag}
          </span>
          <button type="button" className="mini-text-btn" onClick={() => setShowRates((v) => !v)}>
            {showRates ? 'ปิดเรทดรอป' : 'ดูเรท & กติกา'}
          </button>
        </div>

        <h2 className="banner-hero-title">{banner.name}</h2>
        <p className="banner-hero-sub">{banner.subtitle}</p>

        {/* Featured 3 Heroes OR Featured 3 Gear Items */}
        <div className="banner-featured-grid">
          {banner.featuredIds.map((id) => {
            if (isHeroBanner) {
              const h = HERO_MAP[id];
              if (!h) return null;
              const r = RARITY_META[h.rarity];
              const el = ELEMENT_META[h.element];
              return (
                <div
                  key={id}
                  className={`featured-item-tile ${h.rarity === 'secret' ? 'secret-glow-card' : ''}`}
                  style={{ borderColor: r.border, backgroundColor: r.bg }}
                >
                  <span className="featured-rarity" style={{ color: r.color }}>
                    [{r.tierCode}] {r.label} · {el.label}
                  </span>
                  {h.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
                  {h.pool === 'secret' && <span className="mini-pool-tag pool-sec">0.05% ลับ</span>}
                  <HeroPortraitCanvas
                    heroId={h.id}
                    visualTier={3}
                    equipped={
                      h.signatureWeaponId
                        ? { ...emptySlotRecord(), weapon: h.signatureWeaponId }
                        : emptySlotRecord()
                    }
                    size={80}
                    className="codex-portrait-canvas gacha-sprite-stage"
                    borderColor={r.border}
                  />
                  <span className="featured-name">{h.name}</span>
                  <small className="subtle-copy">{h.title}</small>
                </div>
              );
            }
            const item = GEAR_MAP[id];
            if (!item) return null;
            const r = RARITY_META[item.rarity];
            return (
              <div
                key={id}
                className={`featured-item-tile ${item.rarity === 'secret' ? 'secret-glow-card' : ''}`}
                style={{ borderColor: r.border, backgroundColor: r.bg }}
              >
                <span className="featured-rarity" style={{ color: r.color }}>
                  {r.label}
                </span>
                {item.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
                {item.pool === 'secret' && <span className="mini-pool-tag pool-sec">0.05% ลับ</span>}
                <GearIconCanvas item={item} size={56} visualTier={3} />
                <span className="featured-name">{item.name}</span>
                {item.signatureHeroId && HERO_MAP[item.signatureHeroId] && (
                  <small className="subtle-copy">
                    ประจำตัว {HERO_MAP[item.signatureHeroId].name}
                  </small>
                )}
              </div>
            );
          })}
        </div>

        {showRates && (
          <div className="rates-box">
            <div className="rates-row">
              <span style={{ color: RARITY_META.secret.color }}>ตัวลับ (SECRET) — หายากสุด!</span>
              <strong style={{ color: RARITY_META.secret.color }}>
                {SECRET_DROP_RATE.toFixed(2)}%
              </strong>
            </div>
            <div className="rates-row">
              <span style={{ color: RARITY_META.mythic.color }}>เทพเจ้า (Mythic)</span>
              <strong>{mythicRate}%</strong>
            </div>
            <div className="rates-row">
              <span style={{ color: RARITY_META.legendary.color }}>ตำนาน (Legendary)</span>
              <strong>{legRate}%</strong>
            </div>
            <div className="rates-row">
              <span style={{ color: RARITY_META.epic.color }}>เอปิค (Epic)</span>
              <strong>{epicRate}%</strong>
            </div>
            <div className="rates-row">
              <span style={{ color: RARITY_META.rare.color }}>หายาก (Rare) / ธรรมดา</span>
              <strong>เรทปกติ</strong>
            </div>
            <p className="rates-footnote">
              {banner.isLimited
                ? 'ตู้ Limited: การันตี Mythic ทุก 100 โรล — รอบแรก 50% หน้าตู้ หากหลุดเรท 100 โรลถัดไปการันตี 100% หน้าตู้! (ไม่มีสัตว์เลี้ยง)'
                : 'ตู้ถาวรออกเฉพาะตัวละคร/อุปกรณ์สายถาวร (ไม่ออก Limited) พร้อมลุ้นระดับตัวลับ 0.05% ทุกโรล · กาชาไม่มีสัตว์เลี้ยง!'}
            </p>
          </div>
        )}

        <div className="summon-actions-grid">
          <button
            type="button"
            className={`pixel-btn summon-btn-single ${cost1.canAfford ? 'pixel-btn-ghost' : ''}`}
            disabled={!cost1.canAfford}
            onClick={() => onPull(banner.id, 1)}
          >
            <span className="summon-btn-main">สุ่ม 1 ครั้ง</span>
            <small>{formatCostLabel(cost1)}</small>
          </button>

          <button
            type="button"
            className={`pixel-btn summon-btn-ten ${cost10.canAfford ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
            disabled={!cost10.canAfford}
            onClick={() => onPull(banner.id, 10)}
          >
            <span className="summon-btn-main">สุ่ม 10 ครั้ง (การันตี Epic+)</span>
            <small>{formatCostLabel(cost10)}</small>
          </button>
        </div>

        <button
          type="button"
          className={`pixel-btn full-width-btn summon-btn-hundred ${cost100.canAfford ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
          disabled={!cost100.canAfford}
          onClick={() => onPull(banner.id, 100)}
        >
          <span className="summon-btn-main">สุ่ม 100 ครั้งรวด! (การันตี Mythic+!)</span>
          <small>{formatCostLabel(cost100)}</small>
        </button>
      </section>

      <section className="pixel-panel pity-panel">
        <h3 className="pity-heading">
          ระบบการันตีหน้าตู้ ({isHeroBanner ? 'ตู้ฮีโร่' : 'ตู้อุปกรณ์'})
        </h3>
        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.epic.color }}>การันตี เอปิค+</span>
            <span>
              {activePity.epic}/{PITY_EPIC_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(activePity.epic / PITY_EPIC_LIMIT) * 100}%`,
                background: RARITY_META.epic.border,
              }}
            />
          </div>
        </div>

        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.legendary.color }}>การันตี ตำนาน+</span>
            <span>
              {activePity.legendary}/{PITY_LEGENDARY_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(activePity.legendary / PITY_LEGENDARY_LIMIT) * 100}%`,
                background: RARITY_META.legendary.border,
              }}
            />
          </div>
        </div>

        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.mythic.color }}>
              การันตี เทพเจ้า (Mythic)
              {banner.isLimited && (
                <strong
                  style={{
                    marginLeft: 6,
                    color: activePity.guaranteedFeatured ? '#67fff0' : '#ffd166',
                  }}
                >
                  {activePity.guaranteedFeatured ? '[100% หน้าตู้!]' : '[50/50 หน้าตู้]'}
                </strong>
              )}
            </span>
            <span>
              {activePity.mythic}/{PITY_MYTHIC_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(activePity.mythic / PITY_MYTHIC_LIMIT) * 100}%`,
                background: activePity.guaranteedFeatured
                  ? 'linear-gradient(90deg, #00f5d4, #ffd166)'
                  : 'linear-gradient(90deg, #ff2e63, #ffd166)',
              }}
            />
          </div>
          {banner.isLimited && (
            <small className="subtle-copy" style={{ display: 'block', marginTop: 3 }}>
              {activePity.guaranteedFeatured
                ? 'หลุดเรทรอบก่อนแล้ว! Mythic ตัวถัดไป (ภายใน 100 โรล) การันตี 100% หน้าตู้!'
                : '100 โรลแรกมีโอกาส 50% ออกหน้าตู้ — หากหลุดเรท 100 โรลถัดไปการันตี 100% หน้าตู้'}
            </small>
          )}
        </div>
      </section>
    </div>
  );
};
