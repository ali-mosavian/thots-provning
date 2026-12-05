import { rnd, any, quiz, sp } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// Mätrepet: find the size of a step before reading the arrow. The rope has n steps from `from`,
// the arrow stands at step `at`; `bare` asks for the number alone.
export function mkLine(from: number, step: number, n: number, at: number, bare?: boolean): Problem {
  const to = from + n * step;
  const v = from + at * step;
  const span = `Från ${sp(from)} till ${sp(to)} är det ${sp(to - from)}`;
  const reckoned = `${sp(from)} + ${at} · ${sp(step)}`;

  return quiz({
    text: 'Mätrepet',
    story: 'Vilket tal pekar pilen på?',
    lines: [{ pic: { kind: 'rope', from, step, n, at } }],
    ans: v,
    result: `Pilen pekar på ${sp(v)}`,
    fields: [
      !bare && {
        before: 'Ett steg är',
        v: step,
        say: `Jag tar reda på stegets storlek först. ${span}, delat i ${n} steg: ett steg är ${sp(step)}.`,
        ask: `${span}, delat i ${n} lika steg. Hur stort är ett steg?`,
        hint: `${sp(to - from)} / ${n} = ${sp(step)}.`,
        wrong: { 1: 'Titta på talen vid repets ändar. Här är ett steg mer än 1.' },
      },
      {
        before: 'Pilen pekar på',
        v,
        say: `Pilen står ${at} steg från ${sp(from)}: ${reckoned} = ${sp(v)}.`,
        ask: bare
          ? `Ta reda på stegets storlek först: från ${sp(from)} till ${sp(to)} är det ${n} steg.`
          : `Pilen står ${at} steg från ${sp(from)}. Vilket tal är det?`,
        hint: `Ett steg är ${sp(step)}. ${reckoned} = ${sp(v)}.`,
        wrong: { [from + at]: `Du räknade varje steg som 1. Här är ett steg ${sp(step)}: ${reckoned}.` },
      },
    ],
  });
}

const rope = (steps: number[], bare?: boolean) => (): Problem => {
  const step = any(steps);
  const n = any([4, 5, 10]);
  return mkLine(step * n * rnd(0, 4), step, n, rnd(1, n - 1), bare);
};

export const line: Method = {
  id: 'line',
  make: mkLine,
  levels: [rope([2, 5, 10]), rope([20, 25, 50], true), rope([100, 200, 250, 500], true)],
};
