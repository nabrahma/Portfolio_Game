// Everything behind the desk: sky and sea, palms, wall, clock and the hypnotic poster.
import { C, O, blob, poly, r1, rng, toy, type Layer, type Pt } from './lib';

function sky(): Layer {
  const rand = rng(7);
  const stars = Array.from({ length: 60 }, () => {
    const x = 640 + rand() * 1700, y = -420 + rand() * 900, s = 1.5 + rand() * 2.5, k = s * 0.5, l = s * 2;
    return `<path d="M${r1(x)} ${r1(y - l)}L${r1(x + k)} ${r1(y - k)}L${r1(x + l)} ${r1(y)}L${r1(x + k)} ${r1(y + k)}L${r1(x)} ${r1(y + l)}L${r1(x - k)} ${r1(y + k)}L${r1(x - l)} ${r1(y)}L${r1(x - k)} ${r1(y - k)}Z"/>`;
  }).join('');
  const cloud = (x: number, y: number, s: number) =>
    `<g class="cloud"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 60C-30 60-38 22-6 18C-4-14 44-22 58 6C74-10 112 0 110 24C140 20 148 60 118 60Z" style="fill:var(--cloud)"/><path d="M0 60C-18 58-22 44-18 36C0 50 60 40 84 48C104 46 130 40 136 42C138 52 130 60 118 60Z" style="fill:var(--cloud2)"/></g></g>`;
  return {
    id: 'sky', d: 3200, box: [600, -900, 1900, 1720],
    svg: `<defs><linearGradient id="skyg" x1="0" y1="-300" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".55" style="stop-color:var(--sky2)"/><stop offset="1" style="stop-color:var(--sky3)"/></linearGradient></defs>
      ${toy('sky', 'Change the time of day outside', `<rect x="600" y="-900" width="1900" height="1680" fill="url(#skyg)"/>
      <g class="stars" fill="#fff6d8">${stars}</g>
      <g class="sun"><circle cx="1500" cy="300" r="66" style="fill:var(--sun)"/><circle class="moonbite" cx="1474" cy="284" r="56" style="fill:var(--sky2)"/></g>
      ${cloud(1440, 60, 1.1)}${cloud(1800, 20, 0.8)}${cloud(780, -20, 1)}
      <rect x="600" y="640" width="1900" height="180" style="fill:var(--sea)"/>
      ${[652, 672, 700].map((y, i) => `<rect x="600" y="${y}" width="1900" height="${4 + i * 3}" style="fill:var(--sea2)"/>`).join('')}
      <path d="M1440 700C1560 640 1700 690 1800 640C1900 600 2100 640 2500 610V820H1400Z" style="fill:var(--sand)"/>
      <path d="M1440 700C1560 660 1700 705 1800 664C1900 630 2100 664 2500 640V620C2100 640 1900 600 1800 640C1700 690 1560 640 1440 700Z" fill="#fff" opacity=".25"/>`)}`,
  };
}

function frond(x: number, y: number, ang: number, len: number, droop: number, fill: string) {
  const a = (ang * Math.PI) / 180;
  const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + droop;
  const cx = x + Math.cos(a) * len * 0.55, cy = y + Math.sin(a) * len * 0.75 - Math.abs(droop) * 0.35;
  const at = (t: number): Pt => [
    (1 - t) ** 2 * x + 2 * (1 - t) * t * cx + t * t * ex,
    (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * ey,
  ];
  const N = 13, up: Pt[] = [], dn: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = at(t), q = at(Math.min(1, t + 0.02)), o = at(Math.max(0, t - 0.02));
    const tx = q[0] - o[0], ty = q[1] - o[1], m = Math.hypot(tx, ty) || 1, dx = tx / m, dy = ty / m;
    const w = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) * len * 0.27;
    up.push([p[0], p[1] - w * 0.12]);
    if (i < N) up.push([p[0] + dx * w * 0.55 + dy * w * 0.55, p[1] + dy * w * 0.55 - Math.abs(dx) * w * 0.55]);
    dn.push([p[0], p[1] + w * 0.1]);
    if (i < N) dn.push([p[0] + dx * w * 0.5 - dy * w * 0.4, p[1] + w * 1.15]);
  }
  return poly([...up, ...dn.reverse()], fill);
}

function palm(x: number, y: number, s: number, bx: number, by: number) {
  const back = [-170, -140, -100, -60, -20, 8].map((a, i) => frond(x, y, a, (150 + (i % 3) * 22) * s, 70 * s, C.leaf2)).join('');
  const front = [-190, -155, -120, -82, -38, -2].map((a, i) => frond(x, y, a, (165 + (i % 2) * 30) * s, (95 + i * 4) * s, i % 2 ? '#14381c' : '#151b14')).join('');
  const my = (y + by) / 2;
  return `<g class="palm"><path d="M${x - 9 * s} ${y}C${x - 4} ${my} ${bx - 30} ${by - 120} ${bx - 20 * s} ${by}H${bx + 22 * s}C${bx} ${by - 120} ${x + 22} ${my} ${x + 9 * s} ${y}Z" fill="#171412"/>
    <path d="M${x + 2} ${y + 8}C${x + 8} ${my} ${bx - 8} ${by - 120} ${bx} ${by}" stroke="#7a3f2a" stroke-width="${5 * s}" fill="none" opacity=".75"/>
    <g class="crown" data-o="${x} ${y}">${back}${front}</g></g>`;
}

