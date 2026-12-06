// Every instrument, computed once per note into a buffer and then just played back. Cheap to run, warm to hear.

export type Kit = 'kick' | 'snare' | 'hat' | 'open';
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const noise = () => Math.random() * 2 - 1;

function make(ctx: BaseAudioContext, secs: number, fill: (d: Float32Array, sr: number) => void, ch = 1) {
  const b = ctx.createBuffer(ch, Math.ceil(secs * ctx.sampleRate), ctx.sampleRate);
  for (let i = 0; i < ch; i++) fill(b.getChannelData(i), ctx.sampleRate);
  return b;
}
/** Fade the last 60 ms, and set the peak. */
function finish(d: Float32Array, sr: number, peak: number) {
  let m = 0;
  for (const v of d) m = Math.max(m, Math.abs(v));
  const k = m ? peak / m : 0, f = Math.floor(sr * 0.06);
  for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, (d.length - i) / f);
}

/** Karplus-Strong: a burst of noise chasing its own tail becomes a nylon string. */
export const guitar = (ctx: BaseAudioContext, m: number) => make(ctx, 2.6, (d, sr) => {
  const f = hz(m), exact = sr / f - 0.5, N = Math.floor(exact), frac = exact - N, line = new Float32Array(N + 1);
  let s = 0;
  for (let i = 0; i <= N; i++) { s += (noise() - s) * 0.42; line[i] = s; } // soft fingertip, not a pick
  for (let i = N; i > N * 0.13; i--) line[i] -= line[Math.floor(i - N * 0.13)] * 0.5; // plucked near the bridge
  const loss = Math.pow(0.001, 1 / (f * (3.1 - (m - 50) * 0.03)));
  let p = 0, prev = 0, body = 0, lp = 0;
  for (let i = 0; i < d.length; i++) {
    const a = line[p], b = line[(p + 1) % (N + 1)], y = a * frac + b * (1 - frac);
    line[p] = loss * (y * 0.56 + prev * 0.44);
    prev = y;
    p = (p + 1) % (N + 1);
    body += (y - body) * 0.06;
    lp += (y + body * 1.5 - lp) * 0.34;
    d[i] = lp;
  }
  finish(d, sr, 0.7);
});

function partials(d: Float32Array, sr: number, list: [freq: number, amp: number, decay: number][]) {
  for (const [f, a, k] of list) {
    if (f > sr * 0.4) continue;
    const w = 2 * Math.cos((2 * Math.PI * f) / sr), fall = Math.exp(-k / sr);
    let y1 = Math.sin((2 * Math.PI * f) / sr) * a, y2 = 0, e = 1;
    for (let i = 0; i < d.length; i++) { d[i] += y1 * e; const n = w * y1 - y2; y2 = y1; y1 = n; e *= fall; }
  }
}
export const piano = (ctx: BaseAudioContext, m: number) => make(ctx, 2.8, (d, sr) => {
  const f = hz(m);
  partials(d, sr, [1, 2, 3, 4, 5, 6].flatMap((k) => [[f * k * Math.sqrt(1 + 0.0004 * k * k) * 0.9994, 1 / Math.pow(k, 1.9), 1.1 + k * 0.8], [f * k * 1.0009, 0.5 / Math.pow(k, 2), 1.4 + k * 0.9]] as [number, number, number][]));
  let s = 0; // the felt
  for (let i = 0; i < sr * 0.05; i++) { s += (noise() - s) * 0.05; d[i] += s * 1.6 * (1 - i / (sr * 0.05)); }
  for (let i = 0; i < sr * 0.006; i++) d[i] *= i / (sr * 0.006);
  finish(d, sr, 0.6);
});
export const rhodes = (ctx: BaseAudioContext, m: number) => make(ctx, 3, (d, sr) => {
  const w = (2 * Math.PI * hz(m)) / sr;
  for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (Math.sin(w * i + 1.5 * Math.exp(-3.2 * t) * Math.sin(w * i)) * Math.exp(-1.1 * t) + 0.12 * Math.sin(w * i * 7.01) * Math.exp(-12 * t)) * Math.min(1, i / 220) * (1 - 0.14 * Math.sin(2 * Math.PI * 4.6 * t)); }
  finish(d, sr, 0.55);
});
export const bell = (ctx: BaseAudioContext, m: number) => make(ctx, 2.2, (d, sr) => { const f = hz(m); partials(d, sr, [[f, 1, 2.2], [f * 2, 0.28, 3.4], [f * 2.76, 0.18, 6], [f * 5.4, 0.08, 11]]); for (let i = 0; i < 120; i++) d[i] *= i / 120; finish(d, sr, 0.5); });
/** A wordless hum: harmonics shaped by the vowel "oo". */
export const ooh = (ctx: BaseAudioContext, m: number) => make(ctx, 2.4, (d, sr) => {
  const f = hz(m - 12), vowel = (x: number) => Math.exp(-(((x - 420) / 190) ** 2)) + 0.55 * Math.exp(-(((x - 860) / 210) ** 2)) + 0.08 * Math.exp(-(((x - 2500) / 500) ** 2));
  const hs = Array.from({ length: 14 }, (_, i) => [i + 1, vowel(f * (i + 1)) + 0.1 / (i + 1)]);
  let ph = 0;
  for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (2 * Math.PI * f * (1 + 0.005 * Math.min(1, t * 2) * Math.sin(2 * Math.PI * 5.1 * t))) / sr; let y = 0; for (const [k, a] of hs) y += a * Math.sin(ph * k); d[i] = (y + noise() * 0.05) * Math.min(1, t / 0.09); }
  finish(d, sr, 0.5);
});
export const chip = (ctx: BaseAudioContext, m: number) => make(ctx, 1.4, (d, sr) => { let s = 0; const f = hz(m); for (let i = 0; i < d.length; i++) { const t = i / sr, q = ((t * f) % 1) < 0.25 ? 1 : -1; s += (q - s) * 0.2; d[i] = s * Math.exp(-2.2 * t) * Math.min(1, i / 90); } finish(d, sr, 0.34); });

