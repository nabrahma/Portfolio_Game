// Things to play with: a penalty shoot-out, a working puzzle cube, dice, a record player and other desk toys.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../../audio/engine';
import { add, ball, box, C, cyl, decal, lathe, makeProp, plane, roundRect, toon, tube, type Prop } from '../kit';
import { lift, pick, rnd, stir, voice } from '../moves';
import { fill, label, print, type } from '../print';

type Pic = HTMLImageElement | null;
const F = '"Bricolage Grotesque Variable", sans-serif';

/** A rounded cube whose six sides (+x -x +y -y +z -z) each show one square of a strip texture. */
function faced(size: number, r: number, cells: number[], of: number) {
  const g = box(size, size, size, r), uv = g.attributes.uv as THREE.BufferAttribute, per = uv.count / 6;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (cells[Math.floor(i / per)] + THREE.MathUtils.clamp(uv.getX(i), 0.02, 0.98)) / of);
  g.clearGroups();
  return g;
}

// ------------------------------------------------------------- penalties
export function goal(keeper: Pic): Prop {
  const p = makeProp('goal', 'Take a penalty', 10.9, 0, -2.6, -0.05, { top: 2.4 });
  const grass = add(p.in, new THREE.ShapeGeometry(roundRect(4.2, 5.6, 0.2) as THREE.Shape), C.ink, 0, 0.012, 0.95, false);
  grass.rotation.x = -Math.PI / 2;
  decal(p.in, 4.06, 5.46, label.pitch(), 0, 0.02, 0.95, 'top', { mid: 1, tone: 0.6 });

  // goal
  const W = 3.3, H = 1.62, GZ = -1.15, white = toon(C.white, { mid: 0.9, dark: 0.6 });
  for (const k of [-1, 1]) {
    add(p.in, cyl(0.075, 0.075, H, 18), white, (k * W) / 2, H / 2, GZ);
    add(p.in, tube([[(k * W) / 2, H, GZ], [(k * W) / 2, H * 0.92, GZ - 0.5], [(k * W) / 2, 0.04, GZ - 0.85]], 0.04, 20), white);
  }
  add(p.in, cyl(0.075, 0.075, W + 0.15, 18), white, 0, H, GZ).rotation.z = Math.PI / 2;
  const netTex = label.net(), net = new THREE.Group();
  const mesh = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: netTex, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })); net.add(m); return m; };
  const back = mesh(plane(W, H * 1.05)), roof = mesh(plane(W, 0.52));
  back.position.set(0, H * 0.48, GZ - 0.68); back.rotation.x = -0.24;
  roof.position.set(0, H * 0.97, GZ - 0.26); roof.rotation.x = -Math.PI / 2 + 0.2;
  p.in.add(net);
  // Click anywhere in the mouth of the goal to aim there.
  const mouth = new THREE.Mesh(plane(W + 0.9, H + 0.5), new THREE.MeshBasicMaterial({ visible: false }));
  mouth.position.set(0, (H + 0.5) / 2, GZ);
  p.in.add(mouth);

  // keeper
  const gk = new THREE.Group();
  add(gk, lathe([[0, 0], [0.36, 0], [0.36, 0.06], [0.22, 0.17], [0, 0.19]], 32), C.slate);
  const kt = print(398, 300, (g, w, h) => { g.clearRect(0, 0, w, h); if (keeper) g.drawImage(keeper, 0, 0, w, h); });
  decal(gk, 1.6, 1.2, kt, 0, 0.76, 0, 'front', { mid: 1, side: THREE.DoubleSide, cut: true });
  gk.position.set(0, 0, GZ + 0.28);
  p.in.add(gk);

  // ball
  const R = 0.3, spot = new THREE.Vector3(0, R + 0.02, 1.85);
  const b = add(p.in, ball(R, 36), toon('#ffffff', { map: label.football(), mid: 0.84, dark: 0.4, tone: 0.7 }), spot.x, spot.y, spot.z);
  b.rotation.set(0.5, 0.4, 0);

  // scoreboard
  const lcd = label.board(), sb = new THREE.Group();
  add(sb, box(1.05, 0.72, 0.16, 0.05), C.coal, 0, 0.5, 0);
  for (const k of [-1, 1]) add(sb, box(0.08, 0.2, 0.3, 0.02), C.slate, k * 0.34, 0.1, 0);
  decal(sb, 0.94, 0.6, lcd, 0, 0.5, 0.085, 'front', { glow: 1 });
  sb.position.set(-2.45, 0, -0.85);
  sb.rotation.y = 0.35;
  p.in.add(sb);
  let streak = 0, best = Number(localStorage.getItem('nb-penalty') ?? 0), busy = false;
  const show = () => lcd.redraw((c, w, h) => { fill(c, '#0b0a0a', 0, 0, w, h); type(c, String(streak), w / 2, 78, 112, '#ff4a3d'); type(c, `best ${best}`, w / 2, 164, 38, C.silver, { font: F }); });
  show();

  p.tick = (t) => { if (!busy) { gk.position.x = Math.sin(t * 1.1) * 0.3; gk.rotation.z = Math.sin(t * 2.2) * 0.05; } };
  p.poke = (hit, at) => {
    if (busy) return ' ';
    busy = true;
    stir(3.2);
    const aim = hit === mouth && at ? p.in.worldToLocal(at.clone()) : new THREE.Vector3(rnd(-1.35, 1.35), rnd(0.3, 1.2), GZ);
    const inX = W / 2 - 0.16, wide = Math.abs(aim.x) > inX + 0.28 || aim.y > H + 0.16, post = !wide && (Math.abs(aim.x) > inX - 0.06 || aim.y > H - 0.18);
    aim.y = Math.max(R, aim.y);
    // He reads you more often the longer your streak gets.
    const reads = Math.random() < Math.min(0.68, 0.3 + streak * 0.07);
    const gx = THREE.MathUtils.clamp(reads ? aim.x + rnd(-0.3, 0.3) : aim.x > 0 ? rnd(-1.2, 0.1) : rnd(-0.1, 1.2), -1.2, 1.2);
    const saved = !wide && !post && Math.abs(gx - aim.x) < 0.62 && aim.y < 1.3;
    const end = new THREE.Vector3(aim.x, aim.y, saved ? GZ + 0.4 : post ? GZ : GZ - 0.5);
    if (wide) end.set(aim.x * 1.4, aim.y + 0.4, GZ - 2.2);
    audio.sfx.thud();
    audio.hiss(0.08, 1100, 0.3);

    const fly = { k: 0 };
    gsap.to(fly, { k: 1, duration: 0.52, ease: 'power1.out', onUpdate: () => {
      const arc = Math.sin(fly.k * Math.PI);
      b.position.lerpVectors(spot, end, fly.k);
      b.position.y += arc * 0.42;
      b.position.x += arc * aim.x * 0.12;
      b.rotation.set(0.5 - fly.k * 11, 0.4 + fly.k * aim.x * 3, 0);
    } });
    gsap.timeline()
      .to(gk.position, { x: gx, y: aim.y > 0.75 ? 0.34 : 0.12, duration: 0.4, ease: 'power3.out' }, 0.1)
      .to(gk.rotation, { z: -Math.sign(gx) * Math.min(1.15, Math.abs(gx) * 0.95), duration: 0.4, ease: 'power3.out' }, 0.1)
      .to(gk.position, { x: 0, y: 0, duration: 0.6, ease: 'power2.inOut' }, 1.5)
      .to(gk.rotation, { z: 0, duration: 0.6, ease: 'power2.inOut' }, 1.5);
    gsap.delayedCall(0.52, () => {
      if (!wide && !post && !saved) {
        streak++;
        best = Math.max(best, streak);
        localStorage.setItem('nb-penalty', String(best));
        audio.crowd(2.6, 0.3);
        gsap.fromTo(net.position, { z: -0.12 }, { z: 0, duration: 0.8, ease: 'power3.out' });
        gsap.to(b.position, { y: R, duration: 0.5, ease: 'bounce.out' });
        voice.say(streak === 1 ? 'Goal!' : streak === 3 ? 'Hat-trick!' : `${streak} in a row.`, p.root);
        if (streak === 3) voice.toast('Hat-trick', 'Three past the frog. Visca el Barça.');
      } else {
        streak = 0;
        if (post) audio.tone(920, 0.5, 'sine', 0.16, 0.98); else audio.crowd(1.1, 0.1);
        if (!wide) gsap.to(b.position, { x: aim.x * 1.2, y: R, z: GZ + 1.9, duration: 0.7, ease: 'power2.out' });
        voice.say(wide ? 'Missed. Happens to the best.' : post ? 'Off the post!' : pick(['Saved. He didn’t even blink.', 'Saved.', 'He read your mind.']), p.root);
      }
      show();
    });
    gsap.delayedCall(1.75, () => gsap.timeline({ onComplete: () => { busy = false; } })
      .to(b.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.2 })
      .set(b.position, { x: spot.x, y: spot.y, z: spot.z })
      .to(b.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'power3.out' }));
    return ' ';
  };
  return p;
}
export function cup(): Prop {
  const p = makeProp('cup', 'The cup', 7.5, 0, -4.4, 0.1, { top: 1.95 }), gold = toon(C.gold, { mid: 0.78, dark: 0.45, gloss: 1 });
  add(p.in, box(0.86, 0.36, 0.86, 0.05), C.coal, 0, 0.18, 0);
  add(p.in, lathe([[0, 0.36], [0.3, 0.36], [0.26, 0.48], [0.1, 0.62], [0.09, 0.82], [0.3, 1.0], [0.5, 1.36], [0.54, 1.72], [0.48, 1.72], [0.42, 1.36], [0, 1.1]], 40), gold);
  for (const k of [-1, 1]) add(p.in, tube([[k * 0.5, 1.58, 0], [k * 0.86, 1.6, 0], [k * 0.84, 1.16, 0], [k * 0.36, 1.06, 0]], 0.06, 30), gold);
  p.poke = () => { lift(p, 0.55, 6.2832); audio.crowd(2.4, 0.22); return pick(['Campions!', 'The only trophy I can afford.', 'Visca el Barça.']); };
  return p;
}

