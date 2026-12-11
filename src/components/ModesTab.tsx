import React, { useState } from 'react';
import { DUNGEONS, getTowerFloorPreview } from '../data/dungeons';
import { getCurrentMonthLabel, MONTHLY_EVENT_STAGES } from '../data/rpgQuests';
import {
  CAMPAIGN_DIFFICULTIES,
  CAMPAIGN_DIFFICULTY_META,
  resolveEncounterInfo,
  STAGES_PER_ZONE,
  ZONES,
} from '../data/zones';
import type {
  CampaignDifficulty,
  CampaignProgress,
  DungeonId,
  DungeonSweepSummary,
  DungeonTier,
  MaterialBag,
  MonthlyProgress,
} from '../types/game';

interface ModesTabProps {
  partyCp: number;
  materials: MaterialBag;
  clearedDungeonTiers: Partial<Record<DungeonId, number[]>>;
  lastSweepSummary: DungeonSweepSummary | null;
  monthly: MonthlyProgress;
  campaignZone: number;
  campaignStage: number;
  highestZoneUnlocked: number;
  campaignProgressByDiff: Record<CampaignDifficulty, CampaignProgress>;
  highestTowerFloor: number;
  onStartCampaign: (zoneIndex: number, stageIndex: number, difficulty: CampaignDifficulty) => void;
  onStartDungeon: (dungeonId: DungeonId, tier: DungeonTier) => void;
  onSweepDungeon: (dungeonId: DungeonId, tier: DungeonTier, runs: 1 | 5 | 10) => void;
  onDismissSweepSummary: () => void;
  onStartTower: (floor: number) => void;
  onStartMonthlyStage: (stageIndex: number) => void;
}

