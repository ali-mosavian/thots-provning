// One visit: the title, then the pyramid or the place last left, then one room at a time from the map of its floor.
import type { Audio, Clock, Scene } from '../engine/types.ts';
import { newRun, relight, type Game, type Playable } from '../game/context.ts';
import { resumed, runScript, wayOf } from '../game/director.ts';
import type { Scope } from '../game/scope.ts';
import type { Chamber, Facts, Level, Progress, Stars } from '../game/types.ts';
import { stars } from '../ui/screen.ts';
import type { MapView, Screen, VaultView, Wall } from '../ui/types.ts';

export interface VisitParts {
  stage: Pick<HTMLElement, 'dataset'>;
  clock: Pick<Clock, 'tween' | 'clear'>;
  scene: Scene;
  audio: Audio;
  screen: Screen;
  wall: Pick<Wall, 'hide'>;
  vault: Pick<VaultView, 'hide'>;
  map: MapView;
  progress: Progress;
  facts: Pick<Facts, 'counts'>;
  game: Game;
  scope: Pick<Scope, 'drop'>;
  levels: readonly Level[];
  // every room of a floor that can be entered
  rooms(level: Level): Chamber[];
  // a scene to watch on its own before anything else
  peek?: Playable;
}

export interface VisitFlow {
  // The floor stood on: the one last chosen, and before any choice the chapter the class is working with.
  floor(): Level;
  // Builds that floor behind the title. The scene cannot be measured or drawn before.
  open(): void;
  // Waits at the title for the first touch, then goes on for as long as the page is open: its promise settles once
  // the player first stands at a map.
  start(): Promise<void>;
  // Leaves the room being played for the map.
  abandon(): void;
}

type View = 'map' | 'floors';

const TORCHES = 3;
const LIGHT_MS = 1700; // the torch catching at the title

// what the end card says under one star, and under two
const NEXT_STAR = [
  'Fyra av fem rätt direkt ger två stjärnor.',
  'Den tredje stjärnan får du när du kan det här en annan dag.',
];

const starsWon = (n: Stars): string => (n ? `${stars(n)}<small>${NEXT_STAR[n - 1] ?? ''}</small>` : '');

export function createVisit(parts: VisitParts): VisitFlow {
  const { stage, clock, scene, audio, screen, wall, vault, map, progress, facts, game, scope } = parts;
  const { levels, rooms, peek } = parts;

  const floor = (): Level => levels.find(level => level.id == progress.floor) ?? levels[1];
  const above = (level: Level): Level | undefined => levels[levels.indexOf(level) + 1];

  // every floor has its own light
  function stand(level: Level): void {
    stage.dataset.floor = level.id;
    scene.build([], { hall: level.look });
  }

  async function play(room: Playable): Promise<void> {
    // a chamber left half way within the day goes on from the obstacle reached
    const at = room.id ? progress.left(room.id) : null;
    const script = at ? resumed(room.script, at.door) : room.script;
    const level = floor();
    const up = above(level);

    game.chamber = room;
    game.flags = {};
    game.run = newRun(at?.clean, at?.total);
    game.above = up;
    if (room.id) progress.here = room.id;

    scene.build(wayOf(script), { dark: room.dark, hall: level.look, above: up?.look });
    audio.hush(!!room.dark);
    room.ready?.(scene);
    relight(game);
    screen.key(false);
    screen.place(room.title);
    screen.back(true);

    await runScript(script, game);

    if (room.id) progress.here = null;
    audio.hush(false);
    screen.say('');
    screen.back(false);

    // past a floor's trial the stairs lead up
    const won = room == level.trial ? up : undefined;
    const lure = won ? ` Där uppe väntar ${won.hall}. ${won.lure}` : '';
    const head = room.done ?? 'Kammaren är klar';
    screen.card(head, room.explain + lure, 'Till kartan', starsWon(progress.stars(room)));
    await game.next(true);

    if (won) progress.floor = won.id;
    screen.reset();
    game.chamber = null;
  }

  async function hub(view: View = 'map'): Promise<never> {
    for (;;) {
      const level = floor();
      // the map is always met at the foot of the floor
      stand(level);
      screen.back(false);
      screen.place(level.name);

      if (view == 'floors') {
        const to = await map.floors(levels, progress, level.id);
        if (to == 'report') await map.report(levels, progress);
        else {
          progress.floor = to;
          view = 'map';
        }
        continue;
      }

      const { gold, total, due } = facts.counts();
      const notes = { vault: due ? `${due} väntar` : `${gold} av ${total}` };
      const id = await map.choose(level, progress, notes, above(level));

      if (id == 'floors') view = 'floors';
      else {
        const room = rooms(level).find(room => room.id == id);
        if (room) await play(room);
      }
    }
  }

  return {
    floor,

    open() {
      stand(floor());
    },

    async start() {
      screen.torches(TORCHES);
      screen.gold(progress.gold);
      screen.place(floor().name);

      await game.next(true);
      audio.unlock();
      audio.sfx.ignite();
      screen.title(false);
      await clock.tween(scene.torch, 'lit', 1, LIGHT_MS);

      // a player who closed the game inside a room is back in it; a new player first meets the pyramid, any other
      // the floor last stood on
      const room = peek ?? rooms(floor()).find(room => room.id == progress.here);
      if (room) await play(room);
      void hub(progress.isNew ? 'floors' : 'map');
    },

    // Leaving a chamber drops its listeners and timers; whatever was waiting on them never continues.
    abandon() {
      if (!game.chamber) return;

      scope.drop();
      clock.clear();
      screen.reset();
      wall.hide();
      vault.hide();
      audio.music('calm');
      audio.hush(false);

      game.chamber = null;
      progress.here = null;
      void hub();
    },
  };
}