// ------------------------------------------------------------- puzzle cube
type Axis = 'x' | 'y' | 'z';
export function cube(): Prop {
  const p = makeProp('cube', 'Puzzle cube', -10.1, 0, 4.3, 0.42, { top: 1.45 }), U = 0.36;
  const cols = [C.wine, C.blue, C.white, C.gold, C.red, C.grey];
  const tex = label.faces(7, (g, i) => { fill(g, '#0d0c0c', 0, 0, 128, 128); if (i < 6) { g.fillStyle = cols[i]; g.beginPath(); g.roundRect(13, 13, 102, 102, 18); g.fill(); } });
  const mat = toon('#ffffff', { map: tex, mid: 0.86, dark: 0.5, tone: 0.5 }), core = new THREE.Group(), bits: THREE.Mesh[] = [];
  core.position.y = 1.5 * U + 0.02;
  p.in.add(core);
  const home = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
    if (!x && !y && !z) continue;
    const here = new THREE.Vector3(x, y, z), cells = home.map((h, i) => (here.dot(h) > 0.5 ? i : 6));
    const m = add(core, faced(U * 0.985, 0.04, cells, 7), mat, x * U, y * U, z * U);
    m.userData.cells = cells;
    bits.push(m);
  }
  const pivot = new THREE.Group();
  core.add(pivot);
  let busy = false, turns = 0;
  const spin = (axis: Axis, side: number, secs: number, then?: () => void) => {
    pivot.rotation.set(0, 0, 0);
    pivot.updateMatrixWorld();
    bits.filter((m) => Math.round(m.position[axis] / U) === side).forEach((m) => pivot.attach(m));
    const end = () => {
      for (const m of [...pivot.children]) {
        core.attach(m);
        const snap = (v: number) => Math.round(v / U) * U, e = new THREE.Matrix4().makeRotationFromQuaternion(m.quaternion);
        m.position.set(snap(m.position.x), snap(m.position.y), snap(m.position.z));
        e.elements.forEach((v, i) => { e.elements[i] = Math.round(v); });
        m.quaternion.setFromRotationMatrix(e);
        m.scale.set(1, 1, 1);
      }
      then?.();
    };
    const to = (-side * Math.PI) / 2;
    if (secs) gsap.to(pivot.rotation, { [axis]: to, duration: secs, ease: 'power2.inOut', onComplete: end });
    else { pivot.rotation[axis] = to; pivot.updateMatrixWorld(); end(); }
  };
  const solved = () => home.every((dir) => {
    const seen = new Set<number>(), v = new THREE.Vector3();
    for (const m of bits) if (m.position.dot(dir) > U * 0.5) home.forEach((h, i) => { if (m.userData.cells[i] < 6 && v.copy(h).applyQuaternion(m.quaternion).dot(dir) > 0.9) seen.add(m.userData.cells[i]); });
    return seen.size === 1;
  });
  p.root.updateMatrixWorld(true);
  for (const [a, s] of [['y', 1], ['z', 1], ['x', 1]] as [Axis, number][]) spin(a, s, 0);
  p.poke = (_hit, at) => {
    if (busy) return ' ';
    busy = true;
    stir(0.8);
    audio.sfx.key();
    const l = at ? core.worldToLocal(at.clone()) : new THREE.Vector3(0, 1, 0), axis = (['x', 'y', 'z'] as Axis[]).reduce((a, b) => (Math.abs(l[b]) > Math.abs(l[a]) ? b : a));
    spin(axis, Math.sign(l[axis]) || 1, 0.42, () => {
      busy = false;
      if (!solved()) return;
      voice.say('Solved.', p.root);
      voice.toast('Cubed', `Solved in ${turns} turns.`);
      audio.sfx.win();
      turns = 0;
    });
    return ++turns === 1 ? 'Click a side to turn it.' : ' ';
  };
  return p;
}

