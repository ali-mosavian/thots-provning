import { any, pick, quiz } from '../core.ts';
import type { FigureName, Method, Problem } from '../types.ts';

interface Figure {
  sides: number;
  right: number;
  rect?: boolean;
}

// Geometriska former. A square is a rectangle, however it is turned.
const FIGURES: Record<FigureName, Figure> = {
  triangel: { sides: 3, right: 0 },
  rätvinklig: { sides: 3, right: 1 },
  kvadrat: { sides: 4, right: 4, rect: true },
  vriden: { sides: 4, right: 4, rect: true },
  rektangel: { sides: 4, right: 4, rect: true },
  stående: { sides: 4, right: 4, rect: true },
  parallellogram: { sides: 4, right: 0 },
  parallelltrapets: { sides: 4, right: 0 },
  femhörning: { sides: 5, right: 0 },
  sexhörning: { sides: 6, right: 0 },
};
const NAMES = Object.keys(FIGURES) as FigureName[];

const RIGHT = 'En rät vinkel är som hörnet på ett papper.';

const isSquare = (name: FigureName): boolean => name == 'kvadrat' || name == 'vriden';

export function mkShape(name: FigureName): Problem {
  const { sides, right } = FIGURES[name];
  const rightAngles = right == 1 ? '1 rät vinkel' : `${right || 'inga'} räta vinklar`;

  return quiz({
    text: 'Formernas kammare',
    story: 'Undersök figuren.',
    lines: [{ pic: { kind: 'shapes', list: [name] } }],
    ans: sides,
    result: `Figuren har ${sides} sidor, ${sides} hörn och ${rightAngles}`,
    fields: [
      {
        before: 'Sidor:',
        v: sides,
        say: `Jag räknar sidorna runt figuren: ${sides}.`,
        ask: 'Räkna sidorna runt figuren.',
        hint: `Figuren har ${sides} sidor.`,
      },
      {
        before: 'Hörn:',
        v: sides,
        say: `Där två sidor möts är ett hörn. En figur har lika många hörn som sidor: ${sides}.`,
        ask: 'Där två sidor möts är ett hörn. Hur många är de?',
        hint: `Lika många hörn som sidor: ${sides}.`,
      },
      {
        before: 'Räta vinklar:',
        v: right,
        say: `${RIGHT} Här finns ${right || 'ingen sådan'}.`,
        ask: `${RIGHT} Hur många sådana hörn har figuren?`,
        hint: `${RIGHT} Här finns ${right || 'ingen sådan'}: skriv ${right}.`,
        wrong:
          name == 'vriden'
            ? { 0: 'Vrid på huvudet: hörnen är fortfarande räta. En vriden kvadrat är en kvadrat.' }
            : {},
      },
    ],
  });
}

type ShapesAsk = 'rect' | 'quad' | 'corners' | 'right';

interface Question {
  story: string;
  // what one figure adds to the answer
  count: (figure: Figure) => number;
  why: string;
}

const QUESTIONS: Record<ShapesAsk, Question> = {
  rect: {
    story: 'Hur många av figurerna är rektanglar?',
    count: figure => (figure.rect ? 1 : 0),
    why:
      'En rektangel har fyra räta vinklar. ' +
      'Kvadraten har det också, även när den är vriden, så den räknas med.',
  },
  quad: {
    story: 'Hur många av figurerna är fyrhörningar?',
    count: figure => (figure.sides == 4 ? 1 : 0),
    why: 'Alla figurer med fyra hörn är fyrhörningar, också de sneda.',
  },
  corners: {
    story: 'Hur många hörn har figurerna tillsammans?',
    count: figure => figure.sides,
    why: 'Räkna hörnen på en figur i taget och lägg ihop dem.',
  },
  right: {
    story: 'Hur många räta vinklar har figurerna tillsammans?',
    count: figure => figure.right,
    why: `${RIGHT} Räkna dem på en figur i taget.`,
  },
};

// The answers that come from leaving figures out: the squares or the turned square among the rectangles,
// the slanting ones among the four-sided.
function leftOut(list: FigureName[], ask: ShapesAsk, v: number, why: string): Record<number, string> {
  if (ask == 'rect') {
    const squares = list.filter(isSquare).length;
    const turned = list.filter(name => name == 'vriden').length;
    return { [v - squares]: why, [v - turned]: why };
  }
  if (ask == 'quad') {
    const straight = list.filter(name => FIGURES[name].rect).length;
    return { [straight]: why };
  }
  return {};
}

export function mkShapes(list: FigureName[], ask: ShapesAsk): Problem {
  const { story, count, why } = QUESTIONS[ask];
  const v = list.reduce((sum, name) => sum + count(FIGURES[name]), 0);

  return quiz({
    text: 'Formernas kammare',
    story,
    lines: [{ pic: { kind: 'shapes', list } }],
    ans: v,
    result: `Svaret är ${v}`,
    fields: [
      {
        before: 'Antal:',
        v,
        say: `${why} Det blir ${v}.`,
        ask: why,
        hint: `${why} Det blir ${v}.`,
        wrong: leftOut(list, ask, v, why),
      },
    ],
  });
}

// n different figures, with a square among them and a four-sided one that is no rectangle.
const some = (n: number): FigureName[] =>
  pick(
    () => Array.from({ length: n }, () => any(NAMES)),
    list =>
      new Set(list).size == n &&
      list.some(isSquare) &&
      list.some(name => FIGURES[name].sides == 4 && !FIGURES[name].rect),
  );

export const shapes: Method = {
  id: 'shapes',
  make: mkShape,
  levels: [
    () => mkShape(any(NAMES)),
    () => mkShapes(some(4), any<ShapesAsk>(['rect', 'quad'])),
    () => mkShapes(some(4), any<ShapesAsk>(['corners', 'right', 'rect'])),
  ],
};
