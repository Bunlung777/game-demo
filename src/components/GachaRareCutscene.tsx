import React, { useEffect, useRef, useState } from 'react';
import { sound8bit } from '../audio/sound8bit';
import { ELEMENT_META, HERO_MAP, ROLE_META } from '../data/heroes';
import { GEAR_MAP, RARITY_META, SLOT_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { GachaPullEntry } from '../types/game';
import { GearIconCanvas, HeroPortraitCanvas, HeroPreviewCanvas } from './PixelPreviews';

interface GachaRareCutsceneProps {
  entry: GachaPullEntry;
  index: number;
  total: number;
  onNext: () => void;
  onSkipAll: () => void;
}

export const GachaRareCutscene: React.FC<GachaRareCutsceneProps> = ({
  entry,
  index,
  total,
  onNext,
  onSkipAll,
}) => {
  // 3-Beat Anime Gacha Cutscene:
  // 1. 'silhouette' (0.95s): Dramatic dark glowing silhouette + heroic catchphrase!
  // 2. 'eye_slash'  (0.65s): Blinding flash + slanted Epic Seven close-up face / weapon clash!
  // 3. 'grand_reveal': Full glorious splash with rotating god-rays, signature weapon & stats!
  const [beat, setBeat] = useState<'silhouette' | 'eye_slash' | 'grand_reveal'>('silhouette');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rMeta = RARITY_META[entry.rarity];
  const hero = entry.kind === 'hero' ? entry.hero : undefined;
  const item = entry.kind === 'gear' ? entry.item : undefined;
  const sigWeapon = hero?.signatureWeaponId ? GEAR_MAP[hero.signatureWeaponId] : undefined;
  const accentColor =
    entry.rarity === 'secret'
      ? '#00f5d4'
      : hero
        ? hero.appearance.auraColor
        : rMeta.border;

  useEffect(() => {
    setBeat('silhouette');
    sound8bit.playCutsceneBuildup(entry.rarity);

    const t1 = window.setTimeout(() => {
      sound8bit.playGachaUpgradeCrack(entry.rarity);
      setBeat('eye_slash');
    }, 980);

    const t2 = window.setTimeout(() => {
      sound8bit.playCrystalShatter(entry.rarity);
      setBeat('grand_reveal');
    }, 1620);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [entry, index]);

  // Live Full-Screen Elemental Particle, God-Rays & Starburst Canvas Backdrop!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 640;
    const cx = W / 2;
    const cy = H / 2;

    const particles = Array.from({ length: 54 }, (_, i) => ({
      x: (i * 59) % W,
      y: (i * 97) % H,
      vx: ((i % 7) - 3) * 18,
      vy: -32 - (i % 5) * 24,
      size: i % 4 === 0 ? 5 : 3,
      phase: i * 0.7,
    }));

    let rafId = 0;
    const t0 = performance.now();

    const render = (now: number) => {
      const elapsed = (now - t0) / 1000;
      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;

      // Deep cinematic radial gradient
      const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 340);
      bg.addColorStop(0, `${accentColor}55`);
      bg.addColorStop(0.5, `${rMeta.border}22`);
      bg.addColorStop(1, 'rgba(4, 2, 12, 0.96)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Rotating God-Rays on Grand Reveal!
      if (beat === 'grand_reveal') {
        ctx.save();
        ctx.translate(cx, cy - 20);
        ctx.rotate(elapsed * 0.35);
        const rays = entry.rarity === 'secret' ? 16 : 12;
        for (let i = 0; i < rays; i += 1) {
          const a = (Math.PI * 2 * i) / rays;
          ctx.fillStyle = i % 2 === 0 ? `${accentColor}30` : `${rMeta.color}1e`;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 360, a, a + 0.14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Rotating Magic Circle behind hero/weapon
      ctx.save();
      ctx.translate(cx, cy - 20);
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = beat === 'silhouette' ? 0.55 : 0.8;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 118 + Math.sin(elapsed * 5) * 4, elapsed * 1.1, elapsed * 1.1 + Math.PI * 1.6);
      ctx.stroke();

      ctx.strokeStyle = rMeta.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 146, -elapsed * 0.9, -elapsed * 0.9 + Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();

      // Rising Elemental Glowing Orbs (smooth circles instead of blocky squares)
      particles.forEach((p, idx) => {
        const px = (p.x + elapsed * p.vx + W) % W;
        const py = (p.y + elapsed * p.vy + H * 10) % H;
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(elapsed * 5 + p.phase);
        ctx.fillStyle =
          idx % 3 === 0 ? '#ffffff' : idx % 2 === 0 ? accentColor : rMeta.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Secret 0.05% Prismatic Lightning Crackle!
      if (entry.rarity === 'secret') {
        ctx.strokeStyle = '#67fff0';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(elapsed * 18);
        for (let l = 0; l < 3; l += 1) {
          const ly = 130 + l * 180;
          ctx.beginPath();
          ctx.moveTo(0, ly);
          ctx.lineTo(cx - 40, ly + Math.sin(elapsed * 14 + l) * 28);
          ctx.lineTo(cx + 50, ly - Math.cos(elapsed * 14 + l) * 26);
          ctx.lineTo(W, ly);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [beat, accentColor, rMeta, entry.rarity]);

  const handleStageTap = () => {
    if (beat !== 'grand_reveal') {
      sound8bit.playCrystalShatter(entry.rarity);
      setBeat('grand_reveal');
    } else {
      sound8bit.playClick();
      onNext();
    }
  };

  const starCount =
    entry.rarity === 'secret' ? 7 : entry.rarity === 'mythic' ? 6 : 5;
  const rarityHeadline =
    entry.rarity === 'secret'
      ? '✦ SECRET 0.05% AWAKENING!! ✦'
      : entry.rarity === 'mythic'
        ? '★ MYTHIC ARRIVAL!! ★'
        : '★ LEGENDARY ARRIVAL! ★';

  const equippedHero =
    hero?.signatureWeaponId
      ? { ...emptySlotRecord(), weapon: hero.signatureWeaponId }
      : emptySlotRecord();

  return (
    <div
      className="gacha-cutscene-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="คัตซีนเปิดตัวรางวัลระดับหายาก"
      onClick={handleStageTap}
    >
      <canvas
        ref={canvasRef}
        width={960}
        height={1280}
        className="gacha-cutscene-canvas"
        aria-hidden="true"
      />

      {/* Cinema Letterbox Bars */}
      <div className="e7-letterbox e7-letterbox-top" />
      <div className="e7-letterbox e7-letterbox-bottom" />

      {/* Top HUD: Counter & Skip Button */}
      <div className="cutscene-top-bar" onClick={(e) => e.stopPropagation()}>
        <span className="cutscene-counter-pill" style={{ borderColor: rMeta.border, color: rMeta.color }}>
          CUTSCENE {index + 1}/{total}
        </span>
        <button
          type="button"
          className="mini-text-btn"
          onClick={() => {
            sound8bit.playClick();
            onSkipAll();
          }}
        >
          ข้ามคัตซีน ≫
        </button>
      </div>

      {/* BEAT 1: SILHOUETTE + DRAMATIC CATCHPHRASE */}
      {beat === 'silhouette' && (
        <div className="cutscene-stage-center cutscene-fade-in">
          <div
            className="cutscene-rarity-tag"
            style={{ color: rMeta.color, borderColor: rMeta.border }}
          >
            {rarityHeadline}
          </div>

          <div
            className="cutscene-silhouette-wrap"
            style={{ filter: `brightness(0) drop-shadow(0 0 22px ${accentColor})` }}
          >
            {hero ? (
              <HeroPreviewCanvas
                heroId={hero.id}
                visualTier={entry.rarity === 'secret' ? 3 : 2}
                equipped={equippedHero}
                size={128}
                transparentBg
              />
            ) : (
              item && <GearIconCanvas item={item} size={136} visualTier={3} />
            )}
          </div>

          <p className="cutscene-quote-drama" style={{ color: rMeta.color }}>
            "
            {hero
              ? hero.ultCatchphrase
              : item?.signatureBonus
                ? `ศาสตราประจำตัว "${item.signatureBonus.title}" กำลังตื่นขึ้น...`
                : `พลังแห่งศาสตราตำนาน ${rMeta.label} กำลังจุติ!`}
            "
          </p>
        </div>
      )}

      {/* BEAT 2: BLINDING FLASH + DIAGONAL ANIME EYE/WEAPON SLASH */}
      {beat === 'eye_slash' && (
        <>
          <div className="cutscene-white-flash" />
          <div
            className={`e7-diagonal-band ${entry.rarity === 'secret' ? 'secret-glow-card' : ''}`}
            style={{
              borderColor: accentColor,
              background: `linear-gradient(120deg, #0b071a 0%, ${accentColor}66 50%, #120b29 100%)`,
            }}
          >
            <div className="e7-speedlines-layer" />
            <div className="e7-cutin-inner" style={{ justifyContent: 'center' }}>
              {hero ? (
                <div className="e7-face-closeup" style={{ borderColor: accentColor }}>
                  <HeroPortraitCanvas
                    heroId={hero.id}
                    visualTier={entry.rarity === 'secret' ? 3 : 2}
                    equipped={equippedHero}
                    size={128}
                    mode="bust"
                    className="e7-face-canvas"
                  />
                  <div className="e7-eye-glint" style={{ backgroundColor: accentColor }} />
                </div>
              ) : (
                item && (
                  <div className="e7-face-closeup" style={{ borderColor: accentColor, padding: 10 }}>
                    <GearIconCanvas item={item} size={96} visualTier={3} />
                  </div>
                )
              )}
              <div className="e7-cutin-copy">
                <span className="cutscene-slash-sub" style={{ color: rMeta.color }}>
                  {rarityHeadline}
                </span>
                <h2 className="e7-skill-calligraphy" style={{ color: '#ffffff' }}>
                  {hero ? hero.name : item?.name}
                </h2>
                <small style={{ color: '#ffe99e' }}>
                  {hero ? hero.title : item ? SLOT_META[item.slot].label : ''}
                </small>
              </div>
            </div>
          </div>
        </>
      )}

      {/* BEAT 3: GRAND GLORIOUS FULL SPLASH REVEAL! */}
      {beat === 'grand_reveal' && (
        <div
          className={`cutscene-grand-card ${
            entry.rarity === 'secret'
              ? 'secret-glow-card'
              : entry.rarity === 'mythic'
                ? 'mythic-glow-card'
                : ''
          }`}
          style={{ borderColor: rMeta.border }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="cutscene-stars-row" style={{ color: rMeta.color }}>
            {'★'.repeat(starCount)}
          </div>

          <div className="reveal-badges" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
              {rMeta.label}
            </span>
            {(hero?.pool === 'limited' || item?.pool === 'limited') && (
              <span className="mini-pool-tag pool-lim">LIMITED หน้าตู้</span>
            )}
            {(hero?.pool === 'secret' || item?.pool === 'secret') && (
              <span className="mini-pool-tag pool-sec">ตัวลับ 0.05%!!</span>
            )}
            {hero && (
              <span className="slot-pill">
                {ELEMENT_META[hero.element].label} · {ROLE_META[hero.role].label}
              </span>
            )}
            {item && <span className="slot-pill">{SLOT_META[item.slot].label}</span>}
          </div>

          <div className="cutscene-hero-showcase">
            {hero ? (
              <>
                <HeroPortraitCanvas
                  heroId={hero.id}
                  visualTier={entry.rarity === 'secret' ? 3 : 2}
                  equipped={equippedHero}
                  size={64}
                  mode="bust"
                  borderColor={rMeta.border}
                />
                <HeroPreviewCanvas
                  heroId={hero.id}
                  visualTier={entry.rarity === 'secret' ? 3 : 2}
                  equipped={equippedHero}
                  size={128}
                  transparentBg
                />
              </>
            ) : (
              item && (
                <div className="reveal-sprite-box" style={{ padding: 14 }}>
                  <GearIconCanvas item={item} size={116} visualTier={3} />
                </div>
              )
            )}
          </div>

          <h2 className="cutscene-grand-name">{hero ? hero.name : item?.name}</h2>
          <div className="cutscene-grand-title" style={{ color: rMeta.color }}>
            {hero ? hero.title : item?.description}
          </div>

          {hero && sigWeapon && (
            <div className="signature-passive-pill">
              ✦ อาวุธประจำตัวคู่กัน: <strong>{sigWeapon.name}</strong>
            </div>
          )}
          {item && item.signatureBonus && (
            <div className="signature-passive-pill">
              ✦ อาวุธประจำตัว {item.signatureHeroId ? HERO_MAP[item.signatureHeroId]?.name : ''}:{' '}
              <strong>{item.signatureBonus.title}</strong> ({item.signatureBonus.desc})
            </div>
          )}

          <div className={`outcome-banner ${entry.isNew ? 'outcome-new' : 'outcome-upgrade'}`}>
            {entry.isNew
              ? hero
                ? '✦ ฮีโร่ใหม่เข้าร่วมทีมแล้ว! ✦'
                : '✦ อุปกรณ์ใหม่พร้อมสุ่มค่ารองติดตัว! ✦'
              : hero
                ? 'ได้ตัวซ้ำ! รับ +1 เศษปลุกพลัง (อัปดาวเปลี่ยนร่าง ★)'
                : 'ได้ใบซ้ำ +1! นำไปหลอมอัปขั้นเปลี่ยนหน้าตาที่โรงตีเหล็ก'}
          </div>

          <button
            type="button"
            className="pixel-btn pixel-btn-primary full-width-btn"
            onClick={() => {
              sound8bit.playClick();
              onNext();
            }}
          >
            {index < total - 1 ? 'ชมคัตซีนรางวัลใหญ่ถัดไป →' : 'ดำเนินการต่อ'}
          </button>
        </div>
      )}

      {beat !== 'grand_reveal' && (
        <small className="e7-skip-label">แตะหน้าจอเพื่อเปิดตัวทันที</small>
      )}
    </div>
  );
};
