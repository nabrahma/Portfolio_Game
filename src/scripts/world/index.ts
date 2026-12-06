// The room: builds the scene, flies the camera, keeps the live desktop glued to the TV glass.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { audio } from '../audio/engine';
import { LIGHT, type Prop } from './kit';
import { calm, perk, setPool, tickBits } from './moves';
import { loadFonts } from './print';
import * as stage from './props/stage';
import * as things from './props/things';

/** Past this much scroll, the desktop fills the window and takes input. */
export const DOCK = 0.965;

type V3 = [number, number, number];
interface Key { p: number; pos: V3; look: V3 }
const path = (portrait: boolean): Key[] => {
  const hero: [V3, V3] = portrait ? [[0, 14.5, 24.5], [0, 1.5, 1.7]] : [[0.3, 8.7, 15.9], [0.25, 2.5, -0.6]];
  const games: [V3, V3] = portrait ? [[2.2, 8.2, 12.5], [2.1, 0.9, 1.9]] : [[0.6, 5.2, 9.0], [1.1, 0.75, 1.5]];
  const art: [V3, V3] = portrait ? [[2.4, 6.4, 11], [5.6, 3.4, -3.8]] : [[1.2, 5.0, 7.6], [4.9, 3.0, -3.2]];
  const make: [V3, V3] = portrait ? [[-0.6, 9, 17], [-1.4, 0.5, 7]] : [[-2.6, 5.0, 9.8], [-3.2, 0.9, 1.2]];
  const far: [V3, V3] = [[0, 4.0, portrait ? 13 : 8], [0, 3.48, -1.8]];
  const k = (p: number, [pos, look]: [V3, V3]): Key => ({ p, pos, look });
  return [k(0, hero), k(0.05, hero), k(0.22, games), k(0.3, games), k(0.45, art), k(0.53, art), k(0.68, make), k(0.75, make), k(0.86, far)];
};
/** Scroll ranges where each caption is on screen. */
export const STOPS: [number, number][] = [[0.17, 0.33], [0.4, 0.56], [0.63, 0.78]];

// Where things stand when the window is tall and narrow: x, z, turn, height.
const TALL: Record<string, [number, number, number, number?]> = {
  drums: [-2.2, 7.6, 0.12], mag: [2.5, 8.4, -0.16], box: [-3.3, 3.7, 0.3], bomb: [4.0, 4.6, -0.1], bottle: [4.5, 2.4, 0.2], mug: [-4.4, 5.6, 0.2], phone: [3.9, 6.5, -0.4],
  photos: [0.6, 5.3, 0.1], floppy: [-1.0, 4.9, -0.3], d20: [0.5, 6.7, 0], cat: [-4.1, 1.3, 0.35, 0], bug: [0.4, 10.3, 0.3], poster: [5.2, -4.4, -0.16], speaker: [7.6, -2.4, -0.3], ufo: [-3.4, -3.4, 0, 8.4],
};

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** CSS matrix that maps a w x h box onto four screen points (top left, top right, bottom right, bottom left). */
function quadMatrix(w: number, h: number, q: THREE.Vector2[]) {
  const [a, b, c, d] = q;
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w, (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h, 0, 0, 1, 0, a.x, a.y, 0, 1];
  return `matrix3d(${m.map((n) => (Math.abs(n) < 1e-9 ? 0 : n.toFixed(8))).join(',')})`;
}

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export interface WorldEvents { hover(p: Prop | null, e?: PointerEvent): void; poke(p: Prop, hit: THREE.Object3D | null, x: number, y: number): void; dock(inside: boolean): void; progress(k: number): void }

