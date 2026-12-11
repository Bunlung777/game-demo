import React, { useState } from 'react';
import {
  FEATURED_EVENT_HERO_ID,
  FEATURED_EVENT_MISSIONS,
  FEATURED_EVENT_STAGES,
  FEATURED_EVENT_SUBTITLE,
  FEATURED_EVENT_TITLE,
  FEATURED_EVENT_WEAPON_ID,
} from '../data/featuredEvent';
import { HERO_MAP } from '../data/heroes';
import { GEAR_MAP, RARITY_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { SaveState } from '../types/game';
import { GearIconCanvas, HeroPreviewCanvas } from './PixelPreviews';

interface FeaturedEventModalProps {
  state: SaveState;
  partyCp: number;
  onStartEventStage: (stageIndex: number) => void;
  onClaimEventMission: (missionId: string) => void;
  onGoToLimitedGacha: () => void;
  onClose: () => void;
}

export const FeaturedEventModal: React.FC<FeaturedEventModalProps> = ({
  state,
  partyCp,
  onStartEventStage,
  onClaimEventMission,
  onGoToLimitedGacha,
  onClose,
}) => {
  const [tab, setTab] = useState<'stages' | 'missions'>('stages');
  const hero = HERO_MAP[FEATURED_EVENT_HERO_ID];
  const weapon = GEAR_MAP[FEATURED_EVENT_WEAPON_ID];
  const ev = state.featuredEvent;

  const claimableCount = FEATURED_EVENT_MISSIONS.filter(
    (m) => m.getProgress(state) >= m.target && !ev.claimedMissionIds.includes(m.id)
  ).length;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={FEATURED_EVENT_TITLE}>
      <div className="pixel-panel quest-rpg-modal featured-event-modal">
        <div className="auth-modal-head">
          <div>
            <span className="pixel-badge limited-badge">EVENT LIMITED หน้าตู้</span>
            <h2 style={{ marginTop: 4 }}>{FEATURED_EVENT_TITLE}</h2>
          </div>
          <button type="button" className="mini-text-btn" onClick={onClose}>
            ปิด
          </button>
        </div>

        {/* Featured Hero + Signature Weapon Showcase */}
        {hero && weapon && (
          <div className="event-hero-banner">
            <div className="event-hero-visuals">
              <HeroPreviewCanvas
                heroId={hero.id}
                visualTier={3}
                equipped={{ ...emptySlotRecord(), weapon: weapon.id }}
                size={128}
              />
              <div className="event-sig-box">
                <GearIconCanvas item={weapon} size={46} visualTier={3} />
                <small style={{ color: '#ffd166' }}>อาวุธประจำตัว</small>
              </div>
            </div>
            <div className="event-hero-meta">
              <strong style={{ color: RARITY_META[hero.rarity].color }}>
                {hero.name} — {hero.title}
              </strong>
              <p className="subtle-copy">{FEATURED_EVENT_SUBTITLE}</p>
              {weapon.signatureBonus && (
                <div className="signature-passive-pill">
                  ✦ {weapon.name}: {weapon.signatureBonus.desc}
                </div>
              )}
              <button
                type="button"
                className="pixel-btn pixel-btn-primary full-width-btn"
                onClick={() => {
                  onClose();
                  onGoToLimitedGacha();
                }}
              >
                ไปสุ่มตู้ลิมิเต็ดหน้าตู้ (สุ่มไปแล้ว {ev.limitedPullsDone} โรล)
              </button>
            </div>
          </div>
        )}

        {/* Sub-Tabs */}
        <div className="banner-tabs-row">
          <button
            type="button"
            className={`banner-tab-btn ${tab === 'stages' ? 'banner-tab-active' : ''}`}
            style={tab === 'stages' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
            onClick={() => setTab('stages')}
          >
            ด่านกิจกรรม ({ev.clearedStageIndices.length}/{FEATURED_EVENT_STAGES.length})
          </button>
          <button
            type="button"
            className={`banner-tab-btn ${tab === 'missions' ? 'banner-tab-active' : ''}`}
            style={tab === 'missions' ? { borderColor: '#00f5d4', color: '#00f5d4' } : undefined}
            onClick={() => setTab('missions')}
          >
            ภารกิจตัวใหม่ {claimableCount > 0 ? `(${claimableCount})` : ''}
          </button>
        </div>

        <div className="quest-list-scroll">
          {tab === 'stages' &&
            FEATURED_EVENT_STAGES.map((st) => {
              const cleared = ev.clearedStageIndices.includes(st.index);
              const cpOk = st.isTrialStage || partyCp >= st.recommendedCp * 0.75;
              return (
                <div key={st.index} className="dungeon-tier-row">
                  <div>
                    <div className="zone-card-title">
                      <strong>{st.name}</strong>
                      {st.isTrialStage && <span className="trial-tag">ทดลองฟรี!</span>}
                      {cleared && <span className="in-team-tag">ผ่านแล้ว</span>}
                    </div>
                    <small className="subtle-copy">{st.subtitle}</small>
                    <div className="tier-rewards-line">
                      <span>+{cleared ? Math.round(st.firstClearGems * 0.2) : st.firstClearGems} เพชร</span>
                      {!cleared && <span>+{st.firstClearTickets} ตั๋วสุ่ม</span>}
                      <span>+{st.repeatForgeStones} หินตีบวก</span>
                      {st.runeDropRarity && (
                        <span className="tier-rune-tag">
                          ดรอปรูน {st.runeDropRarity.toUpperCase()}
                        </span>
                      )}
                    </div>
                    {!st.isTrialStage && (
                      <small className={cpOk ? 'cp-ok' : 'cp-warn'}>
                        CP แนะนำ: {st.recommendedCp.toLocaleString()} (ทีมคุณ {partyCp.toLocaleString()})
                      </small>
                    )}
                  </div>
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-success tier-go-btn"
                    onClick={() => {
                      onClose();
                      onStartEventStage(st.index);
                    }}
                  >
                    {st.isTrialStage ? 'ทดลองเล่น!' : 'ลุยด่าน'}
                  </button>
                </div>
              );
            })}

          {tab === 'missions' &&
            FEATURED_EVENT_MISSIONS.map((m) => {
              const prog = Math.min(m.target, m.getProgress(state));
              const claimed = ev.claimedMissionIds.includes(m.id);
              const canClaim = prog >= m.target && !claimed;
              return (
                <div key={m.id} className={`rpg-quest-row ${claimed ? 'rpg-quest-claimed' : ''}`}>
                  <div className="rpg-quest-info">
                    <strong>{m.title}</strong>
                    <small className="subtle-copy">
                      {m.description} ({prog}/{m.target})
                    </small>
                    <span className="rpg-quest-reward">{m.rewardText}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaim}
                    className={`pixel-btn quest-claim-btn ${canClaim ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                    onClick={() => onClaimEventMission(m.id)}
                  >
                    {claimed ? 'รับแล้ว' : canClaim ? 'รับรางวัล' : `${prog}/${m.target}`}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
