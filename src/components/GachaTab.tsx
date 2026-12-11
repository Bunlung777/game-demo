import React, { useState } from 'react';
import {
  GACHA_BANNERS,
  PITY_EPIC_LIMIT,
  PITY_LEGENDARY_LIMIT,
  PITY_MYTHIC_LIMIT,
} from '../data/banners';
import { GEAR_MAP, RARITY_META } from '../data/items';
import { getPullCostPreview } from '../engine/gameEngine';
import type { BannerId, SaveState } from '../types/game';
import { GearIconCanvas } from './PixelPreviews';

interface GachaTabProps {
  state: SaveState;
  luckStat: number;
  onPull: (bannerId: BannerId, count: 1 | 10) => void;
}

export const GachaTab: React.FC<GachaTabProps> = ({ state, luckStat, onPull }) => {
  const [selectedBanner, setSelectedBanner] = useState<BannerId>('standard');
  const [showRates, setShowRates] = useState(false);

  const banner = GACHA_BANNERS.find((b) => b.id === selectedBanner) ?? GACHA_BANNERS[0];
  const cost1 = getPullCostPreview(state, 1);
  const cost10 = getPullCostPreview(state, 10);

  const formatCostLabel = (cost: { useTickets: number; useGems: number }) => {
    if (cost.useTickets > 0 && cost.useGems > 0) {
      return `${cost.useTickets} ตั๋ว + ${cost.useGems} เพชร`;
    }
    if (cost.useTickets > 0) return `${cost.useTickets} ตั๋วสุ่ม`;
    return `${cost.useGems} เพชร`;
  };

  const luckCap = Math.min(60, luckStat);
  const mythicRate = (1.5 + luckCap * 0.04).toFixed(2);
  const legRate = (6.5 + luckCap * 0.08).toFixed(2);
  const epicRate = (18.0 + luckCap * 0.14).toFixed(2);

  return (
    <div className="tab-stack">
      {/* Currency Summary */}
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
          <span className="wallet-label">สุ่มสะสม</span>
          <strong>{state.totalPulls} โรล</strong>
        </div>
      </section>

      {/* Banner Switcher Tabs */}
      <div className="banner-tabs-row" role="tablist" aria-label="เลือกตู้กาชา">
        {GACHA_BANNERS.map((b) => {
          const active = b.id === selectedBanner;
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
              {b.id === 'standard' ? 'รวมตำนาน' : b.id === 'armory' ? 'คลังศาสตรา' : 'ปีก&สัตว์เทพ'}
            </button>
          );
        })}
      </div>

      {/* Featured Banner Showcase Card */}
      <section
        className="pixel-panel banner-hero-card"
        style={{
          background: banner.bgGradient,
          borderColor: banner.accentColor,
        }}
      >
        <div className="banner-hero-top">
          <span
            className="pixel-badge"
            style={{ color: banner.accentColor, borderColor: banner.accentColor, background: '#141026' }}
          >
            {banner.tag}
          </span>
          <button
            type="button"
            className="mini-text-btn"
            onClick={() => setShowRates((v) => !v)}
          >
            {showRates ? 'ปิดเรทดรอป' : 'ดูเรท & กติกา'}
          </button>
        </div>

        <h2 className="banner-hero-title">{banner.name}</h2>
        <p className="banner-hero-sub">{banner.subtitle}</p>

        {/* Featured 3 Showcase Pixel Items */}
        <div className="banner-featured-grid">
          {banner.featuredItemIds.map((id) => {
            const item = GEAR_MAP[id];
            if (!item) return null;
            const rarity = RARITY_META[item.rarity];
            return (
              <div
                key={id}
                className="featured-item-tile"
                style={{ borderColor: rarity.border, backgroundColor: rarity.bg }}
              >
                <span className="featured-rarity" style={{ color: rarity.color }}>
                  {rarity.label}
                </span>
                <GearIconCanvas item={item} size={54} />
                <span className="featured-name">{item.name}</span>
              </div>
            );
          })}
        </div>

        {showRates && (
          <div className="rates-box">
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
              <span style={{ color: RARITY_META.rare.color }}>หายาก (Rare)</span>
              <strong>34.00%</strong>
            </div>
            <p className="rates-footnote">
              ค่า LUCK ปัจจุบัน ({luckStat}%) ช่วยเพิ่มเรท Epic–Mythic อัตโนมัติ! ของซ้ำหลอมอัปดาวสูงสุด 5★
            </p>
          </div>
        )}

        {/* Summon Buttons (1x & 10x) */}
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
      </section>

      {/* Pity Counters Panel */}
      <section className="pixel-panel pity-panel">
        <h3 className="pity-heading">ระบบการันตีหน้าตู้ (นับรวมทุกตู้)</h3>

        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.epic.color }}>การันตี เอปิค+</span>
            <span>
              {state.pity.epic}/{PITY_EPIC_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(state.pity.epic / PITY_EPIC_LIMIT) * 100}%`,
                background: RARITY_META.epic.border,
              }}
            />
          </div>
        </div>

        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.legendary.color }}>การันตี ตำนาน+</span>
            <span>
              {state.pity.legendary}/{PITY_LEGENDARY_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(state.pity.legendary / PITY_LEGENDARY_LIMIT) * 100}%`,
                background: RARITY_META.legendary.border,
              }}
            />
          </div>
        </div>

        <div className="pity-bar-row">
          <div className="pity-label-line">
            <span style={{ color: RARITY_META.mythic.color }}>การันตี เทพเจ้า (Mythic)</span>
            <span>
              {state.pity.mythic}/{PITY_MYTHIC_LIMIT} โรล
            </span>
          </div>
          <div className="pity-track">
            <div
              className="pity-fill"
              style={{
                width: `${(state.pity.mythic / PITY_MYTHIC_LIMIT) * 100}%`,
                background: 'linear-gradient(90deg, #ff2e63, #ffd166)',
              }}
            />
          </div>
        </div>

        <p className="pity-tip">
          หาเพชรและตั๋วสุ่มฟรีได้จาก: ทำเควสต์จริง (+40–65 เพชร), โค่นบอส (+150 เพชร + 2 ตั๋ว), อัปเลเวล (+60 เพชร) และรับเพชรสมุดสะสมในแท็บกระเป๋า!
        </p>
      </section>
    </div>
  );
};
