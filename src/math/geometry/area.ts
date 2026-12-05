import { rnd, quiz } from '../core.ts';
import { field } from './field.ts';
import type { Method, Problem } from '../types.ts';

// Area: how many squares fit. Rows of tiles are the table again. `tiles` shows the field laid with them.
export function mkArea(w: number, h: number, tiles?: boolean, bare?: boolean): Problem {
  const area = w * h;
  const how = `${h} rader med ${w} i varje: ${w} · ${h} = ${area}.`;

  return quiz({
    text: 'Fältets plattor',
    story: tiles ? 'Hur många plattor täcker fältet?' : 'Hur stor är fältets area?',
    lines: [{ pic: { kind: 'rect', w, h, unit: 'm', tiles, sides: tiles ? 0 : 2 } }],
    ans: area,
    result: tiles ? `Fältet täcks av ${area} plattor` : `Arean är ${area} m²`,
    fields: [
      !bare && {
        before: 'Plattor i en rad:',
        v: w,
        say: `Area är hur många rutor som får plats. Jag räknar en rad: ${w} plattor.`,
        ask: 'Hur många plattor ligger i en rad?',
        hint: `En rad har ${w} plattor.`,
      },
      !bare && {
        before: 'Antal rader:',
        v: h,
        say: `Det är ${h} rader.`,
        ask: 'Hur många rader är det?',
        hint: `Det är ${h} rader.`,
      },
      {
        before: bare ? 'Arean är' : `${w} · ${h} =`,
        after: tiles ? 'plattor' : 'm²',
        v: area,
        say: `${h} rader med ${w} i varje. Det är tabellen: ${w} · ${h} = ${area}.`,
        ask: bare
          ? 'Tänk dig fältet lagt med plattor som är en meter breda. Hur många i en rad, och hur många rader?'
          : `${h} rader med ${w} i varje. Räkna ${w} · ${h}.`,
        hint: how,
        wrong: {
          [2 * (w + h)]: `Det där är omkretsen, vägen runt. Arean är rutorna inuti. ${how}`,
          [w + h]: `Area är längden gånger bredden, inte plus. ${how}`,
        },
      },
    ],
  });
}

export function mkBoth(w: number, h: number): Problem {
  const around = 2 * (w + h);
  const area = w * h;
  const way = `Omkretsen är vägen runt: ${2 * w} + ${2 * h} = ${around} m.`;
  const inside = `Arean är rutorna inuti: ${w} · ${h} = ${area} m².`;

  return quiz({
    text: 'Fältets mått',
    story: 'Fältet ska både hägnas in och sås. Bestäm omkretsen och arean.',
    lines: [{ pic: { kind: 'rect', w, h, unit: 'm' } }],
    ans: around,
    result: `Omkretsen är ${around} m och arean ${area} m²`,
    fields: [
      {
        before: 'Omkrets:',
        after: 'm',
        v: around,
        say: way,
        hint: way,
        wrong: { [area]: `Det där är arean. ${way}` },
      },
      {
        before: 'Area:',
        after: 'm²',
        v: area,
        say: inside,
        hint: inside,
        wrong: { [around]: `Det där är omkretsen. ${inside}` },
      },
    ],
  });
}

export const area: Method = {
  id: 'area',
  make: mkArea,
  levels: [
    () => mkArea(rnd(4, 8), rnd(2, 5), true),
    () => mkArea(...field(3, 9), false, true),
    () => mkBoth(...field(3, 9)),
  ],
};
