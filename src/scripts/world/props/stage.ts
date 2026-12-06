// The set: wall, table, the TV, the name, the two framed renders.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, box, C, cyl, decal, glyphWidth, letterGeo, makeProp, plane, roundRect, toon, type Prop } from '../kit';
import { sway } from '../moves';
import { fill, label, type, worn } from '../print';

export const TV = { x: 0, y: 0.95 + 2.35, z: -1.9, sw: 4.96, sh: 3.1, sy: 0.18 };

export function room(scene: THREE.Scene) {
  const paper = worn('#191818', '#4a4747', 60, 0.4);
  paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
  paper.repeat.set(6, 2.7);
  const wall = new THREE.Mesh(plane(90, 40), new THREE.MeshBasicMaterial({ map: paper }));
  wall.position.set(0, 6, -6.3);
  scene.add(wall);
  const top = add(scene, plane(90, 34), toon('#ffffff', { map: worn('#86837f', '#2a2828', 46, 0.35), repeat: [7, 2.65], mid: 1 }), 0, 0, 10.8, false);
  top.rotation.x = -Math.PI / 2;
  // a red desk mat: the one big shape of colour
  const mat = (c: string, x: number, y: number, z: number) => { const m = add(scene, new THREE.ShapeGeometry(roundRect(6.5, 5.1, 0.25) as THREE.Shape), c, x, y, z, false); m.rotation.x = -Math.PI / 2; };
  mat(C.ink, 0.56, 0.012, 3.46);
  mat(C.red, 0.5, 0.018, 3.4);
}

/** A picture-frame of four sloped faces, from one rectangle to a deeper, smaller one. */
function funnel(w1: number, h1: number, z1: number, w2: number, h2: number, z2: number, mat: THREE.Material) {
  const a = [[-w1, -h1], [w1, -h1], [w1, h1], [-w1, h1]].map(([x, y]) => [x / 2, y / 2, z1]), b = [[-w2, -h2], [w2, -h2], [w2, h2], [-w2, h2]].map(([x, y]) => [x / 2, y / 2, z2]);
  const v: number[] = [], uv: number[] = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; v.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

export function tv(): { prop: Prop; screen: THREE.Mesh; led: (on: boolean) => void } {
  const p = makeProp('tv', 'Go inside the TV', TV.x, 0, TV.z, 0, { top: 6 });
  const g = new THREE.Group();
  g.position.y = TV.y;
  p.in.add(g);

  // deck underneath
  add(p.in, box(6.7, 0.92, 3.4, 0.07), C.slate, 0, 0.47, -1.3);
  add(p.in, box(3.1, 0.34, 0.08, 0.04), C.ink, -1.4, 0.52, 0.4);
  add(p.in, box(2.8, 0.05, 0.1, 0.02), C.grey, -1.4, 0.44, 0.42);
  for (let i = 0; i < 4; i++) add(p.in, box(0.3, 0.12, 0.1, 0.03), i === 3 ? C.red : C.ash, 1.75 + i * 0.36, 0.22, 0.42);
  const clock = label.vcr(), F = '"Bricolage Grotesque Variable", sans-serif';
  decal(p.in, 1.9, 0.36, clock, 2.15, 0.6, 0.41, 'front', { glow: 1 });
  const showClock = () => clock.redraw((c, w, h) => { fill(c, '#080707', 0, 0, w, h); type(c, new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }), 360, 50, 64, '#ff4a3d', { font: F }); type(c, audio.playing ? 'PLAY' : 'IST', 120, 50, 42, '#8f2a24', { font: F }); });
  showClock();
  setInterval(showClock, 10_000);
  audio.onChange(showClock);

  // cabinet
  const frame = roundRect(6.4, 4.7, 0.42) as THREE.Shape, hole = new THREE.Path(), HW = 5.5, HH = 3.64, hy = TV.sy;
  hole.moveTo(-HW / 2, -HH / 2 + hy); hole.lineTo(-HW / 2, HH / 2 + hy); hole.lineTo(HW / 2, HH / 2 + hy); hole.lineTo(HW / 2, -HH / 2 + hy); hole.closePath();
  frame.holes.push(hole);
  add(g, new THREE.ExtrudeGeometry(frame, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.09, bevelSegments: 4, curveSegments: 10 }), toon(C.silver, { mid: 0.88 }), 0, 0, -0.1);
  add(g, box(6.1, 4.45, 2.4, 0.35), C.silver, 0, 0, -1.35);
  add(g, box(4.9, 3.5, 1.3, 0.3), C.grey, 0, -0.1, -2.9);
  const f = funnel(HW, HH, 0.49, TV.sw + 0.12, TV.sh + 0.12, 0.14, toon(C.slate, { dark: 0.5 }));
  f.position.y = hy;
  f.receiveShadow = true;
  g.add(f);
  add(g, plane(TV.sw + 0.2, TV.sh + 0.2), C.ink, 0, hy, 0.1, false);

  // The glass cuts a hole in the picture. The live desktop is real HTML sitting behind the canvas.
  const screen = new THREE.Mesh(plane(TV.sw, TV.sh), new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, transparent: true, blending: THREE.NoBlending }));
  screen.position.set(0, hy, 0.13);
  g.add(screen);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false });
  for (const [x, w] of [[-1.5, 0.75], [-0.75, 0.22]]) {
    const s = new THREE.Shape([new THREE.Vector2(x + 0.55, TV.sh / 2), new THREE.Vector2(x + 0.55 + w, TV.sh / 2), new THREE.Vector2(x - 0.75 + w, -TV.sh / 2), new THREE.Vector2(x - 0.75, -TV.sh / 2)]);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), shine);
    m.position.set(0, hy, 0.16);
    m.renderOrder = 5;
    g.add(m);
  }

  // chin
  for (let i = 0; i < 14; i++) add(g, box(0.05, 0.24, 0.04, 0.02), C.ink, -2.75 + i * 0.1, -2.0, 0.52, false);
  add(g, box(1.5, 0.26, 0.06, 0.06), C.ash, 0.05, -2.0, 0.52);
  decal(g, 1.2, 0.19, label.plate(), 0.05, -2.0, 0.56);
  for (let i = 0; i < 2; i++) { const k = add(g, cyl(0.1, 0.1, 0.08, 20), C.slate, 2.0 + i * 0.32, -2.0, 0.54); k.rotation.x = Math.PI / 2; }
  const ledMat = new THREE.MeshBasicMaterial({ color: C.wine }), led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), ledMat);
  led.position.set(2.8, -2.0, 0.54);
  g.add(led);
  return { prop: p, screen, led: (on) => void ledMat.color.set(on ? '#ff3b2e' : '#3a0f0d') };
}

