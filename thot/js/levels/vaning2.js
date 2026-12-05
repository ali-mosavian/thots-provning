// Våning 2 · De fyra räknesätten (Matematik Alfa, kapitel 2). See game/level.js for the format.
import { chamber, trial } from '../game/level.js';

const RIGHT = 'Jag skriver talen under varandra och börjar alltid längst till höger.';

export default {
  id: 'v2', name: 'Våning 2', title: 'De fyra räknesätten', hall: 'Den förseglade gången', look: 'sealed', lure: 'Här sjunker hissar i schakt när sanden väger rätt, och en kammare ligger i mörker.',
  prize: 'Räknebrädet',
  chambers: [
    chamber({ id: 'add', title: 'Addition med uppställning', skill: 'add', demo: ['add', 47, 38],
      intro: `Jag är Thot. ${RIGHT}`, way: ['door', 'lift', 'lift', 'lift'], dark: true, numerals: true,
      explain: 'Förklara för en vuxen: varför skriver man en minnessiffra, och var ska den stå?' }),
    chamber({ id: 'sub', title: 'Subtraktion med uppställning', skill: 'sub', demo: ['sub', 82, 47],
      intro: `Subtraktion. ${RIGHT} Det översta talet är det jag har.`, way: ['bars', 'door', 'stones', 'door'], numerals: true,
      explain: 'Förklara för en vuxen: vad händer med tiotalet när du växlar?' }),
    chamber({ id: 'steps', title: 'Addition och subtraktion i flera steg', skill: 'add3', demo: ['add3', 36, 27, 18],
      intro: 'Tre tal går lika bra som två. Alla ental räknas ihop först.',
      doors: [0, ['word', 0], 1, ['word', 0], ['sub', 1]], way: ['door', 'stones', 'bars', 'bridge', 'door'],
      explain: 'Förklara för en vuxen: hur vet du om en uppgift är addition eller subtraktion?' }),
    chamber({ id: 'mul', title: 'Multiplikation med uppställning', skill: 'mul', demo: ['mul', 23, 4],
      intro: 'Multiplikation. Talet står överst, och det jag multiplicerar med står under entalen.', way: ['bridge', 'lift', 'lift', 'stones'],
      explain: 'Förklara för en vuxen: varför multiplicerar man först och lägger till minnessiffran sedan?' }),
    chamber({ id: 'mulsteps', title: 'Multiplikation i flera steg', skill: 'mulsteps', demo: ['mulsteps', 24, 3, '+', 15],
      intro: 'Två steg: först multiplikationen, sedan räknar jag vidare med svaret.', doors: [0, 0, 1, 1], way: ['stones', 'bars', 'door', 'bridge'],
      explain: 'Förklara för en vuxen: vilket steg räknade du först, och varför?' }),
    chamber({ id: 'div', title: 'Kort division', skill: 'div', demo: ['div', 36, 2],
      intro: 'Division. Här börjar jag längst till vänster, med den största talsorten.', way: ['lift', 'bars', 'bridge', 'stones'],
      explain: 'Förklara för en vuxen: vad gör man med det som blir över när en siffra är delad?' }),
    chamber({ id: 'rest', title: 'Division med rest', skill: 'rest', demo: ['rest', 23, 5],
      intro: 'Ibland går det inte jämnt ut. Det som blir över kallas rest.', doors: [0, 0, 1, 1], way: ['door', 'stones', 'bridge', 'bars'],
      explain: 'Förklara för en vuxen: varför kan resten aldrig vara större än talet du delar med?' }),
    chamber({ id: 'longdiv', title: 'Lång division', skill: 'longdiv', demo: ['longdiv', 96, 4],
      intro: 'Samma delning, uppställd steg för steg: dela, multiplicera, subtrahera, ta ner.', doors: [0, 0, 1], way: ['lift', 'lift', 'bars'],
      explain: 'Förklara för en vuxen: vilka fyra steg upprepas i lång division?' }),
    chamber({ id: 'eq', title: 'Vilka tal är x?', skill: 'eq', demo: ['eq', 'add', 125, 300],
      intro: 'Likhetstecknet är en våg. Det väger lika mycket på båda sidor.', doors: [0, 0, 1, 1], way: ['stones', 'lift', 'bars', 'bridge'],
      explain: 'Förklara för en vuxen: vad betyder likhetstecknet?' }),
  ],
  trial: trial({ id: 'trial', title: 'Prövningen: porten till trappan',
    tasks: [['add', 2], ['sub', 2], ['word', 1], ['mul', 2], ['div', 2], ['word', 1], ['rest', 1], ['eq', 1]],
    way: ['door', 'bridge', 'bars', 'stones', 'door', 'bars', 'bridge', 'stones'],
    done: 'Våning 2 är klar',
    explain: 'Trappan till våning 3 är öppen. Berätta för en vuxen vilken metod som var svårast, och visa hur du gör den.' }),
};
