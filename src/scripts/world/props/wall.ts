// The wall: renders, game posters, the football corner and the light switch.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, ball, box, C, cyl, decal, makeProp, plane, toon, tube, type Prop } from '../kit';
import { sway } from '../moves';
import { label, type Look } from '../print';

const Z = -6.15;
type Pics = Record<string, HTMLImageElement | null>;

/** Flat ink shadow behind something hanging. */
function shade(parent: THREE.Object3D, w: number, h: number, d = 0.16) {
  const s = new THREE.Mesh(plane(w, h), new THREE.MeshBasicMaterial({ color: '#060505' }));
  s.position.set(d, h / 2 - d, -0.1);
  parent.add(s);
}

interface Poster { id: string; title: string; x: number; y: number; w: number; h: number; look: Look; tilt?: number; app: string; pin?: 'tape' | 'tack' | 'frame'; says?: string }
// x and y are the middle of the bottom edge. Restroom and Fridge are the two big ones; everything else hangs around them.
const POSTERS: Poster[] = [
  { id: 'restroom', title: 'Restroom', x: -9.5, y: 1.15, w: 3.4, h: 4.25, look: 'matted', app: 'renders:restroom', pin: 'frame' },
  { id: 'fridge', title: 'Fridge', x: 9.5, y: 1.15, w: 3.4, h: 4.25, look: 'matted', app: 'renders:fridge', pin: 'frame' },
  { id: 'sunset', title: 'Looking at the sunset', x: 13.15, y: 0.9, w: 2.9, h: 1.5, look: 'red', tilt: 0.012, app: 'renders:sunset' },
  { id: 'woods', title: 'Alone in the woods', x: -13.05, y: 4.2, w: 2.55, h: 3.2, look: 'matted', tilt: -0.02, app: 'renders:woods', pin: 'tack' },
  { id: 'shop', title: 'Shop', x: -13.1, y: 0.75, w: 2.5, h: 3.12, look: 'red', tilt: 0.022, app: 'renders:shop', pin: 'tack' },
  { id: 'lonely', title: 'Lonely', x: 6.2, y: 2.4, w: 2.1, h: 2.62, look: 'matted', tilt: 0.02, app: 'renders:lonely' },
  { id: 'noway', title: 'No Way Out', x: -6.55, y: 2.5, w: 1.95, h: 2.44, look: 'game', tilt: -0.025, app: 'games:no-way-out', pin: 'tack', says: 'Every door locks behind you.' },
  { id: 'rain', title: 'Window, rain', x: -16.5, y: 2.2, w: 2.4, h: 3, look: 'matted', tilt: 0.015, app: 'renders:window-rain' },
  { id: 'porch', title: 'Porch', x: 16.5, y: 2.2, w: 2.4, h: 3, look: 'matted', tilt: -0.015, app: 'renders:porch', pin: 'tack' },
];

export function posters(img: Pics): Prop[] {
  return POSTERS.map((o) => {
    const p = makeProp(o.id, o.title, o.x, o.y, Z, 0, { app: o.app, top: o.h + 0.05 }), { w, h } = o;
    const g = new THREE.Group();
    g.rotation.z = o.tilt ?? 0;
    p.in.add(g);
    if (o.pin === 'frame') add(g, box(w + 0.26, h + 0.26, 0.16, 0.02), C.ink, 0, h / 2, 0); else add(g, box(w, h, 0.03, 0.01), C.silver, 0, h / 2, 0, false);
    decal(g, w, h, label.poster(img[o.id], o.title, w / h, o.look, w > 3 ? 1000 : 640), 0, h / 2, o.pin === 'frame' ? 0.1 : 0.03, 'front', { glow: 1 });
    shade(g, w + (o.pin === 'frame' ? 0.3 : 0), h + (o.pin === 'frame' ? 0.3 : 0), o.pin === 'frame' ? 0.22 : 0.13);
    if (o.pin === 'tack') add(g, ball(0.09, 16), toon(C.red, { gloss: 1 }), 0, h - 0.14, 0.1, false);
    if (!o.pin) for (const k of [-1, 1]) { const t = add(g, plane(0.62, 0.22), toon(C.paper, { glow: 0.6, tone: 0.5 }), (k * w) / 2 - k * 0.12, h - 0.08, 0.05, false); t.rotation.z = -k * 0.75; }
    p.poke = () => { sway(p.in, 0.02); audio.hiss(0.2, 1800, 0.12); return o.says ?? (o.id === 'fridge' || o.id === 'restroom' ? 'Nineteen of these inside.' : o.title); };
    return p;
  });
}

