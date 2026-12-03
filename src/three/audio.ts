// Procedural Web Audio API sound effects (zero external MP3/WAV dependencies)

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmEnabled = true;
  private bgmRunning = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMasterGain: GainNode | null = null;
  private lastStepTime = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.bgmMasterGain) {
      this.bgmMasterGain = this.ctx.createGain();
      this.bgmMasterGain.gain.value = this.muted || !this.bgmEnabled ? 0 : 0.42;
      this.bgmMasterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public unlockAndStartBgm() {
    if (this.muted || !this.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.bgmRunning) {
      this.startBgmLoop();
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.bgmMasterGain && this.ctx) {
      this.bgmMasterGain.gain.setTargetAtTime(
        mute || !this.bgmEnabled ? 0 : 0.42,
        this.ctx.currentTime,
        0.08
      );
    }
    if (!mute && this.bgmEnabled && !this.bgmRunning) {
      this.unlockAndStartBgm();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (enabled) {
      this.unlockAndStartBgm();
    }
    if (this.bgmMasterGain && this.ctx) {
      this.bgmMasterGain.gain.setTargetAtTime(
        !enabled || this.muted ? 0 : 0.42,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  private playCelestaNote(freq: number, durationSec: number, startOffset = 0, vol = 0.085) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || freq <= 0) return;

    const t = ctx.currentTime + startOffset;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + durationSec);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(dest);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + durationSec + 0.05);
    osc2.stop(t + durationSec + 0.05);
  }

  private playWarmPadChord(freqs: number[], durationSec: number) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest) return;

    const t = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, t);
    filter.connect(dest);

    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.022, t + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + durationSec);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + durationSec + 0.06);
    }
  }

  private startBgmLoop() {
    if (this.bgmRunning) return;
    this.bgmRunning = true;

    // Gentle orchestral celesta & warm pad arrangement of "Beauty and the Beast" (F Major, ~76 BPM)
    const N = {
      R: 0,
      F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63,
      F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
    };

    // Each step = 1 eighth-note (~395ms at 76 BPM)
    const sequence: Array<{ mel: number; dur: number; chord?: number[]; chordDur?: number }> = [
      // "Tale as old as time" (Fmaj7)
      { mel: N.F4, dur: 0.45, chord: [N.F3, N.A3, N.C4, N.E4], chordDur: 3.1 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.C5, dur: 1.5 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "True as it can be" (Bb/F -> Gm7)
      { mel: N.F4, dur: 0.45, chord: [N.F3, N.Bb3, N.D4], chordDur: 3.1 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.Bb4, dur: 0.45 },
      { mel: N.A4, dur: 1.5 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "Barely even friends" (Dm7)
      { mel: N.F4, dur: 0.45, chord: [N.D4, N.F4, N.A4, N.C5], chordDur: 3.0 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.F5, dur: 1.45 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "Then somebody bends, unexpectedly" (Bbmaj7 -> C9sus4)
      { mel: N.E5, dur: 0.45, chord: [N.Bb3, N.D4, N.F4, N.A4], chordDur: 1.6 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.Bb4, dur: 0.45 },
      { mel: N.A4, dur: 0.85, chord: [N.C4, N.F4, N.G4, N.Bb4], chordDur: 1.8 },
      { mel: N.R, dur: 0.2 },
      { mel: N.G4, dur: 0.42 },
      { mel: N.A4, dur: 0.42 },

      { mel: N.Bb4, dur: 0.45, chord: [N.C4, N.E4, N.G4, N.Bb4], chordDur: 2.2 },
      { mel: N.G4, dur: 1.35 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "Just a little change" (Fmaj7)
      { mel: N.F4, dur: 0.45, chord: [N.F3, N.A3, N.C4, N.E4], chordDur: 3.1 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.C5, dur: 1.5 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "Small, to say the least" (Bb/F)
      { mel: N.F4, dur: 0.45, chord: [N.F3, N.Bb3, N.D4], chordDur: 3.1 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.Bb4, dur: 0.45 },
      { mel: N.A4, dur: 1.5 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },

      // "Both a little scared, neither one prepared" (Gm7 -> C7)
      { mel: N.F4, dur: 0.45, chord: [N.G3, N.Bb3, N.D4, N.F4], chordDur: 3.0 },
      { mel: N.A4, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.E5, dur: 0.9 },
      { mel: N.D5, dur: 0.45 },
      { mel: N.C5, dur: 0.45 },
      { mel: N.Bb4, dur: 0.45 },

      // "Beauty and the Beast" (C7 -> F)
      { mel: N.A4, dur: 0.45, chord: [N.C4, N.E4, N.G4, N.Bb4], chordDur: 1.6 },
      { mel: N.G4, dur: 0.45 },
      { mel: N.F4, dur: 0.45 },
      { mel: N.G4, dur: 0.45 },
      { mel: N.F4, dur: 2.2, chord: [N.F3, N.A3, N.C4, N.F4], chordDur: 2.8 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
      { mel: N.R, dur: 0.2 },
    ];

    const stepMs = 395;

    const scheduleStep = () => {
      if (!this.bgmRunning) return;
      if (this.ctx && this.ctx.state === 'running' && !this.muted && this.bgmEnabled) {
        const item = sequence[this.bgmStep % sequence.length];
        if (item.chord && item.chordDur) {
          this.playWarmPadChord(item.chord, item.chordDur);
        }
        if (item.mel > 0) {
          this.playCelestaNote(item.mel, item.dur, 0, 0.082);
        }
        this.bgmStep = (this.bgmStep + 1) % sequence.length;
      }
      this.bgmTimer = window.setTimeout(scheduleStep, stepMs);
    };

    scheduleStep();
  }

  public stopBgm() {
    this.bgmRunning = false;
    if (this.bgmTimer !== null) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playFootstep(inWater = false) {
    const nowMs = performance.now();
    if (nowMs - this.lastStepTime < (inWater ? 420 : 280)) return;
    this.lastStepTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (inWater) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + Math.random() * 20, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.05);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  }

  public playJump(inWater = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(inWater ? 260 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(inWater ? 480 : 440, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playSplash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.22);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playSelectOrgan() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playCorrect() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playWrong() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(165, now + 0.2);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
}

export const audioEngine = new ProceduralAudioEngine();
