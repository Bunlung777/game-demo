import React from 'react';
import { expForNextLevel, getUpgradeCost } from '../engine/gameEngine';
import type { PartyComputedStats, StatKey } from '../types/game';

interface UpgradeTabProps {
  partyLevel: number;
  partyExp: number;
  coins: number;
  upgrades: Record<StatKey, number>;
  partyStats: PartyComputedStats;
  totalBattlesWon: number;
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
    title: 'ฝึกพลังโจมตี & กายภาพทั้งทีม',
    desc: 'เพิ่ม ATK +4, HP +14 และ DEF ให้ฮีโร่ทั้ง 3 ตัวพร้อมกัน!',
    perRankText: 'มีผลทั้งปาร์ตี้ 3 ตัว',
    color: '#ff6b6b',
  },
  {
    key: 'luck',
    title: 'พรแห่งโชคลาภ (LUCK)',
    desc: 'เพิ่มเรทดรอป Epic–Mythic ในตู้กาชา โอกาสได้ตั๋วสุ่ม และโบนัสเหรียญ',
    perRankText: '+3% LUCK ทั้งทีมต่อขั้น',
    color: '#63f5b2',
  },
  {
    key: 'crit',
    title: 'ฝึกคริติคอลทั้งทีม (CRIT)',
    desc: 'เพิ่มโอกาสโจมตีและใช้สกิลติดคริ 1.75 เท่าให้ฮีโร่ทั้ง 3 ตัว',
    perRankText: '+3% CRIT ทั้งทีมต่อขั้น',
    color: '#ffd166',
  },
];

export const UpgradeTab: React.FC<UpgradeTabProps> = ({
  partyLevel,
  partyExp,
  coins,
  upgrades,
  partyStats,
  totalBattlesWon,
  totalBossesDefeated,
  onUpgrade,
}) => {
  const nextExp = expForNextLevel(partyLevel);
  const expPct = Math.min(100, Math.round((partyExp / nextExp) * 100));

  return (
    <div className="tab-stack">
      <section className="pixel-panel upgrade-summary">
        <div className="upgrade-summary-head">
          <div>
            <h2>
              เลเวลปาร์ตี้ {partyLevel} ·{' '}
              <span className="cp-inline">CP {partyStats.totalPower.toLocaleString()}</span>
            </h2>
            <p className="subtle-copy">
              ชนะการต่อสู้ {totalBattlesWon} ครั้ง · ปราบบอส {totalBossesDefeated} ตัว
            </p>
          </div>
          <div className="coins-big-pill">{coins}G</div>
        </div>
        <div className="exp-row">
          <span>EXP สู่เลเวลถัดไป (ทั้งทีมเก่งขึ้น + รับ 80 เพชรฟรี!)</span>
          <span>
            {partyExp}/{nextExp}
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
          const canAfford = coins >= cost;
          const avgStat =
            card.key === 'atk'
              ? `ATK รวม ${partyStats.heroes.knight.atk + partyStats.heroes.mage.atk + partyStats.heroes.assassin.atk}`
              : card.key === 'luck'
                ? `${partyStats.partyLuck}%`
                : `เฉลี่ย ${Math.round((partyStats.heroes.knight.crit + partyStats.heroes.mage.crit + partyStats.heroes.assassin.crit) / 3)}%`;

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
                    ปัจจุบัน: <strong>{avgStat}</strong>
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
                อัปเกรดทั้งทีม ({cost} เหรียญ)
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
};