function palms(): Layer {
  return {
    id: 'palms', d: 2200, box: [1240, -160, 1060, 1000],
    svg: toy('palms', 'Shake the palm trees', palm(1625, 210, 1.05, 1660, 800) + palm(1945, 330, 1.15, 1905, 820) + palm(1480, 430, 0.6, 1500, 780)),
  };
}

function wall(): Layer {
  return {
    id: 'wall', d: 1500, box: [-700, -900, 3400, 1800],
    svg: `<rect x="-700" y="-900" width="1420" height="1800" fill="${C.grey}"/>
      <rect x="-700" y="-900" width="760" height="1800" fill="#85827e"/>
      <rect x="60" y="-900" width="10" height="1800" fill="${C.ink}" opacity=".55"/>
      <rect x="70" y="-900" width="80" height="1800" fill="#9b9893"/>
      <rect x="640" y="-900" width="80" height="1800" fill="${C.grey2}"/>
      <rect x="700" y="-900" width="36" height="1800" fill="${C.bone}" ${O}/><rect x="724" y="-900" width="12" height="1800" fill="${C.grey}"/>
      <rect x="1398" y="-900" width="34" height="1660" fill="${C.bone}" ${O}/><rect x="1420" y="-900" width="12" height="1660" fill="${C.grey}"/>
      <rect x="716" y="742" width="2000" height="26" fill="${C.cream}" ${O}/>
      <rect x="716" y="768" width="2000" height="132" fill="${C.soot}"/>
      <rect x="-700" y="770" width="1420" height="130" fill="${C.soot}"/><rect x="-700" y="762" width="1400" height="10" fill="${C.ink}"/>`,
  };
}

function poster(): Layer {
  const cols = [C.cream, C.moss, C.cream, C.orange, C.cream, C.peri, C.cream, C.red, C.ink];
  const cx = 372, cy = 214, N = 25;
  let rings = '';
  for (let i = 0; i < N; i++) {
    const R = 560 * Math.pow(0.86, i) + 2, p: Pt[] = [], tw = i * 0.085;
    for (let k = 0; k < 26; k++) {
      const th = (k / 26) * Math.PI * 2;
      const rr = R * (1 + 0.2 * Math.sin(3 * th + tw * 3 + 0.6) + 0.07 * Math.sin(5 * th - tw * 4) + 0.05 * Math.sin(2 * th + 1));
      p.push([cx + Math.cos(th) * rr * 0.86 + (N - i) * 1.2, cy + Math.sin(th) * rr]);
    }
    rings += `<path class="ring" d="${blob(p)}" fill="${cols[i % cols.length]}" stroke="${C.ink}" stroke-width="1.6"/>`;
  }
  const shape = '216,-60 694,-20 676,430 640,520 420,468 232,440';
  return {
    id: 'poster', portrait: [-10, -440], d: 1470, box: [190, -80, 530, 640],
    svg: `<defs><clipPath id="posterclip"><polygon points="${shape}"/></clipPath></defs>
      <polygon points="204,-60 220,-60 238,446 222,450" fill="${C.ink}"/>
      ${toy('poster', 'Spin the hypnotic poster', `<g clip-path="url(#posterclip)">${rings}</g><polygon points="${shape}" fill="none" ${O}/>
      <polygon points="640,520 676,430 648,448" fill="${C.bone}" ${O}/>`)}`,
  };
}

function clock(): Layer {
  const cx = 118, cy = 196;
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, l = i % 3 ? 48 : 42, s = Math.sin(a), c = Math.cos(a);
    ticks += `<line x1="${r1(cx + s * l)}" y1="${r1(cy - c * l)}" x2="${r1(cx + s * 56)}" y2="${r1(cy - c * 56)}" stroke="${C.ink}" stroke-width="${i % 3 ? 3 : 6}"/>`;
  }
  return {
    id: 'clock', portrait: [600, -330], d: 1440, box: [30, 100, 190, 190],
    svg: `<circle cx="${cx + 12}" cy="${cy + 12}" r="70" fill="${C.ink}"/>` + toy('clock', 'Wall clock, showing the time in India',
      `<circle cx="${cx}" cy="${cy}" r="70" fill="${C.red}" ${O}/><circle cx="${cx}" cy="${cy}" r="58" fill="${C.paper}" ${O}/>${ticks}
      <g class="hh"><rect x="${cx - 4}" y="${cy - 30}" width="8" height="38" rx="3" fill="${C.ink}"/></g><g class="mh"><rect x="${cx - 2.5}" y="${cy - 46}" width="5" height="54" rx="2" fill="${C.ink}"/></g><g class="sh"><rect x="${cx - 1}" y="${cy - 50}" width="2" height="62" fill="${C.pink}"/></g><circle cx="${cx}" cy="${cy}" r="6" fill="${C.pink}" ${O}/>`),
  };
}

export const backdrop = [sky(), palms(), wall(), clock(), poster()];
