// World units: one is about a centimetre. The wall carving is centred on WALLX.
export const WALLX = 580;
export const FLOOR = 150;
export const CEIL = -150;

// Thot's beak tip and eye, from the middle of his panel
export const BEAK = [26, 24] as const;
export const EYE = [127, -52] as const;

export const STEP = { w: 46, h: 32, n: 18 }; // the flight beyond the gate
export const LANDING = 540; // the landing it ends on
export const STRIDE = 112; // one step on level ground
export const PACE = 290; // units walked in a second
export const APART = 900; // from one obstacle to the next: room for each to be a place of its own

// A shaft is SHAFT.w wide, and each lift in it ends one landing, SHAFT.drop, below the last.
export const SHAFT = { w: 560, drop: 340 };

export const BAY = 280; // the least wall a hall needs to stand something against
