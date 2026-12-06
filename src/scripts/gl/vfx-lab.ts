// VFX lab: hit, pickup, fire and ambient effects from one pooled particle buffer, drawn in one call.
// The GPU moves the particles: the CPU only writes a particle once, when it spawns.
import * as THREE from 'three';
import { audio } from '../audio/engine';

THREE.ColorManagement.enabled = false; // poster inks: the hex in code is the hex on screen

const MAX = 3000;
const PAL = { white: '#fff6d8', yellow: '#f6b631', orange: '#f3923b', red: '#e14b35', pink: '#f0438f', lime: '#6ccb3f', peri: '#6f79dc', smoke: '#4b4543', teal: '#59d6c8' };
const col = (c: keyof typeof PAL) => new THREE.Color(PAL[c]);

interface P { pos: THREE.Vector3; vel: [number, number, number]; life: number; size: number; c0: keyof typeof PAL; c1: keyof typeof PAL; shape: 0 | 1 | 2 | 3; grav?: number; drag?: number; delay?: number; grow?: number }
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const effects: Record<string, { name: string; what: string; every: number; run: (f: (p: P) => void, at: THREE.Vector3) => void; snd: () => void }> = {
  hit: {
    name: 'Hit', every: 0.9, snd: () => audio.sfx.boom(),
    what: 'One flash frame, a ring, sparks with gravity, then smoke. The eye reads it in that order. Click the floor to place one.',
    run(f, at) {
      const c = at.clone().setY(0.6);
      f({ pos: c, vel: [0, 0, 0], life: 0.1, size: 2.6, c0: 'white', c1: 'white', shape: 1 });
      f({ pos: c, vel: [0, 0, 0], life: 0.35, size: 0.7, c0: 'yellow', c1: 'red', shape: 2, grow: 5 });
      for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(2, 6); f({ pos: c, vel: [Math.cos(a) * v, rnd(1.5, 6), Math.sin(a) * v], life: rnd(0.4, 0.8), size: rnd(0.12, 0.34), c0: 'yellow', c1: 'red', shape: i % 3 ? 0 : 1, grav: 12 }); }
      for (let i = 0; i < 9; i++) f({ pos: c.clone().add(new THREE.Vector3(rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3))), vel: [rnd(-1, 1), rnd(0.6, 1.8), rnd(-1, 1)], life: rnd(0.6, 1.1), size: rnd(0.5, 1), c0: 'orange', c1: 'smoke', shape: 0, delay: 0.08, drag: 2 });
    },
  },
  pickup: {
    name: 'Pickup', every: 1.3, snd: () => audio.sfx.coin(),
    what: 'A rising helix of stars that tightens as it climbs, so the reward pulls upward toward the score.',
    run(f, at) {
      for (let i = 0; i < 34; i++) { const a = i * 0.55, r = 0.75 - i * 0.015; f({ pos: at.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.1 + i * 0.03, Math.sin(a) * r)), vel: [-Math.cos(a) * 0.5, 1.9, -Math.sin(a) * 0.5], life: rnd(0.5, 0.9), size: rnd(0.16, 0.32), c0: 'white', c1: i % 2 ? 'yellow' : 'lime', shape: 1, delay: i * 0.014 }); }
      f({ pos: at.clone().setY(0.05), vel: [0, 0, 0], life: 0.5, size: 0.5, c0: 'lime', c1: 'yellow', shape: 2, grow: 4 });
    },
  },
  fire: {
    name: 'Fire', every: 0.04, snd: () => audio.hiss(0.2, 500, 0.06),
    what: 'Hard-edged flame sprites that shrink as they rise. Few and large beats many and small: it costs less overdraw on a phone.',
    run(f, at) {
      for (let i = 0; i < 2; i++) f({ pos: at.clone().add(new THREE.Vector3(rnd(-0.28, 0.28), 0.15, rnd(-0.28, 0.28))), vel: [rnd(-0.2, 0.2), rnd(1.4, 2.4), rnd(-0.2, 0.2)], life: rnd(0.5, 0.95), size: rnd(0.45, 0.85), c0: 'yellow', c1: 'red', shape: 0, grow: -0.9 });
      if (Math.random() < 0.25) f({ pos: at.clone().add(new THREE.Vector3(rnd(-0.3, 0.3), 0.6, rnd(-0.3, 0.3))), vel: [rnd(-0.6, 0.6), rnd(2, 3.4), rnd(-0.6, 0.6)], life: rnd(0.7, 1.4), size: 0.09, c0: 'white', c1: 'orange', shape: 3 });
      if (Math.random() < 0.2) f({ pos: at.clone().setY(1.2), vel: [rnd(-0.3, 0.3), 1.2, 0], life: 1.6, size: 0.6, c0: 'smoke', c1: 'smoke', shape: 0, grow: 0.4 });
    },
  },
  ambient: {
    name: 'Ambient', every: 0.06, snd: () => audio.pluck(Math.floor(rnd(0, 8)), 'sine', 0.1),
    what: 'Fireflies and drifting dust. You should miss it when it is gone and never notice it when it is there.',
    run(f) {
      f({ pos: new THREE.Vector3(rnd(-4, 4), rnd(0.1, 2.6), rnd(-3, 2)), vel: [rnd(-0.25, 0.25), rnd(0.05, 0.35), rnd(-0.25, 0.25)], life: rnd(2.5, 5), size: rnd(0.06, 0.15), c0: Math.random() < 0.5 ? 'teal' : 'lime', c1: 'peri', shape: 3 });
    },
  },
};

