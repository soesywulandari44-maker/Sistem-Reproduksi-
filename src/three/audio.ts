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

  private noiseBuffer: AudioBuffer | null = null;
  private rockDriveCurve: Float32Array<ArrayBuffer> | null = null;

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
      this.bgmMasterGain.gain.value = this.muted || !this.bgmEnabled ? 0 : 0.45;
      this.bgmMasterGain.connect(this.ctx.destination);
    }
    if (this.ctx && !this.noiseBuffer) {
      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sampleRate * 0.12), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx && !this.rockDriveCurve) {
      const samples = 256;
      const curve = new Float32Array(new ArrayBuffer(samples * 4));
      const amount = 22;
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
      }
      this.rockDriveCurve = curve;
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
        mute || !this.bgmEnabled ? 0 : 0.45,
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
        !enabled || this.muted ? 0 : 0.45,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  private playKick() {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.11);

    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  private playSnare() {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || !this.noiseBuffer) return;

    const t = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, t);
    filter.Q.setValueAtTime(0.9, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.085, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(t);
    noise.stop(t + 0.1);

    // Subtle body snap
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(115, t + 0.06);
    oGain.gain.setValueAtTime(0.07, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(oGain);
    oGain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  private playHiHat(accent = false) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || !this.noiseBuffer) return;

    const t = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.055 : 0.032, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + 0.05);
  }

  private playBassNote(freq: number, dur = 0.18) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || freq <= 0) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  private playRockPowerChord(rootFreq: number, dur = 0.24, palmMute = false) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || rootFreq <= 0) return;

    const t = ctx.currentTime;
    const shaper = ctx.createWaveShaper();
    if (this.rockDriveCurve) {
      shaper.curve = this.rockDriveCurve;
    }
    shaper.oversample = '2x';

    const cabFilter = ctx.createBiquadFilter();
    cabFilter.type = 'lowpass';
    cabFilter.frequency.setValueAtTime(palmMute ? 1150 : 2500, t);

    const masterGain = ctx.createGain();
    const peak = palmMute ? 0.042 : 0.055;
    masterGain.gain.setValueAtTime(0.001, t);
    masterGain.gain.linearRampToValueAtTime(peak, t + 0.01);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, t + (palmMute ? 0.14 : dur));

    shaper.connect(cabFilter);
    cabFilter.connect(masterGain);
    masterGain.connect(dest);

    // Power chord intervals: Root, Fifth (1.5x), Octave (2x)
    const freqs = [rootFreq, rootFreq * 1.498, rootFreq * 2];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.connect(shaper);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }
  }

  private playRockLead(freq: number, dur = 0.24) {
    const ctx = this.ctx;
    const dest = this.bgmMasterGain;
    if (!ctx || !dest || freq <= 0) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);

    if (this.rockDriveCurve) {
      shaper.curve = this.rockDriveCurve;
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.068, t + 0.014);
    gain.gain.setValueAtTime(0.052, t + Math.max(0.02, dur * 0.6));
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  private startBgmLoop() {
    if (this.bgmRunning) return;
    this.bgmRunning = true;

    // Driving Classic/Modern Rock Groove in E Minor (~134 BPM, 1 eighth-note = 224ms)
    const N = {
      E2: 82.41, G2: 98.0, A2: 110.0, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81,
      G3: 196.0, A3: 220.0, B3: 246.94, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
      B4: 493.88, D5: 587.33, E5: 659.25, G5: 783.99,
    };

    type Step = {
      lead?: number;
      leadDur?: number;
      chordRoot?: number;
      chordDur?: number;
      palmMute?: boolean;
      bass?: number;
      kick?: boolean;
      snare?: boolean;
      hat?: boolean;
    };

    // 32 steps = 4 bars of 4/4 driving rock (E5 -> G5/A5 -> C5/D5 -> E5 riff turnaround)
    const pattern: Step[] = [
      // Bar 1: E5 chug + opening rock riff
      { lead: N.E5, leadDur: 0.35, chordRoot: N.E2, chordDur: 0.38, bass: N.E2, kick: true, hat: true },
      { chordRoot: N.E2, palmMute: true, bass: N.E2, hat: true },
      { lead: N.G5, leadDur: 0.2, chordRoot: N.E2, palmMute: true, bass: N.E2, snare: true, hat: true },
      { lead: N.E5, leadDur: 0.2, chordRoot: N.E2, chordDur: 0.24, bass: N.E2, kick: true, hat: true },
      { lead: N.D5, leadDur: 0.22, chordRoot: N.E2, palmMute: true, bass: N.E2, kick: true, hat: true },
      { chordRoot: N.E2, palmMute: true, bass: N.E2, hat: true },
      { lead: N.E5, leadDur: 0.36, chordRoot: N.G2, chordDur: 0.36, bass: N.G2, snare: true, hat: true },
      { chordRoot: N.G2, palmMute: true, bass: N.G2, hat: true },

      // Bar 2: A5 -> G5 driving progression
      { lead: N.A4, leadDur: 0.22, chordRoot: N.A2, chordDur: 0.38, bass: N.A2, kick: true, hat: true },
      { lead: N.B4, leadDur: 0.2, chordRoot: N.A2, palmMute: true, bass: N.A2, hat: true },
      { lead: N.D5, leadDur: 0.22, chordRoot: N.A2, palmMute: true, bass: N.A2, snare: true, hat: true },
      { lead: N.E5, leadDur: 0.32, chordRoot: N.A2, chordDur: 0.28, bass: N.A2, kick: true, hat: true },
      { chordRoot: N.G2, chordDur: 0.28, bass: N.G2, kick: true, hat: true },
      { lead: N.D5, leadDur: 0.2, chordRoot: N.G2, palmMute: true, bass: N.G2, hat: true },
      { lead: N.B4, leadDur: 0.34, chordRoot: N.G2, chordDur: 0.34, bass: N.G2, snare: true, hat: true },
      { chordRoot: N.G2, palmMute: true, bass: N.G2, hat: true },

      // Bar 3: C5 -> D5 stadium chorus lift
      { lead: N.C3 * 4, leadDur: 0.35, chordRoot: N.C3, chordDur: 0.38, bass: N.C3, kick: true, hat: true },
      { chordRoot: N.C3, palmMute: true, bass: N.C3, hat: true },
      { lead: N.E5, leadDur: 0.22, chordRoot: N.C3, palmMute: true, bass: N.C3, snare: true, hat: true },
      { lead: N.G5, leadDur: 0.32, chordRoot: N.C3, chordDur: 0.26, bass: N.C3, kick: true, hat: true },
      { lead: N.D5, leadDur: 0.35, chordRoot: N.D3, chordDur: 0.38, bass: N.D3, kick: true, hat: true },
      { chordRoot: N.D3, palmMute: true, bass: N.D3, hat: true },
      { lead: N.E5, leadDur: 0.22, chordRoot: N.D3, chordDur: 0.3, bass: N.D3, snare: true, hat: true },
      { lead: N.G5, leadDur: 0.22, chordRoot: N.D3, palmMute: true, bass: N.D3, hat: true },

      // Bar 4: E5 power riff turnaround
      { lead: N.E5, leadDur: 0.42, chordRoot: N.E2, chordDur: 0.42, bass: N.E2, kick: true, hat: true },
      { chordRoot: N.E2, palmMute: true, bass: N.E2, hat: true },
      { lead: N.D5, leadDur: 0.2, chordRoot: N.E2, palmMute: true, bass: N.E2, snare: true, hat: true },
      { lead: N.B4, leadDur: 0.2, chordRoot: N.E2, chordDur: 0.24, bass: N.E2, kick: true, hat: true },
      { lead: N.A4, leadDur: 0.2, chordRoot: N.D3, chordDur: 0.28, bass: N.D3, kick: true, hat: true },
      { lead: N.G4, leadDur: 0.2, chordRoot: N.D3, palmMute: true, bass: N.D3, hat: true },
      { lead: N.B4, leadDur: 0.32, chordRoot: N.B2, chordDur: 0.34, bass: N.B2, snare: true, hat: true },
      { lead: N.D5, leadDur: 0.2, chordRoot: N.B2, palmMute: true, bass: N.B2, hat: true },
    ];

    const stepMs = 224;

    const scheduleStep = () => {
      if (!this.bgmRunning) return;
      if (this.ctx && this.ctx.state === 'running' && !this.muted && this.bgmEnabled) {
        const s = pattern[this.bgmStep % pattern.length];
        if (s.kick) this.playKick();
        if (s.snare) this.playSnare();
        if (s.hat) this.playHiHat(this.bgmStep % 2 === 0);
        if (s.bass && s.bass > 0) this.playBassNote(s.bass, 0.2);
        if (s.chordRoot) this.playRockPowerChord(s.chordRoot, s.chordDur ?? 0.24, Boolean(s.palmMute));
        if (s.lead && s.lead > 0) this.playRockLead(s.lead, s.leadDur ?? 0.22);
        this.bgmStep = (this.bgmStep + 1) % pattern.length;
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
