// Window manager: open, close, drag, resize, maximise, focus.
import { gsap } from 'gsap';
import { audio } from '../audio/engine';
import { toast } from '../room/secrets';

type Hook = { start?: () => void | Promise<void>; stop?: () => void; resize?: () => void };
const hooks = new Map<string, Hook>();
/** Lets an app run code when its window opens, closes or changes size. */
export const registerApp = (id: string, h: Hook) => hooks.set(id, h);

const TOP = 62; // menu bar + ruler
let z = 100, cascade = 0;
const opened = new Set<string>();
let order: HTMLElement[] = [];

const os = () => document.getElementById('os')!;
const win = (id: string) => document.getElementById(`win-${id}`) as HTMLElement | null;
const small = () => innerWidth <= 760;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function focusWin(el: HTMLElement) {
  order = [...order.filter((w) => w !== el), el];
  el.style.zIndex = String(++z);
  document.querySelectorAll('.win').forEach((w) => w.classList.toggle('top', w === el));
  tabs();
}

export function openApp(id: string, from?: Element | null) {
  const el = win(id);
  if (!el) return;
  if (el.dataset.closing) finishClose(el); // reopened mid-animation
  if (!el.hidden) { focusWin(el); el.focus({ preventScroll: true }); nudge(el); return; }
  const W = os().clientWidth, H = os().clientHeight;
  const w = Math.min(Number(el.dataset.w), W - 40), h = Math.min(Number(el.dataset.h), H - TOP - 24);
  const roomLeft = W > 1180 ? 116 : 20, roomRight = W > 1180 ? 240 : 20;
  const off = (cascade++ % 4) * 26;
  const x = Math.max(12, Math.min(W - w - 14, roomLeft + Math.max(0, (W - roomLeft - roomRight - w) / 2) - 26 + off));
  const y = Math.max(TOP + 8, Math.min(H - h - 14, TOP + Math.max(0, (H - TOP - h) / 2) - 24 + off));
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  el.classList.remove('max');
  el.hidden = false;
  focusWin(el);
  audio.sfx.open();
  el.focus({ preventScroll: true });

  if (!still) {
    const b = from?.getBoundingClientRect();
    if (b && !small()) zoomRect([b.left, b.top, b.width, b.height], [x, y, w, h]);
    gsap.fromTo(el, { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: b ? 0.16 : 0, ease: 'back.out(1.7)', clearProps: 'transform,opacity', onComplete: () => hooks.get(id)?.resize?.() });
  }
  opened.add(id);
  progress();
  void hooks.get(id)?.start?.();
  history.replaceState(null, '', `#${id}`);
}

function finishClose(el: HTMLElement) {
  gsap.killTweensOf(el);
  gsap.set(el, { clearProps: 'transform,opacity' });
  delete el.dataset.closing;
  el.hidden = true;
}

export function closeWin(el: HTMLElement) {
  audio.sfx.close();
  hooks.get(el.dataset.app!)?.stop?.();
  order = order.filter((w) => w !== el);
  el.dataset.closing = '1';
  if (still) finishClose(el); else gsap.to(el, { scale: 0.9, opacity: 0, y: 20, duration: 0.18, ease: 'power2.in', overwrite: true, onComplete: () => finishClose(el) });
  const next = order[order.length - 1];
  if (next) focusWin(next); else { el.classList.remove('top'); tabs(); history.replaceState(null, '', location.pathname); document.querySelector<HTMLElement>(`[data-open="${el.dataset.app}"]`)?.focus({ preventScroll: true }); }
}

function nudge(el: HTMLElement) { if (!still) gsap.fromTo(el, { rotation: -1.4 }, { rotation: 0, duration: 0.6, ease: 'elastic.out(1.4, 0.3)', clearProps: 'transform' }); }

/** The outline that flies out of an icon, the way old desktops did it. */
function zoomRect(a: number[], b: number[]) {
  for (let i = 0; i < 3; i++) {
    const r = document.createElement('div');
    r.className = 'zoomrect';
    os().append(r);
    gsap.fromTo(r, { left: a[0], top: a[1], width: a[2], height: a[3] }, { left: b[0], top: b[1], width: b[2], height: b[3], duration: 0.22, delay: i * 0.05, ease: 'steps(6)', onComplete: () => r.remove() });
  }
}

