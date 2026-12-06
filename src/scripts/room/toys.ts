// What every object in the room does when you touch it.
import { gsap } from 'gsap';
import { audio } from '../audio/engine';
import { discover } from './secrets';

type El = SVGGElement;
const $$ = (root: Element, s: string) => [...root.querySelectorAll<SVGElement>(s)];
const $ = (root: Element, s: string) => root.querySelector<SVGElement>(s)!;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Overshoot and settle: the house style for anything that gets poked. */
const poke = (t: gsap.TweenTarget, v: gsap.TweenVars, o: gsap.TweenVars = {}) =>
  gsap.timeline({ overwrite: true }).to(t, { ...v, duration: 0.12, ease: 'power2.out', ...o }).to(t, { rotation: 0, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' });

const tip = document.getElementById('tip')!;
let tipTimer = 0;
/** A little speech label above the object. */
export function say(el: Element, text: string) {
  const r = el.getBoundingClientRect();
  tip.textContent = text;
  const x = Math.min(innerWidth - tip.offsetWidth - 14, Math.max(14, r.left + r.width / 2 - tip.offsetWidth / 2));
  const y = Math.max(62, r.top - tip.offsetHeight - 12);
  gsap.fromTo(tip, { x, y: y + 12, opacity: 0, rotation: rnd(-3, 3) }, { y, opacity: 1, duration: 0.35, ease: 'back.out(2.4)', overwrite: true });
  clearTimeout(tipTimer);
  tipTimer = window.setTimeout(() => gsap.to(tip, { opacity: 0, y: y - 8, duration: 0.25 }), 2200);
}

/** Vector confetti in the poster's shapes. */
export function burst(x: number, y: number, n = 14, colors = ['#f0438f', '#f6b631', '#6ccb3f', '#6f79dc', '#f3923b', '#e9e5d5']) {
  if (still) return;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    const s = rnd(8, 20);
    d.style.cssText = `position:fixed;z-index:80;left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(colors)};border:2px solid #151312;pointer-events:none;border-radius:${pick(['0', '50%', '50% 0'])}`;
    document.body.append(d);
    const a = rnd(0, Math.PI * 2), v = rnd(60, 200);
    gsap.to(d, { x: Math.cos(a) * v, duration: 0.9, ease: 'power2.out' });
    gsap.to(d, { y: Math.sin(a) * v - 60, duration: 0.45, ease: 'power2.out' });
    gsap.to(d, { y: `+=${rnd(160, 300)}`, rotation: rnd(-360, 360), opacity: 0, duration: 0.75, delay: 0.45, ease: 'power2.in', onComplete: () => d.remove() });
  }
}
const burstAt = (el: Element, n?: number) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n); };

let hue = 0, lampOn = true, padCount = 0, pets = 0;
const times = ['day', 'dusk', 'night'];

