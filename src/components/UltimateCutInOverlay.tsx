import React, { useEffect, useRef } from 'react';
import {
  drawAnimeSlashArc,
  drawAnimeStarburst,
  drawFractalLightning,
  drawMagicCircle,
} from '../canvas/skillVfxEngine';
import { FEATURED_EVENT_WEAPON_ID } from '../data/featuredEvent';
import { ELEMENT_META, HERO_MAP } from '../data/heroes';
import { RARITY_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleActionVisual, OwnedHero, OwnedItem } from '../types/game';
import { HeroPortraitCanvas } from './PixelPreviews';

interface UltimateCutInOverlayProps {
  action: BattleActionVisual;
  ownedHero?: OwnedHero;
  ownedItems: Record<string, OwnedItem>;
  onFinish: () => void;
}

export const UltimateCutInOverlay: React.FC<UltimateCutInOverlayProps> = ({
  action,
  ownedHero,
  onFinish,
}) => {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroDef = action.actorHeroId ? HERO_MAP[action.actorHeroId] : null;
  const accent = action.isSignatureBurst
    ? action.signatureVfxColor ?? action.accentColor
    : action.accentColor;

  useEffect(() => {
    const id = window.setTimeout(onFinish, 1280);
    return () => window.clearTimeout(id);
  }, [action.seq, onFinish]);

  // Live 60 FPS Anime Sakuga VFX Backdrop inside the Ultimate Cut-In Band!
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas || !heroDef) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const elem = heroDef.element;
    const sparks = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 23) % 720,
      y: (i * 19) % 220,
      vx: 260 + (i % 7) * 90,
      vy: (i % 2 === 0 ? -1 : 1) * (15 + (i % 5) * 14),
      size: 2 + (i % 4),
    }));

    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      const p = Math.min(1, elapsed / 1.25);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Spinning Sacred Rune Crest behind hero!
      drawMagicCircle(ctx, 130, 110, 84 * Math.min(1, p * 3), 84 * Math.min(1, p * 3), elapsed * 3.5, accent, '#ffffff', elem === 'shadow' ? 5 : 6);

      // 2. High-velocity diagonal anime speedlines + sparks!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < sparks.length; i += 1) {
        const s = sparks[i];
        const sx = (s.x + elapsed * s.vx) % 760 - 20;
        const sy = (s.y + elapsed * s.vy + 220) % 220;
        ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : accent;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = s.size * 0.65;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 38 - s.size * 6, sy + 7);
        ctx.stroke();
      }

      // 3. Elemental Special Flourish!
      if (elem === 'storm' || heroDef.id === 'h_sec_glacia' || heroDef.id === 'h_obsidian') {
        drawFractalLightning(ctx, 40, 18, 690, 195, 9, 26, accent, 4, Math.floor(elapsed * 24), 4);
      } else {
        drawAnimeSlashArc(ctx, 130, 110, 74 + p * 34, -Math.PI * 0.55 + p * 4, Math.PI * 0.45 + p * 4, 10 * (1 - p * 0.4), accent, '#ffffff');
      }

      // 4. Opening Impact Starburst Flare!
      if (p < 0.35) {
        const fp = 1 - p / 0.35;
        drawAnimeStarburst(ctx, 130, 110, 115 * fp, 8, elapsed * 8, accent, '#ffffff');
      }
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [action.seq, accent, heroDef]);

  if (!heroDef) return null;

  const rarity = RARITY_META[heroDef.rarity];
  const elem = ELEMENT_META[heroDef.element];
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
          background: `linear-gradient(120deg, #0b071a 0%, ${accent}66 48%, #120b29 100%)`,
          boxShadow: `0 0 42px ${accent}99`,
        }}
      >
        <canvas
          ref={fxCanvasRef}
          width={720}
          height={220}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
        <div className="e7-speedlines-layer" />

        <div className="e7-cutin-inner" style={{ position: 'relative', zIndex: 2 }}>
          {/* Action Full-Body Anime Pixel RPG Sprite Burst! */}
          <div className="e7-face-closeup" style={{ borderColor: accent, boxShadow: `0 0 26px ${accent}` }}>
            <HeroPortraitCanvas
              heroId={heroDef.id}
              visualTier={action.actorVisualTier ?? 0}
              equipped={equippedForCutIn}
              size={128}
              pose="attack"
              className="e7-face-canvas"
            />
            <div className="e7-eye-glint" style={{ backgroundColor: accent }} />
          </div>

          {/* Right Info */}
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

            <h2 className="e7-skill-calligraphy" style={{ color: accent, textShadow: `0 0 18px ${accent}` }}>
              {action.skillName}
            </h2>

            {action.ultCatchphrase && (
              <p className="ult-catchphrase">"{action.ultCatchphrase}"</p>
            )}
          </div>
        </div>
      </div>

      <small className="e7-skip-label">แตะหน้าจอเพื่อข้ามคัตอิน</small>
    </div>
  );
};
