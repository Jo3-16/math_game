// Reine Spiel-Logik ohne Oberfläche – von index.html und pruefe.js genutzt.
// Befehle: V vorwärts, L/R drehen, S springen, A Generator abschalten, 1/2 Unterprogramm P1/P2.
// Joker-Level: Ein Aufruf kann ein Argument mitgeben, klein geschrieben direkt dahinter ("1v" = P1 mit ↑).
// X im Unterprogramm führt das mitgegebene Argument aus, "1x" reicht das eigene Argument weiter.
const E = (() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // Richtung 0=N 1=O 2=S 3=W

  function ladeLevel(l) {
    let anzahl = 0;
    const felder = l.karte.map(zeile => zeile.trim().split(/\s+/).map(t =>
      t === '.' ? null : { h: parseInt(t, 10), s: t.endsWith('*') ? anzahl++ : -1 }));
    return {
      name: l.name, hinweis: l.hinweis || '', plaetze: l.plaetze, loesung: l.loesung, joker: !!l.joker,
      felder, anzahl, breite: Math.max(...felder.map(z => z.length)),
      x0: l.start[0], y0: l.start[1], dir0: 'NOSW'.indexOf(l.start[2]),
    };
  }

  // Programmtext in Befehle zerlegen: "1vR1" -> ["1v", "R", "1"]
  const zerlege = s => s.match(/[12][a-z]?|./g) || [];
  const feld = (lv, x, y) => (lv.felder[y] || [])[x] || null;
  const start = lv => ({ x: lv.x0, y: lv.y0, dir: lv.dir0, an: 0 }); // an = Bitmaske der Schalter
  const gewonnen = (lv, z) => z.an === 2 ** lv.anzahl - 1;

  // Ein Befehl. Geht er nicht (Wand, Abgrund, kein Schalter), bleibt der Zustand gleich und ok ist false.
  function wende(lv, z, b) {
    let { x, y, dir, an } = z, ok = true;
    if (b === 'L') dir = (dir + 3) % 4;
    else if (b === 'R') dir = (dir + 1) % 4;
    else if (b === 'V' || b === 'S') {
      const nx = x + DX[dir], ny = y + DY[dir], nach = feld(lv, nx, ny);
      const d = nach ? nach.h - feld(lv, x, y).h : NaN;
      ok = b === 'V' ? d === 0 : d === 1 || d < 0; // vorwärts nur eben; Sprung 1 hoch oder beliebig runter
      if (ok) { x = nx; y = ny; }
    } else if (b === 'A') {
      const s = feld(lv, x, y).s;
      ok = s >= 0;
      if (ok) an ^= 1 << s; // umlegen: an <-> aus
    }
    return { z: { x, y, dir, an }, ok };
  }

  // Lässt das Programm Schritt für Schritt laufen. Endet sofort, wenn alle Schalter an sind.
  function* ablauf(lv, prog) {
    let z = start(lv);
    const gesehen = new Set(); // gleicher Zustand + gleiche Stelle im Programm = Endlosschleife
    const stapel = [['main', 0]]; // je Rahmen: Programmteil, nächste Stelle, mitgegebenes Argument
    while (stapel.length) {
      const f = stapel[stapel.length - 1], liste = prog[f[0]];
      if (f[1] >= liste.length) { stapel.pop(); continue; }
      const key = JSON.stringify([z, stapel]);
      if (gesehen.has(key) || stapel.length > 50) { yield { z, ende: 'kreis' }; return; }
      gesehen.add(key);
      const i = f[1]++, b = liste[i];
      let ok = true;
      if (b[0] === '1' || b[0] === '2') {
        const arg = b[1] === 'x' ? f[2] : b[1] && b[1].toUpperCase(); // x reicht das eigene Argument weiter
        if (f[1] >= liste.length) stapel.pop(); // letzter Befehl: Rahmen nicht aufheben
        stapel.push([b[0] === '1' ? 'p1' : 'p2', 0, arg]);
      } else if (b === 'X') { // Joker: ohne mitgegebenes Argument passiert nichts
        if (f[2]) ({ z, ok } = wende(lv, z, f[2])); else ok = false;
      } else ({ z, ok } = wende(lv, z, b));
      const sieg = gewonnen(lv, z);
      yield { z, wo: f[0], i, b, ok, sieg };
      if (sieg) return;
    }
  }

  // Kürzeste Befehlsfolge ganz ohne Unterprogramme (Breitensuche), Infinity wenn unlösbar.
  function kuerzeste(lv) {
    const key = z => `${z.x},${z.y},${z.dir},${z.an}`;
    let rand = [start(lv)], tiefe = 0;
    const gesehen = new Set([key(rand[0])]);
    while (rand.length) {
      const neu = [];
      for (const z of rand) {
        if (gewonnen(lv, z)) return tiefe;
        for (const b of 'VLRSA') {
          const r = wende(lv, z, b);
          if (r.ok && !gesehen.has(key(r.z))) { gesehen.add(key(r.z)); neu.push(r.z); }
        }
      }
      rand = neu; tiefe++;
    }
    return Infinity;
  }

  return { ladeLevel, zerlege, feld, start, gewonnen, wende, ablauf, kuerzeste };
})();
if (typeof module !== 'undefined') module.exports = E;
