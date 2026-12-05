// Våning 1 · Taluppfattning och huvudräkning (Matematik Alfa, kapitel 1). See game/level.ts for the format.
import { chamber, trial } from '../game/level.ts';
import type { Floor } from '../game/types.ts';

export default {
  id: 'v1',
  name: 'Våning 1',
  title: 'Tal och huvudräkning',
  hall: 'Skrivarnas sal',
  look: 'scribes',
  lure: 'Här hänger papyrus för gångarna, och de rullas upp när du räknar rätt.',
  prize: 'Skrivarens pensel',
  chambers: [
    chamber({
      id: 'place',
      title: 'Talens tecken',
      skill: 'place',
      demo: ['place', 3472, 2],
      intro:
        'Jag är Thot. Tio siffror räcker till alla tal, eftersom platsen bestämmer vad en siffra är värd.',
      way: ['scroll', 'door', 'scroll', 'bars'],
      numerals: true,
      explain: 'Förklara för en vuxen: varför behövs nollan i 3 047?',
    }),
    chamber({
      id: 'line',
      title: 'Mätrepet',
      skill: 'line',
      demo: ['line', 200, 20, 5, 3],
      intro:
        'Ett rep med knutar. Innan jag läser av pilen tar jag reda på hur långt det är mellan två knutar.',
      way: ['door', 'scroll', 'stones', 'scroll'],
      explain: 'Förklara för en vuxen: hur tar du reda på hur stort ett steg är på en tallinje?',
    }),
    chamber({
      id: 'headadd',
      title: 'Talsorter var för sig',
      skill: 'headadd',
      demo: ['headadd', 38, 47],
      intro: 'Addition i huvudet. Jag delar upp talen i tiotal och ental.',
      way: ['scroll', 'bars', 'scroll', 'door'],
      explain: 'Förklara för en vuxen: hur räknar du 38 + 47 i huvudet?',
    }),
    chamber({
      id: 'headsub',
      title: 'Räkna uppåt',
      skill: 'headsub',
      demo: ['headsub', 52, 38],
      intro: 'Subtraktion i huvudet. Skillnaden mellan två tal är vägen från det ena till det andra.',
      way: ['stones', 'scroll', 'door', 'scroll'],
      explain: 'Förklara för en vuxen: varför kan man räkna uppåt när det står minus?',
    }),
    chamber({
      id: 'times',
      title: 'Tabellernas sal',
      skill: 'times',
      demo: ['times', 7, 6],
      intro: 'Tabellen. Ett svårt tal i tabellen räknar jag ut från ett lättare.',
      way: ['bars', 'scroll', 'stones', 'door'],
      explain:
        'Gå till Tabellvalvet en liten stund varje dag. Förklara för en vuxen: varför är 7 · 6 samma som 6 · 7?',
    }),
    chamber({
      id: 'divfact',
      title: 'Delningens kammare',
      skill: 'divfact',
      demo: ['divfact', 4, 6],
      intro: 'Division. Samma stenar som i tabellen, lästa åt andra hållet.',
      way: ['scroll', 'door', 'bars', 'scroll'],
      explain: 'Förklara för en vuxen: hur hjälper multiplikationstabellen dig att dividera?',
    }),
    chamber({
      id: 'eq1',
      title: 'Vågens kammare',
      skill: 'eq1',
      demo: ['eq1', 'add', 8, 15],
      intro: 'Likhetstecknet är en våg. Det väger lika mycket på båda sidor.',
      doors: [0, 0, 1, 1],
      way: ['stones', 'scroll', 'bars', 'scroll'],
      explain: 'Förklara för en vuxen: vad betyder likhetstecknet?',
    }),
  ],
  trial: trial({
    id: 'trial1',
    title: 'Prövningen: skrivarnas port',
    tasks: [
      ['place', 1],
      ['headadd', 1],
      ['story1', 0],
      ['times', 2],
      ['line', 1],
      ['headsub', 1],
      ['story1', 1],
      ['divfact', 1],
      ['eq1', 1],
    ],
    way: ['scroll', 'bars', 'stones', 'door', 'scroll', 'bars', 'door', 'stones', 'scroll'],
    done: 'Våning 1 är klar',
    explain:
      'Skrivarens pensel är din, och trappan till våning 2 är öppen. Berätta för en vuxen vilken kammare som var svårast.',
  }),
} satisfies Floor;
