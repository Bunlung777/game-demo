/**
 * Ultra-Epic Anime Pixel Skill VFX Engine for QuestBit Pixel RPG!
 *
 * Renders multi-stage Sakuga anime choreography (Domain Backdrop -> Charge Circle ->
 * Signature Hero Animation -> Impact Flash / Ground Cracks / Energy Trails -> Aftermath)
 * across all 100 heroes:
 * - 31 Bespoke Hero Directors (all 30 iconic anime Secret/Mythic/Legendary heroes + Limited Selena)
 * - Procedural Element x Role x Weapon x Rarity x Seed Choreography for all other 69 heroes
 * - Drives GPU WebGL2 ShaderPostParams (Shockwave Displacement, Chromatic Aberration,
 *   Multi-Tap Bloom, Radial Zoom Blur, and Manga Black/White Impact Frames!)
 */

import { HERO_MAP } from '../data/heroes';
import type { HeroDef, HeroElement, Rarity, SkillVfxType } from '../types/game';
import { hexToRgb01, IDLE_SHADER_PARAMS, type ShaderPostParams } from './webglVfxCompositor';

export const ARENA_W = 420;
export const ARENA_H = 236;

export interface Point2D {
  x: number;
  y: number;
}

export type UltraParticleKind = 'spark' | 'ember' | 'shard' | 'orb' | 'slash' | 'ring' | 'feather';

export interface UltraParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  secondaryColor?: string;
  life: number;
  maxLife: number;
  kind: UltraParticleKind;
  gravity: number;
  angle: number;
  spin: number;
  glow: boolean;
}

export interface GroundCrackDecal {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  seed: number;
}

export interface SkillVfxContext {
  ctx: CanvasRenderingContext2D;
  heroId?: string;
  heroDef?: HeroDef | null;
  vfxType: SkillVfxType | string;
  skillTier: 's1' | 's2' | 's3' | 'ult';
  accentColor: string;
  signatureVfxColor: string;
  isSignatureBurst: boolean;
  actorSide: 'ally' | 'enemy';
  actorCenter: Point2D;
  targetCenters: Point2D[];
  primaryTarget: Point2D;
  t: number; // normalized 0..1 across entire skill duration
  timeSec: number;
}

