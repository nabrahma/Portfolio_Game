// The room: builds the scene, flies the camera, keeps the live desktop glued to the TV glass.
import { gsap } from 'gsap';
import * as THREE from 'three';
import { frogKeeper, frogSip, frogUrl } from '@/art/frog';
import { audio } from '../audio/engine';
import { createInk } from './ink';
import { LIGHT, type Prop } from './kit';
import { calm, motion, rise, stir, voice } from './moves';
import { loadFonts } from './print';
import * as stage from './props/stage';
import * as things from './props/things';
import * as toys from './props/toys';
import * as wall from './props/wall';

/** Past this much scroll, the desktop fills the window and takes input. */
export const DOCK = 0.965;
/** Scroll ranges where each caption is on screen. */
export const STOPS: [number, number][] = [[0.15, 0.31], [0.38, 0.53], [0.6, 0.75]];

type V3 = [number, number, number];
interface Key { p: number; pos: V3; look: V3 }
const route = (tall: boolean): Key[] => tall
  ? [{ p: 0, pos: [0, 16.5, 26.5], look: [0, 3.0, 1.0] }, { p: 0.23, pos: [1.6, 9, 15.5], look: [1.1, 0.8, 3.4] }, { p: 0.455, pos: [1.8, 10.4, 11], look: [2.2, 9.9, -6] }, { p: 0.675, pos: [-1.2, 9.5, 18], look: [-1.6, 0.6, 5.6] }, { p: 0.85, pos: [0, 4.2, 13.5], look: [0, 3.48, -1.8] }]
  : [{ p: 0, pos: [0, 12.2, 23.3], look: [0, 1.92, 0.4] }, { p: 0.23, pos: [0.4, 5.9, 11.6], look: [0.6, 0.75, 2.2] }, { p: 0.455, pos: [8.0, 5.7, 4.9], look: [8.9, 3.5, -6.15] }, { p: 0.675, pos: [-3.2, 5.4, 11.2], look: [-3.9, 1.1, 0.4] }, { p: 0.85, pos: [0, 4.0, 8.4], look: [0, 3.48, -1.8] }];

