// Shared helpers for the illustrated room. Every object in the room is drawn by code:
// each module returns SVG in one shared "stage" space (2000 x 1080, origin top left).

export const STAGE = { w: 2000, h: 1080 };
/** The glass of the monitor, in stage space. The camera flies into this rectangle. */
export const SCREEN = { x: 570, y: 170, w: 860, h: 470, r: 22 };

export const C = {
  ink: '#151312', paper: '#e4e0cf', cream: '#d8d4c3', bone: '#b9b5aa',
  grey: '#8f8c88', grey2: '#73706d', grey3: '#4b4543', soot: '#2a2625',
  pink: '#f0438f', pink2: '#e58bc4', magenta: '#a3259c', plum: '#6b146d', plum2: '#43093f',
  leaf: '#1d8b32', leaf2: '#0f6427', leaf3: '#6ccb3f', moss: '#1f6f2e',
  orange: '#f3923b', orange2: '#e2682c', rust: '#a93b22', yellow: '#f6b631', red: '#e14b35',
  blue: '#1b55a8', blue2: '#12397a', peri: '#6f79dc', peri2: '#4a52b4', sky: '#4f8ac4', teal: '#2e9c93',
};

export const O = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

export interface Layer {
  id: string;
  /** Distance from the camera. The monitor glass is at 1000; bigger is further away. */
  d: number;
  /** x, y, width, height in stage space. */
  box: [number, number, number, number];
  /** Nudge on portrait screens, so side objects move into the narrow frame. */
  portrait?: [number, number];
  svg: string;
}

export type Pt = [number, number];
export const r1 = (n: number) => Math.round(n * 10) / 10;
export const pts = (p: Pt[]) => p.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
export const poly = (p: Pt[], fill: string, extra = '') => `<polygon points="${pts(p)}" fill="${fill}" ${extra}/>`;

/** An interactive group. The room script finds these by data-toy and gives each one a reaction. */
export const toy = (id: string, label: string, body: string) =>
  `<g class="toy" data-toy="${id}" role="button" tabindex="0" aria-label="${label}">${body}</g>`;

/** Small deterministic random generator, so the art is identical on every build. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth closed path through points (Catmull-Rom to Bezier). */
export function blob(p: Pt[]) {
  const n = p.length;
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
  }
  return d + 'Z';
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
/** Point inside a quad (top-left, top-right, bottom-right, bottom-left). */
export const quad = (q: Pt[], u: number, v: number): Pt => mix(mix(q[0], q[1], u), mix(q[3], q[2], u), v);
