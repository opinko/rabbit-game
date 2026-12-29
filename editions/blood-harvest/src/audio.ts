// Tiny Web Audio synthesizer: all sound effects are generated in code,
// so the game needs no audio files.
import { load, save } from './storage';

type Wave = OscillatorType;

class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private pulseGain: GainNode | null = null;
  private engine: { osc: OscillatorNode; osc2: OscillatorNode; gain: GainNode; filter: BiquadFilterNode } | null = null;

  get muted(): boolean {
    return load().muted;
  }

  get pulseOn(): boolean {
    return load().pulse;
  }

  constructor() {
    // Silence everything while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume();
    });
  }

  /** Must be called from a user gesture (browsers block audio before that). */
  unlock(): void {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      this.pulseGain = this.ctx.createGain();
      this.pulseGain.gain.value = this.pulseOn ? 0.22 : 0;
      this.pulseGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute(): boolean {
    const muted = !this.muted;
    save({ muted });
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.02);
    return muted;
  }

  togglePulse(): boolean {
    const pulse = !this.pulseOn;
    save({ pulse });
    if (this.pulseGain && this.ctx) this.pulseGain.gain.setTargetAtTime(pulse ? 0.22 : 0, this.ctx.currentTime, 0.05);
    return pulse;
  }

  private tone(
    freq: number,
    dur: number,
    opts: { type?: Wave; vol?: number; slideTo?: number; delay?: number; dest?: AudioNode } = {},
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type ?? 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
    const vol = opts.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(opts.dest ?? this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, opts: { vol?: number; freq?: number; delay?: number; q?: number } = {}): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = opts.freq ?? 1000;
    filter.Q.value = opts.q ?? 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(opts.vol ?? 0.3, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  carrot(combo: number): void {
    this.tone(290 + (combo % 8) * 15, 0.12, { type: 'sine', vol: 0.14, slideTo: 126 });
  }
  golden(): void {
    this.tone(1060, 0.55, { type: 'sine', vol: 0.12, slideTo: 800 });
    this.noise(0.26, { freq: 1820, vol: 0.09 });
  }
  powerUp(): void {
    this.noise(0.37, { freq: 900, vol: 0.15 });
    this.tone(94, 0.29, { type: 'triangle', vol: 0.21, slideTo: 420 });
  }
  upgrade(): void {
    this.noise(0.6, { freq: 250, vol: 0.35 });
    this.tone(360, 0.4, { type: 'triangle', vol: 0.15, slideTo: 124 });
  }

  hit(): void {
    this.tone(220, 0.25, { type: 'sawtooth', vol: 0.18, slideTo: 70 });
    this.noise(0.18, { vol: 0.25, freq: 400 });
  }

  shieldPop(): void {
    this.tone(900, 0.15, { type: 'sine', vol: 0.2, slideTo: 300 });
    this.noise(0.1, { vol: 0.15, freq: 3000 });
  }

  move(): void {
    this.tone(420, 0.05, { type: 'sine', vol: 0.06, slideTo: 520 });
  }

  combo(): void {
    this.tone(580, 0.35, { type: 'sine', vol: 0.15, slideTo: 990 });
  }

  warning(): void {
    this.noise(0.18, { freq: 430, vol: 0.2 });
    this.tone(118, 0.3, { type: 'sawtooth', vol: 0.06, slideTo: 44 });
  }

  click(): void {
    this.tone(600, 0.06, { type: 'triangle', vol: 0.15, slideTo: 900 });
  }

  broken(): void {
    this.noise(0.5, { vol: 0.3, freq: 250, q: 1.5 });
    this.tone(300, 0.6, { type: 'sawtooth', vol: 0.12, slideTo: 60, delay: 0.05 });
    this.tone(1200, 0.08, { type: 'square', vol: 0.08, delay: 0.3 });
    this.tone(1000, 0.08, { type: 'square', vol: 0.08, delay: 0.4 });
  }

  splat(): void {
    this.noise(0.45, { vol: 0.5, freq: 300, q: 0.6 });
    this.tone(160, 0.5, { type: 'sine', vol: 0.35, slideTo: 40 });
  }

  levelUp(): void {
    this.noise(0.8, { freq: 650, vol: 0.21 });
  }

  // --- Combine engine rumble (volume grows when it gets close) ---
  startEngine(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.engine) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.value = 48;
    osc2.frequency.value = 24.5;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(this.master);
    osc.start();
    osc2.start();
    this.engine = { osc, osc2, gain, filter };
  }

  setEngine(closeness: number, rpm: number): void {
    if (!this.engine || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.engine.gain.gain.setTargetAtTime(0.03 + closeness * 0.16, t, 0.1);
    this.engine.osc.frequency.setTargetAtTime(40 + rpm * 30, t, 0.1);
    this.engine.osc2.frequency.setTargetAtTime(20 + rpm * 15.5, t, 0.1);
    this.engine.filter.frequency.setTargetAtTime(200 + closeness * 500, t, 0.1);
  }

  stopEngine(): void {
    if (!this.engine || !this.ctx) return;
    const { osc, osc2, gain } = this.engine;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    osc.stop(this.ctx.currentTime + 0.3);
    osc2.stop(this.ctx.currentTime + 0.3);
    this.engine = null;
  }

  // A double thump speeds up as the harvester approaches.
  private nextBeat = 0;
  heartbeat(gap: number): void {
    if (!this.ctx || !this.pulseGain || !this.pulseOn || this.ctx.currentTime < this.nextBeat) return;
    const urgency = Math.max(0, 1 - gap / 460);
    for (const delay of [0, 0.16]) {
      this.tone(105, 0.16, {
        type: 'sine',
        delay,
        dest: this.pulseGain,
        vol: (delay ? 0.54 : 1) * (0.35 + urgency),
        slideTo: 37,
      });
    }
    this.nextBeat = this.ctx.currentTime + 1.12 - 0.69 * urgency;
  }
}
export const sfx = new Sfx();
