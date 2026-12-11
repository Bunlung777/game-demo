import React from 'react';
import { RARITY_META } from '../data/items';
import { HERO_PORTRAITS, HERO_SKILLS } from '../data/skills';
import { canUseSkill } from '../engine/battleEngine';
import type { BattleState } from '../types/game';
import { GearIconCanvas } from './PixelPreviews';

interface BattlePanelProps {
  battle: BattleState;
  autoBattle: boolean;
  fastSpeed: boolean;
  onToggleAuto: () => void;
  onToggleFast: () => void;
  onSelectEnemy: (enemyId: string) => void;
  onUseSkill: (skillId: string) => void;
  onNextStage: () => void;
  onRetryBattle: () => void;
  onGoToGacha: () => void;
}

export const BattlePanel: React.FC<BattlePanelProps> = ({
  battle,
  autoBattle,
  fastSpeed,
  onToggleAuto,
  onToggleFast,
  onSelectEnemy,
  onUseSkill,
  onNextStage,
  onRetryBattle,
  onGoToGacha,
}) => {
  const activeAlly =
    battle.allies.find((a) => a.id === battle.activeAllyId && a.hp > 0) ?? null;
  const activeSkills = activeAlly?.heroClass ? HERO_SKILLS[activeAlly.heroClass] : [];

  return (
    <section className="pixel-panel battle-deck" aria-label="แผงควบคุมการต่อสู้ Turn-Based">
      {/* Control Bar: AUTO, 2x, Retry */}
      <div className="battle-controls-top">
        <div className="battle-controls-left">
          <button
            type="button"
            className={`mini-toggle-btn ${autoBattle ? 'mini-toggle-active' : ''}`}
            onClick={onToggleAuto}
          >
            AUTO: {autoBattle ? 'เปิด' : 'ปิด'}
          </button>
          <button
            type="button"
            className={`mini-toggle-btn ${fastSpeed ? 'mini-toggle-active' : ''}`}
            onClick={onToggleFast}
          >
            ความเร็ว: {fastSpeed ? '2x' : '1x'}
          </button>
        </div>
        <button type="button" className="mini-text-btn" onClick={onRetryBattle}>
          เริ่มรอบใหม่
        </button>
      </div>

      {/* Party Status Strip (3 Heroes with 16-bit Portraits) */}
      <div className="party-hud-grid">
        {battle.allies.map((ally) => {
          const isTurn = battle.phase === 'player_turn' && battle.activeAllyId === ally.id;
          const isDead = ally.hp <= 0;
          const hpPct = Math.max(0, Math.min(100, (ally.hp / ally.maxHp) * 100));
          const mpPct = Math.max(0, Math.min(100, (ally.mp / ally.maxMp) * 100));
          return (
            <div
              key={ally.id}
              className={`ally-hud-card ${isTurn ? 'ally-hud-active' : ''} ${isDead ? 'ally-hud-dead' : ''}`}
            >
              <div className="ally-hud-head">
                {ally.heroClass && (
                  <img
                    src={HERO_PORTRAITS[ally.heroClass]}
                    alt={ally.name}
                    className="hero-portrait-thumb"
                  />
                )}
                <div className="ally-hud-meta">
                  <div className="ally-hud-name">{ally.name}</div>
                  <div className="ally-hud-nums">
                    HP {ally.hp}/{ally.maxHp}
                    {ally.shield > 0 && <span className="shield-num"> (+{ally.shield})</span>}
                  </div>
                </div>
              </div>
              <div className="mini-bar-track">
                <div className="mini-bar-hp" style={{ width: `${hpPct}%` }} />
              </div>
              <div className="ally-resource-row">
                <div className="mini-bar-track mp-track">
                  <div className="mini-bar-mp" style={{ width: `${mpPct}%` }} />
                </div>
                <span className={`ult-chip ${ally.ult >= 100 ? 'ult-chip-ready' : ''}`}>
                  ULT {ally.ult}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Enemy Target Quick-Selector */}
      {battle.phase !== 'victory' && battle.phase !== 'defeat' && (
        <div className="enemy-target-bar">
          <span className="target-bar-label">เป้าหมาย:</span>
          <div className="enemy-target-pills">
            {battle.enemies.map((enemy) => {
              const dead = enemy.hp <= 0;
              const selected = battle.selectedEnemyId === enemy.id;
              return (
                <button
                  key={enemy.id}
                  type="button"
                  disabled={dead}
                  className={`enemy-target-pill ${selected ? 'enemy-target-active' : ''} ${dead ? 'enemy-target-dead' : ''}`}
                  onClick={() => onSelectEnemy(enemy.id)}
                >
                  <span>{enemy.isBoss ? `★ ${enemy.name}` : enemy.name}</span>
                  <small>{dead ? 'ล้มแล้ว' : `${enemy.hp}/${enemy.maxHp}`}</small>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Hero Skill Buttons OR Enemy Turn Banner OR Victory/Defeat Card */}
      {battle.phase === 'victory' ? (
        <div className="battle-result-box result-victory">
          <h3>ชัยชนะ! ทีมของคุณเคลียร์ด่านสำเร็จ</h3>
          {battle.rewards && (
            <>
              <div className="reward-pills-row">
                <span className="reward-pill coin-color">+{battle.rewards.coins}G</span>
                <span className="reward-pill gem-color">+{battle.rewards.gems} เพชร</span>
                {battle.rewards.tickets > 0 && (
                  <span className="reward-pill ticket-color">
                    +{battle.rewards.tickets} ตั๋วสุ่ม!
                  </span>
                )}
                <span className="reward-pill">+{battle.rewards.exp} EXP</span>
              </div>
              {battle.rewards.leveledUp && (
                <div className="outcome-banner outcome-upgrade">
                  เลเวลปาร์ตี้อัปเป็น LV.{battle.rewards.newLevel}! ทั้งทีมเก่งขึ้น + รับ 80 เพชร!
                </div>
              )}
              {battle.rewards.unlockedNewZone && (
                <div className="outcome-banner outcome-new">
                  ปลดล็อกโซนใหม่: {battle.rewards.unlockedNewZone}!
                </div>
              )}
              {battle.rewards.newTowerRecord && (
                <div className="outcome-banner outcome-upgrade">
                  ทำลายสถิติใหม่ หอคอยชั้น {battle.rewards.newTowerRecord}!
                </div>
              )}
              {battle.rewards.droppedItem && (
                <div
                  className="dropped-gear-banner"
                  style={{
                    borderColor: RARITY_META[battle.rewards.droppedItem.item.rarity].border,
                    backgroundColor: RARITY_META[battle.rewards.droppedItem.item.rarity].bg,
                  }}
                >
                  <GearIconCanvas item={battle.rewards.droppedItem.item} size={46} />
                  <div>
                    <strong
                      style={{ color: RARITY_META[battle.rewards.droppedItem.item.rarity].color }}
                    >
                      ดรอปอุปกรณ์: {battle.rewards.droppedItem.item.name} (
                      {'★'.repeat(battle.rewards.droppedItem.newStars)})
                    </strong>
                    <small className="subtle-copy">
                      {battle.rewards.droppedItem.outcome === 'new'
                        ? 'ของใหม่! เก็บเข้ากระเป๋าแล้ว'
                        : battle.rewards.droppedItem.outcome === 'upgraded'
                          ? `หลอมอัปดาวเป็น ${battle.rewards.droppedItem.newStars}★ อัตโนมัติ`
                          : `ดาวเต็ม 5★ รับโบนัส +${battle.rewards.droppedItem.bonusCoins}G`}
                    </small>
                  </div>
                </div>
              )}
            </>
          )}
          <div className="result-actions-row">
            <button type="button" className="pixel-btn pixel-btn-ghost" onClick={onRetryBattle}>
              ฟาร์มด่านนี้อีกครั้ง
            </button>
            <button type="button" className="pixel-btn pixel-btn-success" onClick={onNextStage}>
              {battle.mode === 'tower'
                ? 'ไต่หอคอยชั้นถัดไป!'
                : battle.mode === 'dungeon'
                  ? 'ลงดันเจี้ยนอีกรอบ'
                  : 'ลุยด่านถัดไป!'}
            </button>
          </div>
        </div>
      ) : battle.phase === 'defeat' ? (
        <div className="battle-result-box result-defeat">
          <h3>ทีมพ่ายแพ้ในการต่อสู้</h3>
          <p className="subtle-copy">
            ไม่เสียของหรือค่าพลังใดๆ ลองไปสุ่มกาชา ใส่ชุดเซ็ต หรือฟาร์มดันเจี้ยนอัปพลังแล้วมาแก้มือใหม่!
          </p>
          <div className="result-actions-row">
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={onGoToGacha}>
              ไปสุ่มกาชาหาของ
            </button>
            <button type="button" className="pixel-btn pixel-btn-success" onClick={onRetryBattle}>
              ลองสู้ใหม่อีกครั้ง
            </button>
          </div>
        </div>
      ) : battle.phase === 'enemy_turn' ? (
        <div className="enemy-turn-banner">
          ศัตรูกำลังโจมตีสวนกลับ...
        </div>
      ) : (
        <div className="skills-section">
          <div className="skills-header">
            <span>
              เลือกสกิลให้ <strong>{activeAlly?.name}</strong>
            </span>
            <span className="mp-readout">
              MP {activeAlly?.mp ?? 0}/100 · ULT {activeAlly?.ult ?? 0}%
            </span>
          </div>
          <div className="skills-grid">
            {activeSkills.map((skill) => {
              const usable = activeAlly ? canUseSkill(activeAlly, skill) : false;
              const isUlt = skill.ultCost > 0;
              return (
                <button
                  key={skill.id}
                  type="button"
                  disabled={!usable || autoBattle}
                  className={`skill-btn ${isUlt ? 'skill-btn-ult' : ''} ${usable && isUlt ? 'skill-ult-ready' : ''}`}
                  style={usable ? { borderColor: skill.accentColor } : undefined}
                  onClick={() => onUseSkill(skill.id)}
                >
                  <div className="skill-btn-top">
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-cost-badge">
                      {isUlt ? 'ULT 100%' : skill.mpCost > 0 ? `${skill.mpCost} MP` : 'ฟรี'}
                    </span>
                  </div>
                  <small className="skill-desc">{skill.shortDesc}</small>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
