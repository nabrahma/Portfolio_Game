// The print shop: every label, cover and pattern in the room, drawn on canvas.
import * as THREE from 'three';
import { C } from './kit';
import glyphs from './glyphs.json';

export type G = CanvasRenderingContext2D;
const D = '"Dela Gothic One", sans-serif', B = '"Bricolage Grotesque Variable", sans-serif';

export const loadFonts = () => Promise.all([
  document.fonts.load(`40px ${D}`, 'NBSK'), document.fonts.load(`700 40px ${B}`, 'abc'), document.fonts.load('40px "Gochi Hand"', 'abc'), document.fonts.load('40px Modak', 'चाय'),
]).catch(() => {});

export function print(w: number, h: number, draw: (g: G, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return Object.assign(t, { redraw: (f: typeof draw) => { f(g, w, h); t.needsUpdate = true; } });
}

// ------------------------------------------------------------- drawing helpers
export const fill = (g: G, c: string, x = 0, y = 0, w = g.canvas.width, h = g.canvas.height) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export function type(g: G, s: string, x: number, y: number, size: number, c: string, o: { font?: string; align?: CanvasTextAlign; out?: string; ow?: number; max?: number; rot?: number } = {}) {
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  g.font = `${o.font === B ? '800 ' : ''}${size}px ${o.font ?? D}`;
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  if (o.out) { g.strokeStyle = o.out; g.lineWidth = o.ow ?? size * 0.22; g.strokeText(s, 0, 0, o.max); }
  g.fillStyle = c;
  g.fillText(s, 0, 0, o.max);
  g.restore();
}
/** Japanese, drawn from outlines so no font download is needed. y is the baseline. */
export function jp(g: G, s: string, x: number, y: number, size: number, c: string, o: { vertical?: boolean; out?: string; ow?: number; rot?: number } = {}) {
  let cx = 0, cy = 0;
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  for (const ch of s) {
    const gl = (glyphs as Record<string, { d: string; w: number }>)[ch];
    if (!gl) continue;
    g.save();
    g.translate(cx, cy);
    g.scale(size, size);
    const p = new Path2D(gl.d);
    if (o.out) { g.strokeStyle = o.out; g.lineWidth = o.ow ?? 0.16; g.lineJoin = 'round'; g.stroke(p); }
    g.fillStyle = c;
    g.fill(p);
    g.restore();
    if (o.vertical) cy += size * 1.02; else cx += gl.w * size;
  }
  g.restore();
}
export const disc = (g: G, x: number, y: number, r: number, c: string, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
export function shape(g: G, c: string, pts: number[][]) { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
export function star(g: G, x: number, y: number, r: number, c: string, n = 12, k = 0.7) { shape(g, c, Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); }
export function palm(g: G, x: number, y: number, s: number, c: string) {
  g.fillStyle = c; g.fillRect(x - s * 0.04, y - s, s * 0.09, s);
  for (const a of [-2.9, -2.5, -2, -1.2, -0.6, -0.2]) { g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x + Math.cos(a) * s * 0.4, y - s + Math.sin(a) * s * 0.45, x + Math.cos(a) * s * 0.62, y - s * 0.78 + Math.sin(a) * s * 0.1); g.quadraticCurveTo(x + Math.cos(a) * s * 0.3, y - s + Math.sin(a) * s * 0.22, x, y - s); g.fill(); }
}
export const rings = (g: G, x: number, y: number, r: number, cols: string[]) => cols.forEach((c, i) => disc(g, x, y, r * (1 - i / cols.length), c));

/** Buddy, the cat with headphones, as a big flat face. */
export function buddyFace(g: G, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = C.orange; g.beginPath(); g.moveTo(-58, -10); g.quadraticCurveTo(-60, -50, -54, -74); g.lineTo(-28, -50); g.quadraticCurveTo(0, -60, 28, -50); g.lineTo(54, -74); g.quadraticCurveTo(60, -50, 58, -10); g.bezierCurveTo(56, 52, -56, 52, -58, -10); g.fill();
  g.fillStyle = '#d4500a'; g.beginPath(); g.moveTo(-57, 0); g.bezierCurveTo(-50, 52, 50, 52, 57, 0); g.bezierCurveTo(46, 30, -46, 30, -57, 0); g.fill();
  g.strokeStyle = C.ink; g.lineWidth = 17; g.beginPath(); g.arc(0, -16, 60, Math.PI * 1.04, Math.PI * 1.96); g.stroke();
  g.strokeStyle = C.blue; g.lineWidth = 10; g.stroke();
  for (const k of [-1, 1]) { g.fillStyle = C.ink; g.beginPath(); g.roundRect(k * 62 - 17, -36, 34, 56, 15); g.fill(); g.fillStyle = C.blue; g.beginPath(); g.roundRect(k * 62 - 13, -32, 26, 48, 12); g.fill(); }
  for (const k of [-1, 1]) { disc(g, k * 22, -8, 13, C.white, 16); disc(g, k * 20, -6, 8, C.ink, 11); disc(g, k * 18 - 2, -11, 3, C.white); disc(g, k * 38, 14, 9, C.hot, 5); }
  g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-9, 10); g.quadraticCurveTo(-4, 18, 0, 10); g.quadraticCurveTo(4, 18, 9, 10); g.stroke();
  g.restore();
}

// ------------------------------------------------------------- patterns
export const tiles = () => print(256, 256, (g) => { fill(g, C.yellow); g.strokeStyle = C.ink; g.lineWidth = 7; g.strokeRect(0, 0, 256, 256); });
export const stripes = () => print(512, 512, (g) => { fill(g, C.cyan); g.fillStyle = C.white; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 0, 9, 512); });

