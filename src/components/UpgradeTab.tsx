import React from 'react';
import { expForNextLevel, getUpgradeCost, MAX_CRIT_CHANCE } from '../engine/gameEngine';
import type { ComputedStats, StatKey } from '../types/game';

interface UpgradeTabProps {
  heroLevel: number;
  heroExp: number;
  coins: number;
  upgrades: Record<StatKey, number>;
  stats: ComputedStats;
  totalQuestsCompleted: number;
  totalBossesDefeated: number;
  onUpgrade: (stat: StatKey) => void;
}

const UPGRADE_CARDS: Array<{
  key: StatKey;
  title: string;
  desc: string;
  perRankText: string;
  color: string;
}> = [
  {
    key: 'atk',
    title: 'พลังโจมตี (ATK)',
    desc: 'ฟันมอนสเตอร์และบอสแรงขึ้น ผ่านด่านไวขึ้น (คูณเพิ่มกับโบนัสเซ็ตด้วย!)',
    perRankText: '+2 ATK ต่อขั้น',
    color: '#ff6b6b',
  },
  {
    key: 'luck',
    title: 'โชคลาภ (LUCK)',
    desc: 'เพิ่มเรทดรอป Epic–Mythic ในตู้กาชา โอกาสได้ตั๋วสุ่มฟรี และโบนัสเหรียญ',
    perRankText: '+3% LUCK ต่อขั้น',
    color: '#63f5b2',
  },
  {
    key: 'crit',
    title: 'คริติคอล (CRIT)',
    desc: 'เพิ่มโอกาสฟันติดคริ 1.85 เท่า พร้อมเอฟเฟกต์จอสั่นสีทอง',
    perRankText: `+3% CRIT ต่อขั้น (สูงสุด ${MAX_CRIT_CHANCE}%)`,
    color: '#ffd166',
  },
];

export const UpgradeTab: React.FC<UpgradeTabProps> = ({
  heroLevel,
  heroExp,
  coins,
  upgrades,
  stats,
  totalQuestsCompleted,
  totalBossesDefeated,
  onUpgrade,
}) => {
  const nextExp = expForNextLevel(heroLevel);
  const expPct = Math.min(100, Math.round((heroExp / nextExp) * 100));

  return (
    <div className="tab-stack">
      <section className="pixel-panel upgrade-summary">
        <div className="upgrade-summary-head">
          <div>
            <h2>
              เลเวล {heroLevel} · <span className="cp-inline">CP {stats.powerRating.toLocaleString()}</span>
            </h2>
            <p className="subtle-copy">
              ทำเควสต์สำเร็จ {totalQuestsCompleted} ครั้ง · ปราบบอส {totalBossesDefeated} ตัว
            </p>
          </div>
          <div className="coins-big-pill">{coins}G</div>
        </div>
        <div className="exp-row">
          <span>EXP สู่เลเวลถัดไป (+2 ATK และ +60 เพชรฟรี!)</span>
          <span>
            {heroExp}/{nextExp}
          </span>
        </div>
        <div className="exp-bar-track">
          <div className="exp-bar-fill" style={{ width: `${expPct}%` }} />
        </div>
      </section>

      <div className="upgrade-cards-list">
        {UPGRADE_CARDS.map((card) => {
          const rank = upgrades[card.key];
          const cost = getUpgradeCost(card.key, rank);
          const isMaxCrit = card.key === 'crit' && stats.crit >= MAX_CRIT_CHANCE;
          const canAfford = coins >= cost && !isMaxCrit;
          const currentValue = card.key === 'atk' ? `${stats.atk}` : `${stats[card.key]}%`;

          return (
            <section key={card.key} className="pixel-panel upgrade-card">
              <div className="upgrade-card-info">
                <div className="upgrade-card-title-row">
                  <h3 style={{ color: card.color }}>{card.title}</h3>
                  <span className="rank-badge">ขั้น {rank}</span>
                </div>
                <p className="subtle-copy">{card.desc}</p>
                <div className="upgrade-values">
                  <span>
                    ค่าสุทธิ: <strong>{currentValue}</strong>
                  </span>
                  <span className="per-rank-hint">({card.perRankText})</span>
                </div>
              </div>
              <button
                type="button"
                className={`pixel-btn ${canAfford ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                onClick={() => onUpgrade(card.key)}
                disabled={!canAfford}
              >
                {isMaxCrit ? 'เต็มแล้ว' : `อัปเกรด (${cost} เหรียญ)`}
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
};
