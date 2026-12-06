import { C, O, poly, quad, r1, toy, type Layer, type Pt } from './lib';

function desk(): Layer {
  const top = 834, vp: Pt = [1000, 470], k = (1700 - vp[1]) / (top - vp[1]);
  let lines = '';
  for (let i = -16; i <= 16; i++) {
    const x1 = vp[0] + i * 152;
    lines += `<line x1="${x1}" y1="${top}" x2="${r1(vp[0] + (x1 - vp[0]) * k)}" y2="1700"/>`;
  }
  [876, 946, 1060, 1240, 1500].forEach((y) => (lines += `<line x1="-900" y1="${y}" x2="2900" y2="${y}"/>`));
  return {
    id: 'desk', d: 985, box: [-900, 820, 3800, 900],
    svg: `<rect x="-900" y="${top}" width="3800" height="880" fill="${C.orange}"/><rect x="-900" y="${top}" width="3800" height="16" fill="${C.orange2}"/>
      <g stroke="${C.ink}" stroke-width="2.5">${lines}</g><line x1="-900" y1="${top}" x2="2900" y2="${top}" stroke="${C.ink}" stroke-width="4"/>
      <g fill="${C.ink}">
        <polygon points="205,948 400,952 560,880 520,846 330,846"/>
        <polygon points="520,895 1480,895 1588,1000 1500,1022 560,1010 470,950"/>
        <polygon points="1560,866 2100,866 2100,930 1640,900"/>
      </g>`,
  };
}

function riser(): Layer {
  return {
    id: 'riser', d: 1000, box: [490, 790, 1020, 230],
    svg: `<polygon points="562,894 1438,894 1430,960 570,960" fill="#1a1715"/>
      ${poly([[596, 806], [1404, 806], [1482, 872], [518, 872]], C.peri, O)}
      ${poly([[596, 806], [1404, 806], [1416, 816], [584, 816]], '#8d95f0')}
      <rect x="518" y="872" width="964" height="22" fill="${C.peri2}" ${O}/>
      <polygon points="518,894 560,894 560,994 518,994" fill="${C.peri}" ${O}/><polygon points="560,894 574,894 574,960 560,994" fill="${C.blue2}" ${O}/>
      <polygon points="1440,894 1482,894 1482,994 1440,994" fill="${C.peri}" ${O}/><polygon points="1426,894 1440,894 1440,994 1426,960" fill="${C.blue2}" ${O}/>`,
  };
}

// One string per row; the codes match KeyboardEvent.key so the real keyboard presses these keys.
const ROWS: string[][] = [
  [...'`1234567890-='],
  ['tab', ...'qwertyuiop[]'],
  ['capslock', ...'asdfghjkl;', 'quote', 'enter'],
  ['shift', ...'zxcvbnm,./', 'shift', 'backspace'],
];

function keyboard(): Layer {
  const q: Pt[] = [[640, 916], [1276, 936], [1312, 1008], [604, 984]];
  const key = (u0: number, u1: number, v0: number, v1: number, code: string, col: string) => {
    const a: Pt[] = [quad(q, u0, v0), quad(q, u1, v0), quad(q, u1, v1), quad(q, u0, v1)];
    const up = a.map(([x, y]) => [x, y - 5] as Pt);
    return `<g class="key" data-key="${code}">${poly(a, '#6d6963')}<g class="cap">${poly(up, col, `stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"`)}</g></g>`;
  };
  let keys = '';
  ROWS.forEach((row, r) => {
    const v0 = 0.06 + r * 0.19;
    row.forEach((code, i) => {
      const u0 = 0.018 + i * 0.0745;
      const col = code === 'enter' ? C.pink : code === 'tab' ? C.yellow : (r * 13 + i) % 11 === 3 ? C.bone : C.paper;
      keys += key(u0, u0 + 0.067, v0, v0 + 0.16, code, col);
    });
  });
  keys += key(0.018, 0.16, 0.83, 0.95, 'control', C.bone) + key(0.17, 0.24, 0.83, 0.95, 'alt', C.bone)
    + key(0.25, 0.7, 0.83, 0.95, 'space', C.paper) + key(0.71, 0.84, 0.83, 0.95, 'meta', C.peri) + key(0.85, 0.98, 0.83, 0.95, 'escape', C.orange);
  return {
    id: 'keyboard', d: 900, box: [590, 900, 750, 140],
    svg: `<polygon points="604,996 1312,1022 1326,1012 1290,950 640,930" fill="${C.ink}"/>` +
      toy('keyboard', 'Play the keyboard', `${poly([[604, 984], [1312, 1008], [1312, 1022], [604, 998]], C.grey, O)}${poly(q, C.cream, O)}${keys}`),
  };
}

export const deskLayer = desk();
export const riserLayer = riser();
export const keyboardLayer = keyboard();
