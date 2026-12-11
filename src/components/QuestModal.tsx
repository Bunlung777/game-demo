import React, { useState } from 'react';
import {
  BEGINNER_GRAND_REQUIRED,
  BEGINNER_QUESTS,
  getCurrentMonthLabel,
  MONTHLY_EVENT_STAGES,
  MONTHLY_QUESTS,
  type RpgQuestDef,
} from '../data/rpgQuests';
import type { SaveState } from '../types/game';

interface QuestModalProps {
  state: SaveState;
  partyCp: number;
  onClaimBeginner: (questId: string) => void;
  onClaimBeginnerGrand: () => void;
  onClaimMonthly: (questId: string) => void;
  onStartMonthlyStage: (stageIndex: number) => void;
  onClose: () => void;
}

function renderRewardSummary(q: RpgQuestDef): string {
  const parts: string[] = [];
  if (q.reward.gems) parts.push(`+${q.reward.gems} เพชร`);
  if (q.reward.tickets) parts.push(`+${q.reward.tickets} ตั๋ว`);
  if (q.reward.coins) parts.push(`+${q.reward.coins}G`);
  if (q.reward.expPotions) parts.push(`+${q.reward.expPotions} น้ำยา`);
  if (q.reward.ascensionShards) parts.push(`+${q.reward.ascensionShards} ชิ้นส่วน`);
  if (q.reward.forgeStones) parts.push(`+${q.reward.forgeStones} หินตีบวก`);
  return parts.join(' · ');
}

