// The look: flat greys and one red, three hard tones, black cast shadows. Plus the small modelling kit every prop is built from.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import glyphs from './glyphs.json';

// Colours are poster inks, not light. Skip all colour conversion so a hex on screen is the hex in code.
THREE.ColorManagement.enabled = false;

/** Warm greys and one red. Only the frog and the football kit are allowed another colour. */
export const C = {
  ink: '#0d0c0c', coal: '#1e1d1d', slate: '#3b3939', grey: '#6d6a68', ash: '#8f8c89', silver: '#b4b1ad', paper: '#d6d3ce', white: '#efece7',
  red: '#d4231d', wine: '#8a1512',
  // Barça, kept dusty so it sits with the greys
  garnet: '#8f1238', blue: '#1f3f7a', gold: '#d7a52c',
  frog: '#6d8f5c', frogLight: '#86a873', lip: '#a3765b',
};

export const LIGHT = new THREE.Vector3(-8, 13, 7);

const VERT = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vN, vV, vO, vON, vW; varying vec2 vUv2; varying vec4 vClip; varying vec3 vAnchor;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vN = transformedNormal; vV = -mvPosition.xyz; vUv2 = uv;
  vO = position; vON = normal; vW = (modelMatrix * vec4(position, 1.)).xyz;
  // The dot screen is printed flat on the picture, but pinned to each object so it travels and grows with it.
  vClip = gl_Position;
  vec4 a = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.);
  float w = max(a.w, 2.);
  vAnchor = vec3(a.xy / w, w);
}`;

/** Shared by the toon shader and the wall: one halftone screen, \`k\` is how much ink to lay down, 0 to 1. */
export const DOTS = /* glsl */ `
float spots(vec2 q, float w, float k) {
  float r = sqrt(clamp(k, 0., .78) / 3.1416), d = length(fract(q) - .5);
  return smoothstep(r + w * .75, r - w * .75, d) * smoothstep(0., .05, k);
}
float halftone(vec2 p, float k) {
  vec2 q = mat2(.7071, -.7071, .7071, .7071) * p;
  float w = max(length(dFdx(q)), length(dFdy(q)));
  // Dots too small to see clearly swap for dots twice the size, so a phone gets a pattern and not a blur.
  float l = max(0., log2(w * 7.2)), a = exp2(floor(l));
  return mix(spots(q / a, w / a, k), spots(q / (a * 2.), w / (a * 2.), k), smoothstep(.45, 1., fract(l)));
}
float cloud(vec3 p) { return .5 + .25 * (sin(p.x * 1.3 + sin(p.z * 1.7 + p.y)) + sin(p.z * 1.1 + sin(p.x * .9 - p.y * 1.6))); }`;

const FRAG = /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 color, midT, darkT; uniform sampler2D map, marks; uniform float useMap, gloss, glow, tone; uniform vec4 uvT;
varying vec3 vN, vV, vO, vON, vW; varying vec2 vUv2; varying vec4 vClip; varying vec3 vAnchor;
uniform mat4 projectionMatrix;
${DOTS}
void main() {
  vec4 tex = useMap > .5 ? texture2D(map, vUv2 * uvT.xy + uvT.zw) : vec4(1.);
  #ifdef CUT
  if (tex.a < .5) discard;
  #endif
  vec3 base = color * tex.rgb;
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
  vec3 L = directionalLights[0].direction;
  float d = dot(n, L), aa = fwidth(d) + .004;
  float lit = smoothstep(.56 - aa, .56 + aa, d), mid = smoothstep(.05 - aa, .05 + aa, d);

  // Dots: thin where the light starts to turn away, heavy in the shade, with a little smudge everywhere.
  vec2 scr = (vClip.xy / vClip.w - vAnchor.xy) * vAnchor.z / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  float turn = smoothstep(.74, .0, d), smudge = smoothstep(.52, .95, cloud(vW * 1.15)), foot = smoothstep(.7, .0, vW.y) * step(abs(n.y), .99);
  float fall = mix(.5, 1.1, smoothstep(5.5, .2, vW.y)) * mix(.72, 1.15, cloud(vW * .8 + 3.));
  float k = tone * mix((.04 + turn * .46) * fall + foot * .12 * turn, .2, 1. - mid);
  k = max(k * step(.02, turn + (1. - mid)), tone * smudge * .22);
  float dot_ = halftone(scr * 17., k);
  vec3 up = mix(base * mix(vec3(1.), midT, .62), base, lit), ink = base * darkT * .62;
  vec3 c = mix(mix(base * darkT, ink * .45, dot_ * .75), mix(up, ink, dot_ * .8), mid);

  // Dust and pen ticks on every surface.
  vec3 a = abs(vON);
  vec2 sp = a.y > max(a.x, a.z) ? vO.xz : a.x > a.z ? vO.zy : vO.xy;
  float tick = texture2D(marks, sp * .27).r * tone, dark_ = step(dot(base, vec3(.33)), .26);
  c = mix(c, mix(base * .16, base + .16, dark_), tick * .8);

  float s = smoothstep(.3, .7, getShadowMask());
  c = mix(c, mix(base * .07, c, s), mid);        // cast shadow: ink black
  vec3 h = normalize(L + normalize(vV));
  float spec = pow(max(dot(n, h), 0.), 48.);
  c = mix(c, vec3(.97), gloss * smoothstep(.55, .62, spec) * s);
  gl_FragColor = vec4(mix(c, base, glow), 1.);
}`;

