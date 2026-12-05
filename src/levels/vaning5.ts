// Våning 5 · Geometri (Matematik Alfa, kapitel 5). See game/level.ts for the format.
import { chamber, trial } from '../game/level.ts';
import type { Floor } from '../game/types.ts';

export default {
  id: 'v5',
  name: 'Våning 5',
  title: 'Geometri',
  hall: 'Repsträckarnas sal',
  look: 'fields',
  lure: 'Här är salen öppen mot Nilen, och en vassbåt bär dig över vattnet.',
  prize: 'Mätrepet',
  chambers: [
    chamber({
      id: 'ruler',
      title: 'Mätstaven',
      skill: 'ruler',
      demo: ['ruler', 0, 47],
      intro:
        'Repsträckarnas sal. Varje år mätte de upp fälten på nytt när Nilen sjunkit undan. Jag mäter från nollan.',
      way: ['door', 'ferry', 'bars', 'door'],
      explain:
        'Mät tre saker hemma med en linjal. Förklara för en vuxen: varför börjar man vid 0 och inte vid 1?',
    }),
    chamber({
      id: 'length',
      title: 'Enheternas trappa',
      skill: 'length',
      demo: ['length', 2, 4, 3],
      intro: 'Meter, decimeter, centimeter, millimeter. Varje steg ner i trappan är tio gånger fler.',
      way: ['ferry', 'door', 'stones', 'bars'],
      explain: 'Förklara för en vuxen: blir talet större eller mindre när du byter till en mindre enhet?',
    }),
    chamber({
      id: 'lensum',
      title: 'Samma mått',
      skill: 'lensum',
      demo: ['lensum', 2, 4, 2, 30],
      intro: 'Två rep av olika slag. Innan jag räknar gör jag om dem till samma enhet.',
      way: ['bars', 'ferry', 'door', 'ferry'],
      explain: 'Förklara för en vuxen: varför är 2 m + 30 cm inte 32?',
    }),
    chamber({
      id: 'shapes',
      title: 'Formernas kammare',
      skill: 'shapes',
      demo: ['shapes', 'rätvinklig'],
      intro: 'Figurerna känns igen på sina sidor, sina hörn och sina räta vinklar.',
      way: ['door', 'stones', 'ferry', 'bars'],
      explain: 'Förklara för en vuxen: varför är en kvadrat också en rektangel?',
    }),
    chamber({
      id: 'perimeter',
      title: 'Repet runt fältet',
      skill: 'perimeter',
      demo: ['perimeter', 8, 5],
      intro: 'Omkrets. Repsträckarna lägger repet runt hela fältet.',
      way: ['ferry', 'bars', 'door', 'ferry'],
      explain: 'Förklara för en vuxen: hur räknar du ut omkretsen av en rektangel?',
    }),
    chamber({
      id: 'area',
      title: 'Fältets plattor',
      skill: 'area',
      demo: ['area', 6, 4, true],
      intro: 'Area. Hur många plattor behövs för att täcka fältet?',
      way: ['stones', 'door', 'ferry', 'bars'],
      explain: 'Förklara för en vuxen: vad är skillnaden mellan omkrets och area?',
    }),
  ],
  trial: trial({
    id: 'trial5',
    title: 'Prövningen: lantmätarnas port',
    tasks: [
      ['ruler', 2],
      ['length', 1],
      ['perimeter', 1],
      ['shift', 1],
      ['shapes', 1],
      ['lensum', 1],
      ['area', 2],
      ['mean', 1],
      ['length', 2],
    ],
    way: ['door', 'ferry', 'stones', 'bars', 'door', 'ferry', 'bars', 'stones', 'ferry'],
    done: 'Våning 5 är klar',
    explain:
      'Mätrepet är ditt, och trappan till våning 6 är öppen. Mät ett rum hemma och räkna ut dess omkrets och area.',
  }),
} satisfies Floor;