export const QuestModal: React.FC<QuestModalProps> = ({
  state,
  partyCp,
  onClaimBeginner,
  onClaimBeginnerGrand,
  onClaimMonthly,
  onStartMonthlyStage,
  onClose,
}) => {
  const [tab, setTab] = useState<'beginner' | 'monthly' | 'monthly_stages'>('beginner');

  const beginnerDoneCount = BEGINNER_QUESTS.filter(
    (q) => q.getProgress(state) >= q.target
  ).length;
  const canClaimGrand =
    !state.claimedBeginnerGrandReward && beginnerDoneCount >= BEGINNER_GRAND_REQUIRED;

  const monthLabel = getCurrentMonthLabel(state.monthly.monthKey);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="ภารกิจมือใหม่และภารกิจประจำเดือน"
      onClick={onClose}
    >
      <div className="pixel-panel quest-rpg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-head">
          <h2>ภารกิจ &amp; อีเวนต์ประจำเดือน</h2>
          <button type="button" className="mini-text-btn" onClick={onClose}>
            ปิด
          </button>
        </div>

        <div className="banner-tabs-row">
          <button
            type="button"
            className={`banner-tab-btn ${tab === 'beginner' ? 'banner-tab-active' : ''}`}
            style={tab === 'beginner' ? { borderColor: '#56e39f', color: '#56e39f' } : undefined}
            onClick={() => setTab('beginner')}
          >
            มือใหม่ ({beginnerDoneCount}/10)
          </button>
          <button
            type="button"
            className={`banner-tab-btn ${tab === 'monthly' ? 'banner-tab-active' : ''}`}
            style={tab === 'monthly' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
            onClick={() => setTab('monthly')}
          >
            ภารกิจเดือนนี้
          </button>
          <button
            type="button"
            className={`banner-tab-btn ${tab === 'monthly_stages' ? 'banner-tab-active' : ''}`}
            style={
              tab === 'monthly_stages' ? { borderColor: '#ff70a6', color: '#ff70a6' } : undefined
            }
            onClick={() => setTab('monthly_stages')}
          >
            ด่านประจำเดือน
          </button>
        </div>

        {/* 1. BEGINNER QUESTS */}
        {tab === 'beginner' && (
          <div className="quest-list-scroll">
            <div className="grand-reward-banner">
              <div className="grand-reward-head">
                <strong>รางวัลใหญ่มือใหม่ (ครบ {BEGINNER_GRAND_REQUIRED}/10 ข้อ)</strong>
                <span className="pixel-badge boss-badge">
                  {beginnerDoneCount}/{BEGINNER_GRAND_REQUIRED}
                </span>
              </div>
              <p className="subtle-copy">
                การันตีฮีโร่ Legendary/Mythic 1 ตัว + 1,000 เพชร + 5 ตั๋วสุ่ม + 15 น้ำยา + 10 ชิ้นส่วน!
              </p>
              <button
                type="button"
                className={`pixel-btn full-width-btn ${canClaimGrand ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                disabled={!canClaimGrand}
                onClick={onClaimBeginnerGrand}
              >
                {state.claimedBeginnerGrandReward
                  ? 'รับรางวัลใหญ่เรียบร้อยแล้ว!'
                  : canClaimGrand
                    ? 'กดรับรางวัลใหญ่มือใหม่ทันที!'
                    : `ทำภารกิจอีก ${Math.max(0, BEGINNER_GRAND_REQUIRED - beginnerDoneCount)} ข้อเพื่อปลดล็อก`}
              </button>
            </div>

            {BEGINNER_QUESTS.map((q) => {
              const prog = Math.min(q.target, q.getProgress(state));
              const done = prog >= q.target;
              const claimed = state.claimedBeginnerQuestIds.includes(q.id);
              return (
                <div key={q.id} className={`rpg-quest-row ${claimed ? 'rpg-quest-claimed' : ''}`}>
                  <div className="rpg-quest-info">
                    <strong>{q.title}</strong>
                    <small className="subtle-copy">{q.description}</small>
                    <div className="rpg-quest-reward">{renderRewardSummary(q)}</div>
                    <div className="pity-track" style={{ marginTop: 4 }}>
                      <div
                        className="pity-fill"
                        style={{
                          width: `${(prog / q.target) * 100}%`,
                          background: done ? '#56e39f' : '#5ec8ff',
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`pixel-btn quest-claim-btn ${done && !claimed ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                    disabled={!done || claimed}
                    onClick={() => onClaimBeginner(q.id)}
                  >
                    {claimed ? 'รับแล้ว' : done ? 'รับรางวัล' : `${prog}/${q.target}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. MONTHLY QUESTS */}
        {tab === 'monthly' && (
          <div className="quest-list-scroll">
            <div className="month-header-banner">
              <strong>ศึกประจำเดือน: {monthLabel}</strong>
              <small className="subtle-copy">
                รีเซ็ตภารกิจและด่านประจำเดือนใหม่ทุกต้นเดือน เก็บเพชรและตั๋วสุ่มก้อนโตได้ทุกเดือน!
              </small>
            </div>

            {MONTHLY_QUESTS.map((q) => {
              const prog = Math.min(q.target, q.getProgress(state));
              const done = prog >= q.target;
              const claimed = state.monthly.claimedQuestIds.includes(q.id);
              return (
                <div key={q.id} className={`rpg-quest-row ${claimed ? 'rpg-quest-claimed' : ''}`}>
                  <div className="rpg-quest-info">
                    <strong>{q.title}</strong>
                    <small className="subtle-copy">{q.description}</small>
                    <div className="rpg-quest-reward">{renderRewardSummary(q)}</div>
                    <div className="pity-track" style={{ marginTop: 4 }}>
                      <div
                        className="pity-fill"
                        style={{
                          width: `${(prog / q.target) * 100}%`,
                          background: done ? '#ffd166' : '#c084fc',
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`pixel-btn quest-claim-btn ${done && !claimed ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                    disabled={!done || claimed}
                    onClick={() => onClaimMonthly(q.id)}
                  >
                    {claimed ? 'รับแล้ว' : done ? 'รับรางวัล' : `${prog}/${q.target}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. MONTHLY EVENT CHALLENGE STAGES */}
        {tab === 'monthly_stages' && (
          <div className="quest-list-scroll">
            <div className="month-header-banner">
              <strong>ด่านท้าทายประจำเดือน {monthLabel} (5 ด่านบอส)</strong>
              <small className="subtle-copy">
                ผ่านครั้งแรกของเดือนรับเพชร+ตั๋วก้อนโตและอุปกรณ์ Epic/Legendary! ผ่านแล้วฟาร์มซ้ำได้ไม่จำกัด
              </small>
            </div>

            {MONTHLY_EVENT_STAGES.map((st) => {
              const cleared = state.monthly.clearedStageIndices.includes(st.index);
              const cpOk = partyCp >= st.recommendedCp * 0.75;
              return (
                <div key={st.index} className="dungeon-tier-row">
                  <div>
                    <div className="zone-card-title">
                      <strong>{st.name}</strong>
                      {cleared && <span className="in-team-tag">ผ่านเดือนนี้แล้ว</span>}
                    </div>
                    <small className="subtle-copy">{st.subtitle}</small>
                    <div className="tier-rewards-line">
                      {!cleared ? (
                        <>
                          <span>ครั้งแรก: +{st.firstClearGems} เพชร</span>
                          <span>+{st.firstClearTickets} ตั๋ว</span>
                          {st.guaranteedGearRarity && (
                            <span className="tier-gear-tag">
                              การันตี {st.guaranteedGearRarity.toUpperCase()}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span>ฟาร์มซ้ำ: +{st.repeatPotions} น้ำยา</span>
                          <span>+{st.repeatShards} ชิ้นส่วน</span>
                          <span>+{st.repeatForgeStones} หินตีบวก</span>
                        </>
                      )}
                    </div>
                    <small className={cpOk ? 'cp-ok' : 'cp-warn'}>
                      CP แนะนำ: {st.recommendedCp.toLocaleString()} (ทีมคุณ {partyCp.toLocaleString()})
                    </small>
                  </div>
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-primary tier-go-btn"
                    onClick={() => {
                      onStartMonthlyStage(st.index);
                      onClose();
                    }}
                  >
                    ลุยศึก!
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
