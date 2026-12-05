// The stone tablet rose in front of the torch at a sealed door, so the player's own light was hidden while they worked.
import type { Bot } from '../bot.ts';
import { painted } from '../checks/painted.ts';

// where Thot stands on his wall: his beak and his far edge
const IBIS = 580;
const BEAK = IBIS + 26;
const IBIS_END = IBIS + 172;

const FLAME_HALF = 16;

// the stretch of wall between the torch and Thot's panel, in the scene's own measures
const WALL = { left: 150, right: 370, top: -90, bottom: -30 };
const LIT = 60;
const BAR_MARGIN = 8;

// The first view once had a black bar down the lit wall: a foreground pillar that read as a shadow with nothing to cast it.
// Between the torch and Thot's panel the wall must not go dark and then light again.
function darkBar(bot: Bot, fails: string[]): void {
  const { scene } = bot.thot;
  const { canvas, pixels } = painted(bot);
  const k = canvas.width / scene.size.W;

  const x0 = Math.round(scene.sx(WALL.left) * k);
  const w = Math.round(scene.sx(WALL.right) * k) - x0;
  const y0 = Math.round(scene.sy(WALL.top) * k);
  const h = Math.round(scene.sy(WALL.bottom) * k) - y0;
  const data = pixels(x0, y0, w, h);

  // how bright each column of the stretch is
  const bright = Array.from({ length: w }, (_, i) => {
    let sum = 0;
    for (let j = 0; j < h; j++) for (let c = 0; c < 3; c++) sum += data[(j * w + i) * 4 + c];
    return sum / h;
  });

  if (Math.max(...bright) < LIT) {
    fails.push('the wall beside the torch is not lit at the start, so the dark bar check sees nothing');
  }

  for (let i = BAR_MARGIN; i < w - BAR_MARGIN; i++) {
    const before = Math.max(...bright.slice(0, i));
    const after = Math.max(...bright.slice(i + 1));

    if (bright[i] < 0.3 * Math.min(before, after)) {
      fails.push('a dark bar stands in the lit wall beside the torch at the start');
      break;
    }
  }
}

// Thot's wall: the sum must sit clear of the ibis, and the columns not being worked on must dim (the fade-in used to
// pin every digit at full strength).
async function lesson(bot: Bot, fails: string[]): Promise<void> {
  const { thot, win } = bot;
  const { scene, screen } = thot;

  await thot.step(2);
  const sum = screen.wall.getBoundingClientRect();
  const beak = scene.sx(BEAK);

  if (sum.right > beak - 4) {
    fails.push(
      `the sum (right edge ${Math.round(sum.right)}) runs into the ibis beak at ${Math.round(beak)}`,
    );
  }
  if (sum.left < 0 || scene.sx(IBIS_END) > scene.size.W) fails.push('the sum or the ibis is off screen');

  bot.key(' ');
  await thot.step(1);
  await bot.real(1500);

  const dim = [...screen.wall.querySelectorAll('.c')].find(c => c.textContent && !c.classList.contains('hi'));
  if (!dim || +win.getComputedStyle(dim).opacity > 0.6) {
    fails.push('columns that are not in focus stay at full strength on the wall');
  }
}

async function flameBesideTablet(bot: Bot, fails: string[]): Promise<void> {
  const { thot } = bot;
  const { scene, screen } = thot;
  const width = scene.size.W;

  for (const n of [1, 2]) {
    if (!(await bot.until(() => bot.atDoor(n)))) {
      fails.push(`never reached door ${n}`);
      break;
    }
    await thot.step(4);

    const tablet = screen.slab.getBoundingClientRect();
    const x = scene.sx(scene.torch.x);
    const half = FLAME_HALF * scene.scale();
    const flame = [Math.round(x - half), Math.round(x + half)];
    const slab = [Math.round(tablet.left), Math.round(tablet.right)];

    if (flame[1] > slab[0] && flame[0] < slab[1]) {
      fails.push(`door ${n}: flame ${flame} is behind the tablet ${slab}`);
    } else if (flame[0] < 0 || flame[1] > width) fails.push(`door ${n}: flame ${flame} is off screen`);
  }
}

export async function torch(bot: Bot): Promise<string[]> {
  const fails: string[] = [];

  await bot.home();
  darkBar(bot, fails);
  bot.pick('add');

  // a failed pretest must lead to Thot's lesson
  if (!(await bot.until(bot.wallUp, { wrong: () => !bot.thot.scene.awake }))) {
    return ['a missed pretest never led to the wall lesson'];
  }

  await lesson(bot, fails);
  await flameBesideTablet(bot, fails);
  return fails;
}
