// Everything on the table. Each function builds one object and says what it does when touched.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, ball, box, C, cyl, decal, lathe, makeProp, toon, tube, type Prop } from '../kit';
import { lift, pick, stir } from '../moves';
import { fill, label, type } from '../print';

const F = '"Bricolage Grotesque Variable", sans-serif';

// ------------------------------------------------------------- games
export function console16(): Prop {
  const p = makeProp('console', 'Games', 0.5, 0, 2.05, 0, { app: 'games', top: 1.6 });
  add(p.in, box(3.9, 0.5, 2.5, 0.12), C.paper, 0, 0.36, 0);
  add(p.in, box(3.94, 0.16, 2.54, 0.06), C.grey, 0, 0.12, 0);
  add(p.in, cyl(1.02, 1.08, 0.18, 56), C.paper, 0.1, 0.67, -0.1);
  add(p.in, cyl(0.9, 0.9, 0.04, 56), C.silver, 0.1, 0.77, -0.1);
  add(p.in, box(1.3, 0.1, 0.32, 0.03), C.ink, 0.1, 0.78, -0.3);
  for (const x of [-1.45, 1.6]) { add(p.in, cyl(0.26, 0.26, 0.08, 32), C.grey, x, 0.62, 0.72); add(p.in, cyl(0.2, 0.2, 0.1, 32), C.silver, x, 0.64, 0.72); }
  add(p.in, box(0.1, 0.03, 0.2, 0.01), C.red, -1.45, 0.62, 1.12);
  for (let i = 0; i < 6; i++) add(p.in, box(0.5, 0.04, 0.06, 0.02), C.grey, -1.5, 0.62, -0.95 + i * 0.16);
  for (const x of [-0.55, 0.55]) { add(p.in, box(0.8, 0.26, 0.06, 0.04), C.slate, x, 0.36, 1.25); add(p.in, box(0.6, 0.1, 0.08, 0.02), C.ink, x, 0.34, 1.26); }
  const cart = new THREE.Group();
  add(cart, box(1.16, 0.95, 0.22, 0.05), C.slate, 0, 0.47, 0);
  decal(cart, 0.96, 0.68, label.cart(), 0, 0.53, 0.115, 'front', { mid: 1 });
  cart.position.set(0.1, 0.64, -0.3);
  p.in.add(cart);
  p.poke = () => { stir(2); gsap.timeline().to(cart.position, { y: 1.5, duration: 0.55, ease: 'power3.out' }).to(cart.position, { y: 0.64, duration: 0.5, ease: 'power3.in' }, '+=0.1').add(() => audio.sfx.thud()); audio.sfx.click(); return 'Blow on it first.'; };
  return p;
}
export function gameBox(id: string, name: string, img: HTMLImageElement | null, x: number, z: number, ry: number): Prop {
  const p = makeProp(id, name, x, 0, z, ry, { app: `games:${id}`, top: 0.5 });
  add(p.in, box(1.5, 0.28, 2.0, 0.03), C.slate, 0, 0.15, 0);
  decal(p.in, 1.46, 1.95, label.game(img, name), 0, 0.297, 0, 'top', { mid: 1 });
  p.poke = () => { lift(p, 0.5); audio.sfx.open(); return `Loading ${name}.`; };
  return p;
}
export function gamepad(): Prop {
  const p = makeProp('pad', 'Skill graph', 0.5, 0, 4.75, 0, { app: 'skills', top: 0.7 });
  const s = new THREE.Shape();
  s.moveTo(-0.95, 0.42); s.bezierCurveTo(-0.5, 0.62, 0.5, 0.62, 0.95, 0.42); s.bezierCurveTo(1.28, 0.22, 1.42, -0.5, 1.22, -0.82); s.bezierCurveTo(1.02, -1.02, 0.78, -0.62, 0.62, -0.36); s.bezierCurveTo(0.4, -0.24, -0.4, -0.24, -0.62, -0.36); s.bezierCurveTo(-0.78, -0.62, -1.02, -1.02, -1.22, -0.82); s.bezierCurveTo(-1.42, -0.5, -1.28, 0.22, -0.95, 0.42);
  const body = add(p.in, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.09, bevelSegments: 4, curveSegments: 16 }), toon(C.silver, { mid: 0.85 }), 0, 0.12, 0);
  body.rotation.x = -Math.PI / 2;
  const y = 0.45;
  for (const [w, d] of [[0.14, 0.44], [0.44, 0.14]]) add(p.in, box(w, 0.08, d, 0.02), C.slate, -0.78, y, -0.08);
  ([[0.78, -0.26, C.slate], [0.96, -0.08, C.red], [0.78, 0.1, C.slate], [0.6, -0.08, C.slate]] as const).forEach(([x, z, c]) => add(p.in, cyl(0.085, 0.085, 0.1, 20), c, x, y, z));
  const sticks = [-0.34, 0.34].map((x) => { const g = new THREE.Group(); g.position.set(x, y - 0.02, 0.18); add(g, cyl(0.2, 0.22, 0.06, 28), C.grey); add(g, cyl(0.15, 0.13, 0.16, 28), C.slate, 0, 0.1, 0); p.in.add(g); return g; });
  add(p.in, tube([[0, 0.2, -0.6], [0, 0.1, -1.0], [-0.22, 0.06, -1.2], [-0.5, 0.3, -1.36]], 0.04, 40), C.slate);
  p.poke = () => { stir(1.2); sticks.forEach((g, i) => gsap.to(g.rotation, { keyframes: { x: [0, 0.4, 0, 0], z: [0, 0, i ? 0.4 : -0.4, 0] }, duration: 1.1, ease: 'sine.inOut' })); audio.sfx.key(); navigator.vibrate?.(30); return 'Player one.'; };
  return p;
}