/** Tileable sheet of pen ticks, scratches and specks, white on black. */
let sheet: THREE.Texture | null = null;
function marks() {
  if (sheet) return sheet;
  const S = 1024, c = document.createElement('canvas'), g = c.getContext('2d')!;
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.width = c.height = S;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
  const wrap = (x: number, y: number, f: (x: number, y: number) => void) => { for (const i of [-S, 0, S]) for (const j of [-S, 0, S]) if (x + i > -90 && x + i < S + 90 && y + j > -90 && y + j < S + 90) f(x + i, y + j); };
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.3, l = 8 + r() ** 3 * 72, bend = (r() - 0.5) * 18, t = 1.4 + r() * 2.2;
    wrap(r() * S, r() * S, (x, y) => { g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + bend, y + Math.sin(a) * l * 0.5 - bend, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
  }
  for (let i = 0; i < 260; i++) { const q = 0.8 + r() ** 4 * 3; wrap(r() * S, r() * S, (x, y) => { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }); }
  sheet = new THREE.CanvasTexture(c);
  sheet.wrapS = sheet.wrapT = THREE.RepeatWrapping;
  sheet.colorSpace = THREE.NoColorSpace;
  sheet.anisotropy = 4;
  return sheet;
}

export interface ToonOpts { map?: THREE.Texture; mid?: number; dark?: number; gloss?: number; glow?: number; side?: THREE.Side; repeat?: [number, number];
  /** How much dot screen and dust it takes. 0 for things that should stay clean. */
  tone?: number;
  /** The map has see-through parts. */
  cut?: boolean }
const cache = new Map<string, THREE.ShaderMaterial>();

export function toon(color: string, o: ToonOpts = {}) {
  const key = o.map ? '' : `${color}|${o.mid}|${o.dark}|${o.gloss}|${o.glow}|${o.side}|${o.tone}`;
  if (key && cache.has(key)) return cache.get(key)!;
  const mid = o.mid ?? 0.8, dark = o.dark ?? 0.4;
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true, defines: o.cut ? { CUT: 1 } : {}, side: o.side ?? THREE.FrontSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
      color: { value: new THREE.Color(color) }, map: { value: null }, useMap: { value: o.map ? 1 : 0 }, gloss: { value: o.gloss ?? 0 }, glow: { value: o.glow ?? 0 }, tone: { value: o.tone ?? (o.map ? 0.12 : 1) }, marks: { value: null },
      midT: { value: new THREE.Vector3(mid, mid, mid) }, darkT: { value: new THREE.Vector3(dark, dark, dark) },
      uvT: { value: new THREE.Vector4(o.repeat?.[0] ?? 1, o.repeat?.[1] ?? 1, 0, 0) },
    }]),
  });
  m.uniforms.marks.value = marks();
  if (o.map) {
    m.uniforms.map.value = o.map;
    if (o.repeat) o.map.wrapS = o.map.wrapT = THREE.RepeatWrapping;
  }
  if (key) cache.set(key, m);
  return m;
}