// ------------------------------------------------------------- the name
export function nameLetters(): Prop[] {
  const face = toon(C.white, { mid: 1, dark: 0.75 }), side = toon(C.grey, { mid: 0.6, dark: 0.3 });
  const build = (id: string, word: string, size: number) => {
    const p = makeProp(id, word, 0, 5.98, -2.6, 0, { top: size });
    const widths = [...word].map((c) => glyphWidth(c) * size * 1.03), total = widths.reduce((a, b) => a + b, 0);
    let x = -total / 2;
    const ls = [...word].map((c, i) => {
      const m = add(p.in, letterGeo(c, size, size * 0.22), [face, side], x + widths[i] / 2, 0, 0, false);
      x += widths[i];
      m.userData.letter = i;
      return m;
    });
    const go = (i: number) => { gsap.killTweensOf(ls[i].position); gsap.to(ls[i].position, { keyframes: { y: [0, 0.28, 0] }, duration: 1.1, ease: 'sine.inOut' }); audio.pluck(i); };
    p.poke = (hit) => { const i = hit?.userData.letter as number | undefined; if (i === undefined) ls.forEach((_, k) => setTimeout(() => go(k), k * 90)); else go(i); };
    return { p, total };
  };
  const a = build('name', 'NABASKAR', 0.98), b = build('surname', 'BRAHMA', 0.98), full = a.total + 0.42 + b.total;
  a.p.root.position.x = -full / 2 + a.total / 2;
  b.p.root.position.x = full / 2 - b.total / 2;
  return [a.p, b.p];
}

// ------------------------------------------------------------- framed renders
export function frames(img: Record<string, HTMLImageElement | null>): Prop[] {
  const hang = (id: 'fridge' | 'restroom', title: string, x: number) => {
    const p = makeProp(id, '3D art', x, 1.25, -6.15, 0, { app: 'renders', top: 4.3 }), w = 3.4, h = 4.25;
    add(p.in, box(w + 0.26, h + 0.26, 0.16, 0.02), C.ink, 0, h / 2, 0);
    decal(p.in, w, h, label.framed(img[id], title), 0, h / 2, 0.1, 'front', { glow: 1 });
    const s = new THREE.Mesh(plane(w + 0.3, h + 0.3), new THREE.MeshBasicMaterial({ color: '#080707' }));
    s.position.set(0.22, h / 2 - 0.22, -0.1);
    p.in.add(s);
    p.poke = () => { sway(p.in, 0.02); audio.hiss(0.2, 1800, 0.12); return 'Nineteen of these inside.'; };
    return p;
  };
  return [hang('restroom', 'Restroom', -9.55), hang('fridge', 'Fridge', 9.55)];
}
