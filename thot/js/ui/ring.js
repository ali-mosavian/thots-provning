// The ring drawn around what is being worked on: a loop of radius r around the line through the points, in order.
// It bends with the line, so it does not swallow what lies in the bend the way a hull around the points would.
export function ringPath(points, r) {
  const f = v => +v.toFixed(2), arc = `A${f(r)} ${f(r)} 0 0 1 `;
  const at = (p, o, k = r) => `${f(p.x + o.x * k)} ${f(p.y + o.y * k)}`;
  // the left-hand side of the walk through P; with y pointing down, (dy, −dx) points left
  const side = P => {
    const n = P.slice(1).map((q, i) => { const p = P[i], d = Math.hypot(q.x - p.x, q.y - p.y); return { x: (q.y - p.y) / d, y: (p.x - q.x) / d }; });
    let s = at(P[0], n[0]);
    for (let i = 1; i < P.length - 1; i++) {
      const a = n[i - 1], b = n[i];
      // turning right, the left side is the outside of the bend and gets a round corner; turning left, the two sides meet in a point
      s += a.x * b.y - a.y * b.x > 1e-6 ? `L${at(P[i], a)}${arc}${at(P[i], b)}` : `L${at(P[i], { x: a.x + b.x, y: a.y + b.y }, r / (1 + a.x * b.x + a.y * b.y))}`;
    }
    return { path: s + `L${at(P.at(-1), n.at(-1))}`, start: at(P[0], n[0]) };
  };
  const out = side(points), back = side([...points].reverse());
  return `M${out.path}${arc}${back.path}${arc}${out.start}Z`;
}
