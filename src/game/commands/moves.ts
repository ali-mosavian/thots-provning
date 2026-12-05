// What more than one command does on the way: walking to a place, gold flying to the purse, a dead torch catching.
import type { Game } from '../context.ts';

export const GOLD = 'rgba(255,205,110,';
export const TURQUOISE = 'rgba(95,224,207,';

export async function travel(ctx: Game, x: number): Promise<void> {
  ctx.audio.music('travel');
  await ctx.scene.walkTo(x);
  ctx.audio.music('calm');
}

// `n` coins from a point on screen to the purse, one after the other; each is counted as it lands.
export function coins(ctx: Game, n: number, x: number, y: number): Promise<void[]> {
  const { scene, screen, audio, progress } = ctx;
  const [toX, toY] = screen.goldAt();

  const coin = async (i: number) => {
    await scene.fly(x, y, toX, toY, GOLD, 4, 0.5 + i * 0.07);
    progress.addGold(1);
    screen.gold(progress.gold, true);
    audio.sfx.coin();
  };

  return Promise.all(Array.from({ length: n }, (_, i) => coin(i)));
}

// Dead wall torches catch when their obstacle is won: a held breath with no music, then fire.
export async function kindle({ clock, audio }: Game, block: { fire: number }): Promise<void> {
  if (block.fire == 1) return;

  audio.music('still');
  await clock.wait(900);
  audio.sfx.ignite();
  clock.tween(block, 'fire', 1, 1500);
}
