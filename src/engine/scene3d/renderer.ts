// The picture of the world: through the bleeding passes where the machine has them, else straight to screen.
import type * as THREE from 'three';
import { bleedingPasses } from './grade.ts';
import { T } from './three.ts';

/** The stage in CSS pixels, and device pixels to each. */
export interface Port {
  W: number;
  H: number;
  DPR: number;
}

export interface Renderer {
  resize(port: Port): void;
  /** Whether light bleeds on such a stage. A narrow one is a phone: no bleeding light, no shadows. */
  bleeds(wide: boolean): boolean;
  /** Takes a newly raised world to draw. */
  show(world: THREE.Scene, wide: boolean): void;
  render(t: number): void;
}

export function createRenderer(canvas: HTMLCanvasElement, camera: THREE.PerspectiveCamera): Renderer {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const passes = bleedingPasses(renderer, camera);
  let world: THREE.Scene | null = null;
  let bloom = false;
  const bleeds = (wide: boolean) => !!passes && wide;

  return {
    resize({ W, H, DPR }) {
      renderer.setPixelRatio(DPR);
      renderer.setSize(W, H, false);
      passes?.composer.setPixelRatio(DPR);
      passes?.composer.setSize(W, H);
    },

    bleeds,
    show(raised, wide) {
      world = raised;
      bloom = bleeds(wide);
      if (passes) passes.drawn.scene = raised;
      renderer.toneMapping = bloom ? T.NoToneMapping : T.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = wide;
    },

    render(t) {
      if (!world) return;
      if (passes && bloom) {
        passes.grade.uniforms.time.value = t;
        passes.composer.render();
      } else {
        renderer.render(world, camera);
      }
    },
  };
}
