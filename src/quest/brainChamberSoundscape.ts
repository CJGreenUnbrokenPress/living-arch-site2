/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural Web Audio soundscape for Brain Chamber III
 * ("The Navigator's Astrolabe & Socratic World-Engine") and
 * Part B ("The Archivist's Louver Gallery"):
 * - J.S. Bach's public-domain "Little Fugue in G Minor, BWV 578" (c. 1705)
 *   synthesized on a resonant subterranean pipe organ
 * - 48 Hz deep stone pulse
 * - Stereo-panned subterranean vault whispers
 * - Tactile SFX for brass astrolabe gear clicks, zenith lock chime, Socratic axiom toggles,
 *   cobalt porcelain duck squeak, and Brain Reliquary fanfare
 */

type BrainAudioMode = 'astrolabe' | 'shutter';

// Public-domain opening subject of J.S. Bach's "Little Fugue in G Minor", BWV 578 (c. 1705)
// G4 - D5 - Bb4 - A4 - G4 - Bb4 - A4 - G4 - F#4 - A4 - D4 - G4 - D4 - A4 - D4 - Bb4 - A4 - G4
const BACH_BWV578_SUBJECT: Array<{
  lead: number;
  pedal: number;
  durationSec: number;
}> = [
  { lead: 392.0, pedal: 98.0, durationSec: 0.72 }, // G4 over G2
  { lead: 587.33, pedal: 98.0, durationSec: 0.72 }, // D5
  { lead: 466.16, pedal: 98.0, durationSec: 1.05 }, // Bb4
  { lead: 440.0, pedal: 98.0, durationSec: 0.42 }, // A4
  { lead: 392.0, pedal: 98.0, durationSec: 0.42 }, // G4
  { lead: 466.16, pedal: 116.54, durationSec: 0.42 }, // Bb4 over Bb2
  { lead: 440.0, pedal: 116.54, durationSec: 0.42 }, // A4
  { lead: 392.0, pedal: 116.54, durationSec: 0.42 }, // G4
  { lead: 369.99, pedal: 73.42, durationSec: 0.42 }, // F#4 over D2
  { lead: 440.0, pedal: 73.42, durationSec: 0.42 }, // A4
  { lead: 293.66, pedal: 73.42, durationSec: 0.78 }, // D4
  { lead: 392.0, pedal: 98.0, durationSec: 0.36 }, // G4
  { lead: 293.66, pedal: 98.0, durationSec: 0.36 }, // D4
  { lead: 440.0, pedal: 98.0, durationSec: 0.36 }, // A4
  { lead: 293.66, pedal: 98.0, durationSec: 0.36 }, // D4
  { lead: 466.16, pedal: 98.0, durationSec: 0.56 }, // Bb4
  { lead: 440.0, pedal: 73.42, durationSec: 0.42 }, // A4
  { lead: 392.0, pedal: 98.0, durationSec: 1.35 }, // G4 resonant cadence
];

class BrainChamberSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private whisperSource: AudioBufferSourceNode | null = null;
  private whisperGain: GainNode | null = null;
  private panLfo: OscillatorNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private pulseTimer: number | null = null;
  private organTimer: number | null = null;
  private noteIdx = 0;
  private mode: BrainAudioMode = 'astrolabe';
  private active = false;

  public isRunning(): boolean {
    return this.active;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public start(initialMode: BrainAudioMode = 'astrolabe'): void {
    this.mode = initialMode;
    if (this.active) {
      this.updateWhisperGain();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.active = true;
    this.noteIdx = 0;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.72, ctx.currentTime + 0.65);
    master.connect(ctx.destination);
    this.masterGain = master;

    this.startVaultWhispers(ctx, master);
    this.triggerStonePulse48Hz();
    this.pulseTimer = window.setInterval(() => {
      this.triggerStonePulse48Hz();
    }, 1538); // 0.65 Hz gentle subterranean stone pulse

    this.scheduleNextOrganNote();
  }

  public setMode(nextMode: BrainAudioMode): void {
    this.mode = nextMode;
    this.updateWhisperGain();
  }

  private updateWhisperGain(): void {
    if (!this.ctx || !this.whisperGain) return;
    const target = this.mode === 'shutter' ? 0.24 : 0.11;
    this.whisperGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public stop(): void {
    this.active = false;
    if (this.pulseTimer !== null) {
      window.clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.organTimer !== null) {
      window.clearTimeout(this.organTimer);
      this.organTimer = null;
    }

    try {
      this.whisperSource?.stop();
    } catch {
      // ignore
    }
    try {
      this.panLfo?.stop();
    } catch {
      // ignore
    }
    try {
      this.filterLfo?.stop();
    } catch {
      // ignore
    }

    this.whisperSource = null;
    this.whisperGain = null;
    this.panLfo = null;
    this.filterLfo = null;

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      } catch {
        // ignore
      }
      const oldGain = this.masterGain;
      window.setTimeout(() => {
        try {
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }, 240);
      this.masterGain = null;
    }
  }

  private startVaultWhispers(ctx: AudioContext, dest: GainNode): void {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(640, ctx.currentTime);
    bandpass.Q.setValueAtTime(4.0, ctx.currentTime);

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.14, ctx.currentTime);
    filterLfoGain.gain.setValueAtTime(240, ctx.currentTime);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bandpass.frequency);

    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(this.mode === 'shutter' ? 0.24 : 0.11, ctx.currentTime);
    this.whisperGain = wGain;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const panLfo = ctx.createOscillator();
      const panDepth = ctx.createGain();
      panLfo.type = 'sine';
      panLfo.frequency.setValueAtTime(0.18, ctx.currentTime);
      panDepth.gain.setValueAtTime(0.76, ctx.currentTime);
      panLfo.connect(panDepth);
      panDepth.connect(panner.pan);
      source.connect(bandpass);
      bandpass.connect(wGain);
      wGain.connect(panner);
      panner.connect(dest);
      panLfo.start();
      this.panLfo = panLfo;
    } else {
      source.connect(bandpass);
      bandpass.connect(wGain);
      wGain.connect(dest);
    }

    filterLfo.start();
    source.start();
    this.filterLfo = filterLfo;
    this.whisperSource = source;
  }

  private triggerStonePulse48Hz(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const scale = this.mode === 'shutter' ? 0.6 : 1;

    // 48 Hz deep subterranean stone pulse
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(48, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.68);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.24 * scale, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.76);
  }

  private scheduleNextOrganNote(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const step = BACH_BWV578_SUBJECT[this.noteIdx % BACH_BWV578_SUBJECT.length];
    this.noteIdx = (this.noteIdx + 1) % BACH_BWV578_SUBJECT.length;

    const scale = this.mode === 'shutter' ? 0.36 : 1;
    this.playPipeOrganVoice(step.lead, step.pedal, step.durationSec, scale);

    const restMs = this.noteIdx === 0 ? 1200 : 0;
    this.organTimer = window.setTimeout(() => {
      this.scheduleNextOrganNote();
    }, Math.round(step.durationSec * 1000) + restMs);
  }

  private playPipeOrganVoice(
    leadFreq: number,
    pedalFreq: number,
    durationSec: number,
    scale: number
  ): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Resonant cathedral pipe-organ lowpass cavity
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, now);
    lp.Q.setValueAtTime(1.1, now);
    lp.connect(this.masterGain);

    // 8' Principal + 4' Octave pipe pair for crisp Bach fugue counterpoint
    [
      { freq: leadFreq, type: 'triangle' as OscillatorType, amp: 0.056 },
      { freq: leadFreq * 2, type: 'sine' as OscillatorType, amp: 0.018 },
      { freq: pedalFreq, type: 'sawtooth' as OscillatorType, amp: 0.022 },
    ].forEach(({ freq, type, amp }) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.0006, now);
      env.gain.linearRampToValueAtTime(amp * scale, now + 0.045);
      env.gain.setValueAtTime(amp * 0.85 * scale, now + Math.max(0.08, durationSec * 0.78));
      env.gain.exponentialRampToValueAtTime(0.0006, now + durationSec + 0.14);

      osc.connect(env);
      env.connect(lp);
      osc.start(now);
      osc.stop(now + durationSec + 0.18);
    });
  }

  public playAstrolabeClick(ringIndex: number): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const baseFreqs = [330, 440, 587.33];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = baseFreqs[ringIndex % baseFreqs.length];
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.06);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playAstrolabeAligned(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // G-minor / D-major crystalline brass lock chord
    [392.0, 466.16, 587.33, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 1.0);
    });
  }

  public playAxiomSelect(isAttuned: boolean): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (isAttuned) {
      [293.66, 392.0, 466.16, 587.33, 783.99].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.05);
        gain.gain.setValueAtTime(0.07, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9 + idx * 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + 0.95 + idx * 0.05);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.06);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  }

  public playPorcelainDuckSqueak(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playReliquaryMint(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Radiant G-major Picardie third cathedral pipe-organ chord
    [196.0, 293.66, 392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.072, now + idx * 0.065 + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 1.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.65);
    });
  }
}

export const brainChamberSoundscape = new BrainChamberSoundscape();