// ------------------------------------------------------------- geometry
type Mat = THREE.Material | THREE.Material[];
export function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: Mat | string, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const box = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (rt: number, rb: number, h: number, seg = 40) => new THREE.CylinderGeometry(rt, rb, h, seg);
export const ball = (r: number, seg = 32) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7));
export const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h);
export const lathe = (pts: [number, number][], seg = 44) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const tube = (pts: [number, number, number][], r: number, seg = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 10);

/** A printed sticker lying just above a surface. */
export function decal(parent: THREE.Object3D, w: number, h: number, map: THREE.Texture, x: number, y: number, z: number, face: 'front' | 'top' = 'front', o: ToonOpts = {}) {
  const m = add(parent, plane(w, h), toon('#ffffff', { map, mid: 0.94, ...o }), x, y, z, false);
  if (face === 'top') m.rotation.x = -Math.PI / 2;
  return m;
}

export function roundRect(w: number, h: number, r: number, into: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  into.moveTo(x + r, y); into.lineTo(x + w - r, y); into.quadraticCurveTo(x + w, y, x + w, y + r);
  into.lineTo(x + w, y + h - r); into.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  into.lineTo(x + r, y + h); into.quadraticCurveTo(x, y + h, x, y + h - r);
  into.lineTo(x, y + r); into.quadraticCurveTo(x, y, x + r, y);
  return into;
}

const svg = new SVGLoader();
export const glyphWidth = (ch: string) => (glyphs as Record<string, { w: number }>)[ch].w;
/** One extruded letter, sitting on y = 0 and centred on x. Group 0 is the face, group 1 the sides. */
export function letterGeo(ch: string, size: number, depth: number) {
  const g = (glyphs as Record<string, { d: string; w: number }>)[ch];
  const shapes = svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`).paths.flatMap((p) => p.toShapes());
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: depth / size, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1, curveSegments: 6 });
  geo.translate(-g.w / 2, 0, 0);
  geo.scale(size, -size, size); // font outlines are y-down
  for (const name of ['position', 'normal', 'uv']) { // mirroring turned the triangles inside out; turn them back
    const a = geo.attributes[name] as THREE.BufferAttribute, k = a.itemSize;
    for (let i = 0; i < a.count; i += 3) for (let c = 0; c < k; c++) { const t = a.array[(i + 1) * k + c]; a.array[(i + 1) * k + c] = a.array[(i + 2) * k + c]; a.array[(i + 2) * k + c] = t; }
  }
  return geo;
}

// ------------------------------------------------------------- props
export interface Prop {
  id: string;
  /** Name for the tag and for screen readers. */
  name: string;
  /** The program this object opens, if any. */
  app?: string;
  /** Outer group: placement and the pop-in. */
  root: THREE.Group;
  /** Inner group: everything that bounces. */
  in: THREE.Group;
  /** Where the tag points, relative to root. */
  at: THREE.Vector3;
  poke: (hit: THREE.Object3D | null, at?: THREE.Vector3) => string | void;
  tick?: (t: number) => void;
  beat?: (n: number) => void;
}

export function makeProp(id: string, name: string, x: number, y: number, z: number, ry = 0, o: Partial<Pick<Prop, 'app' | 'tick' | 'beat' | 'poke'>> & { top?: number } = {}): Prop {
  const root = new THREE.Group(), inner = new THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = ry;
  root.add(inner);
  const p: Prop = { id, name, root, in: inner, at: new THREE.Vector3(0, o.top ?? 0.6, 0), app: o.app, tick: o.tick, beat: o.beat, poke: o.poke ?? (() => {}) };
  root.userData.prop = p;
  return p;
}
