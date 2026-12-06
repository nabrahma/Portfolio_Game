// Behaviour for the programs on the desktop. The heavy ones (Three.js labs) load on first open.
import { gsap } from 'gsap';
import { audio, type Stem } from '../audio/engine';
import { songs } from '../audio/songs';
import { registerApp } from '../os/wm';
import { toast } from '../room/secrets';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/** Tabs with arrow-key support. */
function tablist(root: HTMLElement, onPick?: () => void) {
  const t = $$<HTMLButtonElement>('[role=tab]', root);
  const pick = (b: HTMLButtonElement) => {
    t.forEach((x) => {
      const me = x === b;
      x.setAttribute('aria-selected', String(me));
      x.tabIndex = me ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls')!)!;
      p.hidden = !me;
      if (me) gsap.fromTo(p, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.3, clearProps: 'all' });
    });
    onPick?.();
  };
  t.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = t[(i + d + t.length) % t.length];
      n.focus(); pick(n);
    });
  });
}

function games() {
  const win = $('#win-games');
  const reset = () => $$('.stagebox', win).forEach((s) => { $('iframe', s)?.remove(); $('[data-big]', s).hidden = false; });
  tablist($('.carts', win), () => { reset(); $('.panels', win).scrollTop = 0; });
  win.addEventListener('click', (e) => {
    const t = e.target as Element;
    const shot = t.closest('[data-shot]');
    if (shot) {
      const game = shot.closest('.game')!, big = $<HTMLImageElement>('[data-big]', game);
      $('iframe', game)?.remove();
      big.hidden = false;
      big.removeAttribute('srcset');
      big.src = $('img', shot).dataset.full!;
      $$('[data-shot]', game).forEach((b) => b.classList.toggle('on', b === shot));
    }
    const play = t.closest<HTMLElement>('[data-play]');
    if (play) {
      const game = play.closest('.game')!, box = $('.stagebox', game);
      $('iframe', box)?.remove();
      const f = document.createElement('iframe');
      f.src = play.dataset.play!;
      f.title = $('h3', game).textContent!;
      f.allow = 'autoplay; fullscreen; gamepad';
      f.allowFullscreen = true;
      $('[data-big]', box).hidden = true;
      box.append(f);
      audio.pause(); // the game brings its own soundtrack
      $('.panels', win).scrollTo({ top: 0, behavior: 'smooth' });
      f.focus();
    }
  });
  registerApp('games', { stop: reset });
}

function renders() {
  const frames = $$('[data-render]'), view = $('#viewer'), img = $<HTMLImageElement>('#vimg'), title = $('#vtitle'), zoom = $('[data-zoom]');
  let i = 0;
  const show = (n: number) => {
    i = (n + frames.length) % frames.length;
    const { full, title: name, alt } = frames[i].dataset;
    zoom.classList.remove('in');
    img.src = full!; img.alt = alt!;
    title.textContent = `${i + 1} / ${frames.length}  ${name}`;
    view.hidden = false;
    gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  };
  frames.forEach((f, n) => f.addEventListener('click', () => { show(n); $<HTMLButtonElement>('[data-v="1"]').focus({ preventScroll: true }); }));
  view.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-v]');
    if (!b) return;
    if (b.dataset.v === '0') { view.hidden = true; frames[i].focus(); } else show(i + Number(b.dataset.v));
  });
  zoom.addEventListener('click', () => zoom.classList.toggle('in'));
  zoom.addEventListener('pointermove', (e) => {
    const r = zoom.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  addEventListener('keydown', (e) => {
    if (view.hidden || !$('#win-renders').classList.contains('top')) return;
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'Escape') { view.hidden = true; e.stopImmediatePropagation(); frames[i].focus(); }
  }, true);
  registerApp('renders', { stop: () => (view.hidden = true) });
}

function skills() {
  const g = $('[data-graph]'), wires = $$<SVGPathElement>('.wires path', g), nodes = new Map($$('.node', g).map((n) => [n.dataset.node!, n]));
  const draw = () => wires.forEach((w) => {
    const a = nodes.get(w.dataset.from!)!, b = nodes.get(w.dataset.to!)!;
    const x1 = a.offsetLeft + a.offsetWidth, y1 = a.offsetTop + 16, x2 = b.offsetLeft, y2 = b.offsetTop + 16, k = Math.max(40, Math.abs(x2 - x1) * 0.5);
    w.setAttribute('d', `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`);
  });
  nodes.forEach((n) => n.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return; // let fingers pan the graph
    const sx = e.clientX - n.offsetLeft, sy = e.clientY - n.offsetTop;
    n.setPointerCapture(e.pointerId);
    n.classList.add('drag');
    const mv = (ev: PointerEvent) => { n.style.left = `${Math.max(0, ev.clientX - sx)}px`; n.style.top = `${Math.max(0, ev.clientY - sy)}px`; draw(); };
    n.addEventListener('pointermove', mv);
    n.addEventListener('pointerup', () => { n.removeEventListener('pointermove', mv); n.classList.remove('drag'); audio.sfx.tick(); }, { once: true });
  }));
  registerApp('skills', { start: () => { draw(); gsap.from([...nodes.values()], { opacity: 0, scale: 0.8, duration: 0.35, stagger: 0.025, ease: 'back.out(2)', clearProps: 'opacity,transform' }); } });
}