export const ModesTab: React.FC<ModesTabProps> = ({
  partyCp,
  materials,
  clearedDungeonTiers,
  lastSweepSummary,
  monthly,
  campaignZone,
  campaignStage,
  highestZoneUnlocked,
  campaignProgressByDiff,
  highestTowerFloor,
  onStartCampaign,
  onStartDungeon,
  onSweepDungeon,
  onDismissSweepSummary,
  onStartTower,
  onStartMonthlyStage,
}) => {
  const [subTab, setSubTab] = useState<'dungeon' | 'monthly' | 'tower' | 'campaign'>('dungeon');
  const [selectedDungeonId, setSelectedDungeonId] = useState<DungeonId>('potion_sanctum');
  const [campaignDiff, setCampaignDiff] = useState<CampaignDifficulty>('normal');

  const activeDungeon = DUNGEONS.find((d) => d.id === selectedDungeonId) ?? DUNGEONS[0];
  const clearedForActive = clearedDungeonTiers[activeDungeon.id] ?? [];
  const sweepTickets = materials.sweepTickets ?? 0;

  const activeCampaignProg: CampaignProgress =
    campaignProgressByDiff?.[campaignDiff] ??
    (campaignDiff === 'normal'
      ? { zone: campaignZone, stage: campaignStage, highestZoneUnlocked }
      : { zone: 0, stage: 0, highestZoneUnlocked: 0 });
  const activeDiffMeta = CAMPAIGN_DIFFICULTY_META[campaignDiff];

  const nextTowerFloor = highestTowerFloor + 1;
  const nextTowerPreview = getTowerFloorPreview(nextTowerFloor);
  const nextBossMilestone = Math.ceil(nextTowerFloor / 5) * 5;
  const bossMilestonePreview = getTowerFloorPreview(nextBossMilestone);

  const zoneIndices = Array.from(
    { length: Math.max(ZONES.length, activeCampaignProg.highestZoneUnlocked + 1) },
    (_, i) => i
  );
  const stageIndices = Array.from({ length: STAGES_PER_ZONE }, (_, i) => i);

  return (
    <div className="tab-stack">
      <section className="pixel-panel materials-strip materials-strip-4">
        <div className="mat-chip mat-potion">
          <small>น้ำยา EXP</small>
          <strong>{materials.expPotions} ขวด</strong>
        </div>
        <div className="mat-chip mat-shard">
          <small>ชิ้นส่วนเลื่อนขั้น</small>
          <strong>{materials.ascensionShards} ชิ้น</strong>
        </div>
        <div className="mat-chip mat-forge">
          <small>หินตีบวก</small>
          <strong>{materials.forgeStones} ก้อน</strong>
        </div>
        <div className="mat-chip mat-sweep">
          <small>ตั๋วกวาดล้าง</small>
          <strong>{sweepTickets} ใบ</strong>
        </div>
      </section>

      <div className="banner-tabs-grid-4">
        <button
          type="button"
          className={`banner-tab-btn ${subTab === 'dungeon' ? 'banner-tab-active' : ''}`}
          style={subTab === 'dungeon' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
          onClick={() => setSubTab('dungeon')}
        >
          ดันเจี้ยน 10 ด่าน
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
          {/* 5 Dungeon Type Selector */}
          <div className="dungeon-selector-grid" role="tablist" aria-label="เลือกดันเจี้ยนฟาร์มของ">
            {DUNGEONS.map((d) => {
              const active = d.id === activeDungeon.id;
              const clearedCount = (clearedDungeonTiers[d.id] ?? []).length;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`dungeon-pick-btn ${active ? 'dungeon-pick-active' : ''}`}
                  style={active ? { borderColor: d.accentColor, color: d.accentColor } : undefined}
                  onClick={() => setSelectedDungeonId(d.id)}
                >
                  <span>{d.shortName}</span>
                  <small>{clearedCount}/10</small>
                </button>
              );
            })}
          </div>

          {lastSweepSummary && (
            <section className="pixel-panel sweep-summary-box">
              <div className="sweep-summary-head">
                <strong>
                  กวาดล้างสำเร็จ {lastSweepSummary.runs} รอบ · {lastSweepSummary.dungeonName} (ด่าน {lastSweepSummary.tier})
                </strong>
                <button type="button" className="mini-text-btn" onClick={onDismissSweepSummary}>
                  ปิด
                </button>
              </div>
              <div className="reward-pills-row">
                <span className="reward-pill coin-color">+{lastSweepSummary.coins}G</span>
                <span className="reward-pill gem-color">+{lastSweepSummary.gems} เพชร</span>
                {lastSweepSummary.tickets > 0 && (
                  <span className="reward-pill ticket-color">+{lastSweepSummary.tickets} ตั๋วสุ่ม</span>
                )}
                {lastSweepSummary.expPotions > 0 && (
                  <span className="reward-pill mat-potion">+{lastSweepSummary.expPotions} น้ำยา EXP</span>
                )}
                {lastSweepSummary.ascensionShards > 0 && (
                  <span className="reward-pill mat-shard">+{lastSweepSummary.ascensionShards} ชิ้นส่วน</span>
                )}
                {lastSweepSummary.forgeStones > 0 && (
                  <span className="reward-pill mat-forge">+{lastSweepSummary.forgeStones} หินตีบวก</span>
                )}
                {lastSweepSummary.droppedItems.length > 0 && (
                  <span className="reward-pill tier-gear-tag">
                    +{lastSweepSummary.droppedItems.length} อุปกรณ์
                  </span>
                )}
                {lastSweepSummary.droppedRunes.length > 0 && (
                  <span className="reward-pill tier-rune-tag">
                    +{lastSweepSummary.droppedRunes.length} รูน
                  </span>
                )}
              </div>
            </section>
          )}

          <section
            className="pixel-panel dungeon-card"
            style={{ borderColor: activeDungeon.accentColor }}
          >
            <div className="dungeon-head">
              <div>
                <h2 style={{ color: activeDungeon.accentColor }}>{activeDungeon.name}</h2>
                <p className="subtle-copy">{activeDungeon.subtitle}</p>
                <small className="subtle-copy">
                  ผ่านแล้ว {clearedForActive.length}/10 ด่าน · ด่านที่ผ่านแล้วใช้ตั๋วกวาดล้างรับของทันทีได้ หรือเปิดลูปฟาร์มอัตโนมัติในหน้าต่อสู้!
                </small>
              </div>
              <span
                className="pixel-badge"
                style={{
                  color: activeDungeon.accentColor,
                  borderColor: activeDungeon.accentColor,
                  background: '#141026',
                }}
              >
                {activeDungeon.rewardTag}
              </span>
            </div>

            <div className="dungeon-tiers-list">
              {activeDungeon.tiers.map((t) => {
                const cpReady = partyCp >= t.recommendedCp * 0.75;
                const isCleared = clearedForActive.includes(t.tier);
                return (
                  <div
                    key={t.tier}
                    className={`dungeon-tier-row ${isCleared ? 'dungeon-tier-cleared' : ''}`}
                  >
                    <div>
                      <div className="zone-card-title">
                        <strong>{t.label}</strong>
                        {isCleared && <span className="in-team-tag">ผ่านแล้ว</span>}
                      </div>
                      <div className="tier-rewards-line">
                        {t.rewardPotions > 0 && <span>+{t.rewardPotions} น้ำยา</span>}
                        {t.rewardShards > 0 && <span>+{t.rewardShards} ชิ้นส่วน</span>}
                        {t.rewardForgeStones > 0 && <span>+{t.rewardForgeStones} หินตีบวก</span>}
                        <span>+{t.rewardGems} เพชร</span>
                        <span>+{t.rewardCoins}G</span>
                        {t.gearDropRarity && (
                          <span className="tier-gear-tag">
                            อุปกรณ์ {t.gearDropRarity.toUpperCase()}
                          </span>
                        )}
                        {t.runeDropCount && t.runeDropRarity && (
                          <span className="tier-rune-tag">
                            รูน {t.runeDropRarity.toUpperCase()} x{t.runeDropCount}
                          </span>
                        )}
                      </div>
                      <small className={cpReady ? 'cp-ok' : 'cp-warn'}>
                        CP แนะนำ: {t.recommendedCp.toLocaleString()} (ทีมคุณ{' '}
                        {partyCp.toLocaleString()})
                      </small>
                    </div>

                    <div className="tier-actions-col">
                      <button
                        type="button"
                        className="pixel-btn pixel-btn-primary tier-go-btn"
                        onClick={() => onStartDungeon(activeDungeon.id, t.tier)}
                      >
                        ลุยเลย
                      </button>

                      {isCleared ? (
                        <div className="sweep-btn-row">
                          <button
                            type="button"
                            className="pixel-btn pixel-btn-success sweep-mini-btn"
                            disabled={sweepTickets < 1}
                            title="ใช้ 1 ตั๋วกวาดล้างรับของทันที"
                            onClick={() => onSweepDungeon(activeDungeon.id, t.tier, 1)}
                          >
                            กวาด x1
                          </button>
                          <button
                            type="button"
                            className="pixel-btn pixel-btn-ghost sweep-mini-btn"
                            disabled={sweepTickets < 5}
                            title="ใช้ 5 ตั๋วกวาดล้างรับของ 5 รอบทันที"
                            onClick={() => onSweepDungeon(activeDungeon.id, t.tier, 5)}
                          >
                            x5
                          </button>
                        </div>
                      ) : (
                        <small className="sweep-lock-hint">ผ่านก่อนจึงกวาดได้</small>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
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
          <h2 className="section-heading">เนื้อเรื่องหลัก 10 โซน (ปกติ / ยาก / นรก)</h2>

          {/* Normal / Hard / Hell Difficulty Switcher */}
          <div className="campaign-diff-grid" role="tablist" aria-label="เลือกระดับความยากเนื้อเรื่องหลัก">
            {CAMPAIGN_DIFFICULTIES.map((diffId) => {
              const meta = CAMPAIGN_DIFFICULTY_META[diffId];
              const active = campaignDiff === diffId;
              const prog = campaignProgressByDiff?.[diffId] ?? {
                zone: 0,
                stage: 0,
                highestZoneUnlocked: 0,
              };
              return (
                <button
                  key={diffId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`dungeon-pick-btn ${active ? 'dungeon-pick-active' : ''}`}
                  style={active ? { borderColor: meta.color, color: meta.color } : undefined}
                  onClick={() => setCampaignDiff(diffId)}
                >
                  <span>
                    {meta.label} ({meta.badge})
                  </span>
                  <small>
                    โซน {prog.zone + 1}-{prog.stage + 1} · x{meta.rewardMult}
                  </small>
                </button>
              );
            })}
          </div>

          <div
            className="campaign-diff-banner"
            style={{ borderColor: activeDiffMeta.color }}
          >
            <strong style={{ color: activeDiffMeta.color }}>
              โหมด{activeDiffMeta.label} ({activeDiffMeta.badge}) · รางวัล x{activeDiffMeta.rewardMult}
            </strong>
            <small className="subtle-copy">{activeDiffMeta.desc}</small>
            <small className="subtle-copy">
              ด่านปัจจุบัน: โซน {activeCampaignProg.zone + 1} ด่าน {activeCampaignProg.stage + 1}/{STAGES_PER_ZONE} · ด่านที่ 3 มินิบอส · ด่านที่ 6 บอสประจำโซน!
            </small>
          </div>

          <div className="zone-list">
            {zoneIndices.map((zIdx) => {
              const info = resolveEncounterInfo(zIdx, 0);
              const bossInfo = resolveEncounterInfo(zIdx, STAGES_PER_ZONE - 1);
              const scaledBossHp = Math.round(bossInfo.scaledMaxHp * activeDiffMeta.hpMult);
              const unlocked = zIdx <= activeCampaignProg.highestZoneUnlocked;
              return (
                <div key={zIdx} className={`zone-card-v3 ${!unlocked ? 'zone-card-locked' : ''}`}>
                  <div className="zone-card-title">
                    <strong>
                      โซน {zIdx + 1}: {info.displayZoneName}
                    </strong>
                    {zIdx === activeCampaignProg.zone && (
                      <span
                        className="pixel-badge stage-badge"
                        style={{ borderColor: activeDiffMeta.color, color: activeDiffMeta.color }}
                      >
                        {activeDiffMeta.badge}
                      </span>
                    )}
                  </div>
                  <small className="subtle-copy">
                    บอสโซน: {bossInfo.displayMonsterName} (ความโหด HP ฐาน {scaledBossHp.toLocaleString()})
                  </small>
                  {unlocked ? (
                    <div className="stage-pills-row-6">
                      {stageIndices.map((st) => {
                        const isFrontier =
                          zIdx === activeCampaignProg.zone && st === activeCampaignProg.stage;
                        const canEnter =
                          zIdx < activeCampaignProg.zone ||
                          (zIdx === activeCampaignProg.zone && st <= activeCampaignProg.stage);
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
                            onClick={() => onStartCampaign(zIdx, st, campaignDiff)}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="locked-label">
                      ปราบบอสด่าน 6 ของโซนก่อนหน้าในโหมด{activeDiffMeta.label}เพื่อปลดล็อก
                    </span>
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
