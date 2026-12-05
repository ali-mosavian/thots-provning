/** A fixed scatter in 0..1 for a pair of whole numbers. */
export function hash(i: number, j: number): number {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

export const smoothstep = (u: number): number => u * u * (3 - 2 * u);
