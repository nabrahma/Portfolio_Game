// Small interface effects: speech bubble, confetti, toasts, and the count of things poked.
import { gsap } from 'gsap';
import { audio } from './audio/engine';
import { calm, pick, rnd } from './world/moves';

const tip = document.getElementById('tip')!;
let timer = 0;
/** A speech bubble at a point on screen. */
export function say(text: string, x: number, y: number) {
  tip.textContent = text;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  const px = Math.min(innerWidth - w - 14, Math.max(14, x - w / 2)), py = Math.min(innerHeight - h - 14, Math.max(76, y - h - 34));
  gsap.fromTo(tip, { x: px, y: py + 14, opacity: 0, rotation: rnd(-4, 4), scale: 0.8 }, { y: py, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.6)', overwrite: true });
  clearTimeout(timer);
  timer = window.setTimeout(hush, 2400);
}
export const hush = () => void gsap.to(tip, { opacity: 0, y: '-=8', duration: 0.2, overwrite: true });

export function confetti(x: number, y: number, n = 18) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i'), s = rnd(9, 22), a = rnd(0, 6.28), v = rnd(70, 240);
    d.style.cssText = `position:fixed;z-index:80;left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(['#f4281d', '#ffb703', '#35ad1c', '#00a6cf', '#ff6fae', '#fff8e6'])};pointer-events:none;border-radius:${pick(['0', '50%', '50% 0'])}`;
    document.body.append(d);
    gsap.to(d, { x: Math.cos(a) * v, duration: 0.9, ease: 'power2.out' });
    gsap.timeline({ onComplete: () => d.remove() }).to(d, { y: Math.sin(a) * v - 60, duration: 0.45, ease: 'power2.out' }).to(d, { y: `+=${rnd(160, 320)}`, rotation: rnd(-360, 360), opacity: 0, duration: 0.75, ease: 'power2.in' });
  }
}

export function toast(title: string, text: string) {
  let wrap = document.querySelector<HTMLElement>('.toasts');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; wrap.setAttribute('role', 'status'); document.body.append(wrap); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M8 4h18v8a9 9 0 0 1-18 0zM8 6H3c0 6 2 9 6 9M26 6h5c0 6-2 9-6 9M14 20h6v5h4v5H10v-5h4z" fill="#ffb703" stroke="#151312" stroke-width="2.500" stroke-linejoin="round"/></svg><div><b></b><span></span></div>';
  t.querySelector('b')!.textContent = title;
  t.querySelector('span')!.textContent = text;
  wrap.append(t);
  audio.sfx.unlock();
  gsap.timeline({ onComplete: () => t.remove() }).fromTo(t, { x: 380 }, { x: 0, duration: 0.5, ease: 'back.out(1.4)' }).to(t, { x: 380, duration: 0.35, ease: 'power2.in' }, '+=3.6');
}

// ------------------------------------------------------------- secrets
const KEY = 'nb-poked';
let ids: string[] = [], found = new Set<string>();
export function initSecrets(all: string[]) {
  ids = all;
  found = new Set((JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]).filter((i) => all.includes(i)));
  show();
}
function show() {
  const box = document.getElementById('secrets')!;
  box.querySelector('[data-found]')!.textContent = String(found.size);
  box.querySelector('[data-total]')!.textContent = String(ids.length);
}
export function discover(id: string) {
  document.getElementById('secrets')!.classList.add('on');
  if (found.has(id)) return;
  found.add(id);
  localStorage.setItem(KEY, JSON.stringify([...found]));
  show();
  if (found.size === 1) toast('First poke', 'Everything in this room does something. Find it all.');
  if (found.size === Math.ceil(ids.length / 2)) toast('Half the room', "You read item descriptions, don't you?");
  if (found.size === ids.length) { toast('100% completion', 'You touched everything. You would make a great QA tester.'); document.dispatchEvent(new CustomEvent('party')); }
}
