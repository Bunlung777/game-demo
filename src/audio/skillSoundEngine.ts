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
    // ---- SIX PATHS MADARA: Rinnegan Resonance + Storm Fang + Double Meteor Crash ----
    case 'h_madara_sixpaths': {
      if (tier === 's1') {
        s.tone(520, 0.14, 'sine', 0.085, 0, 180);
        s.noise(0.14, 0.1, 0.03, 'bandpass', 1400, 380, 3);
        return true;
      }
      if (tier === 's2') {
        s.noise(0.24, 0.12, 0, 'highpass', 2400, 520);
        s.tone(1180, 0.18, 'sawtooth', 0.09, 0.02, 260);
        s.subDrop(170, 42, 0.28, 0.17, 0.06);
        return true;
      }
      if (tier === 's3') {
        [523, 622, 784, 1046].forEach((f, i) => s.tone(f, 0.18, 'triangle', 0.075, i * 0.045));
        return true;
      }
      // ULT: Tengai Shinsei Double Meteor!
      s.tone(160, 0.26, 'sawtooth', 0.09, 0, 72);
      s.subDrop(210, 26, 0.45, 0.23, 0.12);
      s.subDrop(230, 22, 0.65, 0.26, 0.36);
      s.noise(0.62, 0.16, 0.14, 'lowpass', 1800, 140);
      return true;
    }

    // ---- BEERUS: Finger-snap erase (S1), Hakai orb hum (S2), Cosmic storm (S3), Universe Erasure (ULT) ----
    case 'h_sec_beerus': {
      if (tier === 's1') {
        s.noise(0.03, 0.15, 0, 'highpass', 3200); // Crisp divine finger snap!
        s.tone(420, 0.18, 'sine', 0.08, 0.04, 110);
        s.subDrop(140, 48, 0.22, 0.15, 0.05);
        return true;
      }
      if (tier === 's2') {
        s.tone(180, 0.26, 'sine', 0.09, 0, 340);
        s.tone(270, 0.28, 'triangle', 0.075, 0.04, 95);
        s.noise(0.32, 0.11, 0.08, 'bandpass', 720, 220, 3);
        return true;
      }
      if (tier === 's3') {
        for (let i = 0; i < 3; i += 1) {
          s.subDrop(175 - i * 18, 42, 0.16, 0.15, i * 0.085);
          s.noise(0.1, 0.09, i * 0.085, 'bandpass', 1500, 380);
        }
        return true;
      }
      // ULT: Grand Hakai Universe Erasure
      s.tone(110, 0.28, 'sine', 0.1, 0, 290);
      s.noise(0.04, 0.16, 0.24, 'highpass', 2900);
      s.subDrop(195, 24, 0.78, 0.26, 0.26);
      s.tone(240, 0.56, 'sawtooth', 0.1, 0.26, 52);
      s.noise(0.6, 0.15, 0.26, 'lowpass', 1600, 160);
      return true;
    }

    // ---- ULTIMATE MADOKA: Light Arrow (S1), Purifying Bell Choir (S2), Cosmic Harp (S3), Wish Across Time (ULT) ----
    case 'h_sec_madoka': {
      if (tier === 's1') {
        s.tone(320, 0.09, 'triangle', 0.07, 0, 740); // Bowstring twang
        s.noise(0.08, 0.07, 0.05, 'bandpass', 2400, 3800, 3); // Arrow whistle
        s.tone(1318, 0.14, 'sine', 0.075, 0.11, 1760);
        return true;
      }
      if (tier === 's2') {
        [659, 784, 988, 1318].forEach((f, i) => s.tone(f, 0.2, 'sine', 0.075, i * 0.05));
        return true;
      }
      if (tier === 's3') {
        [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => s.tone(f, 0.16, 'triangle', 0.07, i * 0.04));
        return true;
      }
      // ULT: Grand Cosmic Wish Choir
      [523, 659, 784, 988, 1318, 1568, 2093].forEach((f, i) => s.tone(f, 0.34, 'sine', 0.075, i * 0.045));
      s.noise(0.45, 0.09, 0.14, 'bandpass', 2200, 4200, 3);
      return true;
    }

    // ---- SHINRABANSHOMAN: Supersonic Adolla Kick (S1), Solar Wing Detonation (S2), Time Warp (S3), Genesis Flame (ULT) ----
    case 'h_sec_shinra': {
      if (tier === 's1') {
        s.noise(0.12, 0.12, 0, 'bandpass', 900, 3200, 2); // Jet thrust whoosh
        s.subDrop(210, 65, 0.18, 0.16, 0.06);
        return true;
      }
      if (tier === 's2') {
        s.noise(0.32, 0.13, 0, 'lowpass', 2400, 320);
        s.tone(480, 0.22, 'sawtooth', 0.09, 0.04, 180);
        s.subDrop(170, 42, 0.3, 0.18, 0.1);
        return true;
      }
      if (tier === 's3') {
        // Relativistic time-dilation synth sweep!
        s.tone(180, 0.24, 'sine', 0.09, 0, 1480);
        s.tone(1480, 0.16, 'triangle', 0.08, 0.2, 660);
        s.noise(0.18, 0.1, 0.16, 'highpass', 2400);
        return true;
      }
      // ULT: Adolla Genesis Supernova
      s.tone(240, 0.24, 'triangle', 0.09, 0, 960);
      s.subDrop(220, 30, 0.68, 0.24, 0.16);
      s.noise(0.58, 0.16, 0.16, 'bandpass', 1800, 240);
      [523, 784, 1046].forEach((f, i) => s.tone(f, 0.22, 'sine', 0.065, 0.22 + i * 0.06));
      return true;
    }

    // ---- WHIS: Staff pressure tap (S1), 3-Min Temporal Rewind (S2), Angelic UI Training (S3), Divine Decree (ULT) ----
    case 'h_myth_whis': {
      if (tier === 's1') {
        s.tone(1480, 0.09, 'sine', 0.085, 0, 988); // Crisp staff tap chime
        s.tone(1975, 0.1, 'triangle', 0.06, 0.05, 1318);
        return true;
      }
      if (tier === 's2') {
        // Reverse-time rewind descending-then-ascending chime!
        [1318, 1174, 988, 784, 988, 1318].forEach((f, i) => s.tone(f, 0.12, 'sine', 0.075, i * 0.045));
        return true;
      }
      if (tier === 's3') {
        [659, 880, 1108, 1318].forEach((f, i) => s.tone(f, 0.18, 'triangle', 0.07, i * 0.055));
        return true;
      }
      [1568, 1318, 1046, 880, 1046, 1318, 1760].forEach((f, i) => s.tone(f, 0.24, 'sine', 0.075, i * 0.048));
      s.noise(0.35, 0.07, 0.15, 'bandpass', 2400, 4400, 4);
      return true;
    }

    // ---- AQUA: God Blow Splash (S1), Turn Undead Purify (S2), Water Blessing (S3), Sacred Resurrection (ULT) ----
    case 'h_myth_aqua': {
      if (tier === 's1') {
        s.noise(0.18, 0.11, 0, 'bandpass', 520, 1950, 3); // Splash impact
        s.subDrop(165, 58, 0.2, 0.15, 0.04);
        return true;
      }
      if (tier === 's2') {
        s.noise(0.24, 0.08, 0, 'bandpass', 800, 2400, 3);
        [587, 740, 880, 1174].forEach((f, i) => s.tone(f, 0.16, 'sine', 0.075, i * 0.05));
        return true;
      }
      if (tier === 's3') {
        [523, 587, 698, 880, 1046].forEach((f, i) => s.tone(f, 0.15, 'triangle', 0.07, i * 0.045));
        return true;
      }
      s.noise(0.45, 0.11, 0, 'bandpass', 600, 2600, 3);
      [587, 740, 880, 1174, 1480].forEach((f, i) => s.tone(f, 0.26, 'sine', 0.08, 0.06 + i * 0.05));
      return true;
    }

    // ---- SAITAMA: Consecutive Normal Punches (S1), Deadpan Tank Block (S2), Serious Stomp (S3), SERIOUS PUNCH (ULT) ----
    case 'h_myth_saitama': {
      if (tier === 's1') {
        for (let i = 0; i < 4; i += 1) {
          s.subDrop(170, 52, 0.07, 0.15, i * 0.055);
          s.noise(0.04, 0.09, i * 0.055, 'lowpass', 1200, 220);
        }
        return true;
      }
      if (tier === 's2') {
        // Comedic dull hollow thud + invincible bell ping
        s.subDrop(120, 48, 0.14, 0.14, 0);
        s.tone(988, 0.18, 'sine', 0.07, 0.08, 1318);
        return true;
      }
      if (tier === 's3') {
        s.subDrop(210, 34, 0.44, 0.22, 0.02);
        s.noise(0.32, 0.16, 0.03, 'lowpass', 1600, 160);
        return true;
      }
      // ULT: SERIOUS PUNCH — dead silence beat then earth-splitting air cannon!
      s.noise(0.05, 0.15, 0.06, 'highpass', 2600);
      s.subDrop(260, 22, 0.82, 0.28, 0.08);
      s.noise(0.58, 0.2, 0.08, 'lowpass', 2100, 110);
      return true;
    }

    // ---- AINZ OOAL GOWN: Grasp Heart Crunch (S1), Fallen Down Pillar (S2), Dark Young Roar (S3), TGOALID Clock (ULT) ----
    case 'h_myth_ainz': {
      if (tier === 's1') {
        s.tone(185, 0.18, 'sawtooth', 0.085, 0, 72);
        s.noise(0.09, 0.11, 0.1, 'bandpass', 950, 260, 3); // Crushing grip snap
        return true;
      }
      if (tier === 's2') {
        [330, 440, 659].forEach((f, i) => s.tone(f, 0.18, 'triangle', 0.07, i * 0.05));
        s.subDrop(180, 36, 0.48, 0.2, 0.14);
        s.noise(0.36, 0.13, 0.14, 'lowpass', 1900, 260);
        return true;
      }
      if (tier === 's3') {
        s.tone(125, 0.36, 'sawtooth', 0.09, 0, 68);
        s.noise(0.32, 0.12, 0.06, 'bandpass', 480, 1100, 2);
        return true;
      }
      // ULT: The Goal of All Life is Death — ominous ticking clock -> solemn bell toll -> soul shatter!
      [880, 880, 880].forEach((f, i) => s.tone(f, 0.04, 'square', 0.06, i * 0.08));
      s.tone(146, 0.72, 'triangle', 0.13, 0.24, 110);
      s.subDrop(150, 26, 0.7, 0.24, 0.26);
      s.noise(0.45, 0.14, 0.28, 'highpass', 2200, 420);
      return true;
    }

    // ---- YUNO SPIRIT DIVE: Zephyr Wind Slash (S1), Boreas Halberd Whirl (S2), Starlight Clover (S3), Saint Boreas (ULT) ----
    case 'h_myth_yuno': {
      if (tier === 's1') {
        s.noise(0.18, 0.09, 0, 'bandpass', 1200, 3400, 4);
        s.tone(740, 0.12, 'triangle', 0.075, 0.03, 1240);
        return true;
      }
      if (tier === 's2') {
        for (let i = 0; i < 3; i += 1) {
          s.noise(0.08, 0.1, i * 0.065, 'bandpass', 1600, 3600, 3);
          s.tone(620 + i * 140, 0.09, 'sawtooth', 0.075, i * 0.065, 320);
        }
        return true;
      }
      if (tier === 's3') {
        [784, 988, 1174, 1568].forEach((f, i) => s.tone(f, 0.12, 'sine', 0.07, i * 0.045));
        s.noise(0.24, 0.09, 0.06, 'bandpass', 1800, 3600, 3);
        return true;
      }
      s.noise(0.5, 0.13, 0, 'bandpass', 900, 4000, 3);
      for (let i = 0; i < 4; i += 1) {
        s.tone(680 + i * 160, 0.11, 'sawtooth', 0.08, i * 0.06, 260);
      }
      s.subDrop(175, 38, 0.46, 0.2, 0.24);
      return true;
    }

    // ---- ASTA DEVIL UNION: Heavy Demon-Slayer Clang (S1), Anti-Magic Shell (S2), Black Hurricane (S3), Infinite Slash Equinox (ULT) ----
    case 'h_myth_asta': {
      if (tier === 's1') {
        s.tone(240, 0.15, 'square', 0.09, 0, 95); // Heavy iron flat-blade smash!
        s.noise(0.12, 0.11, 0.02, 'bandpass', 1100, 320);
        return true;
      }
      if (tier === 's2') {
        s.tone(160, 0.22, 'sawtooth', 0.085, 0, 320);
        s.tone(320, 0.18, 'square', 0.07, 0.08, 190); // Anti-magic cancel buzz
        return true;
      }
      if (tier === 's3') {
        for (let i = 0; i < 3; i += 1) {
          s.tone(290 - i * 35, 0.1, 'sawtooth', 0.085, i * 0.065, 95);
          s.noise(0.1, 0.11, i * 0.065, 'bandpass', 900, 280);
        }
        return true;
      }
      // ULT: Infinite Slash Equinox — demonic screech charge + colossal crimson cleave!
      s.tone(190, 0.22, 'sawtooth', 0.09, 0, 520);
      s.noise(0.38, 0.15, 0.16, 'bandpass', 1400, 240);
      s.subDrop(185, 30, 0.56, 0.23, 0.18);
      return true;
    }

    // ---- MEREOLEONA: Blazing Lion Punch (S1), 4-Hit Calidus Zero (S2), Hellfire Roar (S3), Purgatory Barrage (ULT) ----
    case 'h_myth_mereo': {
      if (tier === 's1') {
        s.subDrop(180, 62, 0.12, 0.16, 0);
        s.noise(0.14, 0.11, 0.02, 'lowpass', 1800, 350);
        s.subDrop(195, 58, 0.12, 0.16, 0.09);
        return true;
      }
      if (tier === 's2') {
        for (let i = 0; i < 4; i += 1) {
          s.subDrop(185 + i * 15, 55, 0.08, 0.15, i * 0.055);
          s.noise(0.07, 0.1, i * 0.055, 'bandpass', 1200, 2400);
        }
        return true;
      }
      if (tier === 's3') {
        // Blazing lioness war roar!
        s.tone(170, 0.34, 'sawtooth', 0.1, 0, 92);
        s.noise(0.38, 0.14, 0.02, 'bandpass', 650, 1800, 2);
        return true;
      }
      for (let i = 0; i < 5; i += 1) {
        s.subDrop(190 + i * 12, 48, 0.08, 0.16, i * 0.055);
        s.noise(0.08, 0.11, i * 0.055, 'lowpass', 2200, 420);
      }
      s.subDrop(210, 30, 0.52, 0.24, 0.28);
      return true;
    }

    // ---- ESCANOR (THE ONE): Rhitta Heavy Sun Axe (S1/S2), Solar Flare (S3), Cruel Sun Supernova (ULT) ----
    case 'h_myth_solarius': {
      if (tier === 's1') {
        s.tone(260, 0.14, 'sawtooth', 0.09, 0, 110);
        s.noise(0.14, 0.1, 0.02, 'lowpass', 1600, 320);
        return true;
      }
      if (tier === 's2') {
        s.tone(330, 0.16, 'triangle', 0.085, 0, 660);
        s.subDrop(185, 48, 0.28, 0.18, 0.08);
        s.noise(0.24, 0.12, 0.08, 'bandpass', 1100, 2600);
        return true;
      }
      if (tier === 's3') {
        // High Noon Divine Radiance flare!
        [440, 554, 659, 880].forEach((f, i) => s.tone(f, 0.16, 'triangle', 0.075, i * 0.04));
        s.noise(0.32, 0.12, 0.06, 'lowpass', 2400, 380);
        return true;
      }
      // ULT: CRUEL SUN — rising solar hum + colossal fiery nuclear detonation!
      s.tone(220, 0.26, 'sine', 0.09, 0, 740);
      s.tone(330, 0.26, 'triangle', 0.08, 0.04, 1100);
      s.subDrop(210, 26, 0.68, 0.25, 0.22);
      s.noise(0.6, 0.16, 0.22, 'lowpass', 2400, 180);
      return true;
    }

    // ---- GUTS (BLACK SWORDSMAN): Iconic Dragonslayer Metallic CLANG! + Cannon Arm + Berserker Howl ----
    case 'h_myth_morpheus': {
      if (tier === 's1') {
        // Iconic metallic CLANG of the slab of raw iron!
        s.tone(415, 0.22, 'square', 0.095, 0, 290);
        s.tone(622, 0.18, 'triangle', 0.08, 0.01, 440);
        s.subDrop(160, 48, 0.2, 0.16, 0.02);
        return true;
      }
      if (tier === 's2') {
        // Arm Cannon blast!
        s.noise(0.06, 0.15, 0, 'highpass', 1800);
        s.subDrop(210, 38, 0.36, 0.21, 0.03);
        s.noise(0.28, 0.14, 0.04, 'lowpass', 1400, 200);
        return true;
      }
      if (tier === 's3') {
        // Berserker Armor Beast of Darkness howl + iron grind
        s.tone(145, 0.36, 'sawtooth', 0.1, 0, 82);
        s.tone(440, 0.2, 'square', 0.075, 0.1, 210);
        s.noise(0.26, 0.12, 0.06, 'bandpass', 720, 1800);
        return true;
      }
      // ULT: Berserker Dragonslayer Cataclysm — triple metallic CLANG + abyssal slam!
      [415, 494, 370].forEach((f, i) => {
        s.tone(f, 0.16, 'square', 0.09, i * 0.09, f * 0.68);
        s.tone(f * 1.48, 0.14, 'sawtooth', 0.07, i * 0.09);
      });
      s.subDrop(200, 26, 0.62, 0.24, 0.26);
      s.noise(0.45, 0.16, 0.26, 'lowpass', 1700, 160);
      return true;
    }

    // ---- RIMURU TEMPEST: Water Blade (S1), Black Lightning (S2), Beelzebuth Devour (S3), MEGIDDO Lasers (ULT) ----
    case 'h_myth_borealis': {
      if (tier === 's1') {
        s.noise(0.18, 0.09, 0, 'bandpass', 700, 2200, 3);
        s.tone(720, 0.12, 'sine', 0.075, 0.03, 420);
        return true;
      }
      if (tier === 's2') {
        for (let i = 0; i < 4; i += 1) {
          s.tone(1320 - i * 160, 0.06, 'square', 0.07, i * 0.045, 280);
          s.noise(0.05, 0.09, i * 0.045, 'highpass', 2600);
        }
        return true;
      }
      if (tier === 's3') {
        // Beelzebuth dark suction vortex!
        s.tone(95, 0.34, 'sawtooth', 0.095, 0, 290);
        s.noise(0.32, 0.12, 0.04, 'bandpass', 380, 1500, 3);
        return true;
      }
      // ULT: MEGIDDO — rapid crystal solar laser beams piercing down!
      for (let i = 0; i < 6; i += 1) {
        s.tone(1760 + (i % 3) * 240, 0.07, 'sine', 0.075, i * 0.048, 520);
        s.noise(0.04, 0.07, i * 0.048, 'highpass', 3400);
      }
      s.subDrop(175, 36, 0.45, 0.19, 0.28);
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

  // 2. Otherwise synthesize rich Weapon + Element + VFX-type audio with distinct scales & timbres!
  if (!playedBespoke) {
    const vfx = action.vfxType;
    const heroDef = HERO_MAP[heroId];
    const element = heroDef?.element ?? 'light';
    const weapon = heroDef?.appearance.weaponShape ?? 'sword';
    const SCALES: Record<string, number[]> = {
      light: [523, 659, 784, 1046, 1318], // Radiant Major Pentatonic
      ice: [587, 698, 880, 1174, 1396], // Crystalline Dorian
      storm: [659, 784, 988, 1318, 1568], // Electric Hirajoshi-bright
      fire: [440, 554, 659, 880, 1108], // Heroic Fire Triad
      shadow: [392, 466, 587, 698, 932], // Dark Phrygian Minor
    };
    const scaleNotes = SCALES[element] ?? SCALES.light;
    const wavePool: OscillatorType[] = ['triangle', 'sawtooth', 'sine', 'square'];
    const customWave = wavePool[seed % wavePool.length];

    if (vfx === 'heal' || vfx === 'shield' || vfx === 'buff') {
      const notes =
        vfx === 'heal'
          ? scaleNotes.slice(0, isUlt ? 5 : 4)
          : vfx === 'shield'
            ? [scaleNotes[0] * 0.75, scaleNotes[1] * 0.75, scaleNotes[2] * 0.75, scaleNotes[3] * 0.75]
            : [scaleNotes[0], scaleNotes[2], scaleNotes[3], scaleNotes[4]];
      notes.forEach((f, i) => {
        s.tone(
          f * pitchFactor,
          isUlt ? 0.24 : 0.14,
          vfx === 'shield' ? 'sine' : vfx === 'buff' ? 'triangle' : 'sine',
          0.075,
          i * 0.05,
          f * pitchFactor * (vfx === 'buff' ? 1.08 : 1.03)
        );
      });
      if (vfx === 'shield') {
        s.noise(0.14, 0.06, 0.04, 'bandpass', 2200 * pitchFactor, 900, 4);
      }
    } else if (vfx === 'thunder') {
      const snaps = isUlt ? 4 : tier === 's3' ? 3 : 2;
      for (let i = 0; i < snaps; i += 1) {
        s.noise(0.08, 0.095, i * 0.055, 'highpass', (2200 + i * 350) * pitchFactor, 520);
        s.tone((1120 + i * 190) * pitchFactor, 0.09, 'square', 0.07, i * 0.055, 220);
      }
      if (isHeavy) s.subDrop(165, 36, 0.4, 0.17, 0.12);
    } else if (vfx === 'blizzard') {
      s.noise(isUlt ? 0.42 : 0.28, 0.095, 0, 'bandpass', 3200 * pitchFactor, 850, 3);
      scaleNotes.slice(1, isUlt ? 5 : 4).forEach((f, i) =>
        s.tone(f * 1.4 * pitchFactor, 0.11, 'sine', 0.065, i * 0.048, f * 1.15 * pitchFactor)
      );
    } else if (vfx === 'divine_beam' || vfx === 'dragon_breath' || vfx === 'supernova') {
      s.tone(240 * pitchFactor, 0.18, 'triangle', 0.08, 0, 780 * pitchFactor);
      s.tone(460 * pitchFactor, isUlt ? 0.5 : 0.28, 'sawtooth', 0.09, 0.11, 125);
      s.noise(isUlt ? 0.45 : 0.26, 0.11, 0.11, 'bandpass', 1400, 280);
      if (isHeavy) s.subDrop(180, 32, 0.48, 0.19, 0.12);
    } else if (vfx === 'fire_rain') {
      const bursts = isUlt ? 5 : isHeavy ? 3 : 2;
      for (let i = 0; i < bursts; i += 1) {
        s.noise(0.12, 0.09, i * 0.065, 'lowpass', 1900, 240);
        s.tone((340 + (i % 2) * 90) * pitchFactor, 0.1, 'sawtooth', 0.065, i * 0.065, 110);
      }
    } else if (vfx === 'void_hole') {
      s.tone(290 * pitchFactor, 0.28, 'sawtooth', 0.085, 0, 58);
      s.subDrop(145, 32, 0.44, 0.17, 0.08);
      s.noise(0.32, 0.09, 0.1, 'bandpass', 500, 1850, 3);
    } else if (vfx === 'blade_dance' || vfx === 'assassinate' || vfx === 'shadow_stab') {
      const count = Math.min(6, Math.max(isUlt ? 5 : tier === 's2' ? 3 : 2, skill?.hitCount ?? 2));
      for (let i = 0; i < count; i += 1) {
        const f = (820 + i * 145) * pitchFactor;
        s.tone(f, 0.06, i % 2 === 0 ? 'sawtooth' : customWave, 0.075, i * 0.05, f * 0.25);
        s.noise(0.045, 0.065, i * 0.05, 'highpass', 2700);
      }
      if (isHeavy) s.subDrop(160, 36, 0.36, 0.16, count * 0.045);
    } else if (vfx === 'pierce' || vfx === 'judgment') {
      s.tone(960 * pitchFactor, 0.12, 'sawtooth', 0.085, 0, 240);
      s.tone(1420 * pitchFactor, 0.1, 'triangle', 0.065, 0.035, 540);
      s.noise(0.13, 0.085, 0.02, 'highpass', 2200);
      if (isHeavy) s.subDrop(170, 38, 0.34, 0.16, 0.06);
    } else if (vfx === 'arcane_bolt') {
      s.tone(scaleNotes[1] * pitchFactor, 0.14, 'sine', 0.08, 0, scaleNotes[3] * pitchFactor);
      s.tone(scaleNotes[0] * pitchFactor, 0.12, 'triangle', 0.065, 0.06, scaleNotes[0] * 0.6);
    } else {
      // Weapon-specific crisp impact layer so Sword, Bow, Axe, Staff, Spear all sound distinct!
      if (weapon === 'bow') {
        s.tone(360 * pitchFactor, 0.08, 'triangle', 0.08, 0, 880 * pitchFactor);
        s.noise(0.08, 0.075, 0.04, 'bandpass', 2600, 4200, 3);
      } else if (weapon === 'axe' || weapon === 'greatsword') {
        s.tone(240 * pitchFactor, 0.13, 'square', 0.085, 0, 95);
        s.subDrop(155, 48, 0.18, 0.15, 0.02);
      } else if (weapon === 'staff' || weapon === 'wand') {
        s.tone(scaleNotes[2] * pitchFactor, 0.14, 'sine', 0.08, 0, scaleNotes[4] * pitchFactor);
        s.noise(0.09, 0.055, 0.03, 'bandpass', 2400, 1200, 3);
      } else if (weapon === 'spear') {
        s.noise(0.09, 0.08, 0, 'highpass', 2800, 1100);
        s.tone(920 * pitchFactor, 0.09, 'sawtooth', 0.08, 0.02, 260);
      } else {
        s.tone(560 * pitchFactor, 0.09, customWave, 0.08, 0, 145);
        s.noise(0.07, 0.065, 0.01, 'bandpass', 1900 * pitchFactor, 500);
      }
    }

    // Subtle Elemental Timbre Accent Layer so Fire/Ice/Storm/Shadow/Light always feel distinct!
    if (action.actorSide === 'ally' && vfx !== 'heal' && vfx !== 'shield' && vfx !== 'buff') {
      if (element === 'fire') {
        s.noise(0.1, 0.055, 0.06, 'lowpass', 1500, 320);
      } else if (element === 'ice') {
        s.tone(1760 * pitchFactor, 0.08, 'sine', 0.045, 0.07, 1318 * pitchFactor);
      } else if (element === 'storm') {
        s.tone(1480 * pitchFactor, 0.05, 'square', 0.04, 0.05, 620);
      } else if (element === 'shadow') {
        s.tone(196 * pitchFactor, 0.13, 'triangle', 0.05, 0.05, 92);
      } else if (element === 'light') {
        s.tone(1318 * pitchFactor, 0.1, 'sine', 0.045, 0.06, 1568 * pitchFactor);
      }
    }
  }

  // 3. Tactical Combat Mechanic Audio Overlays (gives every playstyle distinct feedback!)
  if (skill) {
    if (skill.detonateDots) {
      // Secondary DoT detonation blast!
      s.subDrop(190, 42, 0.28, 0.15, 0.26);
      s.noise(0.22, 0.1, 0.26, 'bandpass', 1400, 280);
    }
    if (skill.applyPoisonTurns) {
      // Bubbling toxic hiss!
      s.noise(0.14, 0.065, 0.12, 'bandpass', 950, 2400, 5);
    }
    if (skill.applyBleedTurns) {
      // Razor tearing zip!
      s.noise(0.07, 0.075, 0.1, 'highpass', 3400, 1200);
    }
    if (skill.applyMarkTurns) {
      // Sonar target-lock ping!
      s.tone(1568, 0.07, 'sine', 0.06, 0.12, 2093);
    }
    if (skill.gaugeReduce || skill.teamGaugeBoost) {
      // Sci-fi time-gauge push/pull sweep!
      const pull = Boolean(skill.teamGaugeBoost);
      s.tone(pull ? 440 : 880, 0.12, 'triangle', 0.055, 0.14, pull ? 988 : 330);
    }
    if (skill.lifestealRatio) {
      // Reverse-suck crimson drain hum!
      s.tone(260, 0.14, 'sine', 0.055, 0.14, 580);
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
