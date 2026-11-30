/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural Web Audio soundscape for Hand Chamber III ("Thunder's Anvil Forge")
 * and Part B ("The Glass-Spine Watch Shutter"):
 * - Modest Mussorgsky's public-domain "Bydlo / Great Gate of Kiev" low brass & forge
 *   motif from Pictures at an Exhibition (1874)
 * - Resonant 46 Hz Thunder's Anvil hammer thud (0.6 Hz cadence)
 * - Subterranean stereo-panned flue whispers
 * - Tactile rivet toss, quench steam hiss, iron chain clink, wrought-iron duck squeak,
 *   and Reliquary fanfare SFX
 */

type HandAudioMode = 'forge' | 'shutter';

// Public-domain solemn low-brass motif inspired by Modest Mussorgsky's
// "Pictures at an Exhibition" — Bydlo & Great Gate of Kiev (1874) in Eb Major / C Minor
const MUSSORGSKY_FORGE_MOTIF: Array<{
  lead: number;
  bass: number[];
  durationSec: number;
}> = [
  { lead: 155.56, bass: [77.78, 116.54], durationSec: 1.55 }, // Eb3 over Eb2 + Bb2
  { lead: 138.59, bass: [69.3, 103.83], durationSec: 1.35 }, // Db3 / heavy ox-cart step
  { lead: 130.81, bass: [65.41, 98.0], durationSec: 1.55 }, // C3 over C2 + G2
  { lead: 116.54, bass: [58.27, 87.31], durationSec: 1.8 }, // Bb2 over Bb1 + F2
  { lead: 155.56, bass: [77.78, 116.54], durationSec: 1.45 }, // Eb3 Great Gate rise
  { lead: 196.0, bass: [98.0, 146.83], durationSec: 1.45 }, // G3
  { lead: 174.61, bass: [87.31, 130.81], durationSec: 1.45 }, // F3
  { lead: 155.56, bass: [77.78, 116.54], durationSec: 1.55 }, // Eb3
  { lead: 130.81, bass: [103.83, 155.56], durationSec: 1.55 }, // C3 over Ab2
  { lead: 116.54, bass: [77.78, 116.54], durationSec: 2.2 }, // Bb2 monumental cadence
];

class HandChamberSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private flueSource: AudioBufferSourceNode | null = null;
  private flueGain: GainNode | null = null;
  private panLfo: OscillatorNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private anvilTimer: number | null = null;
  private brassTimer: number | null = null;
  private phraseIdx = 0;
  private mode: HandAudioMode = 'forge';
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

  public start(initialMode: HandAudioMode = 'forge'): void {
    this.mode = initialMode;
    if (this.active) {
      this.updateFlueGain();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.active = true;
    this.phraseIdx = 0;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.74, ctx.currentTime + 0.6);
    master.connect(ctx.destination);
    this.masterGain = master;

    this.startFlueWhispers(ctx, master);
    this.triggerThunderAnvilThud();
    this.anvilTimer = window.setInterval(() => {
      this.triggerThunderAnvilThud();
    }, 1667); // 0.6 Hz resonant Thunder's Anvil hammer thud

    this.scheduleNextBrassPhrase();
  }

  public setMode(nextMode: HandAudioMode): void {
    this.mode = nextMode;
    this.updateFlueGain();
  }

  private updateFlueGain(): void {
    if (!this.ctx || !this.flueGain) return;
    const target = this.mode === 'shutter' ? 0.22 : 0.12;
    this.flueGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public stop(): void {
    this.active = false;
    if (this.anvilTimer !== null) {
      window.clearInterval(this.anvilTimer);
      this.anvilTimer = null;
    }
    if (this.brassTimer !== null) {
      window.clearTimeout(this.brassTimer);
      this.brassTimer = null;
    }

    try {
      this.flueSource?.stop();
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

    this.flueSource = null;
    this.flueGain = null;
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

  private startFlueWhispers(ctx: AudioContext, dest: GainNode): void {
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
    bandpass.frequency.setValueAtTime(520, ctx.currentTime);
    bandpass.Q.setValueAtTime(3.2, ctx.currentTime);

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.12, ctx.currentTime);
    filterLfoGain.gain.setValueAtTime(200, ctx.currentTime);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bandpass.frequency);

    const fGain = ctx.createGain();
    fGain.gain.setValueAtTime(this.mode === 'shutter' ? 0.22 : 0.12, ctx.currentTime);
    this.flueGain = fGain;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const panLfo = ctx.createOscillator();
      const panDepth = ctx.createGain();
      panLfo.type = 'sine';
      panLfo.frequency.setValueAtTime(0.16, ctx.currentTime);
      panDepth.gain.setValueAtTime(0.72, ctx.currentTime);
      panLfo.connect(panDepth);
      panDepth.connect(panner.pan);
      source.connect(bandpass);
      bandpass.connect(fGain);
      fGain.connect(panner);
      panner.connect(dest);
      panLfo.start();
      this.panLfo = panLfo;
    } else {
      source.connect(bandpass);
      bandpass.connect(fGain);
      fGain.connect(dest);
    }

    filterLfo.start();
    source.start();
    this.filterLfo = filterLfo;
    this.flueSource = source;
  }

  private triggerThunderAnvilThud(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const scale = this.mode === 'shutter' ? 0.55 : 1;

    // 46 Hz Resonant Thunder's Anvil sub-hammer thud + metallic forged ring
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(46, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.44);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(0.32 * scale, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

    const ring = ctx.createOscillator();
    const ringGain = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(138, now);
    ring.frequency.exponentialRampToValueAtTime(112, now + 0.28);
    ringGain.gain.setValueAtTime(0.001, now);
    ringGain.gain.linearRampToValueAtTime(0.065 * scale, now + 0.015);
    ringGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    ring.connect(ringGain);
    ringGain.connect(this.masterGain);

    sub.start(now);
    ring.start(now);
    sub.stop(now + 0.52);
    ring.stop(now + 0.34);
  }

  private scheduleNextBrassPhrase(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const step = MUSSORGSKY_FORGE_MOTIF[this.phraseIdx % MUSSORGSKY_FORGE_MOTIF.length];
    this.phraseIdx = (this.phraseIdx + 1) % MUSSORGSKY_FORGE_MOTIF.length;

    const scale = this.mode === 'shutter' ? 0.42 : 1;
    this.playLowBrassChord(step.lead, step.bass, step.durationSec, scale);

    const extraRest = this.phraseIdx === 0 ? 1100 : 0;
    this.brassTimer = window.setTimeout(() => {
      this.scheduleNextBrassPhrase();
    }, Math.round(step.durationSec * 1000) + extraRest);
  }

  private playLowBrassChord(
    leadFreq: number,
    bassFreqs: number[],
    durationSec: number,
    scale: number
  ): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Warm low-brass formant filter opening gently with breath attack
    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.frequency.setValueAtTime(220, now);
    brassFilter.frequency.linearRampToValueAtTime(540, now + 0.28);
    brassFilter.frequency.exponentialRampToValueAtTime(260, now + durationSec);
    brassFilter.Q.setValueAtTime(1.5, now);
    brassFilter.connect(this.masterGain);

    // Lead trombone/tuba voice
    const leadOsc = ctx.createOscillator();
    leadOsc.type = 'sawtooth';
    leadOsc.frequency.setValueAtTime(leadFreq, now);
    const leadEnv = ctx.createGain();
    leadEnv.gain.setValueAtTime(0.0008, now);
    leadEnv.gain.linearRampToValueAtTime(0.068 * scale, now + 0.16);
    leadEnv.gain.exponentialRampToValueAtTime(0.036 * scale, now + durationSec * 0.78);
    leadEnv.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.18);

    leadOsc.connect(leadEnv);
    leadEnv.connect(brassFilter);
    leadOsc.start(now);
    leadOsc.stop(now + durationSec + 0.22);

    // Heavy pedal brass fifths
    bassFreqs.forEach((f) => {
      const bOsc = ctx.createOscillator();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(f, now);
      const bEnv = ctx.createGain();
      bEnv.gain.setValueAtTime(0.0006, now);
      bEnv.gain.linearRampToValueAtTime(0.048 * scale, now + 0.18);
      bEnv.gain.exponentialRampToValueAtTime(0.0006, now + durationSec + 0.16);
      bOsc.connect(bEnv);
      bEnv.connect(brassFilter);
      bOsc.start(now);
      bOsc.stop(now + durationSec + 0.2);
    });
  }

  public playRivetToss(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playQuenchHiss(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sizzling steam noise burst
    const len = Math.floor(ctx.sampleRate * 0.42);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1600, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Brass latch lock chime
    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.08);
    chime.frequency.exponentialRampToValueAtTime(659.25, now + 0.22);
    cGain.gain.setValueAtTime(0.001, now + 0.08);
    cGain.gain.linearRampToValueAtTime(0.09, now + 0.1);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    chime.connect(cGain);
    cGain.connect(ctx.destination);
    chime.start(now + 0.08);
    chime.stop(now + 0.36);
  }

  public playRivetClangMiss(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 0.14);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playChainAdjust(isZeroShear: boolean): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (isZeroShear) {
      [311.13, 392.0, 466.16, 622.25].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.075, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9 + idx * 0.055);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + 0.95 + idx * 0.055);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  }

  public playIronDuckSqueak(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playReliquaryMint(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Eb-major forged brass fanfare
    [155.56, 233.08, 311.13, 392.0, 466.16, 622.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.075, now + idx * 0.065 + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.55);
    });
  }
}

export const handChamberSoundscape = new HandChamberSoundscape();
