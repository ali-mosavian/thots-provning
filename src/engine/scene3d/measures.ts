// World units and x are those of the flat scene; y points up here, so a flat y is −Y. One unit is about a
// centimetre. The floor is HALF below the height the scene is drawn around and the ceiling ROOF above it; the
// hall is 2 × DEPTH wide and begins at START.
export const HALF = 150;
export const ROOF = 270;
export const DEPTH = 190;
export const START = -700;
export const TALL = HALF + ROOF;
export const MIDDLE = (ROOF - HALF) / 2; // the height of the hall's middle

export const FOV = 55;
// how much of the world one unit of distance shows, top to bottom
export const SPAN = 2 * Math.tan((FOV * Math.PI) / 360);

// the eyes are behind the player's place, the torch a reach ahead of them in the left hand
export const BEHIND = 70;
export const REACH = 130;
export const HAND = -46;

export const NEAR = 190; // how close the eyes come to a door to read the signs on it
export const DEEP = 380; // how far down a pit goes

/** The slow beat every sealed sign and Thot's carving glow to. */
export const pulse = (t: number): number => 0.7 + 0.3 * Math.sin(t * 2.4);
