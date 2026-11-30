/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural Web Audio synthesizer for the Sub-Arch Boiler Vestibule:
 * - 48 Hz subterranean forge-hammer heartbeat thump
 * - Stereo-panned stone-vent whispers (bandpass-filtered pink noise)
 * - Slow, haunting pipe-organ motif from Edvard Grieg's public-domain
 *   "In the Hall of the Mountain King" (1875)
 * - Tactile stone-slide, bulkhead-rumble, brass-duck squeak, and seal SFX
 */

// Public-domain melody: Edvard Grieg, "In the Hall of the Mountain King" (1875), B minor
// Frequencies in Hz paired with beat duration (in quarter-note units, played slowly & hauntingly)
const GRIEG_ORGAN_MOTIF: Array<{ freq: number; beats: number }> = [
  { freq: 123.47, beats: 1 }, // B2
  { freq: 138.59, beats: 1 }, // C#3
  { freq: 146.83, beats: 1 }, // D3
  { freq: 164.81, beats: 1 }, // E3
  { freq: 185.0, beats: 1 }, // F#3
  { freq: 146.83, beats: 1 }, // D3
  { freq: 185.0, beats: 2 }, // F#3 (held)
  { freq: 174.61, beats: 1 }, // F3
  { freq: 138.59, beats: 1 }, // C#3
  { freq: 174.61, beats: 2 }, // F3 (held)
  { freq: 164.81, beats: 1 }, // E3
  { freq: 130.81, beats: 1 }, // C3
  { freq: 164.81, beats: 2 }, // E3 (held)
  { freq: 123.47, beats: 1 }, // B2
  { freq: 138.59, beats: 1 }, // C#3
  { freq: 146.83, beats: 1 }, // D3
  { freq: 164.81, beats: 1 }, // E3
  { freq: 185.0, beats: 1 }, // F#3
  { freq: 146.83, beats: 1 }, // D3
  { freq: 185.0, beats: 1 }, // F#3
  { freq: 246.94, beats: 1 }, // B3
  { freq: 220.0, beats: 1 }, // A3
  { freq: 185.0, beats: 1 }, // F#3
  { freq: 146.83, beats: 1 }, // D3
  { freq: 185.0, beats: 1 }, // F#3
  { freq: 220.0, beats: 3 }, // A3 (long haunting decay)
];

class BoilerSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private panLfo: OscillatorNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private heartbeatTimer: number | null = null;
  private organTimer: number | null = null;
  private organIndex = 0;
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

  public start(): void {
    if (this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.active = true;
    this.organIndex = 0;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.75, ctx.currentTime + 0.65);
    master.connect(ctx.destination);
    this.masterGain = master;

    this.startStoneVentWhispers(ctx, master);
    this.triggerHeartbeatThump();
    this.heartbeatTimer = window.setInterval(() => {
      this.triggerHeartbeatThump();
    }, 1667); // 0.6 Hz subterranean forge-hammer pulse

    this.scheduleNextOrganNote();
  }

  public stop(): void {
    this.active = false;
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.organTimer !== null) {
      window.clearTimeout(this.organTimer);
      this.organTimer = null;
    }

    try {
      this.noiseSource?.stop();
    } catch {
      // already stopped
    }
    try {
      this.panLfo?.stop();
    } catch {
      // already stopped
    }
    try {
      this.filterLfo?.stop();
    } catch {
      // already stopped
    }
    this.noiseSource = null;
    this.panLfo = null;
    this.filterLfo = null;

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      } catch {
        // ignore ramp edge cases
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

  private startStoneVentWhispers(ctx: AudioContext, dest: GainNode): void {
    // Generate 3 seconds of Voss-McCartney style pink noise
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
    bandpass.Q.setValueAtTime(3.4, ctx.currentTime);

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    filterLfoGain.gain.setValueAtTime(240, ctx.currentTime);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bandpass.frequency);

    const whisperGain = ctx.createGain();
    whisperGain.gain.setValueAtTime(0.14, ctx.currentTime);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const panLfo = ctx.createOscillator();
      const panDepth = ctx.createGain();
      panLfo.type = 'sine';
      panLfo.frequency.setValueAtTime(0.14, ctx.currentTime);
      panDepth.gain.setValueAtTime(0.68, ctx.currentTime);
      panLfo.connect(panDepth);
      panDepth.connect(panner.pan);
      source.connect(bandpass);
      bandpass.connect(whisperGain);
      whisperGain.connect(panner);
      panner.connect(dest);
      panLfo.start();
      this.panLfo = panLfo;
    } else {
      source.connect(bandpass);
      bandpass.connect(whisperGain);
      whisperGain.connect(dest);
    }

    filterLfo.start();
    source.start();
    this.filterLfo = filterLfo;
    this.noiseSource = source;
  }

  private triggerHeartbeatThump(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Dual-pulse 48 Hz subterranean forge-hammer heartbeat (lub-dub)
    const pulses = [
      { offset: 0, peak: 0.28, pitchEnd: 38, duration: 0.36 },
      { offset: 0.28, peak: 0.16, pitchEnd: 41, duration: 0.26 },
    ];

    pulses.forEach((p) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(48, now + p.offset);
      osc.frequency.exponentialRampToValueAtTime(p.pitchEnd, now + p.offset + p.duration);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(96, now + p.offset);
      overtone.frequency.exponentialRampToValueAtTime(64, now + p.offset + p.duration * 0.7);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now + p.offset);

      gain.gain.setValueAtTime(0.001, now + p.offset);
      gain.gain.exponentialRampToValueAtTime(p.peak, now + p.offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + p.offset + p.duration);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + p.offset);
      overtone.start(now + p.offset);
      osc.stop(now + p.offset + p.duration + 0.03);
      overtone.stop(now + p.offset + p.duration + 0.03);
    });
  }

  private scheduleNextOrganNote(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;

    const note = GRIEG_ORGAN_MOTIF[this.organIndex % GRIEG_ORGAN_MOTIF.length];
    this.organIndex = (this.organIndex + 1) % GRIEG_ORGAN_MOTIF.length;

    const beatSec = 0.62; // Slow, haunting pipe-organ tempo
    const dur = note.beats * beatSec;
    this.playOrganPipe(note.freq, dur * 0.92);

    // Extra breathing rest after the full phrase ends
    const extraPauseMs = this.organIndex === 0 ? 1100 : 0;
    this.organTimer = window.setTimeout(() => {
      this.scheduleNextOrganNote();
    }, Math.round(dur * 1000) + extraPauseMs);
  }

  private playOrganPipe(freq: number, duration: number): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, now);
    filter.Q.setValueAtTime(1.1, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(0.075, now + 0.09);
    env.gain.exponentialRampToValueAtTime(0.048, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.18);

    // Layered organ pipes: fundamental + 1 octave up + slight chorus detune
    const pipeA = ctx.createOscillator();
    pipeA.type = 'triangle';
    pipeA.frequency.setValueAtTime(freq, now);

    const pipeB = ctx.createOscillator();
    pipeB.type = 'sawtooth';
    pipeB.frequency.setValueAtTime(freq * 2, now);
    pipeB.detune.setValueAtTime(4.5, now);

    const pipeBGain = ctx.createGain();
    pipeBGain.gain.setValueAtTime(0.28, now);

    pipeA.connect(filter);
    pipeB.connect(pipeBGain);
    pipeBGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    pipeA.start(now);
    pipeB.start(now);
    pipeA.stop(now + duration + 0.22);
    pipeB.stop(now + duration + 0.22);
  }

  public playStoneSlide(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.09);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playBulkheadRumble(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'sawtooth';
    bass.frequency.setValueAtTime(62, now);
    bass.frequency.exponentialRampToValueAtTime(34, now + 0.9);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, now);

    bassGain.gain.setValueAtTime(0.2, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

    bass.connect(lp);
    lp.connect(bassGain);
    bassGain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 1.0);

    // Golden Kintsugi harmonic chord
    [293.66, 369.99, 440.0, 587.33].forEach((f, idx) => {
      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(f, now + 0.18 + idx * 0.06);
      cGain.gain.setValueAtTime(0.001, now + 0.18 + idx * 0.06);
      cGain.gain.linearRampToValueAtTime(0.075, now + 0.24 + idx * 0.06);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25 + idx * 0.06);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(now + 0.18 + idx * 0.06);
      chime.stop(now + 1.3 + idx * 0.06);
    });
  }

  public playDuckSqueak(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playSealResonate(matched: boolean): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (matched) {
      [246.94, 369.99, 493.88].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.05);
        gain.gain.setValueAtTime(0.08, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85 + idx * 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + 0.9 + idx * 0.05);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(74, now + 0.16);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  }
}

export const boilerSoundscape = new BoilerSoundscapeEngine();
