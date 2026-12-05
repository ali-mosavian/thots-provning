// The cards the player chooses from: the map of a floor, the pyramid of all floors, and the page that tells a grown-up how it goes.
import { stars } from './screen.js';

const DAY = 864e5;
const ago = (t, now) => { const d = Math.floor(now / DAY) - Math.floor(t / DAY); return d < 1 ? 'i dag' : d == 1 ? 'i går' : `för ${d} dagar sedan`; };
const until = (t, now) => { const d = Math.ceil((t - now) / DAY); return d < 1 ? 'nu' : d == 1 ? 'i morgon' : `om ${d} dagar`; };

export function createMap(el, bus) {
  let items = [], at = 0, pick = null;
  const select = i => { at = (i + items.length) % items.length; items.forEach((b, k) => b.classList.toggle('on', k == at)); items[at].focus({ preventScroll: true }); items[at].scrollIntoView({ block: 'nearest' }); };
  const choose = id => { if (!pick || el.hidden) return; const done = pick; pick = null; el.hidden = true; done(id); };
  bus.on('open', choose);
  bus.on('move', dir => { if (!el.hidden) select(at + (dir == 'up' || dir == 'left' ? -1 : 1)); });
  bus.on('advance', via => { if (!el.hidden && via == 'key' && !items[at].disabled) choose(items[at].dataset.arg); });
  // Shows a card of buttons and resolves with the one opened; `first` is the button that starts selected.
  const show = (html, first) => { el.innerHTML = html; items = [...el.querySelectorAll('button')]; el.hidden = false; el.scrollTop = 0; select(Math.max(0, items.findIndex(first))); return new Promise(done => pick = done); };
  const link = (id, text) => `<button class="go quiet" data-act="open" data-arg="${id}">${text}</button>`;
  const won = (level, progress) => [...level.chambers, level.trial].reduce((n, c) => n + progress.stars(c), 0);

  return {
    get open() { return !el.hidden; },
    // A floor: its side rooms first, always open, then every chamber as a sealed door, then the trial. Resolves with the id
    // of the room opened, or `floors`. `notes` says what stands beside a room's name instead of its stars, by id; `above` is the next floor up.
    choose(level, progress, notes = {}, above) {
      const all = level.chambers.every(c => progress.isDone(c.id)), next = level.chambers.find(c => !progress.isDone(c.id)) ?? level.trial;
      const row = (c, i, locked) => `<li${c.wide ? ' class="wide"' : ''}><button data-act="open" data-arg="${c.id}" class="${progress.isDone(c.id) ? 'done' : ''}"${locked ? ' disabled' : ''}>
        <span class="n">${c.mark ?? i + 1}</span><span class="t">${c.title}</span><span class="s">${notes[c.id] ?? (locked ? 'Låst' : stars(progress.stars(c)))}</span></button></li>`;
      return show(`<p class="over">${level.name} · ${level.hall}</p><h2>${level.title}</h2><p class="lure">${level.lure}</p><p class="key">★ klar · ★★ fyra av fem rätt direkt · ★★★ du kan det en annan dag</p><ol>`
        + level.side.map(c => row({ ...c, wide: true, mark: '✦' })).join('') + level.chambers.map((c, i) => row(c, i)).join('') + row({ ...level.trial, wide: true, mark: '★' }, 0, !all) + '</ol>'
        + (above ? `<p class="lure up">Ovanför: <b>${above.hall}</b>. ${above.lure}</p>` : '') + link('floors', 'Hela pyramiden'), b => b.dataset.arg == next.id);
    },
    // The pyramid, its top floor at the top. Resolves with the id of the floor opened, or `report`.
    floors(levels, progress, here) {
      const row = (l, i) => `<li style="--w:${52 + 9.6 * (levels.length - 1 - i)}%"><button data-act="open" data-arg="${l.id}" class="${progress.isDone(l.trial.id) ? 'done' : ''}">
        <span class="n">${i + 1}</span><span class="t">${l.title}<small>${progress.isDone(l.trial.id) ? `✦ ${l.prize}` : l.hall}</small></span><span class="s">★ ${won(l, progress)}/${3 * (l.chambers.length + 1)}</span></button></li>`;
      return show(`<p class="over">Thots prövning</p><h2>Pyramiden</h2><p>En våning för varje kapitel i boken. Välj den som klassen arbetar med.</p><ol class="floors">`
        + levels.map(row).reverse().join('') + '</ol>' + link('report', 'Så går det'), b => b.dataset.arg == here);
    },
    // For a grown-up: every chamber with its stars and how its skill stands. Resolves when it is closed.
    report(levels, progress, now = Date.now()) {
      const line = c => { const k = c.skill && progress.skill(c.skill); return `<tr><th>${c.title}</th><td>${stars(progress.stars(c))}</td><td>${k ? `${k.right} av ${k.of}` : '–'}</td><td>${k ? ago(k.seen ?? now, now) : '–'}</td><td>${k ? until(k.due, now) : '–'}</td></tr>`; };
      return show(`<p class="over">För en vuxen</p><h2>Så går det</h2><p><b>Rätt direkt</b> är de senaste uppgifterna som löstes utan hjälp på första försöket, av högst tio. <b>Repetition</b> är när Thot frågar igen i minnesrummet.</p>`
        + levels.map(l => `<table><caption>${l.name} · ${l.title}</caption><tr><td></td><td>Stjärnor</td><td>Rätt direkt</td><td>Senast</td><td>Repetition</td></tr>${[...l.chambers, l.trial].map(line).join('')}</table>`).join('')
        + link('floors', 'Tillbaka'), () => true);
    },
  };
}
