import React from 'react';
import { HERO_MAP } from '../data/heroes';
import { RARITY_META } from '../data/items';
import {
  getEffectiveRuneMainValue,
  RUNE_MAIN_LABELS,
  RUNE_SETS,
  SUBSTAT_LABELS,
} from '../data/runes';
import {
  canUseSkill,
  getEffectiveUnitSkills,
  getRemainingSkillCooldown,
  getSkillCooldown,
} from '../engine/battleEngine';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleState, OwnedHero, RuneMainStatType } from '../types/game';
import { GearIconCanvas, HeroPortraitCanvas } from './PixelPreviews';

const isPctMain = (t: RuneMainStatType) => t === 'crit' || t === 'atkPct';

export interface FarmLoopTotals {
  runs: number;
  coins: number;
  gems: number;
  expPotions: number;
  ascensionShards: number;
  forgeStones: number;
  sweepTickets: number;
  runes: number;
}

interface BattlePanelProps {
  battle: BattleState;
  ownedHeroes: Record<string, OwnedHero>;
  autoBattle: boolean;
  autoRepeat: boolean;
  autoAdvanceStory: boolean;
  farmLoopTotals: FarmLoopTotals;
  fastSpeed: boolean;
  onToggleAuto: () => void;
  onToggleAutoAdvanceStory: () => void;
  onToggleAutoRepeat: () => void;
  onToggleFast: () => void;
  onSelectEnemy: (enemyId: string) => void;
  onUseSkill: (skillId: string) => void;
  onNextStage: () => void;
  onRetryBattle: () => void;
  onGoToGacha: () => void;
}

