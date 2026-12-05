// The passes the picture goes through where light can bleed: the scene, the bloom, and the grade.
import type * as THREE from 'three';
import type { EffectComposer, RenderPass, ShaderPass } from './examples.ts';
import { T, bloomable } from './three.ts';

// The last pass: the film curve that brings bright light back into range, cool shadows against warm light, a
// darker rim, a little grain.
const GRADE = {
  uniforms: { tDiffuse: { value: null }, exposure: { value: 0.95 }, time: { value: 0 } },
  vertexShader:
    'varying vec2 vUv; ' +
    'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float exposure, time; varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb * exposure;
      c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c * vec3(.86, .97, 1.16), c * vec3(1.06, 1., .9), smoothstep(.03, .5, l));
      c = pow(c, vec3(1. / 2.2));
      vec2 q = vUv - .5; c *= 1. - .9 * dot(q, q);
      c += (fract(sin(dot(vUv + fract(time), vec2(12.9898, 78.233))) * 43758.5453) - .5) * .02;
      gl_FragColor = vec4(c, 1.);
    }`,
};

export interface Passes {
  composer: EffectComposer;
  /** the pass that draws the world */
  drawn: RenderPass;
  grade: ShaderPass;
}

/**
 * Light is kept unclipped until the last pass, so what is brighter than white can bleed. That needs a float
 * buffer: null where there is none, or the passes did not load.
 */
export function bleedingPasses(renderer: THREE.WebGLRenderer, camera: THREE.Camera): Passes | null {
  const floats = () => renderer.capabilities.isWebGL2 && renderer.extensions.get('EXT_color_buffer_float');
  if (!bloomable || !floats()) return null;

  const buffer = new T.WebGLMultisampleRenderTarget(4, 4, { type: T.HalfFloatType, format: T.RGBAFormat });
  const composer = new T.EffectComposer(renderer, buffer);
  const drawn = new T.RenderPass(new T.Scene(), camera);
  const grade = new T.ShaderPass(GRADE);

  composer.addPass(drawn);
  composer.addPass(new T.UnrealBloomPass(new T.Vector2(4, 4), 0.5, 0.55, 2.1));
  composer.addPass(grade);
  return { composer, drawn, grade };
}
