// Våning 4 · Numerisk räkning (Matematik Alfa, kapitel 4). See game/level.js for the format.
import { chamber, trial } from '../game/level.js';

export default {
  id: 'v4', name: 'Våning 4', title: 'Stora tal och överslag', hall: 'Förrådens sal', look: 'stores', lure: 'Här står krukor höga som du, och korn fyller gångarna tills luckan i golvet öppnas.', prize: 'Förrådets sigill',
  chambers: [
    chamber({ id: 'shift', title: 'Tio, hundra, tusen', skill: 'shift', demo: ['shift', 37, 100],
      intro: 'Förrådens sal, där talen är stora. Gånger tio, hundra eller tusen flyttar siffrorna. Siffrorna själva ändras inte.', way: ['grain', 'door', 'stones', 'grain'],
      explain: 'Förklara för en vuxen: vad händer med siffrorna när ett tal multipliceras med 100?' }),
    chamber({ id: 'zeros', title: 'Tal som slutar på noll', skill: 'zeros', demo: ['zeros', 30, 400],
      intro: 'Tal med nollor på slutet. Jag räknar utan nollorna först och sätter tillbaka dem sedan.', way: ['door', 'grain', 'bars', 'grain'],
      explain: 'Förklara för en vuxen: varför har 50 · 40 tre nollor i svaret?' }),
    chamber({ id: 'round', title: 'Närmaste knut', skill: 'round', demo: ['round', 347, 10],
      intro: 'Avrundning. Talet ligger mellan två knutar på repet, och jag väljer den närmaste.', way: ['stones', 'grain', 'door', 'grain'],
      explain: 'Förklara för en vuxen: åt vilket håll avrundas 450 till närmaste hundratal, och varför?' }),
    chamber({ id: 'estimate', title: 'Skrivarens blick', skill: 'estimate', demo: ['estimate', 389, 512, '+', 100],
      intro: 'Överslag. En skrivare ser på ett ögonblick ungefär vad svaret blir.', doors: [0, 1, 2, 2], way: ['grain', 'bars', 'grain', 'stones'],
      explain: 'Förklara för en vuxen: när har du nytta av ett överslag?' }),
    chamber({ id: 'share', title: 'Brödets delar', skill: 'share', demo: ['share', 4, 3],
      intro: 'Andel. Ett bröd skuret i lika stora delar: skrivarna räknade med sådana delar.', way: ['bars', 'grain', 'door', 'stones'],
      explain: 'Förklara för en vuxen: vad står under strecket i en andel, och vad står över?' }),
    chamber({ id: 'eq4', title: 'Vågen med stora tal', skill: 'eq4', demo: ['eq4', 'add', 250, 900],
      intro: 'Vågen igen. Stora tal väger på samma sätt som små.', doors: [0, 0, 1, 1], way: ['grain', 'stones', 'grain', 'bars'],
      explain: 'Förklara för en vuxen: hur får du x ensamt i 30 · x = 1 200?' }),
  ],
  trial: trial({ id: 'trial4', title: 'Prövningen: förrådens port',
    tasks: [['shift', 1], ['estimate', 3], ['zeros', 1], ['round', 2], ['timediff', 1], ['share', 1], ['estimate', 3], ['eq4', 1], ['mul', 1]],
    way: ['grain', 'bars', 'stones', 'door', 'grain', 'bars', 'stones', 'door', 'grain'],
    done: 'Våning 4 är klar',
    explain: 'Förrådets sigill är ditt, och trappan till våning 5 är öppen. Gör ett överslag tillsammans med en vuxen nästa gång ni handlar.' }),
};
