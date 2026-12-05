// Våning 3 · Statistik: reading a chart by the steps of its axis, and the mean as evening out.
import { cap, rnd, any, pick, quiz } from './core.ts';
import type { BarsPicture, MaybeField, Method, Problem } from './types.ts';

const CROPS = ['korn', 'vete', 'lin', 'dadlar', 'lök', 'fikon'];

// What is asked of a chart: read one bar, or the difference or the sum of two.
type ChartAsk = 'read' | 'diff' | 'sum';

const axisField = (step: number): MaybeField => ({
  before: 'Ett steg på axeln är',
  v: step,
  say: `Jag tittar på axeln först. Mellan två linjer är det ${step}.`,
  ask: 'Titta på talen vid axeln. Hur mycket är det mellan två linjer?',
  hint: `Linjerna står vid ${step}, ${2 * step}, ${3 * step}. Ett steg är ${step}.`,
  wrong: { 1: `Titta på talen vid axeln: ${step}, ${2 * step}, ${3 * step}. Ett steg är mer än 1.` },
});

function readBar(pic: BarsPicture, i: number, axis: MaybeField): Problem {
  const { step } = pic;
  const name = pic.names[i];
  const v = pic.vals[i];
  const steps = v / step;

  return quiz({
    text: 'Skördens tavla',
    lines: [{ pic }],
    story: `Diagrammet visar skörden i krus. Hur många krus ${name} är det?`,
    ans: v,
    result: `Det är ${v} krus ${name}`,
    fields: [
      axis,
      {
        before: `${cap(name)}:`,
        after: 'krus',
        v,
        say: `Stapeln för ${name} når ${steps} steg upp: ${steps} · ${step} = ${v}.`,
        ask: `Hur många steg når stapeln för ${name}? Varje steg är ${step}.`,
        hint: `${steps} steg: ${steps} · ${step} = ${v}.`,
        wrong: {
          [steps]: `Du räknade stegen. Varje steg på axeln är ${step} krus: ${steps} · ${step} = ${v}.`,
        },
      },
    ],
  });
}

function compareBars(pic: BarsPicture, more: boolean, i: number, j: number, axis: MaybeField): Problem {
  const [first, second] = [pic.names[i], pic.names[j]];
  const [a, b] = [pic.vals[i], pic.vals[j]];
  const v = more ? a - b : a + b;
  const calc = `${cap(first)} är ${a} och ${second} är ${b}. ${a} ${more ? '−' : '+'} ${b} = ${v}.`;

  return quiz({
    text: 'Skördens tavla',
    lines: [{ pic }],
    story: more
      ? `Hur många fler krus ${first} än ${second} är det?`
      : `Hur många krus ${first} och ${second} är det tillsammans?`,
    ans: v,
    result: more ? `Det är ${v} fler krus ${first}` : `Tillsammans är det ${v} krus`,
    fields: [
      axis,
      {
        before: more ? 'Skillnaden är' : 'Tillsammans:',
        after: 'krus',
        v,
        say: `Jag läser av båda staplarna. ${calc}`,
        ask: `Läs av båda staplarna först. Varje steg är ${pic.step}.`,
        hint: calc,
      },
    ],
  });
}

// Diagram: `ask` is read (bar i), diff or sum (bars i and j).
export function mkChart(
  step: number,
  vals: number[],
  names: string[],
  ask: ChartAsk,
  i: number,
  j: number = i,
  bare?: boolean,
): Problem {
  const pic: BarsPicture = { kind: 'bars', step, vals, names };
  const axis = !bare && axisField(step);

  return ask == 'read' ? readBar(pic, i, axis) : compareBars(pic, ask == 'diff', i, j, axis);
}

const BARS = [0, 1, 2, 3];
const allDiffer = (list: unknown[]): boolean => new Set(list).size == list.length;

