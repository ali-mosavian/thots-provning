// For tests and the console: the parts of the running game, and a way to step time without the display.
import type { MUSIC } from './engine/audio.ts';
import type { Audio, Bus, Clock, Scene } from './engine/types.ts';
import type { Game } from './game/context.ts';
import type { Facts, Level, Progress } from './game/types.ts';
import type { Board, MapView, Screen, VaultView, Wall } from './ui/types.ts';

export interface Thot {
  clock: Clock;
  scene: Scene;
  bus: Bus;
  audio: Audio;
  screen: Screen;
  slab: Board;
  wall: Wall;
  map: MapView;
  vault: VaultView;
  progress: Progress;
  facts: Facts;
  ctx: Game;
  LEVELS: readonly Level[];
  // the floor stood on
  readonly level: Level;
  MUSIC: typeof MUSIC;
  // Runs the game `seconds` on without drawing it.
  step(seconds: number): Promise<void>;
}

declare global {
  interface Window {
    __thot: Thot;
  }
}

const FPS = 30;
const TURNS = 6; // what a frame set going is given this many turns to go on before the next

export function createDebug(
  parts: Omit<Thot, 'level' | 'step'>,
  level: () => Level,
  tick: (dt: number) => void,
): Thot {
  return {
    ...parts,

    get level() {
      return level();
    },

    async step(seconds) {
      for (let i = 0; i < seconds * FPS; i++) {
        tick(1 / FPS);
        for (let turn = 0; turn < TURNS; turn++) await null;
      }
    },
  };
}
