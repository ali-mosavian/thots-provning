import { cap, quiz, sp } from '../core.ts';
import { unitPair, type UnitKind } from './kinds.ts';
import type { PlusMinus, Problem } from '../types.ts';

// Räkna med enheter: the same unit first. a of the larger unit and b of the smaller;
// `mixed` asks for the answer in both units.
export function mkUnitSum(
  kind: UnitKind,
  i: number,
  j: number,
  a: number,
  b: number,
  op: PlusMinus = '+',
  bare?: boolean,
  mixed?: boolean,
): Problem {
  const { big, small, f, fact } = unitPair(kind, i, j);
  const inSmall = a * f;
  const r = op == '+' ? inSmall + b : inSmall - b;
  const whole = Math.floor(r / f);
  const over = r % f;

  const task = `${a} ${big} ${op} ${b} ${small}`;
  const conv = `${a} ${big} är ${sp(inSmall)} ${small}.`;
  const first = `Jag gör om till samma enhet först: ${conv}`;
  const calc = `${sp(inSmall)} ${op} ${b} = ${sp(r)} ${small}`;
  const inBoth = `${cap(calc)}. Det är ${whole} ${big} och ${over} ${small}.`;

  return quiz({
    text: task,
    lines: [task],
    ans: r,
    result: `${task} = ${mixed ? `${whole} ${big} ${over} ${small}` : `${sp(r)} ${small}`}`,
    fields: [
      !bare && {
        before: `${a} ${big} =`,
        after: small,
        v: inSmall,
        say: first,
        ask: `Gör om till samma enhet först. Hur många ${small} är ${a} ${big}?`,
        hint: `${fact} ${conv}`,
      },
      !mixed && {
        before: bare ? '=' : `${sp(inSmall)} ${op} ${b} =`,
        after: small,
        v: r,
        say: `Nu är enheten densamma: ${calc}.`,
        ask: bare
          ? `Gör om ${a} ${big} till ${small} först, och räkna sedan.`
          : `Nu är enheten densamma. Räkna ${sp(inSmall)} ${op} ${b}.`,
        hint: `${conv} ${cap(calc)}.`,
      },
      mixed && {
        before: '=',
        after: big,
        v: whole,
        say: `${first} ${inBoth}`,
        ask: `Räkna i ${small} först: ${sp(inSmall)} ${op} ${b}. Hur många hela ${big} blir det?`,
        hint: inBoth,
      },
      mixed && {
        same: true,
        after: small,
        v: over,
        say: `${over} ${small} blir över.`,
        ask: `Och hur många ${small} blir över?`,
        hint: inBoth,
      },
    ],
  });
}

// Väg upp: what must lie in the other bowl for the scale to balance.
export function mkBalance(k: number, have: number): Problem {
  const all = k * 1000;
  const need = all - have;

  return quiz({
    text: `${k} kg = ${have} g + ?`,
    story: `Vågen ska väga jämnt. I den ena skålen ligger ${k} kg, i den andra ${have} g. Hur mycket fattas?`,
    ans: need,
    result: `${k} kg = ${have} g + ${sp(need)} g`,
    pic: { kind: 'scale', left: `${k} kg`, right: `${have} g + ?` },
    fields: [
      {
        before: `${k} kg =`,
        after: 'g',
        v: all,
        say: `Jag gör om till samma enhet först: ${k} kg är ${sp(all)} g.`,
        ask: `Hur många gram är ${k} kg?`,
        hint: `1 kg är 1 000 g. ${k} kg är ${sp(all)} g.`,
      },
      {
        before: 'Det fattas',
        after: 'g',
        v: need,
        say: `Sedan tar jag bort det som redan ligger där: ${sp(all)} − ${have} = ${sp(need)} g.`,
        ask: `Räkna ${sp(all)} − ${have}.`,
        hint: `${sp(all)} − ${have} = ${sp(need)}.`,
      },
    ],
  });
}
