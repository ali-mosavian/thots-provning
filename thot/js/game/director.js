// Runs a chamber script: a list of [command, arguments]. The director knows no command by name;
// commands register themselves, so a new kind of step never changes this file.
const COMMANDS = new Map();

export const command = (name, run) => COMMANDS.set(name, run);
export const knows = name => COMMANDS.has(name);

export async function runScript(script, ctx) {
  for (const [name, arg = {}] of script) {
    const run = COMMANDS.get(name);
    if (!run) throw new Error(`Okänt kommando i banan: ${name}`);
    if (arg.unless && ctx.flags[arg.unless]) continue;
    await run(ctx, arg);
  }
}

// A room left half way is taken up at the obstacle reached: what came before its obstacles is not played again.
export function resumed(script, door) {
  return script.slice(script.findIndex(([name]) => name == 'doors'))
    .map(([name, arg]) => name == 'doors' ? [name, { ...arg, tasks: arg.tasks.slice(door), way: arg.way?.slice(door), from: door }] : [name, arg]);
}

// The corridor is built before the script runs, so the script must say what stands in it: one obstacle for every task,
// a plain door where `way` names none.
export const wayOf = script => script.flatMap(([name, arg]) => name == 'doors' ? arg.tasks.map((_, i) => arg.way?.[i] ?? 'door') : []);
