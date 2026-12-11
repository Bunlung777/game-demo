import React, { useState } from 'react';
import { CODEX_CLAIM_GEMS } from '../data/banners';
import { ELEMENT_META, HERO_MAP, HERO_ROSTER, ROLE_META } from '../data/heroes';
import { getAwakened5StarForm } from '../data/bespokeSprites';
import { getHeroPassive } from '../data/heroPassives';
import { getHeroStarAwakeningTiers } from '../data/starAwakening';
import { getEffectiveHeroSkills, getSkillCooldown } from '../engine/battleEngine';
import { GEAR_ITEMS, GEAR_MAP, GEAR_SETS, RARITY_META, RARITY_ORDER, SLOT_META } from '../data/items';
import {
  getEffectiveRuneMainValue,
  getRunePowerScore,
  RUNE_MAIN_LABELS,
  RUNE_SETS,
  SUBSTAT_LABELS,
} from '../data/runes';
import {
  ALL_RUNE_SLOTS,
  ALL_SLOTS,
  computeActiveTeamPower,
  computeHeroStats,
  emptySlotRecord,
  expForHeroLevel,
  findItemWearer,
  findRuneWearer,
  getAscensionCost,
  getEnhanceCost,
  getEnhanceSuccessRate,
  getGearMainStatLabel,
  getGearVisualTier,
  getLevelUpPotionPreview,
  MAX_ASCENSION,
  MAX_ENHANCE,
  MAX_STARS,
} from '../engine/gameEngine';
import type { GearSlot, HeroRole, Rarity, RuneMainStatType, RuneSlot, SaveState } from '../types/game';
import { GearIconCanvas, HeroPortraitCanvas, HeroPreviewCanvas } from './PixelPreviews';

const isPctRuneMain = (t: RuneMainStatType) => t === 'crit' || t === 'atkPct';

interface PartyTabProps {
  state: SaveState;
  onToggleInTeam: (heroId: string) => void;
  onFeedPotion: (heroId: string, count: number) => void;
  onAscendHero: (heroId: string) => void;
  onAwakenHero: (heroId: string) => void;
  onEquipForHero: (heroId: string, itemId: string) => void;
  onAutoEquipTeam: () => void;
  onEquipRune: (heroId: string, runeId: string) => void;
  onUnequipRune: (heroId: string, slot: RuneSlot) => void;
  onAutoEquipRunes: (heroId: string) => void;
  onEnhanceItem: (itemId: string) => void;
  onEnhanceRune: (runeId: string) => void;
  onGoToDungeons: () => void;
  onClaimCodex: (targetId?: string) => void;
}

