// Everything lying on the table. Each function builds one object and says what it does when touched.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, ball, box, C, cyl, decal, lathe, makeProp, plane, toon, tube, type Prop } from '../kit';
import { hop, pick, rnd, spray, wobble } from '../moves';
import { fill, label, star, type } from '../print';

type Imgs = Record<string, HTMLImageElement | null>;
const world = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

// ------------------------------------------------------------- the console and its games
export function console16(img: Imgs): Prop {
  const p = makeProp('console', 'Games', 2.55, 0, 1.15, -0.13, { app: 'games', top: 1.6 });
  add(p.in, box(4.0, 0.5, 2.7, 0.14), C.red, 0, 0.36, 0);
  add(p.in, box(4.05, 0.16, 2.75, 0.06), C.crimson, 0, 0.12, 0);
  add(p.in, cyl(1.12, 1.2, 0.2, 48), C.red, 0.35, 0.68, -0.15);
  add(p.in, cyl(0.98, 0.98, 0.04, 48), C.crimson, 0.35, 0.79, -0.15);
  add(p.in, box(1.36, 0.1, 0.34, 0.03), C.ink, 0.35, 0.8, -0.35);
  for (let i = 0; i < 7; i++) add(p.in, box(0.62, 0.05, 0.07, 0.02), '#8e0c14', -1.45, 0.62, -1.0 + i * 0.16);
  for (const [i, c] of [C.ink, C.slate, C.slate].entries()) add(p.in, box(0.42, 0.1, 0.22, 0.05), c, -1.45, 0.64, 0.35 + i * 0.3);
  decal(p.in, 1.1, 0.46, label.badge16(), 0.35, 0.625, 1.02, 'top');
  for (const x of [-1.2, -0.62]) { const s = add(p.in, cyl(0.17, 0.17, 0.1, 24), C.ink, x, 0.36, 1.35); s.rotation.x = Math.PI / 2; const k = add(p.in, cyl(0.12, 0.12, 0.24, 20), C.yellow, x, 0.36, 1.45); k.rotation.x = Math.PI / 2; }
  add(p.in, box(0.8, 0.18, 0.06, 0.06), C.silver, 0.5, 0.36, 1.35);
  for (const [i, c] of [C.green, C.cyan, C.yellow].entries()) { const b = add(p.in, cyl(0.13, 0.13, 0.08, 24), c, 1.1 + i * 0.32, 0.36, 1.36); b.rotation.x = Math.PI / 2; }

  const cart = new THREE.Group();
  add(cart, box(1.22, 1.0, 0.24, 0.05), C.blue, 0, 0.5, 0);
  decal(cart, 1.0, 0.7, label.cart(img.nowayout, 'NO WAY OUT'), 0, 0.56, 0.125);
  cart.position.set(0.35, 0.66, -0.35);
  p.in.add(cart);
  p.poke = () => {
    gsap.timeline().to(cart.position, { y: 2.2, duration: 0.28, ease: 'power2.out' }).to(cart.rotation, { y: '+=6.2832', duration: 0.4 }, '<').to(cart.position, { y: 0.66, duration: 0.2, ease: 'power3.in' }).add(() => audio.sfx.thud());
    hop(p, 0.2);
    audio.sfx.coin();
    return 'Blow on the cartridge first.';
  };
  return p;
}
/** Yellow leads running off towards the viewer. */
export function cables(scene: THREE.Object3D) {
  const m = toon(C.yellow);
  add(scene, tube([[1.5, 0.34, 2.75], [1.75, 0.12, 3.3], [3.2, 0.07, 3.2], [4.4, 0.07, 2.6], [6.2, 0.07, 2.95], [9, 0.07, 2.5]], 0.065, 90), m);
  add(scene, tube([[2.1, 0.34, 2.68], [2.4, 0.12, 3.05], [3.4, 0.07, 2.85], [4.7, 0.16, 2.95], [6.4, 0.07, 2.6], [9, 0.07, 2.9]], 0.065, 90), m);
}
export function gameBox(id: string, name: string, img: HTMLImageElement | null, c: string, x: number, z: number, ry: number, y = 0): Prop {
  const p = makeProp(id, name, x, y, z, ry, { app: `games:${id}`, top: 0.5 });
  add(p.in, box(1.5, 0.3, 2.0, 0.03), C.white, 0, 0.16, 0);
  add(p.in, box(1.53, 0.06, 2.03, 0.02), c, 0, 0.29, 0);
  add(p.in, box(0.1, 0.32, 2.03, 0.02), c, -0.72, 0.165, 0);
  decal(p.in, 1.44, 1.94, label.game(img, name.toUpperCase(), c), 0, 0.325, 0, 'top');
  p.poke = () => { hop(p, 0.5); audio.sfx.open(); return `Loading ${name}.`; };
  return p;
}

