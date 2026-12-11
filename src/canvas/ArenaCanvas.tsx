import React, { useEffect, useRef } from 'react';
import { FEATURED_EVENT_WEAPON_ID } from '../data/featuredEvent';
import { HERO_MAP } from '../data/heroes';
import { drawHeroPaperDoll, drawMonsterSprite } from '../data/sprites';
import { emptySlotRecord } from '../engine/gameEngine';
import type { BattleState, OwnedHero, OwnedItem } from '../types/game';
import {
  ARENA_H,
  ARENA_W,
  computeSkillShaderParams,
  drawDomainBackdrop,
  drawGroundCrack,
  drawUltraParticle,
  renderUltraSkillVfx,
  spawnUltraParticles,
  type GroundCrackDecal,
  type UltraParticle,
} from './skillVfxEngine';
import { WebGLVfxCompositor } from './webglVfxCompositor';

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

interface ArenaCanvasProps {
  battle: BattleState;
  ownedHeroes: Record<string, OwnedHero>;
  ownedItems: Record<string, OwnedItem>;
  paused?: boolean;
  fastSpeed?: boolean;
  onSelectEnemy: (enemyId: string) => void;
}

const LOGICAL_W = ARENA_W;
const LOGICAL_H = ARENA_H;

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
  fastSpeed = false,
  onSelectEnemy,
}) => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const compositorRef = useRef<WebGLVfxCompositor | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const fastSpeedRef = useRef(fastSpeed);
  fastSpeedRef.current = fastSpeed;

  const animRef = useRef({
    lastSeq: 0,
    elapsed: 10,
    duration: 0.9,
    hitstopLeft: 0,
    hitstopFired: false,
    actorId: '',
    actorHeroId: undefined as string | undefined,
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
    particles: [] as UltraParticle[],
    cracks: [] as GroundCrackDecal[],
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

  // Initialize GPU WebGL2 Shader Compositor once on mount
  useEffect(() => {
    const displayCanvas = displayCanvasRef.current;
    if (!displayCanvas) return;

    const off = document.createElement('canvas');
    off.width = LOGICAL_W * 2;
    off.height = LOGICAL_H * 2;
    offscreenCanvasRef.current = off;

    const comp = new WebGLVfxCompositor(displayCanvas);
    compositorRef.current = comp.ready ? comp : null;

    return () => {
      comp.dispose();
      compositorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const act = battle.lastAction;
    if (!act || act.seq === animRef.current.lastSeq) return;
    animRef.current.lastSeq = act.seq;

    const anim = animRef.current;
    const tier = act.skillTier ?? (act.isBigUltCutIn ? 'ult' : 's1');
    anim.elapsed = 0;
    anim.duration =
      act.actorSide === 'enemy'
        ? tier === 's3'
          ? 1.06
          : tier === 's2'
            ? 0.9
            : 0.74
        : tier === 'ult'
          ? 1.52
          : tier === 's3'
            ? 1.18
            : tier === 's2'
              ? 1.04
              : 0.78;
    anim.hitstopLeft = 0;
    anim.hitstopFired = false;
    anim.actorId = act.actorId;
    anim.actorHeroId = act.actorHeroId;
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
        ? 1.75
        : tier === 's3' || hasCrit
          ? 1.2
          : tier === 's2'
            ? 0.85
            : 0.45;

    // Schedule staggered Anime impact popups right when weapon/spell detonates!
    const impactDelay = act.actorSide === 'enemy' ? 0.18 : tier === 'ult' ? 0.42 : 0.25;
    act.popups.forEach((pop, pIdx) => {
      const center = getUnitCenter(pop.unitId);
      anim.popups.push({
        text: pop.text,
        x: center.x + (Math.random() - 0.5) * 20,
        y: center.y - 24 - (pIdx % 2) * 11,
        vy: -40,
        life: 1.1,
        maxLife: 1.1,
        color: pop.color,
        big: pop.isCrit || tier === 'ult',
        delay: impactDelay + pIdx * 0.06,
      });
    });
  }, [battle.lastAction]);

  useEffect(() => {
    const displayCanvas = displayCanvasRef.current;
    if (!displayCanvas) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawHpBar = (
      ctx: CanvasRenderingContext2D,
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
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const dt = pausedRef.current ? 0 : rawDt;
      const timeSec = now / 1000;
      const anim = animRef.current;

      const compositor = compositorRef.current;
      const drawCanvas = compositor && offscreenCanvasRef.current ? offscreenCanvasRef.current : displayCanvas;
      const ctx = drawCanvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      // Hitstop: brief sakuga freeze-frame right at impact on S3 / ULT!
      const speedScale = fastSpeedRef.current ? 1.24 : 1.0;
      let effectiveDt = dt * speedScale;
      if (anim.hitstopLeft > 0) {
        anim.hitstopLeft = Math.max(0, anim.hitstopLeft - dt);
        effectiveDt = dt * 0.08;
      }

      anim.elapsed += effectiveDt;
      const isActionActive = anim.elapsed < anim.duration;
      const t = isActionActive ? anim.elapsed / anim.duration : 1;

      const actorCenter = getUnitCenter(anim.actorId);
      const targetCenters = anim.targetIds.map((id) => getUnitCenter(id));
      const primaryTarget = targetCenters[0] ?? { x: 268, y: 124 };
      const heroDef = anim.actorHeroId ? HERO_MAP[anim.actorHeroId] ?? null : null;

      // Trigger Hitstop + Ultra Particles + Ground Cracks right on impact!
      if (isActionActive && !anim.burstSpawned && t >= 0.31) {
        anim.burstSpawned = true;
        spawnUltraParticles(anim.particles, anim.cracks, {
          heroId: anim.actorHeroId,
          vfxType: anim.vfxType,
          skillTier: anim.skillTier,
          accentColor: anim.accentColor,
          signatureVfxColor: anim.signatureVfxColor,
          isSignatureBurst: anim.isSignatureBurst,
          targetCenters,
        });
        if (!anim.hitstopFired && anim.actorSide === 'ally' && (anim.skillTier === 'ult' || anim.skillTier === 's3' || anim.isSignatureBurst)) {
          anim.hitstopFired = true;
          anim.hitstopLeft = anim.skillTier === 'ult' ? 0.075 : 0.045;
        }
      }

      // Dynamic Anime Camera Zoom, Pan & Cinema Letterbox!
      let camZoom = 1.0;
      let camFocusX = LOGICAL_W / 2;
      let camFocusY = LOGICAL_H / 2;
      let letterboxH = 0;

      if (isActionActive && anim.actorSide === 'ally') {
        const isCinematicSkill = anim.skillTier !== 's1' || anim.isSignatureBurst;
        const maxZoom =
          anim.skillTier === 'ult' || anim.isSignatureBurst
            ? 1.24
            : anim.skillTier === 's3'
              ? 1.17
              : anim.skillTier === 's2'
                ? 1.12
                : 1.05;
        const zoomEnv =
          t < 0.24
            ? easeOutCubic(t / 0.24)
            : t < 0.74
              ? 1.0
              : 1 - easeInOutQuad((t - 0.74) / 0.26);
        camZoom = 1 + (maxZoom - 1) * zoomEnv;

        const panBlend = easeInOutQuad(Math.max(0, Math.min(1, (t - 0.14) / 0.24)));
        const fx = actorCenter.x * (1 - panBlend) + primaryTarget.x * panBlend;
        const fy = actorCenter.y * (1 - panBlend) + primaryTarget.y * panBlend;
        camFocusX = LOGICAL_W / 2 + (fx - LOGICAL_W / 2) * 0.56 * zoomEnv;
        camFocusY = LOGICAL_H / 2 + (fy - LOGICAL_H / 2) * 0.44 * zoomEnv;

        if (isCinematicSkill) {
          letterboxH = Math.round((anim.skillTier === 'ult' ? 22 : 13) * zoomEnv);
        }
      } else if (isActionActive && anim.actorSide === 'enemy' && anim.skillTier === 's3') {
        const zoomEnv =
          t < 0.22
            ? easeOutCubic(t / 0.22)
            : t < 0.72
              ? 1.0
              : 1 - easeInOutQuad((t - 0.72) / 0.28);
        camZoom = 1 + 0.1 * zoomEnv;
        camFocusX = LOGICAL_W / 2 + (primaryTarget.x - LOGICAL_W / 2) * 0.32 * zoomEnv;
        camFocusY = LOGICAL_H / 2 + (primaryTarget.y - LOGICAL_H / 2) * 0.28 * zoomEnv;
        letterboxH = Math.round(9 * zoomEnv);
      }

      ctx.save();
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.imageSmoothingEnabled = true;

      // Apply Camera Transform + Impact Directional Screen Shake!
      const shakeActive = isActionActive && t >= 0.28 && t <= 0.75;
      const shakeDecay = shakeActive ? 1 - (t - 0.28) / 0.47 : 0;
      const shakeAmp = shakeActive ? anim.screenShake * 9 * (0.45 + 0.55 * shakeDecay) : 0;
      const shakeX = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;
      const shakeY = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;

      ctx.translate(LOGICAL_W / 2 + shakeX, LOGICAL_H / 2 + shakeY);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-camFocusX, -camFocusY);

      // Arena Background
      const bgImg = getBgImage(battle.bgAsset);
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, LOGICAL_W, LOGICAL_H);
        const vig = ctx.createLinearGradient(0, LOGICAL_H * 0.45, 0, LOGICAL_H);
        vig.addColorStop(0, 'rgba(10, 8, 20, 0.02)');
        vig.addColorStop(1, 'rgba(10, 8, 20, 0.48)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, LOGICAL_H * 0.45, LOGICAL_W, LOGICAL_H * 0.55);
      } else {
        const fallback = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        fallback.addColorStop(0, '#141129');
        fallback.addColorStop(1, '#2a224d');
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // STAGE 1: Hero-Specific Domain Expansion Backdrop + Anime Speedlines!
      if (isActionActive) {
        drawDomainBackdrop({
          ctx,
          heroId: anim.actorHeroId,
          heroDef,
          vfxType: anim.vfxType,
          skillTier: anim.skillTier,
          accentColor: anim.accentColor,
          signatureVfxColor: anim.signatureVfxColor,
          isSignatureBurst: anim.isSignatureBurst,
          actorSide: anim.actorSide,
          actorCenter,
          targetCenters,
          primaryTarget,
          t,
          timeSec,
        });
      }

      // Persistent Ground Crack Decals on Battlefield Floor!
      for (let i = anim.cracks.length - 1; i >= 0; i -= 1) {
        const c = anim.cracks[i];
        c.life -= dt;
        if (c.life <= 0) {
          anim.cracks.splice(i, 1);
          continue;
        }
        drawGroundCrack(ctx, c);
      }

      // Draw Active Hero Squad (Left Side — Crisp Anime Pixel Art!)
      const heroScale = 2.0;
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
            const dashTargetX = Math.max(pos.x + 65, primaryTarget.x - 72);
            const dashTargetY = primaryTarget.y - 34;
            let dashRatio = 0;
            let jumpArc = 0;
            if (t < 0.28) {
              dashRatio = easeOutCubic(t / 0.28);
              jumpArc = Math.sin((t / 0.28) * Math.PI) * (anim.skillTier === 's1' ? 10 : 24);
            } else if (t < 0.72) {
              dashRatio = 1;
              swingProg = Math.min(1, (t - 0.28) / 0.34);
              jumpArc = anim.skillTier === 'ult' ? Math.sin(((t - 0.28) / 0.44) * Math.PI) * 20 : 0;
            } else {
              dashRatio = 1 - easeInOutQuad((t - 0.72) / 0.28);
            }

            drawX = Math.round(pos.x + (dashTargetX - pos.x) * dashRatio);
            drawY = Math.round(pos.y + (dashTargetY - pos.y) * dashRatio - jumpArc);

            // 5 Translucent Luminous Ghost Afterimage Trails during Dash!
            if (t < 0.38 || t > 0.7) {
              for (let g = 1; g <= 5; g += 1) {
                const ghostRatio = Math.max(0, dashRatio - g * 0.11);
                const gx = Math.round(pos.x + (dashTargetX - pos.x) * ghostRatio);
                const gy = Math.round(pos.y + (dashTargetY - pos.y) * ghostRatio - jumpArc * 0.6);
                ctx.save();
                ctx.globalAlpha = Math.max(0.06, 0.34 - g * 0.06);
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
                  0.35,
                  ally.stars ?? 1
                );
                ctx.restore();
              }
            }
          } else {
            // Magic / Energy Cast: Hero levitates with blazing elemental aura!
            const castLift =
              t < 0.25
                ? easeOutCubic(t / 0.25)
                : t < 0.74
                  ? 1
                  : 1 - easeInOutQuad((t - 0.74) / 0.26);
            drawX = pos.x + Math.round(castLift * 18);
            drawY = pos.y - Math.round(castLift * (anim.skillTier === 'ult' ? 24 : 13));
            swingProg = t >= 0.24 && t <= 0.65 ? (t - 0.24) / 0.41 : 0;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const auraGrad = ctx.createRadialGradient(
              drawX + 30,
              drawY + 32,
              4,
              drawX + 30,
              drawY + 32,
              46 * castLift
            );
            auraGrad.addColorStop(0, `${anim.accentColor}99`);
            auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = auraGrad;
            ctx.beginPath();
            ctx.arc(drawX + 30, drawY + 32, Math.max(1, 46 * castLift), 0, Math.PI * 2);
            ctx.fill();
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
          swingProg,
          ally.stars ?? 1
        );
        ctx.restore();

        if (!isDead) {
          drawHpBar(ctx, drawX + 8, drawY + 64, 44, ally.hp, ally.maxHp, ally.shield, true);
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
          t <= 0.74 &&
          anim.actorSide === 'ally' &&
          anim.targetIds.includes(enemy.id);

        const isRangedEnemyCast =
          anim.vfxType === 'fire_rain' ||
          anim.vfxType === 'thunder' ||
          anim.vfxType === 'blizzard' ||
          anim.vfxType === 'dragon_breath' ||
          anim.vfxType === 'void_hole' ||
          anim.vfxType === 'divine_beam' ||
          anim.vfxType === 'supernova' ||
          anim.vfxType === 'arcane_bolt' ||
          anim.vfxType === 'shield' ||
          anim.vfxType === 'buff' ||
          anim.vfxType === 'enemy_aoe';
        const lungeX = isActing
          ? isRangedEnemyCast
            ? -Math.round(Math.sin(t * Math.PI) * 18)
            : -Math.round(Math.sin(t * Math.PI) * 86)
          : 0;
        const castLiftY = isActing && isRangedEnemyCast ? -Math.round(Math.sin(t * Math.PI) * 12) : 0;
        const recoilX = isHit
          ? Math.round(10 * Math.sin(((t - 0.28) / 0.46) * Math.PI) + (Math.random() - 0.5) * 7)
          : 0;

        const mScale = isBoss ? 1.85 : 1.75;
        const mLogical = isBoss ? 60 : 36;
        const mSize = mLogical * mScale;
        const drawX = pos.x + lungeX + recoilX - (isBoss ? 22 : 0);
        const drawY = pos.y + castLiftY - (isBoss ? 24 : 0);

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
        drawHpBar(ctx, barX, barY, barW, enemy.hp, enemy.maxHp, enemy.shield, false);

        if (enemy.intent) {
          ctx.font = 'bold 8.5px "Noto Sans Thai", sans-serif';
          ctx.textAlign = 'center';
          const tagColor =
            enemy.intent.type === 'aoe'
              ? '#ff4d8d'
              : enemy.intent.type === 'buff'
                ? '#67e8f9'
                : enemy.intent.type === 'heavy'
                  ? '#ffd166'
                  : enemy.intent.effect
                    ? '#fb923c'
                    : '#cbd5e1';
          const textW = ctx.measureText(enemy.intent.label).width;
          const pillW = Math.max(barW + 8, Math.ceil(textW) + 10);
          const centerX = drawX + mSize / 2;
          const pillX = Math.max(6, Math.min(LOGICAL_W - pillW - 6, Math.round(centerX - pillW / 2)));
          ctx.fillStyle = 'rgba(12, 9, 22, 0.9)';
          ctx.fillRect(pillX, drawY - 13, pillW, 13);
          ctx.strokeStyle = `${tagColor}aa`;
          ctx.lineWidth = 1;
          ctx.strokeRect(pillX + 0.5, drawY - 12.5, pillW - 1, 12);
          ctx.fillStyle = tagColor;
          ctx.fillText(enemy.intent.label, pillX + pillW / 2, drawY - 3.5);
        }
      });

      // STAGE 2 & 3: Ultra-Epic Hero-Specific & Procedural Multi-Stage Skill VFX!
      if (isActionActive) {
        renderUltraSkillVfx({
          ctx,
          heroId: anim.actorHeroId,
          heroDef,
          vfxType: anim.vfxType,
          skillTier: anim.skillTier,
          accentColor: anim.accentColor,
          signatureVfxColor: anim.signatureVfxColor,
          isSignatureBurst: anim.isSignatureBurst,
          actorSide: anim.actorSide,
          actorCenter,
          targetCenters,
          primaryTarget,
          t,
          timeSec,
        });
      }

      // Signature Weapon Awakened Resonance Cross-Burst!
      if (isActionActive && anim.isSignatureBurst && t >= 0.28 && t <= 0.86) {
        const sigProg = (t - 0.28) / 0.58;
        const sigAlpha = Math.max(0, 1 - sigProg);
        const sigCol = anim.signatureVfxColor || '#ffd166';
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = sigAlpha;
        for (const c of targetCenters) {
          ctx.strokeStyle = sigCol;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 14 + sigProg * 68, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(c.x - 42, c.y - 32);
          ctx.lineTo(c.x + 42, c.y + 32);
          ctx.moveTo(c.x + 42, c.y - 32);
          ctx.lineTo(c.x - 42, c.y + 32);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Luminous Multi-Shape Ultra Particles!
      for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
        const p = anim.particles[i];
        p.life -= effectiveDt;
        if (p.life <= 0) {
          anim.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * effectiveDt;
        p.x += p.vx * effectiveDt;
        p.y += p.vy * effectiveDt;
        p.angle += p.spin * effectiveDt;
        drawUltraParticle(ctx, p);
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
        ctx.font = pop.big ? 'bold 15px Silkscreen, monospace' : 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0e0b1a';
        ctx.fillText(pop.text, Math.round(pop.x) + 1.5, Math.round(pop.y) + 1.5);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore(); // End Camera Transform!

      // ===== SCREEN-SPACE CINEMATIC LETTERBOX & SKILL BANNER =====
      if (letterboxH > 0) {
        ctx.save();
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.fillStyle = '#06040d';
        ctx.fillRect(0, 0, LOGICAL_W, letterboxH);
        ctx.fillRect(0, LOGICAL_H - letterboxH, LOGICAL_W, letterboxH);
        ctx.restore();
      }

      if (isActionActive && anim.actorSide === 'enemy' && anim.skillTier !== 's1' && !anim.skillName.includes('ต่อเนื่อง') && !anim.skillName.includes('ข้ามเทิร์น')) {
        const slideIn = t < 0.16 ? easeOutCubic(t / 0.16) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const bw = 216;
        const bx = Math.round(LOGICAL_W + 14 - slideIn * (bw + 24));
        const by = Math.max(8, letterboxH + 4);
        ctx.save();
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.fillStyle = 'rgba(28, 6, 18, 0.92)';
        ctx.beginPath();
        ctx.moveTo(bx + 12, by);
        ctx.lineTo(bx + bw + 12, by);
        ctx.lineTo(bx + bw, by + 20);
        ctx.lineTo(bx, by + 20);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = anim.accentColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 9.5px "Noto Sans Thai", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffe4ea';
        const prefix = anim.skillTier === 's3' ? 'WARNING' : 'ENEMY';
        ctx.fillText(`${prefix} · ${anim.skillName}`.slice(0, 32), bx + bw - 4, by + 13.5);
        ctx.restore();
      }

      if (isActionActive && anim.actorSide === 'ally' && (anim.skillTier !== 's1' || anim.isSignatureBurst)) {
        const slideIn = t < 0.16 ? easeOutCubic(t / 0.16) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const bx = Math.round(-240 + slideIn * 252);
        const by = Math.max(8, letterboxH + 4);
        ctx.save();
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.fillStyle = 'rgba(10, 6, 24, 0.9)';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 236, by);
        ctx.lineTo(bx + 222, by + 22);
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
        ctx.fillText(label.slice(0, 36), bx + 8, by + 15);
        ctx.restore();
      }

      // STAGE 4: TRUE GPU WEBGL2 POST-PROCESSING SHADER PASS!
      // (Shockwave Displacement + RGB Chromatic Split + 8-Tap Bloom + Radial Blur + Manga Impact Frame!)
      if (compositor && offscreenCanvasRef.current) {
        const shaderParams = computeSkillShaderParams({
          isActionActive,
          t,
          skillTier: anim.skillTier,
          actorSide: anim.actorSide,
          accentColor: anim.isSignatureBurst ? anim.signatureVfxColor : anim.accentColor,
          isSignatureBurst: anim.isSignatureBurst,
          primaryTarget,
          element: heroDef?.element,
        });
        compositor.render(offscreenCanvasRef.current, shaderParams);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [battle, ownedHeroes, ownedItems]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (battle.phase !== 'player_turn') return;
    const canvas = displayCanvasRef.current;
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
          ref={displayCanvasRef}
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
