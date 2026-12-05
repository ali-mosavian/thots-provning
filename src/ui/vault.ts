// The table wall: a stone for every pair of factors, and above it the question being asked.
// It shows what it is told; which stone is gold is the game's to say.
import { keyOf } from '../math/table.ts';
import { find } from './dom.ts';
import type { VaultView, Verdict } from './types.ts';

const FACTORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const stone = (a: number, b: number): string => `<s data-k="${keyOf(a, b)}" data-a="${a}" data-b="${b}"></s>`;

// the question, then a head row of factors, then a row of stones for each factor
const markup = (): string =>
  `<p class="q"><span class="f"></span><b class="v"></b></p>` +
  `<div class="stones"><i></i>${FACTORS.map(n => `<i>${n}</i>`).join('')}` +
  FACTORS.map(a => `<i>${a}</i>` + FACTORS.map(b => stone(a, b)).join('')).join('') +
  '</div>';

export function createVault(el: HTMLElement): VaultView {
  el.innerHTML = markup();

  const question = find(el, '.f');
  const answer = find(el, '.v');
  const stones = [...el.querySelectorAll<HTMLElement>('s')];
  const factOf = (s: HTMLElement) => s.dataset.k ?? '';

  // what stands in the answer: the digits typed so far, and how they were judged (ok · bad · shown)
  function typed(text: string | number, how: Verdict = ''): void {
    answer.textContent = String(text);
    answer.className = 'v ' + how;
  }

  return {
    // `stone` gives the look of each fact's stone
    show(look) {
      stones.forEach(s => {
        s.className = look(factOf(s));
      });
      question.textContent = '';
      answer.textContent = '';
      answer.className = 'v';
      el.hidden = false;
    },

    hide() {
      el.hidden = true;
    },

    // both stones of a fact change together: 6 · 7 is also 7 · 6
    paint(key, look, shine) {
      stones
        .filter(s => factOf(s) == key)
        .forEach(s => {
          s.className = look + (shine ? ' shine' : '');
        });
    },

    ask(a, b, key) {
      stones.forEach(s => s.classList.toggle('at', factOf(s) == key));
      question.textContent = `${a} · ${b} =`;
      typed('');
    },

    typed,

    rest() {
      stones.forEach(s => s.classList.remove('at'));
      question.textContent = '';
      typed('');
    },
  };
}
