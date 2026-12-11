/**
 * Per-Skill Procedural Anime Sound Engine (Web Audio API) for QuestBit Pixel RPG!
 *
 * Synthesizes crisp, studio-compressed, distinct sound signatures for EVERY hero & skill:
 * - Hero-specific iconic audio motifs for all 30 Anime Legends + Selena
 *   (Gojo Hollow Purple hum/snap/blast, Luffy Gear 5 Drums of Liberation, Sasuke 1000-bird Chidori,
 *    Itachi Mangekyo chime & Amaterasu, Naruto spinning Rasenshuriken, Ichigo Mugetsu void cut,
 *    Zoro multi-katana clang, Tanjiro Water flow vs Hinokami Fire roar, Sukuna shrine gong + rapid cuts,
 *    Kirito 16-hit dual chime, Denji revving chainsaw, Makima "Bang!", Killua electric zips, etc.)
 * - Deterministic per-skill pitch/timbre fingerprint across all 400 skills
 * - Tactical combat mechanic audio layers (Multi-Hit cascade, DoT detonation, Extra Turn warp,
 *   Stun/Freeze lock, Armor Break shatter, Invincible dome, Cleanse/Revive harp, Counter clang)
 */

import { HERO_MAP } from '../data/heroes';
import type { BattleActionVisual, SkillDef } from '../types/game';

