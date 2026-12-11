import React, { useState } from 'react';
import { BUILTIN_QUESTS, ENERGY_META } from '../data/quests';
import { resolveEncounterInfo, ZONES } from '../data/zones';
import type { EnergyLevel, Quest } from '../types/game';

interface MapQuestTabProps {
  currentZoneIndex: number;
  highestZoneUnlocked: number;
  customQuests: Quest[];
  hiddenQuestIds: string[];
  soundEnabled: boolean;
  onTravelZone: (zoneIndex: number) => void;
  onAddCustomQuest: (title: string, energy: EnergyLevel) => void;
  onDeleteCustomQuest: (questId: string) => void;
  onToggleQuestHidden: (questId: string) => void;
  onToggleSound: () => void;
  onResetSave: () => void;
}

export const MapQuestTab: React.FC<MapQuestTabProps> = ({
  currentZoneIndex,
  highestZoneUnlocked,
  customQuests,
  hiddenQuestIds,
  soundEnabled,
  onTravelZone,
  onAddCustomQuest,
  onDeleteCustomQuest,
  onToggleQuestHidden,
  onToggleSound,
  onResetSave,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newEnergy, setNewEnergy] = useState<EnergyLevel>('light');
  const [showManageList, setShowManageList] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddCustomQuest(newTitle, newEnergy);
    setNewTitle('');
  };

  const zoneCards = Array.from(
    { length: Math.max(ZONES.length, highestZoneUnlocked + 1) },
    (_, idx) => idx
  );

  const hiddenSet = new Set(hiddenQuestIds);

  return (
    <div className="tab-stack">
      <section className="pixel-panel">
        <h2 className="section-heading">แผนที่ผจญภัย</h2>
        <p className="subtle-copy">ปราบบอสด่านที่ 4 ของแต่ละโซนเพื่อปลดล็อกโซนถัดไป</p>
        <div className="zone-list">
          {zoneCards.map((zIdx) => {
            const info = resolveEncounterInfo(zIdx, 0);
            const bossInfo = resolveEncounterInfo(zIdx, 3);
            const unlocked = zIdx <= highestZoneUnlocked;
            const isCurrent = zIdx === currentZoneIndex;

            return (
              <div
                key={zIdx}
                className={`zone-card ${isCurrent ? 'zone-card-active' : ''} ${!unlocked ? 'zone-card-locked' : ''}`}
              >
                <div>
                  <div className="zone-card-title">
                    <strong>โซน {zIdx + 1}: {info.displayZoneName}</strong>
                    {isCurrent && <span className="pixel-badge stage-badge">อยู่ที่นี่</span>}
                  </div>
                  <small className="subtle-copy">
                    บอสประจำโซน: {bossInfo.displayMonsterName} (HP {bossInfo.scaledMaxHp})
                  </small>
                </div>
                {unlocked ? (
                  <button
                    type="button"
                    className={`pixel-btn ${isCurrent ? 'pixel-btn-ghost' : 'pixel-btn-primary'}`}
                    onClick={() => onTravelZone(zIdx)}
                    disabled={isCurrent}
                  >
                    {isCurrent ? 'กำลังลุย' : 'วาร์ปไป'}
                  </button>
                ) : (
                  <span className="locked-label">ยังไม่ปลดล็อก</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="pixel-panel">
        <h2 className="section-heading">เพิ่มเควสต์ของตัวเอง (ไม่บังคับ)</h2>
        <form className="custom-quest-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="pixel-input"
            placeholder="เช่น เติมน้ำให้แมว, ทาครีมกันแดด, พับผ้าห่ม..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            maxLength={80}
          />
          <div className="custom-quest-controls">
            <select
              className="pixel-select"
              value={newEnergy}
              onChange={(e) => setNewEnergy(e.target.value as EnergyLevel)}
              aria-label="เลือกระดับพลังของเควสต์ใหม่"
            >
              <option value="light">โหมดเบา (~1 นาที)</option>
              <option value="normal">โหมดปกติ (~2 นาที)</option>
              <option value="high">โหมดลุย (~3 นาที)</option>
            </select>
            <button type="submit" className="pixel-btn pixel-btn-success" disabled={!newTitle.trim()}>
              เพิ่มเควสต์
            </button>
          </div>
        </form>

        {customQuests.length > 0 && (
          <div className="custom-quest-list">
            {customQuests.map((q) => (
              <div key={q.id} className="quest-manage-row">
                <span>
                  <strong style={{ color: ENERGY_META[q.energy].color }}>
                    [{ENERGY_META[q.energy].label}]
                  </strong>{' '}
                  {q.title}
                </span>
                <button
                  type="button"
                  className="mini-text-btn danger-text"
                  onClick={() => onDeleteCustomQuest(q.id)}
                >
                  ลบ
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="pixel-btn pixel-btn-ghost full-width-btn"
          onClick={() => setShowManageList((v) => !v)}
        >
          {showManageList ? 'ซ่อนรายการคลังเควสต์เริ่มต้น' : `จัดการซ่อน/เปิดเควสต์เริ่มต้น (${BUILTIN_QUESTS.length} ข้อ)`}
        </button>

        {showManageList && (
          <div className="builtin-manage-list">
            {BUILTIN_QUESTS.map((q) => {
              const hidden = hiddenSet.has(q.id);
              return (
                <div key={q.id} className={`quest-manage-row ${hidden ? 'is-hidden-quest' : ''}`}>
                  <span>
                    <strong style={{ color: ENERGY_META[q.energy].color }}>
                      [{ENERGY_META[q.energy].label}]
                    </strong>{' '}
                    {q.title}
                  </span>
                  <button
                    type="button"
                    className="mini-text-btn"
                    onClick={() => onToggleQuestHidden(q.id)}
                  >
                    {hidden ? 'เปิดคืน' : 'ซ่อน'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="pixel-panel settings-panel">
        <h2 className="section-heading">ตั้งค่าเกม</h2>
        <div className="settings-row">
          <span>เสียงเอฟเฟกต์ 8-bit</span>
          <button
            type="button"
            className={`pixel-btn ${soundEnabled ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
            onClick={onToggleSound}
          >
            {soundEnabled ? 'เปิดเสียงอยู่' : 'ปิดเสียงอยู่'}
          </button>
        </div>

        <div className="settings-row">
          <span>เริ่มการผจญภัยใหม่ทั้งหมด</span>
          {!confirmReset ? (
            <button
              type="button"
              className="pixel-btn pixel-btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              รีเซ็ตเซฟ
            </button>
          ) : (
            <div className="reset-confirm-group">
              <button
                type="button"
                className="pixel-btn pixel-btn-danger"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
              >
                ยืนยันลบเซฟ
              </button>
              <button
                type="button"
                className="pixel-btn pixel-btn-ghost"
                onClick={() => setConfirmReset(false)}
              >
                ยกเลิก
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
