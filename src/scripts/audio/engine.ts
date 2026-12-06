// A small synth and sequencer on the Web Audio API: music, plus sound effects tuned to whatever is playing.
import { songs, type Chord, type Song } from './songs';

export type Stem = 'drums' | 'bass' | 'chords' | 'lead';
type Listener = () => void;

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class Engine {
  ctx: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  playing = false;
  index = 0;
  volume = 0.8;
  stems: Record<Stem, boolean> = { drums: true, bass: true, chords: true, lead: true };
  /** Sound effects stay silent until the visitor has touched the page. */
  fx = true;

  private music!: GainNode;
  private fxBus!: GainNode;
  private echo!: DelayNode;
  private noiseBuf!: AudioBuffer;
  private timer = 0;
  private step = 0;
  private nextTime = 0;
  private chord: Chord = songs[0].bars[0].chords[0];
  private subs = new Set<Listener>();
  private beats = new Set<(beat: number) => void>();

  get song(): Song { return songs[this.index]; }
  onChange(f: Listener) { this.subs.add(f); }
  onBeat(f: (beat: number) => void) { this.beats.add(f); }
  private emit() { this.subs.forEach((f) => f()); }

  /** Call from a user gesture. */
  wake() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      const out = ctx.createDynamicsCompressor();
      out.threshold.value = -14; out.ratio.value = 4; out.release.value = 0.2;
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.78;
      this.music = ctx.createGain();
      this.fxBus = ctx.createGain();
      this.music.gain.value = this.volume * 0.55;
      this.fxBus.gain.value = 0.5;
      this.echo = ctx.createDelay(1);
      this.echo.delayTime.value = 0.33;
      const fb = ctx.createGain(), wet = ctx.createGain(), damp = ctx.createBiquadFilter();
      fb.gain.value = 0.36; wet.gain.value = 0.3; damp.type = 'lowpass'; damp.frequency.value = 2400;
      this.echo.connect(damp).connect(fb).connect(this.echo);
      damp.connect(wet).connect(this.music);
      this.music.connect(this.analyser).connect(out);
      this.fxBus.connect(out);
      out.connect(ctx.destination);
      const buf = (this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  play(i = this.index) {
    const ctx = this.wake();
    if (i !== this.index) { this.index = (i + songs.length) % songs.length; this.step = 0; }
    this.echo.delayTime.value = (60 / this.song.bpm) * 0.75;
    if (!this.playing) {
      this.playing = true;
      this.nextTime = ctx.currentTime + 0.08;
      this.music.gain.setTargetAtTime(this.volume * 0.55, ctx.currentTime, 0.1);
      this.timer = window.setInterval(() => this.tick(), 25);
    }
    this.emit();
  }
  pause() {
    this.playing = false;
    clearInterval(this.timer);
    if (this.ctx) this.music.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    this.emit();
  }
  toggle() { this.playing ? this.pause() : this.play(); }
  next(dir = 1) { this.play(this.index + dir); }
  setVolume(v: number) {
    this.volume = v;
    if (this.ctx && this.playing) this.music.gain.setTargetAtTime(v * 0.55, this.ctx.currentTime, 0.05);
  }
  setStem(s: Stem, on: boolean) { this.stems[s] = on; this.emit(); }

  // ------------------------------------------------------------- sequencer
  private tick() {
    const ctx = this.ctx!;
    // After a background pause, skip ahead instead of firing a burst of late notes.
    if (this.nextTime < ctx.currentTime - 0.2) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + 0.14) {
      const six = 60 / this.song.bpm / 4;
      this.fire(this.step, this.nextTime + (this.step % 2 ? six * this.song.swing : 0), six);
      this.nextTime += six;
      this.step++;
    }
  }

  private fire(step: number, t: number, six: number) {
    const s = this.song, bar = s.bars[Math.floor(step / 16) % s.bars.length], i = step % 16;
    this.chord = [...bar.chords].reverse().find((c) => (c.at ?? 0) <= i) ?? bar.chords[0];
    const { chord } = this;

    if (i % 4 === 0) {
      const beat = step / 4, ms = Math.max(0, (t - this.ctx!.currentTime) * 1000);
      setTimeout(() => this.playing && this.beats.forEach((f) => f(beat)), ms);
    }
    if (this.stems.drums) {
      if (s.kick[i] === 'x') this.kick(t, s.kit === 'lofi' ? 0.75 : 0.85);
      if (s.snare[i] === 'x') this.snare(t, s.kit);
      if (s.hat[i] !== '.') this.hat(t, s.hat[i] === 'o', i % 4 === 0 ? 0.09 : 0.055);
    }
    if (this.stems.bass && s.bass[i] !== '.') {
      const m = chord.bass + (s.bass[i] === 'o' ? 12 : s.bass[i] === 'f' ? 7 : 0);
      this.bass(t, hz(m), six * (s.kit === 'lofi' ? 3.2 : 1.5), s.kit);
    }
    if (this.stems.chords && s.comp[i] === 'x') {
      if (s.kit === 'chip') this.blip(t, hz(chord.notes[step % chord.notes.length] + (Math.floor(step / 4) % 2) * 12), six * 0.9, 0.035);
      else chord.notes.forEach((n, k) => this.keys(t + k * 0.012, hz(n), six * (s.kit === 'lofi' ? 6 : 2.4), s.kit === 'lofi' ? 0.085 : 0.07));
    }
    if (this.stems.lead) for (const [st, n, len] of bar.lead) if (st === i) this.lead(t, hz(n), six * len, s.kit);
  }

  // ------------------------------------------------------------- voices
  private env(t: number, peak: number, a: number, dur: number, rel: number, to: AudioNode) {
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, Math.max(t + a, t + dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel);
    g.connect(to);
    return g;
  }
  private osc(type: OscillatorType, f: number, t: number, end: number, to: AudioNode, detune = 0) {
    const o = this.ctx!.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(to); o.start(t); o.stop(end + 0.02);
    return o;
  }
  private filter(type: BiquadFilterType, f: number, to: AudioNode, q = 0.7) {
    const b = this.ctx!.createBiquadFilter();
    b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to);
    return b;
  }
  private noise(t: number, dur: number, to: AudioNode) {
    const n = this.ctx!.createBufferSource();
    n.buffer = this.noiseBuf; n.loop = true;
    n.connect(to); n.start(t, Math.random()); n.stop(t + dur);
  }
  private kick(t: number, v: number) {
    const g = this.env(t, v, 0.002, 0.02, 0.26, this.music);
    const o = this.osc('sine', 150, t, t + 0.3, g);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  }
  private snare(t: number, kit: Song['kit']) {
    const g = this.env(t, kit === 'lofi' ? 0.22 : 0.28, 0.001, 0.02, kit === 'chip' ? 0.1 : 0.16, this.music);
    this.noise(t, 0.25, this.filter('bandpass', kit === 'lofi' ? 1700 : 2400, g, 0.6));
    this.osc('triangle', 190, t, t + 0.09, this.env(t, 0.2, 0.001, 0.01, 0.07, this.music));
  }
  private hat(t: number, open: boolean, v: number) {
    this.noise(t, 0.3, this.filter('highpass', 7600, this.env(t, v, 0.001, 0.005, open ? 0.2 : 0.045, this.music)));
  }
  private bass(t: number, f: number, dur: number, kit: Song['kit']) {
    const g = this.env(t, kit === 'chip' ? 0.3 : 0.34, 0.006, dur * 0.7, 0.09, this.music);
    if (kit === 'chip') { this.osc('triangle', f * 2, t, t + dur + 0.1, g); return; }
    const lp = this.filter('lowpass', kit === 'disco' ? 900 : 320, g, kit === 'disco' ? 5 : 1);
    if (kit === 'disco') lp.frequency.exponentialRampToValueAtTime(220, t + 0.2);
    this.osc(kit === 'disco' ? 'sawtooth' : 'triangle', f, t, t + dur + 0.1, lp);
    this.osc('sine', f, t, t + dur + 0.1, g);
  }
  private keys(t: number, f: number, dur: number, v: number) {
    // Electric piano: a sine carrier with a fast-decaying bell on top.
    const g = this.env(t, v, 0.008, dur * 0.4, dur * 0.8, this.filter('lowpass', 2100, this.music));
    const end = t + dur * 1.3;
    this.osc('sine', f, t, end, g, -4);
    this.osc('triangle', f, t, end, g, 5);
    const bell = this.env(t, v * 0.35, 0.002, 0.01, 0.25, this.music);
    this.osc('sine', f * 4, t, t + 0.3, bell);
  }
  private blip(t: number, f: number, dur: number, v: number) {
    this.osc('square', f, t, t + dur, this.env(t, v, 0.002, dur * 0.4, dur * 0.5, this.music));
  }
  private lead(t: number, f: number, dur: number, kit: Song['kit']) {
    const g = this.env(t, kit === 'chip' ? 0.07 : 0.085, 0.015, dur * 0.8, 0.12, this.music);
    g.connect(this.echo);
    const lp = this.filter('lowpass', kit === 'chip' ? 5200 : 2600, g, 1);
    const o = this.osc(kit === 'lofi' ? 'triangle' : kit === 'chip' ? 'square' : 'sawtooth', f, t, t + dur + 0.2, lp);
    const lfo = this.ctx!.createOscillator(), amt = this.ctx!.createGain();
    lfo.frequency.value = 5.4; amt.gain.setValueAtTime(0, t); amt.gain.linearRampToValueAtTime(f * 0.008, t + 0.25);
    lfo.connect(amt).connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.2);
  }

  // ------------------------------------------------------------- effects
  private ready() { return this.fx && this.ctx && this.ctx.state === 'running' ? this.ctx.currentTime : null; }

  /** A plucked note from the chord playing now, so clicking around the room stays in key. */
  pluck(i = 0, type: OscillatorType = 'triangle', v = 0.22) {
    const t = this.ready(); if (t === null) return;
    const n = this.chord.notes, f = hz(n[i % n.length] + 12 + 12 * (Math.floor(i / n.length) % 2));
    const g = this.env(t, v, 0.004, 0.02, 0.5, this.fxBus);
    this.osc(type, f, t, t + 0.55, g);
    this.osc('sine', f * 2, t, t + 0.2, this.env(t, v * 0.4, 0.002, 0.01, 0.16, this.fxBus));
  }
  tone(f: number, dur = 0.1, type: OscillatorType = 'square', v = 0.12, slide = 1, delay = 0) {
    const now = this.ready(); if (now === null) return;
    const t = now + delay, o = this.osc(type, f, t, t + dur, this.env(t, v, 0.003, dur * 0.3, dur * 0.7, this.fxBus));
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
  }
  hiss(dur = 0.2, f = 2000, v = 0.14, type: BiquadFilterType = 'bandpass') {
    const t = this.ready(); if (t === null) return;
    this.noise(t, dur + 0.1, this.filter(type, f, this.env(t, v, 0.004, dur * 0.2, dur * 0.8, this.fxBus)));
  }
  sfx = {
    tick: () => this.tone(1500, 0.03, 'square', 0.05),
    click: () => this.tone(520, 0.06, 'square', 0.09, 0.6),
    open: () => { this.tone(330, 0.1, 'triangle', 0.2, 1.6); this.tone(660, 0.14, 'triangle', 0.14, 1.2, 0.06); },
    close: () => this.tone(520, 0.12, 'triangle', 0.18, 0.5),
    key: () => { this.hiss(0.03, 3200, 0.2); this.tone(180 + Math.random() * 60, 0.03, 'square', 0.05); },
    thud: () => { this.tone(130, 0.18, 'sine', 0.5, 0.4); this.hiss(0.06, 500, 0.14); },
    rustle: () => { for (let i = 0; i < 3; i++) setTimeout(() => this.hiss(0.1, 4200 + i * 600, 0.1), i * 60); },
    power: () => { this.tone(60, 0.4, 'sine', 0.5, 2.4); this.hiss(0.3, 6000, 0.08, 'highpass'); this.tone(7800, 0.5, 'sine', 0.012); },
    off: () => { this.tone(900, 0.25, 'sine', 0.2, 0.06); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'square', 0.09, 1, i * 0.07)),
    unlock: () => [659, 988].forEach((f, i) => this.tone(f, 0.18, 'square', 0.08, 1, i * 0.09)),
    meow: () => { this.tone(520, 0.16, 'sawtooth', 0.06, 1.5); this.tone(760, 0.3, 'sawtooth', 0.06, 0.6, 0.15); },
    purr: () => { for (let i = 0; i < 14; i++) this.tone(52, 0.035, 'sawtooth', 0.12, 0.9, i * 0.045); },
    zap: () => this.tone(1200, 0.2, 'sawtooth', 0.1, 0.1),
    boom: () => { this.tone(110, 0.4, 'sine', 0.5, 0.3); this.hiss(0.3, 700, 0.26); },
    coin: () => { this.tone(988, 0.07, 'square', 0.09); this.tone(1319, 0.26, 'square', 0.09, 1, 0.07); },
  };
}

export const audio = new Engine();
// Handy in the console and in tests.
if (typeof window !== 'undefined') (window as unknown as { __audio: Engine }).__audio = audio;
