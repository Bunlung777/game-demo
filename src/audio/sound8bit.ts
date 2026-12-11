import type { Rarity } from '../types/game';

class Sound8BitEngine {
  private ctx: AudioContext | null = null;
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
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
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
    gain.connect(ctx.destination);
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