export async function createWorld(canvas: HTMLCanvasElement, srcs: Record<string, string>, on: WorldEvents) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor('#0a35c9', 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  let done = 0;
  const names = Object.keys(srcs), step = () => on.progress(++done / (names.length + 1));
  const [, ...loaded] = await Promise.all([loadFonts().then(step), ...names.map((n) => loadImg(srcs[n]).then((i) => (step(), i)))]);
  const img = Object.fromEntries(names.map((n, i) => [n, loaded[i] as HTMLImageElement | null]));

  // ----------------------------------------------------------- build
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.position.copy(LIGHT);
  sun.castShadow = true;
  const coarse = matchMedia('(pointer: coarse)').matches;
  sun.shadow.mapSize.setScalar(coarse ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.045;
  sun.shadow.autoUpdate = false; // refreshed every other frame
  scene.add(sun, sun.target);

  const bitsGroup = new THREE.Group();
  scene.add(bitsGroup);
  setPool(bitsGroup);
  stage.backdrop(scene);
  const floatTick = stage.floaters(scene), tv = stage.tv();
  things.cables(scene);
  const props: Prop[] = [
    tv.prop, ...stage.nameLetters(), stage.plant(), stage.posters(img), things.console16(img),
    things.gameBox('customer-service', 'Customer Service', img.customer, '#12a594', -0.3, 2.9 - 0.55, 0.42), things.gameBox('hold-the-line', 'Hold The Line', img.holdline, '#f4281d', 2.45, 4.3, -0.22),
    things.drumMachine(), things.discman(), things.tama(), things.phone(), things.speaker(), things.tapes(), things.retailBox(), things.magazine(), things.photos(img), things.floppy(),
    things.can(), things.bottle(), things.mug(), things.cat(), things.ufo(), things.ladybug(), things.bomb(), things.d20(),
  ];
  const find = (id: string) => props.find((p) => p.id === id)!;
  find('customer-service').root.position.set(-0.75, 0, 3.3);
  find('tama').root.position.set(0.9, 0, 3.3);
  find('floppy').root.position.set(-1.95, 0, 4.45);
  props.forEach((p) => { scene.add(p.root); p.root.userData.home = [p.root.position.x, p.root.position.z, p.root.rotation.y, p.root.position.y]; });

  // ----------------------------------------------------------- layout
  const screen = document.getElementById('screen')!, os = document.getElementById('os')!;
  let vw = 0, vh = 0, W = 0, H = 0, keys: Key[] = [], portrait = false, dirtySize = true;
  const centre = new THREE.Vector3(), corners = [0, 1, 2, 3].map(() => new THREE.Vector3()), flat = [0, 1, 2, 3].map(() => new THREE.Vector2());
  let dockPos = new THREE.Vector3();
  function measure() {
    dirtySize = false;
    vw = document.documentElement.clientWidth; vh = innerHeight;
    const a = vw / vh;
    portrait = a < 0.9;
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 1.75) * quality);
    renderer.setSize(vw, vh);
    cam.fov = portrait ? 44 : 34;
    cam.aspect = a;
    cam.updateProjectionMatrix();
    for (const p of props) { const [x, z, ry, y = 0] = (portrait && TALL[p.id]) || p.root.userData.home; p.root.position.set(x, y, z); p.root.rotation.y = ry; p.root.userData.base = [x, y, z]; }
    keys = path(portrait);
    // Narrower than 16:9? Step back so the sides still fit.
    const back = portrait ? Math.max(1, 0.5 / a) : clamp(1.72 / a, 1.0, 1.7);
    keys = keys.map((k) => ({ ...k, pos: k.pos.map((v, i) => k.look[i] + (v - k.look[i]) * (k.p > 0.8 ? 1 : 1 + (back - 1) * (k.p < 0.1 ? 1 : 0.7))) as V3 }));

    scene.updateMatrixWorld(true);
    tv.screen.getWorldPosition(centre);
    const { sw, sh } = stage.TV, tan = Math.tan((cam.fov * Math.PI) / 360);
    dockPos = new THREE.Vector3(centre.x, centre.y, centre.z + Math.min(sh / 2 / tan, sw / 2 / (tan * a)) * 0.992);
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([x, y], i) => corners[i].set(centre.x + (x * sw) / 2, centre.y + (y * sh) / 2, centre.z));
    W = Math.max(vw, (vh * sw) / sh); H = (W * sh) / sw;
    Object.assign(screen.style, { width: `${W}px`, height: `${H}px` });
    Object.assign(os.style, { width: `${vw}px`, height: `${vh}px`, left: `${(W - vw) / 2}px`, top: `${(H - vh) / 2}px` });
  }

  // ----------------------------------------------------------- camera
  let p = 0, inside = false, intro = calm ? 0 : 1, shake = 0, trip: { pos: THREE.Vector3; look: THREE.Vector3; k: number } | null = null;
  const mouse = new THREE.Vector2(), eased = new THREE.Vector2(), pos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
  const v = (a: V3) => new THREE.Vector3(...a);
  function aim() {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1].p <= p) i++;
    const a = keys[i], b = keys[i + 1];
    if (b) { const t = ease((p - a.p) / (b.p - a.p)); pos.lerpVectors(v(a.pos), v(b.pos), t); look.lerpVectors(v(a.look), v(b.look), t); pos.y += Math.sin(t * Math.PI) * 0.5; }
    else { const t = ease(clamp((p - a.p) / (DOCK - a.p))); pos.lerpVectors(v(a.pos), dockPos, t); look.lerpVectors(v(a.look), centre, t); }
    // A direct flight: leave the scroll path and go straight there.
    if (trip) { const t = ease(trip.k); tmp.copy(trip.pos); pos.lerpVectors(tmp, pos, t); tmp.copy(trip.look); look.lerpVectors(tmp, look, t); }
    const loose = trip ? 0 : 1 - ease(clamp((p - 0.78) / 0.12));
    if (intro > 0) { pos.lerp(tmp.set(0, 3.9, portrait ? 13 : 7.4), intro); look.lerp(tmp.set(0, 3.48, -1.8), intro); }
    pos.x += eased.x * 1.1 * loose; pos.y -= eased.y * 0.6 * loose;
    if (shake > 0.001) { pos.x += (Math.random() - 0.5) * shake; pos.y += (Math.random() - 0.5) * shake; shake *= 0.88; }
    cam.position.copy(pos);
    cam.lookAt(look);
    cam.updateMatrixWorld();
  }
  function glue() {
    const near = p >= DOCK && !trip ? 1 : 1 - clamp((cam.position.distanceTo(dockPos) - 0.15) / 2.6);
    screen.style.setProperty('--in', String(near));
    if (inside) { screen.style.transform = `translate(${(vw - W) / 2}px, ${(vh - H) / 2}px)`; return; }
    let ok = true;
    corners.forEach((c, i) => { tmp.copy(c).project(cam); if (tmp.z > 1) ok = false; flat[i].set(((tmp.x + 1) / 2) * vw, ((1 - tmp.y) / 2) * vh); });
    screen.style.visibility = ok ? '' : 'hidden';
    if (ok) screen.style.transform = quadMatrix(W, H, flat);
  }

  // ----------------------------------------------------------- tags over the things that open something
  const tags = [...document.querySelectorAll<HTMLElement>('[data-tag]')].map((el) => ({ el, prop: find(el.dataset.tag!) }));
  const tagged = new Map(tags.map((t) => [t.prop, t.el]));
  function placeTags() {
    for (const { el, prop } of tags) {
      prop.root.localToWorld(tmp.copy(prop.at)).project(cam);
      const x = ((tmp.x + 1) / 2) * vw, y = ((1 - tmp.y) / 2) * vh, seen = tmp.z < 1 && x > 8 && x < vw - 8 && y > 50 && y < vh - 8 && p < 0.8 && intro < 0.05;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.classList.toggle('off', !seen);
    }
  }

  // ----------------------------------------------------------- pointer
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let over: Prop | null = null, moved: PointerEvent | null = null;
  const hitAt = (x: number, y: number) => {
    ray.setFromCamera(ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
    for (const h of ray.intersectObjects(props.map((q) => q.root), true)) { let o: THREE.Object3D | null = h.object; while (o && !o.userData.prop) o = o.parent; if (o) return { prop: o.userData.prop as Prop, obj: h.object }; }
    return null;
  };
  const setOver = (q: Prop | null, e?: PointerEvent) => {
    if (q === over) return;
    if (over) tagged.get(over)?.classList.remove('on');
    over = q;
    if (q) { perk(q); tagged.get(q)?.classList.add('on'); audio.sfx.tick(); }
    canvas.classList.toggle('hot', !!q);
    on.hover(q, e);
  };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') moved = e; });
  canvas.addEventListener('pointerleave', () => { moved = null; setOver(null); });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !calm) mouse.set(e.clientX / vw - 0.5, e.clientY / vh - 0.5); });
  canvas.addEventListener('click', (e) => { const h = hitAt(e.clientX, e.clientY); if (h) on.poke(h.prop, h.obj, e.clientX, e.clientY); });
  document.addEventListener('shake', () => { if (!calm) shake = 0.5; });
  audio.onBeat((n) => { if (!inside && !calm) props.forEach((q) => q.beat?.(n)); });

  // ----------------------------------------------------------- loop
  let quality = 1, slow = 0, t = 0, frame = false;
  addEventListener('resize', () => { dirtySize = true; });
  measure();
  gsap.ticker.add((_time, ms) => {
    if (document.hidden) return;
    if (dirtySize) { measure(); if (inside) glue(); }
    if (inside) return;
    const dt = Math.min(0.05, ms / 1000);
    t += dt;
    eased.lerp(mouse, 0.05);
    aim();
    if (!calm) { props.forEach((q) => q.tick?.(t)); floatTick(t); }
    tickBits(dt);
    if (moved) { const h = hitAt(moved.clientX, moved.clientY); setOver(h?.prop ?? null, moved); moved = null; }
    sun.shadow.needsUpdate = (frame = !frame);
    renderer.render(scene, cam);
    glue();
    placeTags();
    // Struggling machine? Trade sharpness for smoothness.
    slow = ms > 30 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 50 && quality > 0.5) { quality *= 0.75; slow = 0; sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; dirtySize = true; }
  });

  return {
    props,
    find,
    led: tv.led,
    get inside() { return inside; },
    set(n: number) {
      p = clamp(n);
      const d = p >= DOCK && !trip;
      if (d !== inside) { inside = d; canvas.style.visibility = d ? 'hidden' : ''; if (d) { setOver(null); screen.style.visibility = ''; glue(); } on.dock(d); }
    },
    /** Fly straight to a point on the path, skipping the stops. `jump` moves the scrollbar there. */
    fly(to: number, jump: () => void, secs = 1.9) {
      trip?.k === undefined || gsap.killTweensOf(trip);
      intro = 0;
      aim();
      const from = { pos: cam.position.clone(), look: look.clone(), k: calm ? 1 : 0 };
      trip = from;
      jump();
      this.set(to);
      gsap.to(from, { k: 1, duration: calm ? 0.01 : secs, ease: 'none', onComplete: () => { trip = null; this.set(p); } });
    },
    /** Pull back from the TV while everything pops into place. */
    enter() {
      if (calm) return;
      gsap.to({ v: 1 }, { v: 0, duration: 2.6, delay: 1.0, ease: 'power3.inOut', onUpdate() { intro = (this.targets()[0] as { v: number }).v; } });
      props.filter((q) => q !== tv.prop).forEach((q) => {
        const [x, , z] = q.root.userData.base as V3, wait = 1.0 + Math.hypot(x, z + 2) * 0.13;
        gsap.fromTo(q.root.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.8, delay: wait, ease: 'back.out(1.8)' });
        gsap.delayedCall(wait, () => audio.pluck(Math.floor(wait * 8), 'triangle', 0.07));
      });
    },
    skipIntro() { intro = 0; },
  };
}
