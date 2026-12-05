// Numbers, the words for them, and chance.
export const PLACE = ['ental', 'tiotal', 'hundratal', 'tusental'];

export const cap = (s: string): string => s[0].toUpperCase() + s.slice(1);

export const rnd = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));

export const any = <T>(list: readonly T[]): T => list[rnd(0, list.length - 1)];

export const digs = (n: number): number[] => String(n).split('').map(Number);

// The digits of n in `width` columns, with nothing in the columns before it.
export function pad(n: number, width: number): (number | null)[] {
  const digits = digs(n);
  return Array<number | null>(width - digits.length)
    .fill(null)
    .concat(digits);
}

// Makes one until it can be built and is the kind asked for.
export function pick<T>(make: () => T | null | false | undefined, ok: (made: T) => boolean = () => true): T {
  for (;;) {
    const made = make();
    if (made && ok(made)) return made;
  }
}

// Thousands stand apart, with a space that never breaks the number: 12 000.
export const sp = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
