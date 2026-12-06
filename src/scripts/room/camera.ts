// The camera. Scroll progress p (0 to 1) flies from the framed poster, through the room, into the monitor.
//
// Layers are flat SVGs at different distances. For a camera that has moved forward by c,
// a layer at distance d grows by d / (d - c), which is all the perspective this needs.
import { gsap } from 'gsap';
import { SCREEN, STAGE } from '@/art/lib';

const MON = 1000; // distance of the monitor glass
export const DOCK = 0.86; // past this the desktop fills the window and takes input

interface L { el: HTMLElement; d: number; x: number; y: number; px: number; py: number; shown: boolean }
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createCamera(onDock: (inside: boolean) => void) {
  const scene = $('scene'), head = $('p-head'), foot = $('p-foot'), burst = $('burst'), secrets = $('secrets'), screen = $('screen'), os = $('os'), stage = $('stage');
  const layers: L[] = [...document.querySelectorAll<HTMLElement>('.layer')].map((el) => {
    const [x, y] = el.dataset.box!.split(',').map(Number);
    const [px, py] = (el.dataset.portrait ?? '0,0').split(',').map(Number);
    return { el, d: Number(el.dataset.d), x, y, px, py, shown: true };
  });

  let vw = 0, vh = 0, portrait = false, headH = 52, footH = 178, pad = 28;
  let p = 0, inside = false, dirty = true;
  const mouse = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function measure() {
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    portrait = vw < vh * 0.9;
    pad = vw < 640 ? 12 : 28;
    footH = Math.round(portrait ? 186 : clamp(vh * 0.185, 120, 210));
    document.documentElement.style.setProperty('--foot', `${footH}px`);
    os.style.width = `${vw}px`;
    os.style.height = `${vh}px`;
    dirty = true;
  }

  /** Stage scale that fills a frame. The art bleeds past its edges, so wide frames show more desk, not less. */
  const fit = (w: number, h: number) => (portrait ? Math.max(w / 1400, h / 1900) : Math.max(w / 2220, h / 1030));

  function draw() {
    // 1. the frame opens up to the full window
    const f = inOut(clamp(p / 0.3));
    const fl = lerp(pad, 0, f), ft = lerp(headH, 0, f), fr = lerp(vw - pad, vw, f), fb = lerp(vh - footH, vh, f);
    const fw = fr - fl, fh = fb - ft, cx = (fl + fr) / 2, cy = (ft + fb) / 2;
    scene.style.clipPath = f >= 1 ? 'none' : `inset(${ft}px ${vw - fr}px ${vh - fb}px ${fl}px)`;
    head.style.transform = `translateY(${-f * 110}%)`;
    foot.style.transform = `translateY(${f * 110}%)`;
    burst.style.transform = `translateY(${f * 150}%) rotate(${f * 120}deg)`;
    secrets.style.transform = `translateY(${-f * 200}%)`;

    // 2. dolly towards the glass
    const s = fit(fw, fh);
    const restY = portrait ? 430 : 536;
    const t = inOut(clamp((p - 0.06) / (DOCK - 0.06)));
    const kEnd = (Math.max(vw / SCREEN.w, vh / SCREEN.h) * 1.004) / fit(vw, vh);
    const c = MON * (1 - 1 / Math.pow(kEnd, t));
    const calm = 1 - t;
    const panX = eased.x * 34 * calm;
    const panY = (SCREEN.y + SCREEN.h / 2 - restY) * inOut(clamp(t * 1.3)) + eased.y * 18 * calm;

    const docked = p >= DOCK;
    stage.style.visibility = docked ? 'hidden' : 'visible';
    if (!docked) for (const l of layers) {
      const gap = l.d - c, show = gap > 60;
      if (show !== l.shown) { l.el.style.visibility = show ? '' : 'hidden'; l.shown = show; }
      if (!show) continue;
      const a = (s * l.d) / gap, par = MON / l.d;
      const x = portrait ? l.x + l.px : l.x, y = portrait ? l.y + l.py : l.y;
      l.el.style.transform = `translate3d(${cx + (x - STAGE.w / 2 - panX * par) * a}px, ${cy + (y - restY - panY * par) * a}px, 0) scale(${a})`;
      l.el.style.opacity = gap < 220 ? String(clamp((gap - 60) / 160)) : '';
    }

    // 3. keep the live desktop glued to the glass
    const a = docked ? 0 : (s * MON) / (MON - c);
    const X = (x: number) => cx + (x - STAGE.w / 2 - panX) * a, Y = (y: number) => cy + (y - restY - panY) * a;
    const L0 = docked ? 0 : Math.max(fl, X(SCREEN.x)), T0 = docked ? 0 : Math.max(ft, Y(SCREEN.y));
    const R0 = docked ? vw : Math.min(fr, X(SCREEN.x + SCREEN.w)), B0 = docked ? vh : Math.min(fb, Y(SCREEN.y + SCREEN.h));
    const w = R0 - L0, h = B0 - T0, k = Math.max(w / vw, h / vh);
    screen.style.transform = `translate3d(${L0}px, ${T0}px, 0)`;
    screen.style.width = `${w}px`;
    screen.style.height = `${h}px`;
    screen.style.borderRadius = docked ? '0' : `${SCREEN.r * a * calm}px`;
    os.style.transform = docked ? 'none' : `translateX(${(w - vw * k) / 2}px) scale(${k})`;
    screen.style.setProperty('--in', String(t));
    // Scale as one texture while moving, then redraw sharp at rest.
    os.style.willChange = !docked && p > 0.01 ? 'transform' : 'auto';

    if (docked !== inside) { inside = docked; onDock(inside); }
  }

  addEventListener('resize', measure);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still) return;
    mouse.x = e.clientX / vw - 0.5;
    mouse.y = e.clientY / vh - 0.5;
  });
  measure();

  gsap.ticker.add(() => {
    const dx = mouse.x - eased.x, dy = mouse.y - eased.y;
    if (!inside && Math.abs(dx) + Math.abs(dy) > 0.0008) { eased.x += dx * 0.06; eased.y += dy * 0.06; dirty = true; }
    if (dirty) { dirty = false; draw(); }
  });

  return {
    set(v: number) { const n = clamp(v); if (n !== p) { p = n; dirty = true; } },
    get p() { return p; },
    get inside() { return inside; },
  };
}