// ------------------------------------------------------------- drum machine
const PADS: ('kick' | 'snare' | 'hat' | 'note')[] = ['note', 'note', 'note', 'note', 'note', 'note', 'note', 'note', 'hat', 'hat', 'snare', 'snare', 'kick', 'kick', 'hat', 'snare'];
export function drumMachine(): Prop {
  const p = makeProp('drums', 'Music', -4.75, 0, 2.95, 0.17, { app: 'music', top: 1.1 });
  const g = new THREE.Group();
  g.rotation.x = 0.055;
  g.position.y = 0.1;
  p.in.add(g);
  add(g, box(4.3, 0.6, 3.3, 0.09), C.cream, 0, 0.3, 0);
  add(g, box(4.34, 0.14, 3.34, 0.05), C.tan, 0, 0.07, 0);
  decal(g, 4.1, 3.12, label.drum(), 0, 0.606, 0, 'top');
  const padGeo = box(0.42, 0.16, 0.42, 0.05), pads: THREE.Mesh[] = [];
  const padMat = () => toon(C.slate, { map: undefined, mid: 0.8, dark: 0.4 }).clone();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const m = add(g, padGeo, padMat(), 0.18 + c * 0.505, 0.68, -0.62 + r * 0.505); m.userData.pad = r * 4 + c; pads.push(m); }
  add(g, cyl(0.42, 0.44, 0.14, 40), C.coal, -1.1, 0.67, 0.45);
  add(g, cyl(0.34, 0.36, 0.06, 40), C.slate, -1.1, 0.76, 0.45);
  add(g, cyl(0.07, 0.07, 0.05, 20), C.ink, -1.0, 0.79, 0.62);
  for (const [i, x] of [0.4, 0.75].entries()) { add(g, cyl(0.1, 0.11, 0.16, 24), i ? C.orange : C.silver, x + 0.55, 0.68, -1.1); }
  // screen
  const s = new THREE.Group();
  s.position.set(-1.05, 0.62, -1.32);
  s.rotation.x = -0.5;
  add(s, box(2.0, 0.85, 0.32, 0.05), C.ink, 0, 0.36, 0);
  const lcd = label.lcd();
  decal(s, 1.55, 0.5, lcd, 0, 0.38, 0.17, 'front', { glow: 1 });
  g.add(s);

  let eq = [3, 5, 2, 4, 6, 3, 2];
  const show = () => lcd.redraw((c, w, h) => { fill(c, C.green, 0, 0, w, h); type(c, audio.playing ? audio.song.title : 'press a pad', 24, 46, 46, C.white, { align: 'left', max: 460, font: '"Bricolage Grotesque Variable", sans-serif' }); star(c, 60, 112, 28, C.red, 8, 0.5); eq.forEach((v, i) => { for (let k = 0; k < v; k++) fill(c, C.white, 120 + i * 52, 134 - k * 10, 42, 6); }); });
  show();
  audio.onChange(show);

  const cubeGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34), cubeMats = [C.orange, C.pink, C.lime, C.cyan, C.yellow].map((c) => toon(c));
  const lit = [C.orange, C.pink, C.lime, C.cyan].map((c) => new THREE.Color(c)), rest = new THREE.Color(C.slate);
  const flash = (i: number, big = false) => {
    const pad = pads[i], u = (pad.material as THREE.ShaderMaterial).uniforms;
    u.color.value.copy(lit[i % 4]); u.glow.value = 1;
    gsap.delayedCall(0.14, () => { u.color.value.copy(rest); u.glow.value = 0; });
    gsap.timeline().to(pad.position, { y: 0.61, duration: 0.05 }).to(pad.position, { y: 0.68, duration: 0.25 });
    // a cube springs up out of the pad
    const cube = new THREE.Mesh(cubeGeo, cubeMats[i % cubeMats.length]);
    cube.castShadow = cube.receiveShadow = true;
    cube.position.copy(pad.position);
    cube.scale.setScalar(0.1);
    g.add(cube);
    const h = big ? rnd(1.5, 2.2) : rnd(0.55, 0.95);
    gsap.timeline({ onComplete: () => void g.remove(cube) }).to(cube.scale, { x: 1, y: 1, z: 1, duration: 0.12, ease: 'back.out(3)' }).to(cube.position, { y: 0.8 + h, duration: 0.32, ease: 'power2.out' }, 0).to(cube.rotation, { y: 2.2, x: big ? 1.6 : 0, duration: 0.7 }, 0).to(cube.position, { y: 0.8, duration: 0.3, ease: 'power2.in' }, 0.34).to(cube.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.1 });
  };
  audio.onHit((k) => { const opts = PADS.map((t, i) => (t === k ? i : -1)).filter((i) => i >= 0); flash(pick(opts)); });
  p.beat = () => { eq = eq.map(() => Math.floor(rnd(1, 8))); show(); };
  p.poke = (hit) => {
    const i = hit?.userData.pad as number | undefined;
    if (i === undefined) { hop(p, 0.15); return 'Opening the tape deck.'; }
    flash(i, true);
    audio.pad(PADS[i], i);
    return ' '; // a pad just plays; it doesn't open the program
  };
  return p;
}