function bugs() {
  const scene = $<SVGSVGElement>('#bug-scene'), marks = $('#bug-marks', scene), all = $$<SVGGElement>('[data-bug]', scene), total = all.length;
  const done = new Set<string>();
  const file = (el: SVGGElement) => {
    const id = el.dataset.bug!, rep = $(`[data-report="${id}"]`);
    rep.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (done.has(id)) return;
    done.add(id);
    const b = el.getBBox(), c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    for (const [k, v] of Object.entries({ cx: b.x + b.width / 2, cy: b.y + b.height / 2, rx: b.width / 2 + 12, ry: b.height / 2 + 12, fill: 'none', stroke: '#e14b35', 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': 1 })) c.setAttribute(k, String(v));
    marks.append(c);
    gsap.fromTo(c, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.5 });
    rep.parentElement!.insertBefore(rep, rep.parentElement!.querySelector('.report'));
    rep.hidden = false;
    gsap.from(rep, { x: 40, opacity: 0, duration: 0.4, ease: 'back.out(1.6)' });
    $('#bug-empty').hidden = true;
    $('#bug-count').textContent = done.size === total ? 'All filed. Build rejected.' : `${done.size} of ${total} found.`;
    audio.sfx.coin();
    if (done.size === total) toast('Zero known bugs', 'Every one filed, with steps. That is the whole job.');
  };
  all.forEach((el) => {
    el.addEventListener('click', () => file(el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file(el); } });
  });
}

function music() {
  const deck = $('#deck'), cv = $<HTMLCanvasElement>('#viz'), g = cv.getContext('2d')!;
  deck.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-m], [data-song], [data-stem]');
    if (!b) return;
    audio.wake();
    if (b.dataset.m === 'play') audio.toggle();
    if (b.dataset.m === 'next') audio.next();
    if (b.dataset.m === 'prev') audio.next(-1);
    if (b.dataset.song) audio.play(Number(b.dataset.song));
    if (b.dataset.stem) { const s = b.dataset.stem as Stem; audio.setStem(s, !audio.stems[s]); }
  });
  $<HTMLInputElement>('#m-vol').addEventListener('input', (e) => audio.setVolume(Number((e.target as HTMLInputElement).value)));
  const sync = () => {
    deck.classList.toggle('on', audio.playing);
    $('#now-title').textContent = audio.song.title;
    $('#now-mood').textContent = audio.song.mood;
    $$('[data-song]', deck).forEach((b, i) => b.classList.toggle('on', i === audio.index));
    $$('[data-stem]', deck).forEach((b) => b.setAttribute('aria-pressed', String(audio.stems[b.dataset.stem as Stem])));
  };
  audio.onChange(sync);
  sync();
  const data = new Uint8Array(128);
  let live = false;
  const draw = () => {
    if (!live) return;
    audio.analyser?.getByteFrequencyData(data);
    g.clearRect(0, 0, 600, 150);
    const N = 30;
    for (let i = 0; i < N; i++) {
      const v = audio.playing ? data[Math.floor(Math.pow(i / N, 1.4) * 76) + 1] / 255 : 0.03, h = Math.max(1, Math.round(v * 13));
      for (let k = 0; k < h; k++) { g.fillStyle = k > 9 ? '#f0438f' : k > 6 ? '#f6b631' : songs[audio.index].color; g.fillRect(i * 20 + 2, 144 - k * 11, 16, 8); }
    }
  };
  gsap.ticker.add(draw);
  registerApp('music', { start: () => { live = true; }, stop: () => { live = false; } });
}

function mail() {
  const form = $<HTMLFormElement>('#mail-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(String(d.get('subject')))}&body=${encodeURIComponent(String(d.get('body')))}`;
  });
  const copy = $('#copy-mail');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.mail!); copy.textContent = 'Copied'; } catch { copy.textContent = copy.dataset.mail!; }
    setTimeout(() => (copy.textContent = 'Copy my address'), 3000);
  });
}

export function initApps() {
  tablist($('#win-about .pick'));
  games(); renders(); skills(); bugs(); music(); mail();
  $$('[data-compare]').forEach((c) => $('input', c).addEventListener('input', (e) => c.style.setProperty('--x', `${(e.target as HTMLInputElement).value}%`)));

  // Labs: fetch Three.js only when someone opens one.
  type Lab = { start(): void; stop(): void; resize(): void };
  const lab = (id: string, load: () => Promise<{ create: (el: HTMLElement) => Lab }>) => {
    let inst: Lab | null = null, open = false;
    registerApp(id, {
      async start() {
        open = true;
        const host = $(`[data-lab="${id}"]`);
        try { inst ??= (await load()).create(host); $('.wait', host)?.remove(); } catch (err) { console.warn(err); $('.wait', host).textContent = 'This lab needs WebGL.'; return; }
        if (open) { inst.resize(); inst.start(); }
      },
      stop() { open = false; inst?.stop(); },
      resize() { inst?.resize(); },
    });
  };
  lab('shaders', () => import('../gl/shader-lab'));
  lab('vfx', () => import('../gl/vfx-lab'));
}