// ------------------------------------------------------------- dice
const PIPS: [number, number][][] = [[[64, 64]], [[36, 36], [92, 92]], [[34, 34], [64, 64], [94, 94]], [[36, 36], [92, 36], [36, 92], [92, 92]], [[36, 36], [92, 36], [64, 64], [36, 92], [92, 92]], [[36, 30], [92, 30], [36, 64], [92, 64], [36, 98], [92, 98]]];
// Which way to turn a die so each number points up.
const UP: [number, number, number][] = [[0, 0, 0], [-Math.PI / 2, 0, 0], [0, 0, Math.PI / 2], [0, 0, -Math.PI / 2], [Math.PI / 2, 0, 0], [Math.PI, 0, 0]];
export function dice(): Prop {
  const p = makeProp('dice', 'Roll the dice', -5.35, 0, 5.9, 0.1, { top: 0.9 }), S = 0.52;
  const tex = label.faces(6, (g, i) => { fill(g, C.red, 0, 0, 128, 128); g.fillStyle = C.white; PIPS[i].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }); });
  // opposite sides add up to seven: +x 3, -x 4, +y 1, -y 6, +z 2, -z 5
  const geo = faced(S, 0.1, [2, 3, 0, 5, 1, 4], 6), mat = toon('#ffffff', { map: tex, mid: 0.8, dark: 0.45, tone: 0.7 }), Y = new THREE.Vector3(0, 1, 0);
  const face = (n: number, turn: number) => new THREE.Quaternion().setFromAxisAngle(Y, turn).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...UP[n - 1])));
  const set = [[-0.42, 0.1, 5, 0.3], [0.44, -0.12, 2, -0.5]].map(([x, z, n, t]) => { const m = add(p.in, geo, mat, x, S / 2, z); m.quaternion.copy(face(n, t)); return m; });
  let busy = false;
  p.poke = () => {
    if (busy) return ' ';
    busy = true;
    stir(1.4);
    const d6 = () => 1 + Math.floor(Math.random() * 6), roll = [d6(), d6()], dealer = d6() + d6(), sum = roll[0] + roll[1];
    set.forEach((m, i) => {
      const from = m.quaternion.clone(), to = face(roll[i], rnd(-0.8, 0.8)), axis = new THREE.Vector3(rnd(-1, 1), rnd(-0.4, 0.4), rnd(-1, 1)).normalize(), q = new THREE.Quaternion();
      const o = { k: 0 }, x0 = m.position.x, z0 = m.position.z, x1 = (i ? 0.45 : -0.45) + rnd(-0.14, 0.14), z1 = rnd(-0.3, 0.3);
      gsap.to(o, { k: 1, duration: 0.95 + i * 0.12, ease: 'power2.out', onUpdate: () => {
        m.quaternion.slerpQuaternions(from, to, o.k).premultiply(q.setFromAxisAngle(axis, (1 - o.k) * 12.566));
        const hop = o.k < 0.6 ? Math.sin((o.k / 0.6) * Math.PI) * 1.1 : Math.abs(Math.sin(((o.k - 0.6) / 0.4) * Math.PI)) * 0.2;
        m.position.set(x0 + (x1 - x0) * o.k, S / 2 + hop, z0 + (z1 - z0) * o.k);
      } });
      for (const ms of [420, 700, 860]) setTimeout(() => audio.sfx.key(), ms + i * 70);
    });
    setTimeout(() => { busy = false; voice.say(`You ${sum}, dealer ${dealer}. ${sum > dealer ? 'You win.' : sum === dealer ? 'Push.' : 'House wins.'}`, p.root); }, 1150);
    return ' ';
  };
  return p;
}