export const PartyTab: React.FC<PartyTabProps> = ({
  state,
  onToggleInTeam,
  onFeedPotion,
  onAscendHero,
  onAwakenHero,
  onEquipForHero,
  onAutoEquipTeam,
  onEquipRune,
  onUnequipRune,
  onAutoEquipRunes,
  onEnhanceItem,
  onEnhanceRune,
  onGoToDungeons,
  onClaimCodex,
}) => {
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    state.activeTeamIds[0] ?? Object.keys(state.ownedHeroes)[0] ?? 'h_kaelos'
  );
  const [subMode, setSubMode] = useState<'skills' | 'upgrade' | 'equip' | 'runes' | 'codex'>('skills');
  const [filterSlot, setFilterSlot] = useState<GearSlot | 'all'>('all');
  const [filterRole, setFilterRole] = useState<HeroRole | 'all'>('all');
  const [filterRuneSlot, setFilterRuneSlot] = useState<RuneSlot | 'all'>('all');
  const [codexRarity, setCodexRarity] = useState<Rarity>('mythic');
  const [preview5Star, setPreview5Star] = useState<boolean>(false);
  const [codexPreview5Star, setCodexPreview5Star] = useState<boolean>(false);

  const safeHeroId = state.ownedHeroes[selectedHeroId]
    ? selectedHeroId
    : state.activeTeamIds[0] ?? Object.keys(state.ownedHeroes)[0];

  const heroDef = HERO_MAP[safeHeroId];
  const ownedHero = state.ownedHeroes[safeHeroId];
  const heroStats = computeHeroStats(state, safeHeroId);
  const { totalPower } = computeActiveTeamPower(state);
  const isInTeam = state.activeTeamIds.includes(safeHeroId);

  const ascCost = ownedHero ? getAscensionCost(ownedHero.ascension) : { shards: 99, coins: 999 };
  const canAscend =
    Boolean(ownedHero) &&
    ownedHero.ascension < MAX_ASCENSION &&
    state.materials.ascensionShards >= ascCost.shards &&
    state.coins >= ascCost.coins;
  const canAwaken =
    Boolean(ownedHero) && ownedHero.stars < MAX_STARS && ownedHero.shards >= 1;
  const lv1Preview = ownedHero
    ? getLevelUpPotionPreview(ownedHero, state.materials.expPotions, 1)
    : null;
  const lv5Preview = ownedHero
    ? getLevelUpPotionPreview(ownedHero, state.materials.expPotions, 5)
    : null;
  const lv10Preview = ownedHero
    ? getLevelUpPotionPreview(ownedHero, state.materials.expPotions, 10)
    : null;
  const lvMaxPreview = ownedHero
    ? getLevelUpPotionPreview(ownedHero, state.materials.expPotions, 'max')
    : null;

  const ownedHeroList = HERO_ROSTER.filter(
    (h) => Boolean(state.ownedHeroes[h.id]) && (filterRole === 'all' || h.role === filterRole)
  ).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  const bagItems = GEAR_ITEMS.filter((item) => {
    if (filterSlot !== 'all' && item.slot !== filterSlot) return false;
    return Boolean(state.ownedItems[item.id]);
  }).sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  const runeBag = Object.values(state.ownedRunes ?? {})
    .filter((r) => (filterRuneSlot === 'all' ? true : r.slot === filterRuneSlot))
    .sort((a, b) => getRunePowerScore(b) - getRunePowerScore(a));

  const claimedSet = new Set(state.claimedCodexIds);
  const unclaimedCount =
    Object.keys(state.ownedHeroes).filter((id) => !claimedSet.has(id)).length +
    Object.keys(state.ownedItems).filter((id) => !claimedSet.has(id)).length;

  return (
    <div className="party-screen-layout">
      {/* Left / Top Column: Compact Team Bar + Horizontal Hero Carousel + Selected Hero Summary */}
      <div className="party-left-col">
        <section className="pixel-panel party-roster-panel">
          <div className="party-header-row">
            <div>
              <h2 className="section-heading">ทีมต่อสู้ ({state.activeTeamIds.length}/3)</h2>
              <span className="cp-badge">CP {totalPower.toLocaleString()}</span>
            </div>
            <button
              type="button"
              className="pixel-btn pixel-btn-success auto-equip-btn"
              onClick={onAutoEquipTeam}
            >
              จัดชุดแรงสุด
            </button>
          </div>

          {/* Role Filter Pills: แบ่งสายตัวละครชัดเจนทั้ง 5 สาย! */}
          <div className="filter-pills" style={{ marginBottom: 6 }}>
            <button
              type="button"
              className={`filter-pill ${filterRole === 'all' ? 'filter-pill-active' : ''}`}
              onClick={() => setFilterRole('all')}
            >
              ทุกสาย
            </button>
            {(['tank', 'striker', 'assassin', 'mage', 'healer'] as HeroRole[]).map((roleKey) => (
              <button
                key={roleKey}
                type="button"
                className={`filter-pill ${filterRole === roleKey ? 'filter-pill-active' : ''}`}
                onClick={() => setFilterRole(roleKey)}
              >
                {ROLE_META[roleKey].label}
              </button>
            ))}
          </div>

          {/* Single-Row Horizontal Scrollable Hero Carousel (compact height!) */}
          <div className="roster-strip-horizontal">
            {ownedHeroList.map((h) => {
              const owned = state.ownedHeroes[h.id];
              const inSquad = state.activeTeamIds.includes(h.id);
              const selected = h.id === safeHeroId;
              const r = RARITY_META[h.rarity];
              return (
                <button
                  key={h.id}
                  type="button"
                  className={`roster-tile roster-tile-compact ${selected ? 'roster-tile-selected' : ''}`}
                  style={{ borderColor: selected ? '#ffd166' : r.border, backgroundColor: r.bg }}
                  onClick={() => setSelectedHeroId(h.id)}
                >
                  <div className="roster-tile-top">
                    <span style={{ color: r.color }}>LV.{owned.level}</span>
                    {inSquad ? (
                      <span className="in-team-tag">ทีม</span>
                    ) : (
                      <span style={{ fontSize: 9, color: '#cbd5e1' }}>{ROLE_META[h.role].label}</span>
                    )}
                  </div>
                  <HeroPortraitCanvas
                    heroId={h.id}
                    visualTier={Math.min(4, owned.ascension + (owned.stars - 1))}
                    equipped={owned.equipped}
                    size={64}
                    className="roster-portrait-canvas"
                    borderColor={r.border}
                    stars={owned.stars}
                  />
                  <span className="roster-tile-name">{h.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Compact Selected Hero Inspector */}
        {heroDef && ownedHero && heroStats && (
          <section className="pixel-panel hero-showcase hero-showcase-compact">
            <div className="hero-showcase-top">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <HeroPreviewCanvas
                  heroId={heroDef.id}
                  visualTier={heroStats.visualTier}
                  equipped={ownedHero.equipped}
                  ownedItems={state.ownedItems}
                  size={144}
                  stars={preview5Star ? 5 : ownedHero.stars}
                />
                {ownedHero.stars < 5 && (
                  <button
                    type="button"
                    className={`mini-text-btn ${preview5Star ? 'pixel-btn-primary' : ''}`}
                    style={{ fontSize: 10, padding: '3px 7px' }}
                    onClick={() => setPreview5Star((v) => !v)}
                  >
                    {preview5Star
                      ? 'กลับดูร่างปัจจุบัน'
                      : getAwakened5StarForm(heroDef.id)
                        ? 'ดูตัวอย่างร่างจุติ 5★'
                        : 'ดูตัวอย่างออร่า 5★'}
                  </button>
                )}
              </div>
              <div className="hero-showcase-info">
                <div className="hero-showcase-title">
                  <h2>
                    {heroDef.name} <small>LV.{ownedHero.level}/{heroStats.levelCap}</small>
                  </h2>
                  <div className="reveal-badges">
                    <span
                      className="rarity-pill"
                      style={{
                        color: RARITY_META[heroDef.rarity].color,
                        borderColor: RARITY_META[heroDef.rarity].border,
                      }}
                    >
                      {RARITY_META[heroDef.rarity].label}
                    </span>
                    <span className="slot-pill" style={{ color: ELEMENT_META[heroDef.element].color }}>
                      {ELEMENT_META[heroDef.element].label} · {ROLE_META[heroDef.role].label} ({ROLE_META[heroDef.role].scopeTag})
                    </span>
                    {heroDef.pool === 'limited' && (
                      <span className="mini-pool-tag pool-lim">LIMITED</span>
                    )}
                    {heroDef.pool === 'retired' && (
                      <span className="mini-pool-tag pool-lim" style={{ opacity: 0.78 }}>
                        หมดตู้ (LEGACY)
                      </span>
                    )}
                    {heroDef.pool === 'secret' && (
                      <span className="mini-pool-tag pool-sec">ลับ 0.05%</span>
                    )}
                  </div>
                  <span className="cp-badge">
                    ขั้น {ownedHero.ascension}/{MAX_ASCENSION} · {'★'.repeat(ownedHero.stars)}
                    {getAwakened5StarForm(heroDef.id) && (ownedHero.stars >= 5 || preview5Star)
                      ? ` · ร่างจุติ: ${getAwakened5StarForm(heroDef.id)!.formName}`
                      : ''}
                  </span>
                </div>

                <button
                  type="button"
                  className={`pixel-btn auto-equip-btn ${isInTeam ? 'pixel-btn-ghost' : 'pixel-btn-primary'}`}
                  onClick={() => onToggleInTeam(heroDef.id)}
                >
                  {isInTeam ? 'อยู่ในทีมแล้ว (กดถอด)' : 'ส่งลงทีมต่อสู้!'}
                </button>
              </div>
            </div>

            {/* Single-Row 5-Stat Strip */}
            <div className="hero-stat-grid-5">
              <div className="mini-stat-box">
                <small>HP</small>
                <strong>{heroStats.maxHp}</strong>
              </div>
              <div className="mini-stat-box">
                <small>ATK</small>
                <strong>{heroStats.atk}</strong>
              </div>
              <div className="mini-stat-box">
                <small>DEF</small>
                <strong>{heroStats.def}</strong>
              </div>
              <div className="mini-stat-box">
                <small>CRIT</small>
                <strong>{heroStats.crit}%</strong>
              </div>
              <div className="mini-stat-box stat-box-spd">
                <small>SPD</small>
                <strong>{heroStats.spd}</strong>
              </div>
            </div>

            {heroDef.signatureWeaponId && GEAR_MAP[heroDef.signatureWeaponId] && (
              <div
                className={`signature-status-box ${heroStats.signatureActive ? 'sig-status-on' : 'sig-status-off'}`}
              >
                {heroStats.signatureActive ? (
                  <>
                    ✦ อาวุธประจำตัวทำงาน: {GEAR_MAP[heroDef.signatureWeaponId].name}
                  </>
                ) : (
                  <>
                    อาวุธประจำตัว: {GEAR_MAP[heroDef.signatureWeaponId].name} (สวมเพื่อปลดล็อกพลังพิเศษ)
                  </>
                )}
              </div>
            )}

            {/* Quick Playstyle, Signature Passive & 4-Skill Summary directly on Hero Showcase! */}
            <div className="hero-quick-skills-strip">
              {(() => {
                const passive = getHeroPassive(heroDef);
                return (
                  <div
                    className="hero-passive-banner"
                    style={{
                      borderLeft: `3px solid ${passive.accent}`,
                      background: 'rgba(18, 16, 36, 0.85)',
                      padding: '6px 9px',
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ color: passive.accent, fontSize: 11 }}>
                        พาสซีฟเฉพาะตัว: {passive.name}
                      </strong>
                      <span className="playstyle-pill" style={{ borderColor: passive.accent, color: passive.accent }}>
                        {passive.tag}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#d8def0', marginTop: 2 }}>{passive.desc}</div>
                  </div>
                );
              })()}
              <div className="hero-quick-skills-head">
                <strong>สไตล์การเล่น:</strong>
                <span className="playstyle-pill">
                  {heroDef.skills[0]?.playstyleTag ?? ROLE_META[heroDef.role].label}
                </span>
                {subMode !== 'skills' && (
                  <button
                    type="button"
                    className="mini-text-btn"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => setSubMode('skills')}
                  >
                    อ่านสกิล &amp; ดาว
                  </button>
                )}
              </div>
              <div className="hero-quick-skills-pills">
                {heroDef.skills.map((sk, idx) => (
                  <button
                    key={sk.id}
                    type="button"
                    className={`quick-skill-chip ${sk.ultCost > 0 ? 'quick-skill-ult' : ''}`}
                    style={{ borderColor: sk.accentColor }}
                    title={sk.shortDesc}
                    onClick={() => setSubMode('skills')}
                  >
                    <span style={{ color: sk.accentColor }}>
                      {sk.ultCost > 0 ? 'ULT' : `S${idx + 1}`}
                    </span>{' '}
                    {sk.name}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Right / Bottom Column: Sub-Tabs + Bounded Scrollable Content */}
      {heroDef && ownedHero && heroStats && (
        <section className="pixel-panel party-right-col">
          {/* Sub-Tabs: สกิล/ดาว | อัปเวล/ขั้น | อุปกรณ์ | รูน | สมุดภาพ */}
          <div className="banner-tabs-grid-5">
            <button
              type="button"
              className={`banner-tab-btn ${subMode === 'skills' ? 'banner-tab-active' : ''}`}
              style={subMode === 'skills' ? { borderColor: '#c084fc', color: '#e879f9' } : undefined}
              onClick={() => setSubMode('skills')}
            >
              สกิล/ดาว
            </button>
            <button
              type="button"
              className={`banner-tab-btn ${subMode === 'upgrade' ? 'banner-tab-active' : ''}`}
              style={subMode === 'upgrade' ? { borderColor: '#56e39f', color: '#56e39f' } : undefined}
              onClick={() => setSubMode('upgrade')}
            >
              อัปเวล/ขั้น
            </button>
            <button
              type="button"
              className={`banner-tab-btn ${subMode === 'equip' ? 'banner-tab-active' : ''}`}
              style={subMode === 'equip' ? { borderColor: '#5ec8ff', color: '#5ec8ff' } : undefined}
              onClick={() => setSubMode('equip')}
            >
              อุปกรณ์ 5 ช่อง
            </button>
            <button
              type="button"
              className={`banner-tab-btn ${subMode === 'runes' ? 'banner-tab-active' : ''}`}
              style={subMode === 'runes' ? { borderColor: '#38bdf8', color: '#38bdf8' } : undefined}
              onClick={() => setSubMode('runes')}
            >
              รูน ({Object.keys(state.ownedRunes ?? {}).length})
            </button>
            <button
              type="button"
              className={`banner-tab-btn ${subMode === 'codex' ? 'banner-tab-active' : ''}`}
              style={subMode === 'codex' ? { borderColor: '#ffd166', color: '#ffd166' } : undefined}
              onClick={() => setSubMode('codex')}
            >
              สมุดภาพ {unclaimedCount > 0 ? `(${unclaimedCount})` : ''}
            </button>
          </div>

          <div className="party-panel-scroll">

          {/* 0. HERO SKILLS & STAR AWAKENING SKILL ABILITIES (2★ - 5★) */}
          {subMode === 'skills' && (() => {
            const liveSkills = getEffectiveHeroSkills(heroDef.id, ownedHero.stars);
            const starTiers = getHeroStarAwakeningTiers(heroDef);
            const passive = getHeroPassive(heroDef);
            const targetBadge = (t: string) =>
              t === 'self'
                ? 'บัฟตัวเอง'
                : t === 'all_allies'
                  ? 'บัฟ/ฮีลทีม'
                  : t === 'all_enemies'
                    ? 'โจมตีหมู่'
                    : 'โจมตีเดี่ยว';
            return (
              <div className="hero-upgrade-stack">
                <div
                  className="upgrade-action-box"
                  style={{ borderColor: passive.accent }}
                >
                  <div className="upgrade-action-head">
                    <strong style={{ color: passive.accent }}>พาสซีฟเฉพาะตัว: {passive.name}</strong>
                    <span className="playstyle-pill" style={{ borderColor: passive.accent, color: passive.accent }}>
                      {passive.tag}
                    </span>
                  </div>
                  <p className="subtle-copy" style={{ color: '#e2e8f0' }}>{passive.desc}</p>
                </div>

                <div className="upgrade-action-box">
                  <div className="upgrade-action-head">
                    <strong>สกิลเฉพาะตัว 4 ท่า (คำนวณพลังปลุกพลัง {ownedHero.stars}★ แล้ว)</strong>
                    {heroDef.skills[0]?.playstyleTag && (
                      <span className="playstyle-pill">{heroDef.skills[0].playstyleTag}</span>
                    )}
                  </div>
                  <p className="subtle-copy">{heroDef.description}</p>
                  <div className="hero-skills-inspect-list">
                    {liveSkills.map((sk, idx) => {
                      const tierLabel = sk.ultCost > 0 ? 'ULT' : `S${idx + 1}`;
                      const cd = getSkillCooldown(sk);
                      return (
                        <div
                          key={sk.id}
                          className={`hero-skill-inspect-row ${sk.ultCost > 0 ? 'hero-skill-inspect-ult' : ''}`}
                          style={{ borderLeftColor: sk.accentColor }}
                        >
                          <div className="hero-skill-inspect-head">
                            <span className="hero-skill-tier-tag" style={{ color: sk.accentColor }}>
                              {tierLabel}
                            </span>
                            <strong>{sk.name}</strong>
                            <span className="playstyle-pill" style={{ fontSize: 9, padding: '1px 5px' }}>
                              {targetBadge(sk.targetType)}
                            </span>
                            <small className="hero-skill-cost-mini">
                              {cd > 0 ? `CD ${cd} · ` : ''}
                              {sk.ultCost > 0 ? 'ULT 100%' : sk.mpCost > 0 ? `${sk.mpCost} MP` : 'ฟรี'}
                            </small>
                          </div>
                          <p className="hero-skill-inspect-desc">{sk.shortDesc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Star Awakening Skill Ability Tree (2★ - 5★) */}
                <div className="upgrade-action-box">
                  <div className="upgrade-action-head">
                    <strong>ความสามารถปลดล็อกจากการอัปเศษตัวซ้ำ ({'★'.repeat(ownedHero.stars)}{'☆'.repeat(MAX_STARS - ownedHero.stars)})</strong>
                    <span className="wallet-ticket">มีเศษซ้ำ {ownedHero.shards} เศษ</span>
                  </div>
                  <p className="subtle-copy">
                    อัปเศษตัวซ้ำแต่ละดาวจะเพิ่มสเตตัสเล็กน้อย (+6%) และปลดล็อก <strong>ความสามารถพิเศษในสกิลจริง</strong> ตามขั้นด้านล่าง!
                  </p>
                  <div className="star-unlock-list">
                    {starTiers.map((tier) => {
                      const unlocked = ownedHero.stars >= tier.star;
                      return (
                        <div
                          key={tier.star}
                          className={`star-unlock-row ${unlocked ? 'star-unlock-on' : 'star-unlock-off'}`}
                        >
                          <div className="star-unlock-head">
                            <span className={`star-tier-badge ${unlocked ? 'star-badge-on' : ''}`}>
                              {tier.badge}
                            </span>
                            <strong>{tier.title}</strong>
                            <span className={`star-status-label ${unlocked ? 'star-status-on' : ''}`}>
                              {unlocked ? 'ปลดล็อกแล้ว' : `ต้องมี ${tier.star}★`}
                            </span>
                          </div>
                          <p className="star-unlock-desc">{tier.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className={`pixel-btn full-width-btn ${canAwaken ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                    disabled={!canAwaken}
                    onClick={() => onAwakenHero(heroDef.id)}
                  >
                    {ownedHero.stars >= MAX_STARS
                      ? 'ปลดล็อกความสามารถครบ 5★ แล้ว!'
                      : `อัปเป็น ${ownedHero.stars + 1}★ ปลดล็อกความสามารถสกิลใหม่! (ใช้ 1 เศษตัวซ้ำ)`}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 1. LEVEL POTIONS + ASCENSION + DUPLICATE AWAKENING */}
          {subMode === 'upgrade' && (
            <div className="hero-upgrade-stack">
              {/* EXP Potion Leveling */}
              <div className="upgrade-action-box">
                <div className="upgrade-action-head">
                  <strong>1. อัปเลเวลด้วยน้ำยา EXP</strong>
                  <span className="mat-potion">มีน้ำยา {state.materials.expPotions} ขวด</span>
                </div>
                <div className="exp-row">
                  <span>
                    EXP: {ownedHero.exp}/{expForHeroLevel(ownedHero.level)}
                  </span>
                  <span>
                    เลเวล {ownedHero.level}/{heroStats.levelCap}
                  </span>
                </div>
                <div className="levelup-btn-grid-3">
                  <button
                    type="button"
                    className={`pixel-btn levelup-step-btn ${lv1Preview?.canUse ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                    disabled={!lv1Preview?.canUse}
                    onClick={() => lv1Preview && onFeedPotion(heroDef.id, lv1Preview.potionsToUse)}
                  >
                    <span>+1 เลเวล</span>
                    <small>
                      {ownedHero.level >= heroStats.levelCap
                        ? 'เต็มแล้ว'
                        : `ใช้ ${lv1Preview?.potionsNeeded ?? 0} ขวด`}
                    </small>
                  </button>
                  <button
                    type="button"
                    className={`pixel-btn levelup-step-btn ${lv5Preview?.canUse ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                    disabled={!lv5Preview?.canUse}
                    onClick={() => lv5Preview && onFeedPotion(heroDef.id, lv5Preview.potionsToUse)}
                  >
                    <span>+{lv5Preview?.levelsGained || 5} เลเวล</span>
                    <small>
                      {ownedHero.level >= heroStats.levelCap
                        ? 'เต็มแล้ว'
                        : `ใช้ ${lv5Preview?.potionsNeeded ?? 0} ขวด`}
                    </small>
                  </button>
                  <button
                    type="button"
                    className={`pixel-btn levelup-step-btn ${lv10Preview?.canUse ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                    disabled={!lv10Preview?.canUse}
                    onClick={() => lv10Preview && onFeedPotion(heroDef.id, lv10Preview.potionsToUse)}
                  >
                    <span>+{lv10Preview?.levelsGained || 10} เลเวล</span>
                    <small>
                      {ownedHero.level >= heroStats.levelCap
                        ? 'เต็มแล้ว'
                        : `ใช้ ${lv10Preview?.potionsNeeded ?? 0} ขวด`}
                    </small>
                  </button>
                </div>

                <button
                  type="button"
                  className={`pixel-btn full-width-btn levelup-max-btn ${lvMaxPreview?.canUse ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                  disabled={!lvMaxPreview?.canUse}
                  onClick={() => lvMaxPreview && onFeedPotion(heroDef.id, lvMaxPreview.potionsToUse)}
                >
                  {ownedHero.level >= heroStats.levelCap ? (
                    <span>เลเวลเต็มเพดานแล้ว (LV.{heroStats.levelCap})</span>
                  ) : lvMaxPreview?.canAffordExact ? (
                    <span>
                      อัปเลเวลเต็ม MAX (LV.{heroStats.levelCap}) · ใช้ {lvMaxPreview.potionsNeeded} ขวด
                    </span>
                  ) : lvMaxPreview && lvMaxPreview.potionsToUse > 0 ? (
                    <span>
                      อัปสูงสุดที่น้ำยาพอ (LV.{lvMaxPreview.resultingLevel}) · ใช้ {lvMaxPreview.potionsToUse} ขวด (เต็ม LV.{heroStats.levelCap} ใช้ {lvMaxPreview.potionsNeeded} ขวด)
                    </span>
                  ) : (
                    <span>
                      อัปเลเวลเต็ม MAX (LV.{heroStats.levelCap}) · ต้องใช้ {lvMaxPreview?.potionsNeeded ?? 0} ขวด
                    </span>
                  )}
                </button>
              </div>

              {/* Ascension with Dungeon Shards -> Changes Appearance! */}
              <div className="upgrade-action-box">
                <div className="upgrade-action-head">
                  <strong>2. เลื่อนขั้นตัวละคร (ขั้น {ownedHero.ascension}/{MAX_ASCENSION})</strong>
                  <span className="mat-shard">มีชิ้นส่วน {state.materials.ascensionShards} ชิ้น</span>
                </div>
                <p className="subtle-copy">
                  ปลดล็อกเพดานเลเวล +20 (สูงสุด LV.200), พลังเพิ่ม +24% และยกระดับวิวัฒนาการตัวละคร!
                </p>
                <button
                  type="button"
                  className={`pixel-btn full-width-btn ${canAscend ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                  disabled={!canAscend}
                  onClick={() => onAscendHero(heroDef.id)}
                >
                  {ownedHero.ascension >= MAX_ASCENSION
                    ? 'เลื่อนขั้นสูงสุดแล้ว!'
                    : `เลื่อนขั้นเป็นขั้น ${ownedHero.ascension + 1} (${ascCost.shards} ชิ้นส่วน + ${ascCost.coins}G)`}
                </button>
              </div>

              {/* Duplicate Awakening -> Changes Appearance! */}
              <div className="upgrade-action-box">
                <div className="upgrade-action-head">
                  <strong>3. ปลุกพลังจากฮีโร่ซ้ำ ({'★'.repeat(ownedHero.stars)})</strong>
                  <span className="wallet-ticket">มีเศษตัวซ้ำ {ownedHero.shards} เศษ</span>
                </div>
                <p className="subtle-copy">
                  ใช้เศษจากการสุ่มได้ฮีโร่ซ้ำ 1 เศษ เพื่อปลดล็อกความสามารถพิเศษของสกิลระดับ 2★–5★ + สเตตัส +6% และเปลี่ยนร่างวิวัฒนาการ!
                </p>
                <button
                  type="button"
                  className={`pixel-btn full-width-btn ${canAwaken ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                  disabled={!canAwaken}
                  onClick={() => onAwakenHero(heroDef.id)}
                >
                  {ownedHero.stars >= MAX_STARS
                    ? 'ปลุกพลังเต็ม 5★ แล้ว!'
                    : `ปลุกพลังอัปเป็น ${ownedHero.stars + 1}★ (ใช้ 1 เศษตัวซ้ำ)`}
                </button>
              </div>

              {/* Hero Unique 4-Skill Kit & Playstyle Breakdown */}
              <div className="upgrade-action-box">
                <div className="upgrade-action-head">
                  <strong>4. สกิลเฉพาะตัว 4 ท่า &amp; สไตล์การเล่น</strong>
                  {heroDef.skills[0]?.playstyleTag && (
                    <span className="playstyle-pill">{heroDef.skills[0].playstyleTag}</span>
                  )}
                </div>
                <div className="hero-skills-inspect-list">
                  {heroDef.skills.map((sk, idx) => {
                    const tierLabel = sk.ultCost > 0 ? 'ULT' : `S${idx + 1}`;
                    return (
                      <div
                        key={sk.id}
                        className={`hero-skill-inspect-row ${sk.ultCost > 0 ? 'hero-skill-inspect-ult' : ''}`}
                        style={{ borderLeftColor: sk.accentColor }}
                      >
                        <div className="hero-skill-inspect-head">
                          <span className="hero-skill-tier-tag" style={{ color: sk.accentColor }}>
                            {tierLabel}
                          </span>
                          <strong>{sk.name}</strong>
                          <small className="hero-skill-cost-mini">
                            {sk.ultCost > 0 ? 'ULT 100%' : sk.mpCost > 0 ? `${sk.mpCost} MP` : 'ฟรี'}
                          </small>
                        </div>
                        <p className="hero-skill-inspect-desc">{sk.shortDesc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. EQUIP 5 SLOTS (NO PETS!) */}
          {subMode === 'equip' && (
            <div className="tab-stack">
              <div className="party-forge-mini-bar">
                <span>ตีบวกอุปกรณ์ที่สวมใส่อยู่ได้ทันทีจากช่องด้านล่าง</span>
                <div className="party-forge-mini-mats">
                  <strong className="mat-forge">หินตีบวก {state.materials.forgeStones}</strong>
                  <strong className="coin-color">{state.coins}G</strong>
                </div>
              </div>
              <div className="equipped-slots-grid-5">
                {ALL_SLOTS.map((slot) => {
                  const eqId = ownedHero.equipped[slot];
                  const item = eqId ? GEAR_MAP[eqId] : null;
                  const oItem = eqId ? state.ownedItems[eqId] : null;
                  const rarity = item ? RARITY_META[item.rarity] : null;
                  const enhCost = oItem ? getEnhanceCost(oItem.enhanceLevel) : null;
                  const enhRate = oItem
                    ? getEnhanceSuccessRate(oItem.enhanceLevel, oItem.enhanceFailStacks ?? 0)
                    : null;
                  const canEnh =
                    Boolean(oItem && enhCost) &&
                    oItem!.enhanceLevel < MAX_ENHANCE &&
                    state.materials.forgeStones >= enhCost!.forgeStones &&
                    state.coins >= enhCost!.coins;
                  return (
                    <div
                      key={slot}
                      className="equipped-slot-card"
                      style={rarity ? { borderColor: rarity.border, backgroundColor: rarity.bg } : undefined}
                    >
                      <span className="slot-caption">{SLOT_META[slot].shortLabel}</span>
                      {item && oItem ? (
                        <>
                          <GearIconCanvas
                            item={item}
                            size={42}
                            visualTier={getGearVisualTier(oItem)}
                          />
                          <span className="slot-item-name">
                            {item.name} {oItem.enhanceLevel > 0 ? `+${oItem.enhanceLevel}` : ''}
                          </span>
                          <span className="slot-stars">{'★'.repeat(oItem.stars)}</span>
                          {oItem.enhanceLevel >= MAX_ENHANCE ? (
                            <span className="slot-enhance-max">เต็ม +15</span>
                          ) : (
                            <button
                              type="button"
                              className={`slot-enhance-btn ${canEnh ? 'slot-enhance-ready' : ''}`}
                              disabled={!canEnh}
                              title={`ตีบวกเป็น +${oItem.enhanceLevel + 1} · โอกาส ${enhRate?.totalRatePct}% · ใช้ ${enhCost?.forgeStones} หิน + ${enhCost?.coins}G`}
                              onClick={() => onEnhanceItem(item.id)}
                            >
                              <span>ตีบวก +{oItem.enhanceLevel + 1} ({enhRate?.totalRatePct}%)</span>
                              <small>
                                {enhCost?.forgeStones}หิน·{enhCost?.coins}G
                              </small>
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="slot-empty">ยังว่าง</div>
                      )}
                    </div>
                  );
                })}
              </div>

              {heroStats.activeSets.length > 0 && (
                <div className="active-sets-box">
                  <span className="active-sets-title">โบนัสเซ็ตที่ทำงานอยู่:</span>
                  {heroStats.activeSets.map((s) => (
                    <div key={s.set.id} className="active-set-chip" style={{ borderColor: s.set.color }}>
                      <strong style={{ color: s.set.color }}>
                        {s.set.name} ({s.equippedCount} ชิ้น)
                      </strong>
                      <small>{s.active4 ? s.set.bonus4Text : s.set.bonus2Text}</small>
                    </div>
                  ))}
                </div>
              )}

              <div className="filter-pills">
                <button
                  type="button"
                  className={`filter-pill ${filterSlot === 'all' ? 'filter-pill-active' : ''}`}
                  onClick={() => setFilterSlot('all')}
                >
                  ทั้งหมด
                </button>
                {ALL_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`filter-pill ${filterSlot === slot ? 'filter-pill-active' : ''}`}
                    onClick={() => setFilterSlot(slot)}
                  >
                    {SLOT_META[slot].shortLabel}
                  </button>
                ))}
              </div>

              <div className="gear-grid">
                {bagItems.map((item) => {
                  const oItem = state.ownedItems[item.id];
                  const wearerId = findItemWearer(state, item.id);
                  const isHere = wearerId === heroDef.id;
                  const rarity = RARITY_META[item.rarity];
                  const mainLabel = getGearMainStatLabel(item, oItem);
                  const setInfo = item.setId ? GEAR_SETS[item.setId] : null;
                  return (
                    <div
                      key={item.id}
                      className={`gear-card ${isHere ? 'gear-card-equipped' : ''}`}
                      style={{ borderColor: rarity.border }}
                    >
                      <div className="gear-card-head">
                        <span style={{ color: rarity.color }}>
                          {rarity.label} {oItem.enhanceLevel > 0 ? `+${oItem.enhanceLevel}` : ''}
                        </span>
                        <span className="gear-stars">{'★'.repeat(oItem.stars)}</span>
                      </div>
                      <div className="gear-card-mid">
                        <GearIconCanvas item={item} size={46} visualTier={getGearVisualTier(oItem)} />
                        <div className="gear-card-meta">
                          <div className="gear-name">{item.name}</div>
                          {item.signatureHeroId && HERO_MAP[item.signatureHeroId] && (
                            <div className="sig-owner-tag">
                              ✦ ประจำตัว {HERO_MAP[item.signatureHeroId].name}
                            </div>
                          )}
                          {setInfo && (
                            <div className="gear-set-mini" style={{ color: setInfo.color }}>
                              {setInfo.name}
                            </div>
                          )}
                          <div className="main-stat-line">{mainLabel}</div>
                        </div>
                      </div>
                      {oItem.subStats.length > 0 && (
                        <div className="gear-substats-inline">
                          {oItem.subStats.map((s, idx) => (
                            <span key={idx} className="mini-sub-chip">
                              {SUBSTAT_LABELS[s.type]}+{s.value}
                              {s.type !== 'defFlat' && s.type !== 'spd' ? '%' : ''}
                            </span>
                          ))}
                        </div>
                      )}
                      {isHere ? (
                        (() => {
                          const enhCost = getEnhanceCost(oItem.enhanceLevel);
                          const enhRate = getEnhanceSuccessRate(
                            oItem.enhanceLevel,
                            oItem.enhanceFailStacks ?? 0
                          );
                          const canEnh =
                            oItem.enhanceLevel < MAX_ENHANCE &&
                            state.materials.forgeStones >= enhCost.forgeStones &&
                            state.coins >= enhCost.coins;
                          return (
                            <button
                              type="button"
                              className={`pixel-btn gear-equip-btn ${canEnh ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                              disabled={!canEnh}
                              onClick={() => onEnhanceItem(item.id)}
                            >
                              {oItem.enhanceLevel >= MAX_ENHANCE
                                ? 'ใส่อยู่แล้ว · เต็ม +15'
                                : `ตีบวก +${oItem.enhanceLevel + 1} (${enhRate.totalRatePct}% · ${enhCost.forgeStones}หิน/${enhCost.coins}G)`}
                            </button>
                          );
                        })()
                      ) : (
                        <button
                          type="button"
                          className="pixel-btn gear-equip-btn pixel-btn-primary"
                          onClick={() => onEquipForHero(heroDef.id, item.id)}
                        >
                          {wearerId && HERO_MAP[wearerId]
                            ? `ย้ายจาก ${HERO_MAP[wearerId].name}`
                            : `ใส่ให้ ${heroDef.name}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. FARM-ONLY RUNES (4 SLOTS) */}
          {subMode === 'runes' && (
            <div className="tab-stack">
              <div className="party-header-row">
                <div>
                  <strong>รูนประจำตัว 4 ช่อง (ฟาร์มเท่านั้น)</strong>
                  <small className="subtle-copy" style={{ display: 'block' }}>
                    ใส่เซ็ตเดียวกัน 2 ชิ้นรับโบนัสเซ็ต (ใส่ครบ 4 ชิ้นซ้อนโบนัส 2 เท่า!)
                  </small>
                </div>
                <button
                  type="button"
                  className="pixel-btn pixel-btn-success auto-equip-btn"
                  disabled={Object.keys(state.ownedRunes ?? {}).length === 0}
                  onClick={() => onAutoEquipRunes(heroDef.id)}
                >
                  ใส่รูนแรงสุดอัตโนมัติ
                </button>
              </div>

              <div className="party-forge-mini-bar">
                <span>ตีบวกรูนที่สวมใส่อยู่ได้ทันทีจากช่องด้านล่าง</span>
                <div className="party-forge-mini-mats">
                  <strong className="mat-forge">หินตีบวก {state.materials.forgeStones}</strong>
                  <strong className="coin-color">{state.coins}G</strong>
                </div>
              </div>

              <div className="rune-slots-grid-4">
                {ALL_RUNE_SLOTS.map((slot) => {
                  const rId = ownedHero.equippedRunes?.[slot] ?? null;
                  const rune = rId ? state.ownedRunes?.[rId] ?? null : null;
                  const setDef = rune ? RUNE_SETS[rune.setId] : null;
                  const rMeta = rune ? RARITY_META[rune.rarity] : null;
                  const rCost = rune ? getEnhanceCost(rune.enhanceLevel) : null;
                  const rRate = rune
                    ? getEnhanceSuccessRate(rune.enhanceLevel, rune.enhanceFailStacks ?? 0)
                    : null;
                  const canEnhR =
                    Boolean(rune && rCost) &&
                    rune!.enhanceLevel < MAX_ENHANCE &&
                    state.materials.forgeStones >= rCost!.forgeStones &&
                    state.coins >= rCost!.coins;
                  return (
                    <div
                      key={slot}
                      className="rune-slot-card"
                      style={
                        rMeta
                          ? { borderColor: rMeta.border, backgroundColor: rMeta.bg }
                          : undefined
                      }
                    >
                      <span className="slot-caption">รูนช่อง {slot}</span>
                      {rune && setDef && rMeta ? (
                        <>
                          <strong className="rune-slot-set" style={{ color: setDef.color }}>
                            {setDef.name} {rune.enhanceLevel > 0 ? `+${rune.enhanceLevel}` : ''}
                          </strong>
                          <span className="rune-slot-main">
                            {RUNE_MAIN_LABELS[rune.mainStat.type]} +
                            {getEffectiveRuneMainValue(rune)}
                            {isPctRuneMain(rune.mainStat.type) ? '%' : ''}
                          </span>
                          {rune.enhanceLevel >= MAX_ENHANCE ? (
                            <span className="slot-enhance-max">เต็ม +15</span>
                          ) : (
                            <button
                              type="button"
                              className={`slot-enhance-btn ${canEnhR ? 'slot-enhance-ready' : ''}`}
                              disabled={!canEnhR}
                              title={`ตีบวกรูนเป็น +${rune.enhanceLevel + 1} · โอกาส ${rRate?.totalRatePct}% · ใช้ ${rCost?.forgeStones} หิน + ${rCost?.coins}G`}
                              onClick={() => onEnhanceRune(rune.id)}
                            >
                              <span>ตีบวก +{rune.enhanceLevel + 1} ({rRate?.totalRatePct}%)</span>
                              <small>
                                {rCost?.forgeStones}หิน·{rCost?.coins}G
                              </small>
                            </button>
                          )}
                          <button
                            type="button"
                            className="mini-text-btn"
                            onClick={() => onUnequipRune(heroDef.id, slot)}
                          >
                            ถอดรูน
                          </button>
                        </>
                      ) : (
                        <div className="slot-empty">ยังว่าง</div>
                      )}
                    </div>
                  );
                })}
              </div>

              {heroStats.activeRuneSets.length > 0 && (
                <div className="active-sets-box">
                  <span className="active-sets-title">โบนัสเซ็ตรูนที่ทำงานอยู่:</span>
                  {heroStats.activeRuneSets.map((rs) => (
                    <div
                      key={rs.set.id}
                      className="active-set-chip"
                      style={{ borderColor: rs.set.color }}
                    >
                      <strong style={{ color: rs.set.color }}>
                        {rs.set.name} ({rs.pieces} ชิ้น)
                      </strong>
                      <small>
                        {rs.activeCount >= 2
                          ? `โบนัส x2: ${rs.set.bonus2Text}`
                          : rs.set.bonus2Text}
                      </small>
                    </div>
                  ))}
                </div>
              )}

              <div className="filter-pills">
                <button
                  type="button"
                  className={`filter-pill ${filterRuneSlot === 'all' ? 'filter-pill-active' : ''}`}
                  onClick={() => setFilterRuneSlot('all')}
                >
                  ทั้งหมด
                </button>
                {ALL_RUNE_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`filter-pill ${filterRuneSlot === slot ? 'filter-pill-active' : ''}`}
                    onClick={() => setFilterRuneSlot(slot)}
                  >
                    ช่อง {slot}
                  </button>
                ))}
              </div>

              {runeBag.length === 0 ? (
                <div className="upgrade-action-box" style={{ textAlign: 'center' }}>
                  <strong>ยังไม่มีรูนในคลัง!</strong>
                  <p className="subtle-copy">
                    รูนไม่สามารถสุ่มจากกาชาได้ ต้องฟาร์มจากดันเจี้ยน "วิหารรูนโบราณ", บอสโซน, บอสหอคอย หรืออีเวนต์ประจำเดือนเท่านั้น
                  </p>
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-primary full-width-btn"
                    onClick={onGoToDungeons}
                  >
                    ไปฟาร์มที่วิหารรูนโบราณ!
                  </button>
                </div>
              ) : (
                <div className="gear-grid">
                  {runeBag.map((rune) => {
                    const setDef = RUNE_SETS[rune.setId];
                    const rMeta = RARITY_META[rune.rarity];
                    const wearerId = findRuneWearer(state, rune.id);
                    const isHere = wearerId === heroDef.id;
                    const mainVal = getEffectiveRuneMainValue(rune);
                    return (
                      <div
                        key={rune.id}
                        className={`gear-card rune-card ${isHere ? 'gear-card-equipped' : ''}`}
                        style={{ borderColor: rMeta.border }}
                      >
                        <div className="gear-card-head">
                          <span style={{ color: rMeta.color }}>
                            {rMeta.label} {rune.enhanceLevel > 0 ? `+${rune.enhanceLevel}` : ''}
                          </span>
                          <span className="rune-slot-pill">ช่อง {rune.slot}</span>
                        </div>
                        <div className="rune-card-set" style={{ color: setDef.color }}>
                          {setDef.name} ({setDef.bonus2Text})
                        </div>
                        <div className="main-stat-line">
                          ค่าหลัก: {RUNE_MAIN_LABELS[rune.mainStat.type]} +{mainVal}
                          {isPctRuneMain(rune.mainStat.type) ? '%' : ''}
                        </div>
                        <div className="gear-substats-inline">
                          {rune.subStats.map((s, idx) => (
                            <span key={idx} className="mini-sub-chip">
                              {SUBSTAT_LABELS[s.type]}+{s.value}
                              {s.type !== 'defFlat' && s.type !== 'spd' ? '%' : ''}
                            </span>
                          ))}
                        </div>
                        {isHere ? (
                          (() => {
                            const rCost = getEnhanceCost(rune.enhanceLevel);
                            const rRate = getEnhanceSuccessRate(
                              rune.enhanceLevel,
                              rune.enhanceFailStacks ?? 0
                            );
                            const canEnhR =
                              rune.enhanceLevel < MAX_ENHANCE &&
                              state.materials.forgeStones >= rCost.forgeStones &&
                              state.coins >= rCost.coins;
                            return (
                              <button
                                type="button"
                                className={`pixel-btn gear-equip-btn ${canEnhR ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
                                disabled={!canEnhR}
                                onClick={() => onEnhanceRune(rune.id)}
                              >
                                {rune.enhanceLevel >= MAX_ENHANCE
                                  ? 'ใส่อยู่แล้ว · เต็ม +15'
                                  : `ตีบวก +${rune.enhanceLevel + 1} (${rRate.totalRatePct}% · ${rCost.forgeStones}หิน/${rCost.coins}G)`}
                              </button>
                            );
                          })()
                        ) : (
                          <button
                            type="button"
                            className="pixel-btn gear-equip-btn pixel-btn-primary"
                            onClick={() => onEquipRune(heroDef.id, rune.id)}
                          >
                            {wearerId && HERO_MAP[wearerId]
                              ? `ย้ายจาก ${HERO_MAP[wearerId].name}`
                              : `ใส่ช่อง ${rune.slot}`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. CODEX (100 Heroes — Filtered by Rarity for Smooth Performance!) */}
          {subMode === 'codex' && (
            <div className="tab-stack">
              {unclaimedCount > 0 && (
                <button
                  type="button"
                  className="pixel-btn pixel-btn-primary full-width-btn"
                  onClick={() => onClaimCodex()}
                >
                  รับเพชรสมุดภาพทั้งหมด (+{unclaimedCount * CODEX_CLAIM_GEMS} เพชร!)
                </button>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <h3 className="pity-heading" style={{ margin: 0 }}>
                  สมุดภาพฮีโร่ ({Object.keys(state.ownedHeroes).length}/{HERO_ROSTER.length} ตัว)
                </h3>
                {(codexRarity === 'secret' || codexRarity === 'mythic') && (
                  <button
                    type="button"
                    className={`mini-text-btn ${codexPreview5Star ? 'pixel-btn-primary' : ''}`}
                    style={{ fontSize: 10, padding: '4px 8px' }}
                    onClick={() => setCodexPreview5Star((v) => !v)}
                  >
                    {codexPreview5Star ? 'กำลังดูร่างจุติ 5★ (กลับร่างปกติ)' : 'ดูร่างจุติ 5★ ของเทพเจ้า!'}
                  </button>
                )}
              </div>
              <div className="filter-pills">
                {(['secret', 'mythic', 'legendary', 'epic', 'rare', 'common'] as Rarity[]).map(
                  (rar) => {
                    const countInRar = HERO_ROSTER.filter((h) => h.rarity === rar).length;
                    const ownedInRar = HERO_ROSTER.filter(
                      (h) => h.rarity === rar && Boolean(state.ownedHeroes[h.id])
                    ).length;
                    return (
                      <button
                        key={rar}
                        type="button"
                        className={`filter-pill ${codexRarity === rar ? 'filter-pill-active' : ''}`}
                        style={
                          codexRarity === rar
                            ? { borderColor: RARITY_META[rar].border, color: RARITY_META[rar].color }
                            : undefined
                        }
                        onClick={() => setCodexRarity(rar)}
                      >
                        {RARITY_META[rar].label} ({ownedInRar}/{countInRar})
                      </button>
                    );
                  }
                )}
              </div>
              <div className="gear-grid">
                {HERO_ROSTER.filter((h) => h.rarity === codexRarity).map((h) => {
                  const owned = state.ownedHeroes[h.id];
                  const r = RARITY_META[h.rarity];
                  const canClaim = Boolean(owned) && !claimedSet.has(h.id);
                  return (
                    <div
                      key={h.id}
                      className={`gear-card ${!owned ? 'codex-locked-card' : ''} ${h.rarity === 'secret' ? 'secret-glow-card' : ''}`}
                      style={{ borderColor: owned ? r.border : '#2f294a' }}
                    >
                      <div className="gear-card-head">
                        <span style={{ color: r.color }}>{r.label}</span>
                        <span>
                          {h.pool === 'limited'
                            ? 'LIMITED'
                            : h.pool === 'retired'
                              ? 'หมดตู้'
                              : h.pool === 'secret'
                                ? '0.05%'
                                : ELEMENT_META[h.element].label}
                        </span>
                      </div>
                      <div className="gear-card-mid">
                        <HeroPortraitCanvas
                          heroId={h.id}
                          visualTier={owned ? Math.min(4, owned.ascension + (owned.stars - 1)) : 0}
                          equipped={owned?.equipped ?? emptySlotRecord()}
                          size={64}
                          className="codex-portrait-canvas"
                          borderColor={owned ? r.border : '#2f294a'}
                          stars={codexPreview5Star ? 5 : owned?.stars ?? 1}
                        />
                        <div className="gear-card-meta">
                          <div className="gear-name">{owned ? h.name : '???'}</div>
                          <small className="subtle-copy">
                            {codexPreview5Star && getAwakened5StarForm(h.id)
                              ? `5★ ร่างจุติ: ${getAwakened5StarForm(h.id)!.formName}`
                              : h.title}
                          </small>
                        </div>
                      </div>
                      {canClaim ? (
                        <button
                          type="button"
                          className="pixel-btn pixel-btn-primary gear-equip-btn"
                          onClick={() => onClaimCodex(h.id)}
                        >
                          รับ +{CODEX_CLAIM_GEMS} เพชร
                        </button>
                      ) : (
                        <div className="codex-status-tag">
                          {owned
                            ? 'รับรางวัลแล้ว'
                            : h.pool === 'secret'
                              ? 'ตัวลับ 0.05%'
                              : h.pool === 'retired'
                                ? 'หมดเวลาตู้แล้ว (ไม่สุ่มออก)'
                                : h.pool === 'limited'
                                  ? 'ตู้ฮีโร่ Limited'
                                  : 'ตู้ฮีโร่ถาวร'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          </div>
        </section>
      )}
    </div>
  );
};
