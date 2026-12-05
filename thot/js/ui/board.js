// A board draws any problem layout and remembers what has been written on it.
// Two skins share it: the stone tablet ('slab', cells are buttons) and Thot's wall ('wall').
import { ringPath } from './ring.js';
import { picture } from './pictures.js';

const el = (tag, cls, text) => { const d = document.createElement(tag); d.className = cls; if (text != null) d.textContent = text; return d; };

// One renderer per layout kind. A new kind of sheet is a new entry here.
const LAYOUTS = {
  grid(L, b) {
    b.root.style.setProperty('--c', L.cols);
    for (const row of L.rows) row.line ? b.root.append(b.rule('div', 'line')) : row.cells.forEach(c => b.root.append(b.cell(c, row.sm)));
  },
  inline(L, b) {
    let row = el('div', 'row');
    for (const p of L.parts) p === '\n' ? (b.root.append(row), row = el('div', 'row')) : row.append(b.part(p));
    b.root.append(row);
  },
};

export function createBoard(root, skin) {
  let problem = null, cells = {}, vals = {}, sel = null, shown = [], rules = [], ringCol = null, ringEl = null;
  const b = {
    root,
    rule(tag, cls) { const d = el(tag, cls); rules.push(d); return d; },
    cell(c, sm) {
      const small = sm || c?.sm ? ' sm' : '';
      if (!c) return el('div', 'c' + small);
      let d;
      if (c.id) { d = cells[c.id] = el(skin == 'slab' ? 'button' : 'div', 'c in' + small); d.dataset.id = c.id; d.setAttribute('aria-label', small ? 'Minnessiffra' : 'Svarsruta'); }
      else { d = el('div', 'c fx' + small + (c.cls ? ' ' + c.cls : ''), c.v); shown.push(d); }
      if (c.col != null) d.dataset.col = c.col;
      if (c.ring) d.dataset.ring = '';
      if (c.sup) { const lift = el('span', 'sup'); lift.append(d); return lift; }
      return d;
    },
    part(p) {
      if (typeof p == 'string') { const d = el('span', 'tx fx', p); shown.push(d); return d; }
      // a picture that is part of the question: as tall as its drawing asks in the sheet's own unit, but never so wide that a phone must shrink the whole sheet
      if (p.pic) { const d = el('span', 'pix fx'); d.innerHTML = picture(p.pic); const [, , w, h] = d.firstChild.getAttribute('viewBox').split(' '); d.style.setProperty('--k', Math.min(h / 27, 6.4 * h / w)); shown.push(d); return d; }
      if (!p.frac) return b.cell(p);
      const f = el('span', 'frac'), num = el('span', 'num'), den = el('span', 'den');
      p.frac[0].forEach(x => num.append(b.part(x))); p.frac[1].forEach(x => den.append(b.part(x)));
      if (p.frac[0].some(x => x?.sup)) f.classList.add('lifted');
      f.append(num, b.rule('span', 'bar'), den);
      return f;
    },
  };
  const svg = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  // An empty carry box is left out. The loop runs through the middle of each cell, in the order they stand. It is measured in the sheet's own
  // boxes so that it keeps its place while the wall is scaled by the camera.
  function drawRing(fresh) {
    const els = ringCol == null ? [] : [...root.querySelectorAll('[data-ring]')].filter(e => (e.dataset.col == ringCol || e.dataset.col == '*') && (!e.dataset.id || vals[e.dataset.id] != null));
    if (!els.some(e => e.dataset.col == ringCol)) return ringEl?.remove();
    ringEl ??= svg('svg', { class: 'ring', preserveAspectRatio: 'none' });
    const path = ringEl.firstChild ?? ringEl.appendChild(svg('path', { pathLength: 1 })), u = parseFloat(getComputedStyle(root).getPropertyValue('--u'));
    const mids = els.map(e => { let x = 0, y = 0; for (let n = e; n && n != root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x: x + e.offsetWidth / 2, y: y + e.offsetHeight / 2 }; });
    ringEl.setAttribute('viewBox', `0 0 ${root.clientWidth} ${root.clientHeight}`);
    path.setAttribute('d', ringPath(mids, u * .38)); path.setAttribute('stroke-width', Math.max(2.5, u * .06));
    if (!ringEl.isConnected) root.append(ringEl);
    if (fresh) { path.classList.remove('new'); path.getBoundingClientRect(); path.classList.add('new'); }
  }
  const stepCol = id => problem.steps.find(s => s.cells.some(c => c.id == id))?.col;
  const retrigger = (d, cls) => { d.classList.remove(cls); void d.offsetWidth; d.classList.add(cls); };

  return {
    el: root,
    get problem() { return problem; }, get vals() { return vals; }, get sel() { return sel; },
    cell: id => cells[id], shown: () => shown, rules: () => rules,
    show(p) {
      problem = p; cells = {}; vals = {}; sel = null; shown = []; rules = []; ringCol = ringEl = null;
      root.className = `sheet ${p.layout.kind} ${skin}`; root.replaceChildren();
      // the task in words, or the whole expression when the sheet works on one part of it
      if (p.layout.story) { const s = el('p', 'story fx', p.layout.story); shown.push(s); root.append(s); }
      LAYOUTS[p.layout.kind](p.layout, b);
    },
    // Shrinks the unit until the sheet fits; returns the factor.
    fit(unit, maxW, maxH) {
      root.style.setProperty('--u', unit + 'px');
      const f = Math.min(1, maxW / root.offsetWidth, maxH / root.offsetHeight);
      root.style.setProperty('--u', unit * f + 'px');
      drawRing();
      return f;
    },
    set(id, v) { vals[id] = String(v); cells[id].textContent = v; retrigger(cells[id], 'new'); drawRing(); },
    clear(id) { delete vals[id]; cells[id].textContent = ''; cells[id].classList.remove('new'); drawRing(); },
    // the ring follows the selected box: it goes around what that box's step works on
    select(id) { cells[sel]?.classList.remove('sel'); sel = id; cells[id]?.classList.add('sel'); this.ring(id == null ? null : stepCol(id)); },
    ring(col = null) { const fresh = col !== ringCol; ringCol = col; drawRing(fresh); },
    focus(col) { root.classList.toggle('focus', col != null); root.querySelectorAll('[data-col]').forEach(c => c.classList.toggle('hi', c.dataset.col == col || c.dataset.col == '*')); },
    flag(ids, cls, stagger = 0) { ids.forEach((id, i) => { cells[id].classList.remove('new'); cells[id].style.animationDelay = i * stagger + 'ms'; retrigger(cells[id], cls); }); },
    unflag(ids, cls) { ids.forEach(id => cells[id].classList.remove(cls)); },
    // The nearest box in a direction, by where the boxes are on screen, so it works for every layout.
    neighbor(dir) {
      if (!sel) return null;
      const a = cells[sel].getBoundingClientRect(), [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
      let best = null, score = Infinity;
      for (const id in cells) {
        const r = cells[id].getBoundingClientRect(), x = r.left + r.width / 2 - a.left - a.width / 2, y = r.top + r.height / 2 - a.top - a.height / 2;
        const along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx);
        if (along > 4 && along + 3 * across < score) { score = along + 3 * across; best = id; }
      }
      return best;
    },
  };
}
