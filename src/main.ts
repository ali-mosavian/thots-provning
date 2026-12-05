// Composition root: builds the parts, hands them to each other, and starts the visit.
import { readAddress } from './app/address.ts';
import { soundStrides } from './app/footfall.ts';
import { createLoop } from './app/loop.ts';
import { peekOf } from './app/peeks.ts';
import { chooseScene } from './app/scene.ts';
import { openStorage } from './app/storage.ts';
import { createVisit } from './app/visit.ts';
import { createDebug } from './debug.ts';
import { createAudio, MUSIC } from './engine/audio.ts';
import { createClock } from './engine/clock.ts';
import { bindInput, createBus } from './engine/input.ts';
import './game/commands.ts';
import { createGame } from './game/context.ts';
import { createFacts } from './game/facts.ts';
import { createProgress } from './game/progress.ts';
import { createScope } from './game/scope.ts';
import './game/vault.ts';
import { LEVELS, rooms } from './levels/index.ts';
import { createBoard } from './ui/board.ts';
import { find } from './ui/dom.ts';
import { createMap } from './ui/map.ts';
import { createScreen } from './ui/screen.ts';
import { createVault } from './ui/vault.ts';
import { createWall } from './ui/wall.ts';

const address = readAddress(location);
const stage = find(document, '#stage');

const clock = createClock();
const bus = createBus();
const audio = createAudio();
const screen = createScreen(stage);
const canvas = find<HTMLCanvasElement>(stage, '#cv');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene = await chooseScene({ stage, canvas, clock, calm }, address.deep);
stage.classList.add(scene.kind == '3d' ? 'deep' : 'flat');

const slab = createBoard(screen.sheet, 'slab');
const wall = createWall(screen.wall, scene, clock);
const map = createMap(screen.map, bus);
const vault = createVault(screen.vault);

// the title says so while saved progress is fetched
const storage = openStorage(address.fresh);
screen.loading(true);
await storage.ready;
screen.loading(false);
const progress = createProgress(storage);
const facts = createFacts(storage);

const parts = { clock, scene, audio, screen, slab, wall, vault, progress, facts };
const scope = createScope(bus);
const game = createGame({ ...parts, listen: scope.listen });
const peek = peekOf(address.asked);
const visit = createVisit({ ...parts, stage, map, game, scope, levels: LEVELS, rooms, peek });
const loop = createLoop(clock, scene);

function fit(): void {
  scene.resize();
  if (screen.solving) game.fitTablet();
}

soundStrides(scene, audio);
bindInput(stage, bus);
bus.on('sound', () => screen.sound(audio.toggle()));
if (address.mute) screen.sound(audio.toggle());
bus.on('back', visit.abandon);
addEventListener('resize', fit);
new ResizeObserver(fit).observe(stage);

window.__thot = createDebug({ ...parts, bus, map, ctx: game, LEVELS, MUSIC }, visit.floor, loop.tick);

// the floor is built before the scene is first measured and drawn
visit.open();
fit();
loop.start();
void visit.start();
