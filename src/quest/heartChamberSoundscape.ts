/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural Web Audio soundscape for Heart Chamber III & Watch-Captain's Shutter Post:
 * - Frédéric Chopin's public-domain "Prelude in E Minor, Op. 28 No. 4" (1839)
 *   synthesized on a warm cello/pipe-organ voice
 * - Deep 50 Hz anvil-heartbeat thump synchronized to the 0.65 Hz Kintsugi pulse
 * - Gentle stereo-panned subterranean flue whispers
 * - Tactile Hearth Draft, Crucible, Alloy Pour, Ceramic Duck, and Reliquary SFX
 */

type HeartAudioMode = 'hearth' | 'detour';

// Public-domain melody & chromatic harmony:
// Frédéric Chopin — Prelude in E Minor, Op. 28 No. 4 (1839)
// Slow expressive Largo phrases: right-hand sighing melody + warm descending cello chord bed
const CHOPIN_OP28_NO4_PHRASES: Array<{
  melody: number;
  chord: number[];
  durationSec: number;
}> = [
  { melody: 493.88, chord: [164.81, 196.0, 246.94], durationSec: 2.3 }, // B4 over Em (E3, G3, B3)
  { melody: 523.25, chord: [155.56, 196.0, 246.94], durationSec: 1.5 }, // C5 sigh
  { melody: 493.88, chord: [155.56, 185.0, 220.0], durationSec: 2.3 }, // B4 over F#dim7/D#
  { melody: 440.0, chord: [146.83, 185.0, 220.0], durationSec: 2.2 }, // A4 over D7/F#
  { melody: 493.88, chord: [146.83, 174.61, 220.0], durationSec: 1.4 }, // B4 sigh
  { melody: 440.0, chord: [130.81, 174.61, 207.65], durationSec: 2.3 }, // A4 over Dm6/C
  { melody: 392.0, chord: [130.81, 164.81, 196.0], durationSec: 2.2 }, // G4 over Cmaj7
  { melody: 369.99, chord: [123.47, 164.81, 196.0], durationSec: 1.8 }, // F#4 over Em/B
  { melody: 329.63, chord: [123.47, 155.56, 185.0], durationSec: 2.4 }, // E4 over B7
  { melody: 369.99, chord: [123.47, 155.56, 220.0], durationSec: 1.6 }, // F#4 yearning
  { melody: 329.63, chord: [164.81, 196.0, 246.94], durationSec: 2.8 }, // E4 home resolution (Em)
];

class HeartChamberSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private whisperSource: AudioBufferSourceNode | null = null;
  private whisperGain: GainNode | null = null;
  private panLfo: OscillatorNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private heartbeatTimer: number | null = null;
  private chopinTimer: number | null = null;
  private chopinIdx = 0;
  private mode: HeartAudioMode = 'hearth';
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

  public start(initialMode: HeartAudioMode = 'hearth'): void {
    this.mode = initialMode;
    if (this.active) {
      this.updateWhisperGain();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.active = true;
    this.chopinIdx = 0;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.72, ctx.currentTime + 0.65);
    master.connect(ctx.destination);
    this.masterGain = master;

    this.startSubterraneanWhispers(ctx, master);
    this.triggerAnvilHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      this.triggerAnvilHeartbeat();
    }, 1538); // 0.65 Hz anvil-heartbeat thump

    this.scheduleNextChopinPhrase();
  }

  public setMode(nextMode: HeartAudioMode): void {
    this.mode = nextMode;
    this.updateWhisperGain();
  }

  private updateWhisperGain(): void {
    if (!this.ctx || !this.whisperGain) return;
    const target = this.mode === 'detour' ? 0.22 : 0.11;
    this.whisperGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public stop(): void {
    this.active = false;
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.chopinTimer !== null) {
      window.clearTimeout(this.chopinTimer);
      this.chopinTimer = null;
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

  private startSubterraneanWhispers(ctx: AudioContext, dest: GainNode): void {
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
    bandpass.frequency.setValueAtTime(590, ctx.currentTime);
    bandpass.Q.setValueAtTime(3.6, ctx.currentTime);

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.13, ctx.currentTime);
    filterLfoGain.gain.setValueAtTime(220, ctx.currentTime);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bandpass.frequency);

    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(this.mode === 'detour' ? 0.22 : 0.11, ctx.currentTime);
    this.whisperGain = wGain;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const panLfo = ctx.createOscillator();
      const panDepth = ctx.createGain();
      panLfo.type = 'sine';
      panLfo.frequency.setValueAtTime(0.18, ctx.currentTime);
      panDepth.gain.setValueAtTime(0.75, ctx.currentTime);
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

  private triggerAnvilHeartbeat(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const scale = this.mode === 'detour' ? 0.65 : 1;
    const beats = [
      { offset: 0, peak: 0.26 * scale, endFreq: 40, dur: 0.34 },
      { offset: 0.26, peak: 0.15 * scale, endFreq: 43, dur: 0.25 },
    ];

    beats.forEach((b) => {
      const osc = ctx.createOscillator();
      const anvilRing = ctx.createOscillator();
      const gain = ctx.createGain();
      const ringGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(50, now + b.offset);
      osc.frequency.exponentialRampToValueAtTime(b.endFreq, now + b.offset + b.dur);

      anvilRing.type = 'triangle';
      anvilRing.frequency.setValueAtTime(100, now + b.offset);
      anvilRing.frequency.exponentialRampToValueAtTime(72, now + b.offset + b.dur * 0.6);

      ringGain.gain.setValueAtTime(0.15, now + b.offset);

      gain.gain.setValueAtTime(0.001, now + b.offset);
      gain.gain.exponentialRampToValueAtTime(b.peak, now + b.offset + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + b.offset + b.dur);

      osc.connect(gain);
      anvilRing.connect(ringGain);
      ringGain.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + b.offset);
      anvilRing.start(now + b.offset);
      osc.stop(now + b.offset + b.dur + 0.03);
      anvilRing.stop(now + b.offset + b.dur + 0.03);
    });
  }

  private scheduleNextChopinPhrase(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;

    const phrase = CHOPIN_OP28_NO4_PHRASES[this.chopinIdx % CHOPIN_OP28_NO4_PHRASES.length];
    this.chopinIdx = (this.chopinIdx + 1) % CHOPIN_OP28_NO4_PHRASES.length;

    if (this.mode === 'hearth') {
      this.playCelloOrganPhrase(phrase.melody, phrase.chord, phrase.durationSec);
    } else {
      // In the Watch-Captain's Shutter Post, soften to distant muffled flue resonance
      this.playCelloOrganPhrase(phrase.melody * 0.5, phrase.chord.slice(0, 2), phrase.durationSec, 0.42);
    }

    const extraRestMs = this.chopinIdx === 0 ? 1300 : 0;
    this.chopinTimer = window.setTimeout(() => {
      this.scheduleNextChopinPhrase();
    }, Math.round(phrase.durationSec * 1000) + extraRestMs);
  }

  private playCelloOrganPhrase(
    melodyFreq: number,
    chordFreqs: number[],
    durationSec: number,
    gainScale = 1
  ): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Warm cello / pipe-organ lowpass filter
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, now);
    lp.Q.setValueAtTime(1.4, now);
    lp.connect(this.masterGain);

    // Expressive melody voice (warm cello bow attack + gentle vibrato)
    const melOsc = ctx.createOscillator();
    melOsc.type = 'sawtooth';
    melOsc.frequency.setValueAtTime(melodyFreq, now);

    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(4.6, now);
    vibGain.gain.setValueAtTime(2.2, now);
    vib.connect(vibGain);
    vibGain.connect(melOsc.frequency);

    const melEnv = ctx.createGain();
    melEnv.gain.setValueAtTime(0.0008, now);
    melEnv.gain.linearRampToValueAtTime(0.055 * gainScale, now + 0.35);
    melEnv.gain.exponentialRampToValueAtTime(0.032 * gainScale, now + durationSec * 0.72);
    melEnv.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.25);

    melOsc.connect(melEnv);
    melEnv.connect(lp);
    melOsc.start(now);
    vib.start(now);
    melOsc.stop(now + durationSec + 0.28);
    vib.stop(now + durationSec + 0.28);

    // Soft pipe-organ chromatic chord accompaniment
    chordFreqs.forEach((f) => {
      const cOsc = ctx.createOscillator();
      cOsc.type = 'triangle';
      cOsc.frequency.setValueAtTime(f, now);

      const cEnv = ctx.createGain();
      cEnv.gain.setValueAtTime(0.0006, now);
      cEnv.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.24);
      cEnv.gain.exponentialRampToValueAtTime(0.018 * gainScale, now + durationSec * 0.78);
      cEnv.gain.exponentialRampToValueAtTime(0.0006, now + durationSec + 0.22);

      cOsc.connect(cEnv);
      cEnv.connect(lp);
      cOsc.start(now);
      cOsc.stop(now + durationSec + 0.25);
    });
  }

  public playFrostDraftSealed(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(528, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playCrucibleIgnite(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [246.94, 329.63, 392.0, 493.88].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      gain.gain.setValueAtTime(0.001, now + idx * 0.07);
      gain.gain.linearRampToValueAtTime(0.075, now + idx * 0.07 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 1.0);
    });
  }

  public playAlloySelect(isGold: boolean): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isGold ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isGold ? 440 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(isGold ? 659.25 : 95, now + 0.16);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playCeramicDuckSqueak(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1540, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.13);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.015);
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

    // Warm E-major Kintsugi convergence chord
    [164.81, 246.94, 329.63, 415.3, 493.88, 659.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.07, now + idx * 0.065 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 1.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.6);
    });
  }
}

export const heartChamberSoundscape = new HeartChamberSoundscape();
