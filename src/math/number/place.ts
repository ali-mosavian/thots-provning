import { PLACE, cap, rnd, digs, pick, quiz, sp } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// Siffrors värde: the place decides what a digit is worth. `place` counts from the ones.
export function mkValue(n: number, place: number): Problem {
  const digit = digs(n).reverse()[place];
  const worth = digit * 10 ** place;
  const name = PLACE[place];

  return quiz({
    text: `Siffran ${digit} i ${sp(n)}`,
    story: `Vilket värde har siffran ${digit} i talet ${sp(n)}?`,
    ans: worth,
    result: `Siffran ${digit} är värd ${sp(worth)}`,
    pic: { kind: 'places', n, at: place },
    fields: [
      {
        before: 'Värdet är',
        v: worth,
        say: `Siffran ${digit} står på ${name}ens plats. Där är den värd ${sp(worth)}.`,
        ask: `På vilken plats står ${digit}? Skriv vad den är värd där.`,
        hint: `${digit} står på ${name}ens plats. ${digit} ${name} är ${sp(worth)}.`,
      },
    ],
  });
}

// prettier-ignore
const ONES = [
  '', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio',
  'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton',
];
const TENS = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];

// A number below ten thousand in words, a word for each place: tretusen fyrahundra sjuttiotvå.
export function words(n: number): string {
  const thousands = n >= 1000 && ONES[Math.floor(n / 1000)].replace('tt', 't') + 'tusen';
  const hundreds = n % 1000 >= 100 && ONES[Math.floor(n / 100) % 10] + 'hundra';
  const below = n % 100 < 20 ? ONES[n % 100] : TENS[Math.floor(n / 10) % 10] + ONES[n % 10];

  return [thousands, hundreds, below].filter(Boolean).join(' ');
}

// Skriv med siffror: a place with nothing in it still needs its zero.
export function mkWrite(n: number): Problem {
  const digits = digs(n);
  const empty = digits.map((d, i) => (d ? null : PLACE[digits.length - 1 - i])).filter(Boolean);
  const how = empty.length
    ? `Det finns inga ${empty.join(' och inga ')}. Platsen får inte stå tom: där skriver jag 0.`
    : 'Varje talsort får sin egen plats.';

  return quiz({
    text: 'Skriv med siffror',
    story: `Skriv talet med siffror: ${words(n)}.`,
    ans: n,
    result: `${cap(words(n))} skrivs ${sp(n)}`,
    fields: [
      {
        v: n,
        say: `${how} Talet är ${sp(n)}.`,
        ask: 'Ta en talsort i taget och börja med den största.',
        hint: `${how} Talet är ${sp(n)}.`,
      },
    ],
  });
}

// Thots tecken: the scribes had no zero, because their signs carry their own worth wherever they stand.
export function mkSigns(n: number): Problem {
  const [ones, tens, hundreds, thousands] = [...digs(n).reverse(), 0, 0, 0];
  const counted: [number, string][] = [
    [thousands, 'lotus'],
    [hundreds, 'replindor'],
    [tens, 'bågar'],
    [ones, 'streck'],
  ];
  const said = counted
    .filter(([count]) => count)
    .map(sign => sign.join(' '))
    .join(', ');

  return quiz({
    text: 'Thots tecken',
    story:
      'Vilket tal står här med Thots tecken? ' +
      'Ett streck är 1, en båge 10, en replinda 100 och en lotus 1 000.',
    lines: [{ pic: { kind: 'signs', n } }],
    ans: n,
    result: `Tecknen säger ${sp(n)}`,
    fields: [
      {
        before: 'Talet är',
        v: n,
        say: `Jag räknar varje tecken för sig: ${said}. Talet är ${sp(n)}.`,
        ask: 'Räkna tecknen av varje slag. Finns det inga av ett slag skriver du 0 på den platsen.',
        hint: `${cap(said)}. Talet är ${sp(n)}.`,
      },
    ],
  });
}

// A number with no zero and no digit twice, so that "the digit d" names one place.
const distinct = (lo: number): number =>
  pick(
    () => rnd(lo, lo * 10 - 1),
    n => new Set(digs(n)).size == digs(n).length && !digs(n).includes(0),
  );

export const place: Method = {
  id: 'place',
  make: mkValue,
  levels: [
    () => mkValue(distinct(100), rnd(1, 2)),
    () =>
      mkWrite(
        pick(
          () => rnd(1001, 9899),
          n => digs(n).includes(0) && n % 100 != 0,
        ),
      ),
    () =>
      mkSigns(
        pick(
          () => rnd(102, 6666),
          n => digs(n).every(d => d < 7) && digs(n).includes(0),
        ),
      ),
  ],
};
