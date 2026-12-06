// The print shop: every label and cover in the room, drawn on canvas in black, grey and red.
import * as THREE from 'three';
import { C } from './kit';

export type G = CanvasRenderingContext2D;
const D = '"Archivo Black", sans-serif', B = '"Bricolage Grotesque Variable", sans-serif';

export const loadFonts = () => Promise.all([document.fonts.load(`40px ${D}`, 'NBSK'), document.fonts.load(`700 40px ${B}`, 'abc'), document.fonts.load('40px Modak', 'चाय')]).catch(() => {});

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
  /** One of the renders, framed with a mat. Barely touched: they already are this mood. */
  framed: (img: HTMLImageElement | null, name: string) => print(1000, 1250, (g, w, h) => { fill(g, C.white); cover(g, img, 64, 64, w - 128, h - 236, 'saturate(0.2) brightness(1.75) contrast(1.04)'); type(g, name, 64, h - 92, 50, C.ink, { align: 'left' }); type(g, 'N. Brahma', w - 64, h - 92, 42, C.grey, { align: 'right', font: B }); }),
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
