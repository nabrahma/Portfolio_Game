// Tracks which objects have been touched, and shows achievement toasts.
import { gsap } from 'gsap';
import { audio } from '../audio/engine';

const KEY = 'nb-found';
const found = new Set<string>(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]);

export function initSecrets(total: number) {
  const box = document.getElementById('secrets')!;
  box.querySelector('[data-total]')!.textContent = String(total);
  box.querySelector('[data-found]')!.textContent = String(found.size);
}

export function discover(id: string, total: number) {
  const box = document.getElementById('secrets')!;
  gsap.to(box, { opacity: 1, duration: 0.3 });
  if (found.has(id)) return;
  found.add(id);
  localStorage.setItem(KEY, JSON.stringify([...found]));
  box.querySelector('[data-found]')!.textContent = String(found.size);
  gsap.fromTo(box, { backgroundColor: '#f0438f' }, { backgroundColor: '#151312', duration: 0.8 });
  if (found.size === 1) toast('First poke', 'Everything in this room reacts. Find all of it.');
  if (found.size === Math.ceil(total / 2)) toast('Half the room', `${found.size} of ${total}. You read item descriptions, don't you?`);
  if (found.size === total) { toast('100% completion', 'You touched everything. You would make a great QA tester.'); document.dispatchEvent(new CustomEvent('party')); }
}

export function toast(title: string, text: string) {
  let wrap = document.querySelector<HTMLElement>('.toasts');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; wrap.setAttribute('role', 'status'); document.body.append(wrap); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M8 4h18v8a9 9 0 0 1-18 0zM8 6H3c0 6 2 9 6 9M26 6h5c0 6-2 9-6 9M14 20h6v5h4v5H10v-5h4z" fill="#f6b631" stroke="#151312" stroke-width="2.500" stroke-linejoin="round"/></svg><div><b></b><span></span></div>';
  t.querySelector('b')!.textContent = title;
  t.querySelector('span')!.textContent = text;
  wrap.append(t);
  audio.sfx.unlock();
  gsap.timeline({ onComplete: () => t.remove() }).fromTo(t, { x: 380 }, { x: 0, duration: 0.5, ease: 'back.out(1.4)' }).to(t, { x: 380, duration: 0.35, ease: 'power2.in' }, '+=3.6');
}
