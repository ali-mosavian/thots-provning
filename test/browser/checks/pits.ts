import type { Obstacle } from '../../../src/engine/types.ts';
import type { Stance } from '../../../src/engine/scene3d/obstacles/types.ts';
import type { Check } from './types.ts';

// seen in the scene itself: the face the signs are carved in must not lie beyond the obstacle's own pit
export const reach: Check = (bot, id, fails) => {
  // only the scene in depth says where a block's face stands, and `Scene` does not tell the two apart
  const doors = bot.thot.scene.doors as readonly (Obstacle & Partial<Stance>)[];

  for (const door of doors) {
    if (door.pit && door.face !== undefined && door.face > door.pit.from) {
      const message = `${id}: the signs of the ${door.kind} are across its pit`;
      if (!fails.includes(message)) fails.push(message);
    }
  }
};
