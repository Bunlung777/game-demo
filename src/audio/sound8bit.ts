import type { BattleActionVisual, Rarity } from '../types/game';
import {
  playSkillSoundProfile,
  resolveSkillFromAction,
  type SynthPrimitives,
} from './skillSoundEngine';

class Sound8BitEngine {
  private ctx: AudioContext | null = null;
  private masterOut: AudioNode | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      // Studio DynamicsCompressor prevents clipping when multi-hit + sub-bass SFX overlap!
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
      comp.knee.setValueAtTime(16, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      comp.connect(masterGain);
      masterGain.connect(this.ctx.destination);
      this.masterOut = comp;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private getOutput(ctx: AudioContext): AudioNode {
    return this.masterOut ?? ctx.destination;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.getOutput(ctx));
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0.045, 'square', 0.045, 0, 680);
  }

  public playSpin(): void {
    [330, 440, 554, 659].forEach((f, idx) => {
      this.playTone(f, 0.055, 'triangle', 0.06, idx * 0.055);
    });
  }

  public playFidgetBoop(): void {
    const pitch = 360 + Math.random() * 170;
    this.playTone(pitch, 0.07, 'triangle', 0.065, 0, pitch * 1.45);
  }

  public playSlash(isCrit: boolean): void {
    this.playTone(560, 0.09, 'sawtooth', 0.08, 0, 140);
    if (isCrit) {
      this.playTone(784, 0.08, 'square', 0.08, 0.06);
      this.playTone(1046, 0.14, 'square', 0.09, 0.12);
    } else {
      this.playTone(260, 0.08, 'square', 0.06, 0.05, 180);
    }
  }

  private playNoiseBurst(
    duration: number,
    volume = 0.09,
    delay = 0,
    filterType: BiquadFilterType = 'bandpass',
    freq = 900,
    endFreq?: number,
    q = 1.4
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutput(ctx));
    src.start(now);
    src.stop(now + duration + 0.03);
  }

  private playSubDrop(
    startFreq: number,
    endFreq: number,
    duration: number,
    volume = 0.16,
    delay = 0
  ): void {
    this.playTone(startFreq, duration, 'sine', volume, delay, endFreq);
  }

  public playBattleActionSfx(action: BattleActionVisual): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const synth: SynthPrimitives = {
      ctx,
      out: this.getOutput(ctx),
      tone: (f, d, t, v, del, ef) => this.playTone(f, d, t, v, del, ef),
      noise: (d, v, del, ft, f, ef, q) => this.playNoiseBurst(d, v, del, ft, f, ef, q),
      subDrop: (sf, ef, d, v, del) => this.playSubDrop(sf, ef, d, v, del),
    };

    if (action.actorSide === 'enemy') {
      if (action.skillName.includes('ข้ามเทิร์น')) {
        // Crystalline stun/freeze skip chime
        this.playTone(1320, 0.12, 'sine', 0.07, 0, 880);
        return;
      }
      if (action.skillName.includes('ต่อเนื่อง')) {
        // Burn/Poison DoT tick crackle
        this.playNoiseBurst(0.18, 0.085, 0, 'bandpass', 1200, 380);
        return;
      }
      if (action.vfxType === 'shield' || action.vfxType === 'buff') {
        this.playTone(392, 0.12, 'triangle', 0.085, 0, 587);
        this.playTone(587, 0.14, 'sine', 0.075, 0.08, 784);
      } else if (
        action.vfxType === 'enemy_aoe' ||
        action.vfxType === 'supernova' ||
        action.vfxType === 'dragon_breath' ||
        action.vfxType === 'void_hole' ||
        action.vfxType === 'fire_rain' ||
        action.vfxType === 'thunder' ||
        action.vfxType === 'blizzard'
      ) {
        this.playSubDrop(145, 40, 0.34, 0.14, 0);
        this.playNoiseBurst(0.26, 0.1, 0.02, 'lowpass', 1100, 200);
      } else if (action.vfxType === 'blade_dance') {
        this.playTone(420, 0.07, 'sawtooth', 0.075, 0, 160);
        this.playTone(520, 0.07, 'sawtooth', 0.075, 0.09, 180);
        this.playNoiseBurst(0.08, 0.07, 0.02, 'bandpass', 1100, 350);
      } else if (action.popups.some((p) => p.text.includes('ดูดเลือด'))) {
        this.playTone(260, 0.18, 'sawtooth', 0.075, 0, 480);
        this.playNoiseBurst(0.1, 0.06, 0.03, 'bandpass', 800, 250);
      } else {
        this.playTone(340, 0.1, 'sawtooth', 0.08, 0, 110);
        this.playNoiseBurst(0.08, 0.07, 0.01, 'bandpass', 900, 300);
      }
      // If an ally triggered Counterattack or Invincible block, layer feedback sound!
      if (action.popups.some((p) => p.text.includes('อมตะ'))) {
        this.playTone(988, 0.14, 'sine', 0.075, 0.06, 1318);
      }
      if (action.popups.some((p) => p.text.includes('เคาน์เตอร์'))) {
        this.playTone(880, 0.08, 'sawtooth', 0.085, 0.14, 240);
        this.playTone(1320, 0.09, 'triangle', 0.07, 0.16);
      }
      return;
    }

    const skill = resolveSkillFromAction(action);
    playSkillSoundProfile(synth, action, skill);
  }

  public playSkillSfx(
    vfxType: string,
    skillTier: 's1' | 's2' | 's3' | 'ult',
    isCrit: boolean
  ): void {
    const isUlt = skillTier === 'ult';
    const isHeavy = isUlt || skillTier === 's3';

    if (vfxType === 'heal' || vfxType === 'shield' || vfxType === 'buff') {
      const notes = isUlt ? [523, 659, 784, 1046, 1318] : [440, 554, 659, 880];
      notes.forEach((f, i) => {
        this.playTone(f, isUlt ? 0.24 : 0.14, 'triangle', 0.07, i * 0.055, f * 1.06);
      });
      return;
    }

    // Sub-bass anime impact drop on S3 & Ultimate!
    if (isHeavy) {
      this.playTone(isUlt ? 165 : 130, isUlt ? 0.42 : 0.26, 'sine', isUlt ? 0.15 : 0.11, 0.08, 36);
      this.playNoiseBurst(isUlt ? 0.36 : 0.2, isUlt ? 0.11 : 0.07, 0.09, 'lowpass', 1400, 180);
    }

    if (vfxType === 'thunder') {
      this.playNoiseBurst(0.22, 0.1, 0.04, 'highpass', 2200, 500);
      this.playTone(1240, 0.12, 'sawtooth', 0.08, 0.03, 210);
      if (isHeavy) this.playTone(880, 0.18, 'square', 0.08, 0.11, 140);
    } else if (vfxType === 'divine_beam' || vfxType === 'dragon_breath' || vfxType === 'supernova') {
      // Energy charge + roaring plasma beam!
      this.playTone(220, 0.16, 'triangle', 0.075, 0, 720);
      this.playTone(480, isUlt ? 0.48 : 0.3, 'sawtooth', 0.09, 0.1, 140);
      this.playNoiseBurst(isUlt ? 0.42 : 0.24, 0.095, 0.1, 'bandpass', 1100, 320);
    } else if (vfxType === 'void_hole') {
      this.playTone(320, 0.26, 'sawtooth', 0.085, 0, 65);
      this.playTone(110, 0.38, 'sine', 0.12, 0.1, 42);
      this.playNoiseBurst(0.28, 0.08, 0.12, 'bandpass', 600, 1600);
    } else if (vfxType === 'blizzard') {
      this.playNoiseBurst(0.3, 0.08, 0.02, 'bandpass', 3200, 900);
      [1174, 1396, 1568].forEach((f, i) => this.playTone(f, 0.1, 'triangle', 0.06, i * 0.045, f * 0.8));
    } else if (vfxType === 'blade_dance' || vfxType === 'assassinate') {
      // Rapid multi-katana anime slash flurry!
      const count = isUlt ? 5 : 3;
      for (let i = 0; i < count; i += 1) {
        this.playTone(980 + i * 110, 0.065, 'sawtooth', 0.075, i * 0.055, 190);
        this.playNoiseBurst(0.05, 0.05, i * 0.055, 'highpass', 2600);
      }
    } else {
      this.playSlash(isCrit);
    }

    if (isCrit) {
      this.playTone(1046, 0.1, 'square', 0.075, 0.14, 1568);
    }
  }

  public playMonsterDefeat(): void {
    this.playTone(523, 0.08, 'square', 0.07, 0);
    this.playTone(659, 0.08, 'square', 0.07, 0.08);
    this.playTone(784, 0.16, 'square', 0.08, 0.16);
  }

  public playBossFanfare(): void {
    const notes = [523, 659, 784, 1046, 987, 1046];
    const times = [0, 0.09, 0.18, 0.27, 0.4, 0.5];
    const durs = [0.08, 0.08, 0.08, 0.12, 0.09, 0.28];
    notes.forEach((n, i) => {
      this.playTone(n, durs[i], 'square', 0.08, times[i]);
    });
  }

  public playSummonCharge(): void {
    const notes = [220, 277, 330, 440, 554, 659];
    notes.forEach((f, i) => {
      this.playTone(f, 0.09, 'triangle', 0.075, i * 0.08, f * 1.18);
    });
  }

  public playGachaUpgradeCrack(rarity: Rarity): void {
    // Dramatic ascending crack sound when summoning crystal upgrades tier (Fake-Out!)
    const base =
      rarity === 'secret'
        ? 880
        : rarity === 'mythic'
          ? 740
          : rarity === 'legendary'
            ? 587
            : 440;
    this.playTone(base * 0.5, 0.08, 'sawtooth', 0.09, 0, base * 1.4);
    this.playTone(base, 0.14, 'square', 0.085, 0.06, base * 1.5);
    this.playTone(base * 1.5, 0.18, 'triangle', 0.08, 0.12);
  }

  public playCrystalShatter(rarity: Rarity): void {
    this.playTone(980, 0.09, 'sawtooth', 0.09, 0, 220);
    this.playTone(1320, 0.12, 'square', 0.08, 0.04, 440);
    this.playGachaReveal(rarity);
  }

  public playCardFlip(rarity: Rarity): void {
    const pitch =
      rarity === 'secret'
        ? 1174
        : rarity === 'mythic'
          ? 988
          : rarity === 'legendary'
            ? 784
            : rarity === 'epic'
              ? 659
              : 523;
    this.playTone(pitch, 0.07, 'triangle', 0.065, 0, pitch * 1.25);
  }

  public playCutsceneBuildup(rarity: Rarity): void {
    // Low dramatic rumble + shimmering harp arpeggio during Silhouette -> Reveal!
    const chords =
      rarity === 'secret'
        ? [261, 329, 392, 523, 659, 784, 1046, 1318, 1568]
        : rarity === 'mythic'
          ? [220, 277, 330, 440, 554, 659, 880, 1108]
          : [196, 247, 294, 392, 494, 587, 784];
    chords.forEach((f, i) => {
      this.playTone(f, 0.14, i % 2 === 0 ? 'triangle' : 'square', 0.065, i * 0.09);
    });
  }

  public playGachaReveal(rarity: Rarity): void {
    if (rarity === 'secret') {
      const seq = [523, 659, 784, 1046, 1318, 1568, 2093, 2637, 3136];
      seq.forEach((f, i) => {
        this.playTone(f, i === seq.length - 1 ? 0.55 : 0.08, 'square', 0.09, i * 0.065);
      });
    } else if (rarity === 'mythic') {
      const seq = [523, 659, 784, 1046, 1318, 1568, 2093];
      seq.forEach((f, i) => {
        this.playTone(f, i === seq.length - 1 ? 0.45 : 0.085, 'square', 0.085, i * 0.075);
      });
    } else if (rarity === 'legendary') {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        this.playTone(f, i === 4 ? 0.34 : 0.09, 'square', 0.085, i * 0.08);
      });
    } else if (rarity === 'epic') {
      [440, 554, 659, 880].forEach((f, i) => {
        this.playTone(f, i === 3 ? 0.24 : 0.08, 'square', 0.075, i * 0.08);
      });
    } else if (rarity === 'rare') {
      [392, 523, 659].forEach((f, i) => {
        this.playTone(f, 0.12, 'triangle', 0.075, i * 0.075);
      });
    } else {
      this.playTone(440, 0.08, 'triangle', 0.065, 0);
      this.playTone(587, 0.14, 'triangle', 0.065, 0.08);
    }
  }

  public playLevelUp(): void {
    [440, 554, 659, 880].forEach((f, i) => {
      this.playTone(f, 0.12, 'square', 0.07, i * 0.07);
    });
  }

  public playUpgrade(): void {
    this.playTone(587, 0.06, 'triangle', 0.07, 0);
    this.playTone(880, 0.12, 'triangle', 0.08, 0.06);
  }
}

export const sound8bit = new Sound8BitEngine();