function tabs() {
  const bar = document.getElementById('tabs')!;
  bar.replaceChildren(...[...document.querySelectorAll<HTMLElement>('.win:not([hidden])')].filter((w) => order.includes(w)).map((w) => {
    const b = document.createElement('button');
    b.textContent = w.querySelector('h2')!.textContent;
    b.style.setProperty('--c', w.style.getPropertyValue('--c'));
    b.classList.toggle('on', w === order[order.length - 1]);
    b.onclick = () => { focusWin(w); nudge(w); };
    return b;
  }));
}

function progress() {
  const total = document.querySelectorAll('.win').length;
  document.getElementById('xp')!.style.width = `${(opened.size / total) * 100}%`;
  document.getElementById('xp-label')!.textContent = `Programs opened: ${opened.size} of ${total}`;
  if (opened.size === total && !sessionStorage.getItem('nb-all')) { sessionStorage.setItem('nb-all', '1'); toast('Power user', 'You opened every program.'); }
}

function drag(handle: HTMLElement, move: (dx: number, dy: number, start: DOMRect) => void, box: HTMLElement, end?: () => void) {
  handle.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button, a') || small() || e.button) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, start = box.getBoundingClientRect();
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('dragging');
    const mv = (ev: PointerEvent) => move(ev.clientX - sx, ev.clientY - sy, start);
    const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); document.body.classList.remove('dragging'); end?.(); };
    handle.addEventListener('pointermove', mv);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  });
}

export function initWM() {
  document.querySelectorAll<HTMLElement>('.win').forEach((el) => {
    const id = el.dataset.app!, bar = el.querySelector<HTMLElement>('[data-drag]')!;
    el.addEventListener('pointerdown', () => order[order.length - 1] !== el && focusWin(el));
    el.querySelector('[data-close]')!.addEventListener('click', () => closeWin(el));
    const max = () => {
      el.classList.toggle('max');
      if (el.classList.contains('max')) {
        el.dataset.rest = [el.style.left, el.style.top, el.style.width, el.style.height].join('|');
        Object.assign(el.style, { left: '0px', top: '36px', width: '100%', height: 'calc(100% - 36px)' });
      } else {
        const [left, top, width, height] = el.dataset.rest!.split('|');
        Object.assign(el.style, { left, top, width, height });
      }
      audio.sfx.click();
      hooks.get(id)?.resize?.();
    };
    el.querySelector('[data-max]')!.addEventListener('click', max);
    bar.addEventListener('dblclick', (e) => { if (!(e.target as Element).closest('button')) max(); });
    drag(bar, (dx, dy, s) => {
      if (el.classList.contains('max')) return;
      el.style.left = `${Math.max(-s.width + 120, Math.min(os().clientWidth - 80, s.left + dx))}px`;
      el.style.top = `${Math.max(38, Math.min(os().clientHeight - 50, s.top + dy))}px`;
    }, el);
    drag(el.querySelector<HTMLElement>('[data-grip]')!, (dx, dy, s) => {
      el.style.width = `${Math.max(340, s.width + dx)}px`;
      el.style.height = `${Math.max(260, s.height + dy)}px`;
      hooks.get(id)?.resize?.();
    }, el);
  });

  const pal = document.getElementById('palette')!;
  drag(pal.querySelector<HTMLElement>('[data-drag-palette]')!, (dx, dy, s) => { pal.style.left = `${s.left + dx}px`; pal.style.top = `${Math.max(38, s.top + dy)}px`; }, pal);

  // Anything with data-open launches a program: icons, buttons inside other programs, links.
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-open]');
    if (b) openApp(b.dataset.open!, b);
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !document.body.classList.contains('inside')) return;
    const top = order[order.length - 1];
    if (top) closeWin(top); else document.dispatchEvent(new CustomEvent('step-out'));
  });
  addEventListener('resize', () => order.forEach((w) => {
    if (w.classList.contains('max') || small()) return;
    w.style.left = `${Math.max(0, Math.min(os().clientWidth - 120, w.offsetLeft))}px`;
    w.style.top = `${Math.max(38, Math.min(os().clientHeight - 60, w.offsetTop))}px`;
    hooks.get(w.dataset.app!)?.resize?.();
  }));
}