// ------------------------------------------------------------- music
type Pad = 'kick' | 'snare' | 'hat' | 'note';
const PADS: Pad[] = ['note', 'note', 'note', 'note', 'note', 'note', 'note', 'note', 'hat', 'hat', 'snare', 'snare', 'kick', 'kick', 'hat', 'snare'];
export function sampler(): Prop {
  const p = makeProp('drums', 'Music', -6.0, 0, 2.5, 0.1, { app: 'music', top: 1.1 });
  const g = new THREE.Group();
  g.rotation.x = 0.055;
  g.position.y = 0.1;
  p.in.add(g);
  add(g, box(4.3, 0.6, 3.3, 0.09), C.paper, 0, 0.3, 0);
  add(g, box(4.34, 0.14, 3.34, 0.05), C.grey, 0, 0.07, 0);
  decal(g, 4.1, 3.12, label.drum(), 0, 0.606, 0, 'top');
  const geo = box(0.42, 0.16, 0.42, 0.05), pads: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const m = add(g, geo, toon(C.slate).clone(), 0.18 + c * 0.505, 0.68, -0.62 + r * 0.505); m.userData.pad = r * 4 + c; pads.push(m); }
  add(g, cyl(0.42, 0.44, 0.14, 40), C.coal, -1.1, 0.67, 0.45);
  add(g, cyl(0.34, 0.36, 0.06, 40), C.slate, -1.1, 0.76, 0.45);
  add(g, box(0.05, 0.03, 0.16, 0.01), C.red, -1.1, 0.8, 0.25);
  const s = new THREE.Group();
  s.position.set(-1.05, 0.62, -1.32);
  s.rotation.x = -0.5;
  add(s, box(2.0, 0.8, 0.32, 0.05), C.coal, 0, 0.34, 0);
  const lcd = label.lcd();
  decal(s, 1.6, 0.5, lcd, 0, 0.36, 0.17, 'front', { glow: 1 });
  g.add(s);
  const show = () => lcd.redraw((c, w, h) => { fill(c, '#0b0a0a', 0, 0, w, h); type(c, audio.playing ? audio.song.title : 'press a pad', 26, 58, 48, C.white, { align: 'left', max: 460, font: F }); type(c, audio.playing ? `${audio.song.bpm} bpm` : 'NB-16', 26, 116, 34, '#ff4a3d', { align: 'left', font: F }); });
  show();
  audio.onChange(show);

  const on = new THREE.Color(C.red), off = new THREE.Color(C.slate);
  const flash = (i: number, hard = false) => {
    const u = (pads[i].material as THREE.ShaderMaterial).uniforms;
    gsap.killTweensOf([u.glow, u.color.value]);
    u.color.value.copy(on);
    u.glow.value = 0.9;
    gsap.to(u.glow, { value: 0, duration: 0.55, ease: 'power2.out' });
    gsap.to(u.color.value, { r: off.r, g: off.g, b: off.b, duration: 0.55, ease: 'power2.out' });
    if (hard) gsap.timeline().to(pads[i].position, { y: 0.6, duration: 0.05 }).to(pads[i].position, { y: 0.68, duration: 0.3, ease: 'power2.out' });
  };
  audio.onHit((k) => flash(pick(PADS.map((t, i) => (t === k ? i : -1)).filter((i) => i >= 0))));
  p.poke = (hit) => {
    const i = hit?.userData.pad as number | undefined;
    if (i === undefined) return 'Put your headphones on.';
    flash(i, true);
    audio.pad(PADS[i], i);
    return ' '; // a pad just plays; it doesn't open the program
  };
  return p;
}

