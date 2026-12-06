// The print shop: every label and cover in the room, drawn on canvas in black, grey and red.
import * as THREE from 'three';
import { C } from './kit';

export type G = CanvasRenderingContext2D;
const D = '"Archivo Black", sans-serif', B = '"Bricolage Grotesque Variable", sans-serif';

export const loadFonts = () => Promise.all([document.fonts.load(`40px ${D}`, 'NBSK'), document.fonts.load(`700 40px ${B}`, 'abc'), document.fonts.load('40px Modak', 'चाय')]).catch(() => {});

export function print(w: number, h: number, draw: (g: G, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return Object.assign(t, { redraw: (f: typeof draw) => { f(g, w, h); t.needsUpdate = true; } });
}

export const fill = (g: G, c: string, x = 0, y = 0, w = g.canvas.width, h = g.canvas.height) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export function type(g: G, s: string, x: number, y: number, size: number, c: string, o: { font?: string; align?: CanvasTextAlign; max?: number } = {}) {
  g.font = `${o.font ? '700 ' : ''}${size}px ${o.font ?? D}`;
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.fillStyle = c;
  g.fillText(s, x, y, o.max);
}
const round = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function cover(g: G, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, filter = 'none') {
  if (!img) return;
  const k = Math.max(w / img.width, h / img.height);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.filter = filter;
  g.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
  g.restore();
}

export type Look = 'matted' | 'red' | 'game';

/** How bright each picture is, so dark renders can be lifted to the same level on the wall. */
function exposure(g: G, x: number, y: number, w: number, h: number) {
  const d = g.getImageData(x, y, w, h).data, bins = new Uint32Array(256);
  let n = 0;
  for (let i = 0; i < d.length; i += 16) { bins[Math.round(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11)]++; n++; }
  let sum = 0, hi = 255;
  for (let v = 0; v < 256; v++) { sum += bins[v]; if (sum >= n * 0.985) { hi = v; break; } }
  return Math.max(60, hi);
}
/** Black, red and cream, through a dot screen, like a screenprinted gig poster. */
function screenprint(g: G, x: number, y: number, w: number, h: number) {
  const hi = exposure(g, x, y, w, h), im = g.getImageData(x, y, w, h), d = im.data, cell = Math.max(5, w / 120);
  const ink = [13, 12, 12], red = [212, 35, 29], cream = [239, 236, 231];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j * w + i) * 4, l = Math.pow(Math.min(1, (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / hi), 0.62);
    const u = ((i + j) * 0.7071) / cell, v = ((i - j) * 0.7071) / cell, q = Math.hypot(u - Math.floor(u) - 0.5, v - Math.floor(v) - 0.5) / 0.7071;
    const a = Math.min(1, Math.max(0, (l * 2.1 - 0.28 - q) * 5)), b = Math.min(1, Math.max(0, (l * 2.4 - 1.25 - q) * 5));
    for (let c = 0; c < 3; c++) d[o + c] = (ink[c] * (1 - a) + red[c] * a) * (1 - b) + cream[c] * b;
  }
  g.putImageData(im, x, y);
}
const stripes = (g: G, x: number, y: number, w: number, h: number, n: number) => { for (let i = 0; i < n; i++) fill(g, i % 2 ? C.blue : C.garnet, x + (i * w) / n, y, w / n + 1, h); };
/** Halftone shade running down one side, the same dots as the room. */
function dots(g: G, x: number, y: number, w: number, h: number, color: string, at: (u: number, v: number) => number, step = 13) {
  g.fillStyle = color;
  for (let j = 0, r = 0; j < h; j += step / 2, r++) for (let i = r % 2 ? step / 2 : 0; i < w; i += step) { const k = at(i / w, j / h); if (k > 0.05) { g.beginPath(); g.arc(x + i, y + j, Math.sqrt(k) * step * 0.5, 0, 7); g.fill(); } }
}

