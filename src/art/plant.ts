import { C, O, r1, toy, type Layer, type Pt } from './lib';

/** A monstera leaf: base at 0,0 and tip at 0,-L. Two halves, with slits cut towards the midrib. */
function monstera(L: number, W: number, dark: string, light: string, detail = true) {
  const prof = (t: number) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.6)), 0.85);
  const notches = [0.3, 0.45, 0.6, 0.74, 0.86];
  const f = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`;
  const half = (s: number) => {
    const e = (t: number, k = 1): Pt => [s * prof(Math.min(t, 0.999)) * k, -L * t];
    let d = `M0 0C${r1(s * W * 0.1)} ${r1(L * 0.16)} ${r1(s * W * 0.62)} ${r1(L * 0.2)} ${r1(s * W * 0.86)} ${r1(-L * 0.02)}`;
    d += `C${r1(s * W * 1.02)} ${r1(-L * 0.1)} ${f(e(notches[0] - 0.1, 1.1))} ${f(e(notches[0] - 0.025))}`;
    notches.forEach((t, i) => {
      const inner: Pt = [s * prof(t) * (0.34 + i * 0.02), -L * (t - 0.13)];
      d += `Q${f([s * prof(t) * 0.7, -L * (t - 0.06)])} ${f(inner)}Q${f([s * prof(t) * 0.72, -L * (t - 0.015)])} ${f(e(t + 0.02))}`;
      const next = notches[i + 1];
      if (next) d += `Q${f(e((t + next) / 2, 1.13))} ${f(e(next - 0.025))}`;
    });
    return d + `Q${f(e(0.94, 1.1))} 0 ${r1(-L * 1.02)}L0 0Z`;
  };
  const body = `<path d="${half(-1)}" fill="${dark}"/><path d="${half(1)}" fill="${light}"/>`;
  if (!detail) return body;
  let veins = '', holes = '';
  for (const t of [0.1, 0.24, 0.38, 0.52, 0.66, 0.79]) for (const s of [-1, 1])
    veins += `M0 ${r1(-L * t + 4)}Q${r1(s * prof(t + 0.06) * 0.4)} ${r1(-L * (t + 0.02))} ${r1(s * prof(t + 0.08) * 0.82)} ${r1(-L * (t + 0.1))}`;
  for (const t of [0.2, 0.34, 0.5]) for (const s of [-1, 1]) {
    const x = r1(s * W * 0.17), y = r1(-L * t);
    holes += `<ellipse cx="${x}" cy="${y}" rx="${r1(W * 0.05)}" ry="${r1(W * 0.022)}" transform="rotate(${s * -34} ${x} ${y})" fill="${C.ink}"/>`;
  }
  return `${body}<path d="${veins}" fill="none" stroke="${C.leaf3}" stroke-width="2" opacity=".65"/>${holes}<path d="M0 6V${r1(-L * 0.98)}" stroke="${C.leaf3}" stroke-width="4"/>`;
}

// x,y: where the blade joins its stem; cx,cy: the stem's bend.
const LEAVES = [
  { x: 150, y: 500, rot: -14, L: 250, W: 128, cx: 270, cy: 520 },
  { x: 385, y: 560, rot: 24, L: 230, W: 112, cx: 330, cy: 560 },
  { x: 96, y: 712, rot: -62, L: 220, W: 112, cx: 240, cy: 600 },
  { x: 225, y: 690, rot: -118, L: 180, W: 84, cx: 285, cy: 640 },
  { x: 262, y: 590, rot: -2, L: 270, W: 132, cx: 296, cy: 600 },
];

function plant(): Layer {
  const leaves = LEAVES.map((l, i) => {
    const stem = `M312 690Q${l.cx} ${l.cy} ${l.x} ${l.y}`;
    return `<g class="leaf"><path d="${stem}" fill="none" stroke="${C.ink}" stroke-width="13" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="${C.leaf}" stroke-width="7" stroke-linecap="round"/>
      <g transform="translate(${l.x} ${l.y}) rotate(${l.rot})"><g class="blade"><g transform="translate(10 12)">${monstera(l.L, l.W, C.ink, C.ink, false)}</g>${monstera(l.L, l.W, i % 2 ? C.leaf2 : '#157a2c', i % 2 ? C.leaf : '#2aa23f')}</g></g></g>`;
  }).join('');
  return {
    id: 'plant', portrait: [250, 400], d: 930, box: [-160, 180, 760, 800],
    svg: toy('plant', 'Rustle the monstera', leaves) +
      toy('pot', 'Tap the plant pot', `<g class="potwrap"><path d="M230 684L246 716C226 780 236 800 218 850C204 890 206 930 222 944C262 962 362 962 402 944C418 930 420 890 404 850C388 800 396 780 378 716L394 684Z" fill="${C.magenta}" ${O}/>
        <path d="M246 716C226 780 236 800 218 850C204 890 206 930 222 944C236 950 252 954 268 956C248 900 262 850 270 800C276 760 270 730 278 716Z" fill="${C.plum}"/>
        <path d="M352 716C366 780 356 810 378 860C388 890 386 926 376 952C388 950 396 947 402 944C418 930 420 890 404 850C388 800 396 780 378 716Z" fill="#c54dbb"/>
        <path d="M220 800Q312 826 400 800M212 870Q312 900 412 870" fill="none" stroke="${C.plum2}" stroke-width="3" opacity=".6"/>
        <path d="M224 668Q312 690 400 668L394 704Q312 726 230 704Z" fill="${C.pink2}" ${O}/><ellipse cx="312" cy="668" rx="88" ry="15" fill="${C.plum2}" ${O}/>
        <ellipse cx="318" cy="838" rx="62" ry="38" fill="${C.paper}" ${O}/><ellipse cx="318" cy="838" rx="54" ry="31" fill="none" stroke="${C.magenta}" stroke-width="2" stroke-dasharray="4 4"/><text x="318" y="840" font-family="Dela Gothic One" font-size="16" fill="${C.magenta}" text-anchor="middle">XP FARM</text><text x="318" y="855" font-family="Michroma" font-size="7" fill="${C.magenta}" text-anchor="middle">WATER DAILY</text></g>`),
  };
}

export const plantLayer = plant();