/** The swimming-pool pattern: distance to cell borders. */
export const pool = () => print(640, 640, (g, w, h) => {
  const N = 11, jit = (x: number, y: number, k: number) => { const s = Math.sin(((x + N) % N) * 127.1 + ((y + N) % N) * 311.7 + k * 74.7) * 43758.5; return s - Math.floor(s); };
  const id = g.createImageData(w, h), blue = [20, 67, 209], wh = [255, 248, 230], ink = [12, 14, 50];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const u = (px / w) * N, v = (py / h) * N, ix = Math.floor(u), iy = Math.floor(v);
    let a = 9, b = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const d = Math.hypot(ix + dx + 0.15 + jit(ix + dx, iy + dy, 1) * 0.7 - u, iy + dy + 0.15 + jit(ix + dx, iy + dy, 2) * 0.7 - v);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    const e = b - a, c = e < 0.11 ? wh : e < 0.17 ? ink : blue, o = (py * w + px) * 4;
    id.data[o] = c[0]; id.data[o + 1] = c[1]; id.data[o + 2] = c[2]; id.data[o + 3] = 255;
  }
  g.putImageData(id, 0, 0);
});

export const sky = () => print(2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a35c9'); gr.addColorStop(1, '#1f6fe0');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // a big cream thunderhead, left of centre and another far right
  const puff = (cx: number, base: number, s: number, seed: number) => {
    const r = (i: number) => { const x = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return x - Math.floor(x); };
    const blobs = Array.from({ length: 34 }, (_, i) => { const t = r(i) * 2 - 1, up = (1 - t * t) * s * (0.5 + r(i + 50) * 0.75); return [cx + t * s * 1.35, base - up, s * (0.14 + r(i + 99) * 0.14)]; });
    blobs.forEach(([x, y, q]) => disc(g, x, y, q, C.cream));
    g.fillStyle = C.cream; g.beginPath(); g.ellipse(cx, base, s * 1.4, s * 0.62, 0, Math.PI, 0); g.fill();
    g.fillRect(cx - s * 1.4, base - 4, s * 2.8, s * 0.5);
    blobs.slice(0, 16).forEach(([x, y, q]) => disc(g, x + q * 0.35, y + q * 0.5, q * 0.72, '#ffd9a8'));
    blobs.slice(0, 12).forEach(([x, y, q]) => disc(g, x + q * 0.1, y + q * 0.1, q * 0.7, C.cream));
  };
  puff(330, 600, 250, 3); puff(700, 580, 120, 5); puff(1780, 600, 260, 8); puff(1230, 590, 110, 6);
  fill(g, '#1560c9', 0, 560, w, 464);
  [[566, 10, C.white], [592, 7, C.sky], [612, 12, C.white], [650, 22, C.cyan], [700, 10, C.white], [730, 40, C.cyan], [800, 16, C.white], [840, 184, C.cyan]].forEach(([y, hh, c]) => fill(g, c as string, 0, y as number, w, hh as number));
});

