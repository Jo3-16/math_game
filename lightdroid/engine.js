// Reine Spiel-Logik ohne Oberfläche – von index.html und pruefe.js genutzt.
// Befehle: V vorwärts, L/R drehen, S springen, A Generator abschalten, 1/2 Unterprogramm P1/P2.
// Joker-Level: Ein Aufruf kann ein Argument mitgeben, klein geschrieben direkt dahinter ("1v" = P1 mit ↑).
// X im Unterprogramm führt das mitgegebene Argument aus, "1x" reicht das eigene Argument weiter.
// Farb-Level: Felder können grün (g) oder lila (p) sein. Ein gefärbter Befehl (Farbe klein ganz hinten: "Rg", "2vp")
// läuft nur, solange der Droide auf einem Feld dieser Farbe steht – sonst wird er übersprungen.
const E = (() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // Richtung 0=N 1=O 2=S 3=W

  function ladeLevel(l) {
    let anzahl = 0;
    const felder = l.karte.map(zeile => zeile.trim().split(/\s+/).map(t =>
      t === '.' ? null : { h: parseInt(t, 10), s: t.includes('*') ? anzahl++ : -1, f: (t.match(/[gp]$/) || [''])[0] }));
    return {
      name: l.name, hinweis: l.hinweis || '', plaetze: l.plaetze, loesung: l.loesung, joker: !!l.joker,
      felder, anzahl, farben: felder.some(z => z.some(f => f && f.f)), breite: Math.max(...felder.map(z => z.length)),
      x0: l.start[0], y0: l.start[1], dir0: 'NOSW'.indexOf(l.start[2]),
    };
  }

  // Programmtext in Befehle zerlegen: "1vR1" -> ["1v", "R", "1"]
  const zerlege = s => s.match(/[12][vlrsax]?[gp]?|.[gp]?/g) || [];
  const arg = b => /^.[vlrsax]/.test(b) ? b[1] : '';      // Argument eines Aufrufs
  const farbe = b => (b.match(/[gp]$/) || [''])[0];       // Farb-Bedingung eines Befehls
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
  // Geht ein Befehl nicht, bricht das Programm ab: ende = 'wand' (angestoßen), 'generator' (keiner da) oder 'joker' (kein Befehl mitgegeben).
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
      const i = f[1]++, b = liste[i], bed = farbe(b);
      let ok = true;
      // gefärbter Befehl auf einem Feld anderer Farbe: überspringen (aus = nicht ausgeführt)
      if (bed && bed !== feld(lv, z.x, z.y).f) { yield { z, wo: f[0], i, b, ok, aus: true }; continue; }
      if (b[0] === '1' || b[0] === '2') {
        const mit = arg(b) === 'x' ? f[2] : arg(b).toUpperCase(); // x reicht das eigene Argument weiter
        if (f[1] >= liste.length) stapel.pop(); // letzter Befehl: Rahmen nicht aufheben
        stapel.push([b[0] === '1' ? 'p1' : 'p2', 0, mit]);
      } else if (b[0] === 'X') { // Joker: ohne mitgegebenes Argument passiert nichts
        if (f[2]) ({ z, ok } = wende(lv, z, f[2])); else ok = false;
      } else ({ z, ok } = wende(lv, z, b[0]));
      if (!ok) { const was = b[0] === 'X' ? f[2] : b[0]; yield { z, wo: f[0], i, b, ok, ende: !was ? 'joker' : was === 'A' ? 'generator' : 'wand' }; return; }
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

  return { ladeLevel, zerlege, arg, farbe, feld, start, gewonnen, wende, ablauf, kuerzeste };
})();
if (typeof module !== 'undefined') module.exports = E;
