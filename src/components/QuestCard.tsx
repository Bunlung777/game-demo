import React, { useEffect, useState } from 'react';
import { ENERGY_META } from '../data/quests';
import type { EnergyLevel, Quest } from '../types/game';

interface QuestCardProps {
  selectedEnergy: EnergyLevel;
  activeQuest: Quest | null;
  isSpinning: boolean;
  onSelectEnergy: (energy: EnergyLevel) => void;
  onRollQuest: (energy?: EnergyLevel) => void;
  onCompleteQuest: () => void;
}

const ENERGY_ORDER: EnergyLevel[] = ['light', 'normal', 'high'];

export const QuestCard: React.FC<QuestCardProps> = ({
  selectedEnergy,
  activeQuest,
  isSpinning,
  onSelectEnergy,
  onRollQuest,
  onCompleteQuest,
}) => {
  const [timerSec, setTimerSec] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  // Reset optional timer whenever quest changes
  useEffect(() => {
    setTimerSec(null);
    setTimerRunning(false);
  }, [activeQuest?.id]);

  useEffect(() => {
    if (!timerRunning || timerSec === null) return;
    if (timerSec <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSec((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  const toggleOptionalTimer = () => {
    if (!activeQuest) return;
    if (timerRunning) {
      setTimerRunning(false);
    } else {
      setTimerSec((prev) => (prev === null || prev <= 0 ? activeQuest.suggestedSec : prev));
      setTimerRunning(true);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const activeEnergyMeta = ENERGY_META[activeQuest?.energy ?? selectedEnergy];

  return (
    <section className="pixel-panel quest-card" aria-label="การ์ดสุ่มเควสต์">
      <div className="energy-picker-row">
        <span className="energy-label">ระดับพลังตอนนี้:</span>
        <div className="energy-pills" role="group" aria-label="เลือกระดับพลัง">
          {ENERGY_ORDER.map((level) => {
            const meta = ENERGY_META[level];
            const isActive = selectedEnergy === level;
            return (
              <button
                key={level}
                type="button"
                className={`energy-pill ${isActive ? 'energy-pill-active' : ''}`}
                style={isActive ? { borderColor: meta.color, color: meta.color } : undefined}
                onClick={() => onSelectEnergy(level)}
              >
                <span>{meta.label}</span>
                <small>{meta.timeLabel}</small>
              </button>
            );
          })}
        </div>
      </div>

      {!activeQuest ? (
        <div className="quest-empty-state">
          <p className="quest-empty-copy">
            กดสุ่มภารกิจจิ๋ว 1–3 นาทีในชีวิตจริง ทำเสร็จแล้วกลับมาฟันมอนสเตอร์รับของกันเลย
          </p>
          <button
            type="button"
            className={`pixel-btn pixel-btn-primary quest-roll-cta ${isSpinning ? 'is-spinning' : ''}`}
            onClick={() => onRollQuest(selectedEnergy)}
            disabled={isSpinning}
          >
            {isSpinning ? 'กำลังสุ่มเควสต์...' : 'สุ่มเควสต์ลุย!'}
          </button>
        </div>
      ) : (
        <div className={`quest-active-body ${isSpinning ? 'quest-spin-flash' : ''}`}>
          <div className="quest-meta-row">
            <span
              className="quest-tier-tag"
              style={{ borderColor: activeEnergyMeta.color, color: activeEnergyMeta.color }}
            >
              โหมด{activeEnergyMeta.label} ({activeEnergyMeta.timeLabel})
            </span>
            <button
              type="button"
              className="timer-chip"
              onClick={toggleOptionalTimer}
              title="ตัวจับเวลาเสริม (ไม่บังคับ)"
            >
              {timerRunning && timerSec !== null
                ? `จับเวลา ${formatTimer(timerSec)}`
                : timerSec === 0
                  ? 'ครบเวลาแล้ว!'
                  : `จับเวลาเสริม (${Math.ceil(activeQuest.suggestedSec / 60)} น.)`}
            </button>
          </div>

          <h2 className="quest-title">{activeQuest.title}</h2>

          <div className="quest-actions">
            <button
              type="button"
              className="pixel-btn pixel-btn-ghost"
              onClick={() => onRollQuest(selectedEnergy)}
              disabled={isSpinning}
            >
              สุ่มใหม่ฟรี
            </button>
            <button
              type="button"
              className="pixel-btn pixel-btn-success"
              onClick={onCompleteQuest}
              disabled={isSpinning}
            >
              ทำเสร็จแล้ว! โจมตีเลย
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