/** Turns one of the renders into a screen-print in the room's inks. */
export function poster(img: HTMLImageElement, inks: string[], caption: (g: G, w: number, h: number) => void, w = 960, h = 1200) {
  return print(w, h, (g) => {
    const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k;
    g.filter = 'blur(3px)';
    g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    g.filter = 'none';
    const d = g.getImageData(0, 0, w, h), px = d.data, hist = new Uint32Array(256);
    for (let i = 0; i < px.length; i += 4) hist[Math.round(px[i] * 0.3 + px[i + 1] * 0.55 + px[i + 2] * 0.15)]++;
    const cut: number[] = []; let sum = 0, want = 1; // equal-area tones, so dark renders still read
    for (let v = 0; v < 256; v++) { sum += hist[v]; while (want < inks.length && sum >= (w * h * want) / inks.length) { cut.push(v); want++; } }
    const rgb = inks.map((c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)));
    for (let i = 0; i < px.length; i += 4) { const l = px[i] * 0.3 + px[i + 1] * 0.55 + px[i + 2] * 0.15; let t = 0; while (t < cut.length && l > cut[t]) t++; [px[i], px[i + 1], px[i + 2]] = rgb[t]; }
    g.putImageData(d, 0, 0);
    caption(g, w, h);
  });
}

