// How a time is said and written.
export const HOURS = ['tolv', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva'];

const PAST: Record<number, string> = {
  0: '',
  5: 'fem över ',
  10: 'tio över ',
  15: 'kvart över ',
  20: 'tjugo över ',
  25: 'fem i halv ',
  30: 'halv ',
  35: 'fem över halv ',
  40: 'tjugo i ',
  45: 'kvart i ',
  50: 'tio i ',
  55: 'fem i ',
};

// From 25 past, the hour named is the one that is coming.
export const namesNextHour = (m: number): boolean => m >= 25;

export const said = (h: number, m: number): string => PAST[m] + HOURS[(h + (namesNextHour(m) ? 1 : 0)) % 12];

// Minutes with two digits, and a time as it is written: 9.05.
export const mm = (m: number): string => String(m).padStart(2, '0');
export const hm = (h: number, m: number): string => `${h}.${mm(m)}`;

// The hour after h on the clock face.
export const next = (h: number): number => (h % 12) + 1;
