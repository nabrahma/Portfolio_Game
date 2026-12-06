// The finishing pass: ink lines along every edge, paper grain, a soft vignette, and the room lights.
import * as THREE from 'three';

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tC, tD; uniform vec2 px; uniform float lit, time, near, far;
in vec2 uv; out vec4 o;
float iz(vec2 p) { return (far - texture(tD, p).r * (far - near)) / (near * far); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec4 c = texture(tC, uv);
  // On any flat surface 1/z changes evenly across the screen. Where it doesn't, there is an edge.
  float m = iz(uv), e = abs(iz(uv + vec2(px.x, 0.)) + iz(uv - vec2(px.x, 0.)) - 2. * m) + abs(iz(uv + vec2(0., px.y)) + iz(uv - vec2(0., px.y)) - 2. * m);
  float line = smoothstep(.0022, .0075, e / m) * step(.5, c.a);
  c.rgb *= 1. - line * .88;
  c.rgb += (hash(gl_FragCoord.xy + floor(time * 10.) * 17.) - .5) * .05 * c.a;
  vec2 v = uv - .5;
  c.rgb *= 1. - .42 * smoothstep(.12, .62, dot(v, v) * 1.25);
  c.rgb *= mix(.035, 1., lit);
  o = c;
}`;
const VERT = /* glsl */ `out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

export function createInk(renderer: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  rt.texture.colorSpace = THREE.NoColorSpace;
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, px: { value: new THREE.Vector2() }, lit: { value: 1 }, time: { value: 0 }, near: { value: cam.near }, far: { value: cam.far } },
  });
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
