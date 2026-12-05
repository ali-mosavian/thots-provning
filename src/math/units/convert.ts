import { quiz, sp } from '../core.ts';
import { stairs, unitPair, type UnitKind } from './kinds.ts';
import type { Problem } from '../types.ts';

// Enhetsbyte, either way: k of the larger unit i, written in the smaller unit j
// (`up` asks it the other way round).
export function mkUnit(
  kind: UnitKind,
  i: number,
  j: number,
  k: number,
  up?: boolean,
  bare?: boolean,
): Problem {
  const { big, small, f, fact } = unitPair(kind, i, j);
  const inSmall = sp(k * f);
  const known = !bare && {
    before: `1 ${big} =`,
    after: small,
    v: f,
    say: fact,
    ask: `Hur många ${small} går det på 1 ${big}?`,
    hint: fact,
  };

  if (up) {
    return quiz({
      text: `${inSmall} ${small}`,
      ans: k,
      result: `${inSmall} ${small} = ${k} ${big}`,
      pic: stairs(kind, i, j, false),
      fields: [
        known,
        {
          before: `${inSmall} ${small} =`,
          after: big,
          v: k,
          say: `En större enhet, då behövs färre: ${inSmall} / ${sp(f)} = ${k}.`,
          ask: `${fact} Hur många ${big} är ${inSmall} ${small}?`,
          hint: `${fact} ${inSmall} / ${sp(f)} = ${k}.`,
        },
      ],
    });
  }

  return quiz({
    text: `${k} ${big}`,
    ans: k * f,
    result: `${k} ${big} = ${inSmall} ${small}`,
    pic: stairs(kind, i, j),
    fields: [
      known,
      {
        before: `${k} ${big} =`,
        after: small,
        v: k * f,
        say: `En mindre enhet, då behövs fler: ${k} · ${sp(f)} = ${inSmall}.`,
        ask: `${fact} Hur många ${small} är ${k} ${big}?`,
        hint: `${fact} ${k} · ${sp(f)} = ${inSmall}.`,
      },
    ],
  });
}

// Blandade enheter: how many whole large ones, and what is left over;
// or both together in the small unit (`join`).
export function mkMixed(kind: UnitKind, i: number, j: number, a: number, b: number, join?: boolean): Problem {
  const { big, small, f, fact } = unitPair(kind, i, j);
  const all = a * f + b;
  const mixed = `${a} ${big} ${b} ${small}`;
  const bigInSmall = `${a} ${big} är ${sp(a * f)} ${small}`;

  if (join) {
    return quiz({
      text: mixed,
      ans: all,
      result: `${mixed} = ${sp(all)} ${small}`,
      fields: [
        {
          before: `${mixed} =`,
          after: small,
          v: all,
          say: `${fact} ${bigInSmall}, och ${b} till: ${sp(all)} ${small}.`,
          ask: `Gör om ${a} ${big} till ${small} först. Lägg sedan till ${b}.`,
          hint: `${bigInSmall}. ${sp(a * f)} + ${b} = ${sp(all)}.`,
          // one digit of a hundredth written as tens: 2 m 5 cm as 250 cm
          wrong:
            b < 10 && f == 100
              ? {
                  [a * f + b * 10]:
                    `${b} ${small} är inte ${b * 10} ${small}. ${bigInSmall}, och ${b} till blir ${sp(all)}.`,
                }
              : {},
        },
      ],
    });
  }

  const how = `${fact} I ${sp(all)} ${small} ryms ${a} hela ${big}, och ${b} ${small} blir över.`;

  return quiz({
    text: `${sp(all)} ${small}`,
    ans: a,
    result: `${sp(all)} ${small} = ${mixed}`,
    fields: [
      {
        before: `${sp(all)} ${small} =`,
        after: big,
        v: a,
        say: how,
        ask: `${fact} Hur många hela ${big} ryms i ${sp(all)} ${small}?`,
        hint: how,
      },
      {
        same: true,
        after: small,
        v: b,
        say: `${b} ${small} blir över.`,
        ask: `Hur många ${small} blir över?`,
        hint: how,
      },
    ],
  });
}
