// Helpers for writing a level. A level is data (`Floor` in game/types.ts): its chambers are built by `chamber`, its
// trial by `trial`, and levels/index.ts adds the side rooms. The commands a script can name, and what each takes, are
// `CommandArgs`; the kinds an obstacle comes in are the engine's (`ObstacleKind`).
import type { ObstacleKind } from '../engine/types.ts';
import type { Chamber, Demo, Task } from './types.ts';

export interface ChamberSpec {
  id: string;
  title: string;
  skill: string;
  // the problem Thot shows, and what he says first
  demo: Demo;
  intro: string;
  explain: string;
  // the player's own tasks: a level of the chamber's skill, or a task of another
  doors?: readonly (number | Task)[];
  way?: readonly ObstacleKind[];
  dark?: boolean;
  numerals?: boolean;
}

export interface TrialSpec {
  id: string;
  title: string;
  explain: string;
  done: string;
  tasks: readonly Task[];
  way?: readonly ObstacleKind[];
}

const USUAL_DOORS = [0, 1, 1, 2];

// The usual chamber: review, check what is known, show, work one together, own doors, the gate, a few steps up.
// The lesson is skipped when the pretest has set `knows`.
export function chamber(spec: ChamberSpec): Chamber {
  const { id, title, skill, demo, intro, explain, doors = USUAL_DOORS, way, dark, numerals } = spec;
  const tasks = doors.map((door): Task => (typeof door == 'number' ? [skill, door] : door));

  return {
    id,
    title,
    skill,
    explain,
    dark,
    numerals,
    script: [
      ['memory'],
      ['pretest', { skill }],
      ['show', { problem: demo, intro, unless: 'knows' }],
      ['guide', { skill, unless: 'knows' }],
      ['doors', { tasks, way }],
      ['gate'],
      ['climb'],
    ],
  };
}

// A trial teaches nothing new: mixed doors only, and then the stairs to the next floor. `done` heads its end card.
export function trial({ id, title, explain, done, tasks, way }: TrialSpec): Chamber {
  return {
    id,
    title,
    explain,
    done,
    script: [['memory'], ['doors', { tasks, way }], ['gate'], ['ascend']],
  };
}
