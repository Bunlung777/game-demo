import React, { useEffect, useRef } from 'react';
import { FEATURED_EVENT_WEAPON_ID } from '../data/featuredEvent';
import { drawHeroPaperDoll, drawMonsterSprite } from '../data/sprites';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleState, OwnedHero, OwnedItem } from '../types/game';

interface FloatingPopup {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  big?: boolean;
  delay: number;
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
  ownedHeroes: Record<string, OwnedHero>;
  ownedItems: Record<string, OwnedItem>;
  paused?: boolean;
  onSelectEnemy: (enemyId: string) => void;
}

const LOGICAL_W = 420;
const LOGICAL_H = 236;

const ALLY_POS = [
  { x: 96, y: 126 },
  { x: 40, y: 108 },
  { x: 56, y: 150 },
];

const ENEMY_POS_SINGLE = [{ x: 266, y: 112 }];
const ENEMY_POS_TWO = [
  { x: 262, y: 106 },
  { x: 294, y: 146 },
];
const ENEMY_POS_THREE = [
  { x: 248, y: 100 },
  { x: 286, y: 122 },
  { x: 254, y: 152 },
];

const MELEE_VFX = new Set([
  'slash',
  'pierce',
  'shadow_stab',
  'assassinate',
  'blade_dance',
  'judgment',
]);

