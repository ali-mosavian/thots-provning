// Våning 3 · Tid och statistik (Matematik Alfa, kapitel 3). See game/level.js for the format.
import { chamber, trial } from '../game/level.js';

export default {
  id: 'v3', name: 'Våning 3', title: 'Tid och statistik', hall: 'Solens sal', look: 'sun', lure: 'Här faller dagsljus genom taket, och portarna öppnas när en spegel kastar solen på dem.', prize: 'Solskivan',
  chambers: [
    chamber({ id: 'clock', title: 'Soluret', skill: 'clock', demo: ['clock', 2, 30],
      intro: 'Solens sal. Den korta visaren visar timmen och den långa minuterna.', way: ['sun', 'door', 'bridge', 'sun'],
      explain: 'Förklara för en vuxen: varför skrivs halv tre som 2.30 och inte 3.30?' }),
    chamber({ id: 'day24', title: 'Dygnets tecken', skill: 'day24', demo: ['day24', 15, 0],
      intro: 'Ett dygn har 24 timmar. En digital klocka räknar dem alla, från 0 till 24.', way: ['door', 'sun', 'bars', 'sun'],
      explain: 'Förklara för en vuxen: vad är klockan när en digital klocka visar 19.30?' }),
    chamber({ id: 'timediff', title: 'Vattenuret', skill: 'timediff', demo: ['timediff', 9, 40, 11, 15],
      intro: 'Hur lång tid går mellan två klockslag? Jag hoppar till nästa hela timme först.', doors: [0, 1, 1, 2], way: ['sun', 'bridge', 'sun', 'door'],
      explain: 'Förklara för en vuxen: varför blir 1 h 50 min + 20 min inte 1 h 70 min?' }),
    chamber({ id: 'timeunits', title: 'Kalendern', skill: 'timeunits', demo: ['timeunits', 1, 3],
      intro: 'Tiden har egna enheter, och de går inte i tiotal: 60 sekunder, 60 minuter, 24 timmar, 7 dygn.', way: ['bars', 'sun', 'door', 'bridge'],
      explain: 'Förklara för en vuxen: hur många timmar och minuter är 100 minuter?' }),
    chamber({ id: 'chart', title: 'Skördens tavla', skill: 'chart', demo: ['chart', 5, [20, 35, 10, 25], ['korn', 'vete', 'lin', 'dadlar'], 'read', 1],
      intro: 'Ett diagram. Innan jag läser av en stapel tittar jag på axelns steg.', way: ['sun', 'door', 'bars', 'sun'],
      explain: 'Förklara för en vuxen: vad tittar du på först i ett diagram?' }),
    chamber({ id: 'mean', title: 'Rättvis delning', skill: 'mean', demo: ['mean', [4, 7, 6, 3]],
      intro: 'Medelvärdet är vad var och en får när allt delas lika.', way: ['bridge', 'sun', 'door', 'sun'],
      explain: 'Förklara för en vuxen: hur räknar du ut ett medelvärde, och vad gör du med ett värde som är 0?' }),
  ],
  trial: trial({ id: 'trial3', title: 'Prövningen: solens port',
    tasks: [['clock', 2], ['timediff', 1], ['chart', 2], ['day24', 1], ['rest', 1], ['mean', 1], ['timeunits', 1], ['timediff', 2], ['word', 1]],
    way: ['sun', 'bridge', 'bars', 'door', 'sun', 'bars', 'bridge', 'door', 'sun'],
    done: 'Våning 3 är klar',
    explain: 'Solskivan är din, och trappan till våning 4 är öppen. Visa en vuxen hur du räknar ut hur lång tid något tar.' }),
};
