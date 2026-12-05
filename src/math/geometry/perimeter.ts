import { rnd, any, pick, quiz } from '../core.ts';
import { field } from './field.ts';
import type { Method, Problem } from '../types.ts';

// Omkrets: the way round. Every side is walked once.
export function mkPerimeter(w: number, h: number, bare?: boolean): Problem {
  const around = 2 * (w + h);
  const all = `Två långsidor och två kortsidor: ${2 * w} + ${2 * h} = ${around} m.`;

  return quiz({
    text: 'Repet runt fältet',
    story: 'Repsträckarna lägger ett rep runt hela fältet. Hur långt rep behövs?',
    lines: [{ pic: { kind: 'rect', w, h, unit: 'm' } }],
    ans: around,
    result: `Omkretsen är ${around} m`,
    fields: [
      !bare && {
        before: `2 · ${w} =`,
        v: 2 * w,
        say: `Omkretsen är vägen runt. Fältet har två långsidor: 2 · ${w} = ${2 * w}.`,
        ask: `Fältet har två långsidor. Räkna 2 · ${w}.`,
        hint: `2 · ${w} = ${2 * w}.`,
      },
      !bare && {
        before: `2 · ${h} =`,
        v: 2 * h,
        say: `Och två kortsidor: 2 · ${h} = ${2 * h}.`,
        ask: `Och två kortsidor: 2 · ${h}.`,
        hint: `2 · ${h} = ${2 * h}.`,
      },
      {
        before: 'Omkretsen är',
        after: 'm',
        v: around,
        say: `Tillsammans: ${2 * w} + ${2 * h} = ${around} m.`,
        ask: bare
          ? 'Repet går runt hela fältet. Lägg ihop alla fyra sidorna.'
          : `Lägg ihop: ${2 * w} + ${2 * h}.`,
        hint: all,
        wrong: {
          [w + h]: `Du lade ihop två sidor. Repet går runt hela fältet. ${all}`,
          [w * h]: `Det där är arean, rutorna inuti. Omkretsen är vägen runt. ${all}`,
        },
      },
    ],
  });
}

// The way round a square, given one side, or round a field of three sides.
export function mkAround(sides: [number] | [number, number, number]): Problem {
  const sum = sides.reduce((a, b) => a + b);
  const square = sides.length == 1;
  const around = square ? 4 * sum : sum;
  const how = square
    ? `En kvadrat har fyra lika långa sidor: 4 · ${sides[0]} = ${4 * sides[0]} m.`
    : `Jag går runt och lägger ihop varje sida: ${sides.join(' + ')} = ${sum} m.`;

  return quiz({
    text: 'Repet runt fältet',
    story: square
      ? 'Fältet är en kvadrat. Hur långt rep går runt det?'
      : 'Fältet har tre sidor. Hur långt rep går runt det?',
    lines: [
      {
        pic: square
          ? { kind: 'rect', w: sides[0], h: sides[0], unit: 'm', sides: 1 }
          : { kind: 'tri', sides, unit: 'm' },
      },
    ],
    ans: around,
    result: `Omkretsen är ${around} m`,
    fields: [
      {
        before: 'Omkretsen är',
        after: 'm',
        v: around,
        say: how,
        ask: 'Gå runt figuren och lägg ihop alla sidor.',
        hint: how,
        // two sides of the square in place of four
        wrong: square ? { [2 * sum]: how } : {},
      },
    ],
  });
}

// The other way: what is left of the rope when the two long sides are laid.
export function mkSide(w: number, h: number): Problem {
  const around = 2 * (w + h);

  return quiz({
    text: `Omkrets ${around} m, långsida ${w} m`,
    story: `Ett rektangulärt fält har omkretsen ${around} m. Långsidan är ${w} m. Hur lång är kortsidan?`,
    ans: h,
    result: `Kortsidan är ${h} m`,
    fields: [
      {
        before: `${around} − 2 · ${w} =`,
        v: 2 * h,
        say: `Jag tar bort de två långsidorna från omkretsen: ${around} − ${2 * w} = ${2 * h}.`,
        ask: `De två långsidorna är 2 · ${w} = ${2 * w}. Hur mycket av repet är kvar?`,
        hint: `${around} − ${2 * w} = ${2 * h}.`,
      },
      {
        before: 'Kortsidan är',
        after: 'm',
        v: h,
        say: `Det som är kvar räcker till två kortsidor: ${2 * h} / 2 = ${h} m.`,
        ask: `${2 * h} m räcker till två kortsidor. Hur lång är en?`,
        hint: `${2 * h} / 2 = ${h}.`,
        wrong: { [2 * h]: `${2 * h} m är två kortsidor. Dela med 2.` },
      },
    ],
  });
}

// Three sides that close: none as long as the other two together.
const triangle = (): [number, number, number] =>
  pick<[number, number, number]>(
    () => [rnd(5, 12), rnd(4, 9), rnd(4, 9)],
    ([a, b, c]) => a < b + c,
  );

const HARDER: (() => Problem)[] = [
  () => mkPerimeter(...field(4, 25), true),
  () => mkAround([rnd(4, 15)]),
  () => mkAround(triangle()),
];

export const perimeter: Method = {
  id: 'perimeter',
  make: mkPerimeter,
  levels: [() => mkPerimeter(...field(3, 12)), () => any(HARDER)(), () => mkSide(...field(3, 15))],
};
