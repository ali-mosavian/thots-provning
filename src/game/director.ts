// Runs a chamber script: a list of [command, arguments]. The director knows no command by name;
// commands register themselves, so a new kind of step never changes this file.
import type { ObstacleKind } from '../engine/types.ts';
import type { CommandHandler, CommandName, Flags, Script, ScriptStep } from './types.ts';

// The registry is one for every context and every command, so a handler is kept without its types.
// `command` checks them on the way in, and `runScript` hands each handler the step it was registered for.
type AnyHandler = (ctx: never, args: never) => unknown;

const COMMANDS = new Map<string, AnyHandler>();

// The context is the caller's own: `command('gate', async (ctx: Game) => …)`.
export function command<K extends CommandName, C>(name: K, run: CommandHandler<C, K>): void {
  COMMANDS.set(name, run);
}

export const knows = (name: string): boolean => COMMANDS.has(name);

export async function runScript<C extends { flags: Flags }>(script: Script, ctx: C): Promise<void> {
  for (const [name, args = {}] of script) {
    const run = COMMANDS.get(name) as ((ctx: C, args: object) => unknown) | undefined;
    if (!run) throw new Error(`Okänt kommando i banan: ${name}`);

    if (args.unless && ctx.flags[args.unless]) continue;
    await run(ctx, args);
  }
}

const isDoors = (step: ScriptStep): step is Extract<ScriptStep, readonly ['doors', ...unknown[]]> =>
  step[0] == 'doors';

// A room left half way is taken up at the obstacle reached: what came before its obstacles is not played again.
export function resumed(script: Script, door: number): Script {
  const fromDoors = script.slice(script.findIndex(isDoors));

  return fromDoors.map((step): ScriptStep => {
    if (!isDoors(step)) return step;

    const [name, args] = step;
    return [name, { ...args, tasks: args.tasks.slice(door), way: args.way?.slice(door), from: door }];
  });
}

// The corridor is built before the script runs, so the script must say what stands in it: one obstacle for
// every task, a plain door where `way` names none.
export function wayOf(script: Script): ObstacleKind[] {
  return script.filter(isDoors).flatMap(([, { tasks, way }]) => tasks.map((_, i) => way?.[i] ?? 'door'));
}