export const drums: Record<Kit, (ctx: BaseAudioContext) => AudioBuffer> = {
  kick: (c) => make(c, 0.42, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (2 * Math.PI * (44 + 82 * Math.exp(-t * 26))) / sr; d[i] = Math.tanh(1.6 * Math.sin(ph) * Math.exp(-t * 9)) + (t < 0.004 ? noise() * 0.12 : 0); } finish(d, sr, 0.95); }),
  snare: (c) => make(c, 0.3, (d, sr) => { let lp = 0, hp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, n = noise(); lp += (n - lp) * 0.42; hp += (lp - hp) * 0.12; d[i] = (lp - hp) * Math.exp(-t * 19) + 0.5 * Math.sin(2 * Math.PI * 186 * t) * Math.exp(-t * 34) + (t < 0.012 ? Math.sin(2 * Math.PI * 1720 * t) * 0.3 : 0); } finish(d, sr, 0.7); }),
  hat: (c) => make(c, 0.07, (d, sr) => { let hp = 0; for (let i = 0; i < d.length; i++) { const n = noise(); hp += (n - hp) * 0.6; d[i] = (n - hp) * Math.exp((-i / sr) * 85); } finish(d, sr, 0.4); }),
  open: (c) => make(c, 0.3, (d, sr) => { let hp = 0; for (let i = 0; i < d.length; i++) { const n = noise(); hp += (n - hp) * 0.6; d[i] = (n - hp) * Math.exp((-i / sr) * 14); } finish(d, sr, 0.36); }),
};

export const air = {
  vinyl: (c: BaseAudioContext) => make(c, 6, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { lp += (noise() - lp) * 0.02; d[i] = lp * 0.5 + noise() * 0.006; } for (let k = 0; k < 46; k++) { const at = Math.floor(Math.random() * (d.length - 400)), a = 0.06 + Math.random() ** 3 * 0.5, len = 12 + Math.random() * 60; for (let i = 0; i < len; i++) d[at + i] += noise() * a * (1 - i / len); } void sr; }, 2),
  rain: (c: BaseAudioContext) => make(c, 6, (d, sr) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const n = noise(); a += (n - a) * 0.5; b += (a - b) * 0.08; d[i] = (a - b) * 0.11; } for (let k = 0; k < 130; k++) { const at = Math.floor(Math.random() * (d.length - 2000)), f = 900 + Math.random() * 2600, g = 0.03 + Math.random() * 0.11; for (let i = 0; i < 1400; i++) d[at + i] += Math.sin((i / sr) * 2 * Math.PI * f) * g * Math.exp(-i / 190); } }, 2),
};

export const hall = (c: BaseAudioContext) => make(c, 2.2, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += (noise() - lp) * (0.5 * Math.exp(-t * 1.2) + 0.05); d[i] = lp * Math.exp(-t * 2.6) * Math.min(1, t / 0.012); } }, 2);
