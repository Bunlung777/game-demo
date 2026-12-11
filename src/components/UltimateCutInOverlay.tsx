import React, { useEffect } from 'react';
import { ELEMENT_META, HERO_MAP } from '../data/heroes';
import { RARITY_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleActionVisual, OwnedHero, OwnedItem } from '../types/game';
import { HeroPreviewCanvas } from './PixelPreviews';

interface UltimateCutInOverlayProps {
  action: BattleActionVisual;
  ownedHero?: OwnedHero;
  ownedItems: Record<string, OwnedItem>;
  onFinish: () => void;
}

export const UltimateCutInOverlay: React.FC<UltimateCutInOverlayProps> = ({
  action,
  ownedHero,
  ownedItems,
  onFinish,
}) => {
  useEffect(() => {
    const id = window.setTimeout(onFinish, 1300);
    return () => window.clearTimeout(id);
  }, [action.seq, onFinish]);

  const heroDef = action.actorHeroId ? HERO_MAP[action.actorHeroId] : null;
  if (!heroDef) return null;

  const rarity = RARITY_META[heroDef.rarity];
  const elem = ELEMENT_META[heroDef.element];

  return (
    <div
      className="ult-cutin-backdrop"
      role="dialog"
      aria-label={`ไม้ตาย ${action.skillName}`}
      onClick={onFinish}
      style={{
        background: `radial-gradient(circle at center, ${action.accentColor}44 0%, rgba(8, 5, 18, 0.94) 72%)`,
      }}
    >
      <div className="ult-speedlines" style={{ borderColor: action.accentColor }} />

      <div
        className={`ult-cutin-stage ${heroDef.rarity === 'secret' ? 'secret-glow-card' : ''}`}
        style={{ borderColor: action.isSignatureBurst ? action.signatureVfxColor ?? rarity.border : rarity.border }}
      >
        <div className="ult-cutin-top-badges">
          <span
            className="pixel-badge"
            style={{ color: rarity.color, borderColor: rarity.border, backgroundColor: rarity.bg }}
          >
            {rarity.label} · ธาตุ{elem.label}
          </span>
          <span className="ult-tier-pill">ร่างวิวัฒนาการ ขั้น {action.actorVisualTier ?? 0}</span>
        </div>

        {action.isSignatureBurst && action.signatureWeaponName && (
          <div className="signature-cutin-badge" style={{ borderColor: action.signatureVfxColor ?? '#ffd166' }}>
            ✦ พลังอาวุธประจำตัว: {action.signatureWeaponName} ✦
          </div>
        )}

        <div className="ult-hero-spotlight">
          <HeroPreviewCanvas
            heroId={heroDef.id}
            visualTier={action.actorVisualTier ?? 0}
            equipped={ownedHero?.equipped ?? emptySlotRecord()}
            ownedItems={ownedItems}
            size={156}
          />
        </div>

        <div className="ult-hero-title">
          {heroDef.name} — {heroDef.title}
        </div>
        <h2 className="ult-skill-banner" style={{ color: action.accentColor }}>
          {action.skillName}
        </h2>
        {action.ultCatchphrase && (
          <p className="ult-catchphrase">"{action.ultCatchphrase}"</p>
        )}
        <small className="ult-skip-hint">แตะเพื่อข้ามคัตอิน</small>
      </div>
    </div>
  );
};
