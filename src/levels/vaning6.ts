// Våning 6 · Volym och vikt (Matematik Alfa, kapitel 6). See game/level.ts for the format.
import { chamber, trial } from '../game/level.ts';
import type { Floor } from '../game/types.ts';

export default {
  id: 'v6',
  name: 'Våning 6',
  title: 'Volym och vikt',
  hall: 'Vågens sal',
  look: 'scales',
  lure: 'Här uppe lyser stjärnorna in, och vägen går över en våg som måste väga jämnt.',
  prize: 'Maats fjäder',
  chambers: [
    chamber({
      id: 'volume',
      title: 'Krusen',
      skill: 'volume',
      demo: ['volume', 0, 1, 3],
      intro:
        'Vågens sal, högst upp. Liter, deciliter, centiliter, milliliter: tio små krus fyller ett större.',
      way: ['door', 'balance', 'bars', 'balance'],
      explain:
        'Leta upp en förpackning hemma och läs hur mycket den rymmer. Förklara för en vuxen: hur många deciliter är det?',
    }),
    chamber({
      id: 'volsum',
      title: 'Fyll förrådet',
      skill: 'volsum',
      demo: ['volsum', 0, 1, 2, 5],
      intro: 'Krus av olika storlek töms i samma kar. Samma enhet först, sedan räknar jag.',
      way: ['balance', 'door', 'bridge', 'bars'],
      explain: 'Förklara för en vuxen: varför är 2 l + 5 dl inte 7?',
    }),
    chamber({
      id: 'weight',
      title: 'Vikterna',
      skill: 'weight',
      demo: ['weight', 1, 3, 3],
      intro: 'Kilogram, hektogram, gram. Tio hekto på ett kilo, hundra gram på ett hekto.',
      way: ['bars', 'balance', 'door', 'balance'],
      explain: 'Förklara för en vuxen: hur många gram är ett kilogram, och hur många hekto?',
    }),
    chamber({
      id: 'wsum',
      title: 'Väg upp',
      skill: 'wsum',
      demo: ['wsum', 1, 3, 2, 300],
      intro: 'Här väger Thot. Vikter räknas ihop först när de har samma enhet.',
      way: ['balance', 'bridge', 'balance', 'door'],
      explain: 'Väg något hemma tillsammans med en vuxen, och säg vikten både i kilogram och i gram.',
    }),
  ],
  trial: trial({
    id: 'trial6',
    title: 'Den sista prövningen: hjärtat och fjädern',
    tasks: [
      ['headsub', 1],
      ['mul', 1],
      ['timediff', 1],
      ['estimate', 3],
      ['area', 2],
      ['volume', 2],
      ['wsum', 2],
      ['times', 2],
      ['div', 1],
      ['eq4', 1],
    ],
    way: ['scroll', 'door', 'sun', 'bars', 'grain', 'bridge', 'ferry', 'door', 'balance', 'balance'],
    done: 'Pyramiden är din',
    explain:
      'Hjärtat vägde lika lätt som fjädern. Du har gått genom hela pyramiden, och Thot skriver ditt namn bland skrivarna. Det du har lärt dig hålls vid liv i minnesrummet och i Tabellvalvet.',
  }),
} satisfies Floor;
