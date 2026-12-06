// Shader lab: six game shaders on a mesh you can spin, with live controls.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface Knob { label: string; min: number; max: number; value: number }
interface Def { name: string; what: string; knobs: Record<string, Knob>; vert?: string; frag: string; transparent?: boolean; click?: boolean }

const NOISE = `
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { return noise(p) * .55 + noise(p * 2.1) * .3 + noise(p * 4.3) * .15; }
`;

const TOON = `
vec3 toon(vec3 albedo, vec3 n) {
  float l = dot(n, normalize(vec3(.5, .8, .6)));
  return albedo * (l > .45 ? 1. : l > -.05 ? .72 : .42);
}`;

const defs: Record<string, Def> = {
  dissolve: {
    name: 'Dissolve', what: 'Noise against a threshold. Pixels just above the cut glow, everything below is thrown away. Used for deaths, teleports and burning paper.',
    knobs: { amount: { label: 'Amount', min: 0, max: 1, value: 0.45 }, edge: { label: 'Edge width', min: 0.01, max: 0.2, value: 0.07 }, scale: { label: 'Noise scale', min: 1, max: 8, value: 3 } },
    frag: `float n = fbm(vP * scale);
float cut = amount * 1.1 - .05;
if (n < cut) discard;
vec3 c = toon(vec3(.94, .26, .56), vN);
float glow = 1. - smoothstep(cut, cut + edge, n);
c = mix(c, mix(vec3(1., .35, .1), vec3(1., .9, .4), glow), step(.05, glow));
gl_FragColor = vec4(c, 1.);`,
  },
  flash: {
    name: 'Hit flash', what: 'Click the mesh to hit it. It goes white for a few frames, squashes, and cools down through red. Cheap, readable, works on any enemy.',
    knobs: { hold: { label: 'Duration', min: 0.1, max: 1, value: 0.4 }, squash: { label: 'Squash', min: 0, max: 0.5, value: 0.25 } }, click: true,
    vert: `float k = exp(-hitAge / hold * 4.) * cos(hitAge * 26.);
p.y *= 1. - squash * k; p.xz *= 1. + squash * .6 * k;`,
    frag: `float k = clamp(1. - hitAge / hold, 0., 1.);
vec3 c = toon(vec3(.18, .61, .58), vN);
c = mix(c, vec3(.88, .2, .15), smoothstep(0., .5, k));
c = mix(c, vec3(1.), step(.6, k));
gl_FragColor = vec4(c, 1.);`,
  },
  scroll: {
    name: 'Scrolling UV', what: 'Two copies of one texture sliding at different speeds. Water, lava, shields and conveyor belts all start here.',
    knobs: { speed: { label: 'Speed', min: 0, max: 2, value: 0.5 }, tiling: { label: 'Tiling', min: 1, max: 10, value: 4 }, warp: { label: 'Warp', min: 0, max: 1, value: 0.35 } },
    frag: `vec3 q = vec3(vUv * vec2(tiling * 2., tiling), 0.);
float a = fbm(q + vec3(time * speed, 0., time * .1));
float b = fbm(q * 1.4 - vec3(time * speed * .6, a * warp * 3., 0.));
float v = a * .5 + b * .7;
vec3 c = v > .68 ? vec3(1., .93, .6) : v > .58 ? vec3(.96, .57, .2) : v > .48 ? vec3(.87, .28, .16) : vec3(.3, .07, .16);
gl_FragColor = vec4(c, 1.);`,
  },
  toon: {
    name: 'Toon', what: 'Light snapped to steps, with a rim. The room outside is drawn with the same three tones.',
    knobs: { steps: { label: 'Steps', min: 1, max: 6, value: 3 }, rim: { label: 'Rim light', min: 0, max: 1, value: 0.5 } },
    frag: `float l = dot(vN, normalize(vec3(.5, .8, .6))) * .5 + .5;
float s = floor(l * floor(steps + .5) + .35) / floor(steps + .5);
vec3 c = mix(vec3(.26, .04, .25), vec3(.96, .71, .19), clamp(s, 0., 1.));
float f = 1. - max(dot(vN, vV), 0.);
c = mix(c, vec3(.94, .26, .56), step(1. - rim * .55, f));
if (f > .86) c = vec3(.08);
gl_FragColor = vec4(c, 1.);`,
  },
  holo: {
    name: 'Hologram', what: 'A Fresnel rim, scan lines in world space, and a vertex glitch that fires now and then.',
    knobs: { lines: { label: 'Scan lines', min: 4, max: 60, value: 26 }, glitch: { label: 'Glitch', min: 0, max: 1, value: 0.5 } }, transparent: true,
    vert: `float g = step(.92, sin(time * 2.3) * sin(time * 5.1 + floor(p.y * 6.))) * glitch;
p.x += g * .35;`,
    frag: `float f = pow(1. - abs(dot(vN, vV)), 1.6);
float s = smoothstep(.3, .7, fract(vP.y * lines * .25 - time * .8));
vec3 c = mix(vec3(.15, .45, 1.), vec3(.45, 1., .85), f);
gl_FragColor = vec4(c, clamp(f + s * .3 + .06, 0., 1.));`,
  },
  ps2: {
    name: 'PS2', what: 'Vertices snapped to a grid, colour crushed and dithered. The look behind PS2CC, my character creator.',
    knobs: { snap: { label: 'Vertex grid', min: 10, max: 120, value: 34 }, depth: { label: 'Colours per channel', min: 2, max: 16, value: 6 }, fog: { label: 'Fog', min: 0, max: 1, value: 0.4 } },
    frag: `float l = max(dot(vN, normalize(vec3(.5, .8, .6))), 0.) * .8 + .2;
float ck = mod(floor(vUv.x * 24.) + floor(vUv.y * 12.), 2.);
vec3 c = mix(vec3(.48, .42, .34), vec3(.36, .46, .3), ck) * l * 1.3;
c = mix(c, vec3(.42, .45, .5), fog * smoothstep(2.6, 5., vDist));
vec2 d = mod(gl_FragCoord.xy * .5, 4.);
float di = fract(dot(floor(d), vec2(.5, .25)) + floor(d.x) * floor(d.y) * .0625) - .5;
float n = floor(depth);
c = floor(c * n + di + .5) / n;
gl_FragColor = vec4(c, 1.);`,
  },
};