export const BattlePanel: React.FC<BattlePanelProps> = ({
  battle,
  ownedHeroes,
  autoBattle,
  autoRepeat,
  autoAdvanceStory,
  farmLoopTotals,
  fastSpeed,
  onToggleAuto,
  onToggleAutoAdvanceStory,
  onToggleAutoRepeat,
  onToggleFast,
  onSelectEnemy,
  onUseSkill,
  onNextStage,
  onRetryBattle,
  onGoToGacha,
}) => {
  const activeAlly =
    battle.allies.find((a) => a.id === battle.activeAllyId && a.hp > 0) ?? null;
  const activeHeroDef = activeAlly?.heroId ? HERO_MAP[activeAlly.heroId] : null;
  const activeSkills = activeAlly ? getEffectiveUnitSkills(activeAlly) : [];

  return (
    <section className="pixel-panel battle-deck" aria-label="แผงควบคุมการต่อสู้ Turn-Based">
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
            ความเร็ว: {fastSpeed ? '1.5x' : '1x'}
          </button>
          {battle.mode === 'campaign' && (
            <button
              type="button"
              className={`mini-toggle-btn ${autoAdvanceStory ? 'mini-toggle-advance' : ''}`}
              onClick={onToggleAutoAdvanceStory}
              title="เมื่อชนะด่านเนื้อเรื่องจะกดเข้าด่านถัดไปให้อัตโนมัติ"
            >
              ด่านถัดไป: {autoAdvanceStory ? 'เปิด' : 'ปิด'}
            </button>
          )}
          <button
            type="button"
            className={`mini-toggle-btn ${autoRepeat ? 'mini-toggle-loop' : ''}`}
            onClick={onToggleAutoRepeat}
          >
            ลูปฟาร์ม: {autoRepeat ? 'เปิด' : 'ปิด'}
          </button>
        </div>
        <button type="button" className="mini-text-btn" onClick={onRetryBattle}>
          เริ่มรอบใหม่
        </button>
      </div>

      {(autoRepeat || (autoAdvanceStory && battle.mode === 'campaign') || farmLoopTotals.runs > 0) && (
        <div
          className={`auto-loop-strip ${
            autoAdvanceStory && battle.mode === 'campaign' ? 'auto-advance-strip' : ''
          }`}
        >
          <div>
            <strong>
              {autoAdvanceStory && battle.mode === 'campaign'
                ? 'กำลังลุยด่านเนื้อเรื่องอัตโนมัติ'
                : autoRepeat
                  ? 'กำลังลูปฟาร์มอัตโนมัติ'
                  : 'สรุปรอบฟาร์มล่าสุด'}{' '}
              · ผ่านแล้ว {farmLoopTotals.runs} รอบ
            </strong>
            {farmLoopTotals.runs > 0 && (
              <small>
                สะสม: +{farmLoopTotals.coins}G · +{farmLoopTotals.gems} เพชร
                {farmLoopTotals.expPotions > 0 ? ` · +${farmLoopTotals.expPotions} น้ำยา` : ''}
                {farmLoopTotals.ascensionShards > 0 ? ` · +${farmLoopTotals.ascensionShards} ชิ้นส่วน` : ''}
                {farmLoopTotals.forgeStones > 0 ? ` · +${farmLoopTotals.forgeStones} หิน` : ''}
                {farmLoopTotals.runes > 0 ? ` · +${farmLoopTotals.runes} รูน` : ''}
              </small>
            )}
          </div>
          {autoAdvanceStory && battle.mode === 'campaign' ? (
            <button type="button" className="mini-text-btn" onClick={onToggleAutoAdvanceStory}>
              หยุดลุยต่อ
            </button>
          ) : (
            autoRepeat && (
              <button type="button" className="mini-text-btn" onClick={onToggleAutoRepeat}>
                หยุดลูป
              </button>
            )
          )}
        </div>
      )}

      {/* True Speed Turn Order Queue */}
      {battle.phase !== 'victory' &&
        battle.phase !== 'defeat' &&
        battle.turnOrderPreview.length > 0 && (
          <div className="turn-order-bar" aria-label="ลำดับการออกสกิลตามค่าความเร็ว">
            <span className="turn-order-label">คิวสกิล (SPD):</span>
            <div className="turn-order-list">
              {battle.turnOrderPreview.map((entry, idx) => (
                <span
                  key={`${entry.unitId}-${idx}`}
                  className={`turn-order-chip ${
                    entry.side === 'ally' ? 'turn-chip-ally' : 'turn-chip-enemy'
                  } ${idx === 0 ? 'turn-chip-active' : ''}`}
                >
                  <span className="turn-chip-idx">{idx === 0 ? 'NOW' : idx + 1}</span>
                  <span className="turn-chip-name">{entry.name}</span>
                  <small className="turn-chip-spd">{entry.spd}</small>
                </span>
              ))}
            </div>
          </div>
        )}

      <div className="party-hud-grid">
        {battle.allies.map((ally) => {
          const heroDef = ally.heroId ? HERO_MAP[ally.heroId] : null;
          const isTurn = battle.phase === 'player_turn' && battle.activeAllyId === ally.id;
          const isDead = ally.hp <= 0;
          const hpPct = Math.max(0, Math.min(100, (ally.hp / ally.maxHp) * 100));
          const mpPct = Math.max(0, Math.min(100, (ally.mp / ally.maxMp) * 100));
          const rarity = heroDef ? RARITY_META[heroDef.rarity] : null;

          return (
            <div
              key={ally.id}
              className={`ally-hud-card ${isTurn ? 'ally-hud-active' : ''} ${isDead ? 'ally-hud-dead' : ''}`}
            >
              <div className="ally-hud-head">
                {heroDef && ally.heroId && (
                  <HeroPortraitCanvas
                    heroId={ally.heroId}
                    visualTier={ally.visualTier ?? 0}
                    equipped={ownedHeroes[ally.heroId]?.equipped ?? emptySlotRecord()}
                    size={32}
                    mode="bust"
                    borderColor={rarity?.border}
                    stars={ally.stars ?? 1}
                  />
                )}
                <div className="ally-hud-meta">
                  <div className="ally-hud-name">
                    {ally.name} {ally.signatureActive ? '✦' : ''}
                  </div>
                  <div className="ally-hud-nums">
                    {ally.hp}/{ally.maxHp}
                    {ally.shield > 0 && <span className="shield-num">+{ally.shield}</span>}
                    <span className="ally-hud-spd"> · S{ally.spd}</span>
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
              {((ally.heroStacks ?? 0) > 0 ||
                (ally.passiveStacks ?? 0) > 0 ||
                ally.atkBuffTurns > 0 ||
                (ally.defBuffTurns ?? 0) > 0 ||
                ally.critBuffTurns > 0 ||
                (ally.spdBuffTurns ?? 0) > 0 ||
                (ally.counterTurns ?? 0) > 0 ||
                (ally.tauntTurns ?? 0) > 0 ||
                (ally.invincibleTurns ?? 0) > 0 ||
                (ally.burnTurns ?? 0) > 0 ||
                (ally.bleedTurns ?? 0) > 0 ||
                (ally.poisonTurns ?? 0) > 0 ||
                (ally.defBreakTurns ?? 0) > 0 ||
                (ally.atkDownTurns ?? 0) > 0 ||
                (ally.markTurns ?? 0) > 0) && (
                <div className="unit-status-strip">
                  {(ally.heroStacks ?? 0) > 0 && (
                    <span className="status-chip status-stack">
                      {ally.heroStackLabel ?? 'พลัง'} x{ally.heroStacks}
                    </span>
                  )}
                  {(ally.passiveStacks ?? 0) > 0 && (
                    <span className="status-chip status-stack">
                      พาสซีฟ x{ally.passiveStacks}
                    </span>
                  )}
                  {(ally.invincibleTurns ?? 0) > 0 && (
                    <span className="status-chip status-inv">อมตะ {ally.invincibleTurns}T</span>
                  )}
                  {(ally.counterTurns ?? 0) > 0 && (
                    <span className="status-chip status-cnt">สวนกลับ {ally.counterTurns}T</span>
                  )}
                  {(ally.tauntTurns ?? 0) > 0 && (
                    <span className="status-chip status-tnt">ยั่วยุ {ally.tauntTurns}T</span>
                  )}
                  {(ally.defBuffTurns ?? 0) > 0 && (
                    <span className="status-chip status-inv">DEF+</span>
                  )}
                  {(ally.spdBuffTurns ?? 0) > 0 && (
                    <span className="status-chip status-spd">SPD+</span>
                  )}
                  {ally.atkBuffTurns > 0 && <span className="status-chip status-atk">ATK+</span>}
                  {ally.critBuffTurns > 0 && <span className="status-chip status-crit">CRIT+</span>}
                  {(ally.burnTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-burn">ไฟ {ally.burnTurns}T</span>
                  )}
                  {(ally.bleedTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-bleed">เลือด {ally.bleedTurns}T</span>
                  )}
                  {(ally.poisonTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-psn">พิษ {ally.poisonTurns}T</span>
                  )}
                  {(ally.defBreakTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-def">เกราะแตก</span>
                  )}
                  {(ally.atkDownTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-atk">ATK-</span>
                  )}
                  {(ally.markTurns ?? 0) > 0 && (
                    <span className="status-chip status-deb-mark">ตรา+30%</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {battle.phase !== 'victory' && battle.phase !== 'defeat' && (
        <div className="enemy-target-bar">
          <span className="target-bar-label">เป้า:</span>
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
                  <span className="enemy-target-name">
                    {enemy.isBoss ? `★${enemy.name}` : enemy.name}
                  </span>
                  <small>
                    {dead ? 'ล้ม' : `${enemy.hp}`}
                    {!dead && enemy.shield > 0 && <span className="shield-num">+{enemy.shield}</span>}
                  </small>
                  {!dead &&
                    (enemy.atkBuffTurns > 0 ||
                      (enemy.spdBuffTurns ?? 0) > 0 ||
                      (enemy.burnTurns ?? 0) > 0 ||
                      (enemy.bleedTurns ?? 0) > 0 ||
                      (enemy.poisonTurns ?? 0) > 0 ||
                      (enemy.defBreakTurns ?? 0) > 0 ||
                      (enemy.atkDownTurns ?? 0) > 0 ||
                      (enemy.markTurns ?? 0) > 0 ||
                      (enemy.stunTurns ?? 0) > 0) && (
                      <span className="enemy-debuff-inline">
                        {enemy.atkBuffTurns > 0 && <em className="deb-enrage">ATK+</em>}
                        {(enemy.spdBuffTurns ?? 0) > 0 && <em className="deb-stun">SPD+</em>}
                        {(enemy.stunTurns ?? 0) > 0 && <em className="deb-stun">มึนงง</em>}
                        {(enemy.defBreakTurns ?? 0) > 0 && <em className="deb-def">เกราะแตก</em>}
                        {(enemy.markTurns ?? 0) > 0 && <em className="deb-mark">ตรา+30%</em>}
                        {(enemy.burnTurns ?? 0) > 0 && <em className="deb-burn">ไฟ{enemy.burnTurns}T</em>}
                        {(enemy.bleedTurns ?? 0) > 0 && <em className="deb-bleed">เลือด{enemy.bleedTurns}T</em>}
                        {(enemy.poisonTurns ?? 0) > 0 && <em className="deb-psn">พิษ{enemy.poisonTurns}T</em>}
                        {(enemy.atkDownTurns ?? 0) > 0 && <em className="deb-atk">ATK-</em>}
                      </span>
                    )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {battle.phase === 'victory' ? (
        <div className="battle-result-box result-victory">
          <h3>ชัยชนะ! ได้รับของรางวัล</h3>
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
                {battle.rewards.sweepTickets && battle.rewards.sweepTickets > 0 && (
                  <span className="reward-pill mat-sweep">
                    +{battle.rewards.sweepTickets} ตั๋วกวาดล้าง!
                  </span>
                )}
                {battle.rewards.expPotions > 0 && (
                  <span className="reward-pill mat-potion">
                    +{battle.rewards.expPotions} น้ำยา EXP
                  </span>
                )}
                {battle.rewards.ascensionShards > 0 && (
                  <span className="reward-pill mat-shard">
                    +{battle.rewards.ascensionShards} ชิ้นส่วนเลื่อนขั้น
                  </span>
                )}
                {battle.rewards.forgeStones > 0 && (
                  <span className="reward-pill mat-forge">
                    +{battle.rewards.forgeStones} หินตีบวก
                  </span>
                )}
              </div>
              {battle.rewards.unlockedNewZone && (
                <div className="outcome-banner outcome-new">
                  ปลดล็อกโซนใหม่: {battle.rewards.unlockedNewZone}!
                </div>
              )}
              {battle.rewards.newTowerRecord && (
                <div className="outcome-banner outcome-upgrade">
                  สถิติใหม่! ผ่านหอคอยชั้น {battle.rewards.newTowerRecord} แล้ว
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
                      ดรอปอุปกรณ์: {battle.rewards.droppedItem.item.name}
                    </strong>
                    <small className="subtle-copy">
                      {battle.rewards.droppedItem.isNew
                        ? 'ไอเทมใหม่พร้อมสุ่มค่ารองติดตัว! นำไปตีบวกที่แท็บตีบวกได้เลย'
                        : 'ได้ใบซ้ำ +1! นำไปหลอมอัปขั้นเปลี่ยนหน้าตาที่แท็บตีบวกได้'}
                    </small>
                  </div>
                </div>
              )}
              {battle.rewards.droppedRunes && battle.rewards.droppedRunes.length > 0 && (
                <div className="dropped-runes-list">
                  <strong className="dropped-runes-title">
                    ดรอปรูนจากการฟาร์ม ({battle.rewards.droppedRunes.length} ชิ้น):
                  </strong>
                  {battle.rewards.droppedRunes.map((rune) => {
                    const setDef = RUNE_SETS[rune.setId];
                    const rMeta = RARITY_META[rune.rarity];
                    const mainVal = getEffectiveRuneMainValue(rune);
                    return (
                      <div
                        key={rune.id}
                        className="dropped-rune-row"
                        style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                      >
                        <div className="dropped-rune-head">
                          <strong style={{ color: setDef.color }}>
                            {setDef.name} (ช่อง {rune.slot})
                          </strong>
                          <span style={{ color: rMeta.color }}>{rMeta.label}</span>
                        </div>
                        <div className="dropped-rune-main">
                          ค่าหลัก: {RUNE_MAIN_LABELS[rune.mainStat.type]} +{mainVal}
                          {isPctMain(rune.mainStat.type) ? '%' : ''}
                        </div>
                        <div className="dropped-rune-subs">
                          {rune.subStats.map((s, idx) => (
                            <span key={idx} className="mini-sub-chip">
                              {SUBSTAT_LABELS[s.type]}+{s.value}
                              {s.type !== 'defFlat' && s.type !== 'spd' ? '%' : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
          {autoAdvanceStory && battle.mode === 'campaign' && (
            <div className="outcome-banner outcome-new">
              โหมดด่านถัดไปอัตโนมัติทำงานอยู่: กำลังลุยเนื้อเรื่องด่านถัดไปให้เอง...
            </div>
          )}
          {autoRepeat && (
            <div className="outcome-banner outcome-upgrade">
              ลูปฟาร์มอัตโนมัติกำลังทำงาน: กำลังเริ่มรอบถัดไปให้อัตโนมัติ...
            </div>
          )}
          <div className="result-actions-row">
            <button type="button" className="pixel-btn pixel-btn-ghost" onClick={onRetryBattle}>
              ฟาร์มรอบนี้อีกครั้ง
            </button>
            <button type="button" className="pixel-btn pixel-btn-success" onClick={onNextStage}>
              {battle.mode === 'tower'
                ? 'ไต่หอคอยชั้นถัดไป!'
                : battle.mode === 'event'
                  ? 'ด่านอีเวนต์ถัดไป!'
                  : battle.mode === 'monthly'
                    ? 'ด่านประจำเดือนถัดไป!'
                    : battle.mode === 'dungeon'
                      ? 'ลงดันเจี้ยนอีกรอบ'
                      : 'ลุยเนื้อเรื่องด่านถัดไป!'}
            </button>
          </div>
        </div>
      ) : battle.phase === 'defeat' ? (
        <div className="battle-result-box result-defeat">
          <h3>ทีมพ่ายแพ้ในการต่อสู้</h3>
          <p className="subtle-copy">
            ลองนำน้ำยา EXP ไปอัปเลเวลฮีโร่ เลื่อนขั้น หรือตีบวกอาวุธในโรงตีเหล็กแล้วกลับมาแก้มือ!
          </p>
          {autoAdvanceStory && battle.mode === 'campaign' && (
            <div className="outcome-banner outcome-new">
              โหมดด่านถัดไปอัตโนมัติทำงานอยู่: กำลังลุยเนื้อเรื่องด่านถัดไปให้เอง...
            </div>
          )}
          {autoRepeat && (
            <div className="outcome-banner outcome-upgrade">
              ลูปฟาร์มอัตโนมัติกำลังทำงาน: กำลังเริ่มรอบถัดไปให้อัตโนมัติ...
            </div>
          )}
          <div className="result-actions-row">
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={onGoToGacha}>
              ไปสุ่มฮีโร่/อาวุธ
            </button>
            <button type="button" className="pixel-btn pixel-btn-success" onClick={onRetryBattle}>
              ลองสู้ใหม่อีกครั้ง
            </button>
          </div>
        </div>
      ) : battle.phase === 'enemy_turn' ? (
        <div className="enemy-turn-banner">ศัตรูกำลังโจมตีสวนกลับ...</div>
      ) : (
        <div className="skills-section">
          <div className="skills-header">
            <span>
              เลือกสกิลให้ <strong>{activeAlly?.name}</strong>{' '}
              {activeSkills[0]?.playstyleTag && (
                <span className="playstyle-pill">{activeSkills[0].playstyleTag}</span>
              )}
              {activeAlly?.signatureActive ? (
                <small className="sig-active-inline">✦ อาวุธประจำตัวทำงาน!</small>
              ) : (
                activeHeroDef && <small className="subtle-copy">({activeHeroDef.title})</small>
              )}
            </span>
            <span className="mp-readout">
              MP {activeAlly?.mp ?? 0}/100 · ULT {activeAlly?.ult ?? 0}%
            </span>
          </div>
          <div className="skills-grid">
            {activeSkills.map((skill) => {
              const usable = activeAlly ? canUseSkill(activeAlly, skill) : false;
              const isUlt = skill.ultCost > 0;
              const maxCd = getSkillCooldown(skill);
              const remainingCd = activeAlly
                ? getRemainingSkillCooldown(activeAlly, skill.id)
                : 0;
              return (
                <button
                  key={skill.id}
                  type="button"
                  disabled={!usable || autoBattle}
                  className={`skill-btn ${isUlt ? 'skill-btn-ult' : ''} ${usable && isUlt ? 'skill-ult-ready' : ''} ${remainingCd > 0 ? 'skill-btn-cooldown' : ''}`}
                  style={usable ? { borderColor: skill.accentColor } : undefined}
                  onClick={() => onUseSkill(skill.id)}
                >
                  <div className="skill-btn-top">
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-badges-right">
                      {remainingCd > 0 ? (
                        <span className="skill-cd-active">รอ {remainingCd} เทิร์น</span>
                      ) : (
                        maxCd > 0 && <span className="skill-cd-meta">CD {maxCd}</span>
                      )}
                      <span className="skill-cost-badge">
                        {isUlt ? 'ULT 100%' : skill.mpCost > 0 ? `${skill.mpCost} MP` : 'ฟรี'}
                      </span>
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
