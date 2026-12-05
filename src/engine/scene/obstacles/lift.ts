import type { ObstacleDef } from './types.ts';

// A platform in a shaft, sunk by the sand poured into its bin. The shaft draws it: lifts named one after another
// share one shaft and one platform.
export const lift: ObstacleDef = {
  lift: true,
  flat: true,
};