export function create(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(new THREE.Color(0.114, 0.106, 0.133));
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

  // Floor and crate
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: 'varying vec3 w; void main(){ vec2 g = abs(fract(w.xz) - .5); vec2 f = fwidth(w.xz); float l = max(smoothstep(.5 - f.x * 1.5, .5, g.x), smoothstep(.5 - f.y * 1.5, .5, g.y)); float d = smoothstep(11., 2., length(w.xz)); vec3 c = mix(vec3(.953, .573, .231) * .62, vec3(.08), l); gl_FragColor = vec4(mix(vec3(.114, .106, .133), c, d), 1.); }',
  }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const crate = new THREE.Group(), face = ['#c98a4b', '#8f5a2c', '#e2ab68', '#5d3a1c', '#b5783c', '#704620'].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c) }));
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), face);
  box.add(new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: 0x151312 })));
  crate.add(box);
  crate.position.set(0, 0.45, -1.4);
  crate.rotation.y = 0.5;
  scene.add(crate);

  // The pool
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const attr = (n: string, k: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; };
  const aPos = attr('aPos', 4), aVel = attr('aVel', 4), aC0 = attr('aC0', 4), aC1 = attr('aC1', 4), aT = attr('aT', 4);
  for (let i = 0; i < MAX; i++) aT.setXYZW(i, -100, 0.01, 0, 0);
  geo.instanceCount = MAX;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, over: { value: 0 } },
    vertexShader: `
attribute vec4 aPos, aVel, aC0, aC1, aT; // aPos.w size, aVel.w gravity, aC0.w shape, aC1.w drag, aT = birth, life, grow, spin
uniform float time; varying vec2 vQ; varying vec3 vC; varying float vK, vS;
void main() {
  float age = time - aT.x, k = age / aT.y;
  vQ = position.xy * 2.; vS = aC0.w; vK = k; vC = mix(aC0.rgb, aC1.rgb, smoothstep(.15, .8, k));
  if (k < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; } // dead: off screen, no fill cost
  float d = aC1.w > 0. ? (1. - exp(-aC1.w * age)) / aC1.w : age;
  vec3 p = aPos.xyz + aVel.xyz * d - vec3(0., .5 * aVel.w * age * age, 0.);
  if (aVel.w > 0.) p.y = abs(p.y);
  float s = aPos.w * max(0., 1. + aT.z * k);
  if (aC0.w != 2.) s *= 1. - k * k * .8;
  float c = cos(aT.w * age), n = sin(aT.w * age);
  vec4 v = viewMatrix * vec4(p, 1.);
  v.xy += mat2(c, -n, n, c) * position.xy * s;
  gl_Position = projectionMatrix * v;
  vec4 q = projectionMatrix * vec4(v.xy, v.z + 1.4, 1.); // pull depth forward so sprites don't slice into the floor
  gl_Position.z = q.z / q.w * gl_Position.w;
}`,
    fragmentShader: `
uniform float over; varying vec2 vQ; varying vec3 vC; varying float vK, vS;
void main() {
  float r = length(vQ), a;
  if (over > .5) { gl_FragColor = vec4(1., .35, .1, .12); return; }
  vec3 c = vC;
  if (vS < .5) { a = step(r, .92); c = r > .72 ? c * .62 : c; }                                   // puff with a dark lip
  else if (vS < 1.5) { vec2 q = abs(vQ); a = step(pow(q.x, .5) + pow(q.y, .5), 1.); }               // four-point star
  else if (vS < 2.5) { a = step(r, .96) * step(.96 - .3 * (1. - vK), r); }                           // thinning ring
  else { a = smoothstep(1., .1, r); a *= a * smoothstep(0., .2, vK) * smoothstep(1., .7, vK); }      // soft mote
  if (a < .02) discard;
  gl_FragColor = vec4(c, a);
}`,
  });
  const cloud = new THREE.Mesh(geo, mat);
  cloud.frustumCulled = false;
  scene.add(cloud);

  let head = 0, t = 0, cur = 'hit', since = 0, last = 0, shake = 0, kick = 0;
  const spot = new THREE.Vector3(0, 0, 0.2), ends = new Float32Array(MAX);
  const spawn = (p: P) => {
    const i = head = (head + 1) % MAX, b = t + (p.delay ?? 0), c0 = col(p.c0), c1 = col(p.c1);
    aPos.setXYZW(i, p.pos.x, p.pos.y, p.pos.z, p.size);
    aVel.setXYZW(i, ...p.vel, p.grav ?? 0);
    aC0.setXYZW(i, c0.r, c0.g, c0.b, p.shape);
    aC1.setXYZW(i, c1.r, c1.g, c1.b, p.drag ?? 0);
    aT.setXYZW(i, b, p.life, p.grow ?? 0, p.shape === 1 ? rnd(-4, 4) : 0);
    ends[i] = b + p.life;
    [aPos, aVel, aC0, aC1, aT].forEach((a) => (a.needsUpdate = true));
  };
  const fire = () => { effects[cur].run(spawn, spot); if (cur === 'hit') { shake = 0.22; if (spot.distanceTo(crate.position) < 2) kick = 1; } };

  // UI
  const list = document.getElementById('vfx-list')!, what = document.getElementById('vfx-what')!, hud = document.getElementById('vfx-hud')!;
  const pick = (id: string) => { cur = id; what.textContent = effects[id].what; since = 9; list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === id))); };
  list.replaceChildren(...Object.entries(effects).map(([k, e]) => { const b = document.createElement('button'); b.textContent = e.name; b.dataset.k = k; b.onclick = () => pick(k); return b; }));
  const auto = document.getElementById('vfx-auto') as HTMLInputElement;
  (document.getElementById('vfx-over') as HTMLInputElement).addEventListener('change', (e) => { mat.uniforms.over.value = Number((e.target as HTMLInputElement).checked); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) auto.checked = false;
  pick('hit');
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
    const hit = ray.intersectObject(floor)[0];
    if (hit && hit.point.length() < 8) spot.copy(hit.point);
    const n = cur === 'fire' ? 12 : cur === 'ambient' ? 40 : 1;
    for (let i = 0; i < n; i++) fire();
    effects[cur].snd();
    since = 0;
  });

  let frames = 0, stamp = 0, fps = 0;
  const loop = (ms: number) => {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
    last = ms; t += dt; since += dt;
    const e = effects[cur];
    if (auto.checked && since > e.every) { since = 0; if (cur === 'hit' || cur === 'pickup') spot.set(rnd(-1.6, 1.6), 0, rnd(-0.8, 1.2)); fire(); }
    mat.uniforms.time.value = t;
    shake *= 0.86; kick *= 0.9;
    crate.scale.set(1 + kick * 0.2, 1 - kick * 0.28, 1 + kick * 0.2);
    cam.position.set(Math.sin(t * 0.25) * 0.8 + rnd(-shake, shake), 2.5 + rnd(-shake, shake), 6.4);
    cam.lookAt(0, 0.7, 0);
    renderer.render(scene, cam);

    frames++;
    if (ms - stamp > 400) {
      fps = Math.round((frames * 1000) / (ms - stamp)); frames = 0; stamp = ms;
      let alive = 0;
      for (let i = 0; i < MAX; i++) if (ends[i] > t) alive++;
      hud.innerHTML = `<dt>Frame rate</dt><dd>${fps} fps</dd><dt>Particles alive</dt><dd>${alive}</dd><dt>Particle draw calls</dt><dd>1</dd><dt>All draw calls</dt><dd>${renderer.info.render.calls}</dd>`;
    }
  };

  return {
    start() { last = performance.now(); stamp = last; frames = 0; renderer.setAnimationLoop(loop); },
    stop() { renderer.setAnimationLoop(null); },
    resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    },
  };
}
