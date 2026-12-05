// The ring drawn around what is being worked on: a loop of radius r around the line through the points,
// in order. It bends with the line, so it does not swallow what lies in the bend the way a hull around
// the points would.

export interface RingPoint {
  x: number;
  y: number;
}

const STRAIGHT = 1e-6; // a turn smaller than this is no turn

const round = (v: number) => +v.toFixed(2);

export function ringPath(points: readonly RingPoint[], r: number): string {
  const arc = `A${round(r)} ${round(r)} 0 0 1 `;
  const at = (p: RingPoint, o: RingPoint, k = r) => `${round(p.x + o.x * k)} ${round(p.y + o.y * k)}`;

  // the left-hand side of the walk through P; with y pointing down, (dy, −dx) points left
  const side = (P: readonly RingPoint[]) => {
    const normals = P.slice(1).map((q, i) => {
      const p = P[i];
      const length = Math.hypot(q.x - p.x, q.y - p.y);
      return { x: (q.y - p.y) / length, y: (p.x - q.x) / length };
    });
    const start = at(P[0], normals[0]);

    let path = start;
    for (let i = 1; i < P.length - 1; i++) {
      const a = normals[i - 1];
      const b = normals[i];
      // turning right, the left side is the outside of the bend and gets a round corner;
      // turning left, the two sides meet in a point
      if (a.x * b.y - a.y * b.x > STRAIGHT) path += `L${at(P[i], a)}${arc}${at(P[i], b)}`;
      else path += `L${at(P[i], { x: a.x + b.x, y: a.y + b.y }, r / (1 + a.x * b.x + a.y * b.y))}`;
    }

    return { path: path + `L${at(P[P.length - 1], normals[normals.length - 1])}`, start };
  };

  const out = side(points);
  const back = side([...points].reverse());
  return `M${out.path}${arc}${back.path}${arc}${out.start}Z`;
}
