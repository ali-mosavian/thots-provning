import type { ObstacleRule } from './types.ts';

export const scroll: ObstacleRule = {
  meet: 'En papyrus hänger för gången, full av tecken. Räkna, så rullas den upp.',
  opened: 'Papyrusen rullas upp.',

  async open({ clock, audio }, d) {
    audio.sfx.sand(1.5);
    await clock.tween(d, 'o', 1, 1500);
    audio.sfx.thud();
  },
};