// ------------------------------------------------------------- small electronics
export function discman(): Prop {
  const p = makeProp('discman', 'Skip to the next song', -1.35, 0, 1.15, 0.3, { top: 0.5 });
  add(p.in, cyl(1.08, 1.12, 0.22, 56), C.green, 0, 0.16, 0);
  add(p.in, box(1.5, 0.2, 0.7, 0.08), C.green, 0, 0.16, 0.72);
  add(p.in, cyl(1.12, 1.06, 0.1, 56), C.forest, 0, 0.06, 0);
  const lid = new THREE.Group();
  add(lid, cyl(0.98, 1.04, 0.1, 56), C.lime, 0, 0.3, 0);
  const d = decal(lid, 1.36, 1.36, label.cd(), 0, 0.356, 0, 'top');
  p.in.add(lid);
  for (let i = 0; i < 4; i++) add(p.in, box(0.2, 0.06, 0.1, 0.03), C.silver, -0.4 + i * 0.27, 0.28, 0.95);
  p.tick = () => { if (audio.playing) d.rotation.z -= 0.02; };
  p.poke = () => { hop(p, 0.3); audio.next(); return `Now playing: ${audio.song.title}`; };
  return p;
}
export function tama(): Prop {
  const p = makeProp('tama', 'Feed the pixel pet', 0.35, 0, 2.55, 0.25, { top: 0.6 });
  const e = add(p.in, ball(0.52, 32), toon(C.teal, { gloss: 1 }), 0, 0.24, 0);
  e.scale.set(0.92, 0.5, 1.12);
  const s = decal(p.in, 0.6, 0.6, label.tama(), 0, 0.5, -0.06, 'top');
  s.rotation.x = -Math.PI / 2 + 0.06;
  for (let i = 0; i < 3; i++) add(p.in, ball(0.06, 12), C.yellow, -0.18 + i * 0.18, 0.43 - Math.abs(i - 1) * 0.01, 0.36);
  p.poke = () => { hop(p, 0.5, 6.2832); [0, 1, 2].forEach((i) => audio.tone(880 * (1 + i * 0.25), 0.06, 'square', 0.06, 1, i * 0.08)); return pick(['Beep! It wants chai.', 'It evolved into an intern.', 'Happiness: 100']); };
  return p;
}
export function phone(): Prop {
  const p = makeProp('phone', 'Contact', 4.15, 0, 3.75, -0.5, { app: 'mail', top: 0.7 });
  const b = add(p.in, box(0.86, 0.34, 2.0, 0.12), C.teal, 0, 0.18, 0);
  decal(p.in, 0.76, 1.78, label.phone(), 0, 0.356, 0, 'top', { mid: 1 });
  const a = add(p.in, cyl(0.07, 0.09, 1.0, 14), C.ink, -0.28, 0.2, -1.4);
  a.rotation.x = Math.PI / 2;
  p.poke = () => { gsap.fromTo(p.in.rotation, { z: -0.12 }, { z: 0.12, duration: 0.05, repeat: 13, yoyo: true, onComplete: () => void (p.in.rotation.z = 0) }); hop(b, 0.06); for (let i = 0; i < 6; i++) audio.tone(i % 2 ? 1046 : 1318, 0.07, 'square', 0.06, 1, i * 0.08); return "Ring ring. It's for me."; };
  return p;
}
export function speaker(): Prop {
  const p = makeProp('speaker', 'Music on or off', 8.1, 0, -1.9, -0.38, { top: 3 });
  add(p.in, box(2.7, 2.7, 1.7, 0.1), C.red, 0, 1.36, 0);
  add(p.in, box(2.5, 0.3, 1.74, 0.05), C.silver, 0, 2.55, 0);
  const c = new THREE.Group();
  c.position.set(0, 1.18, 0.86);
  c.rotation.x = Math.PI / 2;
  add(c, cyl(1.02, 1.02, 0.1, 48), C.silver);
  add(c, cyl(0.9, 0.9, 0.12, 48), C.ink);
  add(c, cyl(0.66, 0.5, 0.16, 48), C.coal);
  add(c, ball(0.28, 24), C.grey, 0, 0.05, 0);
  p.in.add(c);
  p.beat = () => void gsap.fromTo(c.scale, { x: 1.08, z: 1.08, y: 1.5 }, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'power2.out' });
  p.poke = () => { audio.toggle(); hop(p, 0.15); return audio.playing ? `Now playing: ${audio.song.title}` : 'Shh.'; };
  return p;
}

