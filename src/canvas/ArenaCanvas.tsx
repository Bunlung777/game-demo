import React, { useEffect, useRef } from 'react';
import { GEAR_MAP } from '../data/items';
import { shadeColor } from '../data/pixelBuffer';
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

const LOGICAL_W = 420;
const LOGICAL_H = 224;
const GROUND_Y = 172;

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
    swingTimer: 0,
    monsterHitFlash: 0,
    monsterSquish: 0,
    screenShake: 0,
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
    anim.swingTimer = 1;
    anim.monsterHitFlash = 1;
    anim.monsterSquish = 1;
    anim.screenShake = attackEvent.isCrit || attackEvent.wasBoss ? 1.2 : 0.5;

    const hitX = 296;
    const hitY = 112;

    anim.texts.push({
      text: attackEvent.isCrit ? `CRIT -${attackEvent.damage}!` : `-${attackEvent.damage}`,
      x: hitX,
      y: hitY - 24,
      vy: -38,
      life: 1.1,
      maxLife: 1.1,
      color: attackEvent.isCrit ? '#ffd166' : '#ffffff',
      big: attackEvent.isCrit,
    });

    const burstCount = attackEvent.monsterDefeated ? 36 : attackEvent.isCrit ? 24 : 14;
    const colors = attackEvent.isCrit
      ? ['#ffd166', '#ff4d8d', '#ffffff', anim.slashColor]
      : attackEvent.monsterDefeated
        ? ['#63f5b2', '#ffd166', '#5ec8ff', '#ff4d8d']
        : ['#ffffff', anim.slashColor, '#ffd166'];

    for (let i = 0; i < burstCount; i += 1) {
      const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
      const speed = 45 + Math.random() * 105;
      anim.particles.push({
        x: hitX + (Math.random() - 0.5) * 26,
        y: hitY + (Math.random() - 0.5) * 26,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: Math.random() > 0.45 ? 4 : 3,
        color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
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

    const drawTiledGround = (topColor: string, bottomColor: string, accent: string) => {
      const tile = 14;
      const topHi = shadeColor(topColor, 0.25);
      const topSh = shadeColor(topColor, -0.3);
      const botHi = shadeColor(bottomColor, 0.18);
      const botSh = shadeColor(bottomColor, -0.35);

      // Base soil fill
      ctx.fillStyle = bottomColor;
      ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);

      // Individual Terraria-style 14x14 textured blocks!
      for (let gx = 0; gx < LOGICAL_W; gx += tile) {
        // Top turf/crust tile
        ctx.fillStyle = topColor;
        ctx.fillRect(gx, GROUND_Y, tile, 12);
        ctx.fillStyle = topHi;
        ctx.fillRect(gx + 1, GROUND_Y, tile - 2, 3);
        ctx.fillStyle = topSh;
        ctx.fillRect(gx, GROUND_Y + 9, tile, 3);
        // Jagged overhanging grass/crystal tufts
        const tuftH = ((gx / tile) % 3) * 2 + 2;
        ctx.fillStyle = topColor;
        ctx.fillRect(gx + 2, GROUND_Y + 11, 4, tuftH);
        ctx.fillRect(gx + 9, GROUND_Y + 11, 3, Math.max(2, tuftH - 1));

        // Sub-surface rock/dirt tiles (3 rows)
        for (let row = 0; row < 3; row += 1) {
          const ty = GROUND_Y + 12 + row * tile;
          const seed = (gx * 7 + row * 13) % 11;
          ctx.fillStyle = botSh;
          ctx.fillRect(gx, ty, tile, 1);
          ctx.fillRect(gx, ty, 1, tile);
          ctx.fillStyle = botHi;
          ctx.fillRect(gx + 3 + (seed % 5), ty + 3 + (seed % 4), 3, 2);
          ctx.fillStyle = botSh;
          ctx.fillRect(gx + 8 - (seed % 4), ty + 8, 3, 2);
          // Occasional glowing ore/gem speck in tile like Terraria underground!
          if (seed === 2 || seed === 9) {
            ctx.fillStyle = accent;
            ctx.fillRect(gx + 5, ty + 6, 3, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(gx + 5, ty + 6, 1, 1);
          }
        }
      }
    };

    const drawBackground = (timeSec: number) => {
      const { theme } = encounterInfo.zoneDef;

      // Multi-band Terraria twilight sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(0.55, theme.skyMid);
      skyGrad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, LOGICAL_W, GROUND_Y);

      // Distant parallax mountains
      ctx.fillStyle = shadeColor(theme.skyMid, -0.35);
      for (let i = 0; i < 6; i += 1) {
        const mx = i * 82 - 18;
        const mh = 42 + ((i * 19) % 34);
        ctx.beginPath();
        ctx.moveTo(mx, GROUND_Y);
        ctx.lineTo(mx + 46, GROUND_Y - mh);
        ctx.lineTo(mx + 98, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }

      if (theme.decorType === 'forest') {
        // Twinkling stars + luminous Terraria Full Moon with soft halo
        for (let i = 0; i < 16; i += 1) {
          const sx = (i * 29 + 13) % LOGICAL_W;
          const sy = 8 + ((i * 17) % 62);
          ctx.fillStyle = '#fff9d6';
          ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 2 + i));
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;

        const moonGrad = ctx.createRadialGradient(344, 38, 6, 344, 38, 46);
        moonGrad.addColorStop(0, 'rgba(255, 245, 200, 0.35)');
        moonGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = moonGrad;
        ctx.fillRect(296, 0, 96, 86);
        ctx.fillStyle = '#fff5cc';
        ctx.fillRect(332, 24, 24, 24);
        ctx.fillStyle = '#e5d193';
        ctx.fillRect(337, 29, 6, 6);
        ctx.fillRect(347, 38, 5, 5);

        // Layered Terraria Forest Trees
        for (let i = 0; i < 6; i += 1) {
          const tx = i * 76 + 12;
          const th = 56 + (i % 3) * 14;
          ctx.fillStyle = '#2d1f1c';
          ctx.fillRect(tx + 12, GROUND_Y - th, 10, th);
          ctx.fillStyle = '#1b4738';
          ctx.fillRect(tx, GROUND_Y - th - 16, 34, 24);
          ctx.fillStyle = '#27634d';
          ctx.fillRect(tx + 4, GROUND_Y - th - 26, 26, 16);
          ctx.fillStyle = '#3c8566';
          ctx.fillRect(tx + 8, GROUND_Y - th - 24, 14, 6);
        }

        // Fireflies
        for (let i = 0; i < 12; i += 1) {
          const fx = ((i * 39 + timeSec * 12) % (LOGICAL_W - 12)) + 6;
          const fy = 54 + ((i * 23) % 98) + Math.sin(timeSec * 3.2 + i) * 6;
          ctx.fillStyle = i % 2 === 0 ? '#63f5b2' : '#ffe66d';
          ctx.globalAlpha = 0.4 + 0.6 * Math.sin(timeSec * 4 + i);
          ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        }
        ctx.globalAlpha = 1;
      } else if (theme.decorType === 'crystal') {
        // Cavern ceiling stalactites
        ctx.fillStyle = '#0e0a24';
        for (let i = 0; i < 12; i += 1) {
          const sx = i * 38;
          const h = 16 + ((i * 11) % 24);
          ctx.fillRect(sx, 0, 18, h);
          ctx.fillRect(sx + 4, h, 10, 10);
        }
        // Giant glowing Terraria Crystal Shards
        for (const cx of [32, 184, 362]) {
          const glow = ctx.createRadialGradient(cx + 8, GROUND_Y - 22, 4, cx + 8, GROUND_Y - 22, 42);
          glow.addColorStop(0, 'rgba(103, 232, 249, 0.32)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(cx - 34, GROUND_Y - 64, 84, 70);

          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(cx + 5, GROUND_Y - 40, 8, 40);
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(cx, GROUND_Y - 26, 6, 26);
          ctx.fillRect(cx + 13, GROUND_Y - 30, 6, 30);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx + 7, GROUND_Y - 36, 2, 10);
        }
      } else if (theme.decorType === 'volcano') {
        // Glowing lavafalls & rising volcanic embers
        for (const lx of [84, 326]) {
          ctx.fillStyle = '#ff5733';
          ctx.fillRect(lx, 88, 12, GROUND_Y - 88);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(lx + 4, 88, 4, GROUND_Y - 88);
        }
        for (let i = 0; i < 18; i += 1) {
          const ex = (i * 27 + Math.sin(timeSec * 2.2 + i) * 12 + LOGICAL_W) % LOGICAL_W;
          const ey = GROUND_Y - ((timeSec * 28 + i * 19) % 156);
          ctx.fillStyle = i % 2 === 0 ? '#ff7b3b' : '#ffe66d';
          ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
        }
      } else if (theme.decorType === 'celestial') {
        // Golden sky temple pillars & drifting clouds
        for (const px of [44, 186, 354]) {
          ctx.fillStyle = '#3b4a80';
          ctx.fillRect(px, 66, 18, GROUND_Y - 66);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(px - 4, 62, 26, 6);
          ctx.fillRect(px + 3, 72, 3, GROUND_Y - 72);
        }
        for (let i = 0; i < 5; i += 1) {
          const cx = ((i * 92 + timeSec * 8) % (LOGICAL_W + 70)) - 50;
          ctx.fillStyle = 'rgba(255, 248, 220, 0.28)';
          ctx.fillRect(Math.round(cx), 24 + i * 22, 46, 10);
          ctx.fillRect(Math.round(cx) + 10, 18 + i * 22, 24, 6);
        }
      } else {
        // Abyssal Cosmic Rift + Floating Monoliths
        const riftGrad = ctx.createRadialGradient(210, 74, 6, 210, 74, 72);
        riftGrad.addColorStop(0, 'rgba(255, 46, 99, 0.45)');
        riftGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = riftGrad;
        ctx.fillRect(138, 2, 144, 144);
        ctx.fillStyle = '#ff2e63';
        ctx.fillRect(200, 18, 20, 104);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(207, 26, 6, 88);
      }

      drawTiledGround(theme.groundTop, theme.groundBottom, theme.accent);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;
      const anim = animStateRef.current;

      anim.heroLunge = Math.max(0, anim.heroLunge - dt * 3.4);
      anim.swingTimer = Math.max(0, anim.swingTimer - dt * 3.8);
      anim.monsterHitFlash = Math.max(0, anim.monsterHitFlash - dt * 4.5);
      anim.monsterSquish = Math.max(0, anim.monsterSquish - dt * 5.0);
      anim.screenShake = Math.max(0, anim.screenShake - dt * 4.0);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (anim.screenShake > 0) {
        const mag = anim.screenShake * 5;
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag * 2),
          Math.round((Math.random() - 0.5) * mag * 2)
        );
      }

      drawBackground(timeSec);

      // Hero (32x36 scaled x2.4 = ~77x86px tall Terraria Hero!)
      const heroScale = 2.4;
      const lungeOffset = Math.round(Math.sin(anim.heroLunge * Math.PI) * 110);
      const heroBaseX = 72 + lungeOffset;
      const heroBaseY = GROUND_Y - Math.round(32 * heroScale);

      // Ground shadow under hero
      ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
      ctx.fillRect(heroBaseX + 18, GROUND_Y - 3, 42, 7);

      const swingProgress = anim.swingTimer > 0 ? 1 - anim.swingTimer : 0;
      const heroPose =
        anim.swingTimer > 0.1
          ? 'attack'
          : Math.floor(timeSec * 2.5) % 2 === 0
            ? 'idle0'
            : 'idle1';

      drawHeroPaperDoll(
        ctx,
        heroClass,
        equipped,
        heroBaseX,
        heroBaseY,
        heroScale,
        heroPose,
        timeSec,
        swingProgress
      );

      // Monster (36x36) vs MASSIVE Terraria Boss (60x60)!
      const isBoss = encounterInfo.monster.isBoss;
      const mScale = isBoss ? 2.35 : 2.35;
      const mLogicalSize = isBoss ? 60 : 36;
      const mDrawSize = mLogicalSize * mScale;
      const mBaseX = isBoss ? 236 : 262;
      const mBaseY = GROUND_Y - mDrawSize + (isBoss ? 10 : 6);

      // Boss Dynamic Terraria Glow Aura & Ground Light Reflection
      if (isBoss) {
        const auraPulse = 0.28 + 0.12 * Math.sin(timeSec * 4.2);
        const cx = mBaseX + mDrawSize * 0.5;
        const cy = mBaseY + mDrawSize * 0.5;
        const bossGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, mDrawSize * 0.72);
        bossGrad.addColorStop(0, `${encounterInfo.monster.palette.accent}66`);
        bossGrad.addColorStop(0.6, `rgba(255, 77, 141, ${auraPulse})`);
        bossGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bossGrad;
        ctx.fillRect(cx - mDrawSize, cy - mDrawSize, mDrawSize * 2, mDrawSize * 2);
      }

      // Ground shadow under Monster/Boss
      ctx.fillStyle = 'rgba(8, 6, 16, 0.5)';
      ctx.fillRect(mBaseX + 16, GROUND_Y - 3, mDrawSize - 32, 8);

      const squishY = Math.round(Math.sin(anim.monsterSquish * Math.PI) * 9);
      const hitJitterX = anim.monsterHitFlash > 0 ? Math.round((Math.random() - 0.5) * 8) : 0;

      drawMonsterSprite(
        ctx,
        encounterInfo.monster,
        mBaseX + hitJitterX,
        mBaseY + squishY,
        mScale,
        timeSec,
        anim.monsterHitFlash > 0.55
      );

      // Terraria-style sweeping glowing crescent slash trail!
      if (anim.swingTimer > 0.15) {
        const arcCx = mBaseX + mDrawSize * 0.35;
        const arcCy = mBaseY + mDrawSize * 0.5;
        const arcR = isBoss ? 52 : 42;
        ctx.save();
        ctx.globalAlpha = Math.min(1, anim.swingTimer * 1.4);
        ctx.strokeStyle = anim.slashColor;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(arcCx, arcCy, arcR, -Math.PI * 0.78, Math.PI * 0.36);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(arcCx, arcCy, arcR - 3, -Math.PI * 0.7, Math.PI * 0.28);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
        const p = anim.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          anim.particles.splice(i, 1);
          continue;
        }
        p.vy += 135 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Floating Damage / Coin Popups
      for (let i = anim.texts.length - 1; i >= 0; i -= 1) {
        const t = anim.texts[i];
        t.life -= dt;
        if (t.life <= 0) {
          anim.texts.splice(i, 1);
          continue;
        }
        t.y += t.vy * dt;
        ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.4);
        ctx.font = t.big ? 'bold 17px Silkscreen, monospace' : 'bold 13px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f0b1c';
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

    if (clickX >= 200) {
      const { gainedCoin } = onMonsterTap();
      const anim = animStateRef.current;
      anim.monsterSquish = 0.85;
      anim.texts.push({
        text: gainedCoin ? '+1G' : 'BOOP!',
        x: Math.min(375, Math.max(230, clickX)),
        y: Math.min(150, Math.max(40, clickY)),
        vy: -30,
        life: 0.72,
        maxLife: 0.72,
        color: gainedCoin ? '#ffd166' : '#a8e6ff',
      });
      for (let i = 0; i < 7; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        anim.particles.push({
          x: clickX,
          y: clickY,
          vx: Math.cos(angle) * 44,
          vy: Math.sin(angle) * 44 - 20,
          size: 3,
          color: gainedCoin ? '#ffd166' : '#ffffff',
          life: 0.42,
          maxLife: 0.42,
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
          aria-label="ฉากผจญภัย Pixel Art สไตล์ Terraria แตะตัวมอนสเตอร์เพื่อเล่นแก้เหงามือ"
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
