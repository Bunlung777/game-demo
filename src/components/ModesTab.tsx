import React, { useState } from 'react';
import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import { getCurrentMonthLabel, MONTHLY_EVENT_STAGES } from '../data/rpgQuests';
import { resolveEncounterInfo, STAGES_PER_ZONE, ZONES } from '../data/zones';
import type { DungeonId, MaterialBag, MonthlyProgress } from '../types/game';

interface ModesTabProps {
  partyCp: number;
  materials: MaterialBag;
  monthly: MonthlyProgress;
  campaignZone: number;
  campaignStage: number;
  highestZoneUnlocked: number;
  highestTowerFloor: number;
  onStartCampaign: (zoneIndex: number, stageIndex: number) => void;
  onStartDungeon: (dungeonId: DungeonId, tier: 1 | 2 | 3) => void;
  onStartTower: (floor: number) => void;
  onStartMonthlyStage: (stageIndex: number) => void;
}

export const ModesTab: React.FC<ModesTabProps> = ({
  partyCp,
  materials,
  monthly,
  campaignZone,
  campaignStage,
  highestZoneUnlocked,
  highestTowerFloor,
  onStartCampaign,
  onStartDungeon,
  onStartTower,
  onStartMonthlyStage,
}) => {
  const [subTab, setSubTab] = useState<'dungeon' | 'monthly' | 'tower' | 'campaign'>('dungeon');

  const nextTowerFloor = highestTowerFloor + 1;
  const nextTowerPreview = getTowerFloorPreview(nextTowerFloor);
  const nextBossMilestone = Math.ceil(nextTowerFloor / 5) * 5;
  const bossMilestonePreview = getTowerFloorPreview(nextBossMilestone);

  const zoneIndices = Array.from(
    { length: Math.max(ZONES.length, highestZoneUnlocked + 1) },
    (_, i) => i
  );
  const stageIndices = Array.from({ length: STAGES_PER_ZONE }, (_, i) => i);

  return (
    <div className="tab-stack">
      <section className="pixel-panel materials-strip">
        <div className="mat-chip mat-potion">
          <small>น้ำยา EXP</small>
          <strong>{materials.expPotions} ขวด</strong>
        </div>
        <div className="mat-chip mat-shard">
          <small>ชิ้นส่วนเลื่อนขั้น</small>
          <strong>{materials.ascensionShards} ชิ้น</strong>
        </div>
        <div className="mat-chip mat-forge">
          <small>หินตีบวกอาวุธ</small>
          <strong>{materials.forgeStones} ก้อน</strong>
        </div>
      </section>

      <div className="banner-tabs-grid-4">
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'dungeon' ? 'banner-tab-active' : ''}`}
          style={subTab === 'dungeon' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
          onClick={() => setSubTab('dungeon')}
        >
          ดันเจี้ยน 5 สาย
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'monthly' ? 'banner-tab-active' : ''}`}
          style={subTab === 'monthly' ? { borderColor: '#ff4d8d', color: '#ff4d8d' } : undefined}
          onClick={() => setSubTab('monthly')}
        >
          อีเวนต์เดือนนี้
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'tower' ? 'banner-tab-active' : ''}`}
          style={subTab === 'tower' ? { borderColor: '#c084fc', color: '#c084fc' } : undefined}
          onClick={() => setSubTab('tower')}
        >
          หอคอย
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'campaign' ? 'banner-tab-active' : ''}`}
          style={subTab === 'campaign' ? { borderColor: '#5ec8ff', color: '#5ec8ff' } : undefined}
          onClick={() => setSubTab('campaign')}
        >
          เนื้อเรื่อง 60 ด่าน
        </button>
      </div>

      {subTab === 'dungeon' && (
        <div className="tab-stack">
          {DUNGEONS.map((dungeon) => (
            <section
              key={dungeon.id}
              className="pixel-panel dungeon-card"
              style={{ borderColor: dungeon.accentColor }}
            >
              <div className="dungeon-head">
                <div>
                  <h2 style={{ color: dungeon.accentColor }}>{dungeon.name}</h2>
                  <p className="subtle-copy">{dungeon.subtitle}</p>
                </div>
                <span
                  className="pixel-badge"
                  style={{
                    color: dungeon.accentColor,
                    borderColor: dungeon.accentColor,
                    background: '#141026',
                  }}
                >
                  {dungeon.rewardTag}
                </span>
              </div>

              <div className="dungeon-tiers-list">
                {dungeon.tiers.map((t) => {
                  const cpReady = partyCp >= t.recommendedCp * 0.75;
                  return (
                    <div key={t.tier} className="dungeon-tier-row">
                      <div>
                        <strong>{t.label}</strong>
                        <div className="tier-rewards-line">
                          {t.rewardPotions > 0 && <span>+{t.rewardPotions} น้ำยา</span>}
                          {t.rewardShards > 0 && <span>+{t.rewardShards} ชิ้นส่วน</span>}
                          {t.rewardForgeStones > 0 && <span>+{t.rewardForgeStones} หินตีบวก</span>}
                          <span>+{t.rewardGems} เพชร</span>
                          {t.gearDropRarity && (
                            <span className="tier-gear-tag">
                              ดรอปอุปกรณ์ {t.gearDropRarity.toUpperCase()}
                            </span>
                          )}
                          {t.runeDropCount && t.runeDropRarity && (
                            <span className="tier-rune-tag">
                              ดรอปรูน {t.runeDropRarity.toUpperCase()} x{t.runeDropCount}
                            </span>
                          )}
                        </div>
                        <small className={cpReady ? 'cp-ok' : 'cp-warn'}>
                          CP แนะนำ: {t.recommendedCp.toLocaleString()} (ทีมคุณ{' '}
                          {partyCp.toLocaleString()})
                        </small>
                      </div>
                      <button
                        type="button"
                        className="pixel-btn pixel-btn-primary tier-go-btn"
                        onClick={() => onStartDungeon(dungeon.id, t.tier)}
                      >
                        ลุยเลย
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {subTab === 'monthly' && (
        <section className="pixel-panel dungeon-card" style={{ borderColor: '#ff4d8d' }}>
          <div className="dungeon-head">
            <div>
              <h2 style={{ color: '#ff70a6' }}>
                ด่านอีเวนต์ประจำเดือน {getCurrentMonthLabel(monthly.monthKey)}
              </h2>
              <p className="subtle-copy">
                ผ่านแล้ว {monthly.clearedStageIndices.length}/5 ด่าน · ปราบบอสประจำเดือนรับเพชร ตั๋ว และอุปกรณ์ Legendary!
              </p>
            </div>
            <span className="pixel-badge boss-badge">MONTHLY RAID</span>
          </div>

          <div className="dungeon-tiers-list">
            {MONTHLY_EVENT_STAGES.map((st) => {
              const cleared = monthly.clearedStageIndices.includes(st.index);
              const cpOk = partyCp >= st.recommendedCp * 0.75;
              return (
                <div key={st.index} className="dungeon-tier-row">
                  <div>
                    <div className="zone-card-title">
                      <strong>{st.name}</strong>
                      {cleared && <span className="in-team-tag">ผ่านแล้ว</span>}
                    </div>
                    <small className="subtle-copy">{st.subtitle}</small>
                    <div className="tier-rewards-line">
                      <span>+{cleared ? Math.round(st.firstClearGems * 0.25) : st.firstClearGems} เพชร</span>
                      {!cleared && <span>+{st.firstClearTickets} ตั๋ว</span>}
                      <span>+{st.repeatPotions} น้ำยา</span>
                      {!cleared && st.guaranteedGearRarity && (
                        <span className="tier-gear-tag">
                          การันตี {st.guaranteedGearRarity.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <small className={cpOk ? 'cp-ok' : 'cp-warn'}>
                      CP แนะนำ: {st.recommendedCp.toLocaleString()} (ทีมคุณ {partyCp.toLocaleString()})
                    </small>
                  </div>
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-primary tier-go-btn"
                    onClick={() => onStartMonthlyStage(st.index)}
                  >
                    ท้าทาย
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {subTab === 'tower' && (
        <section className="pixel-panel tower-hero-card">
          <div className="tower-top-row">
            <div>
              <span className="pixel-badge boss-badge">CHALLENGE TOWER</span>
              <h2 className="tower-title">หอคอยท้าทายไร้สิ้นสุด</h2>
            </div>
            <div className="tower-record-box">
              <small>ชั้นสูงสุด</small>
              <strong>ชั้น {highestTowerFloor}</strong>
            </div>
          </div>
          <p className="subtle-copy">
            ไต่หอคอยรับน้ำยา EXP, ชิ้นส่วนเลื่อนขั้น, หินตีบวก และเพชรทุกชั้น! บอสทุก 5 ชั้นแจกตั๋ว + อุปกรณ์ Epic/Legendary
          </p>

          <div className="tower-next-card">
            <strong>
              ด่านถัดไป: ชั้น {nextTowerFloor}
              {nextTowerPreview.isBossFloor ? ' (ชั้นบอส Milestone!)' : ''}
            </strong>
            <div className="reward-pills-row">
              <span className="reward-pill gem-color">+{nextTowerPreview.rewardGems} เพชร</span>
              <span className="reward-pill mat-potion">+{nextTowerPreview.rewardPotions} น้ำยา</span>
              <span className="reward-pill mat-shard">+{nextTowerPreview.rewardShards} ชิ้นส่วน</span>
              <span className="reward-pill mat-forge">+{nextTowerPreview.rewardForgeStones} หินตีบวก</span>
              {nextTowerPreview.rewardTickets > 0 && (
                <span className="reward-pill ticket-color">+{nextTowerPreview.rewardTickets} ตั๋ว</span>
              )}
            </div>
            <button
              type="button"
              className="pixel-btn pixel-btn-success full-width-btn"
              onClick={() => onStartTower(nextTowerFloor)}
            >
              ท้าทายหอคอย ชั้น {nextTowerFloor}!
            </button>
          </div>

          <div className="milestone-box">
            <strong>บอส Milestone ถัดไป (ชั้น {nextBossMilestone}):</strong>
            <span className="subtle-copy">
              +{bossMilestonePreview.rewardGems} เพชร · +{bossMilestonePreview.rewardTickets} ตั๋วสุ่ม · การันตีอุปกรณ์{' '}
              {bossMilestonePreview.guaranteedGearRarity?.toUpperCase()}
            </span>
          </div>
        </section>
      )}

      {subTab === 'campaign' && (
        <section className="pixel-panel">
          <h2 className="section-heading">เนื้อเรื่องหลัก 10 โซน (60 ด่าน + โหมดนิรันดร์)</h2>
          <p className="subtle-copy">
            ด่านปัจจุบัน: โซน {campaignZone + 1} ด่าน {campaignStage + 1}/{STAGES_PER_ZONE} · ด่านที่ 3 มินิบอส · ด่านที่ 6 บอสประจำโซน!
          </p>
          <div className="zone-list">
            {zoneIndices.map((zIdx) => {
              const info = resolveEncounterInfo(zIdx, 0);
              const bossInfo = resolveEncounterInfo(zIdx, STAGES_PER_ZONE - 1);
              const unlocked = zIdx <= highestZoneUnlocked;
              return (
                <div key={zIdx} className={`zone-card-v3 ${!unlocked ? 'zone-card-locked' : ''}`}>
                  <div className="zone-card-title">
                    <strong>
                      โซน {zIdx + 1}: {info.displayZoneName}
                    </strong>
                    {zIdx === campaignZone && <span className="pixel-badge stage-badge">ปัจจุบัน</span>}
                  </div>
                  <small className="subtle-copy">
                    บอสโซน: {bossInfo.displayMonsterName} (ความโหด HP ฐาน {bossInfo.scaledMaxHp.toLocaleString()})
                  </small>
                  {unlocked ? (
                    <div className="stage-pills-row-6">
                      {stageIndices.map((st) => {
                        const isFrontier = zIdx === campaignZone && st === campaignStage;
                        const canEnter =
                          zIdx < campaignZone || (zIdx === campaignZone && st <= campaignStage);
                        const label =
                          st === STAGES_PER_ZONE - 1
                            ? `บอส ${zIdx + 1}-6`
                            : st === 2
                              ? `มินิ ${zIdx + 1}-3`
                              : `${zIdx + 1}-${st + 1}`;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={!canEnter}
                            className={`stage-pick-btn ${isFrontier ? 'stage-pick-active' : ''}`}
                            onClick={() => onStartCampaign(zIdx, st)}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="locked-label">ปราบบอสด่าน 6 ของโซนก่อนหน้าเพื่อปลดล็อก</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
