import { rnd, quiz } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// Hur långa är sträckorna: whole centimetres first, then the small marks after the last one.
// Both ends are given in millimetres.
export function mkRuler(from: number, to: number): Problem {
  const len = to - from;
  const cm = Math.floor(len / 10);
  const mm = len % 10;
  const startCm = from / 10;
  const endCm = Math.floor(to / 10);

  const whole = from
    ? `Sträckan börjar vid ${startCm}, inte vid 0. ` +
      `Från ${startCm} till ${endCm} är det ${cm} hela centimeter.`
    : mm
      ? `Sträckan börjar vid 0 och slutar mellan ${cm} och ${cm + 1}. Det är ${cm} hela centimeter.`
      : `Sträckan börjar vid 0 och slutar vid ${cm}. Den är ${cm} cm.`;

  return quiz({
    text: 'Mätstaven',
    story: from ? 'Hur lång är sträckan? Se efter var den börjar.' : 'Hur lång är sträckan?',
    lines: [{ pic: { kind: 'ruler', from, to } }],
    ans: cm,
    result: `Sträckan är ${cm} cm` + (mm ? ` ${mm} mm` : ''),
    fields: [
      {
        before: 'Sträckan är',
        after: 'cm',
        v: cm,
        say: whole,
        ask: from
          ? 'Var börjar sträckan, och var slutar den? Räkna de hela centimetrarna mellan.'
          : 'Hur många hela centimeter är sträckan?',
        hint: whole,
        // read off where the stretch ends, as if it began at 0
        wrong: from ? { [endCm]: whole } : {},
      },
      mm
        ? {
            same: true,
            after: 'mm',
            v: mm,
            say: `Efter det räknar jag de små mellanrummen: ${mm} millimeter.`,
            ask: 'Räkna de små mellanrummen efter den sista hela centimetern.',
            hint: `Efter ${endCm} cm är det ${mm} små mellanrum: ${mm} mm.`,
            wrong: {
              [mm + 1]: 'Räkna mellanrummen, inte strecken. Det första strecket är där centimetern slutar.',
            },
          }
        : null,
    ],
  });
}

export const ruler: Method = {
  id: 'ruler',
  make: mkRuler,
  levels: [
    () => mkRuler(0, 10 * rnd(2, 7)),
    () => mkRuler(0, 10 * rnd(1, 6) + rnd(1, 9)),
    () => {
      const from = 10 * rnd(1, 3);
      return mkRuler(from, from + 10 * rnd(1, 3) + rnd(1, 9));
    },
  ],
};