// ------------------------------------------------------------- tech art and QA
export function tapes(): Prop {
  const p = makeProp('tapes', 'Tools', -4.75, 0, -1.7, 0.06, { app: 'tools', top: 3 });
  const set: [string, string, string, number][] = [['REALWORN', C.white, C.ink, 2.6], ['REALDUST', C.coal, C.white, 2.6], ['SWAYFIELD', C.silver, C.ink, 2.45], ['REALINDEX', C.red, C.white, 2.6], ['PS2CC', C.slate, C.white, 2.35]];
  const t = set.map(([n, bg, fg, h], i) => {
    const b = new THREE.Group();
    b.position.x = -0.92 + i * 0.46;
    add(b, box(0.43, h, 1.4, 0.02), bg === C.white ? C.silver : C.coal, 0, h / 2, 0);
    decal(b, 0.43, h - 0.02, label.spine(n, bg, fg), 0, h / 2, 0.706, 'front', { mid: 1 });
    p.in.add(b);
    return b;
  });
  p.poke = () => { stir(1.6); t.forEach((b, i) => gsap.to(b.position, { keyframes: { z: [0, 0.45, 0] }, duration: 0.9, delay: i * 0.07, ease: 'sine.inOut' })); audio.sfx.key(); return 'Five tools. All open source.'; };
  return p;
}
export function shaderBall(): Prop {
  const p = makeProp('ball', 'Shader lab', -2.75, 0, 1.15, 0, { app: 'shaders', top: 1.9 });
  add(p.in, cyl(0.5, 0.58, 0.18, 48), C.slate, 0, 0.09, 0);
  add(p.in, cyl(0.3, 0.36, 0.14, 40), C.coal, 0, 0.24, 0);
  const b = add(p.in, ball(0.66, 48), toon('#ffffff', { map: label.ball(), mid: 0.86, dark: 0.4, gloss: 1 }), 0, 0.92, 0);
  p.tick = (t) => { b.rotation.y = t * 0.25; };
  p.poke = () => { gsap.to(p.in.rotation, { y: '+=6.2832', duration: 1.8, ease: 'power2.inOut' }); audio.sfx.click(); return 'Every shader starts as this ball.'; };
  return p;
}
export function lighter(): Prop {
  const p = makeProp('lighter', 'VFX lab', 7.6, 0, 0.75, -0.25, { app: 'vfx', top: 1.7 });
  add(p.in, box(0.56, 1.1, 0.34, 0.1), toon(C.red, { gloss: 1 }), 0, 0.56, 0);
  add(p.in, box(0.54, 0.3, 0.33, 0.04), C.silver, 0, 1.22, 0);
  add(p.in, box(0.22, 0.12, 0.28, 0.03), C.slate, -0.14, 1.4, 0);
  const w = add(p.in, cyl(0.1, 0.1, 0.26, 18), C.ash, 0.16, 1.4, 0);
  w.rotation.x = Math.PI / 2;
  const flame = new THREE.Group();
  flame.position.set(-0.14, 1.46, 0);
  const tear = (r: number, h: number, c: string) => { const m = new THREE.Mesh(lathe([[0, 0], [r * 0.8, h * 0.12], [r, h * 0.28], [r * 0.6, h * 0.6], [0, h]], 24), new THREE.MeshBasicMaterial({ color: c })); flame.add(m); return m; };
  tear(0.13, 0.62, '#ff6a2b');
  tear(0.085, 0.4, '#ffd9a0').position.z = 0.09;
  flame.scale.setScalar(0.001);
  p.in.add(flame);
  p.tick = (t) => { flame.rotation.z = Math.sin(t * 9) * 0.07; flame.children[0].scale.y = 1 + Math.sin(t * 17) * 0.08; };
  p.poke = () => { gsap.timeline().to(flame.scale, { x: 1, y: 1, z: 1, duration: 0.18, ease: 'power3.out' }).to(flame.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.5, ease: 'power2.in' }, '+=1.6'); audio.hiss(0.09, 3600, 0.3); audio.hiss(0.9, 700, 0.05); return 'Got a light?'; };
  return p;
}
export function magnifier(): Prop {
  const p = makeProp('lens', 'Bug hunt', -9.5, 0, 1.6, 0.3, { app: 'bugs', top: 0.5 });
  const r = add(p.in, new THREE.TorusGeometry(0.66, 0.09, 16, 56), C.coal, 0, 0.16, -0.3);
  r.rotation.x = Math.PI / 2;
  const g = new THREE.Mesh(new THREE.CircleGeometry(0.64, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false }));
  g.rotation.x = -Math.PI / 2;
  g.position.set(0, 0.17, -0.3);
  p.in.add(g);
  const h = add(p.in, cyl(0.11, 0.14, 1.15, 24), C.red, 0, 0.16, 0.98);
  h.rotation.x = Math.PI / 2;
  // what it is looking for
  const b = new THREE.Group();
  b.position.set(0, 0.05, -0.3);
  const s = add(b, ball(0.15, 20), C.ink, 0, 0.03, 0);
  s.scale.set(0.8, 0.5, 1.1);
  add(b, ball(0.08, 14), C.ink, 0, 0.03, 0.18);
  for (const k of [-1, 1]) for (let i = -1; i < 2; i++) { const l = add(b, cyl(0.014, 0.014, 0.3, 6), C.ink, k * 0.16, 0.02, i * 0.1, false); l.rotation.z = Math.PI / 2 + k * 0.2; }
  p.in.add(b);
  p.tick = (t) => { b.rotation.y = Math.sin(t * 0.7) * 1.2; b.position.x = Math.sin(t * 0.5) * 0.2; b.position.z = -0.3 + Math.cos(t * 0.5) * 0.2; };
  p.poke = () => { lift(p, 0.4); audio.sfx.tick(); return 'Found one. There are six more.'; };
  return p;
}

