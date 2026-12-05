// three.js r128 is loaded by a script tag when the scene in depth is asked for, and is never bundled:
// everything here uses the global it leaves, with the types of @types/three.
import type * as THREE from 'three';
import type { Examples } from './examples.ts';

export type Three = typeof THREE & Examples;

declare global {
  interface Window {
    THREE: Three;
  }
}

const CORE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const EXTRAS = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
const BLOOM = [
  'shaders/CopyShader',
  'shaders/LuminosityHighPassShader',
  'postprocessing/RenderPass',
  'postprocessing/ShaderPass',
  'postprocessing/UnrealBloomPass',
];

const script = (src: string) =>
  new Promise<void>((ok, no) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => no(new Error(`${src} kunde inte laddas`));
    document.head.append(s);
  });

await script(CORE);
export const T = window.THREE;

// The passes that make light bleed. Without them the scene is drawn straight to the screen.
export const bloomable = await script(`${EXTRAS}postprocessing/EffectComposer.js`)
  .then(() => Promise.all(BLOOM.map(file => script(`${EXTRAS}${file}.js`))))
  .then(
    () => true,
    (e: unknown) => {
      console.warn('Utan ljusblödning.', e);
      return false;
    },
  );
