import { rnd, pick, input, problem } from './core.ts';
import { mkAdd } from './add.ts';
import { mkSub } from './sub.ts';
import { mkMul } from './mul.ts';
import { mkDiv } from './div.ts';
import { mkHeadAdd, mkHeadSub, mkTimes, mkDivFact } from './number.ts';
import type { Method, Part, Problem } from './types.ts';

interface Operation {
  sign: string;
  name: string;
  why: string;
}

// Textuppgift: choose the operation first, then work it out.
const OPS: Operation[] = [
  { sign: '+', name: 'addition', why: 'Två mängder läggs ihop.' },
  { sign: '−', name: 'subtraktion', why: 'Något tas bort.' },
  { sign: '·', name: 'multiplikation', why: 'Samma antal tas flera gånger.' },
  { sign: '/', name: 'division', why: 'Något delas lika.' },
];

const EM_SPACE = ' ';

// A story and the problem it leads to, which is null when its numbers cannot be worked.
type Story = () => [story: string, next: Problem | null];

// The operations to choose from, each with the digit that picks it.
const choices = (count: number): Part[] =>
  OPS.slice(0, count).flatMap(({ sign }, i) => [...(i ? [EM_SPACE] : []), `${i + 1}: ${sign}`]);

// A tale: the stories to tell, by operation. `make(k, count)` asks for story k
// with `count` operations to choose from.
const tale =
  (stories: Story[]) =>
  (k: number, count = 4): Problem | null => {
    const [story, next] = stories[k]();
    if (!next) return null;
    const { name, why } = OPS[k];

    return problem({
      text: story,
      ans: next.ans,
      result: next.result,
      intro: 'Läs texten och välj räknesätt.',
      then: () => next,
      thenSay: `Rätt, det är ${name}. Räkna nu ut svaret.`,
      layout: { kind: 'inline', story, parts: [...choices(count), '\n', 'Räknesätt', input('pick')] },
      steps: [
        {
          say: '',
          cells: [
            {
              id: 'pick',
              v: k + 1,
              ask: 'Vilket räknesätt behövs? Skriv dess siffra.',
              hint: `${why} Det är ${name}: skriv ${k + 1}.`,
            },
          ],
        },
      ],
    });
  };

// First a choice between addition and subtraction, then among all four.
const levels = (make: (k: number, count?: number) => Problem | null): (() => Problem)[] => [
  () => pick(() => make(rnd(0, 1), 2)),
  () => pick(() => make(rnd(0, 3), 4)),
];

const STORIES: Story[] = [
  () => {
    const a = rnd(124, 489);
    const b = rnd(113, 389);
    const story =
      `Skrivaren räknar ${a} krus i det ena förrådet och ${b} krus i det andra. ` +
      'Hur många krus finns det?';
    return [story, mkAdd(a, b)];
  },
  () => {
    const a = rnd(311, 889);
    const b = rnd(123, a - 100);
    return [`I förrådet står ${a} krus. ${b} krus bärs till templet. Hur många krus står kvar?`, mkSub(a, b)];
  },
  () => {
    const a = rnd(13, 48);
    const m = rnd(3, 6);
    return [`${m} bärare bär ${a} tegelstenar var. Hur många tegelstenar bär de tillsammans?`, mkMul(a, m)];
  },
  () => {
    const n = rnd(2, 6);
    const q = rnd(12, 48);
    const story = `${n * q} bröd delas lika mellan ${n} arbetslag. Hur många bröd får varje lag?`;
    return [story, mkDiv(n * q, n)];
  },
];

export const mkWord = tale(STORIES);

export const word: Method = { id: 'word', make: mkWord, levels: levels(mkWord) };

// The same choice with numbers for the head, for the floor below.
const SMALL: Story[] = [
  () => {
    const a = rnd(26, 58);
    const b = rnd(15, 38);
    const story = `Skrivaren har ${a} papyrusrullar och får ${b} till. Hur många rullar har skrivaren nu?`;
    return [story, mkHeadAdd(a, b, true)];
  },
  () => {
    const a = rnd(52, 94);
    const b = rnd(16, 38);
    return [
      `I korgen ligger ${a} fikon. ${b} fikon äts upp. Hur många fikon är kvar?`,
      mkHeadSub(a, b, true),
    ];
  },
  () => {
    const a = rnd(3, 6);
    const b = rnd(6, 9);
    return [`${a} åsnor bär ${b} krus var. Hur många krus bär de tillsammans?`, mkTimes(a, b, true)];
  },
  () => {
    const n = rnd(3, 8);
    const q = rnd(4, 9);
    const story = `${n * q} bröd delas lika mellan ${n} arbetare. Hur många bröd får var och en?`;
    return [story, mkDivFact(n, q, true)];
  },
];

const mkSmall = tale(SMALL);

export const story1: Method = { id: 'story1', make: mkSmall, levels: levels(mkSmall) };
