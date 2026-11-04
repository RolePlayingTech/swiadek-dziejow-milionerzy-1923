"use client";

/**
 * Procedural Web Audio & Haptics Engine for "Milionerzy bez Chleba: Gorączka 1923–1924"
 * Generates mechanical pocket-watch escapement ticks, teletype clatter, café pencil stamp,
 * time-freeze sub-bass, printing-press iron brake, wax seal, and 1924 silver coin mint strike.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private isTickHigh: boolean = false;
  private voiceAudio: HTMLAudioElement | null = null;
  private currentVoiceSrc: string | null = null;
  private voiceListeners = new Set<(playingSrc: string | null) => void>();

  public init(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopVoiceover();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public subscribeVoice(listener: (playingSrc: string | null) => void): () => void {
    this.voiceListeners.add(listener);
    return () => {
      this.voiceListeners.delete(listener);
    };
  }

  private notifyVoice(src: string | null): void {
    this.voiceListeners.forEach((fn) => fn(src));
  }

  public getPlayingVoiceSrc(): string | null {
    return this.currentVoiceSrc;
  }

  public stopVoiceover(): void {
    if (this.voiceAudio) {
      try {
        this.voiceAudio.pause();
        this.voiceAudio.currentTime = 0;
      } catch {
        // Ignore audio element cleanup errors
      }
      this.voiceAudio = null;
    }
    if (this.currentVoiceSrc !== null) {
      this.currentVoiceSrc = null;
      this.notifyVoice(null);
    }
  }

  public toggleVoiceover(src: string): void {
    if (typeof window === "undefined") return;
    this.init();
    if (this.currentVoiceSrc === src && this.voiceAudio && !this.voiceAudio.paused) {
      this.stopVoiceover();
      return;
    }
    this.playVoiceover(src, true);
  }

  public playVoiceover(src: string, unmuteIfExplicit = false): void {
    if (typeof window === "undefined") return;
    if (this.muted && !unmuteIfExplicit) return;
    if (unmuteIfExplicit && this.muted) {
      this.muted = false;
    }

    this.stopVoiceover();

    try {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.volume = 0.92;
      this.voiceAudio = audio;
      this.currentVoiceSrc = src;
      this.notifyVoice(src);

      audio.onended = () => {
        if (this.voiceAudio === audio) {
          this.currentVoiceSrc = null;
          this.voiceAudio = null;
          this.notifyVoice(null);
        }
      };
      audio.onerror = () => {
        if (this.voiceAudio === audio) {
          this.currentVoiceSrc = null;
          this.voiceAudio = null;
          this.notifyVoice(null);
        }
      };

      audio.play().catch(() => {
        if (this.voiceAudio === audio) {
          this.currentVoiceSrc = null;
          this.voiceAudio = null;
          this.notifyVoice(null);
        }
      });
    } catch {
      this.currentVoiceSrc = null;
      this.notifyVoice(null);
    }
  }

  private vibrate(pattern: number | number[]): void {
    if (this.muted || typeof navigator === "undefined" || !navigator.vibrate) return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }

  /** Mechanical pocket watch escapement tick-tock */
  public tick(feverIntensity = 0): void {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    this.isTickHigh = !this.isTickHigh;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(
      (this.isTickHigh ? 3200 : 2550) + feverIntensity * 650,
      now
    );
    filter.Q.setValueAtTime(9, now);

    osc.type = "triangle";
    osc.frequency.setValueAtTime(this.isTickHigh ? 1450 : 1180, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);

    const vol = Math.min(0.11, 0.045 + feverIntensity * 0.045);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.03);
  }

  /** Winding the knurled brass crown of Świadek's pocket watch */
  public windCrown(): void {
    this.init();
    this.vibrate([8, 22, 8, 22, 12]);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.038;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(900 + i * 110, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.025);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }
  }

  /** Teletype stock ticker burst & bell */
  public teletypeBurst(withBell = false): void {
    this.init();
    this.vibrate(10);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520 + (i % 2) * 180, t);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.022);
    }

    if (withBell) {
      const bell = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(2093, now + 0.18);
      bellGain.gain.setValueAtTime(0.11, now + 0.18);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      bell.connect(bellGain);
      bellGain.connect(this.ctx.destination);
      bell.start(now + 0.18);
      bell.stop(now + 0.75);
    }
  }

  /** Waiter crossing out café bill & stamping surcharge */
  public stampSurcharge(): void {
    this.init();
    this.vibrate([18, 35, 25]);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Pressing the pocket-watch crown to freeze time on 19 Dec 1923 */
  public freezeTime(): void {
    this.init();
    this.vibrate([35, 30, 60]);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.85);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.92);

    const chime = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(880, now);
    chimeGain.gain.setValueAtTime(0.07, now);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    chime.connect(chimeGain);
    chimeGain.connect(this.ctx.destination);
    chime.start(now);
    chime.stop(now + 1.15);
  }

  /** Heavy cast-iron brake / ministerial wax seal */
  public heavyLever(): void {
    this.init();
    this.vibrate([25, 20, 40]);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /** Climax: Striking the 1924 Silver 1 Złoty Coin (1,800,000 MKP -> 1 ZŁ) */
  public strikeSilverZloty(): void {
    this.init();
    this.vibrate([40, 30, 90]);
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Heavy mint press impact
    const impact = this.ctx.createOscillator();
    const impactGain = this.ctx.createGain();
    impact.type = "triangle";
    impact.frequency.setValueAtTime(160, now);
    impact.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    impactGain.gain.setValueAtTime(0.28, now);
    impactGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    impact.connect(impactGain);
    impactGain.connect(this.ctx.destination);
    impact.start(now);
    impact.stop(now + 0.4);

    // 2. Pure silver coin resonance harmonics (silver ring!)
    const partials = [1318.5, 2637, 3951, 5274];
    partials.forEach((freq, idx) => {
      if (!this.ctx) return;
      const ring = this.ctx.createOscillator();
      const ringGain = this.ctx.createGain();
      ring.type = "sine";
      ring.frequency.setValueAtTime(freq, now + 0.02);
      ringGain.gain.setValueAtTime(0.09 / (idx + 1), now + 0.02);
      ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 - idx * 0.25);
      ring.connect(ringGain);
      ringGain.connect(this.ctx.destination);
      ring.start(now + 0.02);
      ring.stop(now + 1.85);
    });
  }
}

export const soundEngine = new SoundEngine();