// ------------------------------------------------------------- record player
export function turntable(): Prop {
  const p = makeProp('turntable', 'Change the record', -11.2, 0, -2.3, 0.16, { top: 1.15 });
  add(p.in, box(3.7, 0.5, 2.8, 0.08), C.slate, 0, 0.36, 0);
  for (const x of [-1.5, 1.5]) for (const z of [-1.05, 1.05]) add(p.in, cyl(0.2, 0.24, 0.12, 24), C.ink, x, 0.06, z);
  add(p.in, cyl(1.26, 1.26, 0.1, 64), C.ash, -0.45, 0.66, 0);
  const disc = add(p.in, cyl(1.2, 1.2, 0.05, 64), C.ink, -0.45, 0.73, 0);
  decal(disc, 2, 2, label.record(), 0, 0.027, 0, 'top', { mid: 1, tone: 0.1 }).geometry = new THREE.CircleGeometry(1.18, 64);
  add(p.in, cyl(0.05, 0.05, 0.16, 14), C.silver, -0.45, 0.8, 0);
  const arm = new THREE.Group();
  arm.position.set(1.32, 0.62, -0.85);
  add(arm, cyl(0.26, 0.3, 0.22, 30), C.ash, 0, 0.1, 0);
  add(arm, tube([[0, 0.28, -0.3], [0, 0.28, 0.6], [-0.06, 0.26, 1.3], [-0.22, 0.2, 1.62]], 0.05, 30), C.silver);
  add(arm, box(0.18, 0.12, 0.34, 0.03), C.red, -0.27, 0.18, 1.72).rotation.y = 0.5;
  p.in.add(arm);
  add(p.in, cyl(0.15, 0.15, 0.12, 24), C.silver, 1.42, 0.66, 0.95);
  add(p.in, box(0.16, 0.06, 0.16, 0.02), C.red, 0.98, 0.63, 1.05);
  let speed = 0;
  arm.rotation.y = 0.04;
  p.tick = () => { speed += ((audio.playing ? 0.032 : 0) - speed) * 0.03; disc.rotation.y -= speed; };
  audio.onChange(() => { stir(1.4); gsap.to(arm.rotation, { y: audio.playing ? -0.42 : 0.04, duration: 1.1, ease: 'power2.inOut' }); });
  p.poke = () => { audio.hiss(0.18, 2600, 0.12); if (audio.playing) audio.next(); else audio.play(); return `Now playing: ${audio.song.title}`; };
  return p;
}

