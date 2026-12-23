// Prüft alle Level: node pruefe.js
const E = require('./engine.js');
const LEVELS = require('./levels.js');

let fehler = 0;
const namen = new Set();
LEVELS.forEach((roh, nr) => {
  const probleme = [];
  const lv = E.ladeLevel(roh);
  if (namen.has(lv.name)) probleme.push('Name doppelt');
  namen.add(lv.name);
  if (!E.feld(lv, lv.x0, lv.y0) || lv.dir0 < 0) probleme.push('Start ungültig');
  if (!lv.anzahl) probleme.push('kein Schalter');

  const flach = E.kuerzeste(lv); // kürzeste Lösung ohne Unterprogramme
  const [haupt, p1, p2] = lv.plaetze;
  const helfer = (p1 > 0) + (p2 > 0);
  if (flach === Infinity) probleme.push('unlösbar');
  else if (!helfer) {
    if (flach > haupt) probleme.push(`braucht ${flach} Befehle, hat nur ${haupt} Plätze`);
  } else {
    // Ohne Wiederholung darf es nicht passen (einfach verteilen kostet je Helfer einen Aufruf).
    if (flach <= haupt + p1 + p2 - helfer) probleme.push(`ohne Wiederholung lösbar (${flach} Befehle)`);
    if (!lv.loesung) probleme.push('loesung fehlt');
  }
  if (lv.loesung) {
    const [main, a, b] = lv.loesung.map(E.zerlege);
    if (main.length > haupt || a.length > p1 || b.length > p2) probleme.push('loesung passt nicht in die Plätze');
    let sieg = false;
    for (const s of E.ablauf(lv, { main, p1: a, p2: b })) sieg = !!s.sieg;
    if (!sieg) probleme.push('loesung schaltet nicht alle Schalter an');
    if (lv.farben) { // dieselbe Lösung ohne Farben darf nicht reichen, sonst sind die Farben überflüssig
      const ohne = l => l.map(t => t.replace(/[gp]$/, ''));
      let auch = false;
      for (const s of E.ablauf(lv, { main: ohne(main), p1: ohne(a), p2: ohne(b) })) auch = !!s.sieg;
      if (auch) probleme.push('loesung geht auch ohne Farben');
    }
  }

  fehler += probleme.length;
  console.log(`${String(nr + 1).padStart(2)}  ${lv.name.padEnd(20)} kürzeste ${String(flach).padStart(2)}  Plätze ${lv.plaetze.join('/').padEnd(7)} ${probleme.length ? 'FEHLER: ' + probleme.join('; ') : 'ok'}`);
});
console.log(fehler ? `\n${fehler} FEHLER` : `\nAlle ${LEVELS.length} Level in Ordnung.`);
process.exit(fehler ? 1 : 0);
