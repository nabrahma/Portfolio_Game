// Shared animation moves. Everything lifts, turns and settles. Nothing bounces.
import { gsap } from 'gsap';
import type * as THREE from 'three';
import type { Prop } from './kit';

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shadows only redraw while something moves. Anything that moves says so. */
export const motion = { until: 0 };
export const stir = (secs = 2) => { motion.until = Math.max(motion.until, performance.now() + secs * 1000); };

/** How an object talks when it has something to say later than the click. The room fills these in. */
export const voice = { say: (_text: string, _from: THREE.Object3D) => {}, toast: (_title: string, _text: string) => {} };

/** Pick it up, turn it over, put it back. */
export function lift(p: Prop | THREE.Object3D, h = 0.35, turn = 0) {
  const o = 'in' in p ? p.in : p;
  stir(1.8);
  gsap.killTweensOf([o.position, o.rotation]);
  gsap.timeline().to(o.position, { y: h, duration: 0.5, ease: 'power3.out' }).to(o.rotation, { y: turn, duration: 0.9, ease: 'power2.inOut' }, 0).to(o.position, { y: 0, duration: 0.6, ease: 'power3.inOut' }, 0.55).set(o.rotation, { y: 0 });
}
export function sway(o: THREE.Object3D, amt = 0.1, axis: 'x' | 'y' | 'z' = 'z') {
  stir(2.2);
  gsap.killTweensOf(o.rotation, axis);
  gsap.to(o.rotation, { keyframes: { [axis]: [0, amt, -amt * 0.6, amt * 0.3, 0] }, duration: 1.9, ease: 'sine.inOut' });
}
/** What an object does while the pointer is on it. */
export function rise(p: Prop, up: boolean) {
  if (calm) return;
  stir(0.7);
  gsap.to(p.root.scale, { x: up ? 1.035 : 1, y: up ? 1.035 : 1, z: up ? 1.035 : 1, duration: 0.5, ease: 'power3.out', overwrite: true });
}