// ------------------------------------------------------------- shelf, box, paper
export function tapes(): Prop {
  const p = makeProp('tapes', 'Tools', 4.7, 0, -0.95, -0.12, { app: 'tools', top: 3 });
  const set: [string, string, string, string, string, number][] = [
    ['REALWORN', C.green, C.white, C.red, '道具', 2.7], ['REALDUST', C.white, C.ink, C.blue, '作', 2.7], ['SWAYFIELD', C.yellow, C.forest, C.ink, '新', 2.55], ['REALINDEX', C.hot, C.white, C.yellow, '具', 2.7], ['PS2CC', C.blue, C.gold, C.red, 'ゲ', 2.45],
  ];
  const t = set.map(([n, bg, fg, top, w, h], i) => {
    const b = new THREE.Group();
    b.position.x = -0.92 + i * 0.46;
    add(b, box(0.43, h, 1.5, 0.02), C.ink, 0, h / 2, 0);
    decal(b, 0.43, h - 0.02, label.spine(n, bg, fg, top, w), 0, h / 2, 0.756, 'front', { mid: 1 });
    if (i === 4) { b.rotation.z = -0.13; b.position.x += 0.14; }
    p.in.add(b);
    return b;
  });
  p.poke = () => { t.forEach((b, i) => gsap.timeline({ delay: i * 0.05 }).to(b.position, { z: 0.7, y: 0.15, duration: 0.14, ease: 'power2.out' }).to(b.position, { z: 0, y: 0, duration: 0.4, ease: 'bounce.out' })); [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => audio.pluck(i), i * 50)); return 'Five tools. All open source.'; };
  return p;
}
export function retailBox(): Prop {
  const p = makeProp('box', 'Skill graph', -6.35, 0, -0.35, 0.42, { app: 'skills', top: 2.9 });
  const g = new THREE.Group();
  g.rotation.x = -0.1;
  p.in.add(g);
  add(g, box(3.1, 2.5, 0.75, 0.03), C.blue, 0, 1.25, -0.1);
  decal(g, 3.06, 2.46, label.handheld(), 0, 1.25, 0.282, 'front', { mid: 1 });
  p.poke = () => { hop(p, 0.35); audio.sfx.unlock(); return 'Level up!'; };
  return p;
}
export function magazine(): Prop {
  const p = makeProp('mag', 'About me', 6.35, 0, 4.15, -0.22, { app: 'about', top: 0.4 });
  add(p.in, box(2.7, 0.1, 3.5, 0.02), C.white, 0, 0.07, 0);
  add(p.in, box(0.08, 0.11, 3.5, 0.02), C.red, -1.34, 0.07, 0);
  const cover = new THREE.Group();
  cover.position.x = -1.35;
  decal(cover, 2.7, 3.49, label.mag(), 1.35, 0.126, 0, 'top', { side: THREE.DoubleSide, mid: 1 });
  p.in.add(cover);
  p.poke = () => { gsap.timeline().to(cover.rotation, { z: 0.6, duration: 0.25, ease: 'power2.out' }).to(cover.rotation, { z: 0, duration: 0.5, ease: 'bounce.out' }); audio.hiss(0.2, 3000, 0.2); return 'Exclusive interview inside.'; };
  return p;
}
export function photos(img: Imgs): Prop {
  const p = makeProp('photos', 'Look through the photos', -2.55, 0, 3.6, 0.2, { app: 'renders', top: 0.4 });
  const cards = (['kitchen', 'woods', 'shop'] as const).map((k, i) => {
    const c = new THREE.Group();
    c.position.set(-0.5 + i * 0.55, 0.02 + i * 0.025, (i % 2) * 0.25);
    c.rotation.y = [0.35, -0.12, -0.42][i];
    add(c, box(1.06, 0.02, 1.24, 0.008), C.white, 0, 0.01, 0);
    decal(c, 1.04, 1.22, label.photo(img[k]), 0, 0.024, 0, 'top', { mid: 1 });
    p.in.add(c);
    return c;
  });
  p.poke = () => { cards.forEach((c, i) => gsap.timeline({ delay: i * 0.06 }).to(c.position, { y: 0.9, duration: 0.2, ease: 'power2.out' }).to(c.rotation, { y: '+=6.2832', duration: 0.5 }, '<').to(c.position, { y: 0.02 + i * 0.025, duration: 0.25, ease: 'power2.in' })); audio.sfx.key(); return 'Nineteen scenes in the gallery.'; };
  return p;
}
export function floppy(): Prop {
  const p = makeProp('floppy', 'Résumé', -0.75, 0, 4.0, -0.3, { app: 'resume', top: 0.4 });
  add(p.in, box(1.05, 0.08, 1.05, 0.03), C.violet, 0, 0.05, 0);
  decal(p.in, 1.02, 1.02, label.floppy(), 0, 0.095, 0, 'top', { mid: 1 });
  p.poke = () => { hop(p, 0.6, 6.2832); audio.sfx.key(); return 'Saving to disk.'; };
  return p;
}