const toys: Record<string, (el: El, scene: HTMLElement, e: Event) => void> = {
  sky(el, scene) {
    const next = times[(times.indexOf(scene.dataset.time ?? 'day') + 1) % 3];
    scene.dataset.time = next;
    gsap.fromTo($(el, '.sun'), { y: 260 }, { y: 0, duration: 1.4, ease: 'power3.out' });
    [0, 2, 4].forEach((i) => setTimeout(() => audio.pluck(i, 'sine'), i * 70));
    say(scene.querySelector('[data-toy=letters]')!, { day: 'Good morning.', dusk: 'Golden hour. Every environment artist is awake.', night: 'Night build. The best bugs come out now.' }[next]!);
  },
  palms(el) {
    $$(el, '.crown').forEach((c, i) => gsap.fromTo(c, { rotation: 0 }, { keyframes: [{ rotation: 9 }, { rotation: -7 }, { rotation: 4 }, { rotation: 0 }], svgOrigin: c.dataset.o, duration: 1.6, delay: i * 0.08, ease: 'sine.inOut' }));
    audio.sfx.rustle();
    say(el, 'Wind: 12 knots. Vertex shader: 0.1 ms.');
  },
  clock(el) {
    gsap.fromTo($(el, '.sh'), { rotation: '-=720' }, { rotation: '+=720', svgOrigin: '118 196', duration: 1.4, ease: 'power3.out' });
    for (let i = 0; i < 4; i++) audio.tone(i % 2 ? 900 : 1200, 0.03, 'square', 0.1, 1, i * 0.12);
    say(el, `It's ${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })} in India.`);
  },
  poster(el) {
    hue += 60;
    const rings = $$(el, '.ring');
    gsap.to(rings, { rotation: `+=${120}`, svgOrigin: '380 214', duration: 2.2, ease: 'elastic.out(1, 0.6)', stagger: { each: 0.03, from: 'end' } });
    gsap.to(el, { filter: `hue-rotate(${hue}deg)`, duration: 1.2 });
    audio.tone(180, 0.7, 'sine', 0.3, 3);
    say(el, 'You are getting sleepy. You want to hire an intern.');
  },
  plant(el) {
    $$(el, '.blade').forEach((b, i) => gsap.fromTo(b, { rotation: 0 }, { keyframes: [{ rotation: rnd(9, 15) * (i % 2 ? 1 : -1) }, { rotation: rnd(-9, -4) * (i % 2 ? 1 : -1) }, { rotation: 0 }], transformOrigin: '0px 0px', duration: 1.5, delay: i * 0.05, ease: 'sine.inOut', overwrite: true }));
    audio.sfx.rustle(); audio.pluck(Math.floor(rnd(0, 8)));
    dropLeaf(el);
  },
  pot(el) {
    poke($(el, '.potwrap'), { rotation: rnd(-5, 5), scaleX: 1.05, scaleY: 0.94, svgOrigin: '312 950' });
    audio.sfx.thud();
    say(el, pick(['+5 XP', '+10 XP', 'Critical watering! +50 XP']));
  },
  pens(el) {
    $$(el, '.pen').forEach((p, i) => gsap.timeline().to(p, { y: -rnd(50, 130), rotation: rnd(-16, 16), transformOrigin: '50% 100%', duration: 0.28, delay: i * 0.05, ease: 'power3.out' }).to(p, { y: 0, rotation: 0, duration: 0.6, ease: 'bounce.out' }));
    [0, 1, 2, 3].forEach((i) => setTimeout(() => audio.pluck(i + 2), i * 70));
    say(el, 'Pencil, marker, brush, stylus. All chewed.');
  },
  mug(el) {
    poke($(el, '.mugwrap'), { rotation: -13, y: -22, svgOrigin: '157 1000' });
    gsap.fromTo($$(el, '.steam'), { strokeDasharray: 700, strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.5, stagger: 0.07, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' });
    audio.hiss(0.5, 900, 0.16); audio.pluck(1, 'sine');
    say(el, pick(['HP restored.', 'Adrak wali chai. The good kind.', 'Compile time is chai time.']));
  },
  walkman(el) {
    audio.toggle();
    poke(el, { y: 5 });
    say(el, audio.playing ? `Now playing: ${audio.song.title}` : 'Music paused.');
  },
  power(el) {
    poke($(el, '.smile'), { scale: 0.86, svgOrigin: '1000 756' });
    document.dispatchEvent(new CustomEvent('power-toggle'));
  },
  label(el) {
    const t = $(el, '.peel');
    gsap.timeline().to(t, { rotation: -28, y: -30, svgOrigin: '850 60', duration: 0.3, ease: 'power3.out' }).to(t, { rotation: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' });
    audio.hiss(0.16, 3000, 0.2);
    say(el, pick(['Done beats perfect.', 'Scope it down. Then scope it down again.']));
  },
  note(el) {
    const t = $(el, '.notebody');
    gsap.timeline().to(t, { rotation: 24, svgOrigin: '767 728', duration: 0.4, ease: 'power3.out' }).to(t, { rotation: 0, duration: 1.3, ease: 'elastic.out(1, 0.25)' }, '+=0.5');
    audio.hiss(0.14, 2600, 0.2);
    say(el, pets ? 'Quest complete: pet the cat.' : 'Quest log: one cat, not yet petted.');
  },
  keyboard(el, _s, e) {
    const key = (e.target as Element).closest<SVGElement>('.key') ?? pick($$(el, '.key'));
    press(key, $$(el, '.key').indexOf(key));
  },
  cat(el) {
    pets++;
    gsap.timeline().to($(el, '.cathead'), { rotation: pick([-9, 9]), y: 5, svgOrigin: '1396 764', duration: 0.18 }).to($(el, '.cathead'), { rotation: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
    gsap.to($(el, '.tail'), { keyframes: [{ rotation: 12 }, { rotation: -8 }, { rotation: 0 }], svgOrigin: '1440 858', duration: 0.9 });
    gsap.to($(el, '.cateyes'), { scaleY: 0.1, svgOrigin: '1396 722', duration: 0.12, yoyo: true, repeat: 1, repeatDelay: pets % 3 === 0 ? 0.8 : 0.1 });
    pets % 3 === 0 ? audio.sfx.purr() : audio.sfx.meow();
    say(el, pets === 1 ? 'Meow.' : pets % 3 === 0 ? 'Prrrrrrr.' : `Pet count: ${pets}`);
  },
  d20(el) {
    const n = 1 + Math.floor(Math.random() * 20), die = $(el, '.die'), pip = $(el, '.pip');
    gsap.timeline().to(die, { y: -120, rotation: 400, svgOrigin: '1392 978', duration: 0.4, ease: 'power2.out' }).to(die, { y: 0, rotation: 720, duration: 0.6, ease: 'bounce.out' }).set(die, { rotation: 0 });
    let k = 0; const spin = setInterval(() => { pip.textContent = String(1 + Math.floor(Math.random() * 20)); audio.sfx.tick(); if (++k > 9) { clearInterval(spin); pip.textContent = String(n); audio.sfx.thud(); if (n === 20) { audio.sfx.win(); burstAt(el, 26); } say(el, n === 20 ? 'Natural 20! You have to hire me now.' : n === 1 ? 'Natural 1. The build is red.' : `You rolled ${n}.`); } }, 80);
  },
  pad(el) {
    const btns = $$(el, '.btns circle');
    poke($(el, '.padwrap'), { rotation: rnd(-6, 6), y: -8, svgOrigin: '1612 975' });
    gsap.fromTo(btns, { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.05, ease: 'back.out(4)' });
    audio.pluck(padCount++, 'square', 0.1);
    navigator.vibrate?.(40);
    say(el, pick(['Press A to hire.', 'Rumble.', 'Player two, join any time.']));
  },
  floppies(el) {
    const f = $$(el, '.floppy');
    gsap.to(f, { keyframes: [{ y: (i: number) => -30 - i * 34, rotation: () => rnd(-16, 16) }, { y: 0, rotation: 0 }], transformOrigin: '50% 50%', duration: 0.9, ease: 'power2.inOut', stagger: 0.06 });
    [0, 1, 2].forEach((i) => setTimeout(() => audio.sfx.key(), i * 110));
    say(el, 'This is why I use Git.');
  },
  letters(el, _s, e) {
    const all = $$(el, '.letter'), hit = (e.target as Element).closest<SVGElement>('.letter');
    const go = hit ? [hit] : all;
    go.forEach((l, i) => {
      gsap.timeline({ delay: i * 0.08, overwrite: true }).to(l, { y: -54, scaleY: 1.12, transformOrigin: '50% 100%', duration: 0.22, ease: 'power2.out' }).to(l, { y: 0, scaleY: 1, duration: 0.7, ease: 'bounce.out' });
      setTimeout(() => audio.pluck(all.indexOf(l) * 2, 'square', 0.1), i * 80);
    });
  },
  buddy(el) {
    gsap.timeline().to($(el, '.buddyhead'), { y: -24, rotation: rnd(-10, 10), svgOrigin: '1730 812', duration: 0.2, ease: 'power2.out' }).to($(el, '.buddyhead'), { y: 0, rotation: 0, duration: 0.8, ease: 'bounce.out' });
    audio.pluck(4, 'square', 0.1); audio.pluck(6, 'square', 0.08);
    say(el, pick(['One more level!', 'Shh. Boss fight.', "I'm the playtester. Unpaid.", 'Found a bug. Calling it a feature.']));
  },
  lamp(el, scene) {
    lampOn = !lampOn;
    gsap.timeline().to($(el, '.lamphead'), { rotation: 8, svgOrigin: '1866 172', duration: 0.12 }).to($(el, '.lamphead'), { rotation: 0, duration: 1.4, ease: 'elastic.out(1.3, 0.25)' });
    $(el, '.bulb').setAttribute('fill', lampOn ? '#f6b631' : '#5d5160');
    gsap.to(scene.querySelector('.beam'), { opacity: lampOn ? 0.2 : 0, duration: 0.15 });
    gsap.to('#dark', { opacity: lampOn ? 0 : 0.5, duration: 0.3 });
    audio.tone(lampOn ? 1100 : 700, 0.04, 'square', 0.14);
  },
};

function dropLeaf(el: Element) {
  if (still) return;
  const r = el.getBoundingClientRect(), d = document.createElement('i'), x = rnd(r.left + 30, r.right - 60), y = r.top + r.height * 0.4;
  d.style.cssText = `position:fixed;z-index:30;left:${x}px;top:${y}px;width:22px;height:22px;background:#2aa23f;border:2px solid #151312;border-radius:0 100% 0 100%;pointer-events:none`;
  document.body.append(d);
  gsap.to(d, { y: innerHeight - y, rotation: rnd(200, 500), duration: 2.6, ease: 'power1.in', onComplete: () => d.remove() });
  gsap.to(d, { x: 60, duration: 0.65, yoyo: true, repeat: 3, ease: 'sine.inOut' });
}

function press(key: SVGElement, i: number) {
  const cap = key.querySelector('.cap');
  gsap.timeline({ overwrite: true }).to(cap, { y: 5, duration: 0.05 }).to(cap, { y: 0, duration: 0.18 });
  audio.sfx.key();
  audio.pluck(Math.abs(i) % 8, 'triangle', 0.16);
}

export function initToys(scene: HTMLElement, isInside: () => boolean) {
  const all = [...scene.querySelectorAll<SVGGElement>('.toy')];
  const total = all.length;
  const go = (el: SVGGElement, e: Event) => {
    audio.wake();
    toys[el.dataset.toy!]?.(el, scene, e);
    discover(el.dataset.toy!, total);
  };
  for (const el of all) {
    el.addEventListener('click', (e) => go(el, e));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(el, e); } });
    if (el.dataset.toy !== 'sky') el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || still) return;
      gsap.fromTo(el, { y: 0 }, { keyframes: [{ y: -6 }, { y: 0 }], duration: 0.35, ease: 'power2.out', clearProps: 'transform' });
      audio.sfx.tick();
    });
  }

  // The visitor's own keyboard presses the keys on the desk.
  const keys = new Map([...scene.querySelectorAll<SVGElement>('.key')].map((k) => [k.dataset.key!, k]));
  addEventListener('keydown', (e) => {
    if (isInside() || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('.toy')) return;
    const k = keys.get(e.key === ' ' ? 'space' : e.key === "'" ? 'quote' : e.key.toLowerCase());
    if (k) press(k, e.key.charCodeAt(0));
  });

  // Idle life: leaves, palms, steam, clouds, blinking, and Buddy nodding to the beat.
  if (!still) {
    $$(scene, '.blade').forEach((b, i) => gsap.to(b.parentElement!, { keyframes: [{ skewX: 1.6 }, { skewX: -1.6 }], duration: 3 + i * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    $$(scene, '.crown').forEach((c, i) => gsap.fromTo(c, { rotation: -1.5 }, { rotation: 2, svgOrigin: c.dataset.o, duration: 2.8 + i * 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    gsap.fromTo($$(scene, '.steam'), { x: -4 }, { x: 5, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.12 });
    $$(scene, '.cloud').forEach((c, i) => gsap.fromTo(c, { x: -60 }, { x: 90, duration: 26 + i * 9, repeat: -1, yoyo: true, ease: 'none' }));
    const blink = () => {
      gsap.to([$(scene, '.cateyes'), $(scene, '.smile .eyes'), $(scene, '.buddyeyes')][Math.floor(rnd(0, 3))], { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.07, yoyo: true, repeat: 1 });
      setTimeout(blink, rnd(900, 2600));
    };
    blink();
    addEventListener('pointermove', (e) => {
      if (isInside()) return;
      const r = $(scene, '.cateyes').getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - r.left) / 400)), dy = Math.max(-1, Math.min(1, (e.clientY - r.top) / 400));
      gsap.to($(scene, '.pupils'), { x: dx * 6, y: dy * 3, duration: 0.3, overwrite: true });
    });
    const reels = $$(scene, '.reel');
    gsap.ticker.add(() => { if (audio.playing && !isInside()) reels.forEach((r) => gsap.set(r, { rotation: '+=2.4', svgOrigin: `${r.dataset.x} 0` })); });
    audio.onBeat((n) => {
      if (isInside()) return;
      gsap.fromTo($(scene, '.buddyhead'), { y: 6 }, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
      gsap.fromTo($$(scene, '.letter')[n % 4], { y: -10 }, { y: 0, duration: 0.35, ease: 'bounce.out', overwrite: 'auto' });
    });
  }

  // Wall clock, on Indian time.
  const clock = () => {
    const [h, m, s] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }).split(':').map(Number);
    gsap.set('.hh', { rotation: (h % 12) * 30 + m / 2, svgOrigin: '118 196' });
    gsap.set('.mh', { rotation: m * 6, svgOrigin: '118 196' });
    if (!gsap.isTweening('.sh')) gsap.set('.sh', { rotation: s * 6, svgOrigin: '118 196' });
  };
  clock();
  setInterval(clock, 1000);
}