// ------------------------------------------------------------- photos, matches, handheld
export function polaroids(pics: [string, Pic][]): Prop {
  const p = makeProp('polaroids', 'Flick through the photos', -7.75, 0, 6.1, 0.1, { top: 0.4 });
  const sheets = pics.map(([title, im], i) => {
    const g = new THREE.Group();
    add(g, box(1.26, 0.025, 1.5, 0.01), C.white);
    decal(g, 1.25, 1.49, label.polaroid(im), 0, 0.014, 0, 'top', { mid: 1, glow: 0.35, tone: 0 });
    g.userData = { x: (i - (pics.length - 1) / 2) * 0.13, title };
    g.rotation.y = 0.34 - i * 0.16;
    p.in.add(g);
    return g;
  });
  const rest = (g: THREE.Object3D, i: number) => ({ x: g.userData.x as number, y: 0.03 + i * 0.03, z: (i % 2) * 0.06 });
  sheets.forEach((g, i) => Object.assign(g.position, rest(g, i)));
  let busy = false;
  p.poke = () => {
    if (busy) return ' ';
    busy = true;
    stir(1.6);
    audio.hiss(0.2, 2600, 0.14);
    const top = sheets.pop()!;
    sheets.unshift(top);
    gsap.timeline({ onComplete: () => { busy = false; } })
      .to(top.position, { x: -1.5, y: 0.7, z: 0.2, duration: 0.42, ease: 'power2.out' })
      .to(top.rotation, { z: 0.2, duration: 0.42 }, 0)
      .add(() => sheets.slice(1).forEach((g, i) => gsap.to(g.position, { ...rest(g, i + 1), duration: 0.4 })))
      .to(top.position, { ...rest(top, 0), duration: 0.5, ease: 'power2.inOut' })
      .to(top.rotation, { z: 0, duration: 0.4 }, '<');
    return sheets[sheets.length - 1].userData.title as string;
  };
  return p;
}
export function matchbox(frog: Pic): Prop {
  const p = makeProp('matchbox', 'Matchbox', -2.6, 0, 7.0, 0.3, { top: 0.7 }), tray = new THREE.Group(), side = toon(C.paper);
  add(p.in, box(1.5, 0.42, 1.02, 0.02), C.coal, 0, 0.22, 0);
  decal(p.in, 1.47, 1.0, label.match(frog), 0, 0.433, 0, 'top', { mid: 1 });
  add(tray, box(1.46, 0.06, 0.96, 0.01), side, 0, 0.08, 0);
  for (const k of [-1, 1]) { add(tray, box(1.46, 0.32, 0.04, 0.01), side, 0, 0.22, k * 0.46); add(tray, box(0.04, 0.32, 0.94, 0.01), side, k * 0.71, 0.22, 0); }
  for (let i = 0; i < 4; i++) { const m = add(tray, box(0.94, 0.05, 0.05, 0.01), C.silver, 0.1, 0.14 + (i % 2) * 0.05, -0.28 + i * 0.12); m.rotation.y = (i - 1.5) * 0.05; add(m, ball(0.055, 12), C.red, 0.48, 0, 0); }
  add(tray, cyl(0.2, 0.2, 0.05, 30), toon(C.gold, { gloss: 1 }), 0.34, 0.2, 0.22).rotation.z = 0.2;
  tray.position.x = 0.46;
  p.in.add(tray);
  let open = false;
  p.poke = () => { open = !open; stir(0.9); audio.hiss(0.16, 1500, 0.18); gsap.to(tray.position, { x: open ? 1.12 : 0.46, duration: 0.6, ease: 'power3.out' }); return open ? 'Four matches and a lucky coin.' : 'Shut.'; };
  return p;
}
export function handheld(frog: Pic): Prop {
  const p = makeProp('pocket', 'Arcade', 7.1, 0, 4.4, -0.14, { app: 'arcade', top: 0.75 }), g = p.in;
  add(g, box(1.56, 0.3, 2.5, 0.14), C.paper, 0, 0.17, 0);
  add(g, box(1.58, 0.05, 2.52, 0.02), C.grey, 0, 0.16, 0);
  decal(g, 1.28, 1.15, label.handheld(frog), 0, 0.326, -0.54, 'top', { mid: 1 });
  for (const [w, d] of [[0.13, 0.42], [0.42, 0.13]]) add(g, box(w, 0.1, d, 0.02), C.ink, -0.42, 0.35, 0.42);
  const btn = [[0.3, 0.52], [0.58, 0.36]].map(([x, z]) => add(g, cyl(0.12, 0.12, 0.1, 22), C.red, x, 0.35, z));
  for (let i = 0; i < 5; i++) add(g, box(0.26, 0.03, 0.04, 0.01), C.grey, 0.5, 0.325, 0.86 + i * 0.07).rotation.y = 0.5;
  for (const x of [-0.2, 0.06]) add(g, box(0.2, 0.05, 0.07, 0.02), C.grey, x, 0.33, 0.92).rotation.y = 0.4;
  const cell = toon('#ffffff', { map: label.battery(), mid: 0.85, dark: 0.4, tone: 0.6 });
  for (const [x, z, r] of [[-1.25, -0.5, 0.5], [-1.2, 0.35, -0.25]]) {
    const b = new THREE.Group();
    b.position.set(x, 0.17, z);
    b.rotation.set(Math.PI / 2, 0, r);
    add(b, new THREE.CylinderGeometry(0.17, 0.17, 0.78, 28, 1, true), cell);
    for (const k of [-1, 1]) add(b, cyl(0.168, 0.168, 0.03, 28), C.silver, 0, k * 0.39, 0);
    add(b, cyl(0.06, 0.06, 0.08, 16), C.silver, 0, 0.44, 0);
    g.add(b);
  }
  p.poke = () => { stir(1.2); btn.forEach((b, i) => gsap.to(b.position, { keyframes: { y: [0.35, 0.29, 0.35] }, duration: 0.25, delay: i * 0.12 })); [330, 440, 660].forEach((f, i) => audio.tone(f, 0.16, 'square', 0.05, 1, i * 0.11)); return 'Three games inside.'; };
  return p;
}

