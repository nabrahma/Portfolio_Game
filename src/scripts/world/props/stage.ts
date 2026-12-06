// The set: sky, table, the TV, the name in big letters, the plant, the posters.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, ball, box, C, cyl, decal, glyphWidth, lathe, letterGeo, makeProp, plane, roundRect, toon, type Prop } from '../kit';
import { hop, pick, rnd, wobble } from '../moves';
import { fill, jp, label, poster, pool, sky, stripes, tiles, type } from '../print';

export const TV = { x: 0, y: 0.95 + 2.35, z: -1.9, sw: 4.96, sh: 3.1, sy: 0.18 };

export function backdrop(scene: THREE.Scene) {
  const s = new THREE.Mesh(plane(64, 32), new THREE.MeshBasicMaterial({ map: sky(), toneMapped: false }));
  s.position.set(0, 2.2, -16);
  scene.add(s);

  const g = new THREE.Group();
  const tt = tiles();
  const top = add(g, plane(60, 24), toon('#ffffff', { map: tt, repeat: [34, 13.6] }), 0, 0, 6.2, false);
  top.rotation.x = -Math.PI / 2;
  add(g, new THREE.BoxGeometry(60, 0.7, 0.4), C.orange, 0, -0.35, -5.9, false);

  // cloths
  const cloth = (pts: [number, number][], mat: THREE.Material, uv: number, y: number) => {
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ShapeGeometry(sh);
    const p = geo.attributes.position, u = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / uv, p.getY(i) / uv);
    const m = add(g, geo, mat, 0, y, 0, false);
    m.rotation.x = -Math.PI / 2;
    const under = add(g, geo, C.ink, 0.06, y - 0.004, 0.06, false);
    under.rotation.x = -Math.PI / 2;
  };
  cloth([[-13, -2.2], [-1.9, -1.2], [-2.5, 14], [-15, 14]], toon('#ffffff', { map: stripes(), repeat: [1, 1] }), 5.4, 0.012);
  cloth([[1.0, -1.4], [12, -2.4], [14, 6.6], [2.6, 3.0]], toon('#ffffff', { map: pool(), repeat: [1, 1] }), 5, 0.014);
  // concentric rug
  ([[2.5, C.ink], [2.45, C.green], [2.0, C.pink], [1.45, C.red], [0.75, C.cyan]] as const).forEach(([r, c], i) => {
    const m = add(g, new THREE.CircleGeometry(r, 64), c, 2.3, 0.02 + i * 0.004, 6.1, false);
    m.rotation.x = -Math.PI / 2;
  });
  scene.add(g);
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
  add(p.in, box(6.7, 0.1, 0.1, 0.03), C.silver, 0, 0.9, 0.38);
  add(p.in, box(3.1, 0.34, 0.08, 0.04), C.ink, -1.4, 0.52, 0.4);
  add(p.in, box(2.8, 0.06, 0.1, 0.02), C.grey, -1.4, 0.44, 0.42);
  for (let i = 0; i < 5; i++) add(p.in, box(0.26, 0.13, 0.1, 0.03), i === 4 ? C.red : C.silver, 2.0 + i * 0.3, 0.22, 0.42);
  const clock = label.vcr();
  decal(p.in, 1.9, 0.36, clock, 2.15, 0.6, 0.41, 'front', { glow: 1 });
  const showClock = () => clock.redraw((c, w, h) => { fill(c, '#071512', 0, 0, w, h); type(c, new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }), 360, 50, 66, '#41ff9a', { font: '"Bricolage Grotesque Variable", sans-serif' }); type(c, audio.playing ? 'PLAY >' : 'IST', 130, 50, 44, '#ff5a3c', { font: '"Bricolage Grotesque Variable", sans-serif' }); });
  showClock();
  setInterval(showClock, 10_000);
  audio.onChange(showClock);

  // cabinet
  const frame = roundRect(6.4, 4.7, 0.46) as THREE.Shape;
  const hole = new THREE.Path();
  const HW = 5.5, HH = 3.64, hy = TV.sy;
  hole.moveTo(-HW / 2, -HH / 2 + hy); hole.lineTo(-HW / 2, HH / 2 + hy); hole.lineTo(HW / 2, HH / 2 + hy); hole.lineTo(HW / 2, -HH / 2 + hy); hole.closePath();
  frame.holes.push(hole);
  const shell = new THREE.ExtrudeGeometry(frame, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.09, bevelSegments: 4, curveSegments: 10 });
  add(g, shell, toon(C.cream, { mid: 0.92 }), 0, 0, -0.1);
  add(g, box(6.1, 4.45, 2.4, 0.35), C.cream, 0, 0, -1.35);
  add(g, box(4.9, 3.5, 1.3, 0.3), C.tan, 0, -0.1, -2.9);
  const f = funnel(HW, HH, 0.49, TV.sw + 0.12, TV.sh + 0.12, 0.14, toon(C.slate, { dark: 0.5 }));
  f.position.y = hy;
  f.receiveShadow = true;
  g.add(f);
  add(g, plane(TV.sw + 0.2, TV.sh + 0.2), C.ink, 0, hy, 0.1, false);

  // The glass cuts a hole in the picture. The live desktop is real HTML sitting behind the canvas.
  const screen = new THREE.Mesh(plane(TV.sw, TV.sh), new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, transparent: true, blending: THREE.NoBlending }));
  screen.position.set(0, hy, 0.13);
  g.add(screen);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, depthWrite: false });
  for (const [x, w] of [[-1.5, 0.75], [-0.75, 0.22]]) {
    const s = new THREE.Shape([new THREE.Vector2(x + 0.55, TV.sh / 2), new THREE.Vector2(x + 0.55 + w, TV.sh / 2), new THREE.Vector2(x - 0.75 + w, -TV.sh / 2), new THREE.Vector2(x - 0.75, -TV.sh / 2)]);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), shine);
    m.position.set(0, hy, 0.16);
    m.renderOrder = 5;
    g.add(m);
  }

  // chin: vents, plate, buttons
  for (let i = 0; i < 14; i++) add(g, box(0.05, 0.24, 0.04, 0.02), C.ink, -2.75 + i * 0.1, -2.0, 0.52, false);
  add(g, box(2.2, 0.26, 0.06, 0.06), C.tan, 0.05, -2.0, 0.52);
  jpPlate(g);
  for (const [i, c] of [C.ink, C.red, C.yellow].entries()) { const k = add(g, cyl(0.09, 0.09, 0.08, 20), c, 1.75 + i * 0.27, -2.0, 0.54); k.rotation.x = Math.PI / 2; }
  const ledMat = new THREE.MeshBasicMaterial({ color: C.crimson });
  const led = new THREE.Mesh(ball(0.07, 14), ledMat);
  led.position.set(2.85, -2.0, 0.54);
  g.add(led);

  // sticker
  const st = add(g, new THREE.CircleGeometry(1.04, 64, 0, Math.PI), toon('#ffffff', { map: label.sunburst(), mid: 1 }), 2.5, 1.45, 0.56, false);
  st.rotation.z = -0.04;

  // rabbit ears
  for (const k of [-1, 1]) { const r = add(g, cyl(0.025, 0.035, 1.5, 8), C.silver, 1.9 + k * 0.42, 3.0, -1.6); r.rotation.z = -k * 0.55; add(g, ball(0.08, 12), C.red, 1.9 + k * 0.82, 3.64, -1.6); }
  add(g, cyl(0.25, 0.34, 0.2, 24), C.ink, 1.9, 2.4, -1.6);

  return { prop: p, screen, led: (on) => ledMat.color.set(on ? '#41ff5a' : C.crimson) };
}
function jpPlate(g: THREE.Group) {
  const t = label.tag('', '');
  t.redraw((c, w, h) => { fill(c, C.tan, 0, 0, w, h); jp(c, 'ゲームステレオ', 40, 130, 62, '#7d6436'); });
  decal(g, 1.5, 0.22, t, 0.05, -2.0, 0.56);
}