// ------------------------------------------------------------- paper and plastic
export function magazine(frog: HTMLImageElement | null): Prop {
  const p = makeProp('mag', 'About me', 6.6, 0, 4.35, -0.1, { app: 'about', top: 0.4 });
  add(p.in, box(2.5, 0.1, 3.23, 0.02), C.white, 0, 0.07, 0);
  const cover = new THREE.Group();
  cover.position.x = -1.25;
  decal(cover, 2.5, 3.22, label.mag(frog), 1.25, 0.126, 0, 'top', { side: THREE.DoubleSide, mid: 1 });
  p.in.add(cover);
  p.poke = () => { stir(1.6); gsap.to(cover.rotation, { keyframes: { z: [0, 0.5, 0] }, duration: 1.3, ease: 'sine.inOut' }); audio.hiss(0.25, 2400, 0.15); return 'The interview is on page two.'; };
  return p;
}
export function phone(): Prop {
  const p = makeProp('phone', 'Contact', 4.5, 0, 4.85, -0.18, { app: 'mail', top: 0.7 });
  add(p.in, box(0.8, 0.32, 1.86, 0.12), C.slate, 0, 0.17, 0);
  decal(p.in, 0.7, 1.64, label.phone(), 0, 0.336, 0, 'top', { mid: 1 });
  add(p.in, cyl(0.06, 0.08, 0.8, 14), C.ink, -0.26, 0.2, -1.25).rotation.x = Math.PI / 2;
  p.poke = () => { stir(0.8); gsap.fromTo(p.in.rotation, { y: -0.03 }, { y: 0.03, duration: 0.05, repeat: 11, yoyo: true, onComplete: () => void (p.in.rotation.y = 0) }); for (let i = 0; i < 2; i++) { audio.tone(440, 0.35, 'sine', 0.1, 1, i * 0.45); audio.tone(480, 0.35, 'sine', 0.1, 1, i * 0.45); } return 'One new offer. Hopefully.'; };
  return p;
}
export function floppy(): Prop {
  const p = makeProp('floppy', 'Résumé', -3.35, 0, 4.75, 0.12, { app: 'resume', top: 0.4 });
  add(p.in, box(1.25, 0.09, 1.25, 0.03), C.wine, 0, 0.05, 0);
  decal(p.in, 1.22, 1.22, label.floppy(), 0, 0.1, 0, 'top', { mid: 1 });
  p.poke = () => { lift(p, 0.5, 6.2832); audio.sfx.key(); return 'Opening the résumé.'; };
  return p;
}