/** Surface with ink ticks and dust, like a scanned drawing. */
export const worn = (base: string, mark: string, n = 90, speck = 0.5) => print(1024, 1024, (g, w, h) => {
  fill(g, base);
  g.strokeStyle = g.fillStyle = mark;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.3, l = 4 + Math.random() ** 3 * 70;
    g.globalAlpha = 0.25 + Math.random() * speck;
    g.lineWidth = 1 + Math.random() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < n * 6; i++) { g.globalAlpha = Math.random() * speck; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  g.globalAlpha = 1;
});

export const label = {
  /** Something he made, printed. `matted` is a photo print, `red` a screenprint, `game` a cover with its name across it. */
  poster: (img: HTMLImageElement | null, name: string, ratio: number, look: Look, w = 640) => print(w, Math.round(w / ratio), (g, w, h) => {
    const u = Math.min(w, h * 0.8) / 1000;
    if (look === 'matted') {
      const m = Math.round(64 * u), foot = Math.round(172 * u);
      fill(g, C.white);
      cover(g, img, m, m, w - 2 * m, h - m - foot);
      const hi = exposure(g, m, m, w - 2 * m, h - m - foot);
      cover(g, img, m, m, w - 2 * m, h - m - foot, `saturate(0.22) brightness(${Math.min(2.4, 225 / hi).toFixed(2)}) contrast(1.04)`);
      type(g, name, m, h - foot * 0.53, 52 * u, C.ink, { align: 'left', max: w * 0.6 });
      type(g, 'N. Brahma', w - m, h - foot * 0.53, 42 * u, C.grey, { align: 'right', font: B });
    } else if (look === 'red') {
      const m = Math.round(44 * u);
      fill(g, C.white);
      cover(g, img, m, m, w - 2 * m, h - 2 * m);
      screenprint(g, m, m, w - 2 * m, h - 2 * m);
      type(g, name.toUpperCase(), m * 2, h - m * 2.4, 74 * u, C.white, { align: 'left', max: w - m * 4 });
    } else {
      fill(g, C.ink);
      cover(g, img, 0, 0, w, h * 0.78);
      screenprint(g, 0, 0, w, Math.round(h * 0.78));
      fill(g, C.red, 0, h * 0.72, w, h * 0.28);
      type(g, name.toUpperCase(), w / 2, h * 0.82, 132 * u, C.white, { max: w * 0.88 });
      type(g, 'a game by N. Brahma', w / 2, h * 0.925, 58 * u, C.ink, { font: B, max: w * 0.88 });
      g.strokeStyle = C.white; g.lineWidth = 22 * u; g.strokeRect(0, 0, w, h);
    }
  }),
  jersey: () => print(640, 744, (g, w, h) => {
    fill(g, C.white);
    dots(g, 0, 0, w, h, C.silver, (_u, v) => v * 0.55, 15);
    const body = new Path2D('M196 92L252 70C290 104 350 104 388 70L444 92L584 178L528 298L464 262V672H176V262L112 298L56 178Z');
    g.save(); g.translate(12, 14); g.fillStyle = C.ink; g.fill(body); g.restore();
    g.save(); g.clip(body); stripes(g, 120, 0, 400, h, 5); fill(g, C.blue, 0, 60, 178, 300); fill(g, C.blue, 462, 60, 200, 300);
    dots(g, 40, 60, 560, 640, '#0d0c0c', (u, v) => Math.max(0, (u - 0.5) * 0.9 + (v - 0.6) * 0.5), 11);
    g.restore();
    g.strokeStyle = C.ink; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(body);
    g.lineWidth = 15; g.strokeStyle = C.gold; g.beginPath(); g.moveTo(252, 74); g.bezierCurveTo(290, 108, 350, 108, 388, 74); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.moveTo(62, 190); g.moveTo(112, 292); g.lineTo(60, 184); g.moveTo(528, 292); g.lineTo(580, 184); g.stroke();
    type(g, 'BRAHMA', w / 2, 182, 62, C.gold, { max: 250 });
    type(g, '10', w / 2, 384, 290, C.gold);
  }),
  scarf: () => print(1600, 232, (g, w, h) => {
    fill(g, C.blue); fill(g, C.garnet, 0, 0, w, 64); fill(g, C.garnet, 0, h - 64, w, 64);
    for (const x of [0, w - 190]) stripes(g, x, 0, 190, h, 5);
    type(g, 'MÉS QUE UN CLUB', w / 2, h / 2 + 4, 118, C.gold, { max: 1130 });
    g.globalAlpha = 0.16; for (let y = 0; y < h; y += 8) fill(g, '#000', 0, y, w, 3);
    g.globalAlpha = 1;
  }),
  pennant: () => print(448, 640, (g, w) => {
    const s = new Path2D('M8 8H440V430L224 632L8 430Z');
    g.save(); g.clip(s); stripes(g, 8, 0, 432, 640, 5); fill(g, C.gold, 0, 150, w, 178); fill(g, C.ink, 0, 150, w, 6); fill(g, C.ink, 0, 322, w, 6);
    type(g, 'BARÇA', w / 2, 244, 104, C.garnet, { max: 400 });
    type(g, '1899', w / 2, 452, 74, C.gold); g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 14; g.stroke(s);
  }),
  pitch: () => print(640, 860, (g, w, h) => {
    fill(g, '#2f2d2d');
    for (let i = 0; i < 8; i += 2) fill(g, '#393737', 0, (i * h) / 8, w, h / 8);
    g.strokeStyle = C.white; g.lineWidth = 9; g.strokeRect(24, 24, w - 48, h - 48); g.strokeRect(96, 24, w - 192, 420);
    g.beginPath(); g.arc(w / 2, 590, 90, 0, 7); g.stroke(); g.fillStyle = C.white; g.beginPath(); g.arc(w / 2, 590, 12, 0, 7); g.fill();
  }),
  net: () => print(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#efece7'; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 18; i++) { g.moveTo((i * w) / 18, 0); g.lineTo((i * w) / 18, h); } for (let j = 0; j <= 9; j++) { g.moveTo(0, (j * h) / 9); g.lineTo(w, (j * h) / 9); } g.stroke(); }),
  /** A football: every pixel joins the nearest of 12 pentagon and 20 hexagon centres. */
  football: () => print(512, 256, (g, w, h) => {
    const f = (1 + Math.sqrt(5)) / 2, V = THREE.Vector3, ico: THREE.Vector3[] = [], dod: THREE.Vector3[] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) ico.push(new V(0, a, b * f).normalize(), new V(a, b * f, 0).normalize(), new V(b * f, 0, a).normalize());
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (ico[i].dot(ico[j]) > 0.4 && ico[j].dot(ico[k]) > 0.4 && ico[i].dot(ico[k]) > 0.4) dod.push(ico[i].clone().add(ico[j]).add(ico[k]).normalize());
    const im = g.createImageData(w, h), hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), W = hx(C.white), K = hx(C.ink), P = [hx(C.garnet), hx(C.blue)], d = new V();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ph = (x / w) * 6.28319, th = ((y + 0.5) / h) * 3.14159;
      d.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      let a = -1, b = -1, who = 0;
      ico.forEach((v, i) => { const s = v.dot(d) - 0.035; if (s > a) { b = a; a = s; who = i; } else if (s > b) b = s; });
      dod.forEach((v, i) => { const s = v.dot(d); if (s > a) { b = a; a = s; who = 100 + i; } else if (s > b) b = s; });
      const c = a - b < 0.013 ? K : who < 100 ? P[who % 2] : W, o = (y * w + x) * 4;
      im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }),
  board: () => print(320, 200, (g) => fill(g, C.ink)),
  record: () => print(1024, 1024, (g, w) => {
    fill(g, '#161515');
    g.lineWidth = 2;
    for (let r = 190; r < 505; r += 7) { g.strokeStyle = r % 49 < 7 ? '#0a0909' : '#2a2828'; g.beginPath(); g.arc(w / 2, w / 2, r, 0, 7); g.stroke(); }
    g.fillStyle = '#3d3a3a'; for (const a of [0.5, 3.64]) { g.beginPath(); g.moveTo(w / 2, w / 2); g.arc(w / 2, w / 2, 500, a, a + 0.22); g.fill(); }
    g.fillStyle = C.red; g.beginPath(); g.arc(w / 2, w / 2, 178, 0, 7); g.fill();
    type(g, 'nobody’s', w / 2, 440, 50, C.white); type(g, 'online', w / 2, 594, 50, C.white);
    g.fillStyle = C.ink; g.beginPath(); g.arc(w / 2, w / 2, 14, 0, 7); g.fill();
  }),
  /** One row of square faces, for cubes and dice. */
  faces: (n: number, draw: (g: G, i: number) => void) => print(n * 128, 128, (g) => { for (let i = 0; i < n; i++) { g.save(); g.translate(i * 128, 0); draw(g, i); g.restore(); } }),
  polaroid: (img: HTMLImageElement | null) => print(420, 500, (g, w) => { fill(g, C.white); cover(g, img, 24, 24, w - 48, 372); const hi = exposure(g, 24, 24, w - 48, 372); cover(g, img, 24, 24, w - 48, 372, `saturate(0.22) brightness(${Math.min(2.4, 230 / hi).toFixed(2)})`); }),
  handheld: (frog: HTMLImageElement | null) => print(400, 360, (g, w, h) => { fill(g, C.slate); fill(g, C.ink, 34, 30, w - 68, h - 74); fill(g, '#9aa38f', 46, 42, w - 92, h - 98); dots(g, 46, 42, w - 92, h - 98, '#5d6655', (_u, v) => v * 0.5, 12); if (frog) { g.save(); g.filter = 'grayscale(1) contrast(1.4)'; g.drawImage(frog, 125, 72, 150, 161); g.restore(); } fill(g, C.red, 56, 320, 14, 14); type(g, 'NB pocket', 86, 328, 26, C.silver, { align: 'left', font: B }); }),
  battery: () => print(512, 128, (g) => { fill(g, C.white); fill(g, C.red, 0, 0, 110, 128); for (let i = 0; i < 4; i++) { const x = 190 + i * 88; type(g, i % 2 ? '★' : '♥', x, 66, 62, i % 2 ? C.ink : C.red, { font: B }); } }),
  match: (frog: HTMLImageElement | null) => print(720, 480, (g, w, h) => {
    fill(g, C.ink); g.strokeStyle = C.red; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = C.paper; g.lineWidth = 4; g.strokeRect(32, 32, w - 64, h - 64);
    g.fillStyle = C.red; g.beginPath(); g.ellipse(w / 2, h / 2 + 8, 168, 132, 0, 0, 7); g.fill(); dots(g, w / 2 - 168, h / 2, 336, 132, C.wine, (u, v) => (Math.hypot(u - 0.5, v * 0.5) < 0.46 ? v * 0.7 : 0), 11);
    g.strokeStyle = C.paper; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2, h / 2 + 8, 182, 146, 0, 0, 7); g.stroke();
    if (frog) g.drawImage(frog, w / 2 - 118, h / 2 - 110, 236, 254);
    type(g, 'NO FEELINGS', w / 2, 72, 60, C.paper); type(g, 'safety matches', w / 2, h - 60, 38, C.paper, { font: B });
  }),
  mag: (frog: HTMLImageElement | null) => print(820, 1060, (g, w) => {
    fill(g, C.silver); fill(g, C.red, 0, 250, w, 600);
    type(g, 'PLAYER', 44, 130, 168, C.ink, { align: 'left', max: w - 88 });
    if (frog) g.drawImage(frog, 110, 225, 600, 645);
    fill(g, C.ink, 0, 840, w, 220);
    type(g, 'Nabaskar Brahma', 44, 910, 68, C.white, { align: 'left', max: 560 });
    type(g, 'games, shaders, tools', 44, 985, 46, C.silver, { align: 'left', font: B });
    fill(g, C.white, 660, 890, 120, 120); for (let i = 0; i < 16; i++) fill(g, C.ink, 672 + i * 6, 902, i % 3 ? 2 : 4, 96);
  }),
  drum: () => print(1024, 780, (g) => {
    fill(g, C.paper); round(g, C.ash, 476, 130, 520, 620, 16);
    type(g, 'NB-16', 500, 78, 62, C.ink, { align: 'left' }); type(g, 'sampler', 730, 88, 34, C.grey, { align: 'left', font: B });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { fill(g, C.ink, 52 + c * 118, 292 + r * 44, 92, 22); fill(g, r === 0 && c === 2 ? C.red : C.slate, 48 + c * 118, 287 + r * 44, 92, 22); }
    [[C.red, 48, 168], [C.slate, 236, 76], [C.ash, 330, 76]].forEach(([c, x, ww]) => { fill(g, C.ink, (x as number) + 4, 704, ww as number, 44); fill(g, c as string, x as number, 699, ww as number, 44); });
  }),
  lcd: () => print(512, 160, (g) => fill(g, C.ink)),
  vcr: () => print(512, 96, (g) => fill(g, '#080707')),
  spine: (name: string, bg: string, fg: string) => print(128, 800, (g, w, h) => {
    fill(g, bg); fill(g, fg, 0, 64, w, 5); fill(g, fg, 0, h - 69, w, 5);
    g.save(); g.translate(64, h / 2); g.rotate(Math.PI / 2); g.font = `74px ${D}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(name, 0, 4, 600); g.restore();
    fill(g, C.ink, 0, 0, 3, h); fill(g, C.ink, w - 3, 0, 3, h);
  }),
  cart: () => print(512, 380, (g, w, h) => { fill(g, C.ink); g.strokeStyle = C.white; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); type(g, 'NO WAY', w / 2, 150, 92, C.white); type(g, 'OUT', w / 2, 250, 92, C.red); }),
  game: (img: HTMLImageElement | null, name: string) => print(720, 960, (g, w, h) => { fill(g, C.ink); cover(g, img, 36, 190, w - 72, 600); type(g, name, 36, 100, 92, C.white, { align: 'left', max: w - 72 }); fill(g, C.red, 36, 838, 210, 76); type(g, 'PLAY', 141, 878, 50, C.white); type(g, 'Unity', w - 40, 878, 44, C.silver, { align: 'right', font: B }); g.strokeStyle = C.silver; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }),
  phone: () => print(300, 700, (g) => { round(g, C.ink, 40, 60, 220, 170, 14); round(g, C.paper, 54, 74, 192, 142, 8); type(g, 'call me', 150, 145, 46, C.ink, { font: B }); '123456789*0#'.split('').forEach((k, i) => { const x = 50 + (i % 3) * 72, y = 280 + Math.floor(i / 3) * 88; round(g, C.ink, x + 3, y + 4, 56, 58, 12); round(g, i === 9 ? C.red : C.silver, x, y, 56, 58, 12); type(g, k, x + 28, y + 31, 34, C.ink, { font: B }); }); }),
  floppy: () => print(512, 512, (g) => { fill(g, C.red); fill(g, C.silver, 130, 0, 250, 170); fill(g, C.ink, 290, 22, 56, 126); fill(g, C.white, 64, 236, 384, 276); fill(g, C.ink, 64, 236, 384, 10); type(g, 'RÉSUMÉ', 256, 350, 78, C.ink, { max: 350 }); type(g, 'Nabaskar Brahma', 256, 436, 42, C.grey, { font: B }); }),
  ball: () => print(1024, 512, (g) => { fill(g, C.paper); for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) fill(g, C.grey, x * 64, y * 64, 64, 64); fill(g, C.red, 0, 226, 1024, 60); }),
  mug: () => print(1024, 220, (g) => { fill(g, C.paper); for (const o of [0, 512]) { g.font = '170px Modak'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.red; g.fillText('चाय', o + 256, 118); } }),
  plate: () => print(512, 80, (g) => { fill(g, C.ash); type(g, 'NABASKAR', 256, 43, 42, C.slate); }),
};
