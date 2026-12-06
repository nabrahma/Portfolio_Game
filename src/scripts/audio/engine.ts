// The band: sequencer, tape machine and sound effects on the Web Audio API.
import * as play from './instruments';
import { songs, type Chord, type Section, type Song, type Voice } from './songs';

export type Stem = 'drums' | 'bass' | 'chords' | 'lead';
export type Hit = 'kick' | 'snare' | 'hat' | 'note';

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const LEVEL = 0.8;

class Engine {
  ctx: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  playing = false;
  index = 0;
  volume = 0.8;
  stems: Record<Stem, boolean> = { drums: true, bass: true, chords: true, lead: true };

  private mix!: GainNode; private duck!: GainNode; private tone_!: BiquadFilterNode; private out!: GainNode; private hall!: GainNode; private fx!: GainNode; private echo!: DelayNode;
  private airSrc: AudioBufferSourceNode | null = null;
  private airGain!: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private timer = 0; private step = 0; private nextTime = 0;
  private chord: Chord = songs[0].chords[0];
  private subs = new Set<() => void>(); private beats = new Set<(n: number) => void>(); private hits = new Set<(k: Hit) => void>();

  get song(): Song { return songs[this.index]; }
  onChange(f: () => void) { this.subs.add(f); }
  onBeat(f: (n: number) => void) { this.beats.add(f); }
  onHit(f: (k: Hit) => void) { this.hits.add(f); }
  private emit() { this.subs.forEach((f) => f()); }