function getEnemyPositions(count: number) {
  if (count <= 1) return ENEMY_POS_SINGLE;
  if (count === 2) return ENEMY_POS_TWO;
  return ENEMY_POS_THREE;
}

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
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
  ownedHeroes,
  ownedItems,
  paused = false,
  onSelectEnemy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const animRef = useRef({
    lastSeq: 0,
    elapsed: 10,
    duration: 0.85,
    actorId: '',
    actorSide: 'ally' as 'ally' | 'enemy',
    vfxType: 'slash',
    skillName: '',
    skillTier: 's1' as 's1' | 's2' | 's3' | 'ult',
    accentColor: '#ffd166',
    isSignatureBurst: false,
    signatureWeaponName: '',
    signatureVfxColor: '#ffd166',
    targetIds: [] as string[],
    screenShake: 0,
    particles: [] as Particle[],
    popups: [] as FloatingPopup[],
    burstSpawned: false,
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

  useEffect(() => {
    const act = battle.lastAction;
    if (!act || act.seq === animRef.current.lastSeq) return;
    animRef.current.lastSeq = act.seq;

    const anim = animRef.current;
    const tier = act.skillTier ?? (act.isBigUltCutIn ? 'ult' : 's1');
    anim.elapsed = 0;
    anim.duration =
      act.actorSide === 'enemy'
        ? 0.65
        : tier === 'ult'
          ? 1.38
          : tier === 's2' || tier === 's3'
            ? 1.04
            : 0.78;
    anim.actorId = act.actorId;
    anim.actorSide = act.actorSide;
    anim.vfxType = act.vfxType;
    anim.skillName = act.skillName;
    anim.skillTier = tier;
    anim.accentColor = act.accentColor;
    anim.isSignatureBurst = Boolean(act.isSignatureBurst);
    anim.signatureWeaponName = act.signatureWeaponName ?? '';
    anim.signatureVfxColor = act.signatureVfxColor ?? act.accentColor;
    anim.targetIds = act.targetIds;
    anim.burstSpawned = false;

    const hasCrit = act.popups.some((p) => p.isCrit);
    anim.screenShake =
      tier === 'ult' || act.isSignatureBurst
        ? 1.45
        : tier === 's2' || tier === 's3' || hasCrit
          ? 0.95
          : 0.45;

    // Schedule Epic Seven staggered popups so numbers burst right on weapon/spell impact!
    const impactDelay = act.actorSide === 'enemy' ? 0.18 : tier === 'ult' ? 0.36 : 0.24;
    act.popups.forEach((pop, pIdx) => {
      const center = getUnitCenter(pop.unitId);
      anim.popups.push({
        text: pop.text,
        x: center.x + (Math.random() - 0.5) * 18,
        y: center.y - 22 - (pIdx % 2) * 10,
        vy: -36,
        life: 1.05,
        maxLife: 1.05,
        color: pop.color,
        big: pop.isCrit || tier === 'ult',
        delay: impactDelay + pIdx * 0.06,
      });
    });
  }, [battle.lastAction]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const spawnImpactParticles = (anim: typeof animRef.current) => {
      const isBig =
        anim.skillTier === 'ult' ||
        anim.skillTier === 's3' ||
        anim.isSignatureBurst;
      const burstCount = isBig ? 26 : anim.skillTier === 's2' ? 16 : 10;
      for (const tId of anim.targetIds) {
        const center = getUnitCenter(tId);
        for (let i = 0; i < burstCount; i += 1) {
          const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
          const speed = 48 + Math.random() * (isBig ? 120 : 80);
          anim.particles.push({
            x: center.x,
            y: center.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 26,
            size: Math.random() > 0.4 ? 4 : 3,
            color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? anim.accentColor : anim.signatureVfxColor,
            life: 0.42 + Math.random() * 0.42,
            maxLife: 0.84,
          });
        }
      }
    };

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

    const drawEpicSevenSkillVfx = (anim: typeof animRef.current, t: number) => {
      if (t < 0.24 || t > 0.86) return;
      const vp = Math.max(0, Math.min(1, (t - 0.24) / 0.56));
      const alpha = vp < 0.72 ? 1 : Math.max(0, 1 - (vp - 0.72) / 0.28);

      ctx.save();
      ctx.globalAlpha = alpha;

      switch (anim.vfxType) {
        case 'blizzard': {
          // Swirling frost storm + giant plunging crystal spears + shattering frost rings!
          ctx.fillStyle = 'rgba(103, 232, 249, 0.24)';
          ctx.fillRect(170, 0, 250, LOGICAL_H);
          for (let i = 0; i < 10; i += 1) {
            const ix = 195 + i * 24;
            const iy = vp * 215 + (i % 3) * 18 - 45;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(ix, iy);
            ctx.lineTo(ix + 12, iy);
            ctx.lineTo(ix + 6, iy + 36);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ix + 5, iy + 2, 2, 22);
          }
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 12 + vp * 42, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'thunder': {
          // Darkened storm sky + multi-branch anime lightning pillars + electrified shockrings!
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            const jitter = Math.sin(vp * 45) * 6;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 9 * (1 - vp * 0.45);
            ctx.beginPath();
            ctx.moveTo(c.x - 14 + jitter, 0);
            ctx.lineTo(c.x + 16 - jitter, c.y * 0.34);
            ctx.lineTo(c.x - 18 + jitter, c.y * 0.66);
            ctx.lineTo(c.x + 5, c.y + 10);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(c.x, c.y + 16, 16 + vp * 38, 6 + vp * 12, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'dragon_breath': {
          // Massive sweeping fire cannon beam + spiralling flame rings!
          const beamY = 128;
          const beamW = 295 * easeOutCubic(Math.min(1, vp * 1.9));
          const beamH = 44 * (1 - vp * 0.42);
          ctx.fillStyle = '#ff4500';
          ctx.fillRect(122, beamY - beamH / 2, beamW, beamH);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(122, beamY - beamH * 0.32, beamW, beamH * 0.64);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(122, beamY - 4, beamW * 0.96, 8);
          for (let i = 0; i < 4; i += 1) {
            const rx = 160 + i * 62 + vp * 35;
            ctx.strokeStyle = '#ffe66d';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(rx, beamY, 8, beamH * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'void_hole': {
          // Swirling gravitational singularity collapsing & exploding in anime crimson-violet rings!
          const vx = 286;
          const vy = 124;
          const r = 46 * Math.sin(vp * Math.PI);
          ctx.fillStyle = '#0d031c';
          ctx.beginPath();
          ctx.arc(vx, vy, Math.max(6, r), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ff2e63';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(vx, vy, Math.max(10, r + 9), vp * 10, vp * 10 + Math.PI * 1.5);
          ctx.stroke();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(vx, vy, Math.max(16, r + 18), -vp * 8, -vp * 8 + Math.PI * 1.3);
          ctx.stroke();
          // Gravity pull streaks
          for (let i = 0; i < 8; i += 1) {
            const a = (Math.PI * 2 * i) / 8 + vp * 3;
            const dist = 74 * (1 - vp * 0.6);
            ctx.strokeStyle = i % 2 === 0 ? '#ff4d8d' : '#c084fc';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(vx + Math.cos(a) * dist, vy + Math.sin(a) * dist);
            ctx.lineTo(vx + Math.cos(a) * (dist - 20), vy + Math.sin(a) * (dist - 20));
            ctx.stroke();
          }
          break;
        }

        case 'divine_beam': {
          // Heavenly celestial halo in sky + colossal blinding beam + horizontal lens flare!
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            const w = 40 * (1 - vp * 0.35);
            ctx.fillStyle = 'rgba(255, 209, 102, 0.45)';
            ctx.fillRect(c.x - w * 0.7, 0, w * 1.4, LOGICAL_H);
            ctx.fillStyle = anim.accentColor;
            ctx.fillRect(c.x - w / 2, 0, w, LOGICAL_H);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(c.x - w * 0.22, 0, w * 0.44, LOGICAL_H);
            // Horizontal E7 flare line
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, c.y - 2, LOGICAL_W, 4);
            // Sky halo
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(c.x, 26, 28 + vp * 12, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'fire_rain':
        case 'supernova': {
          for (let i = 0; i < 9; i += 1) {
            const mx = 185 + i * 26 - vp * 35;
            const my = vp * 195 + (i % 3) * 20 - 30;
            ctx.strokeStyle = anim.accentColor;
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(mx + 14, my - 20);
            ctx.lineTo(mx, my + 8);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          const domeR = vp * (anim.vfxType === 'supernova' ? 118 : 68);
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 6 * (1 - vp * 0.5);
          ctx.beginPath();
          ctx.arc(285, 128, domeR, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }

        case 'blade_dance':
        case 'assassinate':
        case 'shadow_stab': {
          // Epic Seven 5-stroke rapid anime omnislash web!
          const slashes = [
            [-38, -28, 42, 30],
            [40, -26, -36, 32],
            [-46, 4, 48, -6],
            [-22, -38, 28, 38],
            [26, -34, -28, 36],
          ];
          const visibleCount = anim.vfxType === 'shadow_stab' ? 2 : Math.min(slashes.length, Math.ceil(vp * 6));
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            for (let s = 0; s < visibleCount; s += 1) {
              const [x1, y1, x2, y2] = slashes[s];
              ctx.strokeStyle = anim.accentColor;
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.moveTo(c.x + x1, c.y + y1);
              ctx.lineTo(c.x + x2, c.y + y2);
              ctx.stroke();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.5;
              ctx.stroke();
            }
          }
          break;
        }

        case 'heal':
        case 'shield':
        case 'buff': {
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            // Rising sacred light pillar
            ctx.fillStyle = `${anim.accentColor}33`;
            ctx.fillRect(c.x - 18, c.y - 70, 36, 95);
            ctx.strokeStyle = anim.accentColor;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(c.x, c.y, 20 + vp * 16, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(c.x, c.y + 18, 24 + vp * 8, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
            if (anim.vfxType === 'heal') {
              ctx.fillStyle = '#56e39f';
              ctx.fillRect(c.x - 2, c.y - 12 - vp * 20, 4, 14);
              ctx.fillRect(c.x - 7, c.y - 7 - vp * 20, 14, 4);
            }
          }
          break;
        }

        default: {
          // Epic Seven crescent sword-wave arc + horizontal shock slash!
          for (const tId of anim.targetIds) {
            const c = getUnitCenter(tId);
            const r = 24 + vp * 18;
            ctx.strokeStyle = anim.accentColor;
            ctx.lineWidth = 8 * (1 - vp * 0.35);
            ctx.beginPath();
            ctx.arc(c.x - 6, c.y, r, -Math.PI * 0.78, Math.PI * 0.42);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(c.x - 4, c.y, r - 4, -Math.PI * 0.7, Math.PI * 0.34);
            ctx.stroke();

            // Crisp horizontal anime impact gleam
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(c.x - 36 * (1 - vp * 0.3), c.y - 1, 72 * (1 - vp * 0.3), 2);
          }
          break;
        }
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const dt = pausedRef.current ? 0 : rawDt;
      const timeSec = now / 1000;
      const anim = animRef.current;

      if (anim.elapsed < anim.duration) {
        anim.elapsed = Math.min(anim.duration, anim.elapsed + dt);
      }
      const isActionActive = anim.elapsed < anim.duration;
      const t = isActionActive ? anim.elapsed / anim.duration : 1;

      if (isActionActive && !anim.burstSpawned && t >= 0.32) {
        anim.burstSpawned = true;
        spawnImpactParticles(anim);
      }

      anim.screenShake = Math.max(0, anim.screenShake - dt * 2.8);

      // Compute Epic Seven Dynamic Camera Zoom & Pan!
      let camZoom = 1.0;
      let camFocusX = LOGICAL_W / 2;
      let camFocusY = LOGICAL_H / 2;
      let letterboxH = 0;

      if (isActionActive) {
        const isCinematicSkill =
          anim.actorSide === 'ally' && (anim.skillTier === 's2' || anim.skillTier === 's3' || anim.skillTier === 'ult');
        const maxZoom =
          anim.actorSide === 'enemy'
            ? 1.07
            : anim.skillTier === 'ult'
              ? 1.28
              : isCinematicSkill
                ? 1.2
                : 1.11;

        const zoomEnv =
          t < 0.25
            ? easeOutCubic(t / 0.25)
            : t < 0.74
              ? 1.0
              : 1 - easeInOutQuad((t - 0.74) / 0.26);
        camZoom = 1 + (maxZoom - 1) * zoomEnv;

        const actorC = getUnitCenter(anim.actorId);
        const primaryTargetId = anim.targetIds[0];
        const targetC = primaryTargetId ? getUnitCenter(primaryTargetId) : { x: 270, y: 126 };
        const panBlend = easeInOutQuad(Math.max(0, Math.min(1, (t - 0.14) / 0.24)));
        const fx = actorC.x * (1 - panBlend) + targetC.x * panBlend;
        const fy = actorC.y * (1 - panBlend) + targetC.y * panBlend;
        camFocusX = LOGICAL_W / 2 + (fx - LOGICAL_W / 2) * 0.52 * zoomEnv;
        camFocusY = LOGICAL_H / 2 + (fy - LOGICAL_H / 2) * 0.42 * zoomEnv;

        if (isCinematicSkill) {
          letterboxH = Math.round((anim.skillTier === 'ult' ? 20 : 12) * zoomEnv);
        }
      }

      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.imageSmoothingEnabled = true;

      // Apply Dynamic E7 Camera Transform + Screen Shake!
      const shakeActive = isActionActive && t >= 0.28 && t <= 0.72;
      const shakeX =
        shakeActive && anim.screenShake > 0
          ? Math.round((Math.random() - 0.5) * anim.screenShake * 8)
          : 0;
      const shakeY =
        shakeActive && anim.screenShake > 0
          ? Math.round((Math.random() - 0.5) * anim.screenShake * 8)
          : 0;

      ctx.translate(LOGICAL_W / 2 + shakeX, LOGICAL_H / 2 + shakeY);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-camFocusX, -camFocusY);

      const bgImg = getBgImage(battle.bgAsset);
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, LOGICAL_W, LOGICAL_H);
        const vig = ctx.createLinearGradient(0, LOGICAL_H * 0.45, 0, LOGICAL_H);
        vig.addColorStop(0, 'rgba(10, 8, 20, 0.02)');
        vig.addColorStop(1, 'rgba(10, 8, 20, 0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, LOGICAL_H * 0.45, LOGICAL_W, LOGICAL_H * 0.55);
      } else {
        const fallback = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        fallback.addColorStop(0, '#141129');
        fallback.addColorStop(1, '#2a224d');
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Dramatic Darkened Sky + Diagonal Anime Speedlines during S2 / S3 / ULT!
      if (isActionActive && anim.actorSide === 'ally' && anim.skillTier !== 's1') {
        const veilAlpha =
          (anim.skillTier === 'ult' ? 0.55 : 0.34) *
          (t < 0.2 ? t / 0.2 : t > 0.78 ? (1 - t) / 0.22 : 1);
        ctx.fillStyle = `rgba(8, 5, 22, ${veilAlpha})`;
        ctx.fillRect(-40, -40, LOGICAL_W + 80, LOGICAL_H + 80);

        ctx.save();
        ctx.globalAlpha = veilAlpha * 0.85;
        ctx.strokeStyle = anim.accentColor;
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i += 1) {
          const ly = ((i * 27 + timeSec * 140) % (LOGICAL_H + 60)) - 30;
          ctx.beginPath();
          ctx.moveTo(-20, ly + 18);
          ctx.lineTo(LOGICAL_W + 20, ly - 18);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Compute primary target anchor for melee dashes
      const primaryTargetCenter = anim.targetIds[0]
        ? getUnitCenter(anim.targetIds[0])
        : { x: 268, y: 124 };

      // Draw Active Hero Squad (Left Side — with E7 Dash Trails & Levitation Magic Circles!)
      const heroScale = 1.9;
      battle.allies.forEach((ally, idx) => {
        if (!ally.heroId) return;
        const pos = ALLY_POS[idx] ?? ALLY_POS[0];
        const isDead = ally.hp <= 0;
        const isActive = battle.phase === 'player_turn' && battle.activeAllyId === ally.id;
        const isActing = isActionActive && anim.actorId === ally.id;
        const isMeleeSkill = MELEE_VFX.has(anim.vfxType);

        let drawX = pos.x;
        let drawY = pos.y;
        let swingProg = 0;

        const ownedH = ownedHeroes[ally.heroId];
        const eqForDraw = ally.isTrialGuest
          ? { ...emptySlotRecord(), weapon: FEATURED_EVENT_WEAPON_ID }
          : ownedH?.equipped ?? emptySlotRecord();

        if (isActing) {
          if (isMeleeSkill) {
            // Epic Seven Dash-In -> Strike -> Dash-Back!
            const dashTargetX = Math.max(pos.x + 65, primaryTargetCenter.x - 72);
            const dashTargetY = primaryTargetCenter.y - 34;
            let dashRatio = 0;
            let jumpArc = 0;
            if (t < 0.28) {
              dashRatio = easeOutCubic(t / 0.28);
              jumpArc = Math.sin((t / 0.28) * Math.PI) * (anim.skillTier === 's1' ? 10 : 22);
            } else if (t < 0.72) {
              dashRatio = 1;
              swingProg = Math.min(1, (t - 0.28) / 0.34);
              jumpArc = anim.skillTier === 'ult' ? Math.sin(((t - 0.28) / 0.44) * Math.PI) * 18 : 0;
            } else {
              dashRatio = 1 - easeInOutQuad((t - 0.72) / 0.28);
            }

            drawX = Math.round(pos.x + (dashTargetX - pos.x) * dashRatio);
            drawY = Math.round(pos.y + (dashTargetY - pos.y) * dashRatio - jumpArc);

            // Render 3 Translucent Anime Afterimage Ghost Trails during Dash!
            if (t < 0.34 || t > 0.72) {
              for (let g = 1; g <= 3; g += 1) {
                const ghostRatio = Math.max(0, dashRatio - g * 0.14);
                const gx = Math.round(pos.x + (dashTargetX - pos.x) * ghostRatio);
                const gy = Math.round(pos.y + (dashTargetY - pos.y) * ghostRatio - jumpArc * 0.6);
                ctx.save();
                ctx.globalAlpha = 0.28 - g * 0.07;
                drawHeroPaperDoll(
                  ctx,
                  ally.heroId,
                  ally.visualTier ?? 0,
                  eqForDraw,
                  ownedItems,
                  gx,
                  gy,
                  heroScale,
                  'attack',
                  timeSec,
                  0.3
                );
                ctx.restore();
              }
            }
          } else {
            // Magic / Support Cast: Hero levitates with spinning elemental rune circle!
            const castLift =
              t < 0.25
                ? easeOutCubic(t / 0.25)
                : t < 0.74
                  ? 1
                  : 1 - easeInOutQuad((t - 0.74) / 0.26);
            drawX = pos.x + Math.round(castLift * 18);
            drawY = pos.y - Math.round(castLift * (anim.skillTier === 'ult' ? 22 : 12));
            swingProg = t >= 0.24 && t <= 0.65 ? (t - 0.24) / 0.41 : 0;

            ctx.save();
            ctx.strokeStyle = anim.accentColor;
            ctx.globalAlpha = 0.75 * castLift;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(drawX + 30, pos.y + 58, 28 * castLift, 9 * castLift, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(drawX + 30, pos.y + 58, 18 * castLift, 5 * castLift, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        if (isActive && !isDead && !isActionActive) {
          const pulse = 0.65 + 0.35 * Math.sin(timeSec * 6);
          ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(drawX + 8, drawY + 54, 44, 10);
        }

        ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
        ctx.fillRect(drawX + 10, pos.y + 56, 38, 7);

        ctx.save();
        if (isDead) ctx.globalAlpha = 0.25;
        const pose = isActing
          ? 'attack'
          : Math.floor(timeSec * 2.4 + idx) % 2 === 0
            ? 'idle0'
            : 'idle1';

        drawHeroPaperDoll(
          ctx,
          ally.heroId,
          ally.visualTier ?? 0,
          eqForDraw,
          ownedItems,
          drawX,
          drawY,
          heroScale,
          pose,
          timeSec + idx * 0.7,
          swingProg
        );
        ctx.restore();

        if (!isDead) {
          drawHpBar(drawX + 8, drawY + 64, 44, ally.hp, ally.maxHp, ally.shield, true);
        }
      });

      // Draw Enemy Team (Right Side — Clickable!)
      const enemyPositions = getEnemyPositions(battle.enemies.length);
      battle.enemies.forEach((enemy, idx) => {
        if (!enemy.monsterDef || enemy.hp <= 0) return;
        const pos = enemyPositions[idx] ?? enemyPositions[0];
        const isBoss = Boolean(enemy.isBoss);
        const isSelected = battle.selectedEnemyId === enemy.id;
        const isActing = isActionActive && anim.actorId === enemy.id;
        const isHit =
          isActionActive &&
          t >= 0.28 &&
          t <= 0.72 &&
          anim.actorSide === 'ally' &&
          anim.targetIds.includes(enemy.id);

        const lungeX = isActing ? -Math.round(Math.sin(t * Math.PI) * 62) : 0;
        const recoilX = isHit ? Math.round(8 * Math.sin(((t - 0.28) / 0.44) * Math.PI) + (Math.random() - 0.5) * 6) : 0;

        const mScale = isBoss ? 1.85 : 1.75;
        const mLogical = isBoss ? 60 : 36;
        const mSize = mLogical * mScale;
        const drawX = pos.x + lungeX + recoilX - (isBoss ? 22 : 0);
        const drawY = pos.y - (isBoss ? 24 : 0);

        if (isSelected && battle.phase === 'player_turn' && !isActionActive) {
          const pulse = 0.65 + 0.35 * Math.sin(timeSec * 7);
          ctx.strokeStyle = `rgba(255, 77, 109, ${pulse})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(drawX + 6, drawY + 4, mSize - 12, mSize - 6);
          const arrowY = drawY - 8 + Math.round(Math.sin(timeSec * 8) * 2);
          ctx.fillStyle = '#ff4d6d';
          ctx.beginPath();
          ctx.moveTo(drawX + mSize / 2, arrowY + 7);
          ctx.lineTo(drawX + mSize / 2 - 5, arrowY);
          ctx.lineTo(drawX + mSize / 2 + 5, arrowY);
          ctx.closePath();
          ctx.fill();
        }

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

        ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
        ctx.fillRect(drawX + 12, drawY + mSize - 8, mSize - 24, 7);

        drawMonsterSprite(ctx, enemy.monsterDef, drawX, drawY, mScale, timeSec + idx, isHit);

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

      // Epic Seven Multi-Hit Anime Skill VFX!
      if (isActionActive) {
        drawEpicSevenSkillVfx(anim, t);
      }

      // Signature Weapon Awakened World-Space Shockwave Rings!
      if (isActionActive && anim.isSignatureBurst && t >= 0.28 && t <= 0.84) {
        const sigProg = (t - 0.28) / 0.56;
        const sigAlpha = Math.max(0, 1 - sigProg);
        const sigCol = anim.signatureVfxColor || '#ffd166';
        ctx.save();
        ctx.globalAlpha = sigAlpha;
        for (const tId of anim.targetIds) {
          const c = getUnitCenter(tId);
          ctx.strokeStyle = sigCol;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 14 + sigProg * 56, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(c.x - 32, c.y - 26);
          ctx.lineTo(c.x + 32, c.y + 26);
          ctx.moveTo(c.x + 32, c.y - 26);
          ctx.lineTo(c.x - 32, c.y + 26);
          ctx.stroke();
        }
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
        p.vy += 130 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Staggered Floating Popups
      for (let i = anim.popups.length - 1; i >= 0; i -= 1) {
        const pop = anim.popups[i];
        if (pop.delay > 0) {
          pop.delay -= dt;
          continue;
        }
        pop.life -= dt;
        if (pop.life <= 0) {
          anim.popups.splice(i, 1);
          continue;
        }
        pop.y += pop.vy * dt;
        ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.45);
        ctx.font = pop.big ? 'bold 14px Silkscreen, monospace' : 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0e0b1a';
        ctx.fillText(pop.text, Math.round(pop.x) + 1.5, Math.round(pop.y) + 1.5);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore(); // End Camera Transform!

      // ===== SCREEN-SPACE EPIC SEVEN CINEMATIC OVERLAYS =====
      // 1. Anime Impact White-Out Flash Frame (signature E7 punch!)
      if (isActionActive && anim.actorSide === 'ally') {
        const flash1 = t >= 0.31 && t <= 0.38;
        const flash2 = (anim.skillTier === 'ult' || anim.isSignatureBurst) && t >= 0.52 && t <= 0.58;
        if (flash1 || flash2) {
          ctx.save();
          ctx.fillStyle = flash2 ? `${anim.accentColor}44` : 'rgba(255, 255, 255, 0.34)';
          ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
          ctx.restore();
        }
      }

      // 2. Cinema Letterbox Bars + Skewed E7 Skill Name Banner on S2/S3/ULT!
      if (letterboxH > 0) {
        ctx.fillStyle = '#07050f';
        ctx.fillRect(0, 0, LOGICAL_W, letterboxH);
        ctx.fillRect(0, LOGICAL_H - letterboxH, LOGICAL_W, letterboxH);
      }

      if (isActionActive && anim.actorSide === 'ally' && (anim.skillTier !== 's1' || anim.isSignatureBurst)) {
        const slideIn = t < 0.16 ? easeOutCubic(t / 0.16) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const bx = Math.round(-230 + slideIn * 242);
        const by = Math.max(8, letterboxH + 4);
        ctx.save();
        ctx.fillStyle = 'rgba(12, 8, 28, 0.88)';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 220, by);
        ctx.lineTo(bx + 208, by + 22);
        ctx.lineTo(bx - 10, by + 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = anim.isSignatureBurst ? anim.signatureVfxColor : anim.accentColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 10px "Noto Sans Thai", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = anim.isSignatureBurst ? anim.signatureVfxColor : '#ffffff';
        const label = anim.isSignatureBurst
          ? `✦ ${anim.skillName} [${anim.signatureWeaponName}]`
          : `${anim.skillTier.toUpperCase()} · ${anim.skillName}`;
        ctx.fillText(label.slice(0, 34), bx + 8, by + 15);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [battle, ownedHeroes, ownedItems]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (battle.phase !== 'player_turn') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const clickY = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    const enemyPositions = getEnemyPositions(battle.enemies.length);
    let bestId: string | null = null;
    let bestDist = 75;
    battle.enemies.forEach((enemy, idx) => {
      if (enemy.hp <= 0) return;
      const pos = enemyPositions[idx] ?? enemyPositions[0];
      const d = Math.hypot(clickX - (pos.x + 34), clickY - (pos.y + 30));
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
          width={LOGICAL_W * 2}
          height={LOGICAL_H * 2}
          className="arena-canvas"
          onClick={handleCanvasClick}
          aria-label="สนามต่อสู้ Turn-Based 3v3 แตะศัตรูเพื่อเลือกเป้าหมาย"
        />
      </div>
    </div>
  );
};
