// What the address asks for. The words after # are joined by hyphens: `3d` draws the floor in depth, a scene's
// name plays only that scene. ?fresh starts without saved progress and saves nothing; ?mute starts with the sound
// off, as the tests do.
export interface Address {
  asked: ReadonlySet<string>;
  deep: boolean;
  fresh: boolean;
  mute: boolean;
}

export function readAddress({ hash, search }: Pick<Location, 'hash' | 'search'>): Address {
  const asked = new Set(hash.slice(1).split('-'));
  const query = new URLSearchParams(search);

  return { asked, deep: asked.has('3d'), fresh: query.has('fresh'), mute: query.has('mute') };
}
