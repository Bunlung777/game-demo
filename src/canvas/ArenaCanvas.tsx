import React, { useEffect, useRef } from 'react';
import { drawHeroPaperDoll, drawMonsterSprite } from '../data/sprites';
import type { BattleState, PartyEquipment } from '../types/game';

interface FloatingPopup {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  big?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ArenaCanvasProps {
  battle: BattleState;
  partyEquipped: PartyEquipment;
  onSelectEnemy: (enemyId: string) => void;
}

const LOGICAL_W = 420;
const LOGICAL_H = 236;

// Clean 3v3 V-formation coordinates on the battlefield lower terrace
const ALLY_POS = [
  { x: 96, y: 126 }, // Knight (front)
  { x: 40, y: 108 }, // Mage (back-top)
  { x: 56, y: 150 }, // Assassin (mid-bottom)
];

const ENEMY_POS_SINGLE = [{ x: 266, y: 112 }];
const ENEMY_POS_TWO = [
  { x: 262, y: 106 },
  { x: 294, y: 146 },
];
const ENEMY_POS_THREE = [
  { x: 248, y: 100 },
  { x: 286, y: 122 }, // Center / Boss
  { x: 254, y: 152 },
];

function getEnemyPositions(count: number) {
  if (count <= 1) return ENEMY_POS_SINGLE;
  if (count === 2) return ENEMY_POS_TWO;
  return ENEMY_POS_THREE;
}

const bgImageCache = new Map<string, HTMLImageElement>();

function getBgImage(src: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  let img = bgImageCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    bgImageCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({
  battle,
  partyEquipped,
  onSelectEnemy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef({
    lastSeq: 0,
    actionTimer: 0,
    actorId: '',
    actorSide: 'ally' as 'ally' | 'enemy',
    vfxType: 'slash',
    accentColor: '#ffd166',
    targetIds: [] as string[],
    screenShake: 0,
    particles: [] as Particle[],
    popups: [] as FloatingPopup[],
  });

  const getUnitCenter = (unitId: string): { x: number; y: number } => {
    const aIdx = battle.allies.findIndex((a) => a.id === unitId);
    if (aIdx >= 0) {
      const p = ALLY_POS[aIdx] ?? ALLY_POS[0];
      return { x: p.x + 28, y: p.y + 30 };
    }
    const eIdx = battle.enemies.findIndex((e) => e.id === unitId);
    if (eIdx >= 0) {
      const positions = getEnemyPositions(battle.enemies.length);
      const p = positions[eIdx] ?? positions[0];
      return { x: p.x + 36, y: p.y + 30 };
    }
    return { x: 210, y: 120 };
  };

  // Trigger dramatic VFX on each turn-based action
  useEffect(() => {
    const act = battle.lastAction;
    if (!act || act.seq === animRef.current.lastSeq) return;
    animRef.current.lastSeq = act.seq;

    const anim = animRef.current;
    anim.actionTimer = 1.0;
    anim.actorId = act.actorId;
    anim.actorSide = act.actorSide;
    anim.vfxType = act.vfxType;
    anim.accentColor = act.accentColor;
    anim.targetIds = act.targetIds;

    const hasCrit = act.popups.some((p) => p.isCrit);
    const isBigVfx =
      act.vfxType === 'supernova' ||
      act.vfxType === 'judgment' ||
      act.vfxType === 'blade_dance' ||
      act.vfxType === 'enemy_aoe';
    anim.screenShake = hasCrit || isBigVfx ? 1.15 : 0.45;

    for (const pop of act.popups) {
      const center = getUnitCenter(pop.unitId);
      anim.popups.push({
        text: pop.text,
        x: center.x + (Math.random() - 0.5) * 14,
        y: center.y - 22,
        vy: -34,
        life: 1.05,
        maxLife: 1.05,
        color: pop.color,
        big: pop.isCrit,
      });

      const burstCount = isBigVfx ? 18 : 10;
      for (let i = 0; i < burstCount; i += 1) {
        const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
        const speed = 35 + Math.random() * 75;
        anim.particles.push({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          size: Math.random() > 0.45 ? 4 : 3,
          color: i % 2 === 0 ? act.accentColor : pop.color,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
        });
      }
    }
  }, [battle.lastAction]);

  // 60 FPS Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawHpBar = (
      x: number,
      y: number,
      w: number,
      hp: number,
      maxHp: number,
      shield: number,
      isAlly: boolean
    ) => {
      const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
      ctx.fillStyle = 'rgba(10, 8, 20, 0.85)';
      ctx.fillRect(x - 1, y - 1, w + 2, 7);
      ctx.fillStyle = isAlly ? '#36c982' : '#ff4d6d';
      ctx.fillRect(x, y, Math.round(w * ratio), 5);
      if (shield > 0) {
        const shRatio = Math.min(1, shield / Math.max(1, maxHp));
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(x, y, Math.round(w * shRatio), 2);
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;
      const anim = animRef.current;

      anim.actionTimer = Math.max(0, anim.actionTimer - dt * 2.5);
      anim.screenShake = Math.max(0, anim.screenShake - dt * 4.0);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (anim.screenShake > 0) {
        const mag = anim.screenShake * 4.5;
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag * 2),
          Math.round((Math.random() - 0.5) * mag * 2)
        );
      }

      // 1. High-Craft 16-bit Pixel Art Background Image
      const bgImg = getBgImage(battle.bgAsset);
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, LOGICAL_W, LOGICAL_H);
        // Subtle bottom vignette for ultra-crisp sprite readability
        const vig = ctx.createLinearGradient(0, LOGICAL_H * 0.45, 0, LOGICAL_H);
        vig.addColorStop(0, 'rgba(10, 8, 20, 0.02)');
        vig.addColorStop(1, 'rgba(10, 8, 20, 0.42)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, LOGICAL_H * 0.45, LOGICAL_W, LOGICAL_H * 0.55);
      } else {
        const fallback = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        fallback.addColorStop(0, '#141129');
        fallback.addColorStop(1, '#2a224d');
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // 2. Draw 3-Hero Party (Left Side)
      const heroScale = 1.9;
      battle.allies.forEach((ally, idx) => {
        if (!ally.heroClass) return;
        const pos = ALLY_POS[idx] ?? ALLY_POS[0];
        const isDead = ally.hp <= 0;
        const isActive = battle.phase === 'player_turn' && battle.activeAllyId === ally.id;
        const isActing = anim.actionTimer > 0 && anim.actorId === ally.id;
        const lungeX = isActing ? Math.round(Math.sin(anim.actionTimer * Math.PI) * 56) : 0;
        const drawX = pos.x + lungeX;
        const drawY = pos.y;

        // Active turn golden indicator ring beneath hero
        if (isActive && !isDead) {
          const pulse = 0.65 + 0.35 * Math.sin(timeSec * 6);
          ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(drawX + 8, drawY + 54, 44, 10);
        }

        // Shadow
        ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
        ctx.fillRect(drawX + 12, drawY + 57, 36, 6);

        ctx.save();
        if (isDead) ctx.globalAlpha = 0.28;
        const swingProg = isActing && anim.actionTimer > 0.15 ? 1 - anim.actionTimer : 0;
        const pose = isActing
          ? 'attack'
          : Math.floor(timeSec * 2.4 + idx) % 2 === 0
            ? 'idle0'
            : 'idle1';

        drawHeroPaperDoll(
          ctx,
          ally.heroClass,
          partyEquipped[ally.heroClass],
          drawX,
          drawY,
          heroScale,
          pose,
          timeSec + idx * 0.7,
          swingProg
        );
        ctx.restore();

        // Compact HP/Shield Bar under hero
        if (!isDead) {
          drawHpBar(drawX + 8, drawY + 64, 44, ally.hp, ally.maxHp, ally.shield, true);
        }
      });

      // 3. Draw Enemy Team (Right Side — Clickable to Select Target!)
      const enemyPositions = getEnemyPositions(battle.enemies.length);
      battle.enemies.forEach((enemy, idx) => {
        if (!enemy.monsterDef || enemy.hp <= 0) return;
        const pos = enemyPositions[idx] ?? enemyPositions[0];
        const isBoss = Boolean(enemy.isBoss);
        const isSelected = battle.selectedEnemyId === enemy.id;
        const isActing = anim.actionTimer > 0 && anim.actorId === enemy.id;
        const isHit =
          anim.actionTimer > 0.45 &&
          anim.actorSide === 'ally' &&
          anim.targetIds.includes(enemy.id);

        const lungeX = isActing ? -Math.round(Math.sin(anim.actionTimer * Math.PI) * 52) : 0;
        const jitterX = isHit ? Math.round((Math.random() - 0.5) * 7) : 0;

        const mScale = isBoss ? 1.85 : 1.75;
        const mLogical = isBoss ? 60 : 36;
        const mSize = mLogical * mScale;
        const drawX = pos.x + lungeX + jitterX - (isBoss ? 22 : 0);
        const drawY = pos.y - (isBoss ? 24 : 0);

        // Selected enemy pulsing target marker!
        if (isSelected && battle.phase === 'player_turn') {
          const pulse = 0.65 + 0.35 * Math.sin(timeSec * 7);
          ctx.strokeStyle = `rgba(255, 77, 109, ${pulse})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(drawX + 6, drawY + 4, mSize - 12, mSize - 6);
          // Target arrow above head
          const arrowY = drawY - 8 + Math.round(Math.sin(timeSec * 8) * 2);
          ctx.fillStyle = '#ff4d6d';
          ctx.beginPath();
          ctx.moveTo(drawX + mSize / 2, arrowY + 7);
          ctx.lineTo(drawX + mSize / 2 - 5, arrowY);
          ctx.lineTo(drawX + mSize / 2 + 5, arrowY);
          ctx.closePath();
          ctx.fill();
        }

        // Boss glow
        if (isBoss) {
          const grad = ctx.createRadialGradient(
            drawX + mSize / 2,
            drawY + mSize / 2,
            8,
            drawX + mSize / 2,
            drawY + mSize / 2,
            mSize * 0.65
          );
          grad.addColorStop(0, `${enemy.monsterDef.palette.accent}55`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(drawX - 18, drawY - 18, mSize + 36, mSize + 36);
        }

        // Ground shadow
        ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
        ctx.fillRect(drawX + 12, drawY + mSize - 8, mSize - 24, 7);

        drawMonsterSprite(ctx, enemy.monsterDef, drawX, drawY, mScale, timeSec + idx, isHit);

        // Enemy HP bar + Intent tag
        const barW = isBoss ? 68 : 48;
        const barX = Math.round(drawX + (mSize - barW) / 2);
        const barY = Math.round(drawY + mSize - 1);
        drawHpBar(barX, barY, barW, enemy.hp, enemy.maxHp, enemy.shield, false);

        if (enemy.intent) {
          ctx.font = 'bold 9px "Noto Sans Thai", sans-serif';
          ctx.textAlign = 'center';
          const tagColor =
            enemy.intent.type === 'aoe'
              ? '#ff4d8d'
              : enemy.intent.type === 'heavy'
                ? '#ffd166'
                : '#cbd5e1';
          ctx.fillStyle = 'rgba(12, 9, 22, 0.85)';
          ctx.fillRect(barX - 4, drawY - 12, barW + 8, 12);
          ctx.fillStyle = tagColor;
          ctx.fillText(enemy.intent.label, drawX + mSize / 2, drawY - 3);
        }
      });

      // 4. Spell & Slash VFX Overlays!
      if (anim.actionTimer > 0.2) {
        const alpha = Math.min(1, anim.actionTimer * 1.3);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (anim.vfxType === 'fire_rain' || anim.vfxType === 'supernova') {
          // Falling meteors / starburst across enemy side
          for (let i = 0; i < 6; i += 1) {
            const mx = 220 + i * 32;
            const my = (1 - anim.actionTimer) * 170 + (i % 2) * 20;
            ctx.fillStyle = anim.accentColor;
            ctx.fillRect(mx, my, 8, 16);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(mx + 2, my + 8, 4, 6);
          }
        } else if (anim.vfxType === 'heal' || anim.vfxType === 'shield' || anim.vfxType === 'buff') {
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            ctx.strokeStyle = anim.accentColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(c.x - 20, c.y - 24, 40, 48);
          }
        } else {
          // Glowing slash / pierce / blade_dance crescent on targets
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            ctx.strokeStyle = anim.accentColor;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 26, -Math.PI * 0.7, Math.PI * 0.3);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 23, -Math.PI * 0.65, Math.PI * 0.25);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 5. Particles
      for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
        const p = anim.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          anim.particles.splice(i, 1);
          continue;
        }
        p.vy += 120 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // 6. Floating Damage / Heal / Shield Popups
      for (let i = anim.popups.length - 1; i >= 0; i -= 1) {
        const t = anim.popups[i];
        t.life -= dt;
        if (t.life <= 0) {
          anim.popups.splice(i, 1);
          continue;
        }
        t.y += t.vy * dt;
        ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.4);
        ctx.font = t.big ? 'bold 14px Silkscreen, monospace' : 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0e0b1a';
        ctx.fillText(t.text, Math.round(t.x) + 1.5, Math.round(t.y) + 1.5);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [battle, partyEquipped]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (battle.phase !== 'player_turn') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const clickY = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    // Pick closest alive enemy on click
    const enemyPositions = getEnemyPositions(battle.enemies.length);
    let bestId: string | null = null;
    let bestDist = 75;
    battle.enemies.forEach((enemy, idx) => {
      if (enemy.hp <= 0) return;
      const pos = enemyPositions[idx] ?? enemyPositions[0];
      const cx = pos.x + 34;
      const cy = pos.y + 30;
      const d = Math.hypot(clickX - cx, clickY - cy);
      if (d < bestDist) {
        bestDist = d;
        bestId = enemy.id;
      }
    });
    if (bestId) onSelectEnemy(bestId);
  };

  return (
    <div className="arena-shell">
      <div className="arena-hud">
        <div className="arena-stage-row">
          <span className="pixel-badge stage-badge">TURN {battle.turnNumber}</span>
          <span className="zone-title">{battle.title}</span>
          <span
            className={`pixel-badge ${battle.phase === 'enemy_turn' ? 'boss-badge' : 'turn-ally-badge'}`}
          >
            {battle.phase === 'player_turn'
              ? 'เทิร์นทีมเรา'
              : battle.phase === 'enemy_turn'
                ? 'เทิร์นศัตรู!'
                : battle.phase === 'victory'
                  ? 'ชัยชนะ!'
                  : 'พ่ายแพ้'}
          </span>
        </div>
        <div className="battle-log-line">{battle.logs[0]}</div>
      </div>

      <div className="arena-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          className="arena-canvas"
          onClick={handleCanvasClick}
          aria-label="สนามต่อสู้ Turn-Based 3v3 แตะตัวศัตรูเพื่อเลือกเป้าหมาย"
        />
        <span className="fidget-hint">
          แตะตัวศัตรูบนฉากเพื่อเปลี่ยนเป้าหมาย · เลือกสกิลด้านล่างให้ฮีโร่ที่ถึงเทิร์น
        </span>
      </div>
    </div>
  );
};
