// The passes from three's examples hang off the THREE global in the examples/js builds. They are typed
// here, and only here, by the declarations @types/three ships for the module builds of the same passes.
// Nothing is loaded from those.
import type { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import type { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import type { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import type { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';

export type { EffectComposer, RenderPass, ShaderPass };

export interface Examples {
  EffectComposer: typeof EffectComposer;
  RenderPass: typeof RenderPass;
  ShaderPass: typeof ShaderPass;
  UnrealBloomPass: typeof UnrealBloomPass;
}