// ------------------------------------------------------------- the name
export function nameLetters(): Prop[] {
  const face = toon(C.yellow, { mid: 1, dark: 0.7 }), side = toon(C.red, { mid: 0.9, dark: 0.55 });
  const face2 = toon(C.white, { mid: 1, dark: 0.7 }), side2 = toon(C.hot, { mid: 0.9, dark: 0.5 });
  const build = (id: string, word: string, size: number, f: THREE.Material, s: THREE.Material, place: (i: number, w: number, total: number, x: number) => [number, number, number], root: [number, number, number]) => {
    const p = makeProp(id, word, ...root, 0, { top: size });
    const widths = [...word].map((c) => glyphWidth(c) * size * 1.02), total = widths.reduce((a, b) => a + b, 0);
    let x = -total / 2;
    const ls = [...word].map((c, i) => {
      const pivot = new THREE.Group();
      pivot.position.set(...place(i, widths[i], total, x));
      x += widths[i];
      const m = add(pivot, letterGeo(c, size, size * 0.3), [f, s], 0, 0, 0, id !== 'name');
      m.userData.letter = i;
      p.in.add(pivot);
      return pivot;
    });
    const rest = ls.map((l) => l.position.y);
    const jump = (i: number, h = 0.5) => {
      const l = ls[i];
      gsap.killTweensOf([l.position, l.scale, l.rotation]);
      gsap.timeline().to(l.scale, { y: 0.75, x: 1.15, duration: 0.07 }).to(l.position, { y: rest[i] + h, duration: 0.2, ease: 'power2.out' }).to(l.scale, { x: 1, y: 1.1, duration: 0.1 }, '<')
        .to(l.position, { y: rest[i], duration: 0.5, ease: 'bounce.out' }).to(l.scale, { y: 1, duration: 0.2 }, '<');
    };
    p.poke = (hit) => {
      const i = hit?.userData.letter as number | undefined;
      if (i === undefined) ls.forEach((_, k) => setTimeout(() => { jump(k); audio.pluck(k); }, k * 60));
      else { jump(i, 0.9); gsap.to(ls[i].rotation, { y: '+=6.2832', duration: 0.8, ease: 'power3.out' }); audio.pluck(i); }
    };
    p.beat = (n) => jump(n % word.length, 0.16);
    return p;
  };
  return [
    build('name', 'NABASKAR', 1.42, face, side, (_i, w, _t, x) => [x + w / 2, Math.sin(x * 0.5) * 0.06, 0], [0, 5.86, -2.5]),
    build('surname', 'BRAHMA', 0.95, face2, side2, (i) => [Math.sin(i * 1.9) * 0.06, 3.65 - i * 0.73, 0], [-4.0, 1.12, -1.35]),
  ];
}

