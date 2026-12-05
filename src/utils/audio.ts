/**
 * Sound engine.
 *
 * Music: if `invitation.audio.musicSrc` points to a licensed audio file it is
 * streamed and looped. Otherwise an ORIGINAL music-box / strings / bells
 * arrangement of "Silent Night" (Franz Gruber, 1818 — public domain) is
 * synthesised live with the Web Audio API, so the invitation ships with
 * working, fully licensed music and no external files.
 *
 * Sound effects (wax seal, paper, flap, sparkles, doors) are synthesised too.
 * Nothing starts until the guest's first interaction (browser autoplay rules).
 */
import { invitation } from '../config/invitation';
import { assetUrl } from './assets';

type Listener = (enabled: boolean) => void;

const NOTE: Record<string, number> = {};
(() => {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 1; o <= 7; o++)
    names.forEach((n, i) => {
      NOTE[`${n}${o}`] = 440 * Math.pow(2, (o - 4) + (i - 9) / 12);
    });
})();

// Silent Night — melody in eighth-note units (6/8, 6 units per bar)
const MELODY: [string, number][] = [
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['B4', 6],
  ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2],
  ['C5', 6], ['E5', 6],
  ['C5', 3], ['G4', 1], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2],
  ['C4', 12],
];
// One chord per half bar (3 units)
const CHORDS: string[][] = [
  ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
  ['G2', 'D4', 'B4'], ['G2', 'D4', 'B4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
  ['F2', 'C4', 'A4'], ['F2', 'C4', 'A4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
  ['F2', 'C4', 'A4'], ['F2', 'C4', 'A4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
  ['G2', 'D4', 'B4'], ['G2', 'F4', 'B4'], ['C3', 'E4', 'G4'], ['A2', 'E4', 'C5'],
  ['C3', 'E4', 'G4'], ['G2', 'F4', 'B4'], ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
];
const UNIT = 0.3; // seconds per eighth note (gentle tempo)
const PHRASE_UNITS = 72 + 6; // 12 bars + one bar of breath

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private enabled = true;
  private started = false;
  private listeners = new Set<Listener>();
  private timer: number | null = null;
  private nextPhraseAt = 0;
  private phraseCount = 0;
  private mediaEl: HTMLAudioElement | null = null;
  private usingFile = false;

  get isEnabled() {
    return this.enabled;
  }
  get isStarted() {
    return this.started;
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((l) => l(this.enabled));
  }

  /** Must be called from inside a user gesture. Safe to call repeatedly. */
  unlock() {
    if (this.ctx) {
      if (this.enabled && this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.enabled ? 1 : 0;
    this.master.connect(ctx.destination);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    this.reverb.connect(wet).connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.musicBus.connect(this.master);
    this.musicBus.connect(this.reverb);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.7;
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(this.reverb);

    // iOS needs a sound in the gesture to fully unlock.
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
    if (ctx.state === 'suspended') void ctx.resume();

    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private onVisibility = () => {
    if (!this.ctx) return;
    if (document.hidden) {
      void this.ctx.suspend();
      this.mediaEl?.pause();
    } else if (this.enabled) {
      void this.ctx.resume();
      if (this.usingFile) void this.mediaEl?.play().catch(() => undefined);
      this.catchUp();
    }
  };

  /** Starts background music with a slow fade-in. */
  startMusic() {
    this.unlock();
    if (!this.ctx || !this.musicBus || this.started) return;
    this.started = true;
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setValueAtTime(0, t);
    this.musicBus.gain.linearRampToValueAtTime(invitation.audio.volume, t + 4);

    const src = invitation.audio.musicSrc;
    if (src) {
      const el = new Audio();
      el.src = assetUrl(src);
      el.loop = true;
      el.preload = 'auto';
      el.crossOrigin = 'anonymous';
      this.mediaEl = el;
      this.usingFile = true;
      try {
        this.ctx.createMediaElementSource(el).connect(this.musicBus);
      } catch {
        /* falls back to element volume */
      }
      el.addEventListener('error', () => this.fallbackToSynth(), { once: true });
      el.play().catch(() => this.fallbackToSynth());
    } else {
      this.startSynth();
    }
    this.emit();
  }

  private fallbackToSynth() {
    if (!this.usingFile) return;
    this.usingFile = false;
    this.mediaEl?.pause();
    this.mediaEl = null;
    this.startSynth();
  }

  private startSynth() {
    if (!this.ctx) return;
    this.nextPhraseAt = this.ctx.currentTime + 0.4;
    this.phraseCount = 0;
    this.schedule();
    if (this.timer === null) this.timer = window.setInterval(() => this.schedule(), 500);
  }

  private catchUp() {
    if (this.ctx && !this.usingFile && this.nextPhraseAt < this.ctx.currentTime) {
      this.nextPhraseAt = this.ctx.currentTime + 0.3;
    }
  }

  private schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.catchUp();
    while (this.nextPhraseAt < this.ctx.currentTime + 2) {
      this.schedulePhrase(this.nextPhraseAt, this.phraseCount++);
      this.nextPhraseAt += PHRASE_UNITS * UNIT;
    }
  }

  private schedulePhrase(t0: number, index: number) {
    const lift = index % 2 === 1 ? 2 : 1; // second verse an octave up, sparkling
    let u = 0;
    MELODY.forEach(([n, d], i) => {
      const at = t0 + u * UNIT;
      this.musicBox(NOTE[n] * lift, at, Math.max(1.4, d * UNIT * 1.6), lift === 2 ? 0.11 : 0.15);
      if (lift === 1 && i % 5 === 0) this.piano(NOTE[n] / 2, at, d * UNIT * 1.4, 0.05);
      u += d;
    });
    CHORDS.forEach((chord, i) => {
      const at = t0 + i * 3 * UNIT;
      const dur = 3 * UNIT + 0.35;
      chord.forEach((n, j) => {
        if (j === 0) this.bass(NOTE[n], at, dur, 0.11);
        else this.strings(NOTE[n], at, dur, 0.022);
      });
    });
    // Christmas bells at the phrase end
    const end = t0 + 72 * UNIT;
    ['G6', 'E6', 'C6'].forEach((n, i) => this.bell(NOTE[n], end + i * 0.45, 2.6, 0.035));
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private env(g: GainNode, at: number, attack: number, peak: number, dur: number) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  }

  private osc(type: OscillatorType, freq: number, at: number, dur: number, dest: AudioNode, detune = 0) {
    const o = this.ctx!.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    o.connect(dest);
    o.start(at);
    o.stop(at + dur + 0.05);
    return o;
  }

  private musicBox(freq: number, at: number, dur: number, vol: number) {
    const g = this.ctx!.createGain();
    g.connect(this.musicBus!);
    this.env(g, at, 0.006, vol, dur);
    this.osc('sine', freq, at, dur, g);
    const g2 = this.ctx!.createGain();
    g2.connect(this.musicBus!);
    this.env(g2, at, 0.004, vol * 0.25, dur * 0.4);
    this.osc('sine', freq * 4.01, at, dur * 0.4, g2);
  }

  private piano(freq: number, at: number, dur: number, vol: number) {
    const f = this.ctx!.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1400;
    f.connect(this.musicBus!);
    const g = this.ctx!.createGain();
    g.connect(f);
    this.env(g, at, 0.01, vol, dur);
    this.osc('triangle', freq, at, dur, g);
    this.osc('sine', freq * 2, at, dur * 0.6, g);
  }

  private strings(freq: number, at: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1100;
    f.Q.value = 0.4;
    f.connect(this.musicBus!);
    const g = ctx.createGain();
    g.connect(f);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.45);
    g.gain.setValueAtTime(vol, at + dur - 0.4);
    g.gain.linearRampToValueAtTime(0.0001, at + dur + 0.3);
    this.osc('sawtooth', freq, at, dur + 0.3, g, -7);
    this.osc('sawtooth', freq, at, dur + 0.3, g, 7);
  }

  private bass(freq: number, at: number, dur: number, vol: number) {
    const g = this.ctx!.createGain();
    g.connect(this.musicBus!);
    this.env(g, at, 0.05, vol, dur);
    this.osc('sine', freq, at, dur, g);
  }

  private bell(freq: number, at: number, dur: number, vol: number, bus?: AudioNode) {
    const dest = bus ?? this.musicBus!;
    [1, 2.76, 5.4].forEach((ratio, i) => {
      const g = this.ctx!.createGain();
      g.connect(dest);
      this.env(g, at, 0.003, vol / (i + 1), dur / (i + 1));
      this.osc('sine', freq * ratio, at, dur / (i + 1), g);
    });
  }

  private noise(at: number, dur: number, filterType: BiquadFilterType, freq: number, q: number, vol: number, attack = 0.01) {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    src.connect(f).connect(g).connect(this.sfxBus!);
    this.env(g, at, attack, vol, dur);
    src.start(at);
    src.stop(at + dur);
    return f;
  }

  private ready() {
    return !!this.ctx && !!this.sfxBus && this.enabled;
  }

  sfxSeal() {
    if (!this.ready()) return;
    const t = this.ctx!.currentTime;
    this.noise(t, 0.08, 'bandpass', 2600, 1.2, 0.5, 0.002);
    this.noise(t + 0.09, 0.12, 'bandpass', 1500, 1.5, 0.35, 0.002);
    const g = this.ctx!.createGain();
    g.connect(this.sfxBus!);
    this.env(g, t, 0.003, 0.25, 0.25);
    this.osc('sine', 180, t, 0.25, g);
  }

  sfxPaper(delay = 0, dur = 0.9) {
    if (!this.ready()) return;
    const t = this.ctx!.currentTime + delay;
    const f = this.noise(t, dur, 'bandpass', 3200, 0.6, 0.12, dur * 0.3);
    f.frequency.setValueAtTime(2200, t);
    f.frequency.linearRampToValueAtTime(4200, t + dur);
  }

  sfxFlap(delay = 0) {
    if (!this.ready()) return;
    const t = this.ctx!.currentTime + delay;
    const f = this.noise(t, 0.7, 'lowpass', 900, 0.7, 0.16, 0.25);
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(1600, t + 0.6);
  }

  sfxSparkle(delay = 0) {
    if (!this.ready()) return;
    const t = this.ctx!.currentTime + delay;
    ['E6', 'G6', 'B6', 'D7', 'G7'].forEach((n, i) => this.bell(NOTE[n], t + i * 0.07, 1.6, 0.05, this.sfxBus!));
  }

  sfxDoors(delay = 0) {
    if (!this.ready()) return;
    const t = this.ctx!.currentTime + delay;
    // low wooden thud + slow airy swing + warm room swell
    const g = this.ctx!.createGain();
    g.connect(this.sfxBus!);
    this.env(g, t, 0.02, 0.3, 0.6);
    this.osc('sine', 62, t, 0.6, g);
    const f = this.noise(t + 0.1, 2.8, 'lowpass', 400, 0.5, 0.14, 1.2);
    f.frequency.linearRampToValueAtTime(1200, t + 2.8);
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => this.bell(NOTE[n], t + 1.2 + i * 0.12, 2.2, 0.025, this.sfxBus!));
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) this.unlock();
    if (this.ctx && this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      if (on) {
        void this.ctx.resume().then(() => this.catchUp());
        this.master.gain.linearRampToValueAtTime(1, t + 1.2);
        if (this.usingFile) void this.mediaEl?.play().catch(() => undefined);
        if (!this.started) this.startMusic();
      } else {
        this.master.gain.linearRampToValueAtTime(0, t + 0.6);
        window.setTimeout(() => {
          if (!this.enabled) {
            void this.ctx?.suspend();
            this.mediaEl?.pause();
          }
        }, 700);
      }
    }
    this.emit();
  }

  toggle() {
    this.setEnabled(!this.enabled);
  }
}

export const sound = new SoundEngine();
