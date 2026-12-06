// Wires the page together: scroll, camera, power, sound, and the way in and out of the monitor.
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { audio } from './audio/engine';
import { createCamera, DOCK } from './room/camera';
import { burst, initToys, say } from './room/toys';
import { initSecrets, toast } from './room/secrets';
import { initWM, openApp } from './os/wm';
import { initWallpaper } from './os/wallpaper';
import { initApps } from './apps';

const $ = (id: string) => document.getElementById(id)!;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

history.scrollRestoration = 'manual';
scrollTo(0, 0);

// ------------------------------------------------------------- scroll and camera
const lenis = new Lenis({ lerp: still ? 1 : 0.09, wheelMultiplier: 0.9 });
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const room = [$('scene'), $('p-head'), $('p-foot'), $('burst')];
let visits = 0;
let pending: string | null = null;

const cam = createCamera((inside) => {
  document.body.classList.toggle('inside', inside);
  $('os').inert = !inside;
  room.forEach((el) => (el.inert = inside));
  if (!inside) return;
  audio.sfx.open();
  if (pending) { const id = pending; pending = null; setTimeout(() => openApp(id), 250); }
  else if (!visits) setTimeout(() => document.body.classList.contains('inside') && openApp('about', document.querySelector('[data-open=about]')), 450);
  visits++;
});
$('os').inert = true;
lenis.on('scroll', () => cam.set(lenis.limit ? lenis.scroll / lenis.limit : 0));

const goIn = (app?: string) => {
  if (app) pending = app;
  if (cam.inside && app) { pending = null; openApp(app); return; }
  lenis.scrollTo(lenis.limit * 0.97, { duration: still ? 0 : 3.2, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), force: true });
};
const goOut = () => lenis.scrollTo(0, { duration: still ? 0 : 2.8, force: true });

$('enter').addEventListener('click', () => goIn());
$('screen').addEventListener('click', () => { if (!cam.inside) { if (on) goIn(); else setPower(true); } });
$('burst').addEventListener('click', () => { burst(innerWidth - 120, innerHeight - 120, 22); audio.wake(); audio.sfx.win(); goIn('mail'); });
$('step-out').addEventListener('click', goOut);
document.addEventListener('step-out', goOut);

// Wheel inside a window scrolls that window only. Over bare wallpaper it walks back out.
document.querySelectorAll<HTMLElement>('.win').forEach((w) => w.addEventListener('wheel', (e) => {
  e.stopPropagation();
  for (let n = e.target as HTMLElement | null; n && n !== w; n = n.parentElement) {
    if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
  }
  e.preventDefault();
}, { passive: false }));

// On phones an open window owns the screen, so the page behind it must not move.
new MutationObserver(() => {
  const lock = innerWidth <= 760 && cam.inside && !!document.querySelector('.win:not([hidden])');
  document.documentElement.style.overflow = lock ? 'hidden' : '';
  lock ? lenis.stop() : lenis.start();
}).observe($('wins'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });

// ------------------------------------------------------------- power
let on = false;
let tl: gsap.core.Timeline | null = null;
function setPower(v: boolean, fast = false) {
  on = v;
  tl?.kill();
  const boot = $('boot'), line = boot.querySelector('.boot-line'), inn = boot.querySelector('.boot-in'), bar = boot.querySelector('.boot-bar i'), led = document.querySelector('.led');
  led?.setAttribute('fill', v ? '#6ccb3f' : '#a93b22');
  if (!v) {
    audio.sfx.off();
    tl = gsap.timeline()
      .set(line, { scaleX: 1, scaleY: 60, opacity: 1 })
      .to(line, { scaleY: 1, duration: 0.12 }, 0).to(line, { scaleX: 0, duration: 0.18 })
      .set(boot, { autoAlpha: 1 }, 0).set(inn, { opacity: 0 }, 0)
      .to('#dark', { opacity: 0.8, duration: 0.6 }, 0);
    return;
  }
  audio.sfx.power();
  tl = gsap.timeline()
    .set(boot, { autoAlpha: 1 })
    .fromTo(line, { scaleX: 0, scaleY: 1, opacity: 1 }, { scaleX: 1, duration: 0.2, ease: 'power3.in' })
    .to(line, { scaleY: 140, duration: 0.16, ease: 'power2.in' })
    .to(line, { opacity: 0, duration: 0.35 })
    .to('#dark', { keyframes: { opacity: [0.8, 0.35, 0.65, 0.1, 0.3, 0] }, duration: 0.9 }, 0.35)
    .set(inn, { opacity: 1 }, 0.4)
    .fromTo(bar, { width: '0%' }, { width: '100%', duration: 1.2, ease: 'steps(14)' }, 0.55)
    .to(inn, { opacity: 0, duration: 0.15 }, '+=0.15')
    .to(boot, { autoAlpha: 0, duration: 0.4 });
  if (fast || still) tl.progress(1);
}
document.addEventListener('power-toggle', () => {
  setPower(!on);
  say(document.querySelector('[data-toy=power]')!, on ? 'Good morning.' : 'Good night.');
});

