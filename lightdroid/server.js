// Kleiner lokaler Server für LightDroid – ohne Abhängigkeiten.
// Er liefert das Spiel aus und speichert den Spielstand als spielstand.json im selben Ordner
// (liegt der Ordner in OneDrive, wird der Spielstand mit synchronisiert).
// Starten: Doppelklick auf start.bat oder `node server.js --open`, dann http://localhost:8643
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8643;
const STAND = path.join(__dirname, 'spielstand.json');
const DATEIEN = { 'index.html': 'text/html', 'engine.js': 'text/javascript', 'levels.js': 'text/javascript' }; // nur diese werden ausgeliefert

function schreibeStand(text) {
  JSON.parse(text); // nur gültiges JSON speichern
  const tmp = STAND + '.tmp';
  fs.writeFileSync(tmp, text);
  try { fs.renameSync(tmp, STAND); } // erst fertig schreiben, dann tauschen – so geht bei einem Absturz nichts kaputt
  catch { fs.writeFileSync(STAND, text); fs.rmSync(tmp, { force: true }); } // OneDrive sperrt die Datei manchmal kurz
}

http.createServer((req, res) => {
  const pfad = req.url.split('?')[0];
  const antworte = (code, typ, inhalt) => { res.writeHead(code, { 'Content-Type': typ + '; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(inhalt); };
  if (pfad === '/spielstand' && req.method === 'PUT') {
    let text = '';
    req.on('data', teil => { text += teil; if (text.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try { schreibeStand(text); antworte(204, 'text/plain'); }
      catch (e) { console.error('Spielstand nicht gespeichert:', e.message); antworte(500, 'text/plain', e.message); }
    });
  } else if (pfad === '/spielstand') {
    antworte(200, 'application/json', fs.existsSync(STAND) ? fs.readFileSync(STAND) : '{}');
  } else {
    const name = pfad === '/' ? 'index.html' : pfad.slice(1);
    if (!DATEIEN[name]) return antworte(404, 'text/plain', 'Nicht gefunden');
    antworte(200, DATEIEN[name], fs.readFileSync(path.join(__dirname, name)));
  }
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} ist belegt – läuft LightDroid schon in einem anderen Fenster?` : e.message);
  process.exit(1);
}).listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`LightDroid läuft: ${url}  (Fenster offen lassen, Beenden mit Strg+C)`);
  if (process.argv.includes('--open')) require('child_process').exec(`start ${url}`);
});