  /** Call from a user gesture. */
  wake() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext({ latencyHint: 'playback' }));
      const gain = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; };
      this.mix = gain(1); this.duck = gain(1); this.out = gain(0); this.hall = gain(1); this.fx = gain(0.55); this.airGain = gain(0.5);

      // Tape machine: roll off the top, saturate a little, then let the speed drift.
      const tone = (this.tone_ = c.createBiquadFilter()); tone.type = 'lowpass'; tone.frequency.value = 5200; tone.Q.value = 0.4;
      const low = c.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 160; low.gain.value = -1;
      const sat = c.createWaveShaper(); sat.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 1.5) / Math.tanh(1.5)); sat.oversample = '2x';
      const wow = c.createDelay(0.1); wow.delayTime.value = 0.02;
      for (const [f, d] of [[0.31, 0.0021], [0.13, 0.0012], [5.3, 0.0001]]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(gain(d)).connect(wow.delayTime); o.start(); }
      this.duck.connect(this.mix);
      this.mix.connect(tone).connect(low).connect(sat).connect(wow).connect(this.out);

      const conv = c.createConvolver(); conv.buffer = play.hall(c);
      this.hall.connect(conv).connect(gain(1.35)).connect(this.duck);
      this.echo = c.createDelay(1.5);
      const fb = gain(0.34), dull = c.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 2200;
      this.echo.connect(dull).connect(fb).connect(this.echo); dull.connect(gain(0.35)).connect(this.duck);
      this.airGain.connect(this.out);

      this.analyser = c.createAnalyser(); this.analyser.fftSize = 256; this.analyser.smoothingTimeConstant = 0.78;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.22;
      this.out.connect(this.analyser).connect(comp); this.fx.connect(comp); comp.connect(c.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  play(i = this.index) {
    const c = this.wake(), n = (i + songs.length) % songs.length;
    const fresh = n !== this.index || !this.airSrc;
    if (n !== this.index) { this.index = n; this.step = 0; }
    this.echo.delayTime.value = (60 / this.song.bpm) * 0.75;
    if (fresh) this.weather();
    if (!this.playing) {
      this.playing = true;
      this.nextTime = c.currentTime + 0.1;
      this.timer = window.setInterval(() => this.tick(), 30);
    }
    this.out.gain.setTargetAtTime(this.volume * LEVEL, c.currentTime, 0.4);
    this.emit();
  }
  pause() {
    this.playing = false;
    clearInterval(this.timer);
    if (this.ctx) this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    this.emit();
  }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  next(d = 1) { this.play(this.index + d); }
  setVolume(v: number) { this.volume = v; if (this.ctx && this.playing) this.out.gain.setTargetAtTime(v * LEVEL, this.ctx.currentTime, 0.05); }
  setStem(s: Stem, on: boolean) { this.stems[s] = on; this.emit(); }

  private weather() {
    const c = this.ctx!, kind = this.song.air;
    this.airSrc?.stop();
    const s = (this.airSrc = c.createBufferSource());
    s.buffer = this.buf(kind, () => play.air[kind](c)); s.loop = true;
    s.connect(this.airGain); s.start();
  }
  private buf(key: string, f: () => AudioBuffer) { let b = this.buffers.get(key); if (!b) this.buffers.set(key, (b = f())); return b; }

  // ------------------------------------------------------------- sequencer
  private tick() {
    const c = this.ctx!;
    if (this.nextTime < c.currentTime - 0.2) this.nextTime = c.currentTime + 0.05; // came back from a sleeping tab
    while (this.nextTime < c.currentTime + 0.22) {
      const s = this.song, six = 60 / s.bpm / 4;
      if (this.step >= s.form.length * 64) { this.index = (this.index + 1) % songs.length; this.step = 0; this.weather(); this.echo.delayTime.value = (60 / this.song.bpm) * 0.75; this.nextTime += 0.8; this.emit(); continue; }
      this.fire(this.step, this.nextTime + (this.step % 2 ? six * s.swing * 2 : 0), six);
      this.nextTime += six;
      this.step++;
    }
  }
  private later(t: number, f: () => void) { setTimeout(() => this.playing && f(), Math.max(0, (t - this.ctx!.currentTime) * 1000)); }

  private fire(step: number, t: number, six: number) {
    const s = this.song, at = Math.floor(step / 64), part: Section = s.form[at], inPart = step % 64, bar = Math.floor(inPart / 16), i = step % 16;
    const chord = (this.chord = s.chords[bar % s.chords.length]), human = () => t + Math.random() * 0.012;
    const full = part === 'A' || part === 'B';

    if (inPart === 0) this.tone_.frequency.setTargetAtTime(full ? 5200 : part === 'O' ? 1300 : 2300, t, 0.5);
    if (i % 4 === 0) this.later(t, () => this.beats.forEach((f) => f(step / 4)));

    if (this.stems.drums && full) {
      const fillBar = inPart >= 60 && s.form[at + 1] !== 'A';
      if (s.kick[i] === 'x' && !fillBar) { this.sample('kick', t, 0.42, this.mix); this.duck.gain.setValueAtTime(0.62, t); this.duck.gain.linearRampToValueAtTime(1, t + 0.24); this.later(t, () => this.hits.forEach((f) => f('kick'))); }
      if (s.snare[i] === 'x') { this.sample('snare', human() + 0.012, 0.42, this.mix, 0.5); this.later(t, () => this.hits.forEach((f) => f('snare'))); }
      if (s.hat[i] === 'x') { this.sample(i === 14 && bar === 3 ? 'open' : 'hat', human(), i % 4 === 0 ? 0.34 : 0.2 + Math.random() * 0.08, this.mix); if (i % 4 === 2) this.later(t, () => this.hits.forEach((f) => f('hat'))); }
    }
    if (this.stems.bass && (full || part === 'C') && s.bass[i] !== '.') this.sub(t, hz(chord.bass + (s.bass[i] === 'f' ? 7 : s.bass[i] === 'o' ? 12 : 0)), six * 9);
    if (this.stems.chords) {
      const k = s.pick[i], soft = part === 'C' ? 0.55 : part === 'I' || part === 'O' ? 0.85 : 1;
      if (k >= 0) {
        const n = chord.notes[k % chord.notes.length], v = ((s.hands === 'guitar' ? 0.95 : 0.52) + (k === 0 ? 0.1 : 0) + Math.random() * 0.1) * soft;
        this.note(s.hands, human(), n, v, six * 10, 0.5);
        if (s.hands === 'guitar' && part === 'B') this.note('guitar', t + 0.026, n, v * 0.4, six * 8, 0.8); // a second take, slightly late
      }
      // a low pad, like someone humming in the next room
      if (i === 0 && part !== 'I') [chord.notes[1], chord.notes[3]].forEach((n) => this.note('ooh', t, n, part === 'A' ? 0.07 : 0.12, six * 15, 0.9));
      if (i === 0 && part === 'C') chord.notes.forEach((n, j) => this.note('piano', t + j * 0.05, n, 0.13, six * 14, 0.7));
    }
    if (this.stems.lead && (part === 'B' || part === 'C' || part === 'O')) for (const [st, n, len] of s.hooks[at % 2]) if (st === inPart) {
      this.note(s.lead, human(), n, s.lead === 'guitar' ? 0.95 : s.lead === 'ooh' ? 0.62 : 0.55, six * len + 0.3, 0.8, true);
      if (s.lead !== 'ooh' && part === 'B' && len >= 8) this.note('ooh', t, n, 0.16, six * len + 0.3, 0.9);
      this.later(t, () => this.hits.forEach((f) => f('note')));
    }
  }

  // ------------------------------------------------------------- voices
  private sample(k: play.Kit, t: number, v: number, to: AudioNode, wet = 0) {
    const c = this.ctx!, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.buf(k, () => play.drums[k](c)); s.playbackRate.value = 0.98 + Math.random() * 0.04;
    g.gain.value = v; s.connect(g).connect(to);
    if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.hall); }
    s.start(t);
  }
  private note(voice: Voice, t: number, m: number, v: number, dur: number, wet = 0.3, echo = false, to: AudioNode = this.duck) {
    const c = this.ctx!, s = c.createBufferSource(), g = c.createGain(), end = t + dur;
    s.buffer = this.buf(voice + m, () => play[voice](c, m));
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, Math.max(t, end - 0.18)); g.gain.linearRampToValueAtTime(0, end + 0.25);
    s.connect(g).connect(to);
    const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.hall);
    if (echo) g.connect(this.echo);
    s.start(t); s.stop(end + 0.3);
  }
  private sub(t: number, f: number, dur: number) {
    const c = this.ctx!, o = c.createOscillator(), h = c.createOscillator(), g = c.createGain(), hg = c.createGain();
    o.frequency.value = f; h.type = 'triangle'; h.frequency.value = f * 2; hg.gain.value = 0.34;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.05); g.gain.setValueAtTime(0.16, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); h.connect(hg).connect(g); g.connect(this.duck);
    for (const x of [o, h]) { x.start(t); x.stop(t + dur + 0.05); }
  }

  // ------------------------------------------------------------- effects
  private now() { return this.ctx && this.ctx.state === 'running' ? this.ctx.currentTime : null; }
  /** A soft piano note from the chord playing now, so clicking around the room stays in key. */
  pluck(i = 0, _type?: OscillatorType, v = 0.3) {
    const t = this.now(); if (t === null) return;
    const n = this.chord.notes;
    this.note('piano', t, n[1 + (i % (n.length - 1))] + 12, Math.min(0.3, v), 1.6, 0.6, false, this.fx);
  }
  /** Drum machine pads. */
  pad(k: Hit, i: number) {
    this.wake();
    const t = this.ctx!.currentTime;
    if (k === 'note') this.note('piano', t, this.chord.notes[1 + (i % 4)] + (i > 3 ? 12 : 0), 0.6, 1.4, 0.4, true, this.fx);
    else this.sample(k === 'hat' && i === 14 ? 'open' : k, t, k === 'kick' ? 1.2 : 0.9, this.fx);
  }
  tone(f: number, dur = 0.1, type: OscillatorType = 'square', v = 0.12, slide = 1, delay = 0) {
    const now = this.now(); if (now === null) return;
    const c = this.ctx!, t = now + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.fx); o.start(t); o.stop(t + dur + 0.02);
  }
  hiss(dur = 0.2, f = 2000, v = 0.14, type: BiquadFilterType = 'bandpass') {
    const t = this.now(); if (t === null) return;
    const c = this.ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.buf('white', () => { const w = c.createBuffer(1, c.sampleRate, c.sampleRate), d = w.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return w; });
    b.type = type; b.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(this.fx); s.start(t, Math.random() * 0.5, dur + 0.05);
  }
  /** A stand full of people, swelling and fading. */
  crowd(dur = 2.5, v = 0.25) {
    const t = this.now(); if (t === null) return;
    const c = this.ctx!, g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.22); g.gain.setValueAtTime(v, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.fx);
    const roar = this.buf('crowd', () => { const n = c.sampleRate * 4, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let sw = 0; for (let i = 0; i < n; i++) { if (i % 900 === 0) sw = 0.6 + Math.random() * 0.4; d[i] = (Math.random() * 2 - 1) * sw; } } return b; });
    for (const [f, q, k] of [[520, 0.8, 1], [1150, 1.1, 0.6], [2300, 1.4, 0.2]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), w = c.createGain(); s.buffer = roar; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; w.gain.value = k; s.connect(b).connect(w).connect(g); s.start(t, Math.random() * 0.3, dur + 0.1); }
  }
  sfx = {
    tick: () => this.tone(700, 0.02, 'triangle', 0.05),
    click: () => this.tone(340, 0.05, 'triangle', 0.12, 0.6),
    boom: () => { this.tone(110, 0.5, 'sine', 0.6, 0.3); this.hiss(0.4, 700, 0.4); },
    open: () => this.tone(220, 0.22, 'sine', 0.22, 1.5),
    close: () => this.tone(260, 0.2, 'sine', 0.18, 0.6),
    key: () => { this.hiss(0.04, 3200, 0.3); this.tone(180 + Math.random() * 60, 0.03, 'square', 0.05); },
    thud: () => { this.tone(130, 0.18, 'sine', 0.5, 0.4); this.hiss(0.06, 500, 0.2); },
    rustle: () => { for (let i = 0; i < 3; i++) setTimeout(() => this.hiss(0.1, 4200 + i * 600, 0.16), i * 60); },
    power: () => { this.tone(60, 0.4, 'sine', 0.5, 2.4); this.hiss(0.3, 6000, 0.1, 'highpass'); },
    off: () => { this.tone(900, 0.25, 'sine', 0.2, 0.06); },
    win: () => [0, 2, 3].forEach((k, i) => setTimeout(() => this.pluck(k), i * 140)),
    unlock: () => [1, 3].forEach((k, i) => setTimeout(() => this.pluck(k), i * 160)),
    coin: () => this.pluck(2),
  };
}

export const audio = new Engine();
if (typeof window !== 'undefined') (window as unknown as { __audio: Engine }).__audio = audio; // for the console and the tests
