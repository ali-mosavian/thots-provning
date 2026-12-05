// Devices in, intents out. Nothing here knows what a digit or a tap means to the game.
export function createBus() {
  const subs = {};
  return {
    on(type, fn) { (subs[type] ??= new Set).add(fn); return () => subs[type].delete(fn); },
    emit(type, arg) { [...subs[type] ?? []].forEach(fn => fn(arg)); },
  };
}

// Intents: digit(d) · erase · advance(via) · move(dir) · pick(cellId) · back · sound · open(id)
export function bindInput(stage, bus) {
  stage.addEventListener('pointerdown', e => { if (!e.target.closest('button')) bus.emit('advance', 'pointer'); });
  stage.addEventListener('click', e => {
    const d = e.target.closest('button')?.dataset;
    if (!d) return;
    if (d.k) bus.emit(d.k == 'del' ? 'erase' : 'digit', d.k);
    else if (d.id) bus.emit('pick', d.id);
    else if (d.act) bus.emit(d.act, d.arg ?? 'pointer');
  });
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (/^\d$/.test(k)) bus.emit('digit', k);
    else if (k == 'Backspace' || k == 'Delete') { e.preventDefault(); bus.emit('erase'); }
    // Enter and space never click the focused button; they are the same intent everywhere
    else if (k == ' ' || k == 'Enter') { e.preventDefault(); bus.emit('advance', 'key'); }
    else if (k.startsWith('Arrow')) { e.preventDefault(); bus.emit('move', k.slice(5).toLowerCase()); }
    else if (k == 'Escape') bus.emit('back');
    else if (k == 'm' || k == 'M') bus.emit('sound');
  });
}
