import React, { useEffect } from 'react';
import { FEATURED_EVENT_WEAPON_ID } from '../data/featuredEvent';
import { ELEMENT_META, HERO_MAP } from '../data/heroes';
import { RARITY_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleActionVisual, OwnedHero, OwnedItem } from '../types/game';
import { HeroPortraitCanvas, HeroPreviewCanvas } from './PixelPreviews';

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
    const id = window.setTimeout(onFinish, 1180);
    return () => window.clearTimeout(id);
  }, [action.seq, onFinish]);

  const heroDef = action.actorHeroId ? HERO_MAP[action.actorHeroId] : null;
  if (!heroDef) return null;

  const rarity = RARITY_META[heroDef.rarity];
  const elem = ELEMENT_META[heroDef.element];
  const accent = action.isSignatureBurst ? action.signatureVfxColor ?? action.accentColor : action.accentColor;
  const equippedForCutIn =
    ownedHero?.equipped ??
    (action.isSignatureBurst && heroDef.signatureWeaponId
      ? { ...emptySlotRecord(), weapon: heroDef.signatureWeaponId || FEATURED_EVENT_WEAPON_ID }
      : emptySlotRecord());

  return (
    <div
      className="e7-cutin-backdrop"
      role="dialog"
      aria-label={`ไม้ตาย ${action.skillName}`}
      onClick={onFinish}
    >
      {/* Top & Bottom Cinema Letterbox Bars */}
      <div className="e7-letterbox e7-letterbox-top" />
      <div className="e7-letterbox e7-letterbox-bottom" />

      {/* Slanted Epic Seven S3 Anime Cut-In Band! */}
      <div
        className={`e7-diagonal-band ${heroDef.rarity === 'secret' ? 'secret-glow-card' : ''}`}
        style={{
          borderColor: accent,
          background: `linear-gradient(120deg, #0b071a 0%, ${accent}55 48%, #120b29 100%)`,
        }}
      >
        <div className="e7-speedlines-layer" />

        <div className="e7-cutin-inner">
          {/* Huge Zoomed-In Face Portrait with Anime Eye Glint Flare! */}
          <div className="e7-face-closeup" style={{ borderColor: accent }}>
            <HeroPortraitCanvas
              heroId={heroDef.id}
              visualTier={action.actorVisualTier ?? 0}
              equipped={equippedForCutIn}
              size={128}
              mode="bust"
              className="e7-face-canvas"
            />
            <div className="e7-eye-glint" style={{ backgroundColor: accent }} />
          </div>

          {/* Right Info + Full-Body Hero Action Silhouette */}
          <div className="e7-cutin-copy">
            <div className="ult-cutin-top-badges" style={{ justifyContent: 'flex-start' }}>
              <span
                className="pixel-badge"
                style={{ color: rarity.color, borderColor: rarity.border, backgroundColor: rarity.bg }}
              >
                S3 ULTIMATE · {rarity.label} · {elem.label}
              </span>
            </div>

            {action.isSignatureBurst && action.signatureWeaponName && (
              <div className="signature-cutin-badge" style={{ borderColor: accent }}>
                ✦ อาวุธประจำตัว: {action.signatureWeaponName} ✦
              </div>
            )}

            <div className="e7-hero-name-row">
              <strong>{heroDef.name}</strong>
              <small>{heroDef.title}</small>
            </div>

            <h2 className="e7-skill-calligraphy" style={{ color: accent }}>
              {action.skillName}
            </h2>

            {action.ultCatchphrase && (
              <p className="ult-catchphrase">"{action.ultCatchphrase}"</p>
            )}
          </div>

          <div className="e7-body-accent">
            <HeroPreviewCanvas
              heroId={heroDef.id}
              visualTier={action.actorVisualTier ?? 0}
              equipped={equippedForCutIn}
              ownedItems={ownedItems}
              size={128}
              transparentBg
            />
          </div>
        </div>
      </div>

      <small className="e7-skip-label">แตะหน้าจอเพื่อข้ามคัตอิน</small>
    </div>
  );
};
