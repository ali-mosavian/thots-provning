import { createScene as createFlat } from '../engine/scene.ts';
import type { Scene, SceneParts } from '../engine/types.ts';

// Flat, unless the address asks for three dimensions and this device can draw them; the flat scene needs nothing.
// The scene in depth is fetched only when it is asked for.
export async function chooseScene(parts: SceneParts, deep: boolean): Promise<Scene> {
  if (deep) {
    try {
      const { createScene: createDeep } = await import('../engine/scene3d.ts');
      return Object.assign(createDeep(parts), { kind: '3d' as const });
    } catch (e) {
      console.warn('3D-scenen startade inte, visar 2D.', e);
    }
  }
  return Object.assign(createFlat(parts), { kind: '2d' as const });
}