export interface SynthPrimitives {
  ctx: AudioContext;
  out: AudioNode;
  tone: (
    freq: number,
    duration: number,
    type?: OscillatorType,
    volume?: number,
    delay?: number,
    endFreq?: number
  ) => void;
  noise: (
    duration: number,
    volume?: number,
    delay?: number,
    filterType?: BiquadFilterType,
    freq?: number,
    endFreq?: number,
    q?: number
  ) => void;
  subDrop: (startFreq: number, endFreq: number, duration: number, volume?: number, delay?: number) => void;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Plays iconic hero-specific sound motif. Returns true if a full bespoke signature played. */
function playBespokeHeroAudio(
  s: SynthPrimitives,
  heroId: string,
  tier: 's1' | 's2' | 's3' | 'ult',
  skill: SkillDef | undefined
): boolean {
  const isUlt = tier === 'ult';

  switch (heroId) {
    // ---- NEW GODS: Beerus Hakai, Madoka Cosmic Harp, Shinra Adolla, Whis Rewind, Ainz Clock, Saitama Punch, Yuno Wind, Asta Anti-Magic, Mereoleona Roar ----
    case 'h_sec_beerus': {
      s.subDrop(160, 28, isUlt ? 0.72 : 0.42, 0.24, 0.04);
      s.tone(220, isUlt ? 0.5 : 0.28, 'sawtooth', 0.1, 0.02, 58);
      s.noise(isUlt ? 0.55 : 0.3, 0.14, 0.06, 'lowpass', 1400, 180);
      return true;
    }
    case 'h_sec_madoka':
    case 'h_myth_whis':
    case 'h_myth_aqua': {
      const notes = heroId === 'h_sec_madoka' ? [523, 659, 784, 1046, 1318] : heroId === 'h_myth_whis' ? [880, 784, 659, 988, 1318] : [587, 698, 880, 1174];
      notes.forEach((f, i) => s.tone(f, isUlt ? 0.26 : 0.16, 'sine', 0.085, i * 0.055));
      if (isUlt) s.noise(0.4, 0.08, 0.1, 'bandpass', 1800, 3200, 3);
      return true;
    }
    case 'h_sec_shinra':
    case 'h_myth_mereo': {
      s.subDrop(190, 42, isUlt ? 0.6 : 0.35, 0.2, 0.03);
      s.noise(isUlt ? 0.52 : 0.3, 0.15, 0.02, 'bandpass', 650, 2600, 2);
      s.tone(440, 0.28, 'sawtooth', 0.09, 0.05, 160);
      return true;
    }
    case 'h_myth_saitama': {
      s.subDrop(240, 24, isUlt ? 0.75 : 0.42, 0.26, 0.02);
      s.noise(isUlt ? 0.48 : 0.24, 0.18, 0.02, 'lowpass', 1800, 140);
      return true;
    }
    case 'h_myth_ainz': {
      // Ominous clock chime + dark death resonance
      [440, 415, 392, 311].forEach((f, i) => s.tone(f, 0.2, 'triangle', 0.085, i * 0.07));
      s.subDrop(140, 32, isUlt ? 0.68 : 0.4, 0.22, 0.14);
      return true;
    }
    case 'h_myth_yuno':
    case 'h_myth_asta': {
      for (let i = 0; i < (isUlt ? 4 : 2); i += 1) {
        s.noise(0.08, 0.11, i * 0.06, 'bandpass', heroId === 'h_myth_yuno' ? 2200 : 900, heroId === 'h_myth_yuno' ? 3800 : 320, 3);
        s.tone(heroId === 'h_myth_yuno' ? 680 + i * 110 : 280 - i * 35, 0.12, 'sawtooth', 0.085, i * 0.06);
      }
      if (isUlt) s.subDrop(170, 38, 0.48, 0.2, 0.2);
      return true;
    }

    // ---- GOJO SATORU: Infinity hum, Blue pull, Red repulsion, Hollow Purple! ----
    case 'h_sec_aether': {
      if (isUlt) {
        // Blue orbit + Red orbit converging -> finger snap -> cosmic Hollow Purple blast!
        s.tone(330, 0.22, 'sine', 0.08, 0, 620);
        s.tone(520, 0.22, 'triangle', 0.07, 0.03, 280);
        s.noise(0.04, 0.14, 0.22, 'bandpass', 2800, 1200, 4); // Finger snap!
        s.subDrop(180, 32, 0.65, 0.22, 0.25);
        s.tone(240, 0.52, 'sawtooth', 0.09, 0.25, 72);
        s.noise(0.55, 0.13, 0.25, 'lowpass', 1900, 220);
        return true;
      }
      if (tier === 's2') {
        // Blue: reverse gravity suction whoosh
        s.tone(180, 0.28, 'sine', 0.1, 0, 560);
        s.noise(0.28, 0.09, 0, 'bandpass', 420, 1800, 3);
        return true;
      }
      if (tier === 's3') {
        // Red: sharp shockwave cannon repulsion
        s.noise(0.05, 0.12, 0, 'highpass', 2400);
        s.subDrop(210, 45, 0.36, 0.16, 0.04);
        s.noise(0.28, 0.11, 0.05, 'lowpass', 2200, 300);
        return true;
      }
      // S1 Mugen: ethereal crystalline infinity shimmer
      s.tone(880, 0.14, 'sine', 0.07, 0, 1320);
      s.tone(1320, 0.16, 'triangle', 0.06, 0.05, 990);
      return true;
    }

    // ---- ITACHI UCHIHA: Mangekyo Sharingan chime, crow flutter, Amaterasu crackle, Susanoo ----
    case 'h_sec_nyx': {
      if (isUlt) {
        // Mangekyo chime + roaring Susanoo spirit blade cleave!
        [1046, 988, 784].forEach((f, i) => s.tone(f, 0.14, 'sine', 0.07, i * 0.055));
        s.subDrop(150, 38, 0.55, 0.18, 0.15);
        s.tone(420, 0.4, 'sawtooth', 0.1, 0.16, 95);
        s.noise(0.45, 0.12, 0.16, 'bandpass', 1500, 380);
        return true;
      }
      if (tier === 's2') {
        // Amaterasu: high-pitched eye ping + crackling black flame ignition
        s.tone(1568, 0.12, 'sine', 0.08, 0, 1174);
        s.noise(0.36, 0.11, 0.06, 'bandpass', 900, 2600, 2);
        s.subDrop(130, 50, 0.25, 0.12, 0.08);
        return true;
      }
      if (tier === 's3') {
        // Tsukuyomi: hypnotic inverted bell resonance
        [659, 622, 587, 880].forEach((f, i) => s.tone(f, 0.18, 'triangle', 0.075, i * 0.06));
        return true;
      }
      // S1 Crow kunai swarm
      for (let i = 0; i < 3; i += 1) {
        s.noise(0.05, 0.07, i * 0.055, 'highpass', 2400);
        s.tone(740 - i * 80, 0.06, 'sawtooth', 0.06, i * 0.055, 420);
      }
      return true;
    }

    // ---- NARUTO UZUMAKI: Spinning Rasengan turbine + Kurama Rasenshuriken! ----
    case 'h_sec_ignis': {
      if (isUlt || tier === 's3') {
        // High-pitched spinning Rasenshuriken wind turbine -> huge chakra dome detonation!
        s.tone(520, 0.26, 'sawtooth', 0.07, 0, 1480);
        s.noise(0.26, 0.09, 0, 'bandpass', 1200, 3400, 4);
        s.subDrop(175, 34, 0.52, 0.2, 0.24);
        s.noise(0.42, 0.13, 0.24, 'lowpass', 1800, 200);
        return true;
      }
      if (tier === 's2') {
        // Shadow clone 4-hit rapid poof & strike flurry!
        for (let i = 0; i < 4; i += 1) {
          s.noise(0.04, 0.07, i * 0.06, 'bandpass', 700, 1800);
          s.tone(420 + i * 90, 0.06, 'square', 0.07, i * 0.06 + 0.02, 180);
        }
        return true;
      }
      // S1 Rasengan swirling spiral
      s.tone(360, 0.18, 'triangle', 0.08, 0, 880);
      s.noise(0.16, 0.08, 0.04, 'bandpass', 1400, 600);
      return true;
    }

    // ---- LUFFY GEAR 5: Drums of Liberation + Rubber Boing + Bajrang Gun Slam! ----
    case 'h_sec_glacia': {
      if (isUlt) {
        // Drums of Liberation (doom-dut-da-da!) -> colossal Bajrang Gun crater slam!
        s.subDrop(120, 58, 0.11, 0.14, 0);
        s.subDrop(145, 72, 0.09, 0.12, 0.1);
        s.subDrop(130, 60, 0.09, 0.12, 0.18);
        s.noise(0.18, 0.1, 0.24, 'highpass', 2400, 600); // Lightning crackle
        s.subDrop(195, 28, 0.62, 0.24, 0.28); // Giant fist crater impact!
        s.noise(0.45, 0.14, 0.28, 'lowpass', 1200, 160);
        return true;
      }
      if (tier === 's3') {
        // Drums of Liberation joyful rhythm!
        const beats = [0, 0.09, 0.16, 0.27, 0.36];
        const freqs = [110, 165, 140, 110, 196];
        beats.forEach((d, i) => s.subDrop(freqs[i] * 1.4, freqs[i] * 0.65, 0.09, 0.13, d));
        s.tone(587, 0.15, 'triangle', 0.07, 0.18, 880);
        return true;
      }
      if (tier === 's2') {
        // Gear 5 rubber boing + lightning bolt
        s.tone(240, 0.14, 'sine', 0.09, 0, 680);
        s.noise(0.24, 0.11, 0.08, 'highpass', 2600, 500);
        s.tone(1320, 0.16, 'sawtooth', 0.08, 0.08, 220);
        return true;
      }
      // S1 Jet Pistol 3-hit rapid rubber snaps
      for (let i = 0; i < 3; i += 1) {
        s.tone(320 + i * 70, 0.06, 'sine', 0.08, i * 0.065, 620);
        s.noise(0.05, 0.08, i * 0.065 + 0.02, 'bandpass', 1200, 400);
      }
      return true;
    }

    // ---- ICHIGO KUROSAKI: Getsuga crescent sweep & Mugetsu pitch-black screen split! ----
    case 'h_sec_zeus': {
      if (isUlt) {
        // Mugetsu: eerie abyssal drop -> brief silence -> catastrophic screen-splitting slash!
        s.subDrop(95, 30, 0.24, 0.15, 0);
        s.tone(1180, 0.18, 'sawtooth', 0.11, 0.24, 140);
        s.noise(0.42, 0.14, 0.24, 'bandpass', 2200, 260);
        s.subDrop(175, 28, 0.58, 0.22, 0.26);
        return true;
      }
      // Getsuga Tensho / Gran Rey Cero dark crimson arc
      s.tone(640, 0.2, 'sawtooth', 0.09, 0, 120);
      s.noise(0.22, 0.1, 0.04, 'bandpass', 1600, 350);
      if (tier === 's3') s.subDrop(140, 40, 0.35, 0.15, 0.06);
      return true;
    }

    // ---- RORONOA ZORO: 3-Sword / 9-Sword Asura ringing katana steel symphony ----
    case 'h_chronos': {
      if (isUlt) {
        // 5 rapid overlapping steel katana draws + Asura finisher clang!
        const pitches = [1100, 1280, 1480, 1680, 1980];
        pitches.forEach((p, i) => {
          s.tone(p, 0.09, 'sawtooth', 0.075, i * 0.055, p * 0.28);
          s.tone(p * 1.4, 0.08, 'triangle', 0.05, i * 0.055);
          s.noise(0.05, 0.07, i * 0.055, 'highpass', 3000);
        });
        s.subDrop(165, 36, 0.45, 0.19, 0.28);
        return true;
      }
      if (tier === 's2') {
        // Tatsumaki swirling wind cyclone + triple blade slash
        s.noise(0.32, 0.09, 0, 'bandpass', 500, 2200, 3);
        [880, 1046, 1244].forEach((f, i) => s.tone(f, 0.08, 'sawtooth', 0.07, i * 0.07, 220));
        return true;
      }
      return false;
    }

    // ---- TANJIRO KAMADO: Flowing Water wave vs Roaring Hinokami Fire Dragon ----
    case 'h_phoenixia': {
      if (tier === 's1') {
        // Water Breathing: smooth flowing liquid filter sweep + crisp blade
        s.noise(0.24, 0.08, 0, 'bandpass', 420, 1650, 4);
        s.tone(620, 0.11, 'triangle', 0.07, 0.05, 310);
        return true;
      }
      if (isUlt || tier === 's2') {
        // Hinokami Kagura: warm blazing solar ignition + dragon fire sweep!
        s.noise(isUlt ? 0.52 : 0.3, 0.12, 0, 'lowpass', 2200, 320);
        s.tone(330, 0.22, 'sawtooth', 0.08, 0, 660);
        if (isUlt) {
          s.subDrop(170, 36, 0.5, 0.2, 0.16);
          [523, 659, 784, 1046].forEach((f, i) => s.tone(f, 0.16, 'triangle', 0.06, 0.1 + i * 0.06));
        }
        return true;
      }
      return false;
    }

    // ---- SASUKE UCHIHA: 1000-Bird Chidori chirp + Amenotejikara warp + Indra Arrow! ----
    case 'h_obsidian': {
      if (tier === 's1') {
        // Iconic Chidori: rapid high-frequency chirping electric arcs!
        for (let i = 0; i < 6; i += 1) {
          const f = 1400 + (i % 3) * 420;
          s.tone(f, 0.045, 'square', 0.055, i * 0.032, f * 0.72);
        }
        s.noise(0.2, 0.09, 0.02, 'highpass', 2800, 900);
        return true;
      }
      if (tier === 's3') {
        // Amenotejikara Rinnegan space swap snap!
        s.tone(920, 0.1, 'sine', 0.08, 0, 260);
        s.tone(310, 0.14, 'triangle', 0.08, 0.08, 1240);
        return true;
      }
      if (isUlt) {
        // Indra's Arrow: massive bow draw tension + colossal violet thunderbolt!
        s.tone(240, 0.18, 'sawtooth', 0.075, 0, 880);
        s.noise(0.42, 0.13, 0.14, 'highpass', 2400, 420);
        s.subDrop(185, 34, 0.55, 0.21, 0.16);
        return true;
      }
      return false;
    }

    // ---- SUKUNA: Deep Shrine Gong + Rapid Razor Dismantle/Cleave Snaps! ----
    case 'h_myth_crimson': {
      if (isUlt) {
        // Malevolent Shrine: ominous low bell gong + 7 rapid invisible razor cuts!
        s.tone(110, 0.65, 'triangle', 0.13, 0, 98);
        s.tone(165, 0.55, 'sine', 0.09, 0, 154);
        for (let i = 0; i < 7; i += 1) {
          s.noise(0.035, 0.09, 0.1 + i * 0.048, 'highpass', 3200);
          s.tone(1350 - i * 70, 0.045, 'sawtooth', 0.065, 0.1 + i * 0.048, 220);
        }
        s.subDrop(155, 32, 0.45, 0.19, 0.35);
        return true;
      }
      return false;
    }

    // ---- KIRITO: Alternating Dual-Sword Starburst Stream 6-Hit Chime Flurry! ----
    case 'h_myth_zephyrus': {
      if (isUlt) {
        const notes = [880, 1046, 1174, 1318, 1568, 1760];
        notes.forEach((f, i) => {
          s.tone(f, 0.075, i % 2 === 0 ? 'sawtooth' : 'triangle', 0.075, i * 0.055, f * 0.45);
          s.noise(0.04, 0.06, i * 0.055, 'highpass', 2900);
        });
        s.subDrop(160, 38, 0.4, 0.18, 0.32);
        return true;
      }
      return false;
    }

    // ---- DENJI (CHAINSAW MAN): Gritty Revving Chainsaw Engine + Shred! ----
    case 'h_leg_lucifer': {
      // Chainsaw rev sputter!
      const pulses = isUlt ? 7 : 4;
      for (let i = 0; i < pulses; i += 1) {
        s.tone(95 + i * 18, 0.06, 'sawtooth', 0.095, i * 0.055, 145 + i * 24);
        s.noise(0.055, 0.085, i * 0.055, 'bandpass', 1100, 1900);
      }
      if (isUlt) s.subDrop(140, 38, 0.4, 0.18, 0.34);
      return true;
    }

    // ---- MAKIMA: Crisp Finger-Gun "Bang!" Sonic Cannon ----
    case 'h_leg_sylvia': {
      if (tier === 's1' || isUlt) {
        s.noise(0.035, 0.14, 0, 'highpass', 2600); // Finger snap!
        s.subDrop(220, 34, isUlt ? 0.55 : 0.28, isUlt ? 0.22 : 0.15, 0.045); // Invisible cannon boom!
        s.noise(0.25, 0.11, 0.05, 'lowpass', 1400, 200);
        return true;
      }
      return false;
    }

    // ---- GILGAMESH: Gate of Babylon Golden Ripple Chimes + Enuma Elish Tear! ----
    case 'h_leg_apollo': {
      if (tier === 's3') {
        // Golden ripples opening + rain of blades!
        for (let i = 0; i < 6; i += 1) {
          s.tone(1046 + i * 130, 0.09, 'sine', 0.06, i * 0.045, 1320 + i * 110);
          s.noise(0.05, 0.065, i * 0.045 + 0.04, 'highpass', 2800);
        }
        return true;
      }
      if (isUlt) {
        // Enuma Elish reality-ripping red spiral!
        s.tone(180, 0.3, 'sawtooth', 0.09, 0, 520);
        s.tone(195, 0.3, 'sawtooth', 0.08, 0.02, 480);
        s.subDrop(190, 28, 0.6, 0.22, 0.2);
        s.noise(0.48, 0.14, 0.2, 'bandpass', 1600, 240);
        return true;
      }
      return false;
    }

    // ---- KILLUA: Hyper-fast Godspeed Electric Zips! ----
    case 'h_noctis': {
      if (isUlt || tier === 's2') {
        for (let i = 0; i < (isUlt ? 6 : 3); i += 1) {
          s.tone(1600 + i * 180, 0.045, 'square', 0.065, i * 0.048, 340);
          s.noise(0.05, 0.085, i * 0.048, 'highpass', 3000, 800);
        }
        if (isUlt) s.subDrop(170, 42, 0.38, 0.17, 0.26);
        return true;
      }
      return false;
    }

    // ---- GOKU / VEGETA / SABER: Iconic Charging Beam Cannon! ----
    case 'h_leg_bjorn':
    case 'h_drago':
    case 'h_myth_valkyria': {
      if (isUlt || (heroId === 'h_leg_bjorn' && tier === 's2')) {
        // Charging rising plasma hum -> massive beam release!
        const base = heroId === 'h_myth_valkyria' ? 392 : heroId === 'h_drago' ? 220 : 293;
        s.tone(base, 0.22, 'triangle', 0.08, 0, base * 2.4);
        s.tone(base * 1.5, 0.22, 'sine', 0.06, 0.04, base * 3.0);
        s.subDrop(180, 34, 0.56, 0.21, 0.2);
        s.tone(base * 2, 0.45, 'sawtooth', 0.095, 0.2, base * 0.7);
        s.noise(0.46, 0.13, 0.2, 'bandpass', 1500, 380);
        return true;
      }
      return false;
    }

    // ---- SELENA (LIMITED): Twin Eclipse Celestial Bells + Dual Crescent Slash! ----
    case 'h_selena_eclipse': {
      if (isUlt || tier === 's3') {
        [659, 880, 1318, 1760].forEach((f, i) => s.tone(f, 0.22, 'sine', 0.07, i * 0.05));
        if (isUlt) {
          s.subDrop(165, 34, 0.55, 0.2, 0.18);
          s.noise(0.4, 0.11, 0.18, 'bandpass', 1900, 450);
        }
        return true;
      }
      return false;
    }

    default:
      void skill;
      return false;
  }
}

/**
 * Plays a multi-layered, skill-specific procedural sound effect for ANY of the 400 skills!
 */
export function playSkillSoundProfile(
  s: SynthPrimitives,
  action: BattleActionVisual,
  skill?: SkillDef
): void {
  const tier = action.skillTier ?? (action.isBigUltCutIn ? 'ult' : 's1');
  const isUlt = tier === 'ult';
  const isHeavy = isUlt || tier === 's3';
  const isCrit = action.popups.some((p) => p.isCrit);
  const heroId = action.actorHeroId ?? action.actorId;
  const seed = hashSeed(`${heroId}:${action.skillId ?? action.skillName}`);
  // Deterministic +/- 14% pitch shift per skill so every skill has its own tonal fingerprint!
  const pitchFactor = 0.88 + (seed % 29) * 0.01;

  // 1. Try hero-specific bespoke audio motif first!
  const playedBespoke =
    action.actorSide === 'ally' && playBespokeHeroAudio(s, heroId, tier, skill);

  // 2. Otherwise synthesize rich VFX-type audio with per-skill pitch/timbre variation!
  if (!playedBespoke) {
    const vfx = action.vfxType;

    if (vfx === 'heal' || vfx === 'shield' || vfx === 'buff') {
      const baseNotes =
        vfx === 'heal'
          ? [523, 659, 784, 1046]
          : vfx === 'shield'
            ? [392, 523, 659, 784]
            : [440, 554, 659, 880];
      baseNotes.forEach((f, i) => {
        s.tone(
          f * pitchFactor,
          isUlt ? 0.24 : 0.14,
          vfx === 'shield' ? 'sine' : 'triangle',
          0.075,
          i * 0.055,
          f * pitchFactor * 1.05
        );
      });
    } else if (vfx === 'thunder') {
      s.noise(isUlt ? 0.34 : 0.2, 0.1, 0.02, 'highpass', 2400 * pitchFactor, 500);
      s.tone(1180 * pitchFactor, 0.13, 'sawtooth', 0.085, 0.02, 200);
      if (isHeavy) s.subDrop(160, 38, 0.38, 0.16, 0.08);
    } else if (vfx === 'blizzard') {
      s.noise(0.32, 0.09, 0, 'bandpass', 3000 * pitchFactor, 850, 3);
      [1174, 1396, 1568].forEach((f, i) =>
        s.tone(f * pitchFactor, 0.11, 'sine', 0.065, i * 0.05, f * pitchFactor * 0.84)
      );
    } else if (vfx === 'divine_beam' || vfx === 'dragon_breath' || vfx === 'supernova') {
      s.tone(240 * pitchFactor, 0.16, 'triangle', 0.08, 0, 740 * pitchFactor);
      s.tone(460 * pitchFactor, isUlt ? 0.48 : 0.28, 'sawtooth', 0.09, 0.1, 130);
      s.noise(isUlt ? 0.42 : 0.25, 0.1, 0.1, 'bandpass', 1200, 300);
      if (isHeavy) s.subDrop(175, 34, 0.46, 0.18, 0.1);
    } else if (vfx === 'fire_rain') {
      for (let i = 0; i < (isHeavy ? 4 : 2); i += 1) {
        s.noise(0.14, 0.085, i * 0.07, 'lowpass', 1800, 260);
        s.tone(320 * pitchFactor, 0.11, 'sawtooth', 0.06, i * 0.07, 110);
      }
    } else if (vfx === 'void_hole') {
      s.tone(310 * pitchFactor, 0.28, 'sawtooth', 0.085, 0, 62);
      s.subDrop(140, 34, 0.42, 0.16, 0.08);
      s.noise(0.3, 0.085, 0.1, 'bandpass', 550, 1750, 3);
    } else if (vfx === 'blade_dance' || vfx === 'assassinate' || vfx === 'shadow_stab') {
      const count = Math.min(6, Math.max(isUlt ? 5 : 2, skill?.hitCount ?? 2));
      for (let i = 0; i < count; i += 1) {
        const f = (860 + i * 125) * pitchFactor;
        s.tone(f, 0.065, 'sawtooth', 0.075, i * 0.052, f * 0.24);
        s.noise(0.045, 0.06, i * 0.052, 'highpass', 2600);
      }
      if (isHeavy) s.subDrop(155, 38, 0.35, 0.15, count * 0.045);
    } else if (vfx === 'pierce' || vfx === 'judgment') {
      s.tone(920 * pitchFactor, 0.12, 'sawtooth', 0.085, 0, 260);
      s.tone(1380 * pitchFactor, 0.09, 'triangle', 0.06, 0.03, 520);
      s.noise(0.12, 0.08, 0.02, 'highpass', 2000);
      if (isHeavy) s.subDrop(165, 40, 0.32, 0.15, 0.06);
    } else if (vfx === 'arcane_bolt') {
      s.tone(660 * pitchFactor, 0.14, 'sine', 0.08, 0, 1120 * pitchFactor);
      s.tone(440 * pitchFactor, 0.12, 'triangle', 0.065, 0.06, 220);
    } else {
      // Crisp tuned slash / enemy hit
      s.tone(540 * pitchFactor, 0.09, 'sawtooth', 0.08, 0, 135);
      s.noise(0.07, 0.065, 0.01, 'bandpass', 1800 * pitchFactor, 500);
    }
  }

  // 3. Tactical Combat Mechanic Audio Overlays (gives every playstyle distinct feedback!)
  if (skill) {
    if (skill.detonateDots) {
      // Secondary DoT detonation blast!
      s.subDrop(190, 42, 0.28, 0.15, 0.26);
      s.noise(0.22, 0.1, 0.26, 'bandpass', 1400, 280);
    }
    if (skill.extraTurn) {
      // Ascending time-warp Extra Turn chime!
      [659, 988, 1318].forEach((f, i) => s.tone(f, 0.09, 'sine', 0.065, 0.18 + i * 0.045));
    }
    if (skill.applyStunChance && action.popups.some((p) => p.text.includes('มึนงง'))) {
      // Crystalline stun/freeze lock chime!
      s.tone(1760, 0.12, 'sine', 0.07, 0.16, 1174);
    }
    if (skill.buffInvincibleTurns) {
      // Ethereal Invincible barrier dome chord
      s.tone(784, 0.24, 'sine', 0.06, 0.06, 1046);
      s.tone(1174, 0.24, 'triangle', 0.05, 0.08, 1568);
    }
    if (skill.buffCounterTurns || skill.buffTauntTurns) {
      // Heavy metallic guard / taunt clang!
      s.tone(330, 0.14, 'square', 0.065, 0.08, 220);
      s.tone(660, 0.1, 'triangle', 0.055, 0.08);
    }
    if (skill.reviveAllies || skill.cleanseDebuffs) {
      // Bright purifying harp glissando!
      [587, 740, 880, 1174, 1480].forEach((f, i) => s.tone(f, 0.14, 'triangle', 0.055, 0.08 + i * 0.04));
    }
    if (skill.applyDefBreakTurns) {
      // Armor-break glass/metal crack!
      s.noise(0.09, 0.08, 0.12, 'highpass', 3000, 900);
    }
  }

  // 4. Critical Hit / Signature Weapon Resonance Sparkle!
  if (isCrit) {
    s.tone(1046, 0.09, 'square', 0.065, 0.14, 1568);
  }
  if (action.isSignatureBurst) {
    s.tone(1318, 0.14, 'triangle', 0.06, 0.1, 1975);
  }
}

export function resolveSkillFromAction(action: BattleActionVisual): SkillDef | undefined {
  if (!action.actorHeroId) return undefined;
  const hero = HERO_MAP[action.actorHeroId];
  if (!hero) return undefined;
  if (action.skillId) {
    return hero.skills.find((sk) => sk.id === action.skillId);
  }
  return hero.skills.find((sk) => sk.name === action.skillName);
}
