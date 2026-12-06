// The look: flat pop colours, three hard tones, black cast shadows. Plus the small modelling kit every prop is built from.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import glyphs from './glyphs.json';

// Colours are poster inks, not light. Skip all colour conversion so a hex on screen is the hex in code.
THREE.ColorManagement.enabled = false;

export const C = {
  ink: '#120e10', coal: '#2b272b', slate: '#57525a', grey: '#8d8892', silver: '#c9c5c4', white: '#fff8e6', cream: '#f0dfbb', tan: '#d3b98a',
  red: '#f4281d', crimson: '#b8131f', pink: '#ff6fae', hot: '#f5337f', yellow: '#ffb703', gold: '#ffd23f', orange: '#ff7a14',
  green: '#35ad1c', lime: '#8fe03a', forest: '#0b6b34', cyan: '#00a6cf', sky: '#53c3ea', blue: '#1443d1', navy: '#0a1f7a', violet: '#6a3fd0', plum: '#4b1468', teal: '#12a594',
};

export const LIGHT = new THREE.Vector3(-7, 13, 8);

const VERT = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vN, vV; varying vec2 vUv2;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vN = transformedNormal; vV = -mvPosition.xyz; vUv2 = uv;
}`;

const FRAG = /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 color, midT, darkT; uniform sampler2D map; uniform float useMap, gloss, glow; uniform vec4 uvT;
varying vec3 vN, vV; varying vec2 vUv2;
void main() {
  vec4 tex = useMap > .5 ? texture2D(map, vUv2 * uvT.xy + uvT.zw) : vec4(1.);
  if (tex.a < .5) discard;
  vec3 base = color * tex.rgb;
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
  vec3 L = directionalLights[0].direction;
  float d = dot(n, L), aa = fwidth(d) + .004;
  float lit = smoothstep(.56 - aa, .56 + aa, d), mid = smoothstep(.05 - aa, .05 + aa, d);
  vec3 c = mix(base * darkT, mix(base * midT, base, lit), mid);
  float s = smoothstep(.3, .7, getShadowMask());
  c = mix(c, mix(base * vec3(.055, .03, .06), c, s), mid);        // cast shadow: ink black
  vec3 h = normalize(L + normalize(vV));
  float sp = pow(max(dot(n, h), 0.), 48.);
  c = mix(c, vec3(1., .985, .93), gloss * smoothstep(.55, .62, sp) * s);
  gl_FragColor = vec4(mix(c, base, glow), 1.);
}`;

export interface ToonOpts { map?: THREE.Texture; mid?: number; dark?: number; gloss?: number; glow?: number; side?: THREE.Side; repeat?: [number, number] }
const cache = new Map<string, THREE.ShaderMaterial>();

export function toon(color: string, o: ToonOpts = {}) {
  const key = o.map ? '' : `${color}|${o.mid}|${o.dark}|${o.gloss}|${o.glow}|${o.side}`;
  if (key && cache.has(key)) return cache.get(key)!;
  const mid = o.mid ?? 0.86, dark = o.dark ?? 0.42;
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true, side: o.side ?? THREE.FrontSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
      color: { value: new THREE.Color(color) }, map: { value: null }, useMap: { value: o.map ? 1 : 0 }, gloss: { value: o.gloss ?? 0 }, glow: { value: o.glow ?? 0 },
      // Shade drifts towards violet, the way print does.
      midT: { value: new THREE.Vector3(mid, mid * 0.95, mid * 0.98) }, darkT: { value: new THREE.Vector3(dark, dark * 0.72, dark * 0.95) },
      uvT: { value: new THREE.Vector4(o.repeat?.[0] ?? 1, o.repeat?.[1] ?? 1, 0, 0) },
    }]),
  });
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
  poke: (hit: THREE.Object3D | null) => string | void;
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
