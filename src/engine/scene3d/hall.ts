import type { Plan } from '../types.ts';
import { standColumns } from './columns.ts';
import { strewGrit } from './grit.ts';
import { hangSconces, lightSigns } from './lights.ts';
import { abyssOf, raiseObstacles } from './obstacles/index.ts';
import type { Placed } from './obstacles/types.ts';
import { digPit } from './pits.ts';
import { raiseShell } from './shell.ts';
import type { Site } from './site.ts';
import { raiseStairs } from './stairs.ts';
import { carveThot } from './thot.ts';
import { holdTorch } from './torch.ts';

/**
 * Everything that stands in the passage, from the plan. Each part adds what must follow the game's state to
 * `site.live`. Returns the blocks as they stand.
 */
export function raiseHall(site: Site, laid: Plan): Placed[] {
  const { doors, gate, flight } = laid;
  const blocks = [...doors, gate];

  raiseShell(site, laid);
  for (const d of doors) if (d.pit) digPit(site, d.pit, abyssOf(d));
  standColumns(site, laid);
  hangSconces(site, blocks);
  carveThot(site);

  const puff = strewGrit(site);
  const placed = raiseObstacles({ ...site, puff }, blocks);
  lightSigns(site, placed, gate);

  raiseStairs(site, flight);
  holdTorch(site);
  return placed;
}