// ------------------------------------------------------------- covers and labels
export const label = {
  sunburst: () => print(512, 512, (g) => { fill(g, C.white); g.save(); g.beginPath(); g.arc(256, 262, 242, Math.PI, 0); g.closePath(); g.clip(); fill(g, C.cyan); for (let i = 0; i < 9; i++) shape(g, C.yellow, [[256, 262], [256 - Math.cos((i * Math.PI) / 9) * 300, 262 - Math.sin((i * Math.PI) / 9) * 300], [256 - Math.cos(((i + 0.5) * Math.PI) / 9) * 300, 262 - Math.sin(((i + 0.5) * Math.PI) / 9) * 300]]); disc(g, 256, 262, 60, C.white); g.restore(); }),
  can: () => print(1024, 640, (g, w, h) => {
    fill(g, C.pink);
    g.lineWidth = 46;
    for (const ox of [0, 512]) {
      [[C.yellow, 0], [C.blue, 46], [C.hot, 92]].forEach(([c, o]) => { g.strokeStyle = c as string; g.beginPath(); for (let y = -20; y <= h; y += 10) { const x = ox + 60 + (o as number) + Math.sin(y * 0.014) * 46; y < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); });
      type(g, 'SHADER', ox + 320, 250, 84, C.blue, { rot: -0.22, out: C.white, ow: 20 });
      type(g, 'SODA', ox + 336, 350, 104, C.red, { rot: -0.22, out: C.white, ow: 20 });
      jp(g, 'シェーダー', ox + 220, 520, 58, C.ink);
      star(g, ox + 410, 110, 60, C.yellow); type(g, 'NEW', ox + 410, 112, 30, C.red, { rot: -0.2 });
    }
    fill(g, C.silver, 0, 0, w, 16); fill(g, C.silver, 0, h - 16, w, 16);
  }),
  handheld: () => print(1024, 820, (g, w, h) => {
    fill(g, C.white); shape(g, C.yellow, [[0, 0], [w, 0], [w, 60], [0, 110]]); shape(g, C.blue, [[640, 0], [w, 0], [w, 250], [760, 190]]);
    type(g, 'New', 880, 100, 88, C.yellow, { rot: 0.12, font: B });
    jp(g, 'ゲーム', 40, 268, 220, C.red, { out: C.ink, ow: 0.07 });
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(60, 340, 890, 380, 90); g.fill(); g.fillStyle = C.silver; g.beginPath(); g.roundRect(48, 326, 890, 380, 90); g.fill();
    g.fillStyle = C.coal; g.beginPath(); g.roundRect(300, 370, 400, 290, 24); g.fill(); fill(g, C.lime, 330, 396, 340, 238);
    g.fillStyle = C.ink; g.fillRect(120, 486, 130, 44); g.fillRect(163, 443, 44, 130);
    disc(g, 790, 540, 40, C.red); disc(g, 870, 470, 40, C.red);
    buddyFace(g, 500, 534, 1.5);
    star(g, 900, 350, 96, C.orange, 14, 0.68); type(g, 'LVL', 900, 332, 44, C.ink); type(g, 'UP!', 900, 374, 44, C.ink);
    shape(g, C.green, [[0, 748], [w, 730], [w, h], [0, h]]); type(g, 'SKILL TREE INSIDE', 512, 782, 50, C.white);
  }),
  bottle: () => print(1024, 400, (g, w, h) => { fill(g, C.white); for (const o of [0, 512]) { shape(g, C.red, [[o, 260], [o + 512, 170], [o + 512, 330], [o, 400]]); shape(g, C.orange, [[o, 340], [o + 512, 250], [o + 512, 400], [o, 400]]); type(g, 'BUG', o + 170, 96, 92, C.forest, { out: C.ink, ow: 14, rot: -0.1 }); type(g, 'FREE', o + 270, 172, 96, C.green, { out: C.ink, ow: 14, rot: -0.1 }); jp(g, 'ソーダ', o + 300, 350, 60, C.white); } fill(g, C.ink, 0, 0, w, 8); fill(g, C.ink, 0, h - 8, w, 8); }),
  mag: () => print(820, 1060, (g, w, h) => {
    fill(g, C.sky); rings(g, 410, 640, 620, [C.sky, C.white, C.sky, C.pink, C.white, C.yellow]);
    fill(g, C.white, 0, 0, w, 40);
    type(g, 'PLAYER', 410, 150, 188, C.red, { out: C.ink, ow: 26, max: 780 });
    type(g, 'ONE', 640, 296, 120, C.yellow, { out: C.ink, ow: 24, rot: -0.1 });
    buddyFace(g, 400, 640, 4.3);
    g.fillStyle = C.yellow; g.beginPath(); g.ellipse(170, 340, 150, 60, -0.08, 0, 7); g.fill(); type(g, 'Meet the dev', 170, 342, 42, C.ink, { font: B, rot: -0.08 });
    shape(g, C.hot, [[0, 890], [w, 850], [w, h], [0, h]]);
    type(g, 'NABASKAR', 40, 946, 92, C.white, { align: 'left', max: 600 });
    type(g, 'games, shaders, tools', 42, 1014, 42, C.ink, { align: 'left', font: B });
    g.fillStyle = C.white; g.fillRect(660, 900, 130, 130); g.fillStyle = C.ink; for (let i = 0; i < 17; i++) g.fillRect(672 + i * 6.4, 912, i % 3 ? 2 : 4, 106);
  }),
  drum: () => print(1024, 780, (g, w, h) => {
    fill(g, '#ece0c4'); g.fillStyle = '#b9aea0'; g.beginPath(); g.roundRect(476, 130, 520, 620, 16); g.fill();
    jp(g, 'ステレオ', 560, 96, 70, C.red); type(g, 'NB-16 DRUMS', 736, 162, 24, C.ink, { font: B });
    for (let i = 0; i < 7; i++) fill(g, C.ink, 846, 40 + i * 11, 150, 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { fill(g, C.ink, 52 + c * 118, 292 + r * 44, 92, 24); fill(g, c === 2 ? C.orange : C.blue, 48 + c * 118, 286 + r * 44, 92, 24); }
    type(g, 'DATA', 232, 440, 22, C.ink, { font: B });
    [[C.orange, 48, 168], [C.blue, 236, 76], [C.silver, 330, 76]].forEach(([c, x, ww]) => { fill(g, C.ink, (x as number) + 4, 704, ww as number, 46); fill(g, c as string, x as number, 698, ww as number, 46); });
    g.strokeStyle = '#c4b596'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  }),
  lcd: () => print(512, 160, (g) => fill(g, C.green)),
  cd: () => print(512, 512, (g) => { disc(g, 256, 256, 250, C.white); disc(g, 256, 256, 226, C.lime); disc(g, 256, 256, 150, C.white); jp(g, '音楽', 178, 216, 78, C.forest); g.fillStyle = C.ink; g.beginPath(); g.roundRect(150, 246, 212, 92, 12); g.fill(); g.fillStyle = '#c8d8a8'; g.beginPath(); g.roundRect(160, 256, 192, 72, 8); g.fill(); type(g, 'NEXT >>', 256, 293, 40, C.ink, { font: B }); }),
  spine: (name: string, bg: string, fg: string, top: string, word: string) => print(128, 800, (g, w, h) => {
    fill(g, bg); fill(g, top, 0, 0, w, 120); fill(g, C.white, 0, 120, w, 8); jp(g, word, 30, 84, word.length > 1 ? 36 : 64, C.white);
    g.save(); g.translate(64, 392); g.rotate(Math.PI / 2); g.font = `74px ${D}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(name, 0, 4, 470); g.restore();
    disc(g, 64, 716, 42, fg); star(g, 64, 716, 30, bg, 8, 0.5);
    fill(g, C.ink, 0, 0, 4, h); fill(g, C.ink, w - 4, 0, 4, h);
  }),
  badge16: () => print(512, 220, (g, w, h) => { shape(g, C.yellow, [[0, 0], [w, 0], [460, h], [52, h]]); shape(g, '#7a0d12', [[14, 10], [w - 14, 10], [450, h - 10], [62, h - 10]]); type(g, '16-BIT', 256, 108, 96, C.yellow); }),
  consoleTop: () => print(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 256); g.rotate(-Math.PI / 2); jp(g, 'ステレオ', -230, 30, 118, '#8e0c14'); g.restore(); }),
  cart: (img: HTMLImageElement | null, name: string) => print(512, 380, (g, w, h) => { fill(g, C.sky); if (img) { const k = Math.max(w / img.width, h / img.height); g.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k); } fill(g, C.yellow, 0, h - 84, w, 84); type(g, name, w / 2, h - 40, 52, C.ink, { max: w - 30 }); g.strokeStyle = C.white; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); }),
  game: (img: HTMLImageElement | null, name: string, c: string) => print(720, 960, (g, w, h) => {
    fill(g, c); if (img) { const k = Math.max((w - 80) / img.width, 600 / img.height); g.save(); g.beginPath(); g.rect(40, 200, w - 80, 600); g.clip(); g.drawImage(img, 40 + (w - 80 - img.width * k) / 2, 200 + (600 - img.height * k) / 2, img.width * k, img.height * k); g.restore(); }
    g.strokeStyle = C.ink; g.lineWidth = 8; g.strokeRect(40, 200, w - 80, 600);
    type(g, name, w / 2, 110, 110, C.white, { out: C.ink, ow: 26, max: w - 70 });
    jp(g, '遊べ！', 46, 915, 96, C.white, { out: C.ink }); star(g, 590, 830, 96, C.red, 14); type(g, 'PLAY', 590, 832, 48, C.white);
    g.strokeStyle = C.white; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  }),
  photo: (img: HTMLImageElement | null) => print(512, 600, (g) => { fill(g, C.white); if (img) { const k = Math.max(456 / img.width, 456 / img.height); g.save(); g.beginPath(); g.rect(28, 28, 456, 456); g.clip(); g.filter = 'brightness(1.5) saturate(1.3)'; g.drawImage(img, 256 - (img.width * k) / 2, 256 - (img.height * k) / 2, img.width * k, img.height * k); g.restore(); } type(g, 'alone, mostly', 256, 542, 52, C.ink, { font: '"Gochi Hand"' }); }),
  phone: () => print(300, 700, (g) => { g.fillStyle = C.ink; g.beginPath(); g.roundRect(40, 60, 220, 170, 16); g.fill(); fill(g, C.lime, 56, 76, 188, 138); type(g, 'CALL', 150, 122, 44, C.ink, { font: B }); type(g, 'ME?', 150, 170, 44, C.ink, { font: B }); '123456789*0#'.split('').forEach((k, i) => { const x = 50 + (i % 3) * 72, y = 270 + Math.floor(i / 3) * 84; g.fillStyle = C.ink; g.beginPath(); g.roundRect(x + 4, y + 5, 56, 56, 14); g.fill(); g.fillStyle = i === 9 ? C.red : C.white; g.beginPath(); g.roundRect(x, y, 56, 56, 14); g.fill(); type(g, k, x + 28, y + 30, 32, C.ink, { font: B }); }); jp(g, '電話', 100, 668, 50, C.white); }),
  floppy: () => print(512, 512, (g) => { fill(g, C.violet); fill(g, C.silver, 130, 0, 250, 170); fill(g, C.ink, 290, 22, 56, 126); fill(g, C.white, 64, 236, 384, 276); fill(g, C.red, 64, 236, 384, 46); type(g, 'RESUME', 256, 360, 84, C.ink); type(g, 'final FINAL v3', 256, 440, 44, C.ink, { font: '"Gochi Hand"' }); }),
  tama: () => print(256, 256, (g) => { g.fillStyle = C.yellow; g.beginPath(); g.roundRect(4, 4, 248, 248, 60); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.roundRect(28, 28, 200, 200, 30); g.fill(); g.fillStyle = '#c8d8a8'; g.beginPath(); g.roundRect(40, 40, 176, 176, 22); g.fill(); g.fillStyle = C.ink; [[88, 88, 80, 72], [72, 104, 112, 48], [88, 72, 16, 16], [152, 72, 16, 16]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h)); g.fillStyle = '#c8d8a8'; g.fillRect(104, 108, 14, 16); g.fillRect(140, 108, 14, 16); }),
  eye: () => print(1024, 512, (g) => { fill(g, C.pink); const x = 512, y = 256; g.fillStyle = C.ink; g.beginPath(); g.ellipse(x, y, 138, 108, 0, 0, 7); g.fill(); g.fillStyle = C.white; g.beginPath(); g.ellipse(x, y + 6, 126, 92, 0, 0, 7); g.fill(); disc(g, x, y + 10, 70, C.cyan); disc(g, x, y + 10, 44, C.ink); disc(g, x - 24, y - 20, 20, C.white); g.fillStyle = C.hot; g.beginPath(); g.ellipse(x, y - 60, 150, 62, 0, Math.PI, 0); g.fill(); g.fillRect(x - 150, y - 62, 300, 26); fill(g, C.ink, x - 146, y - 40, 292, 12); }),
  mug: () => print(1024, 400, (g) => { fill(g, C.white); for (const o of [0, 512]) { type(g, 'चाय', o + 256, 210, 220, C.blue, { font: 'Modak' }); } fill(g, C.red, 0, 0, 1024, 26); fill(g, C.red, 0, 374, 1024, 26); }),
  vcr: () => print(512, 96, (g) => fill(g, '#071512')),
  tag: (a: string, b: string) => print(512, 200, (g, w, h) => { fill(g, C.red); fill(g, C.white, 12, 12, w - 24, h - 24); type(g, a, w / 2, 82, 84, C.red, { max: w - 60 }); fill(g, C.blue, 12, 134, w - 24, 54); type(g, b, w / 2, 163, 36, C.white, { font: B }); }),
};
