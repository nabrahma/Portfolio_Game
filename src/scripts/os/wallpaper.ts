// The wallpaper: a topographic tunnel in one fragment shader, plus a paint layer on top.
import { gsap } from 'gsap';
import { audio } from '../audio/engine';

const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform float t, swirl, pulse; uniform vec2 m; uniform vec3 base;
out vec4 o;
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * res) / res.y - vec2(.1, .06);
  vec2 d = p - m;
  // The pointer drags the contours around with it.
  float g = exp(-dot(d, d) * 9.);
  float an = g * swirl;
  p = m + mat2(cos(an), -sin(an), sin(an), cos(an)) * d * (1. - .28 * g);
  float r = length(p) + 1e-4, a = atan(p.y, p.x), l = log(r);
  float k = r * (1. + .2 * sin(3. * a + .6 + .6 * l) + .07 * sin(5. * a - 1.2 * l) + .05 * sin(2. * a + 1.));
  float v = log(k + .012) * 5.6 - t * .07 - pulse * .08;
  float w = fwidth(v);
  float e = abs(fract(v) - .5);
  float line = smoothstep(.5 - w * 1.7, .5 - w * .6, e) * smoothstep(.7, .2, w);
  float band = mod(floor(v), 2.);
  vec3 c = base * (1. - .07 * band) * (1. + .06 * p.y);
  c = mix(c, dot(base, vec3(.33)) < .25 ? base * 2.1 : base * .4, line);
  o = vec4(c, 1.);
}`;
const VERT = `#version 300 es
void main() { vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0, 1); }`;

const rgb = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return { r, g, b }; };

export function initWallpaper() {
  const cv = document.getElementById('wallpaper') as HTMLCanvasElement;
  const state = { mx: 0, my: 0, swirl: 0.9, pulse: 0, c: rgb('#242323') };
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  cv.style.background = '#242323';
  initPaint(state, cv);
  if (!gl) return;

  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr);
  const u = Object.fromEntries(['res', 't', 'swirl', 'pulse', 'm', 'base'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = () => {
    const k = Math.min(devicePixelRatio, 1.5);
    cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k);
    gl.viewport(0, 0, cv.width, cv.height);
  };
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => gsap.to(state, { mx: (e.clientX - innerWidth / 2) / innerHeight, my: -(e.clientY - innerHeight / 2) / innerHeight, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }));
  audio.onBeat(() => gsap.fromTo(state, { pulse: 0 }, { pulse: 1, duration: 0.9, ease: 'power3.out', overwrite: 'auto', onComplete: () => { base += 0.08 / 0.07 * 1.0; state.pulse = 0; } }));

  const scr = document.getElementById('screen')!, showing = () => document.body.classList.contains('inside') || Number(scr.style.getPropertyValue('--in')) > 0.1;
  let base = 0, frame = 0;
  gsap.ticker.add((time) => {
    if (document.hidden || (frame++ & 1) || !showing()) return; // 30 fps is plenty for a wallpaper, and 0 is plenty while it's hidden
    gl.uniform2f(u.res, cv.width, cv.height);
    gl.uniform1f(u.t, still ? 4 : time + base);
    gl.uniform1f(u.swirl, state.swirl);
    gl.uniform1f(u.pulse, state.pulse);
    gl.uniform2f(u.m, state.mx, state.my);
    gl.uniform3f(u.base, state.c.r, state.c.g, state.c.b);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
}

function initPaint(state: { swirl: number; c: { r: number; g: number; b: number } }, wall: HTMLCanvasElement) {
  const cv = document.getElementById('paint') as HTMLCanvasElement, g = cv.getContext('2d', { willReadFrequently: true })!;
  let tool = 'move', color = '#242323', last: [number, number] | null = null, box: HTMLElement | null = null, from = [0, 0];
  document.body.dataset.tool = tool;
  const size = () => {
    const keep = cv.width ? g.getImageData(0, 0, cv.width, cv.height) : null;
    cv.width = innerWidth; cv.height = innerHeight;
    if (keep) g.putImageData(keep, 0, 0);
  };
  size();
  addEventListener('resize', size);

  const stamps = [star, smile, heart, bolt];
  let si = 0;
  cv.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const { clientX: x, clientY: y } = e;
    last = [x, y];
    if (tool !== 'move') cv.setPointerCapture(e.pointerId);
    if (tool === 'fill') { gsap.to(state.c, { ...rgb(color), duration: 0.7 }); wall.style.background = color; audio.tone(300, 0.4, 'sine', 0.3, 2); }
    if (tool === 'swirl') { gsap.to(state, { swirl: 7, duration: 0.8, ease: 'power3.out' }); audio.tone(200, 0.5, 'triangle', 0.2, 2.6); }
    if (tool === 'stamp') { g.save(); g.translate(x, y); g.rotate(Math.random() - 0.5); stamps[si++ % stamps.length](g, color); g.restore(); audio.sfx.thud(); audio.pluck(si); }
    if (tool === 'brush' || tool === 'eraser') { dot(x, y, x, y); audio.sfx.tick(); }
    if (tool === 'move' && e.pointerType === 'mouse') {
      from = [x, y];
      box = document.createElement('div');
      box.style.cssText = 'position:absolute;z-index:9;border:2px dashed #e3e0db;background:rgb(233 229 213/.12);pointer-events:none';
      cv.parentElement!.append(box);
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (box) Object.assign(box.style, { left: `${Math.min(from[0], e.clientX)}px`, top: `${Math.min(from[1], e.clientY)}px`, width: `${Math.abs(e.clientX - from[0])}px`, height: `${Math.abs(e.clientY - from[1])}px` });
    if (!last || (tool !== 'brush' && tool !== 'eraser')) return;
    dot(last[0], last[1], e.clientX, e.clientY);
    last = [e.clientX, e.clientY];
  });
  const up = () => { last = null; box?.remove(); box = null; if (tool === 'swirl') gsap.to(state, { swirl: 0.9, duration: 2.2, ease: 'elastic.out(1, 0.4)' }); };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);

  function dot(x0: number, y0: number, x1: number, y1: number) {
    g.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    g.lineCap = 'round';
    for (const [w, c] of tool === 'eraser' ? [[60, '#000']] : [[22, '#0d0c0c'], [16, color]] as [number, string][]) {
      g.lineWidth = w as number; g.strokeStyle = c as string;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }

  const pal = document.getElementById('palette')!;
  pal.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-tool], [data-swatch]');
    if (!t) return;
    audio.sfx.click();
    const group = t.dataset.tool ? '[data-tool]' : '[data-swatch]';
    pal.querySelectorAll(group).forEach((b) => b.classList.toggle('on', b === t));
    if (t.dataset.tool) { tool = t.dataset.tool; document.body.dataset.tool = tool; } else color = t.dataset.swatch!;
  });
}

type G = CanvasRenderingContext2D;
function shape(g: G, c: string, path: () => void) {
  g.lineJoin = 'round';
  g.save(); g.translate(5, 5); g.beginPath(); path(); g.fillStyle = '#0d0c0c'; g.fill(); g.restore();
  g.beginPath(); path(); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0d0c0c'; g.stroke();
}
function star(g: G, c: string) { shape(g, c, () => { for (let i = 0; i < 24; i++) { const r = i % 2 ? 30 : 46, a = (i / 24) * 6.283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }); }
function smile(g: G, c: string) { shape(g, c, () => g.arc(0, 0, 36, 0, 7)); g.fillStyle = '#0d0c0c'; g.fillRect(-14, -14, 7, 16); g.fillRect(8, -14, 7, 16); g.beginPath(); g.arc(0, 4, 18, 0.3, 2.84); g.lineWidth = 5; g.stroke(); }
function heart(g: G, c: string) { shape(g, c, () => { g.moveTo(0, 36); g.bezierCurveTo(-60, -6, -34, -50, 0, -18); g.bezierCurveTo(34, -50, 60, -6, 0, 36); }); }
function bolt(g: G, c: string) { shape(g, c, () => { g.moveTo(8, -46); g.lineTo(-28, 8); g.lineTo(-4, 8); g.lineTo(-10, 46); g.lineTo(28, -10); g.lineTo(4, -10); g.closePath(); }); }