// ------------------------------------------------------------- plant
function leaf(len: number, width: number, rise: number, fall: number, mat: THREE.Material) {
  const N = 16, v: number[] = [], n: number[] = [], uv: number[] = [];
  const at = (t: number) => new THREE.Vector3(len * t, rise * Math.sin(t * 2.1) - fall * t * t, 0);
  for (let i = 0; i < N; i++) {
    const quad = [i / N, (i + 1) / N].map((t) => { const c = at(t), w = width * Math.pow(Math.sin(Math.PI * Math.min(0.999, t * 0.92 + 0.06)), 0.7); return { c, l: c.clone().add(new THREE.Vector3(0, w * 0.4, w)), r: c.clone().add(new THREE.Vector3(0, w * 0.4, -w)) }; });
    for (const [a, b, c2, d] of [[quad[0].c, quad[0].l, quad[1].l, quad[1].c], [quad[0].r, quad[0].c, quad[1].c, quad[1].r]]) for (const q of [a, b, c2, a, c2, d]) { v.push(q.x, q.y, q.z); uv.push(0, 0); n.push(0, 1, 0); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function plant(): Prop {
  const p = makeProp('plant', 'Rustle the plant', -7.5, 0, -3.3, 0.4, { top: 3 });
  add(p.in, lathe([[0, 0], [0.72, 0], [0.98, 1.2], [1.06, 1.2], [1.06, 1.42], [0.9, 1.42], [0.86, 1.2], [0, 1.2]]), C.hot);
  add(p.in, cyl(0.87, 0.87, 0.04), '#3a1a14', 0, 1.3, 0);
  const mats = [C.green, C.forest, '#1f8a2a'].map((c) => toon(c, { side: THREE.DoubleSide, dark: 0.36, mid: 0.8 }));
  const leaves = Array.from({ length: 15 }, (_, i) => {
    const l = new THREE.Group(), up = i < 5;
    l.add(leaf(up ? rnd(1.4, 1.9) : rnd(2.2, 3.1), up ? 0.28 : 0.34, up ? 2.9 : 2.1, up ? 0.2 : rnd(1.6, 2.7), mats[i % 3]));
    l.position.y = 1.3;
    l.rotation.y = i * 2.4 + rnd(-0.2, 0.2);
    p.in.add(l);
    return l;
  });
  p.tick = (t) => leaves.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * 0.035 + (l.userData.k ?? 0); });
  p.poke = () => {
    leaves.forEach((l, i) => { l.userData.k ??= 0; gsap.timeline().to(l.userData, { k: rnd(0.25, 0.5), duration: 0.12, delay: i * 0.012 }).to(l.userData, { k: 0, duration: 1.4, ease: 'elastic.out(1.2, 0.25)' }); });
    audio.sfx.rustle();
    return pick(['+5 XP', 'Photosynthesising at 60 fps.', 'It has survived three jams.']);
  };
  return p;
}

// ------------------------------------------------------------- posters
export function posters(img: Record<string, HTMLImageElement | null>): Prop {
  const p = makeProp('poster', '3D art', 6.2, 0, -4.4, -0.2, { app: 'renders', top: 5.2 });
  add(p.in, box(9.4, 9.0, 0.16, 0.03), toon('#c9d3a6', { mid: 1 }), 2.4, 4.4, -0.1);
  for (let i = 0; i < 9; i++) add(p.in, box(0.05, 9, 0.02, 0.005), C.ink, -1.9 + i * 1.08, 4.4, -0.01, false);
  const cap = (a: string, kanji: string, c: string) => (g: CanvasRenderingContext2D, w: number, h: number) => { fill(g, C.white, 0, h - 180, w, 180); type(g, a, 50, h - 88, 105, c, { align: 'left', max: 600 }); jp(g, kanji, w - 90 - 120 * kanji.length, h - 46, 126, C.ink); g.strokeStyle = C.white; g.lineWidth = 38; g.strokeRect(0, 0, w, h); };
  const put = (key: string, inks: string[], caption: ReturnType<typeof cap>, x: number, y: number, w: number, h: number, rz: number) => {
    const im = img[key];
    if (!im) return;
    const m = decal(p.in, w, h, poster(im, inks, caption, 960, Math.round((960 * h) / w)), x, y, 0.02, 'front', { mid: 1 });
    m.rotation.z = rz;
    const s = add(p.in, plane(w, h), C.ink, x + 0.09, y - 0.09, 0.0, false);
    s.rotation.z = rz;
  };
  put('sunset', ['#12062e', '#1443d1', '#f5337f', '#ff7a14', '#ffd23f'], cap('SUNSET', '一人', C.red), 0.1, 4.45, 3.7, 4.5, -0.02);
  put('pond', ['#062018', '#0b6b34', '#35ad1c', '#ffd23f', '#fff8e6'], cap('POND', '夜', C.green), 3.2, 4.9, 2.3, 3.0, 0.04);
  put('cafe', ['#0a0614', '#4b1468', '#f4281d', '#ffb703', '#fff8e6'], cap('CAFE', '夜', C.blue), 3.3, 2.1, 1.9, 2.3, -0.05);
  p.poke = () => { wobble(p.in, 0.05, 'x'); audio.hiss(0.2, 2600, 0.2); return 'Opening the gallery.'; };
  return p;
}

// ------------------------------------------------------------- floating things
export function floaters(scene: THREE.Scene) {
  const g = new THREE.Group(), all: { m: THREE.Mesh; y: number; s: number; r: number }[] = [];
  const put = (geo: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => { const m = add(g, geo, toon(c, { gloss: 1 }), x, y, z); all.push({ m, y, s: rnd(0.7, 1.5), r: rnd(-1, 1) }); return m; };
  const ring = () => new THREE.TorusGeometry(0.34, 0.055, 14, 40);
  [[3.75, 3.0, 0.2], [4.4, 2.5, 0.5], [3.5, 2.1, 0.9]].forEach(([x, y, z]) => { put(ring(), C.gold, x, y, z).castShadow = false; });
  const b = ball(0.2, 20);
  put(b, C.pink, -5.3, 2.9, 0.1); put(b, C.cyan, 0.6, 2.3, 2.2); put(b, C.lime, 4.6, 1.3, 2.4); put(b, C.yellow, -2.6, 2.5, 1.0); put(b, C.red, -3.6, 1.5, 2.2);
  scene.add(g);
  return (t: number) => all.forEach((a, i) => { a.m.position.y = a.y + Math.sin(t * a.s + i * 1.7) * 0.16; a.m.rotation.y = t * (1.1 + a.r * 0.3); a.m.rotation.x = Math.sin(t * 0.6 + i) * 0.4; });
}

export { hop };
