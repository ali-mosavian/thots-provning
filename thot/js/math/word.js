import { rnd, pick, input, problem } from './core.js';
import { mkAdd } from './add.js';
import { mkSub } from './sub.js';
import { mkMul } from './mul.js';
import { mkDiv } from './div.js';
import { mkHeadAdd, mkHeadSub, mkTimes, mkDivFact } from './number.js';

// Textuppgift: choose the operation first, then work it out.
const OPS = [['+', 'addition', 'Två mängder läggs ihop.'], ['−', 'subtraktion', 'Något tas bort.'], ['·', 'multiplikation', 'Samma antal tas flera gånger.'], ['/', 'division', 'Något delas lika.']];
const STORIES = [
  () => { const a = rnd(124, 489), b = rnd(113, 389); return [`Skrivaren räknar ${a} krus i det ena förrådet och ${b} krus i det andra. Hur många krus finns det?`, mkAdd(a, b)]; },
  () => { const a = rnd(311, 889), b = rnd(123, a - 100); return [`I förrådet står ${a} krus. ${b} krus bärs till templet. Hur många krus står kvar?`, mkSub(a, b)]; },
  () => { const a = rnd(13, 48), m = rnd(3, 6); return [`${m} bärare bär ${a} tegelstenar var. Hur många tegelstenar bär de tillsammans?`, mkMul(a, m)]; },
  () => { const n = rnd(2, 6), q = rnd(12, 48); return [`${n * q} bröd delas lika mellan ${n} arbetslag. Hur många bröd får varje lag?`, mkDiv(n * q, n)]; }];

// A tale: the stories to tell, by operation. `make(k, count)` asks for story k with `count` operations to choose from.
const tale = stories => (k, count = 4) => {
  const [story, next] = stories[k]();
  if (!next) return null;
  const [, name, why] = OPS[k];
  return problem({ text: story, ans: next.ans, result: next.result, intro: 'Läs texten och välj räknesätt.', then: () => next, thenSay: `Rätt, det är ${name}. Räkna nu ut svaret.`,
    layout: { kind: 'inline', story, parts: [...OPS.slice(0, count).flatMap(([s], i) => [...(i ? ['\u2003'] : []), `${i + 1}: ${s}`]), '\n', 'Räknesätt', input('pick')] },
    steps: [{ say: '', cells: [{ id: 'pick', v: k + 1, ask: 'Vilket räknesätt behövs? Skriv dess siffra.', hint: `${why} Det är ${name}: skriv ${k + 1}.` }] }] });
};
export const mkWord = tale(STORIES);

export const word = { id: 'word', make: mkWord, levels: [
  () => pick(() => mkWord(rnd(0, 1), 2)),
  () => pick(() => mkWord(rnd(0, 3), 4))] };

// The same choice with numbers for the head, for the floor below.
const SMALL = [
  () => { const a = rnd(26, 58), b = rnd(15, 38); return [`Skrivaren har ${a} papyrusrullar och får ${b} till. Hur många rullar har skrivaren nu?`, mkHeadAdd(a, b, true)]; },
  () => { const a = rnd(52, 94), b = rnd(16, 38); return [`I korgen ligger ${a} fikon. ${b} fikon äts upp. Hur många fikon är kvar?`, mkHeadSub(a, b, true)]; },
  () => { const a = rnd(3, 6), b = rnd(6, 9); return [`${a} åsnor bär ${b} krus var. Hur många krus bär de tillsammans?`, mkTimes(a, b, true)]; },
  () => { const n = rnd(3, 8), q = rnd(4, 9); return [`${n * q} bröd delas lika mellan ${n} arbetare. Hur många bröd får var och en?`, mkDivFact(n, q, true)]; }];
const mkSmall = tale(SMALL);
export const story1 = { id: 'story1', make: mkSmall, levels: [() => pick(() => mkSmall(rnd(0, 1), 2)), () => pick(() => mkSmall(rnd(0, 3), 4))] };
