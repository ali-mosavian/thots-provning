// Everything on screen that is not the corridor or a sheet: counters, Thot's words and picture,
// the keys, the tablet's rise, the cards. It shows what it is told and decides nothing.
import { picture } from './pictures.js';

const FLAME = 'M12 3c1 3.500 5 5.500 5 10.500a5 5 0 0 1-10 0c0-1.800.700-3 1.700-4.200.300 1.700.900 2.500 1.800 2.800C10 9.500 10.800 6 12 3z';
const ERASE = '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-5-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg>';

// n of three stars
export const stars = n => `<span class="stars" aria-label="${n} av 3 stjärnor">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;

export function createScreen(stage) {
  const $ = s => stage.querySelector(s), touch = matchMedia('(pointer:coarse)').matches;
  const cap = $('#cap'), hint = $('#hint'), keys = $('#keys'), slab = $('#slab'), pic = $('#pic'), end = $('#end');
  const gold = $('#gold'), key = $('#keyslot'), tor = $('#tor'), snd = $('#snd');
  keys.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => `<button data-k="${d}">${d}</button>`).join('') + `<button data-k="del" aria-label="Sudda">${ERASE}</button>`;
  hint.textContent = touch ? 'Tryck för att fortsätta' : 'Mellanslag för att fortsätta';
  grain();
  stage.tabIndex = -1; stage.focus({ preventScroll: true });

  // film grain over the scene, and a lighter grain in the stone of the tablet
  function grain() {
    const n = document.createElement('canvas'); n.width = n.height = 160;
    const c = n.getContext('2d'), im = c.createImageData(160, 160);
    const fill = (lo, span) => { for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = lo + Math.random() * span; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); return `url(${n.toDataURL()})`; };
    $('.grain').style.backgroundImage = fill(150, 105);
    slab.style.backgroundImage = fill(226, 29) + ',' + getComputedStyle(slab).backgroundImage;
  }
  const centre = el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; };

  return {
    touch, slab, sheet: $('#sheet'), wall: $('#wall'), map: $('#map'), vault: $('#vault'),
    goldAt: () => centre(gold), keyAt: () => centre(key),
    say(text, tip) { cap.className = tip ? 'tip' : ''; cap.innerHTML = text.split(' ').map((w, i) => `<span style="animation-delay:${i * 38}ms">${w}</span>`).join(' '); },
    hint(on) { hint.hidden = !on; },
    // the same picture again is left as it is, so that it does not start over
    picture(p) { const key = JSON.stringify(p ?? null); if (key == pic.dataset.key) return; pic.dataset.key = key; pic.innerHTML = picture(p); pic.hidden = !p; },
    input(on) { slab.classList.toggle('up', on); keys.classList.toggle('up', on); },
    // the tablet alone, when Thot is the one who writes on it
    tablet(on) { slab.classList.toggle('up', on); },
    // the keys alone, for answers that are not written on the tablet
    keys(on) { keys.classList.toggle('up', on); },
    get solving() { return slab.classList.contains('up'); },
    // how much room a sheet may take on the tablet
    room() { const s = stage.getBoundingClientRect(), pad = parseFloat(getComputedStyle(slab).paddingLeft); return { w: s.width - 32 - 2 * pad, h: s.height - keys.offsetHeight - 250, unit: s.width <= 700 ? 46 : 52 }; },
    place(text) { $('.place').textContent = text; },
    torches(n) { tor.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? '' : 'out'}"><path d="${FLAME}"/></svg>`).join(''); },
    gold(n, bump) { const b = gold.querySelector('b'); b.textContent = n; if (bump) { gold.classList.remove('bump'); void gold.offsetWidth; gold.classList.add('bump'); } },
    key(on) { key.classList.toggle('on', on); },
    sound(on) { snd.classList.toggle('off', !on); snd.querySelector('.w').style.display = on ? '' : 'none'; },
    back(on) { $('#back').hidden = !on; },
    title(on) { $('#title').classList.toggle('gone', !on); },
    // the title waits while saved progress is fetched
    loading(on) { $('#title .go').textContent = on ? 'Thot letar upp din väg …' : touch ? 'Tryck för att tända facklan' : 'Tryck mellanslag för att tända facklan'; },
    // `won` is what stands under the heading: the stars of the room just played
    card(head, text, button, won = '') { end.querySelector('h2').textContent = head; end.querySelector('.won').innerHTML = won; end.querySelector('.text').textContent = text; end.querySelector('button').textContent = button; end.hidden = false; },
    reset() { end.hidden = true; cap.innerHTML = ''; hint.hidden = true; this.picture(null); slab.classList.remove('up'); keys.classList.remove('up'); },
  };
}
