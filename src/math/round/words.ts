// The zeros of 10, 100 and 1 000, and how they are counted in words.
export const zerosOf = (k: number): number => String(k).length - 1;

export const places = (count: number): string => (count == 1 ? 'plats' : 'platser');

export const noll = (count: number): string => `${count} ${count == 1 ? 'nolla' : 'nollor'}`;
