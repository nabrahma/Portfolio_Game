// Three tiny games for the Arcade window. Each one is a plain object: reset, step, draw, and what input does.
import { gsap } from 'gsap';
import { frogHead, frogUrl } from '@/art/frog';
import { audio } from '../audio/engine';
import { registerApp } from '../os/wm';
import { toast } from '../ui';

const W = 480, H = 320, INK = '#0d0c0c', PAPER = '#efece7', RED = '#d4231d', GREY = '#6d6a68', FROG = '#6d8f5c', BLUE = '#1f3f7a', GARNET = '#8f1238';
type G = CanvasRenderingContext2D;
interface Mini { how: string; score: number; over: boolean; reset(): void; step(dt: number): void; draw(g: G): void; press?(x: number, y: number): void; move?(x: number, y: number): void; key?(k: string, down: boolean): void; swipe?(dx: number, dy: number): void }

const frog = new Image();
frog.src = frogUrl(frogHead, '0 24 242 182', 242, 182);
const dot = (g: G, x: number, y: number, r: number, c: string, line = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
const write = (g: G, s: string, x: number, y: number, size: number, c: string, align: CanvasTextAlign = 'center') => { g.font = `${size}px "Archivo Black", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
/** The same dot screen as the room, heavier towards the bottom. */
const screen = (g: G, c: string) => { for (let j = 0; j <= H / 9; j++) for (let i = 0; i <= W / 18; i++) { const r = ((j * 9) / H) * 4.2; if (r > 0.6) dot(g, i * 18 + (j % 2) * 9, j * 9, r, c); } };

// ------------------------------------------------------------- keepy-uppy
function keepy(): Mini {
  let x = 0, y = 0, vx = 0, vy = 0, spin = 0, flash = 0, going = false;
  const R = 30;
  const kick = (dx: number) => { going = true; vy = -430 - Math.min(90, m.score * 4); vx = vx * 0.35 + dx; m.score++; flash = 1; audio.sfx.thud(); if (m.score % 10 === 0) audio.crowd(1.6, 0.2); };
  const m: Mini = {
    how: 'Click the ball to kick it. Space works too. Don’t let it drop.', score: 0, over: false,
    reset() { x = W / 2; y = 190; vx = 0; vy = 0; spin = 0; going = false; m.score = 0; m.over = false; },
    step(dt) {
      flash = Math.max(0, flash - dt * 4);
      if (!going) { y = 190 + Math.sin(performance.now() / 400) * 4; return; }
      vy += (760 + m.score * 14) * dt;
      x += vx * dt; y += vy * dt; spin += vx * dt * 0.02;
      if (x < R || x > W - R) { x = Math.min(W - R, Math.max(R, x)); vx *= -0.8; audio.tone(160, 0.06, 'sine', 0.1); }
      if (y > H + R) m.over = true;
    },
    press(px, py) { const d = Math.hypot(px - x, py - y); if (d < R + 24) kick((x - px) * 7 + (Math.random() - 0.5) * 50); },
    key(k, down) { if (down && k === ' ' && (y > 100 || !going)) kick((Math.random() - 0.5) * 260); },
    draw(g) {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#262424' : '#2d2b2b'; g.fillRect((i * W) / 8, 0, W / 8, H); }
      screen(g, '#1b1a1a');
      g.strokeStyle = '#3b3939'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, H, 96, Math.PI, 0); g.stroke();
      write(g, String(m.score), W / 2, 120, 130, '#3b3939');
      const sh = Math.max(0.25, 1 - (H - y) / H); g.fillStyle = INK; g.beginPath(); g.ellipse(x, H - 12, R * sh, 7 * sh, 0, 0, 7); g.fill();
      g.save(); g.translate(x, y); g.rotate(spin); dot(g, 0, 0, R + flash * 3, PAPER, 4); dot(g, 0, 0, 10, GARNET);
      for (let i = 0; i < 5; i++) { g.save(); g.rotate((i * 6.283) / 5); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(10, 0); g.lineTo(20, 0); g.stroke(); g.beginPath(); g.arc(0, 0, R - 2, -0.28, 0.28); g.lineTo(19, 0); g.closePath(); g.fillStyle = i % 2 ? BLUE : GARNET; g.fill(); g.restore(); }
      g.restore();
      
    },
  };
  return m;
}

// ------------------------------------------------------------- snake, but a frog
function snake(): Mini {
  const C = 20, NX = W / C, NY = H / C;
  let body: [number, number][] = [], dir: [number, number] = [1, 0], queue: [number, number][] = [], fly: [number, number] = [0, 0], clock = 0;
  const drop = () => { do fly = [Math.floor(Math.random() * NX), Math.floor(Math.random() * NY)]; while (body.some(([a, b]) => a === fly[0] && b === fly[1])); };
  const turn = (x: number, y: number) => { const [lx, ly] = queue[queue.length - 1] ?? dir; if ((x && lx) || (y && ly) || queue.length > 2) return; queue.push([x, y]); };
  const keys: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const m: Mini = {
    how: 'Arrow keys or WASD. On a phone, swipe. Eat flies, not yourself.', score: 0, over: false,
    reset() { body = [[6, 8], [5, 8], [4, 8]]; dir = [1, 0]; queue = []; clock = 0; m.score = 0; m.over = false; drop(); },
    step(dt) {
      clock += dt;
      const beat = Math.max(0.062, 0.135 - m.score * 0.003);
      if (clock < beat) return;
      clock -= beat;
      dir = queue.shift() ?? dir;
      const head: [number, number] = [(body[0][0] + dir[0] + NX) % NX, (body[0][1] + dir[1] + NY) % NY];
      if (body.some(([a, b], i) => i < body.length - 1 && a === head[0] && b === head[1])) { m.over = true; return; }
      body.unshift(head);
      if (head[0] === fly[0] && head[1] === fly[1]) { m.score++; drop(); audio.pluck(m.score); } else body.pop();
    },
    key(k, down) { const d = keys[k] ?? keys[k.toLowerCase()]; if (down && d) turn(...d); },
    swipe(dx, dy) { if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy)); },
    draw(g) {
      g.fillStyle = '#b4b1ad'; g.fillRect(0, 0, W, H);
      screen(g, '#a09d99');
      const fx = fly[0] * C + 10, fy = fly[1] * C + 10, buzz = Math.sin(performance.now() / 60) * 2;
      dot(g, fx - 5, fy - 5 + buzz, 5, PAPER, 2); dot(g, fx + 5, fy - 5 - buzz, 5, PAPER, 2); dot(g, fx, fy, 5, INK);
      body.slice(1).forEach(([x, y], i) => dot(g, x * C + 10, y * C + 10, Math.max(6, 9.5 - i * 0.1), i % 4 === 3 ? RED : FROG, 2.5));
      const [x, y] = body[0];
      if (frog.complete) g.drawImage(frog, x * C - 10, y * C - 5, 40, 30);
    },
  };
  return m;
}

// ------------------------------------------------------------- breakout, with a backlog
function smash(): Mini {
  const COLS = 8, BW = 54, BH = 20, names = ['BUG', 'TODO', 'NULL', 'LAG', 'CLIP', '404', 'WIP', 'NaN'];
  let bricks: { x: number; y: number; c: string; n: string; on: boolean }[] = [], px = W / 2, bx = 0, by = 0, vx = 0, vy = 0, lives = 3, stuck = true, level = 1, held = 0;
  const PW = 78, wall = () => { bricks = []; for (let r = 0; r < 5; r++) for (let c = 0; c < COLS; c++) bricks.push({ x: 10 + c * 58, y: 34 + r * 25, c: ['#d4231d', '#8a1512', '#8f8c89', '#6d6a68', '#4a4747'][r], n: names[(r * 3 + c) % names.length], on: true }); };
  const serve = () => { stuck = true; by = H - 40; };
  const launch = () => { if (!stuck) return; stuck = false; const s = 230 + level * 35; vx = (Math.random() - 0.5) * s; vy = -s; };
  const m: Mini = {
    how: 'Move with the mouse, a finger or the arrow keys. Click or press space to launch.', score: 0, over: false,
    reset() { lives = 3; level = 1; m.score = 0; m.over = false; px = W / 2; held = 0; wall(); serve(); },
    step(dt) {
      px = Math.min(W - PW / 2, Math.max(PW / 2, px + held * 420 * dt));
      if (stuck) { bx = px; by = H - 38; return; }
      bx += vx * dt; by += vy * dt;
      if (bx < 8 || bx > W - 8) { vx = Math.abs(vx) * (bx < 8 ? 1 : -1); bx = Math.min(W - 8, Math.max(8, bx)); }
      if (by < 8) { vy = Math.abs(vy); by = 8; }
      if (vy > 0 && by > H - 36 && by < H - 18 && Math.abs(bx - px) < PW / 2 + 8) { const s = Math.hypot(vx, vy) * 1.012, a = ((bx - px) / (PW / 2)) * 1.05; vx = Math.sin(a) * s; vy = -Math.cos(a) * s; audio.tone(220, 0.05, 'triangle', 0.14); }
      const b = bricks.find((k) => k.on && bx > k.x - 7 && bx < k.x + BW + 7 && by > k.y - 7 && by < k.y + BH + 7);
      if (b) { b.on = false; m.score++; if (bx < b.x || bx > b.x + BW) vx *= -1; else vy *= -1; audio.pluck(m.score); if (bricks.every((k) => !k.on)) { level++; wall(); serve(); audio.sfx.win(); } }
      if (by > H + 12) { lives--; audio.sfx.close(); if (lives) serve(); else m.over = true; }
    },
    press() { launch(); },
    move(x) { px = x; },
    key(k, down) { const d = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[k]; if (d) held = down ? d : 0; if (down && k === ' ') launch(); },
    draw(g) {
      g.fillStyle = '#1b1a1a'; g.fillRect(0, 0, W, H);
      screen(g, '#242323');
      for (const b of bricks) if (b.on) { g.fillStyle = INK; g.fillRect(b.x + 3, b.y + 3, BW, BH); g.fillStyle = b.c; g.fillRect(b.x, b.y, BW, BH); write(g, b.n, b.x + BW / 2, b.y + BH / 2 + 1, 11, PAPER); }
      g.fillStyle = PAPER; g.fillRect(px - PW / 2, H - 28, PW, 11); g.fillStyle = RED; g.fillRect(px - 12, H - 28, 24, 11);
      dot(g, bx, by, 8, PAPER, 3);
      for (let i = 0; i < lives; i++) dot(g, 18 + i * 18, 17, 6, RED);
      write(g, `level ${level}`, W - 12, 17, 13, GREY, 'right');
    },
  };
  return m;
}

export function initArcade() {
  const root = document.getElementById('arcade')!, cv = root.querySelector('canvas')!, g = cv.getContext('2d')!, pick = [...root.querySelectorAll<HTMLButtonElement>('[data-mini]')];
  const scoreEl = root.querySelector('[data-score]')!, bestEl = root.querySelector('[data-best]')!, howEl = root.querySelector('[data-how]')!, win = document.getElementById('win-arcade')!;
  const minis: Record<string, Mini> = { keepy: keepy(), snake: snake(), smash: smash() };
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  let id = 'keepy', m = minis.keepy, state: 'ready' | 'play' | 'over' = 'ready', live = false, best = 0, ended = 0;

  const choose = (n: string) => {
    id = n; m = minis[n]; m.reset(); state = 'ready';
    best = Number(localStorage.getItem(`nb-best-${n}`) ?? 0);
    pick.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mini === n)));
    howEl.textContent = m.how;
  };
  const start = () => { if (performance.now() - ended < 500) return; m.reset(); state = 'play'; };
  const finish = () => {
    state = 'over';
    ended = performance.now();
    audio.sfx.close();
    if (m.score > best) { best = m.score; localStorage.setItem(`nb-best-${id}`, String(best)); if (best >= 10) toast('New high score', `${best} at ${pick.find((b) => b.dataset.mini === id)!.textContent!.trim()}.`); }
  };
  pick.forEach((b) => b.addEventListener('click', () => { choose(b.dataset.mini!); b.blur(); }));

  // The picture sits centred inside the canvas box, so allow for the empty bars around it.
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(), c = getComputedStyle(cv), k = Math.min((r.width - 2 * parseFloat(c.paddingLeft)) / W, (r.height - 2 * parseFloat(c.paddingTop)) / H); return [(e.clientX - r.left - r.width / 2) / k + W / 2, (e.clientY - r.top - r.height / 2) / k + H / 2] as const; };
  let down: [number, number] | null = null;
  cv.addEventListener('pointerdown', (e) => { const p = at(e); down = [...p]; if (state !== 'play') { start(); m.move?.(...p); } else m.press?.(...p); });
  cv.addEventListener('pointermove', (e) => {
    const p = at(e);
    m.move?.(...p);
    if (down && m.swipe && Math.hypot(p[0] - down[0], p[1] - down[1]) > 24) { m.swipe(p[0] - down[0], p[1] - down[1]); down = [...p]; }
  });
  addEventListener('pointerup', () => { down = null; });
  const key = (e: KeyboardEvent, on: boolean) => {
    if (!live || !win.classList.contains('top') || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('button, a, input, textarea')) return;
    if (/^(Arrow|\s$)/.test(e.key)) e.preventDefault();
    if (on && state !== 'play' && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) start(); return; }
    if (state === 'play' && !(on && e.repeat)) m.key?.(e.key, on);
  };
  addEventListener('keydown', (e) => key(e, true));
  addEventListener('keyup', (e) => key(e, false));

  gsap.ticker.add((_t, ms) => {
    if (!live || document.hidden) return;
    if (state === 'play') { m.step(Math.min(0.033, ms / 1000)); if (m.over) finish(); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.draw(g);
    if (state !== 'play') {
      g.fillStyle = 'rgb(13 12 12 / .84)'; g.fillRect(0, 0, W, H);
      if (frog.complete) g.drawImage(frog, W / 2 - 48, 62, 96, 72);
      write(g, state === 'over' ? `${m.score}` : pick.find((b) => b.dataset.mini === id)!.textContent!.trim(), W / 2, 176, 40, PAPER);
      write(g, state === 'over' ? 'click or press space to try again' : 'click or press space to start', W / 2, 222, 15, '#b4b1ad');
    }
    scoreEl.textContent = String(m.score);
    bestEl.textContent = String(Math.max(best, m.score));
  });
  choose('keepy');
  registerApp('arcade', { start: () => { live = true; }, stop: () => { live = false; state = 'ready'; } });
}
