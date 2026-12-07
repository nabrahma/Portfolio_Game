// The finishing pass: hand-drawn ink lines, worn highlights, print grain, a soft vignette, and the room lights.
import * as THREE from 'three';

const FRAG = /* glsl */ `
precision highp float;
// Without this, phones read depth at low precision and every rounding step becomes a black line across the room.
precision highp sampler2D;
uniform sampler2D tC, tD, tN; uniform vec2 px; uniform float lit, time, near, far, grain;
in vec2 uv; out vec4 o;
float iz(vec2 p) { return (far - texture(tD, p).r * (far - near)) / (near * far); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec4 soft(vec2 p) { return texture(tN, p / 128.); }
// On any flat surface 1/z changes evenly across the screen. Where it doesn't, there is an edge.
float edge(vec2 p, vec2 s, float m) { return (abs(iz(p + vec2(s.x, 0.)) + iz(p - vec2(s.x, 0.)) - 2. * m) + abs(iz(p + vec2(0., s.y)) + iz(p - vec2(0., s.y)) - 2. * m)) / m; }
void main() {
  // A hand never draws a perfectly straight line.
  vec2 cell = gl_FragCoord.xy * .022, hand;
  vec4 wob = soft(cell);
  hand = uv + (wob.xy - .5) * px * 2.2;
  float press = .7 + .65 * wob.z;
  vec4 c = texture(tC, uv);
  float solid = step(.5, c.a);
  float zh = iz(hand), crease = smoothstep(.0022, .0075, edge(hand, px * press, zh)), outline = smoothstep(.05, .1, edge(hand, px * 1.9 * press, zh));
  float line = max(crease, outline) * solid;
  // A worn highlight just inside the edges that face the lamp.
  vec2 in_ = vec2(-px.x, px.y) * 2.6;
  float worn = smoothstep(.42, .62, soft(cell * 2.2 + 31.).w) * (1. - line) * solid, rim = 0.;
  if (worn > .02) rim = worn * smoothstep(.006, .016, edge(hand + in_, px, iz(hand + in_))) * step(iz(uv + in_ * 1.6), iz(uv) * 1.002);
  float lum = dot(c.rgb, vec3(.3, .6, .1));
  c.rgb += rim * .2 * smoothstep(.02, .14, lum);
  c.rgb *= 1. - line * .92;
  // Print grain: heaviest in the middle greys, like cheap ink on rough paper.
  vec2 g = floor(gl_FragCoord.xy / grain);
  float n = hash(g + floor(time * 8.) * 17.) - .5, rough = soft(g * .5).x - .5;
  c.rgb += (n * .075 + rough * .05) * (.45 + lum * (1. - lum) * 2.6) * c.a;
  c.rgb *= 1. - step(.9972, hash(g + 311.)) * .5 * c.a * step(.12, lum);
  vec2 v = uv - .5;
  c.rgb *= 1. - .42 * smoothstep(.12, .62, dot(v, v) * 1.25);
  c.rgb *= mix(vec3(.035), vec3(1.), lit);
  o = c;
}`;
const VERT = /* glsl */ `out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

export function createInk(renderer: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, samples = 4) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  rt.texture.colorSpace = THREE.NoColorSpace;
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, tN: { value: null }, px: { value: new THREE.Vector2() }, lit: { value: 1 }, grain: { value: 1 }, time: { value: 0 }, near: { value: cam.near }, far: { value: cam.far } },
  });
  // Four sheets of random numbers, blurred by the sampler into soft blotches.
  const noise = new THREE.DataTexture(Uint8Array.from({ length: 128 * 128 * 4 }, () => Math.random() * 256), 128, 128);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.magFilter = noise.minFilter = THREE.LinearFilter;
  noise.needsUpdate = true;
  mat.uniforms.tN.value = noise;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  const quad = new THREE.Mesh(geo, mat), scene = new THREE.Scene(), flat = new THREE.Camera(), size = new THREE.Vector2();
  quad.frustumCulled = false;
  scene.add(quad);
  return {
    uniforms: mat.uniforms,
    resize() {
      renderer.getDrawingBufferSize(size);
      rt.setSize(size.x, size.y);
      const k = Math.max(1, renderer.getPixelRatio() * 0.8);
      mat.uniforms.px.value.set(k / size.x, k / size.y);
      mat.uniforms.grain.value = Math.max(1, renderer.getPixelRatio() * 0.75);
    },
    render(world: THREE.Scene, t: number) {
      mat.uniforms.time.value = t;
      renderer.setRenderTarget(rt);
      renderer.render(world, cam);
      renderer.setRenderTarget(null);
      renderer.render(scene, flat);
    },
  };
}
