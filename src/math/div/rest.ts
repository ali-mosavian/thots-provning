import { input, problem } from '../core.ts';
import type { Problem } from '../types.ts';

// Division med rest: one whole number of times, and what is left over.
export function mkRest(a: number, n: number): Problem & { rest: number } {
  const q = Math.floor(a / n);
  const r = a % n;
  const fits = `${n} · ${q} = ${n * q}`;
  const tooMuch = `${n} · ${q + 1} = ${n * (q + 1)}`;

  const p = problem<{ rest: number }>({
    text: `${a} / ${n}`,
    ans: q,
    rest: r,
    result: `${a} / ${n} = ${q} rest ${r}`,
    layout: {
      kind: 'inline',
      parts: [{ frac: [[String(a)], [String(n)]] }, '=', input('q'), 'rest', input('r')],
    },
    pic: a <= 40 ? { kind: 'rest', n, q, r } : null,
    steps: [
      {
        say: `Hur många hela gånger går ${n} i ${a}? ${fits}, men ${tooMuch} är för mycket. Skriv ${q}.`,
        cells: [
          {
            id: 'q',
            v: q,
            ask: `Hur många hela gånger går ${n} i ${a}? Tänk på ${n}:ans tabell.`,
            hint: `${fits} och ${tooMuch}. Det största som får plats är ${q}.`,
          },
        ],
      },
      {
        say: `${a} − ${n * q} = ${r}. Det blir ${r} över. Resten är ${r}.`,
        cells: [
          {
            id: 'r',
            v: r,
            ask: `${fits}. Hur mycket blir över? Räkna ${a} − ${n * q}.`,
            hint: `${a} − ${n * q} = ${r}.`,
          },
        ],
      },
    ],
  });

  // too few whole times, and a remainder that makes up for it
  p.diagnose = vals => {
    const whole = Number(vals.q);
    const over = Number(vals.r);

    return whole < q && whole * n + over == a
      ? `Resten ${vals.r} är större än nämnaren ${n}. Då går ${n} minst en gång till.`
      : null;
  };
  return p;
}