// ------------------------------------------------------------- fidgets
export function cradle(): Prop {
  const p = makeProp('cradle', 'Newton’s cradle', -7.75, 0, -3.5, 0.12, { top: 1.75 }), bar = toon(C.silver, { tone: 0 }), steel = toon(C.silver, { gloss: 1 });
  add(p.in, box(2.0, 0.12, 1.1, 0.04), C.coal, 0, 0.06, 0);
  for (const z of [-0.45, 0.45]) {
    for (const x of [-0.9, 0.9]) add(p.in, cyl(0.045, 0.045, 1.5, 14), bar, x, 0.85, z);
    add(p.in, cyl(0.045, 0.045, 1.88, 14), bar, 0, 1.6, z).rotation.z = Math.PI / 2;
  }
  const arms = [-2, -1, 0, 1, 2].map((i) => {
    const a = new THREE.Group();
    a.position.set(i * 0.31, 1.6, 0);
    add(a, ball(0.155, 24), steel, 0, -1.02, 0);
    for (const k of [-1, 1]) add(a, cyl(0.009, 0.009, 1.12, 5), C.ash, 0, -0.5, k * 0.225, false).rotation.x = -k * 0.42;
    p.in.add(a);
    return a;
  });
  let power = 0, t0 = 0, was = 0;
  p.tick = (t) => {
    if (power < 0.015) { if (power) { power = 0; arms.forEach((a) => { a.rotation.z = 0; }); } t0 = t; return; }
    const s = Math.cos((t - t0) * 4.4);
    power *= 0.9985;
    arms[0].rotation.z = -Math.max(0, s) * power;
    arms[4].rotation.z = Math.max(0, -s) * power;
    if (Math.sign(s) !== was) { was = Math.sign(s); audio.tone(2600, 0.06, 'sine', 0.07 * power, 0.9); }
    stir(0.2);
  };
  p.poke = () => { power = 0.75; was = 0; return 'Tick, tick.'; };
  return p;
}
export function paperPlane(): Prop {
  const p = makeProp('plane', 'Paper plane', 3.0, 0, 6.75, -0.6, { top: 0.6 }), g = new THREE.Group(), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.16, -0.72, -0.5, 0.26, 0.55, -0.05, 0.18, 0.55, 0, 0.16, -0.72, 0.05, 0.18, 0.55, 0.5, 0.26, 0.55, 0, 0.16, -0.72, -0.05, 0.18, 0.55, 0, -0.06, 0.5, 0, 0.16, -0.72, 0, -0.06, 0.5, 0.05, 0.18, 0.55], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(24), 2));
  geo.computeVertexNormals();
  add(g, geo, toon(C.white, { side: THREE.DoubleSide, mid: 0.85, dark: 0.6 }));
  g.position.y = 0.09;
  g.rotation.z = 0.18;
  p.in.add(g);
  const path = new THREE.CatmullRomCurve3([[0, 0.09, 0], [0.6, 1.5, -2.4], [4.5, 3.4, -4.5], [5, 5.2, -8], [-1, 6.4, -7.6], [-6.5, 4.6, -4], [-5.5, 2.4, 0.2], [-1.6, 1, 1.6], [0, 0.09, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
  const o = { k: 0 }, here = new THREE.Vector3(), next = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), rest = g.quaternion.clone();
  let busy = false;
  p.poke = () => {
    if (busy) return ' ';
    busy = true;
    stir(5.2);
    audio.hiss(0.6, 900, 0.14);
    gsap.fromTo(o, { k: 0 }, { k: 1, duration: 5, ease: 'sine.inOut', onUpdate: () => {
      path.getPoint(o.k, here);
      path.getPoint(Math.min(1, o.k + 0.015), next);
      g.position.copy(here);
      if (o.k < 0.96) { m4.lookAt(here, next, up); g.quaternion.slerp(q.setFromRotationMatrix(m4), 0.14); } else g.quaternion.slerp(rest, 0.12);
    }, onComplete: () => { g.position.set(0, 0.09, 0); g.quaternion.copy(rest); busy = false; } });
    return pick(['Deploying.', 'Shipping to production.', 'Low poly. Great airtime.']);
  };
  return p;
}

/** One of the renders lying on the table as a print. */
export function sheet(slug: string, name: string, img: Pic, x: number, z: number, ry: number, w = 1.9, h = 2.4): Prop {
  const p = makeProp(slug, name, x, 0, z, ry, { app: `renders:${slug}`, top: 0.3 });
  add(p.in, box(w, 0.03, h, 0.01), C.white, 0, 0.03, 0);
  decal(p.in, w, h, label.poster(img, name, w / h, 'matted'), 0, 0.048, 0, 'top', { mid: 1, glow: 0.3, tone: 0 });
  p.poke = () => { lift(p, 0.35); audio.hiss(0.2, 2400, 0.14); return name; };
  return p;
}