// ------------------------------------------------------------- snacks
export function can(): Prop {
  const p = makeProp('can', 'Shader lab', -2.75, 0, 0.35, 0, { app: 'shaders', top: 2.1 });
  const tex = label.can();
  tex.wrapS = THREE.RepeatWrapping;
  const body = add(p.in, new THREE.CylinderGeometry(0.56, 0.56, 1.5, 48, 1, true), toon('#ffffff', { map: tex, mid: 0.94, dark: 0.55, gloss: 0 }), 0, 0.93, 0);
  body.rotation.y = -1.8;
  add(p.in, lathe([[0.42, 0], [0.5, 0.02], [0.56, 0.18]]), C.silver);
  add(p.in, lathe([[0.56, 1.68], [0.47, 1.83], [0.49, 1.87], [0.45, 1.87], [0.43, 1.82], [0, 1.82]]), C.silver);
  add(p.in, box(0.16, 0.02, 0.3, 0.01), C.grey, 0, 1.85, 0.06);
  const fizz = new THREE.SphereGeometry(0.1, 12, 10), mats = [C.pink, C.yellow, C.white].map((c) => toon(c));
  p.poke = () => { gsap.to(body.rotation, { y: '+=12.566', duration: 1.4, ease: 'power3.out' }); hop(p, 0.35); spray(world(p.root).add(new THREE.Vector3(0, 2, 0)), fizz, mats, 16, { up: 7, out: 1.6 }); audio.hiss(0.6, 4200, 0.2, 'highpass'); return 'Tastes like UV unwrapping.'; };
  return p;
}
export function bottle(): Prop {
  const p = makeProp('bottle', 'Flick the bottle', 7.35, 0, 0.75, 0.3, { top: 3 });
  const glass = toon(C.forest, { gloss: 1, mid: 0.9 });
  add(p.in, lathe([[0, 0], [0.6, 0], [0.66, 0.1], [0.66, 1.4], [0.52, 1.85], [0.26, 2.15], [0.24, 2.5], [0.31, 2.52], [0.31, 2.66], [0.2, 2.66], [0.2, 2.4]]), glass);
  add(p.in, new THREE.CylinderGeometry(0.672, 0.672, 0.82, 48, 1, true), toon('#ffffff', { map: label.bottle(), mid: 0.95, dark: 0.55 }), 0, 0.82, 0).rotation.y = -2.05;
  const st = add(p.in, cyl(0.06, 0.06, 1.2, 12), C.red, 0.12, 2.95, 0);
  st.rotation.z = -0.22;
  p.poke = () => { wobble(p.in, 0.25); audio.pluck(6, 'sine', 0.3); return 'Contains 0% bugs. Allegedly.'; };
  return p;
}
export function mug(): Prop {
  const p = makeProp('mug', 'Sip the chai', -7.35, 0, 1.15, 0.2, { top: 1.3 });
  add(p.in, lathe([[0, 0], [0.48, 0], [0.55, 0.06], [0.55, 1.05], [0.48, 1.05], [0.48, 0.9], [0, 0.9]]), C.white);
  add(p.in, new THREE.CylinderGeometry(0.555, 0.555, 0.8, 40, 1, true), toon('#ffffff', { map: label.mug(), mid: 0.96, dark: 0.6 }), 0, 0.52, 0).rotation.y = -1.32;
  add(p.in, cyl(0.47, 0.47, 0.02), '#8a4a1c', 0, 0.94, 0);
  const h = add(p.in, new THREE.TorusGeometry(0.28, 0.085, 12, 28), C.white, 0.62, 0.52, 0);
  h.scale.y = 1.15;
  const steam = [0, 1, 2].map((i) => { const s = add(p.in, new THREE.TorusGeometry(0.16, 0.05, 8, 24), toon(C.white, { glow: 1 }), 0, 1.3, 0, false); s.rotation.x = Math.PI / 2; s.userData.o = i / 3; return s; });
  p.tick = (t) => steam.forEach((s) => { const k = (t * 0.35 + s.userData.o) % 1; s.position.set(Math.sin(k * 5 + s.userData.o * 9) * 0.1, 1.05 + k * 1.2, 0); s.scale.setScalar(Math.sin(k * Math.PI) * (0.5 + k)); });
  p.poke = () => { gsap.timeline().to(p.in.rotation, { z: 0.45, duration: 0.2 }).to(p.in.position, { y: 0.5, duration: 0.2 }, '<').to(p.in.rotation, { z: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' }).to(p.in.position, { y: 0, duration: 0.3, ease: 'bounce.out' }, '<'); audio.hiss(0.4, 900, 0.2); return pick(['HP restored.', 'Adrak wali chai. The good kind.', 'Compile time is chai time.']); };
  return p;
}

// ------------------------------------------------------------- friends
export function cat(): Prop {
  const p = makeProp('cat', 'Pet the cat', 7.95, 2.7, -2.0, -0.42, { top: 2 });
  const fur = toon('#26222e', { mid: 0.72, dark: 0.35 }), eye = toon(C.gold, { glow: 1 });
  add(p.in, lathe([[0, 0], [0.62, 0], [0.7, 0.16], [0.56, 0.7], [0.32, 1.15], [0, 1.2]]), fur);
  for (const k of [-1, 1]) { const l = add(p.in, ball(0.17, 18), fur, k * 0.24, 0.1, 0.55); l.scale.set(1, 0.65, 1.3); }
  const head = new THREE.Group();
  head.position.set(0, 1.32, 0.1);
  const hm = add(head, ball(0.5, 30), fur);
  hm.scale.set(1.06, 0.9, 0.9);
  for (const k of [-1, 1]) { const e = add(head, new THREE.ConeGeometry(0.19, 0.4, 4), fur, k * 0.31, 0.48, 0); e.rotation.set(0, Math.PI / 4, -k * 0.22); const i = add(head, new THREE.ConeGeometry(0.1, 0.24, 3), C.pink, k * 0.3, 0.44, 0.11, false); i.rotation.z = -k * 0.22; }
  const eyes = new THREE.Group();
  for (const k of [-1, 1]) { const e = add(eyes, ball(0.13, 18), eye, k * 0.19, 0.06, 0.38, false); e.scale.z = 0.5; const q = add(eyes, ball(0.07, 12), C.ink, k * 0.19, 0.06, 0.44, false); q.scale.set(0.55, 1.35, 0.5); }
  head.add(eyes);
  add(head, ball(0.045, 10), C.pink, 0, -0.09, 0.45, false);
  p.in.add(head);
  const collar = add(p.in, new THREE.TorusGeometry(0.33, 0.06, 10, 30), C.hot, 0, 1.0, 0.04);
  collar.rotation.x = Math.PI / 2 + 0.15;
  add(p.in, ball(0.09, 14), C.gold, 0, 0.94, 0.38);
  const tail = add(p.in, tube([[0.4, 0.12, -0.4], [1.0, 0.1, -0.3], [1.15, 0.2, 0.3], [0.95, -0.5, 0.75], [0.95, -0.9, 0.8]], 0.1, 40), fur);
  let pets = 0;
  p.tick = (t) => { head.rotation.z = Math.sin(t * 0.8) * 0.05; tail.rotation.y = Math.sin(t * 1.6) * 0.08; eyes.scale.y = t % 4.3 < 0.12 ? 0.1 : 1; };
  p.beat = () => void gsap.fromTo(head.position, { y: 1.27 }, { y: 1.32, duration: 0.35 });
  p.poke = () => { pets++; hop(p, 0.35); gsap.timeline().to(head.rotation, { x: 0.3, duration: 0.15 }).to(head.rotation, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' }); pets % 3 === 0 ? audio.sfx.purr() : audio.sfx.meow(); return pets === 1 ? 'Meow.' : pets % 3 === 0 ? 'Prrrrrrr.' : `Pet count: ${pets}`; };
  return p;
}
export function ufo(): Prop {
  const p = makeProp('ufo', 'Wave at the UFO', -7.6, 5.0, -3.6, 0, { top: 0.8 });
  add(p.in, lathe([[0, -0.3], [0.8, -0.28], [1.7, 0], [1.75, 0.07], [0.9, 0.34], [0.8, 0.36], [0, 0.36]]), toon(C.cyan, { gloss: 0 }));
  add(p.in, lathe([[1.74, 0.0], [1.78, 0.05], [1.72, 0.1]]), C.ink);
  const d = add(p.in, ball(0.78, 32), toon(C.ink, { gloss: 1, mid: 1 }), 0, 0.34, 0);
  d.scale.y = 0.85;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; add(p.in, ball(0.1, 12), i % 2 ? C.yellow : C.red, Math.cos(a) * 1.35, 0.2, Math.sin(a) * 1.35, false); }
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = -1.9;
  p.in.add(beam);
  let boost = 0;
  p.tick = (t) => { const [bx, by] = p.root.userData.base ?? [-7.6, 5.0]; p.root.position.x = bx + Math.sin(t * 0.5) * 0.5; p.root.position.y = by + Math.sin(t * 1.1) * 0.16; p.in.rotation.y = t * 0.8 + boost; p.root.rotation.z = Math.sin(t * 0.7) * 0.08; };
  p.poke = () => { gsap.timeline().to(beam.material, { opacity: 0.55, duration: 0.15 }).to(beam.material, { opacity: 0, duration: 0.6, delay: 0.7 }); gsap.to({ v: boost }, { v: boost + 12, duration: 1.4, ease: 'power3.out', onUpdate() { boost = (this.targets()[0] as { v: number }).v; } }); audio.tone(300, 0.9, 'sine', 0.2, 4); return pick(['Take me to your lead artist.', 'We come in 60 fps.', 'Beam me a job offer.']); };
  return p;
}
export function ladybug(): Prop {
  const p = makeProp('bug', 'Bug hunt', -4.6, 0, 0.95, 0.5, { app: 'bugs', top: 1.1 });
  const shell = add(p.in, new THREE.SphereGeometry(0.62, 36, 20, 0, 6.2832, 0, Math.PI / 2), toon(C.red, { gloss: 1 }), 0, 0.06, 0);
  shell.scale.set(1.1, 1, 1);
  const line = add(p.in, new THREE.TorusGeometry(0.63, 0.025, 8, 40, Math.PI), C.ink, 0, 0.06, 0, false);
  line.rotation.y = Math.PI / 2;
  for (const [a, b] of [[0.6, 0.9], [-0.6, 0.9], [1.1, 0.5], [-1.1, 0.5], [0.5, 2.0], [-0.5, 2.0], [1.2, 2.3], [-1.2, 2.3]]) { const x = Math.sin(a) * Math.sin(b), y = Math.abs(Math.cos(a)) * 0.9, z = -Math.cos(b) * 0.55; const n = new THREE.Vector3(x, y, z).normalize(); const d = add(p.in, ball(0.1, 14), C.ink, n.x * 0.66, 0.06 + n.y * 0.58, n.z * 0.6, false); d.scale.setScalar(0.85); }
  add(p.in, ball(0.34, 24), C.ink, 0, 0.26, 0.52);
  const pupils: THREE.Mesh[] = [];
  for (const k of [-1, 1]) { add(p.in, ball(0.15, 18), C.white, k * 0.16, 0.46, 0.72); pupils.push(add(p.in, ball(0.07, 12), C.ink, k * 0.15, 0.46, 0.84, false)); const an = add(p.in, cyl(0.02, 0.02, 0.4, 8), C.ink, k * 0.2, 0.72, 0.55); an.rotation.z = -k * 0.5; add(p.in, ball(0.055, 10), C.yellow, k * 0.3, 0.9, 0.55); }
  p.tick = (t) => pupils.forEach((q, i) => q.position.set((i ? 1 : -1) * 0.15 + Math.sin(t * 1.4) * 0.03, 0.46 + Math.cos(t * 1.1) * 0.02, 0.84));
  p.poke = () => { hop(p, 0.6, 6.2832); audio.tone(180, 0.3, 'sawtooth', 0.06, 1.6); return pick(["I'm not a bug. I'm a feature.", 'Seven of my cousins are in there.']); };
  return p;
}
export function bomb(): Prop {
  const p = makeProp('bomb', 'VFX lab', 5.55, 0, 1.95, 0.1, { app: 'vfx', top: 1.9 });
  const b = add(p.in, ball(0.76, 48), toon('#ffffff', { map: label.eye(), gloss: 0, mid: 0.92, dark: 0.5 }), 0, 0.76, 0);
  b.rotation.set(-0.35, -Math.PI / 2 - 0.1, 0);
  b.rotation.order = 'YXZ';
  add(p.in, cyl(0.2, 0.24, 0.2, 24), C.hot, 0.05, 1.52, -0.12);
  add(p.in, tube([[0.05, 1.6, -0.12], [0.1, 1.85, -0.1], [0.3, 2.0, 0], [0.5, 1.95, 0.05]], 0.06, 24), C.yellow);
  const sp = add(p.in, new THREE.OctahedronGeometry(0.17), toon(C.orange, { glow: 1 }), 0.52, 1.95, 0.05, false);
  const geo = new THREE.BoxGeometry(0.22, 0.22, 0.22), st = new THREE.OctahedronGeometry(0.2), mats = [C.pink, C.yellow, C.red, C.cyan, C.white].map((c) => toon(c));
  p.tick = (t) => { sp.scale.setScalar(0.8 + Math.sin(t * 20) * 0.3); sp.rotation.y = t * 9; };
  p.poke = () => {
    gsap.timeline().to(p.in.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.35, ease: 'power2.in' }).add(() => { const w = world(p.root).add(new THREE.Vector3(0, 0.8, 0)); spray(w, geo, mats, 34, { up: 9, out: 5 }); spray(w, st, mats, 18, { up: 7, out: 6 }); audio.sfx.boom(); document.dispatchEvent(new CustomEvent('shake')); }).set(p.in.scale, { x: 0.01, y: 0.01, z: 0.01 }).to(p.in.scale, { x: 1, y: 1, z: 1, duration: 0.9, delay: 0.5, ease: 'elastic.out(1, 0.5)' });
    return 'Boom. One draw call.';
  };
  return p;
}
export function d20(): Prop {
  const p = makeProp('d20', 'Roll the die', 1.25, 0, 4.75, 0.2, { top: 1 });
  const geo = new THREE.IcosahedronGeometry(0.42);
  const m = add(p.in, geo, toon(C.violet, { mid: 0.8, dark: 0.45, gloss: 0 }), 0, 0.36, 0);
  const tex = label.tag('20', '');
  const num = (n: number) => tex.redraw((c, w, h) => { c.clearRect(0, 0, w, h); type(c, String(n), w / 2, h / 2, 150, C.white, { out: C.ink, ow: 30 }); });
  num(20);
  const d = decal(p.in, 1.1, 0.43, tex, 0, 0.8, 0.1, 'top');
  d.rotation.x = -0.9;
  p.poke = () => {
    const n = 1 + Math.floor(Math.random() * 20);
    gsap.timeline().to(p.in.position, { y: 1.6, duration: 0.3, ease: 'power2.out' }).to(m.rotation, { x: `+=${rnd(8, 14)}`, z: `+=${rnd(8, 14)}`, duration: 0.9, ease: 'power2.out' }, '<').to(p.in.position, { y: 0, duration: 0.5, ease: 'bounce.out' }, 0.3);
    for (let i = 0; i < 6; i++) setTimeout(() => { audio.sfx.tick(); num(1 + Math.floor(Math.random() * 20)); }, i * 110);
    setTimeout(() => { num(n); audio.sfx.thud(); if (n === 20) { audio.sfx.win(); spray(world(p.root).setY(1), geo, [toon(C.gold)], 20, { s: [0.2, 0.5] }); } }, 760);
    return n === 20 ? 'Natural 20! Now you have to hire me.' : n === 1 ? 'Natural 1. The build is red.' : `You rolled ${n}.`;
  };
  return p;
}
export { plane };