// ------------------------------------------------------------- the frog
export function frog(): Prop {
  const p = makeProp('frog', 'Sit with Pepe', 5.0, 0, -1.2, -0.2, { top: 3.1 });
  const skin = toon(C.frog, { mid: 0.84, dark: 0.5, tone: 0.6 }), hood = toon(C.coal, { mid: 0.8, dark: 0.5 }), white = toon(C.white, { mid: 1, dark: 0.75, tone: 0.1 }), ink = toon(C.ink), lip = toon(C.lip, { mid: 0.9, dark: 0.6, tone: 0.6 });
  // hoodie
  add(p.in, lathe([[0, 0], [0.95, 0], [1.02, 0.22], [0.9, 0.75], [0.62, 1.22], [0.3, 1.36], [0, 1.36]]), hood);
  const collar = add(p.in, new THREE.TorusGeometry(0.44, 0.15, 14, 36), hood, 0, 1.25, 0.02);
  collar.rotation.x = Math.PI / 2 + 0.12;
  for (const k of [-1, 1]) { const f = add(p.in, ball(0.34, 24), skin, k * 0.52, 0.13, 0.78); f.scale.set(1.05, 0.42, 1.35); add(p.in, tube([[k * 0.78, 0.98, 0.1], [k * 1.02, 0.66, 0.42], [k * 0.66, 0.66, 0.86], [k * 0.36, 0.84, 1.02]], 0.2, 30), hood); add(p.in, ball(0.21, 20), skin, k * 0.29, 0.87, 1.04); }

  const head = new THREE.Group();
  head.position.set(0, 1.92, 0.12);
  const skull = add(head, ball(0.95, 44), skin);
  skull.scale.set(1.08, 0.8, 0.9);
  const lids: THREE.Mesh[] = [];
  for (const k of [-1, 1]) {
    const bump = add(head, ball(0.47, 32), skin, k * 0.42, 0.48, 0.32);
    bump.scale.set(1.08, 0.86, 0.92);
    const e = add(head, ball(0.4, 30), white, k * 0.43, 0.42, 0.48, false);
    e.scale.set(1.06, 0.74, 0.75);
    e.rotation.z = k * 0.06;
    const q = add(head, ball(0.23, 22), ink, k * 0.42, 0.37, 0.68, false);
    q.scale.set(1, 0.95, 0.5);
    add(head, ball(0.06, 12), white, k * 0.42 - 0.07, 0.43, 0.79, false);
    // a level lid: not sad, not happy, just there
    const lid = add(head, new THREE.SphereGeometry(0.455, 34, 14, 0, 6.2832, 0, 1.3), skin, k * 0.43, 0.43, 0.46, false);
    lid.scale.set(1.08, 0.9, 0.86);
    lid.rotation.set(0.06, 0, k * 0.07); // tips the outer corner up, because the camera looks down on him
    lids.push(lid);
  }
  for (const [y, r, d] of [[-0.2, 0.125, 0], [-0.4, 0.115, -0.035]]) add(head, tube([[-0.86, y, 0.34 + d], [-0.56, y, 0.68 + d], [0, y, 0.86 + d], [0.56, y, 0.68 + d], [0.86, y, 0.34 + d]], r, 50), lip, 0, 0, 0, false);
  // headphones
  const band = add(head, new THREE.TorusGeometry(1.06, 0.085, 14, 60, Math.PI), C.red, 0, -0.04, -0.05);
  band.scale.set(1, 0.94, 1.2);
  for (const k of [-1, 1]) { const c = add(head, cyl(0.36, 0.36, 0.24, 36), C.red, k * 1.08, -0.05, -0.02); c.rotation.z = Math.PI / 2; const i = add(head, cyl(0.26, 0.26, 0.28, 36), C.wine, k * 1.1, -0.05, -0.02, false); i.rotation.z = Math.PI / 2; }
  head.rotation.x = -0.2;
  p.in.add(head);

  // chai
  const mug = new THREE.Group();
  mug.position.set(0, 0.62, 1.2);
  add(mug, lathe([[0, 0], [0.26, 0], [0.29, 0.04], [0.29, 0.56], [0.25, 0.56], [0.25, 0.48], [0, 0.48]]), C.paper);
  add(mug, new THREE.CylinderGeometry(0.294, 0.294, 0.4, 32, 1, true), toon('#ffffff', { map: label.mug(), mid: 0.95, dark: 0.6 }), 0, 0.28, 0, false).rotation.y = -1.57;
  add(mug, cyl(0.245, 0.245, 0.02), '#2a1a12', 0, 0.5, 0, false);
  p.in.add(mug);
  const steam = [0, 1, 2].map((i) => { const m = new THREE.Mesh(tube([[0, 0, 0], [0.07, 0.16, 0], [-0.05, 0.32, 0], [0.04, 0.5, 0]], 0.028, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false })); m.userData.o = i / 3; mug.add(m); return m; });

  let sips = 0, dip = 0;
  p.tick = (t) => {
    head.rotation.z = Math.sin(t * 0.55) * 0.03;
    head.rotation.x = -0.2 + dip + Math.sin(t * 0.8) * 0.012;
    const b = t % 5.2, shut = b < 0.36 ? Math.sin((b / 0.36) * Math.PI) : 0;
    lids.forEach((l) => { l.rotation.x = 0.06 + shut * 1.08; });
    steam.forEach((s) => { const k = (t * 0.22 + s.userData.o) % 1; s.position.set(Math.sin(k * 4 + s.userData.o * 9) * 0.06, 0.52 + k * 0.6, 0); (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * 0.4; });
  };
  p.beat = (n) => { if (n % 2 === 0) gsap.to({ v: 0 }, { v: 1, duration: 0.9, ease: 'sine.inOut', onUpdate() { dip = Math.sin((this.targets()[0] as { v: number }).v * Math.PI) * 0.045; } }); };
  p.poke = () => {
    sips++;
    stir(2.4);
    gsap.timeline().to(mug.position, { y: 1.16, z: 1.28, duration: 0.8, ease: 'power2.inOut' }).to(mug.rotation, { x: -0.5, duration: 0.5, ease: 'power2.inOut' }, 0.5).to(mug.rotation, { x: 0, duration: 0.5, ease: 'power2.inOut' }, 1.4).to(mug.position, { y: 0.62, z: 1.2, duration: 0.8, ease: 'power2.inOut' }, 1.5);
    setTimeout(() => audio.hiss(0.35, 1400, 0.1), 900);
    return ['*sips*', 'feels okay, man.', '*sips quietly*', 'one more build, then sleep.', 'it compiled. he will not say how.'][(sips - 1) % 5];
  };
  return p;
}
