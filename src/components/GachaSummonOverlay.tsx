import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sound8bit } from '../audio/sound8bit';
import { ELEMENT_META, HERO_MAP, ROLE_META } from '../data/heroes';
import { RARITY_META, RARITY_ORDER, SLOT_META } from '../data/items';
import { emptySlotRecord } from '../engine/gameEngine';
import type { GachaPullEntry, GachaPullResult, Rarity } from '../types/game';
import { GearIconCanvas, HeroPortraitCanvas, HeroPreviewCanvas } from './PixelPreviews';
import { GachaRareCutscene } from './GachaRareCutscene';

interface GachaSummonOverlayProps {
  result: GachaPullResult;
  onGoToPartyOrForge: (target: 'party' | 'forge') => void;
  onClose: () => void;
}

interface StageStep {
  rarity: Rarity;
  label: string;
  sub: string;
  durationMs: number;
  isFakeOut: boolean;
}

function buildEscalationSequence(target: Rarity): StageStep[] {
  // Multi-stage suspenseful Fake-Out escalation! Always starts mysterious blue so player gets surprised!
  if (target === 'secret') {
    return [
      { rarity: 'rare', label: 'กำลังอัญเชิญ...', sub: 'ดาวตกกำลังพุ่งลงสู่แท่นบูชา', durationMs: 650, isFakeOut: false },
      { rarity: 'legendary', label: 'แสงทองปะทุ!!', sub: 'พลังระดับตำนานกำลังตื่นขึ้น!', durationMs: 650, isFakeOut: true },
      { rarity: 'mythic', label: 'คลื่นเทพเจ้า!!', sub: 'ผลึกกำลังแตกออก... เดี๋ยวก่อน!!', durationMs: 700, isFakeOut: true },
      { rarity: 'secret', label: '✦ SECRET 0.05% ✦', sub: 'มิติแตกสลาย!! พบตัวลับสุดยอดในตำนาน!!', durationMs: 850, isFakeOut: true },
    ];
  }
  if (target === 'mythic') {
    return [
      { rarity: 'rare', label: 'กำลังอัญเชิญ...', sub: 'ดาวตกกำลังพุ่งลงสู่แท่นบูชา', durationMs: 650, isFakeOut: false },
      { rarity: 'epic', label: 'แสงม่วงสว่างวาบ!', sub: 'ผลึกเริ่มสั่นสะเทือนอย่างรุนแรง...', durationMs: 600, isFakeOut: true },
      { rarity: 'legendary', label: 'แสงทองระเบิด!!', sub: 'พลังทะลุขีดจำกัด!!', durationMs: 600, isFakeOut: true },
      { rarity: 'mythic', label: '★ MYTHIC AWAKENED!! ★', sub: 'เทพเจ้าจุติลงสู่สนามแล้ว!!', durationMs: 780, isFakeOut: true },
    ];
  }
  if (target === 'legendary') {
    return [
      { rarity: 'rare', label: 'กำลังอัญเชิญ...', sub: 'ดาวตกกำลังพุ่งลงสู่แท่นบูชา', durationMs: 650, isFakeOut: false },
      { rarity: 'epic', label: 'แสงม่วงสว่างวาบ!', sub: 'ผลึกเริ่มร้าว... แสงกำลังเปลี่ยนสี!!', durationMs: 650, isFakeOut: true },
      { rarity: 'legendary', label: '★ LEGENDARY!! ★', sub: 'รัศมีสีทองสาดส่องทั่วฟ้า!', durationMs: 720, isFakeOut: true },
    ];
  }
  if (target === 'epic') {
    return [
      { rarity: 'rare', label: 'กำลังอัญเชิญ...', sub: 'ดาวตกกำลังพุ่งลงสู่แท่นบูชา', durationMs: 650, isFakeOut: false },
      { rarity: 'epic', label: 'EPIC SURGE!', sub: 'ผลึกเปลี่ยนเป็นสีม่วงเรืองแสง!', durationMs: 650, isFakeOut: true },
    ];
  }
  return [
    { rarity: target, label: 'กำลังอัญเชิญ...', sub: 'แตะเพื่อเร่งเปิดผลึก!', durationMs: 920, isFakeOut: false },
  ];
}