/** Photos pegged to a string above the name. */
export function photoLine(scene: THREE.Object3D, img: Pics): Prop[] {
  const list: [string, string][] = [['doorway', 'Doorway'], ['river', 'River'], ['window-seat', 'Window seat'], ['pond-side', 'Pond side'], ['city-street', 'City street'], ['hang-around', 'Hang around']];
  const x0 = -5.7, x1 = 8.1, sag = (x: number) => { const t = (x - x0) / (x1 - x0); return 7.78 - Math.sin(t * Math.PI) * 0.2; };
  const rope = add(scene, tube(Array.from({ length: 9 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 8; return [x, sag(x), Z + 0.05]; }), 0.028, 60), C.ash, 0, 0, 0, false);
  for (const x of [x0, x1]) add(rope, ball(0.09, 14), toon(C.red, { gloss: 1 }), x, sag(x), Z + 0.08, false);
  rope.name = 'string';
  return list.map(([id, name], i) => {
    const x = x0 + 1.4 + i * 2.2, p = makeProp(id, name, x, sag(x), Z + 0.08, 0, { app: `renders:${id}`, top: 0.1 }), w = 1.12, h = 1.34;
    p.in.rotation.z = [0.05, -0.04, 0.03, -0.05, 0.04, -0.03][i];
    add(p.in, box(w, h, 0.02, 0.01), C.white, 0, -h / 2 - 0.02, 0, false);
    decal(p.in, w, h, label.polaroid(img[id]), 0, -h / 2 - 0.02, 0.02, 'front', { glow: 1 });
    add(p.in, box(0.1, 0.3, 0.1, 0.02), C.red, 0, -0.02, 0.06, false);
    p.poke = () => { gsap.to(p.in.rotation, { keyframes: { x: [0, 0.3, -0.18, 0.08, 0] }, duration: 1.6, ease: 'sine.inOut' }); audio.hiss(0.2, 2400, 0.12); return name; };
    return p;
  });
}

// ------------------------------------------------------------- football
export function jersey(): Prop {
  const p = makeProp('jersey', 'Number 10', 13.15, 2.85, Z, 0, { top: 3.3 }), w = 2.75, h = 3.2;
  add(p.in, box(w + 0.22, h + 0.22, 0.18, 0.02), C.ink, 0, h / 2, 0);
  decal(p.in, w, h, label.jersey(), 0, h / 2, 0.11, 'front', { glow: 1 });
  shade(p.in, w + 0.24, h + 0.24, 0.22);
  let n = 0;
  p.poke = () => { sway(p.in, 0.02); audio.crowd(2.2, 0.16); return ['The 10. Always the 10.', 'Raised on Messi free kicks.', 'Visca el Barça.'][n++ % 3]; };
  return p;
}
export function scarf(): Prop {
  const p = makeProp('scarf', 'Barça scarf', -8.75, 5.85, Z, 0, { top: 1.1 }), W = 4.7, H = 0.78;
  const s = new THREE.PlaneGeometry(W, H, 60, 1), a = s.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), t = x / (W / 2); a.setY(i, a.getY(i) + t * t * 0.34); a.setZ(i, Math.sin(x * 2.6) * 0.07 + 0.1); }
  s.computeVertexNormals();
  add(p.in, s, toon('#ffffff', { map: label.scarf(), mid: 0.8, tone: 0.55 }), 0, 0.5, 0, false);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const f = add(p.in, box(0.26, 0.045, 0.03, 0.01), i % 2 ? C.garnet : C.blue, k * (W / 2 + 0.12), 0.49 + i * 0.087, 0.1, false); f.rotation.z = k * (0.22 - i * 0.012); }
    add(p.in, ball(0.08, 14), toon(C.paper, { gloss: 1 }), k * (W / 2 - 0.2), 1.02, 0.2, false);
  }
  p.poke = () => { sway(p.in, 0.025); audio.crowd(3, 0.22); return 'Més que un club.'; };
  return p;
}
export function pennant(): Prop {
  const p = makeProp('pennant', 'Match pennant', -4.75, 2.55, Z, 0, { top: 1.9 }), g = new THREE.Group();
  g.position.y = 1.72;
  add(g, cyl(0.035, 0.035, 1.28, 12), C.gold, 0, 0, 0.1, false).rotation.z = Math.PI / 2;
  add(g, tube([[-0.6, 0, 0.1], [0, 0.3, 0.08], [0.6, 0, 0.1]], 0.02, 24), C.gold, 0, 0, 0, false);
  decal(g, 1.12, 1.6, label.pennant(), 0, -0.82, 0.12, 'front', { mid: 0.9, tone: 0.5, cut: true });
  p.in.add(g);
  p.poke = () => { gsap.to(g.rotation, { keyframes: { z: [0, 0.16, -0.1, 0.05, 0] }, duration: 2, ease: 'sine.inOut' }); audio.tone(2350, 0.5, 'sine', 0.05, 1.01); audio.tone(2410, 0.5, 'sine', 0.05, 1.01); return 'Kick-off.'; };
  return p;
}

// ------------------------------------------------------------- lights
export function lightSwitch(): Prop {
  const p = makeProp('switch', 'Light switch', 4.75, 2.9, Z, 0, { top: 0.95 });
  add(p.in, box(0.62, 0.86, 0.1, 0.06), C.paper, 0, 0.43, 0, false);
  const t = add(p.in, box(0.2, 0.36, 0.2, 0.04), toon(C.silver), 0, 0.43, 0.1, false);
  t.rotation.x = -0.35;
  let on = true;
  p.poke = () => { on = !on; gsap.to(t.rotation, { x: on ? -0.35 : 0.35, duration: 0.12 }); audio.sfx.key(); document.dispatchEvent(new CustomEvent('lights', { detail: on })); return on ? 'Lights on.' : 'Better.'; };
  return p;
}
