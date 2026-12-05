// The table wall: a stone for every pair of factors, and above it the question being asked.
// It shows what it is told; which stone is gold is the game's to say.
import { keyOf } from '../math/table.js';

const N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function createVault(el) {
  el.innerHTML = `<p class="q"><span class="f"></span><b class="v"></b></p><div class="stones"><i></i>${N.map(n => `<i>${n}</i>`).join('')}`
    + N.map(a => `<i>${a}</i>` + N.map(b => `<s data-k="${keyOf(a, b)}" data-a="${a}" data-b="${b}"></s>`).join('')).join('') + '</div>';
  const f = el.querySelector('.f'), v = el.querySelector('.v'), stones = [...el.querySelectorAll('s')];
  const of = key => stones.filter(s => s.dataset.k == key);
  return {
    // `stone` gives the look of each fact's stone
    show(stone) { stones.forEach(s => s.className = stone(s.dataset.k)); f.textContent = ''; v.textContent = ''; v.className = 'v'; el.hidden = false; },
    hide() { el.hidden = true; },
    // both stones of a fact change together: 6 · 7 is also 7 · 6
    paint(key, look, shine) { of(key).forEach(s => { s.className = look + (shine ? ' shine' : ''); }); },
    ask(a, b, key) { stones.forEach(s => s.classList.toggle('at', s.dataset.k == key)); f.textContent = `${a} · ${b} =`; this.typed(''); },
    // what stands in the answer: the digits typed so far, and how they were judged (ok · bad · shown)
    typed(text, how = '') { v.textContent = text; v.className = 'v ' + how; },
    rest() { stones.forEach(s => s.classList.remove('at')); f.textContent = ''; this.typed(''); },
  };
}