export const GachaSummonOverlay: React.FC<GachaSummonOverlayProps> = ({
  result,
  onGoToPartyOrForge,
  onClose,
}) => {
  const sequence = useMemo(
    () => buildEscalationSequence(result.highestRarity),
    [result.highestRarity]
  );

  // High-rarity Cutscene entries (Legendary / Mythic / Secret 0.05% on BOTH 1x and 10x pulls!)
  const cutsceneEntries = useMemo(() => {
    return result.entries.filter(
      (e) => e.rarity === 'secret' || e.rarity === 'mythic' || e.rarity === 'legendary'
    );
  }, [result.entries]);

  const [phase, setPhase] = useState<'portal' | 'flash' | 'cutscene' | 'revealed'>('portal');
  const [stepIdx, setStepIdx] = useState(0);
  const [cutsceneIdx, setCutsceneIdx] = useState(0);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentStep = sequence[Math.min(stepIdx, sequence.length - 1)];
  const currentMeta = RARITY_META[currentStep.rarity];

  // Reset when a new pull arrives
  useEffect(() => {
    setPhase('portal');
    setStepIdx(0);
    setCutsceneIdx(0);
    setFlippedIndices(result.entries.length === 1 ? [0] : []);
    sound8bit.playSummonCharge();
  }, [result]);

  // Advance multi-stage Fake-Out escalation timeline automatically!
  useEffect(() => {
    if (phase !== 'portal') return;
    const step = sequence[stepIdx];
    if (!step) return;

    if (stepIdx > 0 && step.isFakeOut) {
      sound8bit.playGachaUpgradeCrack(step.rarity);
    }

    const timer = window.setTimeout(() => {
      if (stepIdx < sequence.length - 1) {
        setStepIdx((prev) => prev + 1);
      } else {
        // Shatter Flash!
        sound8bit.playCrystalShatter(result.highestRarity);
        setPhase('flash');
      }
    }, step.durationMs);

    return () => window.clearTimeout(timer);
  }, [phase, stepIdx, sequence, result.highestRarity]);

  // Brief blinding shatter flash -> Dramatic Full-Screen Cutscene (if Legendary/Mythic/Secret!) or Revealed!
  useEffect(() => {
    if (phase !== 'flash') return;
    const t = window.setTimeout(() => {
      if (cutsceneEntries.length > 0) {
        setCutsceneIdx(0);
        setPhase('cutscene');
      } else {
        setPhase('revealed');
      }
    }, 340);
    return () => window.clearTimeout(t);
  }, [phase, cutsceneEntries.length]);

  // Live HTML5 Canvas Summoning Comet, Rotating Magic Circles & Cracking Crystal!
  useEffect(() => {
    if (phase !== 'portal' && phase !== 'flash') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 340;
    const H = 340;
    const cx = W / 2;
    const cy = H / 2;

    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73) % W),
      y: ((i * 137) % H),
      speed: 25 + (i % 5) * 18,
      size: i % 4 === 0 ? 3 : 2,
    }));

    const sparks = Array.from({ length: 28 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 28,
      dist: 24 + (i % 6) * 18,
      speed: 1.4 + (i % 4) * 0.65,
      size: i % 3 === 0 ? 4 : 2.5,
    }));

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const tierPower = RARITY_ORDER[currentStep.rarity];
      const color = currentMeta.border;
      const hiColor = currentMeta.color;

      ctx.clearRect(0, 0, W, H);

      // Deep space background with radial glow
      const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 170);
      bgGrad.addColorStop(0, `${color}55`);
      bgGrad.addColorStop(0.55, `${color}18`);
      bgGrad.addColorStop(1, 'rgba(6, 4, 16, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Rushing starfield streaks
      stars.forEach((st) => {
        const sy = (st.y + elapsed * st.speed * (1 + tierPower * 0.4)) % H;
        ctx.fillStyle = tierPower >= 6 ? '#67fff0' : tierPower >= 5 ? '#ffd166' : '#cbd5e1';
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(elapsed * 6 + st.x);
        ctx.fillRect(st.x, sy, st.size, st.size + tierPower * 2);
      });
      ctx.globalAlpha = 1;

      // Rotating God-Rays behind crystal
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsed * (0.45 + tierPower * 0.25));
      const rayCount = 6 + tierPower * 2;
      for (let i = 0; i < rayCount; i += 1) {
        const a = (Math.PI * 2 * i) / rayCount;
        ctx.fillStyle = i % 2 === 0 ? `${color}38` : `${hiColor}26`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 165, a, a + 0.15);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Twin Counter-Rotating Summoning Rune Rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 74 + Math.sin(elapsed * 8) * 3, elapsed * 2, elapsed * 2 + Math.PI * 1.55);
      ctx.stroke();

      ctx.strokeStyle = hiColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 96, -elapsed * 1.6, -elapsed * 1.6 + Math.PI * 1.3);
      ctx.stroke();
      ctx.restore();

      // Converging Energy Orbs / Sparks
      sparks.forEach((sp, i) => {
        const a = sp.angle + elapsed * sp.speed;
        const r =
          phase === 'flash'
            ? sp.dist + elapsed * 260
            : Math.max(14, 128 - ((elapsed * 95 + i * 19) % 115));
        const sx = cx + Math.cos(a) * r;
        const sy = cy + Math.sin(a) * r;
        ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? hiColor : color;
        ctx.fillRect(Math.round(sx), Math.round(sy), sp.size, sp.size);
      });

      // Shaking / Cracking Central Summoning Crystal!
      const shakeMag = phase === 'flash' ? 0 : 1.5 + tierPower * 1.4;
      const sx = cx + (Math.random() - 0.5) * shakeMag * 2;
      const sy = cy + (Math.random() - 0.5) * shakeMag * 2;
      const scalePulse = 1 + Math.sin(elapsed * (10 + tierPower * 3)) * 0.08;

      if (phase === 'portal') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(scalePulse, scalePulse);

        // Outer crystal diamond
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -48);
        ctx.lineTo(32, 0);
        ctx.lineTo(0, 48);
        ctx.lineTo(-32, 0);
        ctx.closePath();
        ctx.fill();

        // Inner bright facet
        ctx.fillStyle = hiColor;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 34);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.fill();

        // Pure white core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(8, 0);
        ctx.lineTo(0, 16);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();

        // Glowing Cracks appear as rarity escalates!
        if (stepIdx >= 1 || tierPower >= 3) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-22, -10);
          ctx.lineTo(-4, -2);
          ctx.lineTo(8, -18);
          ctx.moveTo(18, 12);
          ctx.lineTo(2, 4);
          ctx.lineTo(-10, 22);
          ctx.stroke();
        }

        // Secret 0.05% Prismatic Lightning Arcs!
        if (currentStep.rarity === 'secret') {
          ctx.strokeStyle = '#00f5d4';
          ctx.lineWidth = 3;
          for (let b = 0; b < 4; b += 1) {
            const ba = elapsed * 5 + (Math.PI / 2) * b;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ba) * 58, Math.sin(ba) * 58);
            ctx.lineTo(Math.cos(ba + 0.35) * 98, Math.sin(ba + 0.35) * 98);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else {
        // Blinding Shatter Starburst Flash!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(0, 0, W, H);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [phase, stepIdx, currentStep, currentMeta]);

  const handleSkipAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound8bit.playGachaReveal(result.highestRarity);
    setFlippedIndices(result.entries.map((_, i) => i));
    setPhase('revealed');
  };

  const handleTapPortal = () => {
    if (phase !== 'portal') return;
    if (stepIdx < sequence.length - 1) {
      setStepIdx((prev) => prev + 1);
    } else {
      sound8bit.playCrystalShatter(result.highestRarity);
      setPhase('flash');
    }
  };

  const handleFlipCard = (idx: number, rarity: Rarity) => {
    if (flippedIndices.includes(idx)) return;
    sound8bit.playCardFlip(rarity);
    setFlippedIndices((prev) => [...prev, idx]);
  };

  const handleRevealAllTen = () => {
    sound8bit.playGachaReveal(result.highestRarity);
    result.entries.forEach((entry, idx) => {
      if (!flippedIndices.includes(idx)) {
        window.setTimeout(() => {
          setFlippedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
          if (idx === result.entries.length - 1 || RARITY_ORDER[entry.rarity] >= 4) {
            sound8bit.playCardFlip(entry.rarity);
          }
        }, idx * 55);
      }
    });
  };

  const topRarityMeta = RARITY_META[result.highestRarity];
  const isSingle = result.entries.length === 1;
  const singleEntry = result.entries[0];
  const newCount = result.entries.filter((e) => e.isNew).length;
  const dupCount = result.entries.length - newCount;
  const allFlipped = flippedIndices.length >= result.entries.length;

  const renderSpotlightCard = (entry: GachaPullEntry) => {
    const rMeta = RARITY_META[entry.rarity];
    if (entry.kind === 'hero' && entry.hero) {
      const h = entry.hero;
      return (
        <div
          className={`reveal-card gacha-spotlight-pop ${
            h.rarity === 'secret'
              ? 'secret-glow-card'
              : h.rarity === 'mythic'
                ? 'mythic-glow-card'
                : ''
          }`}
          style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
        >
          <div className="reveal-badges">
            <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
              {rMeta.label}
            </span>
            {h.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
            {h.pool === 'secret' && <span className="mini-pool-tag pool-sec">ตัวลับ 0.05%</span>}
            <span className="slot-pill">
              {ELEMENT_META[h.element].label} · {ROLE_META[h.role].label}
            </span>
          </div>
          <div className="gacha-hero-duo">
            <HeroPortraitCanvas heroId={h.id} visualTier={h.rarity === 'secret' ? 3 : 2} size={84} borderColor={rMeta.border} />
            <HeroPreviewCanvas
              heroId={h.id}
              visualTier={h.rarity === 'secret' ? 3 : h.rarity === 'mythic' ? 2 : 0}
              equipped={
                h.signatureWeaponId
                  ? { ...emptySlotRecord(), weapon: h.signatureWeaponId }
                  : emptySlotRecord()
              }
              size={112}
            />
          </div>
          <h3 className="reveal-item-name">
            {h.name} — {h.title}
          </h3>
          {h.ultCatchphrase && <p className="ult-catchphrase">"{h.ultCatchphrase}"</p>}
          <div className={`outcome-banner ${entry.isNew ? 'outcome-new' : 'outcome-upgrade'}`}>
            {entry.isNew
              ? 'ฮีโร่ใหม่! จัดเข้าทีม 3 ตัวได้ที่แท็บฮีโร่'
              : 'ได้ฮีโร่ซ้ำ! รับ +1 เศษปลุกพลัง (อัปดาวเปลี่ยนหน้าตา ★)'}
          </div>
          <p className="reveal-desc">{h.description}</p>
        </div>
      );
    }
    const item = entry.item!;
    return (
      <div
        className={`reveal-card gacha-spotlight-pop ${
          item.rarity === 'secret'
            ? 'secret-glow-card'
            : item.rarity === 'mythic'
              ? 'mythic-glow-card'
              : ''
        }`}
        style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
      >
        <div className="reveal-badges">
          <span className="rarity-pill" style={{ color: rMeta.color, borderColor: rMeta.border }}>
            {rMeta.label}
          </span>
          {item.pool === 'limited' && <span className="mini-pool-tag pool-lim">LIMITED</span>}
          {item.pool === 'secret' && <span className="mini-pool-tag pool-sec">ลับ 0.05%</span>}
          <span className="slot-pill">{SLOT_META[item.slot].label}</span>
        </div>
        <div className="reveal-sprite-box">
          <GearIconCanvas item={item} size={92} visualTier={item.rarity === 'secret' ? 3 : 2} />
        </div>
        <h3 className="reveal-item-name">{item.name}</h3>
        {item.signatureBonus && (
          <div className="outcome-banner outcome-upgrade">
            ✦ อาวุธประจำตัว {item.signatureHeroId ? HERO_MAP[item.signatureHeroId]?.name : ''}: {item.signatureBonus.title}
          </div>
        )}
        <div className={`outcome-banner ${entry.isNew ? 'outcome-new' : 'outcome-upgrade'}`}>
          {entry.isNew
            ? 'อุปกรณ์ใหม่พร้อมสุ่มค่ารองติดตัว! นำไปตีบวก +15 ได้ทันที'
            : 'ได้ใบซ้ำ +1! นำไปหลอมอัปขั้นเปลี่ยนหน้าตาที่โรงตีเหล็ก'}
        </div>
        <p className="reveal-desc">{item.description}</p>
      </div>
    );
  };

  return (
    <div
      className="modal-backdrop summon-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="ผลการอัญเชิญกาชา"
      onClick={phase === 'portal' ? handleTapPortal : undefined}
    >
      {/* Top-Right Skip Button during portal animation */}
      {(phase === 'portal' || phase === 'flash') && (
        <button type="button" className="gacha-skip-btn" onClick={handleSkipAll}>
          ข้ามแอนิเมชัน ≫
        </button>
      )}

      {/* STAGE 1 & 2: INTERACTIVE CANVAS PORTAL + FAKE-OUT CRYSTAL ESCALATION */}
      {(phase === 'portal' || phase === 'flash') && (
        <div
          className={`summon-portal-stage ${
            currentStep.isFakeOut ? 'gacha-upgrade-shake' : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            width={340}
            height={340}
            className="gacha-portal-canvas"
            aria-hidden="true"
          />

          <div
            className={`gacha-stage-banner ${
              currentStep.rarity === 'secret' ? 'secret-glow-card' : ''
            }`}
            style={{ borderColor: currentMeta.border, backgroundColor: currentMeta.bg }}
          >
            <strong style={{ color: currentMeta.color }}>{currentStep.label}</strong>
            <small>{currentStep.sub}</small>
          </div>

          <p className="summon-skip-hint">
            {stepIdx < sequence.length - 1
              ? 'แตะหน้าจอเพื่อเร่งแตกผลึก!'
              : 'แตะเพื่อระเบิดผลึกอัญเชิญทันที!'}
          </p>
        </div>
      )}

      {/* STAGE 2.5: FULL-SCREEN ANIME CUTSCENE FOR LEGENDARY / MYTHIC / SECRET (0.05%)! */}
      {phase === 'cutscene' && cutsceneEntries[cutsceneIdx] && (
        <GachaRareCutscene
          entry={cutsceneEntries[cutsceneIdx]}
          index={cutsceneIdx}
          total={cutsceneEntries.length}
          onNext={() => {
            if (cutsceneIdx < cutsceneEntries.length - 1) {
              setCutsceneIdx((i) => i + 1);
            } else {
              setPhase('revealed');
            }
          }}
          onSkipAll={() => {
            setFlippedIndices(result.entries.map((_, i) => i));
            setPhase('revealed');
          }}
        />
      )}

      {/* STAGE 3: FINAL REVEAL (1x SPOTLIGHT OR 10x INTERACTIVE CARD FLIP GRID!) */}
      {phase === 'revealed' && (
        <div
          className={`pixel-panel summon-result-modal ${isSingle ? 'summon-single-modal' : 'summon-ten-modal'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="summon-result-header">
            <span
              className="pixel-badge"
              style={{
                color: topRarityMeta.color,
                borderColor: topRarityMeta.border,
                backgroundColor: topRarityMeta.bg,
              }}
            >
              {result.kind === 'hero' ? 'อัญเชิญฮีโร่' : 'อัญเชิญอุปกรณ์'}{' '}
              {isSingle ? '1x' : '10x'} · สูงสุด: {topRarityMeta.label}
            </span>
            {!isSingle && (
              <p className="summon-summary-sub">
                {allFlipped
                  ? `ได้ใหม่ ${newCount} · ได้ซ้ำไว้ปลุกพลัง/อัปขั้น ${dupCount}`
                  : 'แตะการ์ดแต่ละใบเพื่อพลิกลุ้น หรือกดปุ่มเปิดทั้งหมด!'}
              </p>
            )}
          </div>

          {isSingle && singleEntry ? (
            renderSpotlightCard(singleEntry)
          ) : (
            <>
              {!allFlipped && (
                <button
                  type="button"
                  className="pixel-btn pixel-btn-primary full-width-btn"
                  onClick={handleRevealAllTen}
                >
                  เปิดการ์ดทั้งหมดพร้อมกัน ({flippedIndices.length}/10)
                </button>
              )}

              <div className="ten-pull-grid">
                {result.entries.map((entry, idx) => {
                  const rMeta = RARITY_META[entry.rarity];
                  const isFlipped = flippedIndices.includes(idx);
                  const isHigh = RARITY_ORDER[entry.rarity] >= 4;

                  if (!isFlipped) {
                    return (
                      <button
                        key={`back_${idx}`}
                        type="button"
                        className={`ten-card ten-card-back ${
                          entry.rarity === 'secret'
                            ? 'secret-glow-card card-pulse-high'
                            : isHigh
                              ? 'card-pulse-high'
                              : ''
                        }`}
                        style={{
                          borderColor: isHigh ? rMeta.border : '#5e5094',
                          background: isHigh
                            ? `radial-gradient(circle, ${rMeta.border}44 0%, #161029 75%)`
                            : 'linear-gradient(135deg, #21193b 0%, #130e24 100%)',
                        }}
                        onClick={() => handleFlipCard(idx, entry.rarity)}
                      >
                        <span
                          className="card-back-gem"
                          style={{
                            borderColor: isHigh ? rMeta.border : '#7b6cb8',
                            color: isHigh ? rMeta.color : '#c4b5fd',
                          }}
                        >
                          {entry.rarity === 'secret'
                            ? '✦'
                            : entry.rarity === 'mythic'
                              ? '★'
                              : '?'}
                        </span>
                        <small style={{ color: isHigh ? rMeta.color : '#b0a6d4', fontWeight: 800 }}>
                          {isHigh ? 'แสงพิเศษ! แตะเปิด' : 'แตะเพื่อพลิก'}
                        </small>
                      </button>
                    );
                  }

                  if (entry.kind === 'hero' && entry.hero) {
                    const h = entry.hero;
                    return (
                      <div
                        key={`${h.id}_${idx}`}
                        className={`ten-card card-flip-in ${
                          h.rarity === 'secret'
                            ? 'secret-glow-card'
                            : h.rarity === 'mythic'
                              ? 'mythic-glow-card'
                              : ''
                        }`}
                        style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                      >
                        <div className="ten-card-top">
                          <span style={{ color: rMeta.color }}>{rMeta.label}</span>
                          {entry.isNew ? (
                            <span className="badge-new">NEW</span>
                          ) : (
                            <span className="badge-up">+1 เศษ★</span>
                          )}
                        </div>
                        <HeroPortraitCanvas
                          heroId={h.id}
                          visualTier={h.rarity === 'secret' ? 3 : h.rarity === 'mythic' ? 2 : 0}
                          equipped={emptySlotRecord()}
                          size={56}
                          className="codex-portrait-canvas"
                          borderColor={rMeta.border}
                        />
                        <div className="ten-item-name">{h.name}</div>
                        <small className="ten-slot-label">{h.title}</small>
                      </div>
                    );
                  }
                  const item = entry.item!;
                  return (
                    <div
                      key={`${item.id}_${idx}`}
                      className={`ten-card card-flip-in ${
                        item.rarity === 'secret'
                          ? 'secret-glow-card'
                          : item.rarity === 'mythic'
                            ? 'mythic-glow-card'
                            : ''
                      }`}
                      style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                    >
                      <div className="ten-card-top">
                        <span style={{ color: rMeta.color }}>{rMeta.label}</span>
                        {entry.isNew ? (
                          <span className="badge-new">NEW</span>
                        ) : (
                          <span className="badge-up">+1 ใบซ้ำ</span>
                        )}
                      </div>
                      <GearIconCanvas item={item} size={44} />
                      <div className="ten-item-name">{item.name}</div>
                      <small className="ten-slot-label">{SLOT_META[item.slot].shortLabel}</small>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="gacha-reveal-actions">
            <button
              type="button"
              className="pixel-btn pixel-btn-success"
              onClick={() => onGoToPartyOrForge(result.kind === 'hero' ? 'party' : 'forge')}
            >
              {result.kind === 'hero'
                ? 'ไปจัดทีม / ปลุกพลังฮีโร่ทันที'
                : 'ไปโรงตีเหล็กตีบวก / หลอมอัปขั้น'}
            </button>
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={onClose}>
              ตกลง
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