const RARITY_INTENSITY: Record<Rarity, number> = {
  common: 0.78,
  rare: 0.92,
  epic: 1.08,
  legendary: 1.25,
  mythic: 1.42,
  secret: 1.6,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutExpo(x: number): number {
  const c = clamp01(x);
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function seededRand(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function hashHero(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// ============================================================================
// CORE SAKUGA PRIMITIVES (Additive Glow, Magic Circles, Beams, Lightning, Arcs)
// ============================================================================

export function drawMagicCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
  coreColor: string,
  sides = 6
): void {
  if (rx <= 1 || ry <= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));

  // Outer glowing circle
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.stroke();

  // Inner ring
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating sacred star polygon
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  for (let pass = 0; pass < 2; pass += 1) {
    const offset = (pass * Math.PI) / sides;
    ctx.beginPath();
    for (let i = 0; i <= sides; i += 1) {
      const a = (i * Math.PI * 2) / sides + offset;
      const px = Math.cos(a) * rx * 0.88;
      const py = Math.sin(a) * rx * 0.88;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Orbiting rune nodes
  ctx.fillStyle = coreColor;
  for (let i = 0; i < sides; i += 1) {
    const a = (i * Math.PI * 2) / sides;
    ctx.fillRect(Math.cos(a) * rx - 2, Math.sin(a) * rx - 2, 4, 4);
  }
  ctx.restore();
}

export function drawAnimeStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  spikes: number,
  rot: number,
  color: string,
  coreColor = '#ffffff'
): void {
  if (radius <= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.22;
    const a = (i * Math.PI) / spikes;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = coreColor;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? radius * 0.56 : radius * 0.1;
    const a = (i * Math.PI) / spikes;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAnimeSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAng: number,
  endAng: number,
  thickness: number,
  color: string,
  coreColor = '#ffffff'
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';

  // Wide outer neon glow
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = thickness * 2.1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAng, endAng);
  ctx.stroke();

  // Mid energy blade
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAng, endAng);
  ctx.stroke();

  // Razor white core
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = Math.max(1.5, thickness * 0.36);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAng, endAng);
  ctx.stroke();
  ctx.restore();
}

export function drawCrossSlash(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  color: string,
  coreColor = '#ffffff'
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) {
    ctx.restore();
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;

  // Tapered anime blade ribbon (outer)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx + nx * thickness, my + ny * thickness, x2, y2);
  ctx.quadraticCurveTo(mx - nx * thickness, my - ny * thickness, x1, y1);
  ctx.closePath();
  ctx.fill();

  // Tapered white core
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx + nx * thickness * 0.36, my + ny * thickness * 0.36, x2, y2);
  ctx.quadraticCurveTo(mx - nx * thickness * 0.36, my - ny * thickness * 0.36, x1, y1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFractalLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  color: string,
  width: number,
  seed: number,
  branches = 2
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pts: Point2D[] = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i += 1) {
    const f = i / segments;
    const jx = (seededRand(seed + i * 7.3) - 0.5) * 2 * jitter;
    const jy = (seededRand(seed + i * 13.1) - 0.5) * 2 * jitter * 0.55;
    pts.push({
      x: x1 + (x2 - x1) * f + jx,
      y: y1 + (y2 - y1) * f + jy,
    });
  }
  pts.push({ x: x2, y: y2 });

  const trace = () => {
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  };

  ctx.lineJoin = 'miter';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = width * 2.5;
  trace();

  ctx.globalAlpha = 0.95;
  ctx.lineWidth = width;
  trace();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, width * 0.38);
  trace();

  // Sub-branches
  for (let b = 0; b < branches; b += 1) {
    const idx = Math.max(1, Math.min(pts.length - 2, Math.floor(pts.length * (0.3 + b * 0.28))));
    const origin = pts[idx];
    const ang = (seededRand(seed + b * 31) - 0.5) * 1.9;
    const len = 18 + seededRand(seed + b * 47) * 26;
    const bx = origin.x + Math.cos(ang) * len;
    const by = origin.y + Math.sin(ang) * len + 12;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.4, width * 0.45);
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo((origin.x + bx) * 0.5 + (b % 2 === 0 ? 7 : -7), (origin.y + by) * 0.5);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawEnergyBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  outerColor: string,
  midColor: string,
  coreColor: string,
  vp: number,
  rings = 5
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const ang = Math.atan2(dy, dx);
  const pulse = 1 + Math.sin(vp * 42) * 0.14;
  const w = thickness * pulse;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  // Outer aura bloom
  const grad = ctx.createLinearGradient(0, -w * 1.35, 0, w * 1.35);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.28, outerColor);
  grad.addColorStop(0.5, midColor);
  grad.addColorStop(0.72, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, -w * 1.35, len, w * 2.7);

  // Inner hot plasma core
  ctx.fillStyle = midColor;
  ctx.fillRect(0, -w * 0.52, len, w * 1.04);
  ctx.fillStyle = coreColor;
  ctx.fillRect(0, -w * 0.24, len, w * 0.48);

  // Origin charge sphere
  const orbR = w * 1.05;
  const orbGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, orbR);
  orbGrad.addColorStop(0, coreColor);
  orbGrad.addColorStop(0.45, midColor);
  orbGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(0, 0, orbR, 0, Math.PI * 2);
  ctx.fill();

  // Travelling pressure rings along beam
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < rings; i += 1) {
    const rx = ((i / rings + vp * 2.4) % 1) * len;
    ctx.beginPath();
    ctx.ellipse(rx, 0, Math.max(4, w * 0.22), w * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Impact detonation flare at tip
  drawAnimeStarburst(ctx, len, 0, w * 1.45, 6, vp * 8, outerColor, coreColor);
  ctx.restore();
}

export function drawGroundCrack(
  ctx: CanvasRenderingContext2D,
  decal: GroundCrackDecal
): void {
  const alpha = clamp01(decal.life / decal.maxLife);
  ctx.save();
  ctx.translate(decal.x, decal.y);
  ctx.scale(1, 0.38);

  // Scorched crater pit
  ctx.fillStyle = `rgba(6, 4, 14, ${alpha * 0.65})`;
  ctx.beginPath();
  ctx.arc(0, 0, decal.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cracks radiating outward
  ctx.globalCompositeOperation = 'lighter';
  const rays = 8;
  for (let i = 0; i < rays; i += 1) {
    const a = (i * Math.PI * 2) / rays + seededRand(decal.seed + i) * 0.45;
    const len = decal.radius * (0.65 + seededRand(decal.seed + i * 5) * 0.55);
    const midA = a + (seededRand(decal.seed + i * 9) - 0.5) * 0.35;

    ctx.strokeStyle = decal.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(midA) * len * 0.52, Math.sin(midA) * len * 0.52);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = alpha * 0.55;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSharinganEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  mode: 'mangekyo' | 'rinnegan',
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  if (mode === 'mangekyo') {
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius);
    grad.addColorStop(0, '#ff1e42');
    grad.addColorStop(0.72, '#991b1b');
    grad.addColorStop(1, '#09020a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rotating 3-blade pinwheel
    ctx.rotate(rot);
    ctx.fillStyle = '#09020a';
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(radius * 0.65, -radius * 0.38, radius * 0.84, 0);
      ctx.quadraticCurveTo(radius * 0.32, radius * 0.25, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ff1e42';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Rinnegan concentric lavender-violet rings
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius);
    grad.addColorStop(0, '#e9d5ff');
    grad.addColorStop(0.65, '#a855f7');
    grad.addColorStop(1, '#3b0764');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e0538';
    ctx.lineWidth = 2;
    for (let r = 1; r <= 4; r += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, (radius * r) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#0f021e';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// STAGE 1: CINEMATIC DOMAIN EXPANSION / SKY BACKDROP (Drawn Behind Units!)
// ============================================================================

export function drawDomainBackdrop(v: SkillVfxContext): void {
  const { ctx, heroId, skillTier, accentColor, t, timeSec, actorSide } = v;
  if (actorSide === 'enemy') {
    if (skillTier !== 's3') return;
    const env = t < 0.16 ? easeOutCubic(t / 0.16) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
    if (env <= 0.01) return;
    ctx.save();
    ctx.fillStyle = `rgba(14, 3, 18, ${0.42 * env})`;
    ctx.fillRect(-50, -50, ARENA_W + 100, ARENA_H + 100);
    const g = ctx.createRadialGradient(ARENA_W * 0.65, ARENA_H * 0.5, 16, ARENA_W * 0.65, ARENA_H * 0.5, 220);
    g.addColorStop(0, `${accentColor}44`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-50, -50, ARENA_W + 100, ARENA_H + 100);
    ctx.restore();
    return;
  }
  if (skillTier === 's1') return;

  const isUlt = skillTier === 'ult';
  const env = t < 0.16 ? easeOutCubic(t / 0.16) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
  if (env <= 0.01) return;

  ctx.save();
  // Base dramatic darkening
  const darkAlpha = (isUlt ? 0.68 : skillTier === 's3' ? 0.45 : 0.3) * env;
  ctx.fillStyle = `rgba(6, 4, 18, ${darkAlpha})`;
  ctx.fillRect(-50, -50, ARENA_W + 100, ARENA_H + 100);

  // Hero-specific Domain Expansion backgrounds on S3 / ULT!
  if (heroId === 'h_sec_aether' && (isUlt || skillTier === 's3')) {
    // GOJO: Infinite Void — Cosmic Black Hole Horizon & Starfield!
    ctx.fillStyle = `rgba(2, 4, 16, ${0.85 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
    ctx.globalCompositeOperation = 'lighter';
    const cx = ARENA_W * 0.56;
    const cy = ARENA_H * 0.44;
    const haloGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 150);
    haloGrad.addColorStop(0, 'rgba(0,0,0,0)');
    haloGrad.addColorStop(0.28, `rgba(255,255,255,${0.7 * env})`);
    haloGrad.addColorStop(0.45, `rgba(168,85,247,${0.55 * env})`);
    haloGrad.addColorStop(0.7, `rgba(56,189,248,${0.3 * env})`);
    haloGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2 + timeSec * 0.8;
      const dist = 36 + seededRand(i * 19) * 185;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#38bdf8' : '#c084fc';
      ctx.fillRect(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist * 0.65, 2, 2);
    }
  } else if (heroId === 'h_sec_nyx' && (isUlt || skillTier === 's3')) {
    // ITACHI: Blood-Red Tsukuyomi Sky + Giant Mangekyo Sharingan!
    ctx.fillStyle = `rgba(85, 6, 18, ${0.58 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
    drawSharinganEye(ctx, ARENA_W * 0.55, 76, 44 * env, timeSec * 3.5, 'mangekyo', 0.52 * env);
  } else if (heroId === 'h_obsidian' && isUlt) {
    // SASUKE: Rinnegan Storm Sky!
    ctx.fillStyle = `rgba(38, 8, 68, ${0.55 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
    drawSharinganEye(ctx, ARENA_W * 0.54, 72, 42 * env, timeSec * 2, 'rinnegan', 0.48 * env);
  } else if (heroId === 'h_sec_zeus' && isUlt) {
    // ICHIGO: Pitch-Black Mugetsu Void!
    ctx.fillStyle = `rgba(2, 0, 6, ${0.88 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
  } else if (heroId === 'h_myth_crimson' && isUlt) {
    // SUKUNA: Malevolent Shrine Blood Sky + Torii Silhouette!
    ctx.fillStyle = `rgba(75, 4, 12, ${0.65 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
    ctx.fillStyle = `rgba(12, 2, 6, ${0.7 * env})`;
    // Shrine torii roof silhouette in background
    ctx.fillRect(150, 56, 120, 8);
    ctx.fillRect(166, 64, 12, 85);
    ctx.fillRect(242, 64, 12, 85);
    ctx.fillRect(158, 46, 104, 7);
  } else if (heroId === 'h_selena_eclipse' && (isUlt || skillTier === 's3')) {
    // SELENA: Twin Sun & Crescent Moon Solar Eclipse!
    const cx = ARENA_W * 0.54;
    const cy = 66;
    ctx.globalCompositeOperation = 'lighter';
    const corona = ctx.createRadialGradient(cx, cy, 18, cx, cy, 78);
    corona.addColorStop(0, `rgba(255, 220, 110, ${0.85 * env})`);
    corona.addColorStop(0.5, `rgba(192, 132, 252, ${0.4 * env})`);
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0b0618';
    ctx.beginPath();
    ctx.arc(cx, cy, 22 * env, 0, Math.PI * 2);
    ctx.fill();
  } else if (heroId === 'h_sec_glacia' && isUlt) {
    // LUFFY GEAR 5: Golden Liberation Storm Clouds!
    ctx.fillStyle = `rgba(48, 30, 8, ${0.42 * env})`;
    ctx.fillRect(-40, -40, ARENA_W + 80, ARENA_H + 80);
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = `rgba(255, 240, 190, ${0.24 * env})`;
      ctx.beginPath();
      ctx.arc(55 + i * 56, 26 + Math.sin(timeSec * 4 + i) * 5, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (heroId === 'h_myth_solarius' && isUlt) {
    // ESCANOR: Blazing High Noon Sun!
    ctx.globalCompositeOperation = 'lighter';
    const sg = ctx.createRadialGradient(210, 48, 12, 210, 48, 125);
    sg.addColorStop(0, `rgba(255, 250, 200, ${0.85 * env})`);
    sg.addColorStop(0.45, `rgba(255, 140, 30, ${0.5 * env})`);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  }

  // Dynamic Diagonal Anime Speedlines!
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = (isUlt ? 0.52 : 0.28) * env;
  ctx.strokeStyle = accentColor;
  const lineCount = isUlt ? 22 : 12;
  for (let i = 0; i < lineCount; i += 1) {
    const speed = isUlt ? 290 : 180;
    const ly = ((i * 23 + timeSec * speed) % (ARENA_H + 90)) - 45;
    ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(-30, ly + 26);
    ctx.lineTo(ARENA_W + 30, ly - 26);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// STAGE 2: BESPOKE HERO CHOREOGRAPHIES (ALL 30 ICONIC ANIME + SELENA!)
// ============================================================================

function renderBespokeHeroVfx(v: SkillVfxContext, vp: number): boolean {
  const { ctx, heroId, skillTier, actorCenter, targetCenters, primaryTarget, accentColor, timeSec } = v;
  const isUlt = skillTier === 'ult';
  const isS3 = skillTier === 's3';
  const isS2 = skillTier === 's2';

  switch (heroId) {
    // ---- LIMITED HERO: SIX PATHS MADARA (Double Meteor & Truth-Seeking Orbs!) ----
    case 'h_madara_sixpaths': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (isUlt) {
        const cx = primaryTarget.x;
        const cy = primaryTarget.y;
        const dropY = -40 + easeOutCubic(vp) * (cy + 36);
        const g1 = ctx.createRadialGradient(cx - 26, dropY, 4, cx - 26, dropY, 54);
        g1.addColorStop(0, '#ffffff');
        g1.addColorStop(0.35, '#c084fc');
        g1.addColorStop(0.75, '#581c87');
        g1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(cx - 26, dropY, 54, 0, Math.PI * 2);
        ctx.fill();
        drawMagicCircle(ctx, cx, cy, 32 + easeOutExpo(vp) * 84, 16 + easeOutExpo(vp) * 32, vp * 6, '#c084fc', '#f8fafc', 6);
        for (const tc of targetCenters) {
          drawFractalLightning(ctx, cx, dropY, tc.x, tc.y, 7, 18, '#e879f9', 3.2, Math.floor(vp * 28), 3);
        }
      } else {
        drawEnergyBeam(ctx, actorCenter.x + 24, actorCenter.y - 6, primaryTarget.x, primaryTarget.y, isS2 ? 26 : 16, '#581c87', '#c084fc', '#ffffff', vp, 6);
        drawMagicCircle(ctx, primaryTarget.x, primaryTarget.y, 24 + vp * 30, 24 + vp * 30, vp * 7, '#a855f7', '#ffffff', 6);
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 1. LORD BEERUS: Hakai Violet Erasure Orb & Destruction Nova ----
    case 'h_sec_beerus': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const orbX = actorCenter.x + (primaryTarget.x - actorCenter.x) * easeOutCubic(Math.min(1, vp * 1.4));
      const orbY = actorCenter.y - 16 + (primaryTarget.y - (actorCenter.y - 16)) * easeOutCubic(Math.min(1, vp * 1.4));
      const r = isUlt ? 24 + easeOutExpo(vp) * 86 : 16 + easeOutExpo(vp) * 44;
      const g = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, '#e879f9');
      g.addColorStop(0.7, '#7e22ce');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(orbX, orbY, r, 0, Math.PI * 2);
      ctx.fill();
      drawMagicCircle(ctx, orbX, orbY, r * 0.88, r * 0.88, vp * 7, '#d946ef', '#ffffff', 8);
      if (isUlt || isS3) {
        for (const tc of targetCenters) {
          drawFractalLightning(ctx, orbX, orbY, tc.x, tc.y, 7, 18, '#e879f9', 3, Math.floor(vp * 28), 3);
        }
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 2. ULTIMATE MADOKA: Cosmic Rose Bow Beam & Starlight Petals ----
    case 'h_sec_madoka': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawMagicCircle(ctx, actorCenter.x, actorCenter.y + 12, 36 + vp * 30, 14 + vp * 10, vp * 4, '#f9a8d4', '#fff1f2', 8);
      if (isUlt || isS3) {
        for (const tc of targetCenters) {
          drawEnergyBeam(ctx, tc.x, 0, tc.x, tc.y + 24, isUlt ? 28 : 16, '#ec4899', '#fbcfe8', '#ffffff', vp, 5);
          drawAnimeStarburst(ctx, tc.x, tc.y - 10, (isUlt ? 34 : 22) * (1 - vp * 0.35), 10, vp * 4, '#f472b6', '#ffffff');
        }
      } else {
        drawEnergyBeam(ctx, actorCenter.x + 26, actorCenter.y - 6, primaryTarget.x, primaryTarget.y, 16, '#f472b6', '#fbcfe8', '#ffffff', vp, 4);
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 3. SHINRABANSHOMAN: Adolla Solar Wings & Supernova Kick ----
    case 'h_sec_shinra': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawEnergyBeam(ctx, actorCenter.x + 18, actorCenter.y, ARENA_W + 20, primaryTarget.y, isUlt ? 46 : 26, '#dc2626', '#f97316', '#fef08a', vp, 8);
      for (const tc of targetCenters) {
        drawAnimeStarburst(ctx, tc.x, tc.y, (isUlt ? 54 : 32) * easeOutExpo(vp), 12, vp * 9, '#fb923c', '#ffffff');
        drawCrossSlash(ctx, tc.x - 42, tc.y - 36, tc.x + 42, tc.y + 36, 12 * (1 - vp * 0.4), '#fbbf24', '#ffffff');
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 4. WHIS: Temporal Rewind Concentric Angel Rings ----
    case 'h_myth_whis': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cx = isUlt || isS2 || isS3 ? actorCenter.x + 40 : primaryTarget.x;
      const cy = isUlt || isS2 || isS3 ? actorCenter.y - 10 : primaryTarget.y;
      drawMagicCircle(ctx, cx, cy, 24 + easeOutExpo(vp) * 86, 24 + easeOutExpo(vp) * 86, -vp * 8, '#38bdf8', '#e0f2fe', 12);
      drawMagicCircle(ctx, cx, cy, 18 + easeOutExpo(vp) * 58, 18 + easeOutExpo(vp) * 58, vp * 6, '#bae6fd', '#ffffff', 6);
      for (const tc of targetCenters) {
        drawAnimeStarburst(ctx, tc.x, tc.y - 12, 26 * (1 - vp * 0.3), 8, -vp * 5, '#7dd3fc', '#ffffff');
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 5. AQUA: Sacred Resurrection Water Pillar ----
    case 'h_myth_aqua': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const tc of targetCenters) {
        drawEnergyBeam(ctx, tc.x, tc.y + 32, tc.x, 0, isUlt ? 34 : 20, '#0284c7', '#38bdf8', '#e0f2fe', vp, 6);
        drawMagicCircle(ctx, tc.x, tc.y + 18, 28 + vp * 16, 10 + vp * 6, vp * 5, '#38bdf8', '#ffffff', 6);
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 6. SAITAMA: Serious Punch Shockwave Cone ----
    case 'h_myth_saitama': {
      if (isUlt || isS3) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sx = actorCenter.x + 26;
        const sy = actorCenter.y - 4;
        drawEnergyBeam(ctx, sx, sy, ARENA_W + 40, sy, isUlt ? 64 : 38, '#ef4444', '#facc15', '#ffffff', vp, 9);
        for (const tc of targetCenters) {
          drawAnimeStarburst(ctx, tc.x, tc.y, (isUlt ? 62 : 36) * easeOutExpo(vp), 14, vp * 3, '#fde047', '#ffffff');
        }
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- NEW GOD 7. AINZ OOAL GOWN: Golden Clock & The Goal of All Life is Death ----
    case 'h_myth_ainz': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cx = primaryTarget.x;
      const cy = primaryTarget.y - 14;
      drawMagicCircle(ctx, cx, cy, 28 + easeOutExpo(vp) * (isUlt ? 94 : 52), 28 + easeOutExpo(vp) * (isUlt ? 94 : 52), vp * 4, '#fbbf24', '#c084fc', 12);
      if (isUlt || isS2) {
        drawEnergyBeam(ctx, cx, 0, cx, cy + 36, isUlt ? 48 : 30, '#581c87', '#a855f7', '#fef08a', vp, 7);
      }
      for (const tc of targetCenters) {
        drawFractalLightning(ctx, cx, cy - 44, tc.x, tc.y, 6, 16, '#c084fc', 2.8, Math.floor(vp * 24), 3);
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 8. YUNO SPIRIT DIVE: Boreas Wind Halberd & Emerald Cyclone ----
    case 'h_myth_yuno': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawEnergyBeam(ctx, actorCenter.x + 24, actorCenter.y - 8, ARENA_W + 20, primaryTarget.y, isUlt ? 42 : 24, '#15803d', '#4ade80', '#ecfdf5', vp, 7);
      for (const tc of targetCenters) {
        drawCrossSlash(ctx, tc.x - 46, tc.y - 44, tc.x + 46, tc.y + 44, 14 * (1 - vp * 0.35), '#4ade80', '#ffffff');
        drawMagicCircle(ctx, tc.x, tc.y + 16, 26 + vp * 22, 10 + vp * 8, vp * 9, '#22c55e', '#ffffff', 4);
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 9. ASTA DEVIL UNION: Crimson-Black Anti-Magic Equinox X-Slash ----
    case 'h_myth_asta': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const tc of targetCenters) {
        drawCrossSlash(ctx, tc.x - 56, tc.y - 48, tc.x + 56, tc.y + 48, (isUlt ? 18 : 12) * (1 - vp * 0.35), '#dc2626', '#18181b');
        drawCrossSlash(ctx, tc.x + 56, tc.y - 48, tc.x - 56, tc.y + 48, (isUlt ? 18 : 12) * (1 - vp * 0.35), '#ef4444', '#fecaca');
        if (isUlt || isS3) {
          drawFractalLightning(ctx, actorCenter.x + 20, actorCenter.y, tc.x, tc.y, 7, 20, '#ef4444', 3.2, Math.floor(vp * 26), 3);
        }
      }
      ctx.restore();
      return true;
    }

    // ---- NEW GOD 10. MEREOLEONA: Purgatory Calidus Brachium Lion Fists ----
    case 'h_myth_mereo': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const tc of targetCenters) {
        drawAnimeStarburst(ctx, tc.x, tc.y, (isUlt ? 58 : 34) * easeOutExpo(vp), 10, vp * 8, '#ea580c', '#fef08a');
        drawCrossSlash(ctx, tc.x - 44, tc.y - 26, tc.x + 44, tc.y + 26, 14 * (1 - vp * 0.4), '#f97316', '#ffffff');
      }
      if (isUlt) {
        drawEnergyBeam(ctx, actorCenter.x + 20, actorCenter.y, ARENA_W + 20, primaryTarget.y, 44, '#b91c1c', '#f97316', '#fef08a', vp, 8);
      }
      ctx.restore();
      return true;
    }

    // ---- 1. GOJO SATORU: Blue + Red -> HOLLOW PURPLE ----
    case 'h_sec_aether': {
      if (isUlt) {
        const cx = actorCenter.x + 48;
        const cy = actorCenter.y - 6;
        if (vp < 0.36) {
          // Blue & Red spheres spiraling inward to merge!
          const p = vp / 0.36;
          const sep = 42 * (1 - easeOutCubic(p));
          const ang = p * Math.PI * 2.5;
          const bx = cx + Math.cos(ang) * sep;
          const by = cy + Math.sin(ang) * sep;
          const rx = cx - Math.cos(ang) * sep;
          const ry = cy - Math.sin(ang) * sep;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 20);
          bg.addColorStop(0, '#ffffff');
          bg.addColorStop(0.45, '#38bdf8');
          bg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, 20, 0, Math.PI * 2);
          ctx.fill();

          const rg = ctx.createRadialGradient(rx, ry, 2, rx, ry, 20);
          rg.addColorStop(0, '#ffffff');
          rg.addColorStop(0.45, '#ef4444');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(rx, ry, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // HOLLOW PURPLE colossal annihilating beam & sphere!
          const bp = (vp - 0.36) / 0.64;
          const reach = easeOutExpo(Math.min(1, bp * 2.2));
          const endX = cx + (ARENA_W + 40 - cx) * reach;
          drawEnergyBeam(ctx, cx, cy, endX, primaryTarget.y, 44 * (1 - bp * 0.3), '#7e22ce', '#c084fc', '#ffffff', bp, 7);
          drawFractalLightning(ctx, cx, cy, endX, primaryTarget.y, 8, 22, '#e879f9', 3.2, Math.floor(vp * 30), 4);
        }
        return true;
      }
      if (isS2 || isS3) {
        const isRed = isS3;
        const col = isRed ? '#ef4444' : '#38bdf8';
        const c = primaryTarget;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const r = isRed ? 16 + easeOutExpo(vp) * 76 : 68 * (1 - vp * 0.65);
        const g = ctx.createRadialGradient(c.x, c.y, 3, c.x, c.y, Math.max(8, r));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, Math.max(8, r), 0, Math.PI * 2);
        ctx.fill();
        drawMagicCircle(ctx, c.x, c.y, Math.max(12, r * 0.85), Math.max(8, r * 0.85), vp * 6, col, '#ffffff', 6);
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 2. ITACHI UCHIHA: Crows, Amaterasu Black Fire, Susanoo Totsuka ----
    case 'h_sec_nyx': {
      if (isUlt) {
        // Colossal Fiery Orange-Crimson Susanoo Slash + Spirit Blade Totsuka!
        const c = primaryTarget;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Ethereal Susanoo guardian silhouette aura behind hero
        const sx = actorCenter.x + 20;
        const sy = actorCenter.y - 26;
        const aura = ctx.createRadialGradient(sx, sy, 8, sx, sy, 74);
        aura.addColorStop(0, '#ffd166');
        aura.addColorStop(0.5, '#ff4500');
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(sx, sy, 74, 0, Math.PI * 2);
        ctx.fill();
        // Spirit sword beam thrust
        drawEnergyBeam(ctx, sx + 22, sy + 14, c.x + 40, c.y, 34 * (1 - vp * 0.35), '#dc2626', '#ff6b1a', '#fff7ed', vp, 6);
        drawCrossSlash(ctx, c.x - 68, c.y - 54, c.x + 68, c.y + 54, 16 * (1 - vp * 0.4), '#ff4500', '#fef08a');
        drawCrossSlash(ctx, c.x + 64, c.y - 52, c.x - 64, c.y + 52, 13 * (1 - vp * 0.4), '#ef4444', '#ffffff');
        ctx.restore();
        return true;
      }
      if (isS2) {
        // AMATERASU: Jet-black flames with burning crimson edge!
        for (const c of targetCenters) {
          ctx.save();
          for (let i = 0; i < 9; i += 1) {
            const fx = c.x + (i - 4) * 9;
            const fh = (24 + Math.sin(vp * 18 + i) * 14) * (1 - vp * 0.3);
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.moveTo(fx - 7, c.y + 18);
            ctx.lineTo(fx, c.y + 18 - fh - 6);
            ctx.lineTo(fx + 7, c.y + 18);
            ctx.fill();
            ctx.fillStyle = '#09020e';
            ctx.beginPath();
            ctx.moveTo(fx - 4.5, c.y + 18);
            ctx.lineTo(fx, c.y + 18 - fh);
            ctx.lineTo(fx + 4.5, c.y + 18);
            ctx.fill();
          }
          ctx.restore();
        }
        return true;
      }
      return false;
    }

    // ---- 3. NARUTO UZUMAKI: Baryon Mode Rasenshuriken & Kurama ----
    case 'h_sec_ignis': {
      if (isUlt || isS3) {
        const travel = easeOutCubic(Math.min(1, vp * 1.85));
        const sx = actorCenter.x + 30 + (primaryTarget.x - actorCenter.x - 30) * travel;
        const sy = actorCenter.y - 8 + (primaryTarget.y - actorCenter.y + 8) * travel;

        // Kurama fiery nine-tail aura streaks from hero
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let tail = 0; tail < 5; tail += 1) {
          const ang = -0.8 + tail * 0.38;
          ctx.strokeStyle = isUlt ? '#ff4500' : '#fb923c';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(actorCenter.x - 6, actorCenter.y);
          ctx.quadraticCurveTo(
            actorCenter.x - 32,
            actorCenter.y + Math.sin(timeSec * 12 + tail) * 26 + ang * 34,
            actorCenter.x - 52,
            actorCenter.y + ang * 54
          );
          ctx.stroke();
        }

        if (vp < 0.54) {
          // Spinning 4-blade Wind Rasenshuriken!
          const r = isUlt ? 34 : 26;
          drawAnimeStarburst(ctx, sx, sy, r, 4, vp * 34, isUlt ? '#ff5733' : '#38bdf8', '#ffffff');
          drawMagicCircle(ctx, sx, sy, r * 0.65, r * 0.65, -vp * 24, '#ffd166', '#ffffff', 4);
        } else {
          // Colossal Expanding Chakra Dome Detonation!
          const dp = (vp - 0.54) / 0.46;
          const domeR = 24 + easeOutExpo(dp) * (isUlt ? 118 : 82);
          const domeG = ctx.createRadialGradient(primaryTarget.x, primaryTarget.y, 6, primaryTarget.x, primaryTarget.y, domeR);
          domeG.addColorStop(0, '#ffffff');
          domeG.addColorStop(0.35, isUlt ? '#ff6b1a' : '#38bdf8');
          domeG.addColorStop(0.72, isUlt ? 'rgba(239, 68, 68, 0.55)' : 'rgba(56, 189, 248, 0.45)');
          domeG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = domeG;
          ctx.beginPath();
          ctx.arc(primaryTarget.x, primaryTarget.y, domeR, 0, Math.PI * 2);
          ctx.fill();
          drawAnimeSlashArc(ctx, primaryTarget.x, primaryTarget.y, domeR * 0.85, dp * 8, dp * 8 + Math.PI * 1.4, 5, '#ffd166');
        }
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 4. LUFFY GEAR 5: Bajrang Gun Giant Haki Fist + Golden Lightning ----
    case 'h_sec_glacia': {
      if (isUlt) {
        const drop = easeOutExpo(Math.min(1, vp * 2.1));
        const fx = primaryTarget.x;
        const fy = -55 + (primaryTarget.y + 42) * drop;
        ctx.save();
        // Colossal Haki-Clad Giant Fist descending from clouds!
        ctx.fillStyle = '#180c1c';
        ctx.strokeStyle = '#ff2e63';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(fx - 46, fy - 52, 92, 68, 16);
        ctx.fill();
        ctx.stroke();
        // Knuckle ridges
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        for (let k = -1; k <= 1; k += 1) {
          ctx.beginPath();
          ctx.moveTo(fx + k * 22, fy - 4);
          ctx.lineTo(fx + k * 22, fy + 15);
          ctx.stroke();
        }
        // Conqueror Haki black-crimson lightning radiating from fist!
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 + vp * 3;
          drawFractalLightning(
            ctx,
            fx,
            fy,
            fx + Math.cos(a) * 95,
            fy + Math.sin(a) * 65,
            5,
            12,
            i % 2 === 0 ? '#ff2e63' : '#ffd166',
            3.2,
            Math.floor(vp * 24) + i * 17,
            1
          );
        }
        if (vp > 0.4) {
          const ip = (vp - 0.4) / 0.6;
          drawMagicCircle(ctx, fx, primaryTarget.y + 18, 22 + ip * 108, 10 + ip * 38, ip * 4, '#ffd166', '#ffffff', 8);
        }
        ctx.restore();
        return true;
      }
      if (isS2) {
        // Gear 5 Lightning Grab!
        for (const c of targetCenters) {
          drawFractalLightning(ctx, actorCenter.x + 20, actorCenter.y - 24, c.x, c.y, 7, 16, '#fde047', 6, Math.floor(vp * 25), 3);
        }
        return true;
      }
      return false;
    }

    // ---- 5. ICHIGO KUROSAKI: Getsuga Tensho & MUGETSU Screen Split ----
    case 'h_sec_zeus': {
      if (isUlt) {
        // MUGETSU: Towering Jet-Black & Crimson Abyssal Pillar Slicing the Arena!
        const reach = easeOutExpo(Math.min(1, vp * 2.2));
        const x = actorCenter.x + 40 + (ARENA_W - actorCenter.x) * reach * 0.72;
        ctx.save();
        // Pitch black slash wall
        ctx.fillStyle = '#05010a';
        ctx.fillRect(x - 24, 0, 48, ARENA_H);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#ff1e42';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(x - 24, 0);
        ctx.lineTo(x - 24, ARENA_H);
        ctx.moveTo(x + 24, 0);
        ctx.lineTo(x + 24, ARENA_H);
        ctx.stroke();
        // Diagonal crimson-white screen cut
        drawCrossSlash(ctx, 20, ARENA_H - 10, ARENA_W - 20, 12, 22 * (1 - vp * 0.45), '#ff1e42', '#ffffff');
        for (const c of targetCenters) {
          drawAnimeStarburst(ctx, c.x, c.y, 48 * (1 - vp * 0.35), 6, vp * 5, '#ff1e42', '#ffffff');
        }
        ctx.restore();
        return true;
      }
      // Getsuga Tensho giant crimson-black crescent wave!
      const gx = actorCenter.x + 24 + (primaryTarget.x - actorCenter.x + 45) * easeOutCubic(vp);
      drawAnimeSlashArc(ctx, gx - 22, primaryTarget.y, 44, -Math.PI * 0.42, Math.PI * 0.42, 12, '#ef4444', '#18050d');
      drawAnimeSlashArc(ctx, gx - 18, primaryTarget.y, 44, -Math.PI * 0.38, Math.PI * 0.38, 4, '#ff2e63', '#ffffff');
      return true;
    }

    // ---- 6. RORONOA ZORO: ASURA 9-SWORD EMERALD CROSS-SCREEN BARRAGE ----
    case 'h_chronos': {
      if (isUlt) {
        // 9 blazing emerald-violet intersecting slashes across the entire battlefield!
        const slashes = Math.min(9, Math.floor(vp * 14) + 1);
        for (let i = 0; i < slashes; i += 1) {
          const sx1 = 150 + seededRand(i * 17) * 55;
          const sy1 = 22 + seededRand(i * 23) * 185;
          const sx2 = 340 + seededRand(i * 31) * 70;
          const sy2 = 22 + seededRand(i * 41) * 185;
          const col = i % 3 === 0 ? '#a855f7' : '#22c55e';
          drawCrossSlash(ctx, sx1, sy1, sx2, sy2, (11 - vp * 4), col, '#ecfdf5');
        }
        drawMagicCircle(ctx, primaryTarget.x, primaryTarget.y + 18, 30 + vp * 84, 12 + vp * 28, vp * 9, '#22c55e', '#c084fc', 9);
        return true;
      }
      if (isS2) {
        // Dragon Twister Tatsumaki Emerald Cyclone!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let ring = 0; ring < 7; ring += 1) {
          const ry = 195 - ring * 26;
          const rw = 20 + ring * 10 + Math.sin(vp * 16 + ring) * 8;
          ctx.strokeStyle = ring % 2 === 0 ? '#22c55e' : '#86efac';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(primaryTarget.x, ry, rw, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 7. TANJIRO KAMADO: HINOKAMI KAGURA SUN WHEEL & FIRE DRAGON ----
    case 'h_phoenixia': {
      if (isUlt || isS2) {
        const c = primaryTarget;
        // Coiling blazing Hinokami Sun Dragon + Solar Wheel!
        drawAnimeSlashArc(ctx, c.x, c.y, 46 + vp * 24, vp * 8, vp * 8 + Math.PI * 1.45, 13, '#ff4500', '#fef08a');
        drawAnimeSlashArc(ctx, c.x, c.y, 32 + vp * 16, -vp * 7, -vp * 7 + Math.PI * 1.35, 9, '#ff7b3b', '#ffffff');
        if (isUlt) {
          // Sinuous fire dragon body sweeping across all enemies
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#ff4500';
          ctx.lineWidth = 16;
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let step = 0; step <= 14; step += 1) {
            const f = step / 14;
            const dx = actorCenter.x + (ARENA_W - actorCenter.x) * Math.min(1, f * vp * 2.2);
            const dy = primaryTarget.y + Math.sin(f * 10 + vp * 12) * 38;
            if (step === 0) ctx.moveTo(dx, dy);
            else ctx.lineTo(dx, dy);
          }
          ctx.stroke();
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.restore();
        }
        return true;
      }
      return false;
    }

    // ---- 8. SASUKE UCHIHA: SUSANOO INDRA'S LIGHTNING ARROW & CHIDORI ----
    case 'h_obsidian': {
      if (isUlt) {
        const reach = easeOutExpo(Math.min(1, vp * 2.1));
        const endX = actorCenter.x + 20 + (ARENA_W + 30 - actorCenter.x) * reach;
        drawEnergyBeam(ctx, actorCenter.x + 22, actorCenter.y - 14, endX, primaryTarget.y, 34 * (1 - vp * 0.35), '#7e22ce', '#38bdf8', '#ffffff', vp, 6);
        for (let i = 0; i < 4; i += 1) {
          drawFractalLightning(ctx, actorCenter.x + 22, actorCenter.y - 14, endX, primaryTarget.y + (i - 1.5) * 20, 8, 16, '#c084fc', 3.4, Math.floor(vp * 28) + i * 19, 2);
        }
        return true;
      }
      // Chidori crackling lance
      for (const c of targetCenters) {
        drawFractalLightning(ctx, actorCenter.x + 16, actorCenter.y, c.x, c.y, 7, 14, '#38bdf8', 4.5, Math.floor(vp * 32), 3);
        drawAnimeStarburst(ctx, c.x, c.y, 36 * (1 - vp * 0.4), 8, vp * 10, '#c084fc', '#ffffff');
      }
      return true;
    }

    // ---- 9. SABER: EXCALIBUR BLINDING GOLDEN PILLAR ----
    case 'h_myth_valkyria': {
      if (isUlt) {
        const reach = easeOutExpo(Math.min(1, vp * 2));
        const endX = actorCenter.x + 24 + (ARENA_W + 30 - actorCenter.x) * reach;
        drawEnergyBeam(ctx, actorCenter.x + 20, actorCenter.y - 4, endX, primaryTarget.y, 46 * (1 - vp * 0.3), '#f59e0b', '#fde047', '#ffffff', vp, 8);
        drawMagicCircle(ctx, actorCenter.x + 14, actorCenter.y + 24, 38, 12, vp * 6, '#ffd166', '#ffffff', 8);
        return true;
      }
      return false;
    }

    // ---- 10. SUKUNA: MALEVOLENT SHRINE 100-SLASH RED LATTICE & FUGA ----
    case 'h_myth_crimson': {
      if (isUlt) {
        // Dense crimson grid of Dismantle & Cleave slashes tearing through the entire enemy side!
        const count = Math.min(18, Math.floor(vp * 28) + 2);
        for (let i = 0; i < count; i += 1) {
          const cx = 195 + seededRand(i * 13) * 180;
          const cy = 48 + seededRand(i * 29) * 140;
          const ang = seededRand(i * 43) * Math.PI;
          const len = 42 + seededRand(i * 53) * 58;
          drawCrossSlash(
            ctx,
            cx - Math.cos(ang) * len,
            cy - Math.sin(ang) * len,
            cx + Math.cos(ang) * len,
            cy + Math.sin(ang) * len,
            7,
            i % 2 === 0 ? '#ef4444' : '#dc2626',
            '#ffffff'
          );
        }
        return true;
      }
      if (isS3) {
        // Fuga Fire Arrow Pillar
        drawEnergyBeam(ctx, actorCenter.x + 20, actorCenter.y - 6, primaryTarget.x + 50, primaryTarget.y, 34 * (1 - vp * 0.35), '#dc2626', '#f97316', '#fef08a', vp, 5);
        return true;
      }
      return false;
    }

    // ---- 11. RIMURU TEMPEST: MEGIDDO SKY PRISM LASER RAIN ----
    case 'h_myth_borealis': {
      if (isUlt) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Floating sky water prisms refracting razor cyan-white lasers onto every target!
        for (let i = 0; i < 8; i += 1) {
          const px = 170 + i * 28;
          const py = 24 + (i % 2) * 14;
          const tgt = targetCenters[i % targetCenters.length] ?? primaryTarget;
          drawAnimeStarburst(ctx, px, py, 14, 4, vp * 8 + i, '#67e8f9', '#ffffff');
          if (vp > 0.2) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 6 * (1 - vp * 0.45);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(tgt.x + (i % 3 - 1) * 12, tgt.y + 8);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 12. KIRITO: STARBURST STREAM 16-HIT TWIN CYAN-BLACK COMBO ----
    case 'h_myth_zephyrus': {
      if (isUlt) {
        const c = primaryTarget;
        const hits = Math.min(16, Math.floor(vp * 22) + 1);
        for (let i = 0; i < hits; i += 1) {
          const ang = (i * 1.17) % (Math.PI * 2);
          const r = 36 + (i % 3) * 14;
          const isBlue = i % 2 === 0;
          drawCrossSlash(
            ctx,
            c.x - Math.cos(ang) * r,
            c.y - Math.sin(ang) * r,
            c.x + Math.cos(ang) * r,
            c.y + Math.sin(ang) * r,
            8,
            isBlue ? '#38bdf8' : '#a855f7',
            '#ffffff'
          );
        }
        drawAnimeStarburst(ctx, c.x, c.y, 44 * Math.sin(vp * Math.PI), 8, vp * 12, '#67e8f9', '#ffffff');
        return true;
      }
      return false;
    }

    // ---- 13. ESCANOR: CRUEL SUN & THE ONE SOLAR DETONATION ----
    case 'h_myth_solarius': {
      if (isUlt || isS2) {
        const c = primaryTarget;
        const drop = easeOutCubic(Math.min(1, vp * 1.7));
        const sunY = isUlt ? 34 + (c.y - 34) * drop : c.y - 24 + drop * 24;
        const r = (isUlt ? 54 : 34) * (0.7 + 0.5 * Math.sin(vp * Math.PI));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(c.x, sunY, 4, c.x, sunY, r * 1.45);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, '#fde047');
        g.addColorStop(0.72, '#f97316');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, sunY, r * 1.45, 0, Math.PI * 2);
        ctx.fill();
        drawAnimeStarburst(ctx, c.x, sunY, r * 1.3, 12, vp * 5, '#ffd166', '#ffffff');
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 14. GUTS: BERSERKER ABYSSAL DRAGONSLAYER CLEAVE ----
    case 'h_myth_morpheus': {
      if (isUlt) {
        const c = primaryTarget;
        drawAnimeSlashArc(ctx, c.x - 16, c.y + 8, 72, -Math.PI * 0.72, Math.PI * 0.35, 22 * (1 - vp * 0.35), '#dc2626', '#0a0208');
        drawAnimeSlashArc(ctx, c.x - 14, c.y + 8, 70, -Math.PI * 0.68, Math.PI * 0.32, 6, '#ff2e63', '#ffffff');
        drawCrossSlash(ctx, c.x - 80, c.y - 52, c.x + 84, c.y + 42, 16, '#991b1b', '#fca5a5');
        return true;
      }
      return false;
    }

    // ---- 15. SELENA (LIMITED): TWIN SUN & CRESCENT MOON ECLIPSE ----
    case 'h_selena_eclipse': {
      const c = primaryTarget;
      if (isUlt || isS3) {
        drawAnimeSlashArc(ctx, c.x, c.y, 52 + vp * 26, -Math.PI * 0.6 + vp * 5, Math.PI * 0.5 + vp * 5, 14, '#ffd166', '#ffffff');
        drawAnimeSlashArc(ctx, c.x, c.y, 44 + vp * 22, Math.PI * 0.4 - vp * 5, Math.PI * 1.5 - vp * 5, 12, '#c084fc', '#f5d0fe');
        drawMagicCircle(ctx, c.x, c.y + 16, 26 + vp * 78, 10 + vp * 26, vp * 6, '#ffd166', '#c084fc', 8);
        return true;
      }
      return false;
    }

    // ---- 16. VEGETA ULTRA EGO: FINAL FLASH HAKAI MEGA-CANNON ----
    case 'h_drago': {
      if (isUlt || isS3) {
        const reach = easeOutExpo(Math.min(1, vp * 2.0));
        const endX = actorCenter.x + 24 + (ARENA_W + 30 - actorCenter.x) * reach;
        drawEnergyBeam(
          ctx,
          actorCenter.x + 24,
          actorCenter.y - 2,
          endX,
          primaryTarget.y,
          (isUlt ? 42 : 28) * (1 - vp * 0.3),
          isUlt ? '#9333ea' : '#7e22ce',
          isUlt ? '#fde047' : '#c084fc',
          '#ffffff',
          vp,
          7
        );
        return true;
      }
      return false;
    }

    // ---- 17. KILLUA: KANMURU GODSPEED ZIGZAG THUNDER BLITZ ----
    case 'h_noctis': {
      if (isUlt || isS2 || isS3) {
        const pts: Point2D[] = [
          actorCenter,
          { x: primaryTarget.x - 48, y: primaryTarget.y - 44 },
          { x: primaryTarget.x + 42, y: primaryTarget.y - 24 },
          { x: primaryTarget.x - 36, y: primaryTarget.y + 28 },
          primaryTarget,
        ];
        const segs = isUlt ? pts.length - 1 : 2;
        for (let i = 0; i < segs; i += 1) {
          if (vp >= i * 0.14) {
            drawFractalLightning(ctx, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, 6, 11, '#38bdf8', 5, Math.floor(vp * 30) + i * 11, 2);
          }
        }
        drawAnimeStarburst(ctx, primaryTarget.x, primaryTarget.y, 42 * Math.sin(vp * Math.PI), 6, vp * 12, '#67e8f9', '#ffffff');
        return true;
      }
      return false;
    }

    // ---- 18. ASUNA: MOTHER'S ROSARIO 11-HIT CONSTELLATION CROSS ----
    case 'h_aurora': {
      if (isUlt || isS3) {
        const c = primaryTarget;
        const pts = isUlt ? 11 : 6;
        for (let i = 0; i < pts; i += 1) {
          if (vp < i * 0.05) continue;
          const a = (i / pts) * Math.PI * 2;
          const dist = 34 * (1 - vp * 0.35);
          const px = c.x + Math.cos(a) * dist;
          const py = c.y + Math.sin(a) * dist * 0.75;
          drawCrossSlash(ctx, px - 22, py - 10, px + 22, py + 10, 5, '#ffd166', '#ffffff');
          drawAnimeStarburst(ctx, px, py, 14, 4, vp * 8 + i, '#fb7185', '#ffffff');
        }
        if (isUlt && vp > 0.45) {
          // Final glowing Cross constellation burst!
          drawCrossSlash(ctx, c.x - 68, c.y, c.x + 68, c.y, 14, '#ffd166', '#ffffff');
          drawCrossSlash(ctx, c.x, c.y - 62, c.x, c.y + 62, 14, '#fb7185', '#ffffff');
        }
        return true;
      }
      return false;
    }

    // ---- 19. GILGAMESH: GATE OF BABYLON GOLDEN PORTALS & ENUMA ELISH ----
    case 'h_leg_apollo': {
      if (isUlt) {
        // ENUMA ELISH: Ripping crimson-gold reality spiral!
        const reach = easeOutExpo(Math.min(1, vp * 2));
        const endX = actorCenter.x + 28 + (ARENA_W + 30 - actorCenter.x) * reach;
        drawEnergyBeam(ctx, actorCenter.x + 26, actorCenter.y - 4, endX, primaryTarget.y, 40 * (1 - vp * 0.3), '#dc2626', '#ffd166', '#ffffff', vp, 8);
        drawMagicCircle(ctx, actorCenter.x + 24, actorCenter.y - 4, 34, 34, vp * 12, '#ffd166', '#ef4444', 6);
        return true;
      }
      if (isS3) {
        // GATE OF BABYLON: 9 Golden Ripple Portals firing rain of golden blades!
        for (let i = 0; i < 9; i += 1) {
          const px = 105 + (i % 3) * 28;
          const py = 36 + Math.floor(i / 3) * 34;
          drawMagicCircle(ctx, px, py, 12, 16, vp * 5 + i, '#ffd166', '#ffffff', 4);
          const tgt = targetCenters[i % targetCenters.length] ?? primaryTarget;
          const travel = clamp01((vp - i * 0.04) * 2.2);
          const bx = px + (tgt.x - px) * travel;
          const by = py + (tgt.y - py) * travel;
          drawCrossSlash(ctx, bx - 18, by - 8, bx + 18, by + 8, 5, '#ffd166', '#ffffff');
        }
        return true;
      }
      return false;
    }

    // ---- 20. FRIEREN: ZOLTRAAK & VOLLZANBEL HELLFIRE / HEX SHIELD ----
    case 'h_leg_freya': {
      if (isUlt) {
        for (const c of targetCenters) {
          drawEnergyBeam(ctx, c.x, 0, c.x, ARENA_H, 32 * (1 - vp * 0.35), '#dc2626', '#f97316', '#fef08a', vp, 5);
          drawMagicCircle(ctx, c.x, c.y + 18, 42, 14, vp * 6, '#ffd166', '#ffffff', 6);
        }
        return true;
      }
      if (isS2) {
        // Iconic Frieren Hexagonal Defensive Magic Barrier!
        for (const c of targetCenters) {
          drawMagicCircle(ctx, c.x, c.y, 34, 34, vp * 2, '#67e8f9', '#ffd166', 6);
        }
        return true;
      }
      return false;
    }

    // ---- 21. GOKU ULTRA INSTINCT: KAMEHAMEHA & SPIRIT BOMB ----
    case 'h_leg_bjorn': {
      if (isUlt || isS2) {
        const reach = easeOutExpo(Math.min(1, vp * 2.1));
        const endX = actorCenter.x + 24 + (ARENA_W + 30 - actorCenter.x) * reach;
        drawEnergyBeam(
          ctx,
          actorCenter.x + 22,
          actorCenter.y,
          endX,
          primaryTarget.y,
          (isUlt ? 46 : 30) * (1 - vp * 0.28),
          '#0284c7',
          '#67e8f9',
          '#ffffff',
          vp,
          8
        );
        return true;
      }
      return false;
    }

    // ---- 22. RENGOKU: 9TH FORM FLAME DRAGON ----
    case 'h_leg_dante': {
      if (isUlt || isS3) {
        const reach = easeOutCubic(Math.min(1, vp * 1.9));
        const endX = actorCenter.x + (ARENA_W - actorCenter.x) * reach;
        drawEnergyBeam(ctx, actorCenter.x + 16, actorCenter.y, endX, primaryTarget.y, 38 * (1 - vp * 0.35), '#dc2626', '#ff7b3b', '#fef08a', vp, 6);
        drawAnimeSlashArc(ctx, primaryTarget.x, primaryTarget.y, 56, -Math.PI * 0.5 + vp * 6, Math.PI * 0.7 + vp * 6, 12, '#ff5733', '#ffd166');
        return true;
      }
      return false;
    }

    // ---- 23. LEVI & MIKASA: ODM SPINNING CYCLONE BLITZ ----
    case 'h_leg_leviathan':
    case 'h_leg_lilith': {
      if (isUlt || isS2) {
        const c = primaryTarget;
        const col = heroId === 'h_leg_leviathan' ? '#38bdf8' : '#ef4444';
        // ODM grapple wires anchoring across arena
        ctx.save();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(actorCenter.x, actorCenter.y);
        ctx.lineTo(c.x + 48, 12);
        ctx.moveTo(actorCenter.x, actorCenter.y);
        ctx.lineTo(c.x - 42, 18);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 4; i += 1) {
          drawAnimeSlashArc(ctx, c.x, c.y, 26 + i * 11, vp * 16 + i * 1.5, vp * 16 + i * 1.5 + Math.PI * 1.3, 7, col, '#ffffff');
        }
        return true;
      }
      return false;
    }

    // ---- 24. ALL MIGHT: UNITED STATES OF SMASH WIND TORNADO ----
    case 'h_leg_titus': {
      if (isUlt || isS3) {
        const c = primaryTarget;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i += 1) {
          const r = 18 + i * 14 + vp * 34;
          ctx.strokeStyle = i % 2 === 0 ? '#ffd166' : '#38bdf8';
          ctx.lineWidth = 4 * (1 - vp * 0.4);
          ctx.beginPath();
          ctx.ellipse(c.x, c.y + 20 - i * 24, r, r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawAnimeStarburst(ctx, c.x, c.y, 58 * Math.sin(vp * Math.PI), 8, vp * 6, '#ffd166', '#ffffff');
        ctx.restore();
        return true;
      }
      return false;
    }

    // ---- 25. MAKIMA: FINGER GUN "BANG!" & CRIMSON CONTROL CHAINS ----
    case 'h_leg_sylvia': {
      if (isUlt || isS2 || isS3) {
        for (const c of targetCenters) {
          drawCrossSlash(ctx, actorCenter.x + 18, actorCenter.y - 8, c.x + 56, c.y, 12 * (1 - vp * 0.4), '#ef4444', '#ffffff');
          drawMagicCircle(ctx, c.x, c.y, 14 + vp * 52, 14 + vp * 52, vp * 5, '#dc2626', '#fb7185', 5);
        }
        return true;
      }
      return false;
    }

    // ---- 26. DENJI: CHAINSAW SHRED SPARKS ----
    case 'h_leg_lucifer': {
      if (isUlt || isS3) {
        const c = primaryTarget;
        for (let i = 0; i < 6; i += 1) {
          const offset = (i - 2.5) * 14;
          drawCrossSlash(ctx, c.x - 58, c.y + offset - 26, c.x + 58, c.y + offset + 26, 9, i % 2 === 0 ? '#f97316' : '#ef4444', '#fef08a');
        }
        return true;
      }
      return false;
    }

    // ---- 27. GIYU: DEAD CALM WATER MIRROR / WATER DRAGON ----
    case 'h_leg_ryoma': {
      if (isUlt || isS2) {
        const c = primaryTarget;
        drawMagicCircle(ctx, c.x, c.y + 18, 22 + vp * 80, 8 + vp * 24, vp * 5, '#38bdf8', '#e0f2fe', 8);
        drawAnimeSlashArc(ctx, c.x, c.y, 44, vp * 10, vp * 10 + Math.PI * 1.5, 11, '#0284c7', '#e0f2fe');
        return true;
      }
      return false;
    }

    // ---- 28. NEZUKO & EMILIA: EXPLODING BLOOD / ABSOLUTE ZERO MANDALA ----
    case 'h_leg_kagura':
    case 'h_leg_seraph': {
      if (isUlt || isS2) {
        const col = heroId === 'h_leg_kagura' ? '#fb7185' : '#67e8f9';
        const sec = heroId === 'h_leg_kagura' ? '#ff2e63' : '#c084fc';
        for (const c of targetCenters) {
          drawMagicCircle(ctx, c.x, c.y + 16, 20 + vp * 56, 8 + vp * 20, vp * 5, col, '#ffffff', 6);
          drawAnimeStarburst(ctx, c.x, c.y - 10, 32 * Math.sin(vp * Math.PI), 6, vp * 4, sec, '#ffffff');
        }
        return true;
      }
      return false;
    }

    default:
      void accentColor;
      return false;
  }
}

// ============================================================================
// STAGE 3: ULTRA-UPGRADED PROCEDURAL VFX ENGINE (ALL 70 OTHER HEROES + S1/S2)
// ============================================================================

function renderProceduralUltraVfx(v: SkillVfxContext, vp: number): void {
  const { ctx, heroId, heroDef, vfxType, skillTier, accentColor, actorCenter, targetCenters, primaryTarget } = v;
  const rarity = heroDef?.rarity ?? 'rare';
  const mult = RARITY_INTENSITY[rarity] * (skillTier === 'ult' ? 1.35 : skillTier === 's3' ? 1.15 : skillTier === 's2' ? 1.0 : 0.78);
  const seed = hashHero(heroId ?? vfxType);
  const sides = 4 + (seed % 5); // 4..8-point unique sacred geometry per hero!

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  switch (vfxType) {
    case 'blizzard': {
      // Giant plunging crystal spears + frost mandala + shattering shock rings!
      drawMagicCircle(ctx, primaryTarget.x, primaryTarget.y + 20, 22 + vp * 68 * mult, 8 + vp * 22 * mult, vp * 5, '#67e8f9', '#ffffff', 6);
      const count = Math.round(7 * mult);
      for (let i = 0; i < count; i += 1) {
        const ix = 185 + i * (180 / Math.max(1, count));
        const iy = -40 + vp * 215 + (i % 3) * 16;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix + 10, iy);
        ctx.lineTo(ix + 5, iy + 36);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix + 4, iy + 2, 2, 24);
      }
      for (const c of targetCenters) {
        drawAnimeStarburst(ctx, c.x, c.y, 26 * mult * (1 - vp * 0.4), 6, vp * 4, '#67e8f9', '#ffffff');
      }
      break;
    }

    case 'thunder': {
      for (const c of targetCenters) {
        drawFractalLightning(ctx, c.x - 10, 0, c.x, c.y + 12, 8, 16, accentColor, 5.5 * mult, seed + Math.floor(vp * 28), 3);
        drawMagicCircle(ctx, c.x, c.y + 18, 16 + vp * 44 * mult, 6 + vp * 15 * mult, vp * 8, '#38bdf8', '#ffffff', sides);
        drawAnimeStarburst(ctx, c.x, c.y, 32 * mult * Math.sin(vp * Math.PI), 6, vp * 10, accentColor, '#ffffff');
      }
      break;
    }

    case 'dragon_breath': {
      const reach = easeOutExpo(Math.min(1, vp * 1.9));
      const endX = actorCenter.x + 22 + (ARENA_W - actorCenter.x) * reach;
      drawEnergyBeam(ctx, actorCenter.x + 20, actorCenter.y - 2, endX, primaryTarget.y, 28 * mult * (1 - vp * 0.35), '#dc2626', accentColor, '#fef08a', vp, 6);
      break;
    }

    case 'void_hole': {
      const c = primaryTarget;
      const r = 42 * mult * Math.sin(vp * Math.PI);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#070112';
      ctx.beginPath();
      ctx.arc(c.x, c.y, Math.max(6, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      drawMagicCircle(ctx, c.x, c.y, Math.max(12, r + 14), Math.max(12, r + 14), vp * 9, accentColor, '#ff2e63', sides);
      for (let i = 0; i < 10; i += 1) {
        const a = (i * Math.PI * 2) / 10 + vp * 4;
        const dist = 74 * (1 - vp * 0.6);
        drawCrossSlash(
          ctx,
          c.x + Math.cos(a) * dist,
          c.y + Math.sin(a) * dist,
          c.x + Math.cos(a) * (dist - 22),
          c.y + Math.sin(a) * (dist - 22),
          3.5,
          accentColor,
          '#ffffff'
        );
      }
      break;
    }

    case 'divine_beam': {
      for (const c of targetCenters) {
        drawEnergyBeam(ctx, c.x, 0, c.x, ARENA_H, 26 * mult * (1 - vp * 0.32), accentColor, '#ffd166', '#ffffff', vp, 5);
        drawMagicCircle(ctx, c.x, 26, 32 * mult, 10, vp * 6, '#ffd166', '#ffffff', sides);
        drawMagicCircle(ctx, c.x, c.y + 18, 22 + vp * 48 * mult, 8 + vp * 16 * mult, -vp * 5, accentColor, '#ffffff', sides);
      }
      break;
    }

    case 'fire_rain':
    case 'supernova': {
      const meteors = Math.round(7 * mult);
      for (let i = 0; i < meteors; i += 1) {
        const mx = 185 + i * (185 / Math.max(1, meteors)) - vp * 42;
        const my = -24 + vp * 205 + (i % 3) * 18;
        drawCrossSlash(ctx, mx + 20, my - 26, mx - 4, my + 12, 7, accentColor, '#fef08a');
      }
      const domeR = vp * (vfxType === 'supernova' ? 98 : 60) * mult;
      const g = ctx.createRadialGradient(primaryTarget.x, primaryTarget.y, 4, primaryTarget.x, primaryTarget.y, Math.max(8, domeR));
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, accentColor);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(primaryTarget.x, primaryTarget.y, Math.max(8, domeR), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'blade_dance':
    case 'assassinate':
    case 'shadow_stab': {
      const slashes = vfxType === 'blade_dance' ? Math.round(6 * mult) : 3;
      for (const c of targetCenters) {
        for (let i = 0; i < slashes; i += 1) {
          if (vp < i * 0.08) continue;
          const ang = (seed + i * 1.15) % Math.PI;
          const len = (36 + (i % 2) * 18) * mult;
          drawCrossSlash(
            ctx,
            c.x - Math.cos(ang) * len,
            c.y - Math.sin(ang) * len,
            c.x + Math.cos(ang) * len,
            c.y + Math.sin(ang) * len,
            (9 - i * 0.6) * (1 - vp * 0.3),
            accentColor,
            '#ffffff'
          );
        }
        drawAnimeStarburst(ctx, c.x, c.y, 32 * mult * Math.sin(vp * Math.PI), 6, vp * 9, accentColor, '#ffffff');
      }
      break;
    }

    case 'heal':
    case 'shield':
    case 'buff': {
      const col = vfxType === 'heal' ? '#56e39f' : vfxType === 'shield' ? '#67e8f9' : accentColor;
      for (const c of targetCenters) {
        drawMagicCircle(ctx, c.x, c.y + 18, 24 + vp * 26 * mult, 8 + vp * 9 * mult, vp * 6, col, '#ffffff', sides);
        // Rising luminous sanctuary pillar
        const pillarH = 68 * Math.sin(vp * Math.PI);
        const grad = ctx.createLinearGradient(c.x, c.y + 20, c.x, c.y - pillarH);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(c.x - 16, c.y + 18 - pillarH, 32, pillarH);
        if (vfxType === 'shield') {
          drawMagicCircle(ctx, c.x, c.y, 26 * mult, 26 * mult, -vp * 3, '#67e8f9', '#ffffff', 6);
        }
      }
      break;
    }

    case 'arcane_bolt': {
      const dir = v.actorSide === 'enemy' ? -1 : 1;
      for (const c of targetCenters) {
        const travel = easeOutCubic(Math.min(1, vp * 1.8));
        const px = actorCenter.x + (c.x - actorCenter.x) * travel;
        const py = actorCenter.y + (c.y - actorCenter.y) * travel;
        drawEnergyBeam(ctx, actorCenter.x + 14 * dir, actorCenter.y, px, py, 12 * mult, accentColor, accentColor, '#ffffff', vp, 3);
        if (vp > 0.42) {
          drawAnimeStarburst(ctx, c.x, c.y, 34 * mult * (1 - (vp - 0.42) / 0.58), 6, vp * 10, accentColor, '#ffffff');
        }
      }
      break;
    }

    case 'pierce':
    case 'judgment': {
      const dir = v.actorSide === 'enemy' ? -1 : 1;
      for (const c of targetCenters) {
        drawCrossSlash(ctx, actorCenter.x + 18 * dir, actorCenter.y, c.x + 48 * dir, c.y, 13 * mult * (1 - vp * 0.35), accentColor, '#ffffff');
        drawMagicCircle(ctx, c.x, c.y, 14 + vp * 44 * mult, 14 + vp * 44 * mult, vp * 7, accentColor, '#ffffff', sides);
      }
      break;
    }

    default: {
      // Slash & enemy attacks with crisp luminous anime arc!
      for (const c of targetCenters) {
        const arcStart = -Math.PI * 0.7 + vp * 2.2;
        drawAnimeSlashArc(ctx, c.x - 8, c.y, 34 * mult, arcStart, arcStart + Math.PI * 1.15, 11 * mult * (1 - vp * 0.35), accentColor, '#ffffff');
        drawAnimeStarburst(ctx, c.x, c.y, 26 * mult * Math.sin(vp * Math.PI), 4, vp * 8, accentColor, '#ffffff');
      }
      break;
    }
  }

  ctx.restore();
}

// ============================================================================
// PUBLIC MASTER ENTRYPOINT FOR ARENA SKILL VFX + PARTICLES + GPU SHADER PARAMS
// ============================================================================

export function renderUltraSkillVfx(v: SkillVfxContext): void {
  const { ctx, t, actorCenter, accentColor, skillTier, actorSide } = v;

  // 1. Pre-cast spinning magic charge circle under acting hero OR casting enemy special! (t = 0.05..0.34)
  if (t >= 0.04 && t <= 0.36 && skillTier !== 's1') {
    const cp = Math.sin(((t - 0.04) / 0.32) * Math.PI);
    const radius = (skillTier === 'ult' ? 42 : skillTier === 's3' ? 32 : 24) * cp;
    drawMagicCircle(
      ctx,
      actorCenter.x,
      actorCenter.y + 24,
      radius,
      radius * 0.34,
      actorSide === 'enemy' ? -t * 14 : t * 14,
      accentColor,
      '#ffffff',
      actorSide === 'enemy' ? 5 : 6
    );
  }

  // 2. Main Impact & Choreography Window (t = 0.22..0.88)
  if (t < 0.22 || t > 0.88) return;
  const vp = clamp01((t - 0.22) / 0.62);
  const fadeAlpha = vp < 0.74 ? 1 : clamp01(1 - (vp - 0.74) / 0.26);

  ctx.save();
  ctx.globalAlpha = fadeAlpha;
  const handledBespoke = actorSide === 'ally' && renderBespokeHeroVfx(v, vp);
  if (!handledBespoke) {
    renderProceduralUltraVfx(v, vp);
  }
  ctx.restore();
}

export function spawnUltraParticles(
  particles: UltraParticle[],
  cracks: GroundCrackDecal[],
  opts: {
    heroId?: string;
    vfxType: string;
    skillTier: 's1' | 's2' | 's3' | 'ult';
    accentColor: string;
    signatureVfxColor: string;
    isSignatureBurst: boolean;
    targetCenters: Point2D[];
  }
): void {
  const { heroId, vfxType, skillTier, accentColor, signatureVfxColor, isSignatureBurst, targetCenters } = opts;
  const heroDef = heroId ? HERO_MAP[heroId] : null;
  const isSupport = vfxType === 'heal' || vfxType === 'shield' || vfxType === 'buff';
  const rarityMult = heroDef ? RARITY_INTENSITY[heroDef.rarity] : 1;
  const baseCount =
    skillTier === 'ult' || isSignatureBurst
      ? 48
      : skillTier === 's3'
        ? 34
        : skillTier === 's2'
          ? 24
          : 14;
  const perTarget = Math.min(72, Math.round(baseCount * rarityMult));

  for (const c of targetCenters) {
    // Persistent ground crack decal on heavy damage skills!
    if (!isSupport && (skillTier === 'ult' || skillTier === 's3' || isSignatureBurst)) {
      cracks.push({
        x: c.x,
        y: c.y + 20,
        radius: skillTier === 'ult' ? 46 : 32,
        color: isSignatureBurst ? signatureVfxColor : accentColor,
        life: 1.55,
        maxLife: 1.55,
        seed: Math.random() * 1000,
      });
    }

    // Expanding shockwave ring particle
    particles.push({
      x: c.x,
      y: c.y,
      vx: 0,
      vy: 0,
      size: skillTier === 'ult' ? 68 : 42,
      color: accentColor,
      secondaryColor: '#ffffff',
      life: 0.42,
      maxLife: 0.42,
      kind: 'ring',
      gravity: 0,
      angle: 0,
      spin: 0,
      glow: true,
    });

    for (let i = 0; i < perTarget; i += 1) {
      const ang = (Math.PI * 2 * i) / perTarget + (Math.random() - 0.5) * 0.5;
      const spd = isSupport ? 22 + Math.random() * 58 : 45 + Math.random() * (skillTier === 'ult' ? 165 : 115);
      const isFeather = heroId === 'h_sec_nyx' && i % 3 === 0;
      const kind: UltraParticleKind = isFeather
        ? 'feather'
        : isSupport
          ? i % 2 === 0
            ? 'orb'
            : 'spark'
          : i % 5 === 0
            ? 'slash'
            : i % 4 === 0
              ? 'shard'
              : i % 3 === 0
                ? 'ember'
                : 'spark';

      particles.push({
        x: c.x + (Math.random() - 0.5) * 14,
        y: c.y + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: isSupport ? -35 - Math.random() * 75 : Math.sin(ang) * spd - 30,
        size: kind === 'slash' ? 11 + Math.random() * 10 : kind === 'orb' ? 4 + Math.random() * 4 : 2.5 + Math.random() * 3.5,
        color: isFeather
          ? '#12081a'
          : i % 4 === 0
            ? '#ffffff'
            : i % 2 === 0
              ? accentColor
              : signatureVfxColor,
        life: 0.4 + Math.random() * 0.55,
        maxLife: 0.95,
        kind,
        gravity: isSupport ? -24 : kind === 'ember' ? -30 : 140,
        angle: ang,
        spin: (Math.random() - 0.5) * 10,
        glow: !isFeather,
      });
    }
  }
}

export function drawUltraParticle(ctx: CanvasRenderingContext2D, p: UltraParticle): void {
  const ratio = clamp01(p.life / p.maxLife);
  ctx.save();
  if (p.glow) ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ratio;

  if (p.kind === 'ring') {
    const progress = 1 - ratio;
    const r = 8 + easeOutExpo(progress) * p.size;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.2, 4.5 * ratio);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.kind === 'slash') {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size * 0.5, -1.2, p.size, 2.4);
  } else if (p.kind === 'orb') {
    const r = p.size * (0.4 + 0.6 * ratio);
    const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r * 1.8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, p.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'shard' || p.kind === 'feather') {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.lineTo(p.size * 0.55, 0);
    ctx.lineTo(0, p.size);
    ctx.lineTo(-p.size * 0.55, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // Crisp glowing spark / ember with velocity tail
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.5, p.size * 0.7);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 2, 2);
  }
  ctx.restore();
}

export function computeSkillShaderParams(opts: {
  isActionActive: boolean;
  t: number;
  skillTier: 's1' | 's2' | 's3' | 'ult';
  actorSide: 'ally' | 'enemy';
  accentColor: string;
  isSignatureBurst: boolean;
  primaryTarget: Point2D;
  element?: HeroElement;
}): ShaderPostParams {
  if (!opts.isActionActive) return IDLE_SHADER_PARAMS;

  const { t, skillTier, actorSide, accentColor, isSignatureBurst, primaryTarget } = opts;
  const [tr, tg, tb] = hexToRgb01(accentColor);
  const cx = clamp01(primaryTarget.x / ARENA_W);
  const cy = clamp01(primaryTarget.y / ARENA_H);

  const isUlt = skillTier === 'ult';
  const isHeavy = isUlt || skillTier === 's3' || isSignatureBurst;

  // Expanding GPU shockwave right after impact (t = 0.28..0.82)
  let shockRadius = 0;
  let shockStrength = 0;
  if (t >= 0.28 && t <= 0.82) {
    const sp = (t - 0.28) / 0.54;
    shockRadius = 0.04 + easeOutCubic(sp) * (isUlt ? 1.08 : isHeavy ? 0.82 : 0.52);
    shockStrength = (1 - sp) * (isUlt ? 0.046 : isHeavy ? 0.03 : actorSide === 'ally' ? 0.015 : 0.012);
  }

  // Chromatic aberration RGB split punch on hit!
  let chromatic = 0;
  if (t >= 0.27 && t <= 0.64) {
    const cp = Math.sin(((t - 0.27) / 0.37) * Math.PI);
    chromatic = cp * (isUlt ? 0.021 : isHeavy ? 0.013 : 0.005);
  }

  // Radial zoom blur on dash/cast and impact
  let radialBlur = 0;
  if (actorSide === 'ally' && isHeavy && t >= 0.2 && t <= 0.62) {
    radialBlur = Math.sin(((t - 0.2) / 0.42) * Math.PI) * (isUlt ? 0.026 : 0.014);
  }

  // 2-frame Anime Manga Black-and-White Impact Frame on S3/ULT/Signature!
  let impactInvert = 0;
  if (actorSide === 'ally' && isHeavy) {
    if (t >= 0.31 && t <= 0.355) impactInvert = isUlt ? 0.92 : 0.55;
    else if (isUlt && t >= 0.55 && t <= 0.585) impactInvert = 0.72;
  }

  // Screen additive flash right after impact frame
  let flash = 0;
  if (actorSide === 'ally') {
    if (t >= 0.355 && t <= 0.42) {
      flash = (1 - (t - 0.355) / 0.065) * (isUlt ? 0.55 : isHeavy ? 0.35 : 0.16);
    }
  }

  // GPU Bloom Intensity
  const bloom = isUlt ? 1.18 : isHeavy ? 0.85 : skillTier === 's2' ? 0.58 : 0.34;

  // Domain Color Tint & Vignette
  const env = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
  const tintStrength = actorSide === 'ally' && skillTier !== 's1' ? (isUlt ? 0.26 : 0.14) * env : 0;
  const vignette = 0.12 + (isUlt ? 0.46 : isHeavy ? 0.28 : 0.1) * env;

  return {
    centerX: cx,
    centerY: cy,
    shockRadius,
    shockStrength,
    chromatic,
    bloom,
    radialBlur,
    impactInvert,
    flash,
    tintR: tr,
    tintG: tg,
    tintB: tb,
    tintStrength,
    vignette,
  };
}
