// Wires the page together: scroll, room, power, sound, and the way in and out of the TV.
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { audio } from './audio/engine';
import { initApps } from './apps';
import { initWallpaper } from './os/wallpaper';
import { initWM, openApp } from './os/wm';
import { confetti, discover, hush, initSecrets, say, toast } from './ui';
import { createWorld, DOCK, STOPS } from './world';
import type { Prop } from './world/kit';
import { calm, voice } from './world/moves';

const $ = (id: string) => document.getElementById(id)!;
history.scrollRestoration = 'manual';
scrollTo(0, 0);

const lenis = new Lenis({ lerp: calm ? 1 : 0.065, wheelMultiplier: 0.8 });
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

initWallpaper();
initWM();
initApps();
$('os').inert = true;

// ------------------------------------------------------------- the room
let visits = 0, pending: string | null = null, on = false;
const scrolled = () => (lenis.limit ? lenis.scroll / lenis.limit : 0);
const launch = (id: string) => {
  if (id === 'resume') { location.href = '/resume'; return; }
  const [app, sub] = id.split(':');
  openApp(app);
  if (sub) document.querySelector<HTMLElement>(`#gt-${sub}, [data-slug="${sub}"]`)?.click();
};

const world = await createWorld($('room') as HTMLCanvasElement, JSON.parse($('room-pics').textContent!), {
  progress: (k) => { $('veil-bar').style.width = `${Math.round(k * 100)}%`; },
  poke: (p, hit, x, y, at) => touch(p, hit, x, y, at),
  say,
  slow() { toast('Best on a computer', 'This room is a lot for a phone. Everything still works.'); },
  dock(inside) {
    document.body.classList.toggle('inside', inside);
    $('os').inert = !inside;
    $('over').inert = inside;
    hush();
    if (!inside) return;
    audio.sfx.open();
    if (pending) { const id = pending; pending = null; setTimeout(() => launch(id), 200); }
    else if (!visits) setTimeout(() => document.body.classList.contains('inside') && openApp('about'), 350);
    visits++;
  },
}).catch((err) => { console.warn('No WebGL, going straight to the desktop.', err); return null; });

function touch(p: Prop, hit: Parameters<Prop['poke']>[0], x: number, y: number, at?: Parameters<Prop['poke']>[1]) {
  audio.wake();
  const line = p.poke(hit, at);
  discover(p.id);
  if (line && line !== ' ') say(line, x, y);
  if (p.id === 'tv') { if (on) goIn(); else setPower(true); return; }
  if (p.app && line !== ' ') setTimeout(() => goIn(p.app), calm ? 0 : 850);
}
const onScreen = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top] as const; };

function goIn(app?: string) {
  if (app === 'resume') { launch(app); return; }
  if (app) pending = app;
  if (world?.inside) { if (app) { pending = null; launch(app); } return; }
  if (!on) setPower(true, true);
  hush();
  world?.fly(1, () => lenis.scrollTo(lenis.limit, { immediate: true, force: true }));
}
function goOut() { world?.fly(0, () => lenis.scrollTo(0, { immediate: true, force: true })); }

voice.toast = toast;
if (world) {
  (window as unknown as { __world: object }).__world = { toys: () => world.props.filter((p) => !p.app && p.id !== 'tv').map((p) => p.id), poke: (id: string) => touch(world.find(id), null, innerWidth / 2, innerHeight / 2) }; // for the tests
  initSecrets(world.props.map((p) => p.id));
  document.querySelectorAll<HTMLElement>('[data-tag]').forEach((b) => b.addEventListener('click', () => touch(world.find(b.dataset.tag!), null, ...onScreen(b))));
  document.querySelectorAll<HTMLElement>('[data-toy]').forEach((b) => b.addEventListener('click', () => touch(world.find(b.dataset.toy!), null, 200, innerHeight - 90)));
  document.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => goIn(b.dataset.go)));
} else {
  // No WebGL: the desktop is the whole site.
  Object.assign($('screen').style, { width: '100vw', height: '100vh' });
  Object.assign($('os').style, { width: '100vw', height: '100vh' });
  document.body.classList.add('inside');
  $('screen').style.setProperty('--in', '1');
  $('os').inert = false;
  $('room').hidden = true;
  $('track').style.height = '0';
  $('step-out').hidden = true;
}

const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
const follow = () => {
  const p = scrolled();
  world?.set(p);
  $('hello').classList.toggle('gone', p > 0.04);
  $('over').classList.toggle('scrolled', p > 0.04);
  stops.forEach((s, i) => { const show = p > STOPS[i][0] && p < STOPS[i][1]; if (show === s.inert) { s.inert = !show; s.classList.toggle('on', show); if (show) audio.pluck(i * 2); } });
};
lenis.on('scroll', follow);
$('enter').addEventListener('click', () => goIn());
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
  const lock = innerWidth <= 760 && !!world?.inside && !!document.querySelector('.win:not([hidden])');
  document.documentElement.style.overflow = lock ? 'hidden' : '';
  if (lock) lenis.stop(); else lenis.start();
}).observe($('wins'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });

// ------------------------------------------------------------- power
let tl: gsap.core.Timeline | null = null;
function setPower(v: boolean, fast = false) {
  on = v;
  tl?.kill();
  world?.led(v);
  document.body.dataset.power = v ? 'on' : 'off';
  const boot = $('boot'), line = boot.querySelector('.boot-line');
  if (!v) { audio.sfx.off(); gsap.set(boot, { autoAlpha: 1 }); return; }
  audio.sfx.power();
  tl = gsap.timeline()
    .set(boot, { autoAlpha: 1 })
    .fromTo(line, { scaleX: 0, scaleY: 1, opacity: 1 }, { scaleX: 1, duration: 0.22, ease: 'power3.in' })
    .to(line, { scaleY: 200, duration: 0.18, ease: 'power2.in' })
    .to(boot, { autoAlpha: 0, duration: 0.35 });
  if (fast || calm) tl.progress(1);
}

// ------------------------------------------------------------- sound
// Browsers only allow audio after a gesture, so music starts with the first click, unless it was turned off before.
const wants = () => localStorage.getItem('nb-music') !== 'off';
const first = (e: Event) => {
  if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
  removeEventListener('click', first, true);
  removeEventListener('keydown', first, true);
  audio.wake();
  if (wants() && !(e.target as Element).closest?.('[data-sound], [data-m], [data-song]')) audio.play();
};
addEventListener('click', first, true);
addEventListener('keydown', first, true);
document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => audio.toggle()));
let saved = false;
audio.onChange(() => {
  document.body.classList.toggle('playing', audio.playing);
  document.querySelectorAll('[data-sound]').forEach((b) => b.setAttribute('aria-pressed', String(audio.playing)));
  document.querySelectorAll('[data-track]').forEach((b) => (b.textContent = audio.playing ? audio.song.title : 'Music'));
  if (saved || !audio.playing) localStorage.setItem('nb-music', audio.playing ? 'on' : 'off');
  saved = true;
});
document.addEventListener('visibilitychange', () => { if (audio.ctx) void (document.hidden ? audio.ctx.suspend() : audio.ctx.resume()); });
document.addEventListener('click', (e) => { if ((e.target as Element).closest('.os button, .os .btn')) audio.sfx.click(); });

// ------------------------------------------------------------- odds and ends
const clock = () => ($('os-clock').textContent = `${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })} IST`);
clock();
setInterval(clock, 15000);
addEventListener('pointermove', (e) => { if (world?.inside) $('ruler-mark').style.transform = `translateX(${e.clientX}px)`; });
let sacks = 0;
$('trash').addEventListener('click', () => toast('Trash is empty', ['I ship everything.', 'Still empty.', 'Stop digging.', 'Fine. There was one GDD. It was 80 pages.'][sacks++ % 4]));
const party = () => { for (let i = 0; i < 9; i++) setTimeout(() => confetti(Math.random() * innerWidth, Math.random() * innerHeight * 0.7), i * 280); };
document.addEventListener('party', party);
const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let at = 0;
addEventListener('keydown', (e) => { at = e.key === code[at] ? at + 1 : e.key === code[0] ? 1 : 0; if (at === code.length) { at = 0; toast('Cheats enabled', 'Infinite lives. Finite chai.'); party(); } });

// ------------------------------------------------------------- curtain up
// Paint the first window once behind the loading screen, so opening it later doesn't hitch.
const firstWin = $('win-about');
Object.assign(firstWin.style, { left: '120px', top: '80px', width: '780px', height: '600px', opacity: '0.01' });
firstWin.hidden = false;
document.body.classList.add('warm');
await new Promise((ok) => setTimeout(ok, 350));
document.body.classList.remove('warm');
firstWin.hidden = true;
firstWin.style.opacity = '';

lenis.resize();
const deep = location.hash.slice(1), direct = deep && document.getElementById(`win-${deep}`);
if (direct) {
  // A link like /#games goes straight to that program.
  setPower(true, true);
  pending = deep;
  world?.skipIntro();
  if (world) { lenis.scrollTo(lenis.limit, { immediate: true, force: true }); world.set(Math.max(DOCK + 0.01, scrolled())); } else launch(deep);
} else {
  setPower(false);
  gsap.delayedCall(calm ? 0 : 0.35, () => setPower(true));
  world?.enter();
}
gsap.to('#veil', { opacity: 0, duration: calm ? 0 : 1.1, ease: 'power2.inOut', onComplete: () => $('veil').remove() });
document.body.classList.add('ready');
