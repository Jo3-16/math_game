// Vollständige Suche: Gibt es irgendein Programm, das ein Level löst, wenn der Joker bzw. die Farben verboten sind?
// Aufruf: node noetig.js <von> <bis> [Schritt-Grenze]   z. B. node noetig.js 41 44
// Nur für Level mit Joker oder Farben; ein Level dauert Sekunden bis etwa acht Minuten. „unlösbar“ ist das gewünschte Ergebnis.
// Plätze werden erst festgelegt, wenn der Ablauf sie erreicht, und nur so weit, wie sich Befehle im aktuellen Zustand unterscheiden.
const E = require('./engine.js'), LEVELS = require('./levels.js');
function suche(lv, mitJoker, mitFarben, limit) {
  const n = lv.plaetze, T = [];
  for (const f of mitFarben && lv.farben ? ['', 'g', 'p'] : ['']) {
    for (const c of mitJoker ? 'VLRSAX' : 'VLRSA') T.push({ c, a: '', f });
    for (const c of '12') if (n[+c]) for (const a of mitJoker ? ['', 'v', 'l', 'r', 's', 'a', 'x'] : ['']) T.push({ c, a, f });
  }
  const END = T.length, alle = [...T.keys(), END], voll = 2 ** lv.anzahl - 1;
  let knoten = 0, fund = null;
  const gesehen = new Set();
  const mit = (prog, j, i, kand) => prog.map((p, jj) => jj === j ? p.map((k, ii) => ii === i ? kand : k) : p);
  function lauf(prog, z, stapel) {
    const spur = [];
    try {
      for (;;) {
        if (fund || ++knoten > limit || !stapel.length) return;
        const f = stapel[stapel.length - 1], j = f[0];
        if (f[1] >= n[j]) { stapel.pop(); continue; }
        const key = `${z.x},${z.y},${z.dir},${z.an}|${stapel.map(s => s.join('')).join('/')}`;
        if (gesehen.has(key) || stapel.length > 50) return;
        const i = f[1], farbe = E.feld(lv, z.x, z.y).f, klassen = new Map();
        for (const t of prog[j][i]) {
          let k;
          if (t === END) k = 'end';
          else {
            const { c, a, f: col } = T[t];
            if (col && col !== farbe) k = '-';
            else if (c === '1' || c === '2') k = 'c' + c + (a === 'x' ? f[2] : a.toUpperCase());
            else { const b = c === 'X' ? f[2] : c; k = b && E.wende(lv, z, b).ok ? 'z' + b : null; } // ein Befehl, der nicht geht, bricht das Programm ab
          }
          if (k === null) continue;
          if (!klassen.has(k)) klassen.set(k, []);
          klassen.get(k).push(t);
        }
        if (!klassen.size) return;
        if (klassen.size > 1) { for (const kand of klassen.values()) lauf(mit(prog, j, i, kand), z, stapel.map(s => [...s])); return; }
        const k = klassen.keys().next().value;
        if (klassen.get(k).length < prog[j][i].length) prog = mit(prog, j, i, klassen.get(k)); // ausgeschiedene Befehle streichen
        if (k[0] === 'c' && i + 1 < n[j]) { // Aufruf: ist er der letzte Befehl? Das muss feststehen (Rahmen wird dann nicht aufgehoben)
          const nk = prog[j][i + 1];
          if (nk.length > 1 && nk.includes(END)) {
            lauf(mit(prog, j, i + 1, [END]), z, stapel.map(s => [...s]));
            lauf(mit(prog, j, i + 1, nk.filter(t => t !== END)), z, stapel.map(s => [...s]));
            return;
          }
        }
        gesehen.add(key); spur.push(key);
        if (k === 'end') { stapel.pop(); continue; }
        f[1]++;
        if (k === '-') continue;
        if (k[0] === 'c') {
          if (f[1] >= n[j] || prog[j][f[1]][0] === END) stapel.pop();
          stapel.push([+k[1], 0, k.slice(2)]);
        } else {
          z = E.wende(lv, z, k[1]).z;
          if (z.an === voll) { fund = prog; return; }
        }
      }
    } finally { for (const key of spur) gesehen.delete(key); }
  }
  lauf([0, 1, 2].map(j => Array(n[j]).fill(alle)), E.start(lv), [[0, 0, '']]);
  const text = fund && fund.map(p => p.map(k => k.length > T.length ? '' : k[0] === END ? '' : T[k[0]].c + T[k[0]].a + T[k[0]].f).join(''));
  return { knoten, abgebrochen: knoten > limit, text };
}
const von = +process.argv[2], bis = +process.argv[3] || von, limit = +(process.argv[4] || 5e9);
for (let nr = von; nr <= bis; nr++) {
  const lv = E.ladeLevel(LEVELS[nr - 1]);
  for (const [name, j, f] of [['ohne Joker', false, true], ['ohne Farben', true, false]]) {
    if ((name === 'ohne Joker' && !lv.joker) || (name === 'ohne Farben' && !lv.farben)) continue;
    const t0 = Date.now(), r = suche(lv, j && lv.joker, f, limit);
    let ok = '';
    if (r.text) { let sieg = false; const [main, p1, p2] = r.text.map(E.zerlege); for (const s of E.ablauf(lv, { main, p1, p2 })) sieg = !!s.sieg; ok = sieg ? ' (im Spiel bestätigt)' : ' (!! im Spiel KEIN Sieg)'; }
    console.log(`${nr} ${lv.name.padEnd(20)} ${name.padEnd(11)} ${r.abgebrochen ? 'ABGEBROCHEN' : r.text ? 'LÖSBAR: ' + r.text.join(' | ') + ok : 'unlösbar'}  [${r.knoten} Schritte, ${Date.now() - t0} ms]`);
  }
}
