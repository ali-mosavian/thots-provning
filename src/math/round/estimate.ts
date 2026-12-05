import { rnd, any, pick, quiz, sp } from '../core.ts';
import { mkAdd } from '../add.ts';
import { mkSub } from '../sub.ts';
import { NAME, round } from './rounding.ts';
import type { Method, PlusMinus, Problem } from '../types.ts';

const EXACT_FIRST = 'Du räknade exakt först och avrundade svaret. Avrunda talen först, då går det i huvudet.';

// Överslagsräkning: round first, then count in the head. `exact` makes the task go on to the exact sum.
export function mkEstimate(a: number, b: number, op: PlusMinus, to: number, exact?: boolean): Problem {
  const plus = op == '+';
  const roundA = round(a, to);
  const roundB = round(b, to);
  const est = plus ? roundA + roundB : roundA - roundB;
  const real = plus ? a + b : a - b;
  const name = NAME[to];
  const task = `${sp(a)} ${op} ${sp(b)}`;
  const inHead = `${sp(roundA)} ${op} ${sp(roundB)}`;

  const p = quiz({
    text: task,
    story: `Gör ett överslag: ungefär hur mycket är ${task}? Avrunda till ${name} först.`,
    ans: est,
    result: `${task} är ungefär ${sp(est)}`,
    fields: [
      {
        v: roundA,
        say: `Jag avrundar först. ${sp(a)} är ungefär ${sp(roundA)}.`,
        ask: `Avrunda ${sp(a)} till närmaste ${name}.`,
        hint: `${sp(a)} är ungefär ${sp(roundA)}.`,
      },
      {
        before: op,
        same: true,
        v: roundB,
        say: `Och ${sp(b)} är ungefär ${sp(roundB)}.`,
        ask: `Avrunda ${sp(b)} till närmaste ${name}.`,
        hint: `${sp(b)} är ungefär ${sp(roundB)}.`,
      },
      {
        before: '=',
        v: est,
        say: `Nu går det i huvudet: ${inHead} = ${sp(est)}. Det exakta svaret ligger nära.`,
        ask: `Räkna i huvudet: ${inHead}.`,
        hint: `${inHead} = ${sp(est)}.`,
        wrong: { [round(real, to)]: EXACT_FIRST },
      },
    ],
  });
  if (!exact) return p;

  return Object.assign(p, {
    then: () => (plus ? mkAdd(a, b) : mkSub(a, b)),
    thenSay: `Räkna nu exakt. Svaret ska hamna nära ${sp(est)}.`,
  });
}

// Kan det stämma: an estimate is enough to see that an answer is far off.
// `off` is how far the claimed sum is from the right one.
export function mkCheck(a: number, b: number, off: number): Problem {
  const est = round(a, 100) + round(b, 100);
  const claim = a + b + off;
  const ok = !off;
  const inHead = `${sp(round(a, 100))} + ${sp(round(b, 100))} = ${sp(est)}.`;
  const near = `${sp(claim)} ligger nära ${sp(est)}.`;
  const far = `${sp(claim)} ligger långt från ${sp(est)}.`;

  return quiz({
    text: `${sp(a)} + ${sp(b)} = ${sp(claim)}`,
    story:
      `En skrivare har räknat ${sp(a)} + ${sp(b)} = ${sp(claim)}. ` +
      'Gör ett överslag med hundratal. Kan svaret stämma?',
    ans: est,
    result: ok ? `${near} Det kan stämma` : `${far} Det stämmer inte`,
    fields: [
      {
        before: 'Överslag:',
        v: est,
        say: `Jag avrundar och räknar i huvudet: ${inHead}`,
        ask: 'Avrunda båda talen till hundratal och lägg ihop dem.',
        hint: inHead,
      },
      {
        before: '1: ja  2: nej  Svar:',
        v: ok ? 1 : 2,
        say: ok ? `${near} Det kan stämma.` : `${far} Något har gått fel.`,
        ask: `Ligger ${sp(claim)} nära ${sp(est)}? Skriv 1 för ja och 2 för nej.`,
        hint: ok ? `${near} Skriv 1.` : `${far} Skriv 2.`,
      },
    ],
  });
}

// Two numbers that round clearly: the first well above the second, neither near a round number
// nor half way between two.
const pair = (to: number): [number, number] =>
  pick<[number, number]>(
    () => [rnd(to * 2, to * 9), rnd(to + 5, to * 6)],
    ([a, b]) => a > b + to && [a, b].every(n => n % to > to / 10 && Math.abs((n % to) - to / 2) > to / 20),
  );

const OPS: PlusMinus[] = ['+', '−'];

export const estimate: Method = {
  id: 'estimate',
  make: mkEstimate,
  levels: [
    () => mkEstimate(...pair(100), '+', 100),
    () => {
      const to = any([100, 1000]);
      return mkEstimate(...pair(to), any(OPS), to);
    },
    () => mkCheck(...pair(100), any([0, 0, 1000, -300, 400])),
    () => mkEstimate(...pair(100), any(OPS), 100, true),
  ],
};
