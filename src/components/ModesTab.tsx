import React, { useState } from 'react';
import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import { resolveEncounterInfo, ZONES } from '../data/zones';
import type { DungeonId } from '../types/game';

interface ModesTabProps {
  partyCp: number;
  campaignZone: number;
  campaignStage: number;
  highestZoneUnlocked: number;
  highestTowerFloor: number;
  onStartCampaign: (zoneIndex: number, stageIndex: number) => void;
  onStartDungeon: (dungeonId: DungeonId, tier: 1 | 2 | 3) => void;
  onStartTower: (floor: number) => void;
}

export const ModesTab: React.FC<ModesTabProps> = ({
  partyCp,
  campaignZone,
  campaignStage,
  highestZoneUnlocked,
  highestTowerFloor,
  onStartCampaign,
  onStartDungeon,
  onStartTower,
}) => {
  const [subTab, setSubTab] = useState<'dungeon' | 'tower' | 'campaign'>('dungeon');

  const nextTowerFloor = highestTowerFloor + 1;
  const nextTowerPreview = getTowerFloorPreview(nextTowerFloor);
  const nextBossMilestone = Math.ceil(nextTowerFloor / 5) * 5;
  const bossMilestonePreview = getTowerFloorPreview(nextBossMilestone);

  const zoneIndices = Array.from(
    { length: Math.max(ZONES.length, highestZoneUnlocked + 1) },
    (_, i) => i
  );

  return (
    <div className="tab-stack">
      <div className="banner-tabs-row">
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'dungeon' ? 'banner-tab-active' : ''}`}
          style={subTab === 'dungeon' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
          onClick={() => setSubTab('dungeon')}
        >
          ดันเจี้ยนฟาร์ม
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'tower' ? 'banner-tab-active' : ''}`}
          style={subTab === 'tower' ? { borderColor: '#ff70a6', color: '#ff70a6' } : undefined}
          onClick={() => setSubTab('tower')}
        >
          หอคอยไต่ชั้น
        </button>
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'campaign' ? 'banner-tab-active' : ''}`}
          style={subTab === 'campaign' ? { borderColor: '#5ec8ff', color: '#5ec8ff' } : undefined}
          onClick={() => setSubTab('campaign')}
        >
          เนื้อเรื่อง 5 โซน
        </button>
      </div>

      {/* 1. FARMING DUNGEONS */}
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
                          <span>+{t.rewardCoins}G</span>
                          <span>+{t.rewardGems} เพชร</span>
                          {t.gearDropRarity && (
                            <span className="tier-gear-tag">ดรอป {t.gearDropRarity.toUpperCase()}</span>
                          )}
                        </div>
                        <small className={cpReady ? 'cp-ok' : 'cp-warn'}>
                          CP แนะนำ: {t.recommendedCp.toLocaleString()} (ทีมคุณ {partyCp.toLocaleString()})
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

      {/* 2. CHALLENGE TOWER */}
      {subTab === 'tower' && (
        <div className="tab-stack">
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
              ไต่หอคอยปะทะทีมมอนสเตอร์ที่แกร่งขึ้นทุกชั้น ทุกๆ 5 ชั้นเป็นบอสใหญ่แจกเพชรก้อนโต + ตั๋วสุ่ม + อุปกรณ์ระดับ Epic/Legendary!
            </p>

            <div className="tower-next-card">
              <div className="tower-next-head">
                <strong>
                  ด่านถัดไป: ชั้น {nextTowerFloor}
                  {nextTowerPreview.isBossFloor ? ' (ชั้นบอส Milestone!)' : ''}
                </strong>
              </div>
              <div className="reward-pills-row">
                <span className="reward-pill coin-color">+{nextTowerPreview.rewardCoins}G</span>
                <span className="reward-pill gem-color">+{nextTowerPreview.rewardGems} เพชร</span>
                {nextTowerPreview.rewardTickets > 0 && (
                  <span className="reward-pill ticket-color">
                    +{nextTowerPreview.rewardTickets} ตั๋วสุ่ม
                  </span>
                )}
                {nextTowerPreview.guaranteedGearRarity && (
                  <span className="reward-pill">
                    การันตีอุปกรณ์ {nextTowerPreview.guaranteedGearRarity.toUpperCase()}!
                  </span>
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
              <strong>เป้าหมายบอสถัดไป (ชั้น {nextBossMilestone}):</strong>
              <span className="subtle-copy">
                รับ +{bossMilestonePreview.rewardGems} เพชร · +{bossMilestonePreview.rewardTickets}{' '}
                ตั๋วสุ่ม · การันตีอุปกรณ์ {bossMilestonePreview.guaranteedGearRarity?.toUpperCase()}
              </span>
            </div>

            {highestTowerFloor > 0 && (
              <div className="tower-replay-row">
                <span className="subtle-copy">หรือฟาร์มซ้ำชั้นที่ผ่านแล้ว:</span>
                <div className="tower-replay-btns">
                  {[
                    Math.max(1, highestTowerFloor - 4),
                    highestTowerFloor,
                  ]
                    .filter((v, i, arr) => arr.indexOf(v) === i)
                    .map((fl) => (
                      <button
                        key={fl}
                        type="button"
                        className="mini-text-btn"
                        onClick={() => onStartTower(fl)}
                      >
                        เล่นซ้ำชั้น {fl}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. CAMPAIGN 5 ZONES */}
      {subTab === 'campaign' && (
        <section className="pixel-panel">
          <h2 className="section-heading">แผนที่เนื้อเรื่องผจญภัย</h2>
          <p className="subtle-copy">
            ด่านปัจจุบัน: โซน {campaignZone + 1} ด่าน {campaignStage + 1} · ปราบบอสด่านที่ 4 เพื่อปลดล็อกโซนใหม่
          </p>
          <div className="zone-list">
            {zoneIndices.map((zIdx) => {
              const info = resolveEncounterInfo(zIdx, 0);
              const bossInfo = resolveEncounterInfo(zIdx, 3);
              const unlocked = zIdx <= highestZoneUnlocked;
              return (
                <div
                  key={zIdx}
                  className={`zone-card-v3 ${!unlocked ? 'zone-card-locked' : ''}`}
                >
                  <div className="zone-card-title">
                    <strong>
                      โซน {zIdx + 1}: {info.displayZoneName}
                    </strong>
                    {zIdx === campaignZone && (
                      <span className="pixel-badge stage-badge">โซนปัจจุบัน</span>
                    )}
                  </div>
                  <small className="subtle-copy">บอสประจำโซน: {bossInfo.displayMonsterName}</small>
                  {unlocked ? (
                    <div className="stage-pills-row">
                      {[0, 1, 2, 3].map((st) => {
                        const isFrontier = zIdx === campaignZone && st === campaignStage;
                        const canEnter =
                          zIdx < campaignZone || (zIdx === campaignZone && st <= campaignStage);
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={!canEnter}
                            className={`stage-pick-btn ${isFrontier ? 'stage-pick-active' : ''}`}
                            onClick={() => onStartCampaign(zIdx, st)}
                          >
                            {st === 3 ? `บอส ${zIdx + 1}-4` : `ด่าน ${zIdx + 1}-${st + 1}`}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="locked-label">ปราบบอสโซนก่อนหน้าเพื่อปลดล็อก</span>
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
