/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural Web Audio synthesizer for Layer 2:
 * "The Brass Weathervane Barnyard Choir — Clockwork Granary Parlour"
 *
 * Chromebook & memory safe:
 * - Honors Mute state cleanly (all calls short-circuit when muted)
 * - Cleanly stops oscillators, clears scheduled timeouts/intervals, and disconnects master GainNode
 *   whenever switching rooms, muting, or unmounting
 */

export type BarnyardAnimalId = 'bull' | 'goat' | 'piglet' | 'rooster';

class GranaryChoirSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private tickTimer: number | null = null;
  private sequenceTimers: number[] = [];
  private activeNodes: Set<AudioNode> = new Set();
  private ambientRunning = false;
  private muted = false;

  public isAmbientRunning(): boolean {
    return this.ambientRunning;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (nextMuted) {
      this.stopAll();
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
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
    if (!this.masterGain) {
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.75, this.ctx.currentTime);
      master.connect(this.ctx.destination);
      this.masterGain = master;
    }
    return this.ctx;
  }

  private trackNode<T extends AudioNode>(node: T): T {
    this.activeNodes.add(node);
    return node;
  }

  private releaseNode(node: AudioNode): void {
    try {
      node.disconnect();
    } catch {
      // Already disconnected
    }
    this.activeNodes.delete(node);
  }

  public startAmbient(): void {
    if (this.muted || this.ambientRunning) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.ambientRunning = true;
    const now = ctx.currentTime;

    // Gentle 1920s granary reed organ warm hum (G2 + D3 fifth, quiet & steady)
    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.exponentialRampToValueAtTime(0.045, now + 0.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    oscA.frequency.setValueAtTime(98.0, now); // G2

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(146.83, now); // D3

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(ambGain);
    ambGain.connect(this.masterGain);

    oscA.start(now);
    oscB.start(now);

    this.ambientOscA = oscA;
    this.ambientOscB = oscB;
    this.ambientGain = ambGain;

    // Soft brass clockwork weathervane escapement tick (~0.6 Hz, calm & unhurried)
    this.tickTimer = window.setInterval(() => {
      if (this.muted || !this.ambientRunning) return;
      this.playClockworkEscapementTick();
    }, 1650);
  }

  public stopAmbient(): void {
    this.ambientRunning = false;
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    try {
      if (this.ambientOscA) {
        this.ambientOscA.stop();
        this.ambientOscA.disconnect();
      }
    } catch {
      // Ignore stop errors
    }
    try {
      if (this.ambientOscB) {
        this.ambientOscB.stop();
        this.ambientOscB.disconnect();
      }
    } catch {
      // Ignore stop errors
    }
    try {
      if (this.ambientGain) {
        this.ambientGain.disconnect();
      }
    } catch {
      // Ignore disconnect errors
    }
    this.ambientOscA = null;
    this.ambientOscB = null;
    this.ambientGain = null;
  }

  public clearScheduledCalls(): void {
    for (const id of this.sequenceTimers) {
      window.clearTimeout(id);
    }
    this.sequenceTimers = [];
  }

  public stopAll(): void {
    this.clearScheduledCalls();
    this.stopAmbient();
    for (const node of Array.from(this.activeNodes)) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
      } catch {
        // Ignore already stopped nodes
      }
      this.releaseNode(node);
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.masterGain = null;
    }
  }

  private playClockworkEscapementTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = this.trackNode(ctx.createOscillator());
    const gain = this.trackNode(ctx.createGain());
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
    osc.onended = () => {
      this.releaseNode(osc);
      this.releaseNode(gain);
    };
  }

  /**
   * Plays a distinct, charming mechanical farm automaton voice:
   * - bull: Deep Bass "MOO!" (1 pitch bar)
   * - goat: Warm Baritone "MAA!" (2 pitch bars)
   * - piglet: Snappy Alto "OINK!" (3 pitch bars)
   * - rooster: Bright Treble "COCK-A-DOODLE-DOO!" (4 pitch bars)
   */
  public playAnimalCall(animal: BarnyardAnimalId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (animal === 'bull') {
      // Deep warm brass bass MOO (C3 -> D3 -> Bb2)
      const osc = this.trackNode(ctx.createOscillator());
      const sub = this.trackNode(ctx.createOscillator());
      const filter = this.trackNode(ctx.createBiquadFilter());
      const gain = this.trackNode(ctx.createGain());

      osc.type = 'sawtooth';
      sub.type = 'triangle';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.linearRampToValueAtTime(138, now + 0.16);
      osc.frequency.linearRampToValueAtTime(110, now + 0.52);

      sub.frequency.setValueAtTime(59, now);
      sub.frequency.linearRampToValueAtTime(69, now + 0.16);
      sub.frequency.linearRampToValueAtTime(55, now + 0.52);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.linearRampToValueAtTime(420, now + 0.18);
      filter.frequency.linearRampToValueAtTime(220, now + 0.52);
      filter.Q.setValueAtTime(2.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.38);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.58);
      sub.stop(now + 0.58);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(sub);
        this.releaseNode(filter);
        this.releaseNode(gain);
      };
      return;
    }

    if (animal === 'goat') {
      // Warm baritone MAA with gentle reed bleat vibrato (G3 ~ 196 Hz)
      const osc = this.trackNode(ctx.createOscillator());
      const lfo = this.trackNode(ctx.createOscillator());
      const lfoGain = this.trackNode(ctx.createGain());
      const filter = this.trackNode(ctx.createBiquadFilter());
      const gain = this.trackNode(ctx.createGain());

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(206, now);
      osc.frequency.linearRampToValueAtTime(222, now + 0.12);
      osc.frequency.linearRampToValueAtTime(192, now + 0.44);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(13, now);
      lfoGain.gain.setValueAtTime(11, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(640, now);
      filter.Q.setValueAtTime(1.8, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.5);
      lfo.stop(now + 0.5);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(lfo);
        this.releaseNode(lfoGain);
        this.releaseNode(filter);
        this.releaseNode(gain);
      };
      return;
    }

    if (animal === 'piglet') {
      // Snappy alto double-snort OINK-OINK (E4 -> G4 bounce)
      [0, 0.17].forEach((offset, idx) => {
        const osc = this.trackNode(ctx.createOscillator());
        const filter = this.trackNode(ctx.createBiquadFilter());
        const gain = this.trackNode(ctx.createGain());

        osc.type = 'sawtooth';
        const base = idx === 0 ? 310 : 350;
        osc.frequency.setValueAtTime(base, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + offset + 0.07);
        osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + offset + 0.13);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(980, now + offset);
        filter.Q.setValueAtTime(2.6, now + offset);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.145);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + offset);
        osc.stop(now + offset + 0.16);
        osc.onended = () => {
          this.releaseNode(osc);
          this.releaseNode(filter);
          this.releaseNode(gain);
        };
      });
      return;
    }

    // Rooster: Bright brass treble COCK-A-DOODLE-DOO (C5 -> E5 -> G5 -> C6)
    const notes: Array<{ freq: number; at: number; dur: number }> = [
      { freq: 523.25, at: 0, dur: 0.09 },
      { freq: 659.25, at: 0.095, dur: 0.085 },
      { freq: 783.99, at: 0.185, dur: 0.1 },
      { freq: 1046.5, at: 0.295, dur: 0.24 },
    ];
    notes.forEach((n) => {
      const osc = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.at);
      if (n.dur > 0.15) {
        osc.frequency.exponentialRampToValueAtTime(n.freq * 0.94, now + n.at + n.dur);
      }
      gain.gain.setValueAtTime(0.001, now + n.at);
      gain.gain.exponentialRampToValueAtTime(0.22, now + n.at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.at + n.dur);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + n.at);
      osc.stop(now + n.at + n.dur + 0.02);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(gain);
      };
    });
  }

  public playTinCrowSquawk(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Flat discordant tin squawk (off-key tritone + metallic ring)
    [277.18, 392.0, 587.33].forEach((freq) => {
      const osc = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.87, now + 0.28);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.32);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(gain);
      };
    });
  }

  public playCrowLatchToggle(silenced: boolean): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = this.trackNode(ctx.createOscillator());
    const gain = this.trackNode(ctx.createGain());
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(silenced ? 520 : 310, now);
    osc.frequency.exponentialRampToValueAtTime(silenced ? 780 : 220, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
    osc.onended = () => {
      this.releaseNode(osc);
      this.releaseNode(gain);
    };
  }

  public playBellRopePull(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Warm bronze granary bell toll (G4 + harmonic overtone)
    [392.0, 783.99, 1174.66].forEach((freq, idx) => {
      const osc = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.19 : 0.08 / idx, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.75);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(gain);
      };
    });
  }

  public playDuckSqueak(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = this.trackNode(ctx.createOscillator());
    const gain = this.trackNode(ctx.createGain());
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
    osc.onended = () => {
      this.releaseNode(osc);
      this.releaseNode(gain);
    };
  }

  public playHarvestChordVictory(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Joyful 4-part brass harvest harmony (G major 9th brass choir + portcullis chime)
    const chord = [196.0, 246.94, 293.66, 392.0, 493.88, 587.33, 783.99];
    chord.forEach((freq, idx) => {
      const osc = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());
      osc.type = idx < 3 ? 'triangle' : 'sine';
      const at = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(at);
      osc.stop(at + 1.15);
      osc.onended = () => {
        this.releaseNode(osc);
        this.releaseNode(gain);
      };
    });
  }

  public playDiscordantShutter(): void {
    if (this.muted) return;
    this.playTinCrowSquawk();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Heavy wooden granary shutter thud
    const osc = this.trackNode(ctx.createOscillator());
    const gain = this.trackNode(ctx.createGain());
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.34);
    gain.gain.setValueAtTime(0.24, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now + 0.12);
    osc.stop(now + 0.38);
    osc.onended = () => {
      this.releaseNode(osc);
      this.releaseNode(gain);
    };
  }

  /**
   * Schedules a sequential 4-animal pattern demonstration while driving visual highlights
   */
  public schedulePatternDemo(
    pattern: readonly BarnyardAnimalId[],
    onStep: (stepIdx: number, animal: BarnyardAnimalId) => void,
    onDone: () => void
  ): void {
    this.clearScheduledCalls();
    this.playBellRopePull();

    const stepMs = 680;
    const leadInMs = 340;
    pattern.forEach((animal, idx) => {
      const id = window.setTimeout(() => {
        onStep(idx, animal);
        this.playAnimalCall(animal);
      }, leadInMs + idx * stepMs);
      this.sequenceTimers.push(id);
    });

    const endId = window.setTimeout(() => {
      onDone();
    }, leadInMs + pattern.length * stepMs + 180);
    this.sequenceTimers.push(endId);
  }
}

export const granaryChoirSoundscape = new GranaryChoirSoundscape();
