// The game context: what every command is handed. It is built once, in main.ts; a command takes from it what it needs.
import type { Audio, Bus, Clock, Scene } from '../engine/types.ts';
import type { Board, Screen, VaultView, Wall } from '../ui/types.ts';
import type { Chamber, Facts, Flags, Level, Progress } from './types.ts';

const TORCHES = 3;
const DENSE_UNIT = 36; // the most a box of a sheet with many rows may measure

// How the room being played stands: the obstacle reached, the tasks right at the first try in a row, how much harder
// or easier the next task is for it, the torches left, and the tasks right at the first try of all met.
export interface Run {
  door: number;
  streak: number;
  bias: number;
  torches: number;
  clean: number;
  total: number;
}

// What is kept from the title until the page is closed.
export interface Visit {
  // the memory room has been met
  remembered?: boolean;
}

// What can be played: a room of a floor, or a scene watched on its own, which has no id and may set the stage first.
export interface Playable extends Omit<Chamber, 'id'> {
  id?: string;
  ready?(scene: Scene): void;
}

export interface Game {
  // the rules wait and move things, but never drive or stop time
  clock: Pick<Clock, 't' | 'tween' | 'wait'>;
  scene: Scene;
  audio: Pick<Audio, 'sfx' | 'music'>;
  screen: Screen;
  slab: Board;
  wall: Pick<Wall, 'board' | 'open' | 'close'>;
  vault: VaultView;
  progress: Progress;
  facts: Facts;

  visit: Visit;
  run: Run;
  flags: Flags;
  // null between rooms
  chamber: Playable | null;
  // the floor the stairs lead to, once a room has been entered
  above?: Level;

  // Hears an intent until the returned function is called, or the room is left.
  listen: Bus['on'];
  // Resolves at the player's next touch; `quiet` shows no hint of it.
  next(quiet?: boolean): Promise<void>;
  fitTablet(): void;
  loseTorch(): void;
  torchesOut(): boolean;
  blackout(): Promise<void>;
}

export type GameParts = Pick<
  Game,
  'clock' | 'scene' | 'audio' | 'screen' | 'slab' | 'wall' | 'vault' | 'progress' | 'facts' | 'listen'
>;

export const newRun = (clean = 0, total = 0): Run => ({
  door: 0,
  streak: 0,
  bias: 0,
  torches: TORCHES,
  clean,
  total,
});

function setTorches({ run, screen, scene }: Pick<Game, 'run' | 'screen' | 'scene'>, n: number): void {
  run.torches = Math.max(0, n);
  screen.torches(run.torches);
  scene.setTorches(run.torches);
}

export const relight = (game: Pick<Game, 'run' | 'screen' | 'scene'>): void => setTorches(game, TORCHES);

export function createGame(parts: GameParts): Game {
  const { clock, scene, audio, screen, slab } = parts;

  const game: Game = {
    ...parts,
    visit: {},
    run: newRun(),
    flags: {},
    chamber: null,

    next(quiet) {
      screen.hint(!quiet);

      return new Promise(done => {
        const stop = game.listen('advance', () => {
          stop();
          screen.hint(false);
          done();
        });
      });
    },

    fitTablet() {
      const room = screen.room();
      const layout = slab.problem?.layout;
      const dense = layout?.kind == 'grid' && layout.dense;

      slab.fit(dense ? Math.min(DENSE_UNIT, room.unit) : room.unit, room.w, room.h);
      scene.frameBeside(screen.slab.offsetWidth);
    },

    loseTorch() {
      setTorches(game, game.run.torches - 1);
      audio.sfx.out();
    },

    torchesOut: () => game.run.torches <= 0,

    // there is no game over: Thot relights the torches
    async blackout() {
      screen.say('Facklorna har slocknat. Thot tänder dem igen.');
      await clock.tween(scene.torch, 'lit', 0.1, 900);
      await clock.wait(1500);

      relight(game);
      audio.sfx.ignite();
      await clock.tween(scene.torch, 'lit', 1, 1200);
    },
  };

  return game;
}
