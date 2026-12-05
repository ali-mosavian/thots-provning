// A frame with the game in it. What a driver makes or measures there must be the frame's own: an element of the
// frame is no HTMLElement of this page, and a key made here is no KeyboardEvent there.
const GAME = '../index.html';

const POLL_MS = 50;
const POLLS = 400;

type Realm = Pick<typeof globalThis, 'KeyboardEvent' | 'MessageChannel' | 'DOMPoint' | 'HTMLElement'>;

export type FrameWindow = Window & Realm;

export interface Frame {
  el: HTMLIFrameElement;
  win: FrameWindow;
}

const pause = (ms: number): Promise<void> => new Promise(resume => setTimeout(resume, ms));

// Resolves once the game is up. `address` is what follows the page's name: ?fresh&mute, #3d.
export function openGame(width: number, height: number, address: string): Promise<Frame> {
  return new Promise((up, failed) => {
    const el = document.createElement('iframe');
    el.style.cssText = `width:${width}px;height:${height}px;border:0`;
    el.src = GAME + address;

    el.onload = async () => {
      if (!el.contentWindow) return failed(new Error('the frame has no window'));

      // the DOM types give a window none of its constructors
      const win = el.contentWindow as FrameWindow;
      for (let i = 0; i < POLLS && !win.__thot; i++) await pause(POLL_MS);

      up({ el, win });
    };

    document.body.appendChild(el);
  });
}
