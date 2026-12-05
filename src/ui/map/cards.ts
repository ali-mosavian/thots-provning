// The markup of the cards: the map of a floor, the pyramid of all floors, and the page for a grown-up.
import { stars } from '../stars.ts';
import type { MapLevel, MapNotes, MapProgress, MapRoom } from '../types.ts';

const DAY = 864e5;

// The JavaScript broke the line inside every row's button; kept,
// so that the markup is the same to the letter.
const BREAK = '\n        ';

function ago(t: number, now: number): string {
  const days = Math.floor(now / DAY) - Math.floor(t / DAY);
  return days < 1 ? 'i dag' : days == 1 ? 'i går' : `för ${days} dagar sedan`;
}

function until(t: number, now: number): string {
  const days = Math.ceil((t - now) / DAY);
  return days < 1 ? 'nu' : days == 1 ? 'i morgon' : `om ${days} dagar`;
}

const link = (id: string, text: string): string =>
  `<button class="go quiet" data-act="open" data-arg="${id}">${text}</button>`;

const graded = (level: MapLevel): MapRoom[] => [...level.chambers, level.trial];

const won = (level: MapLevel, progress: MapProgress): number =>
  graded(level).reduce((n, room) => n + progress.stars(room), 0);

interface Door {
  room: MapRoom;
  mark: string | number;
  wide?: boolean;
  locked?: boolean;
}

// A floor: its side rooms first, always open, then every chamber as a sealed door, then the trial.
// `notes` says what stands beside a room's name instead of its stars, by id; `above` is the next floor up.
export function floorCard(level: MapLevel, progress: MapProgress, notes: MapNotes, above?: MapLevel): string {
  const all = level.chambers.every(room => progress.isDone(room.id));

  const door = ({ room, mark, wide, locked }: Door) => {
    const beside = notes[room.id] ?? (locked ? 'Låst' : stars(progress.stars(room)));
    return (
      `<li${wide ? ' class="wide"' : ''}>` +
      `<button data-act="open" data-arg="${room.id}" class="${progress.isDone(room.id) ? 'done' : ''}"${locked ? ' disabled' : ''}>` +
      BREAK +
      `<span class="n">${mark}</span><span class="t">${room.title}</span><span class="s">${beside}</span></button></li>`
    );
  };

  const doors =
    level.side.map(room => door({ room, mark: '✦', wide: true })).join('') +
    level.chambers.map((room, i) => door({ room, mark: i + 1 })).join('') +
    door({ room: level.trial, mark: '★', wide: true, locked: !all });

  return (
    `<p class="over">${level.name} · ${level.hall}</p><h2>${level.title}</h2><p class="lure">${level.lure}</p>` +
    `<p class="key">★ klar · ★★ fyra av fem rätt direkt · ★★★ du kan det en annan dag</p>` +
    `<ol>${doors}</ol>` +
    (above ? `<p class="lure up">Ovanför: <b>${above.hall}</b>. ${above.lure}</p>` : '') +
    link('floors', 'Hela pyramiden')
  );
}

// The pyramid, its top floor at the top.
export function pyramidCard(levels: readonly MapLevel[], progress: MapProgress): string {
  const floor = (level: MapLevel, i: number) => {
    const passed = progress.isDone(level.trial.id);
    return (
      `<li style="--w:${52 + 9.6 * (levels.length - 1 - i)}%">` +
      `<button data-act="open" data-arg="${level.id}" class="${passed ? 'done' : ''}">` +
      BREAK +
      `<span class="n">${i + 1}</span>` +
      `<span class="t">${level.title}<small>${passed ? `✦ ${level.prize}` : level.hall}</small></span>` +
      `<span class="s">★ ${won(level, progress)}/${3 * (level.chambers.length + 1)}</span></button></li>`
    );
  };

  return (
    `<p class="over">Thots prövning</p><h2>Pyramiden</h2>` +
    `<p>En våning för varje kapitel i boken. Välj den som klassen arbetar med.</p>` +
    `<ol class="floors">${levels.map(floor).reverse().join('')}</ol>` +
    link('report', 'Så går det')
  );
}

// For a grown-up: every chamber with its stars and how its skill stands.
export function reportCard(levels: readonly MapLevel[], progress: MapProgress, now: number): string {
  const line = (room: MapRoom) => {
    const skill = room.skill ? progress.skill(room.skill) : null;
    return (
      `<tr><th>${room.title}</th><td>${stars(progress.stars(room))}</td>` +
      `<td>${skill ? `${skill.right} av ${skill.of}` : '–'}</td>` +
      `<td>${skill ? ago(skill.seen ?? now, now) : '–'}</td>` +
      `<td>${skill ? until(skill.due, now) : '–'}</td></tr>`
    );
  };

  const table = (level: MapLevel) =>
    `<table><caption>${level.name} · ${level.title}</caption>` +
    `<tr><td></td><td>Stjärnor</td><td>Rätt direkt</td><td>Senast</td><td>Repetition</td></tr>` +
    `${graded(level).map(line).join('')}</table>`;

  return (
    `<p class="over">För en vuxen</p><h2>Så går det</h2>` +
    `<p><b>Rätt direkt</b> är de senaste uppgifterna som löstes utan hjälp på första försöket, av högst tio. <b>Repetition</b> är när Thot frågar igen i minnesrummet.</p>` +
    levels.map(table).join('') +
    link('floors', 'Tillbaka')
  );
}
