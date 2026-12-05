// A bot that plays like a child who knows the answers: it reads what the selected box expects and presses that key.
import type { Thot } from '../../src/debug.ts';
import type { Problem } from '../../src/math/types.ts';
import { find as findIn } from '../../src/ui/dom.ts';
import type { FrameWindow } from './frame.ts';

const MOVE_SECONDS = 0.4;
const MOVES = 1500;
const BREATH_EVERY = 8;
const MAP_ROWS = 12;

export interface UntilOptions {
  // how many moves to give up after
  max?: number;
  // asked before every move: is this one answered wrongly?
  wrong?: () => boolean;
  // runs after every move
  each?: () => void;
}

export interface Bot {
  win: FrameWindow;
  thot: Thot;
  // an element the driver cannot go on without
  find<E extends Element = HTMLElement>(selector: string): E;
  // one that may not be there
  seek<E extends Element = HTMLElement>(selector: string): E | null;
  key(k: string): void;
  real(ms: number): Promise<void>;
  solving(): boolean;
  // the task on the tablet
  problem(): Problem;
  // the digit the selected box expects
  want(): string;
  atDoor(n: number): boolean;
  onCard(): boolean;
  wallUp(): boolean;
  // the button of a room, a floor or a page on the map
  entry(arg: string): HTMLButtonElement;
  open(arg: string): void;
  // the same with keys only
  pick(arg: string): void;
  act(wrong?: boolean): void;
  // Plays on until `ok`; says whether it came to that.
  until(ok: () => unknown, options?: UntilOptions): Promise<boolean>;
  home(): Promise<void>;
}

export function createBot(win: FrameWindow): Bot {
  const thot = win.__thot;
  const doc = win.document;

  const find = <E extends Element = HTMLElement>(selector: string): E => findIn<E>(doc, selector);
  const seek = <E extends Element = HTMLElement>(selector: string): E | null =>
    doc.querySelector<E>(selector);

  const real = (ms: number): Promise<void> => new Promise(resume => win.setTimeout(resume, ms));

  // stepping only awaits microtasks, so the page gets a real pause now and then or the browser kills it as hung
  const breathe = (): Promise<void> =>
    new Promise(resume => {
      const channel = new win.MessageChannel();
      channel.port1.onmessage = () => resume();
      channel.port2.postMessage(0);
    });

  function key(k: string): void {
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }

  const solving = (): boolean => thot.screen.solving && !!thot.slab.sel;

  function problem(): Problem {
    if (!thot.slab.problem) throw new Error('no task stands on the tablet');
    return thot.slab.problem;
  }

  const want = (): string => problem().exp[thot.slab.sel ?? ''];
  const atDoor = (n: number): boolean => solving() && thot.ctx.run.door == n;
  const onCard = (): boolean => !find('#end').hidden;
  const wallUp = (): boolean => !thot.screen.wall.hidden;

  const entry = (arg: string): HTMLButtonElement => find<HTMLButtonElement>(`#map [data-arg=${arg}]`);
  const open = (arg: string): void => entry(arg).click();

  function pick(arg: string): void {
    for (let i = 0; i < MAP_ROWS && find('#map .on').dataset.arg != arg; i++) key('ArrowDown');
    key('Enter');
  }

  // one move: answer the selected box (wrongly if asked), otherwise press on
  function act(wrong?: boolean): void {
    if (solving()) key(wrong ? String((+want() + 1) % 10) : want());
    else if (!thot.map.open) key(' ');
  }

  async function until(ok: () => unknown, options: UntilOptions = {}): Promise<boolean> {
    const max = options.max ?? MOVES;

    for (let i = 0; i < max && !ok(); i++) {
      act(options.wrong?.());
      await thot.step(MOVE_SECONDS);
      options.each?.();
      if (i % BREATH_EVERY == BREATH_EVERY - 1) await breathe();
    }
    return !!ok();
  }

  // most tests play floor 2: a new player meets the pyramid first and chooses it there
  async function home(): Promise<void> {
    await until(() => thot.map.open);
    if (!seek('#map ol.floors')) return;

    open('v2');
    await thot.step(0.3);
  }

  return {
    win,
    thot,
    find,
    seek,
    key,
    real,
    solving,
    problem,
    want,
    atDoor,
    onCard,
    wallUp,
    entry,
    open,
    pick,
    act,
    until,
    home,
  };
}