// ------------------------------------------------------------- sound
// Browsers only allow audio after a gesture, so music starts with the first click, unless it was turned off before.
const wants = () => localStorage.getItem('nb-music') !== 'off';
const ownButton = '[data-sound], [data-toy=walkman], [data-m], [data-song]';
const first = (e: Event) => {
  if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
  removeEventListener('click', first, true);
  removeEventListener('keydown', first, true);
  audio.wake();
  if (wants() && !(e.target as Element).closest?.(ownButton)) audio.play();
};
addEventListener('click', first, true);
addEventListener('keydown', first, true);
document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => audio.toggle()));
let saved = false;
audio.onChange(() => {
  document.body.classList.toggle('playing', audio.playing);
  document.querySelectorAll('[data-sound]').forEach((b) => b.setAttribute('aria-pressed', String(audio.playing)));
  document.querySelectorAll('[data-sound-label]').forEach((b) => (b.textContent = audio.playing ? 'on' : 'off'));
  document.querySelectorAll('[data-track]').forEach((b) => (b.textContent = audio.playing ? audio.song.title : 'Music'));
  if (saved || !audio.playing) localStorage.setItem('nb-music', audio.playing ? 'on' : 'off');
  saved = true;
});
document.addEventListener('visibilitychange', () => { if (audio.ctx) void (document.hidden ? audio.ctx.suspend() : audio.ctx.resume()); });
document.addEventListener('click', (e) => { if ((e.target as Element).closest('.os button, .os .btn')) audio.sfx.click(); });

// ------------------------------------------------------------- odds and ends
function grain() {
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const g = c.getContext('2d')!, d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random();
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
    d.data[i + 3] = Math.random() * (v > 0.5 ? 70 : 150);
  }
  g.putImageData(d, 0, 0);
  $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
}

const clock = () => ($('os-clock').textContent = `${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })} IST`);
clock();
setInterval(clock, 15000);
addEventListener('pointermove', (e) => { if (cam.inside) $('ruler-mark').style.transform = `translateX(${e.clientX}px)`; });

let sacks = 0;
$('trash').addEventListener('click', () => toast('Trash is empty', ['I ship everything.', 'Still empty.', 'Stop digging.', 'Fine. There was one GDD. It was 80 pages.'][sacks++ % 4]));

const party = () => {
  audio.play(1);
  for (let i = 0; i < 9; i++) setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.7, 18), i * 280);
};
document.addEventListener('party', party);
const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let at = 0;
addEventListener('keydown', (e) => { at = e.key === code[at] ? at + 1 : e.key === code[0] ? 1 : 0; if (at === code.length) { at = 0; toast('Cheats enabled', 'Infinite lives. Finite chai.'); party(); } });

// ------------------------------------------------------------- go
grain();
initWallpaper();
initWM();
initApps();
initToys($('scene'), () => cam.inside);
initSecrets($('scene').querySelectorAll('.toy').length);

const deep = location.hash.slice(1);
if (deep && document.getElementById(`win-${deep}`)) {
  // A link like /#games goes straight to that program.
  setPower(true, true);
  pending = deep;
  requestAnimationFrame(() => { lenis.resize(); lenis.scrollTo(lenis.limit * 0.97, { immediate: true, force: true }); cam.set(Math.max(DOCK + 0.05, lenis.scroll / lenis.limit)); });
} else {
  gsap.delayedCall(still ? 0 : 0.9, () => setPower(true));
}
