// n of three stars
export const stars = (n: number): string =>
  `<span class="stars" aria-label="${n} av 3 stjärnor">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
