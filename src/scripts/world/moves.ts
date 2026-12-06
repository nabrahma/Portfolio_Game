// Shared animation moves. Everything squashes, jumps and overshoots.
import { gsap } from 'gsap';
import * as THREE from 'three';
import type { Prop } from './kit';

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function hop(p: Prop | THREE.Object3D, h = 0.5, spin = 0) {
  const o = 'in' in p ? p.in : p;
  gsap.killTweensOf([o.position, o.scale, o.rotation]);
  o.scale.set(1, 1, 1);
  return gsap.timeline()
    .to(o.scale, { y: 0.78, x: 1.12, z: 1.12, duration: 0.08, ease: 'power2.out' })
    .to(o.position, { y: h, duration: 0.22, ease: 'power2.out' })
    .to(o.scale, { y: 1.12, x: 0.94, z: 0.94, duration: 0.16 }, '<')
    .to(o.rotation, { y: spin ? `+=${spin}` : 0, duration: 0.5, ease: 'power2.inOut' }, '<')
    .to(o.position, { y: 0, duration: 0.2, ease: 'power2.in' }, '>-0.28')
    .to(o.scale, { y: 0.84, x: 1.1, z: 1.1, duration: 0.07 })
    .to(o.scale, { y: 1, x: 1, z: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.35)' });
}

export function wobble(o: THREE.Object3D, amt = 0.18, axis: 'x' | 'y' | 'z' = 'z') {
  gsap.killTweensOf(o.rotation, axis);
  gsap.timeline().to(o.rotation, { [axis]: amt, duration: 0.09, ease: 'power2.out' }).to(o.rotation, { [axis]: 0, duration: 1.1, ease: 'elastic.out(1.3, 0.22)' });
}

/** What an object does when the pointer lands on it. */
export function perk(p: Prop) {
  if (calm || gsap.isTweening(p.in.scale)) return;
  gsap.timeline().to(p.in.scale, { x: 1.06, y: 1.1, z: 1.06, duration: 0.1 }).to(p.in.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.35)' });
}

// ------------------------------------------------------------- little solid shapes that fly out of things
const bits: { m: THREE.Mesh; v: THREE.Vector3; spin: THREE.Vector3; life: number; max: number; g: number }[] = [];
let pool: THREE.Group;
export const setPool = (g: THREE.Group) => { pool = g; };
export function spray(at: THREE.Vector3, geo: THREE.BufferGeometry, mats: THREE.Material[], n: number, o: { up?: number; out?: number; life?: number; g?: number; s?: [number, number] } = {}) {
  if (calm) return;
  for (let i = 0; i < n && bits.length < 160; i++) {
    const m = new THREE.Mesh(geo, pick(mats)), a = rnd(0, 6.28), r = rnd(0.2, 1) * (o.out ?? 2.4);
    m.position.copy(at);
    m.scale.setScalar(rnd(...(o.s ?? [0.6, 1.2])));
    m.userData.s = m.scale.x;
    m.castShadow = true;
    m.receiveShadow = true;
    pool.add(m);
    bits.push({ m, v: new THREE.Vector3(Math.cos(a) * r, rnd(0.6, 1) * (o.up ?? 5), Math.sin(a) * r), spin: new THREE.Vector3(rnd(-8, 8), rnd(-8, 8), 0), life: 0, max: rnd(0.7, 1) * (o.life ?? 1.4), g: o.g ?? 13 });
  }
}
export function tickBits(dt: number) {
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.life += dt;
    b.v.y -= b.g * dt;
    b.m.position.addScaledVector(b.v, dt);
    if (b.m.position.y < 0.1 && b.v.y < 0) { b.m.position.y = 0.1; b.v.y *= -0.5; b.v.x *= 0.7; b.v.z *= 0.7; }
    b.m.rotation.x += b.spin.x * dt; b.m.rotation.y += b.spin.y * dt;
    const k = b.life / b.max;
    if (k > 0.7) b.m.scale.setScalar(b.m.userData.s * Math.max(0.01, (1 - k) / 0.3));
    if (k >= 1) { pool.remove(b.m); bits.splice(i, 1); }
  }
}