// Where things stand when the window is tall and narrow: x, z, turn, height. Anything not listed is put away.
const TALL: Record<string, [number, number, number, number?]> = {
  name: [0, -2.6, 0, 7.05], surname: [0, -2.6, 0, 5.98], restroom: [-2.25, -6.15, 0, 8.5], fridge: [2.25, -6.15, 0, 8.5],
  tv: [0, -1.9, 0], scarf: [0, -6.15, 0, 7.2],
  tapes: [-3.75, 1.0, 0.1], frog: [3.75, 1.1, -0.2], console: [0.5, 3.0, 0], pad: [0.5, 5.4, 0], ball: [-4.1, 3.9, 0], 'customer-service': [4.0, 3.9, -0.06], 'hold-the-line': [4.0, 6.2, -0.06], pocket: [3.9, 8.75, -0.1], dice: [-1.1, 6.95, 0.2],
  floppy: [-3.7, 5.4, 0.1], drums: [-2.4, 9.4, 0.08], phone: [1.5, 8.7, -0.1], mag: [3.5, 11.9, -0.08], lighter: [1.8, 7.0, 0], lens: [0.9, 11.6, 0.4],
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** CSS matrix that maps a w x h box onto four screen points (top left, top right, bottom right, bottom left). */
function quadMatrix(w: number, h: number, q: THREE.Vector2[]) {
  const [a, b, c, d] = q;
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w, (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h, 0, 0, 1, 0, a.x, a.y, 0, 1];
  return `matrix3d(${m.map((n) => (Math.abs(n) < 1e-9 ? 0 : n.toFixed(8))).join(',')})`;
}

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export interface WorldEvents { poke(p: Prop, hit: THREE.Object3D | null, x: number, y: number, at?: THREE.Vector3): void; say(text: string, x: number, y: number): void; dock(inside: boolean): void; progress(k: number): void }

export async function createWorld(canvas: HTMLCanvasElement, srcs: Record<string, string>, on: WorldEvents) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor('#141313', 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  // No graphics card? The processor draws every pixel, so start small.
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), weak = !!info && /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));

  let done = 0;
  const all: Record<string, string> = { ...srcs, frog: frogUrl(frogSip, '0 20 242 260'), keeper: frogUrl(frogKeeper, '-78 20 398 300', 796, 600) }, names = Object.keys(all), step = () => on.progress(++done / (names.length + 1));
  const [, ...loaded] = await Promise.all([loadFonts().then(step), ...names.map((n) => loadImg(all[n]).then((i) => (step(), i)))]);
  const img: Record<string, HTMLImageElement | null> = Object.fromEntries(names.map((n, i) => [n, loaded[i] as HTMLImageElement | null]));

  // ----------------------------------------------------------- build
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.4, 70), ink = createInk(renderer, cam, weak ? 0 : 4);
  const coarse = matchMedia('(pointer: coarse)').matches, sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.position.copy(LIGHT);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(weak ? 1024 : coarse ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -14, right: 13, top: 12, bottom: -13, near: 1, far: 44 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.045;
  scene.add(sun, sun.target);

  stage.room(scene);
  const tv = stage.tv();
  const props: Prop[] = [
    tv.prop, ...stage.nameLetters(), ...wall.posters(img), wall.jersey(), wall.scarf(), wall.pennant(), wall.lightSwitch(), ...wall.photoLine(scene, img), things.console16(), things.gamepad(),
    things.gameBox('customer-service', 'Customer Service', img.customer, 4.6, 1.85, -0.07), things.gameBox('hold-the-line', 'Hold The Line', img.holdline, 6.45, 1.7, 0.05),
    things.sampler(), things.tapes(), things.shaderBall(), things.lighter(), things.magnifier(), things.magazine(img.frog), things.phone(), things.floppy(), things.frog(),
    toys.goal(img.keeper), toys.cup(), toys.cube(), toys.dice(), toys.turntable(), toys.matchbox(img.frog), toys.handheld(img.frog), toys.cradle(), toys.paperPlane(),
    toys.polaroids([['Porch', img.porch], ['Pond side', img['pond-side']], ['City street', img['city-street']], ['River', img.river]]), toys.sheet('cafe', 'Alone café', img.cafe, 5.4, 7.1, 0.16), toys.sheet('kitchen', 'Kitchen', img.kitchen, 8.5, 7.2, -0.14, 2.5, 1.75),
  ];
  const find = (id: string) => props.find((p) => p.id === id)!;
  const put: Record<string, [number, number]> = { lighter: [7.45, 0.35], mag: [9.5, 4.4], lens: [-10.2, 1.5], phone: [4.75, 4.55], frog: [5.2, -1.3] };
  for (const [id, [x, z]] of Object.entries(put)) find(id).root.position.set(x, 0, z);
  props.forEach((p) => { scene.add(p.root); p.root.userData.home = [p.root.position.x, p.root.position.z, p.root.rotation.y, p.root.position.y]; });

  // ----------------------------------------------------------- layout
  const screen = document.getElementById('screen')!, os = document.getElementById('os')!;
  let vw = 0, vh = 0, W = 0, H = 0, keys: Key[] = [], tall = false, resized = true, quality = weak ? 0.4 : 1;
  let posCurve!: THREE.CatmullRomCurve3, lookCurve!: THREE.CatmullRomCurve3;
  const centre = new THREE.Vector3(), dockPos = new THREE.Vector3(), corners = [0, 1, 2, 3].map(() => new THREE.Vector3()), flat = [0, 1, 2, 3].map(() => new THREE.Vector2());
  function measure() {
    resized = false;
    vw = document.documentElement.clientWidth; vh = innerHeight;
    const a = vw / vh;
    tall = a < 0.9;
    renderer.setPixelRatio(clamp(devicePixelRatio, coarse ? 1 : 1.5, coarse ? 1.5 : 1.75) * quality);
    renderer.setSize(vw, vh);
    ink.resize();
    cam.fov = tall ? 42 : 32;
    cam.aspect = a;
    cam.updateProjectionMatrix();
    for (const p of props) { const [x, z, ry, y = 0] = (tall && TALL[p.id]) || p.root.userData.home; p.root.position.set(x, y, z); p.root.rotation.y = ry; p.root.visible = !tall || p.id in TALL; }
    scene.getObjectByName('string')!.visible = !tall;
    scene.updateMatrixWorld(true);
    tv.screen.getWorldPosition(centre);
    const { sw, sh } = stage.TV, tan = Math.tan((cam.fov * Math.PI) / 360);
    dockPos.set(centre.x, centre.y, centre.z + Math.min(sh / 2 / tan, sw / 2 / (tan * a)) * 0.992);
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([x, y], i) => corners[i].set(centre.x + (x * sw) / 2, centre.y + (y * sh) / 2, centre.z));
    // Narrower than 16:9? Step back so the sides still fit.
    const back = tall ? Math.max(1, 0.5 / a) : clamp(1.74 / a, 1, 1.75);
    keys = [...route(tall).map((k) => ({ ...k, pos: k.pos.map((v, i) => k.look[i] + (v - k.look[i]) * (k.p > 0.8 ? 1 : 1 + (back - 1) * (k.p < 0.1 ? 1 : 0.6))) as V3 })), { p: DOCK, pos: dockPos.toArray() as V3, look: centre.toArray() as V3 }];
    posCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
    lookCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, 'centripetal');
    W = Math.max(vw, (vh * sw) / sh); H = (W * sh) / sw;
    Object.assign(screen.style, { width: `${W}px`, height: `${H}px` });
    Object.assign(os.style, { width: `${vw}px`, height: `${vh}px`, left: `${(W - vw) / 2}px`, top: `${(H - vh) / 2}px` });
    renderer.shadowMap.needsUpdate = true;
  }

  // ----------------------------------------------------------- camera
  // One unbroken curve through every stop. It eases near each one but never halts, and the camera trails it on a soft spring.
  let p = 0, inside = false, fresh = true, intro = calm ? 0 : 1, trip: { pos: THREE.Vector3; look: THREE.Vector3; k: number } | null = null;
  const mouse = new THREE.Vector2(), lean = new THREE.Vector2(), goal = new THREE.Vector3(), goalLook = new THREE.Vector3(), pos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
  function target() {
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1].p <= p) i++;
    const t = clamp((p - keys[i].p) / (keys[i + 1].p - keys[i].p)), soft = t + (t * t * (3 - 2 * t) - t) * 0.6, u = (i + soft) / (keys.length - 1);
    posCurve.getPoint(u, goal);
    lookCurve.getPoint(u, goalLook);
    if (p >= DOCK) { goal.copy(dockPos); goalLook.copy(centre); }
  }
  function aim(dt: number) {
    target();
    if (trip) { const t = smooth(trip.k); pos.lerpVectors(trip.pos, goal, t); look.lerpVectors(trip.look, goalLook, t); }
    else {
      if (intro > 0) { goal.lerp(tmp.set(0, 3.9, tall ? 13 : 8.2), intro); goalLook.lerp(tmp.set(0, 3.48, -1.8), intro); }
      const k = fresh || calm || intro > 0 ? 1 : 1 - Math.exp(-dt * 7);
      fresh = false;
      pos.lerp(goal, k);
      look.lerp(goalLook, k);
    }
    const free = 1 - clamp((p - 0.7) / 0.14);
    lean.x += (mouse.x - lean.x) * (1 - Math.exp(-dt * 2.6));
    lean.y += (mouse.y - lean.y) * (1 - Math.exp(-dt * 2.6));
    cam.position.set(pos.x + (trip ? 0 : lean.x * 0.9 * free), pos.y - (trip ? 0 : lean.y * 0.5 * free), pos.z);
    cam.lookAt(look);
    cam.updateMatrixWorld();
  }
  function glue() {
    const near = inside ? 1 : 1 - clamp((cam.position.distanceTo(dockPos) - 0.05) / 3.2);
    screen.style.setProperty('--in', near.toFixed(3));
    if (inside) { screen.style.transform = `translate(${(vw - W) / 2}px, ${(vh - H) / 2}px)`; return; }
    let ok = true;
    corners.forEach((c, i) => { tmp.copy(c).project(cam); if (tmp.z > 1) ok = false; flat[i].set(((tmp.x + 1) / 2) * vw, ((1 - tmp.y) / 2) * vh); });
    screen.style.visibility = ok ? '' : 'hidden';
    if (ok) screen.style.transform = quadMatrix(W, H, flat);
  }
  function settle() {
    const d = p >= DOCK && !trip && pos.distanceTo(dockPos) < 0.012;
    if (d === inside) return;
    inside = d;
    canvas.style.visibility = d ? 'hidden' : '';
    if (d) { setOver(null); screen.style.visibility = ''; glue(); } else stir(1);
    on.dock(d);
  }

  // ----------------------------------------------------------- tags over the things that open something
  const tags = [...document.querySelectorAll<HTMLElement>('[data-tag]')].map((el) => ({ el, prop: find(el.dataset.tag!), off: true }));
  const tagged = new Map(tags.map((t) => [t.prop, t.el]));
  function placeTags() {
    if (over && !tagged.has(over)) { over.root.localToWorld(tmp.copy(over.at)).project(cam); spare.style.transform = `translate3d(${(((tmp.x + 1) / 2) * vw).toFixed(1)}px, ${Math.max(64, ((1 - tmp.y) / 2) * vh).toFixed(1)}px, 0)`; }
    for (const t of tags) {
      t.prop.root.localToWorld(tmp.copy(t.prop.at)).project(cam);
      const x = ((tmp.x + 1) / 2) * vw, y = ((1 - tmp.y) / 2) * vh, off = !(t.prop.root.visible && tmp.z < 1 && x > 8 && x < vw - 8 && y > 60 && y < vh - 8 && p < 0.78 && intro < 0.05 && !trip);
      if (!off) t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (off !== t.off) { t.off = off; t.el.classList.toggle('off', off); }
    }
  }

  // One spare tag, for whatever is under the pointer and doesn't have its own.
  const spare = document.getElementById('spare-tag')!;
  voice.say = (text, from) => { const top = props.find((q) => q.root === from)?.at.y ?? 1; from.localToWorld(tmp.set(0, top, 0)).project(cam); if (!inside) on.say(text, ((tmp.x + 1) / 2) * vw, ((1 - tmp.y) / 2) * vh); };
  document.addEventListener('lights', (e) => void gsap.to(ink.uniforms.lit, { value: (e as CustomEvent<boolean>).detail ? 1 : 0.17, duration: 0.35, ease: 'power2.out', overwrite: true }));

  // ----------------------------------------------------------- pointer
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), roots = props.map((q) => q.root);
  let over: Prop | null = null, moved: PointerEvent | null = null;
  const hitAt = (x: number, y: number) => {
    ray.setFromCamera(ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
    for (const h of ray.intersectObjects(roots, true)) { let o: THREE.Object3D | null = h.object; while (o && !o.userData.prop) o = o.parent; if (o?.visible) return { prop: o.userData.prop as Prop, obj: h.object, at: h.point }; }
    return null;
  };
  function setOver(q: Prop | null) {
    if (q === over) return;
    if (over) { tagged.get(over)?.classList.remove('on'); if (over !== tv.prop) rise(over, false); }
    over = q;
    if (q) { tagged.get(q)?.classList.add('on'); if (q !== tv.prop) rise(q, true); }
    canvas.classList.toggle('hot', !!q);
    const name = !!q && !tagged.has(q) && q !== tv.prop;
    if (name) spare.querySelector('span')!.textContent = q.name;
    spare.classList.toggle('on', name);
    spare.classList.toggle('off', !name);
  }
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') moved = e; });
  canvas.addEventListener('pointerleave', () => { moved = null; setOver(null); });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !calm) mouse.set(e.clientX / vw - 0.5, e.clientY / vh - 0.5); });
  canvas.addEventListener('click', (e) => { const h = hitAt(e.clientX, e.clientY); if (h) { setOver(null); on.poke(h.prop, h.obj, e.clientX, e.clientY, h.at); } });
  audio.onBeat((n) => { if (!inside && !calm) props.forEach((q) => q.beat?.(n)); });

  // ----------------------------------------------------------- loop
  let slow = 0, t = 0;
  addEventListener('resize', () => { resized = true; });
  measure();
  // Upload everything before the curtain rises, so nothing stutters the first time it's seen.
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as (THREE.ShaderMaterial & { map?: THREE.Texture }) | undefined, tex = m?.uniforms?.map?.value ?? m?.map;
    if (tex) renderer.initTexture(tex);
  });
  await renderer.compileAsync(scene, cam);

  gsap.ticker.add((_time, ms) => {
    if (document.hidden) return;
    if (resized) { measure(); if (inside) glue(); }
    if (inside) { settle(); if (inside) return; }
    const dt = Math.min(0.05, ms / 1000);
    t += dt;
    aim(dt);
    settle();
    if (inside) return;
    if (!calm) props.forEach((q) => q.tick?.(t));
    if (moved && !trip) { setOver(hitAt(moved.clientX, moved.clientY)?.prop ?? null); moved = null; }
    if (performance.now() < motion.until) renderer.shadowMap.needsUpdate = true;
    ink.render(scene, t);
    glue();
    placeTags();
    // Struggling machine? Trade sharpness for smoothness.
    slow = ms > 26 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 45 && quality > 0.5) { quality *= 0.78; slow = 0; resized = true; }
  });

  return {
    props,
    find,
    led: tv.led,
    get inside() { return inside; },
    set(n: number) { p = clamp(n); },
    /** Fly straight to a point on the route, skipping the stops. `jump` moves the scrollbar there. */
    fly(to: number, jump: () => void, secs = 2.3) {
      if (trip) gsap.killTweensOf(trip);
      intro = 0;
      const from = { pos: cam.position.clone(), look: look.clone(), k: calm ? 1 : 0 };
      if (inside) { from.pos.copy(dockPos); from.look.copy(centre); }
      trip = from;
      jump();
      p = clamp(to);
      gsap.to(from, { k: 1, duration: calm ? 0.01 : secs, ease: 'none', onComplete: () => { trip = null; target(); pos.copy(goal); look.copy(goalLook); } });
    },
    /** The TV comes on in a dark room, then the lights come up as the camera pulls back. */
    enter() {
      if (calm) return;
      ink.uniforms.lit.value = 0;
      gsap.to(ink.uniforms.lit, { value: 1, duration: 2.6, delay: 1.1, ease: 'power2.inOut' });
      gsap.to({ v: 1 }, { v: 0, duration: 3.6, delay: 0.9, ease: 'power2.inOut', onUpdate() { intro = (this.targets()[0] as { v: number }).v; } });
    },
    skipIntro() { intro = 0; fresh = true; },
  };
}
