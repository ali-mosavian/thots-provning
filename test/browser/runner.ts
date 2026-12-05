// Opens the game in frames of several sizes, plays each as a bot, and prints "ok" or the failures.
import type { Thot } from '../../src/debug.ts';
import { find } from '../../src/ui/dom.ts';
import { createBot } from './bot.ts';
import { openGame, type Frame } from './frame.ts';
import type { Job } from './job.ts';
import { halls } from './jobs/halls.ts';
import { keys } from './jobs/keys.ts';
import { stars } from './jobs/stars.ts';
import { start } from './jobs/start.ts';
import { torch } from './jobs/torch.ts';
import { tour } from './jobs/tour.ts';
import { vault } from './jobs/vault.ts';
import { reason } from './reason.ts';

// The game is drawn flat unless the address says #3d. The torch checks measure the flat scene's own geometry;
// the keys and one tour run on the scene a player gets, the other tour keeps the scene in depth playable to its end.
const JOBS: readonly Job[] = [
  { name: 'torch', width: 375, height: 812, kind: '2d', play: torch },
  { name: 'torch', width: 900, height: 600, kind: '2d', play: torch },
  { name: 'torch', width: 1280, height: 720, kind: '2d', play: torch },
  { name: 'keys', width: 900, height: 600, kind: '2d', play: keys },
  { name: 'vault', width: 375, height: 667, kind: '2d', play: vault },
  { name: 'stars', width: 375, height: 667, kind: '2d', play: stars },
  { name: 'halls', width: 375, height: 667, kind: '2d', play: halls },
  { name: 'tour', width: 375, height: 812, kind: '2d', play: tour(['v2']) },
  { name: 'tour', width: 900, height: 600, kind: '3d', play: tour(['v2']) },
  { name: 'floors', width: 375, height: 667, kind: '2d', play: tour(['v1', 'v3']) },
  { name: 'floors', width: 375, height: 667, kind: '2d', play: tour(['v4', 'v5', 'v6']) },
];

// ?only=vault runs the jobs of that name alone
const only = new URLSearchParams(location.search).get('only');
const asked = ({ name }: { name: string }): boolean => !only || name == only;

const out = find(document, '#out');
const fails: string[] = [];
let left = 0;

function verdict(): void {
  out.textContent = fails.length ? 'FAIL\n' + fails.join('\n') : 'ok';
}

function done(): void {
  left--;
  if (left) out.textContent = `running, ${left} left`;
  // a job can end before the header has been read, so the verdict waits for it
  else void charset.finally(verdict);
}

// The local server once sent no charset, so the page opened on its own was read as Latin-1 and the title showed "PRÄ‡¶VNING".
// An iframe inherits this page's encoding and cannot show that, so the header is read instead.
async function checkCharset(): Promise<void> {
  const response = await fetch('../index.html');
  const type = response.headers.get('content-type') || '';

  if (!/utf-8/i.test(type)) fails.push(`the page is served without a UTF-8 charset (${type})`);
}

// What must hold of every frame before anything is played in it.
function checkFrame({ win }: Frame, { name, width, height, kind }: Job): void {
  // not there if the game never came up
  const thot: Thot | undefined = win.__thot;

  // the tests once played the game's sound aloud, six games at once, every time they ran
  if (thot?.audio.on) fails.push(`${width}px ${name}: the sound is on while testing`);

  // Outside the artifact viewer nothing zeroed the body's margin: the stage stood 8 px in from every edge and lost
  // its last 16 px.
  const r = find(win.document, '#stage').getBoundingClientRect();
  if (r.left || r.top || r.width != width || r.height != height) {
    const stage = [r.left, r.top, r.width, r.height];
    fails.push(`${width}px ${name}: the stage does not fill the window (${stage})`);
  }

  if (thot?.scene.kind != kind) {
    fails.push(`${width}px ${name}: the scene is ${thot?.scene.kind}, not ${kind}`);
  }
}

async function run(job: Job): Promise<void> {
  const { name, width, height, kind } = job;
  const frame = await openGame(width, height, '?fresh&mute' + (kind == '3d' ? '#3d' : ''));
  const told = (message: string) => fails.push(`${width}px ${name} ${kind}: ${message}`);

  checkFrame(frame, job);
  try {
    (await job.play(createBot(frame.win))).forEach(told);
  } catch (e) {
    told(`crashed: ${reason(e)}`);
  }
  done();
}

async function runStart(): Promise<void> {
  for (const message of await start.play()) fails.push(`${start.width}px ${start.name}: ${message}`);
  done();
}

const runs = [...JOBS.filter(asked).map(job => () => run(job)), ...(asked(start) ? [runStart] : [])];
left = runs.length;

const charset = checkCharset();
runs.forEach(begin => void begin());