export function create(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
  cam.position.set(0, 0.8, 5.6);
  const orbit = new OrbitControls(cam, renderer.domElement);
  Object.assign(orbit, { enablePan: false, enableDamping: true, autoRotate: !matchMedia('(prefers-reduced-motion: reduce)').matches, autoRotateSpeed: 1.6, minDistance: 2.6, maxDistance: 8 });

  // A poster-style starburst floor behind everything.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 p; void main(){ float a = atan(p.y, p.x), r = length(p); float s = step(0., sin(a * 18.)); gl_FragColor = vec4(mix(vec3(.15, .14, .18), vec3(.19, .175, .22), s), 1.); gl_FragColor.rgb *= smoothstep(7., 2., r); }',
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.35;
  scene.add(floor);

  const geos: Record<string, () => THREE.BufferGeometry> = {
    Knot: () => new THREE.TorusKnotGeometry(0.82, 0.3, 160, 24),
    Orb: () => new THREE.SphereGeometry(1.2, 64, 48),
    Crate: () => new THREE.BoxGeometry(1.7, 1.7, 1.7, 14, 14, 14),
    Ring: () => new THREE.TorusGeometry(0.95, 0.42, 32, 72),
  };
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(geos.Knot());
  scene.add(mesh);

  let mat: THREE.ShaderMaterial, hitAt = -10;
  const clock = new THREE.Timer();

  function build(id: string) {
    const d = defs[id];
    const uni: Record<string, THREE.IUniform> = { time: { value: 0 }, hitAge: { value: 9 } };
    for (const [k, v] of Object.entries(d.knobs)) uni[k] = { value: v.value };
    const decl = `uniform float time, hitAge${Object.keys(d.knobs).map((k) => `, ${k}`).join('')};`;
    const vary = 'varying vec3 vP, vN, vV; varying vec2 vUv; varying float vDist;';
    mat?.dispose();
    mat = new THREE.ShaderMaterial({
      uniforms: uni, side: d.transparent || id === 'dissolve' ? THREE.DoubleSide : THREE.FrontSide, transparent: !!d.transparent, depthWrite: !d.transparent,
      vertexShader: `${decl}${vary}
void main() {
  vec3 p = position; ${d.vert ?? ''}
  vP = p; vUv = uv; vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(p, 1.); vV = normalize(cameraPosition - w.xyz); vDist = distance(cameraPosition, w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
  ${id === 'ps2' ? 'gl_Position.xy = floor(gl_Position.xy / gl_Position.w * snap + .5) / snap * gl_Position.w;' : ''}
}`,
      fragmentShader: `${decl}${vary}${NOISE}${TOON}
void main() {
${d.frag}
}`,
    });
    mesh.material = mat;

    document.getElementById('sh-what')!.textContent = d.what;
    document.getElementById('sh-code')!.textContent = d.frag;
    const ctl = document.getElementById('sh-ctl')!;
    ctl.replaceChildren(...Object.entries(d.knobs).map(([k, v]) => {
      const l = document.createElement('label'), i = document.createElement('input');
      l.textContent = v.label;
      Object.assign(i, { type: 'range', min: v.min, max: v.max, step: (v.max - v.min) / 200, value: v.value });
      i.addEventListener('input', () => { v.value = Number(i.value); mat.uniforms[k].value = v.value; });
      l.append(i);
      return l;
    }));
    document.querySelectorAll('#sh-list button').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.k === id)));
  }

  const seg = (box: HTMLElement, items: [string, string][], pick: (k: string) => void) => box.replaceChildren(...items.map(([k, n], i) => {
    const b = document.createElement('button');
    b.textContent = n; b.dataset.k = k; b.setAttribute('aria-pressed', String(i === 0));
    b.onclick = () => { box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pick(k); };
    return b;
  }));
  seg(document.getElementById('sh-list')!, Object.entries(defs).map(([k, d]) => [k, d.name]), build);
  seg(document.getElementById('sh-mesh')!, Object.keys(geos).map((k) => [k, k]), (k) => { mesh.geometry.dispose(); mesh.geometry = geos[k](); });
  build('dissolve');

  let down = [0, 0];
  renderer.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => { if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) hitAt = clock.getElapsed(); });

  return {
    start() {
      renderer.setAnimationLoop((ms) => {
        clock.update(ms);
        const t = clock.getElapsed();
        mat.uniforms.time.value = t;
        mat.uniforms.hitAge.value = t - hitAt;
        orbit.update();
        renderer.render(scene, cam);
      });
    },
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
