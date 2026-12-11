import React, { useEffect, useRef } from 'react';
import { GEAR_MAP } from '../data/items';
import { drawHeroPaperDoll, drawMonsterSprite } from '../data/sprites';
import { resolveEncounterInfo } from '../data/zones';
import type { ActiveEncounter, GearSlot, HeroClass } from '../types/game';

export interface ArenaAttackEvent {
  id: number;
  damage: number;
  isCrit: boolean;
  monsterDefeated: boolean;
  wasBoss: boolean;
}

interface FloatingText {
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
  heroClass: HeroClass;
  encounter: ActiveEncounter;
  equipped: Record<GearSlot, string | null>;
  attackEvent: ArenaAttackEvent | null;
  onMonsterTap: () => { gainedCoin: boolean };
  fidgetCoinsLeft: number;
}

const LOGICAL_W = 360;
const LOGICAL_H = 192;

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({
  heroClass,
  encounter,
  equipped,
  attackEvent,
  onMonsterTap,
  fidgetCoinsLeft,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animStateRef = useRef({
    heroLunge: 0,
    monsterHitFlash: 0,
    monsterSquish: 0,
    screenShake: 0,
    slashTimer: 0,
    slashColor: '#fff5cc',
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    lastAttackId: 0,
  });

  const encounterInfo = resolveEncounterInfo(encounter.zoneIndex, encounter.stageIndex);

  useEffect(() => {
    if (!attackEvent || attackEvent.id === animStateRef.current.lastAttackId) return;
    animStateRef.current.lastAttackId = attackEvent.id;

    const anim = animStateRef.current;
    const wpn = equipped.weapon ? GEAR_MAP[equipped.weapon] : null;
    anim.slashColor = wpn?.palette.glow ?? wpn?.palette.primary ?? '#fff5cc';
    anim.heroLunge = 1;
    anim.monsterHitFlash = 1;
    anim.monsterSquish = 1;
    anim.slashTimer = 1;
    anim.screenShake = attackEvent.isCrit || attackEvent.wasBoss ? 1.1 : 0.45;

    const hitX = 252;
    const hitY = 104;

    anim.texts.push({
      text: attackEvent.isCrit ? `CRIT -${attackEvent.damage}!` : `-${attackEvent.damage}`,
      x: hitX,
      y: hitY - 18,
      vy: -34,
      life: 1.05,
      maxLife: 1.05,
      color: attackEvent.isCrit ? '#ffd166' : '#ffffff',
      big: attackEvent.isCrit,
    });

    const burstCount = attackEvent.monsterDefeated ? 30 : attackEvent.isCrit ? 20 : 12;
    const colors = attackEvent.isCrit
      ? ['#ffd166', '#ff4d8d', '#ffffff', anim.slashColor]
      : attackEvent.monsterDefeated
        ? ['#63f5b2', '#ffd166', '#5ec8ff', '#ff4d8d']
        : ['#ffffff', anim.slashColor, '#ffd166'];

    for (let i = 0; i < burstCount; i += 1) {
      const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
      const speed = 40 + Math.random() * 90;
      anim.particles.push({
        x: hitX + (Math.random() - 0.5) * 20,
        y: hitY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 26,
        size: Math.random() > 0.45 ? 4 : 3,
        color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.4,
        maxLife: 0.95,
      });
    }
  }, [attackEvent, equipped.weapon]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawBackground = (timeSec: number) => {
      const { theme } = encounterInfo.zoneDef;

      // Stepped sky bands
      ctx.fillStyle = theme.skyTop;
      ctx.fillRect(0, 0, LOGICAL_W, 46);
      ctx.fillStyle = theme.skyMid;
      ctx.fillRect(0, 46, LOGICAL_W, 48);
      ctx.fillStyle = theme.skyBottom;
      ctx.fillRect(0, 94, LOGICAL_W, 46);

      if (theme.decorType === 'forest') {
        // Giant pixel moon
        ctx.fillStyle = '#fff5cc';
        ctx.fillRect(284, 16, 26, 26);
        ctx.fillStyle = '#e6d39c';
        ctx.fillRect(290, 22, 6, 6);
        // Pine silhouettes
        ctx.fillStyle = '#0e1e29';
        for (let i = 0; i < 8; i += 1) {
          const tx = i * 48 + 4;
          ctx.fillRect(tx + 10, 96, 8, 44);
          ctx.fillRect(tx + 4, 80, 20, 20);
          ctx.fillRect(tx + 8, 66, 12, 16);
        }
        // Fireflies
        for (let i = 0; i < 9; i += 1) {
          const fx = ((i * 44 + timeSec * 11) % (LOGICAL_W - 10)) + 5;
          const fy = 40 + ((i * 21) % 80) + Math.sin(timeSec * 3 + i) * 5;
          ctx.fillStyle = i % 2 === 0 ? '#63f5b2' : '#ffe66d';
          ctx.globalAlpha = 0.4 + 0.6 * Math.sin(timeSec * 4 + i);
          ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        }
        ctx.globalAlpha = 1;
      } else if (theme.decorType === 'crystal') {
        // Hanging stalactites & glowing crystal spires
        ctx.fillStyle = '#0d091f';
        for (let i = 0; i < 10; i += 1) {
          const sx = i * 38 + 4;
          const h = 16 + (i % 3) * 10;
          ctx.fillRect(sx, 0, 12, h);
          ctx.fillRect(sx + 3, h, 6, 8);
        }
        for (const cx of [28, 160, 310]) {
          ctx.fillStyle = '#67e8f9';
          ctx.fillRect(cx + 4, 108, 8, 32);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(cx, 120, 5, 20);
          ctx.fillRect(cx + 12, 118, 5, 22);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx + 6, 112, 2, 7);
        }
      } else if (theme.decorType === 'volcano') {
        // Volcanic mountains + lava glow + rising embers
        ctx.fillStyle = '#2b0d14';
        ctx.fillRect(20, 82, 70, 58);
        ctx.fillRect(38, 62, 34, 24);
        ctx.fillRect(230, 74, 96, 66);
        ctx.fillRect(256, 52, 44, 24);
        // Lava vein
        ctx.fillStyle = '#ff5733';
        ctx.fillRect(274, 56, 6, 84);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(276, 56, 2, 84);
        // Rising embers
        for (let i = 0; i < 12; i += 1) {
          const ex = (i * 33 + Math.sin(timeSec * 2 + i) * 10 + LOGICAL_W) % LOGICAL_W;
          const ey = (140 - ((timeSec * 22 + i * 19) % 130));
          ctx.fillStyle = i % 2 === 0 ? '#ff7b3b' : '#ffe66d';
          ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
        }
      } else if (theme.decorType === 'celestial') {
        // Golden temple columns & drifting clouds
        ctx.fillStyle = '#2d3b70';
        for (const px of [36, 152, 290]) {
          ctx.fillRect(px, 54, 14, 86);
          ctx.fillRect(px - 4, 50, 22, 6);
        }
        for (let i = 0; i < 4; i += 1) {
          const cx = ((i * 98 + timeSec * 7) % (LOGICAL_W + 60)) - 40;
          ctx.fillStyle = 'rgba(255, 245, 204, 0.28)';
          ctx.fillRect(Math.round(cx), 28 + i * 18, 38, 8);
          ctx.fillRect(Math.round(cx) + 8, 22 + i * 18, 20, 6);
        }
      } else {
        // Abyssal cosmic rift + floating monoliths + glowing runes
        ctx.fillStyle = '#ff2e63';
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(timeSec * 3);
        ctx.fillRect(162, 16, 36, 98);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(176, 24, 8, 82);
        ctx.globalAlpha = 1;
        for (let i = 0; i < 12; i += 1) {
          const sx = (i * 31 + 9) % LOGICAL_W;
          const sy = 10 + ((i * 23) % 90);
          ctx.fillStyle = i % 2 === 0 ? '#ff4d8d' : '#c084fc';
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // Ground strip
      ctx.fillStyle = theme.groundTop;
      ctx.fillRect(0, 140, LOGICAL_W, 12);
      ctx.fillStyle = theme.groundBottom;
      ctx.fillRect(0, 152, LOGICAL_W, LOGICAL_H - 152);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      for (let gx = 0; gx < LOGICAL_W; gx += 18) {
        ctx.fillRect(gx, 142, 9, 4);
        ctx.fillRect(gx + 9, 158, 9, 4);
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;
      const anim = animStateRef.current;

      anim.heroLunge = Math.max(0, anim.heroLunge - dt * 3.8);
      anim.monsterHitFlash = Math.max(0, anim.monsterHitFlash - dt * 4.5);
      anim.monsterSquish = Math.max(0, anim.monsterSquish - dt * 5.2);
      anim.screenShake = Math.max(0, anim.screenShake - dt * 4.2);
      anim.slashTimer = Math.max(0, anim.slashTimer - dt * 5.2);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (anim.screenShake > 0) {
        const mag = anim.screenShake * 4.5;
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag * 2),
          Math.round((Math.random() - 0.5) * mag * 2)
        );
      }

      drawBackground(timeSec);

      // Hero position (24x24 scaled x3 = 72px tall!)
      const heroScale = 3;
      const heroBaseX = 68 + Math.round(Math.sin(anim.heroLunge * Math.PI) * 92);
      const heroBaseY = 82;

      ctx.fillStyle = 'rgba(8, 6, 16, 0.42)';
      ctx.fillRect(heroBaseX + 12, 147, 48, 7);

      const heroPose =
        anim.heroLunge > 0.25
          ? 'attack'
          : Math.floor(timeSec * 2.5) % 2 === 0
            ? 'idle0'
            : 'idle1';
      drawHeroPaperDoll(ctx, heroClass, equipped, heroBaseX, heroBaseY, heroScale, heroPose, timeSec);

      // Monster / Boss (28x28 scaled x3 for normal, x3.6 for boss!)
      const isBoss = encounterInfo.monster.isBoss;
      const mScale = isBoss ? 3.5 : 2.9;
      const mW = 28 * mScale;
      const mBaseX = isBoss ? 210 : 220;
      const mBaseY = isBoss ? 58 : 74;

      if (isBoss) {
        const pulse = 0.18 + 0.14 * Math.sin(timeSec * 4.5);
        ctx.fillStyle = `rgba(255, 77, 141, ${pulse})`;
        ctx.fillRect(mBaseX - 8, mBaseY - 10, mW + 16, mW + 14);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.strokeRect(mBaseX - 8, mBaseY - 10, mW + 16, mW + 14);
      }

      ctx.fillStyle = 'rgba(8, 6, 16, 0.45)';
      ctx.fillRect(mBaseX + 10, 147, mW - 20, 8);

      const squishY = Math.round(Math.sin(anim.monsterSquish * Math.PI) * 8);
      const hitJitterX = anim.monsterHitFlash > 0 ? Math.round((Math.random() - 0.5) * 7) : 0;

      drawMonsterSprite(
        ctx,
        encounterInfo.monster,
        mBaseX + hitJitterX,
        mBaseY + squishY,
        mScale,
        timeSec,
        anim.monsterHitFlash > 0.55
      );

      // Dramatic glowing weapon slash arc
      if (anim.slashTimer > 0) {
        ctx.strokeStyle = anim.slashColor;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(mBaseX + mW * 0.42, mBaseY + mW * 0.48, 36, -Math.PI * 0.72, Math.PI * 0.32);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mBaseX + mW * 0.42, mBaseY + mW * 0.48, 32, -Math.PI * 0.65, Math.PI * 0.25);
        ctx.stroke();
      }

      // Particles
      for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
        const p = anim.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          anim.particles.splice(i, 1);
          continue;
        }
        p.vy += 125 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Floating texts
      for (let i = anim.texts.length - 1; i >= 0; i -= 1) {
        const t = anim.texts[i];
        t.life -= dt;
        if (t.life <= 0) {
          anim.texts.splice(i, 1);
          continue;
        }
        t.y += t.vy * dt;
        ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.4);
        ctx.font = t.big ? 'bold 15px Silkscreen, monospace' : 'bold 12px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#100d1a';
        ctx.fillText(t.text, Math.round(t.x) + 2, Math.round(t.y) + 2);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [encounterInfo, equipped, heroClass]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const clickY = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    if (clickX >= 170) {
      const { gainedCoin } = onMonsterTap();
      const anim = animStateRef.current;
      anim.monsterSquish = 0.85;
      anim.texts.push({
        text: gainedCoin ? '+1G' : 'BOOP!',
        x: Math.min(320, Math.max(200, clickX)),
        y: Math.min(130, Math.max(40, clickY)),
        vy: -28,
        life: 0.7,
        maxLife: 0.7,
        color: gainedCoin ? '#ffd166' : '#a8e6ff',
      });
      for (let i = 0; i < 6; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        anim.particles.push({
          x: clickX,
          y: clickY,
          vx: Math.cos(angle) * 38,
          vy: Math.sin(angle) * 38 - 18,
          size: 3,
          color: gainedCoin ? '#ffd166' : '#ffffff',
          life: 0.4,
          maxLife: 0.4,
        });
      }
    }
  };

  const hpPct = Math.max(0, Math.min(100, (encounter.currentHp / encounter.maxHp) * 100));

  return (
    <div className="arena-shell">
      <div className="arena-hud">
        <div className="arena-stage-row">
          <span className="pixel-badge stage-badge">STAGE {encounterInfo.stageCode}</span>
          <span className="zone-title">{encounterInfo.displayZoneName}</span>
          {encounterInfo.monster.isBoss && <span className="pixel-badge boss-badge">BOSS</span>}
        </div>
        <div className="hp-row">
          <span className="monster-name">
            {encounterInfo.displayMonsterName}{' '}
            <small className="monster-sub-title">({encounterInfo.monster.title})</small>
          </span>
          <span className="hp-numbers">
            HP {encounter.currentHp}/{encounter.maxHp}
          </span>
        </div>
        <div
          className="hp-bar-track"
          role="progressbar"
          aria-valuenow={encounter.currentHp}
          aria-valuemax={encounter.maxHp}
        >
          <div
            className={`hp-bar-fill ${encounterInfo.monster.isBoss ? 'hp-bar-boss' : ''}`}
            style={{ width: `${hpPct}%` }}
          />
        </div>
      </div>

      <div className="arena-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          className="arena-canvas"
          onClick={handleCanvasClick}
          aria-label="ฉากผจญภัย Pixel Art แตะตัวมอนสเตอร์เพื่อเล่นแก้เหงามือ"
        />
        <span className="fidget-hint">
          {fidgetCoinsLeft > 0
            ? `แตะมอนแก้เหงามือรับเหรียญได้ (เหลือ ${fidgetCoinsLeft} เหรียญในรอบนี้)`
            : 'แตะมอนเล่นได้ตลอด! ทำเควสต์เพื่อรีเซ็ตเหรียญแตะ + รับเพชรกาชา'}
        </span>
      </div>
    </div>
  );
};