const chartOf = (steps: number[], asks: ChartAsk[], bare?: boolean) => (): Problem => {
  const step = any(steps);
  const names = pick(() => BARS.map(() => any(CROPS)), allDiffer);
  const vals = pick(() => names.map(() => step * rnd(1, 7)), allDiffer);

  // the two tallest bars, or the second and the third
  const [i, j] = [...BARS].sort((x, y) => vals[y] - vals[x]).slice(rnd(0, 1));
  return mkChart(step, vals, names, any(asks), i, j, bare);
};

export const chart: Method = {
  id: 'chart',
  make: mkChart,
  levels: [
    chartOf([2, 5], ['read']),
    chartOf([10, 20], ['read'], true),
    chartOf([5, 10, 20], ['diff', 'sum'], true),
  ],
};

// Medelvärde: everything together, shared out evenly.
export function mkMean(vals: number[], bare?: boolean): Problem {
  const n = vals.length;
  const sum = vals.reduce((a, b) => a + b);
  const mean = sum / n;
  const zero = vals.includes(0);

  const list = vals.slice(0, -1).join(', ') + ' och ' + vals[n - 1];
  const added = `${vals.join(' + ')} = ${sum}.`;
  const count = zero ? `Ett värde är 0, men det räknas ändå. Det är ${n} värden.` : `Det är ${n} värden.`;
  // the zero left out of the count, when that too comes out whole
  const zeroLeftOut =
    zero && sum % (n - 1) == 0 ? { [sum / (n - 1)]: `${count} Dela med ${n}, inte ${n - 1}.` } : {};

  return quiz({
    text: `Medelvärdet av ${list}`,
    story: `${n} arbetslag bär ${list} krus. Vad är medelvärdet?`,
    ans: mean,
    result: `Medelvärdet är ${mean}`,
    pic: {
      kind: 'bars',
      step: Math.max(1, Math.ceil(Math.max(...vals) / 6)),
      vals,
      names: vals.map(() => ''),
      level: mean,
    },
    fields: [
      !bare && {
        before: 'Summan:',
        v: sum,
        say: `Jag lägger ihop allt först: ${added}`,
        ask: `Lägg ihop alla värden: ${vals.join(' + ')}.`,
        hint: added,
      },
      !bare && {
        before: 'Antal värden:',
        v: n,
        say: count,
        ask: 'Hur många värden är det?',
        hint: count,
        wrong: zero ? { [n - 1]: count } : {},
      },
      {
        before: 'Medelvärdet:',
        v: mean,
        say:
          `Sedan delar jag summan lika på alla: ${sum} / ${n} = ${mean}. ` +
          'Så högt når staplarna när de jämnas ut.',
        ask: bare
          ? 'Lägg ihop alla värden och dela summan med antalet.'
          : `Dela summan med antalet: ${sum} / ${n}.`,
        hint: `${added} ${count} ${sum} / ${n} = ${mean}.`,
        wrong: { [sum]: 'Det där är summan. Dela den med antalet värden.', ...zeroLeftOut },
      },
    ],
  });
}

// n values around a chosen mean, so that it always comes out whole; the last one makes up the sum.
function around(n: number, lo: number, hi: number, zero?: boolean): number[] {
  const vals = pick(
    () => {
      const mean = rnd(lo, hi);
      const free = Array.from({ length: n - 1 }, () => rnd(zero ? mean : 1, 2 * mean - 1));
      if (zero) free[0] = 0;
      return [...free, n * mean - free.reduce((a, b) => a + b)];
    },
    v => v[n - 1] > 0 && v[n - 1] < 4 * hi && new Set(v).size > 1,
  );

  return vals.sort(() => Math.random() - 0.5);
}

export const mean: Method = {
  id: 'mean',
  make: mkMean,
  levels: [
    () => mkMean(around(rnd(3, 4), 3, 8)),
    () => mkMean(around(rnd(4, 5), 5, 12), true),
    () => mkMean(around(4, 3, 9, true), true),
  ],
};
