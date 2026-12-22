// Level-Liste. Reihenfolge = Reihenfolge im Spiel. Nach Änderungen: node pruefe.js
//
// karte:   je Zeile die Felder, durch Leerzeichen getrennt: Zahl = Höhe, * dahinter = Schalter, . = kein Feld
// start:   [Spalte, Zeile, Blickrichtung N/O/S/W] – gezählt ab 0, oben links
// plaetze: [Hauptprogramm, P1, P2] – 0 blendet das Unterprogramm aus
// loesung: [Haupt, P1, P2] – Pflicht bei Leveln mit Unterprogramm (V vor, L/R drehen, S Sprung, A Schalter, 1/2 = P1/P2)
// name:    eindeutig und fest – der Spielstand hängt daran
const LEVELS = [
  // ── 1: Reihenfolge ──
  { name: 'Erster Schritt', hinweis: 'Mission: Schalte alle Schildgeneratoren ab, dann explodiert der Todesstern! Fahre mit ↑ zum Generator und schalte ihn mit ⚡ ab. Dann drücke ▶.',
    karte: ['1 1 1*'], start: [0, 0, 'O'], plaetze: [4, 0, 0] },
  { name: 'Zwei Generatoren', hinweis: 'Der Schutzschild des Todessterns wird mit jedem Generator schwächer – erst wenn alle aus sind, explodiert er. Vorsicht: Zweimal ⚡ schaltet ihn wieder ein!',
    karte: ['1 1* 1 1*'], start: [0, 0, 'O'], plaetze: [6, 0, 0] },
  { name: 'Um die Ecke', hinweis: '↶ und ↷ drehen den Droiden auf der Stelle – aus seiner Sicht!',
    karte: ['1 1 1', '. . 1', '. . 1*'], start: [0, 0, 'O'], plaetze: [7, 0, 0] },
  { name: 'Zickzack', hinweis: 'Überlege zuerst im Kopf: Wohin schaut der Droide nach jeder Drehung?',
    karte: ['1 1* .', '. 1 1*', '. . 1'], start: [0, 0, 'O'], plaetze: [8, 0, 0] },
  { name: 'Hin und zurück', hinweis: 'Zweimal drehen heißt umkehren.',
    karte: ['1* 1 1 1*'], start: [1, 0, 'O'], plaetze: [10, 0, 0] },
  { name: 'Die Schlange', hinweis: 'Ein langer Weg – Schritt für Schritt.',
    karte: ['1 1 1*', '. . 1', '1* 1 1', '1 . .', '1 1 1*'], start: [0, 0, 'O'], plaetze: [18, 0, 0] },
  { name: 'Der Platz', hinweis: 'Vier Ecken, vier Generatoren. Welcher Weg ist der kürzeste?',
    karte: ['1* 1 1*', '1 1 1', '1* 1 1*'], start: [1, 1, 'N'], plaetze: [17, 0, 0] },

  // ── 2: Springen ──
  { name: 'Die Stufe', hinweis: 'Mit ⤴ springt der Droide eine Stufe hoch – normal fahren geht nur auf gleicher Höhe.',
    karte: ['1 1 2 2*'], start: [0, 0, 'O'], plaetze: [5, 0, 0] },
  { name: 'Die Treppe', hinweis: 'Jede Stufe braucht einen eigenen Sprung.',
    karte: ['1 2 3 3*'], start: [0, 0, 'O'], plaetze: [5, 0, 0] },
  { name: 'Rauf und runter', hinweis: 'Auch nach unten muss der Droide springen.',
    karte: ['1 2* 1 1*'], start: [0, 0, 'O'], plaetze: [6, 0, 0] },
  { name: 'Der Turm', hinweis: 'Zwei Stufen auf einmal sind zu hoch. Gibt es einen Umweg?',
    karte: ['1 1 1', '1 3* 2', '1 1 1'], start: [0, 1, 'O'], plaetze: [11, 0, 0] },
  { name: 'Berg und Tal', hinweis: 'Drei Generatoren auf zwei Höhen.',
    karte: ['2* 1 1 2*', '. . 1 .', '. . 2* .'], start: [1, 0, 'O'], plaetze: [18, 0, 0] },
  { name: 'Die Wendeltreppe', hinweis: 'Hoch hinauf und drüben wieder hinunter.',
    karte: ['3 4 5', '2 . 4', '1 . 3*'], start: [0, 2, 'N'], plaetze: [10, 0, 0] },

  // ── 3: Unterprogramme ──
  { name: 'Der Helfer', hinweis: 'Zu wenig Plätze! Lege in P1 ab, was sich wiederholt (erst auf das P1-Feld klicken). Im Hauptprogramm ruft der Befehl P1 es auf.',
    karte: ['1 1* 1* 1* 1*'], start: [0, 0, 'O'], plaetze: [4, 2, 0], loesung: ['1111', 'VA', ''] },
  { name: 'Dreimal dasselbe', hinweis: 'Welches Stück wiederholt sich hier?',
    karte: ['1 1 1* 1 1* 1 1*'], start: [0, 0, 'O'], plaetze: [3, 3, 0], loesung: ['111', 'VVA', ''] },
  { name: 'Das Treppenhaus', hinweis: 'Auf jeder Stufe ein Generator.',
    karte: ['1 2* 3* 4* 5*'], start: [0, 0, 'O'], plaetze: [4, 2, 0], loesung: ['1111', 'SA', ''] },
  { name: 'Die Hüpfburg', hinweis: 'Rauf, Generator, runter – und wieder von vorn.',
    karte: ['1 2* 1 2* 1 2*'], start: [0, 0, 'O'], plaetze: [3, 3, 0], loesung: ['111', 'SAS', ''] },
  { name: 'Das Quadrat', hinweis: 'Eine Seite des Quadrats ist wie die andere.',
    karte: ['1* 1 1*', '1 . 1', '1* 1 1*'], start: [0, 0, 'O'], plaetze: [4, 4, 0], loesung: ['1111', 'AVVR', ''] },
  { name: 'Das große Feld', hinweis: 'Eine Reihe ist ein guter Job für P1. Das Wenden macht das Hauptprogramm.',
    karte: ['1* 1* 1* 1*', '1* 1* 1* 1*', '1* 1* 1* 1*'], start: [0, 0, 'O'], plaetze: [9, 7, 0], loesung: ['1RVR1LVL1', 'AVAVAVA', ''] },
  { name: 'Zwei Helfer', hinweis: 'P2 für den Abstecher zum Generator, P1 für „Abstecher und weiterfahren“. Ein Helfer darf den anderen rufen!',
    karte: ['1* . 1* . 1*', '1 1 1 1 1'], start: [0, 1, 'O'], plaetze: [3, 3, 7], loesung: ['112', '2VV', 'LVARRVL'] },

  // ── 4: Schleifen ──
  { name: 'Die Endlos-Straße', hinweis: 'Nur 1 Platz im Hauptprogramm! Trick: P1 darf sich am Ende selbst aufrufen – dann läuft es immer weiter.',
    karte: ['1 1* 1* 1* 1* 1* 1* 1* 1*'], start: [0, 0, 'O'], plaetze: [1, 3, 0], loesung: ['1', 'VA1', ''] },
  { name: 'Die lange Treppe', hinweis: 'Ein Befehl, der gerade nichts bewirkt, schadet nicht.',
    karte: ['1 2 3 4 5 6 7 8 9*'], start: [0, 0, 'O'], plaetze: [1, 3, 0], loesung: ['1', 'SA1', ''] },
  { name: 'Die Runde', hinweis: 'Einmal rundherum – mit einer einzigen Schleife.',
    karte: ['1* 1 1 1*', '1 . . 1', '1 . . 1', '1* 1 1 1*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'AVVVR1', ''] },
  { name: 'Die Burgmauer', hinweis: 'An jeder Ecke steht ein Turm.',
    karte: ['2* 1 2*', '1 . 1', '2* 1 2*'], start: [0, 0, 'O'], plaetze: [1, 5, 0], loesung: ['1', 'ASSR1', ''] },
  { name: 'Schräg hinunter', hinweis: 'Das Muster: ein Schritt, Generator, um die Ecke …',
    karte: ['1 1* . . .', '. 1 1* . .', '. . 1 1* .', '. . . 1 1*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'VARVL1', ''] },
  { name: 'Der Turm-Aufstieg', hinweis: 'Über den Turm und wieder hinunter – Generatoren in den Ecken.',
    karte: ['3* 4 5*', '2 . 4', '1 . 3*'], start: [0, 2, 'N'], plaetze: [1, 5, 0], loesung: ['1', 'SSAR1', ''] },
  { name: 'Die Bergstraße', hinweis: 'Schräg nach oben, der Generator wartet ganz am Ende.',
    karte: ['1 2 . . .', '. 3 4 . .', '. . 5 6 .', '. . . 7 8*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'SRSLA1', ''] },
  { name: 'Der lange Kamm', hinweis: 'Eine Schleife in P1, die für jeden Abstecher P2 ruft.',
    karte: ['1* . 1* . 1* . 1* . 1*', '1 1 1 1 1 1 1 1 1'], start: [0, 1, 'O'], plaetze: [1, 4, 7], loesung: ['1', '2VV1', 'LVARRVL'] },
  { name: 'Die Zinnen', hinweis: 'Oben auf jeder Zinne ein Generator – und dazwischen geht es tief hinunter.',
    karte: ['3* 1 3* 1 3* 1 3* 1 3*', '2 1 2 1 2 1 2 1 2'], start: [0, 1, 'O'], plaetze: [1, 4, 8], loesung: ['1', '2SV1', 'LSARRSLS'] },
  { name: 'Das große Finale', hinweis: 'Alles zusammen: Schleife, Helfer, Sprünge. Du schaffst das!',
    karte: ['4* 5 6 7*', '3 . . 6', '2 . . 5', '1 . . 4*'], start: [0, 3, 'N'], plaetze: [1, 4, 3], loesung: ['1', '2AR1', 'SSS'] },
];
if (typeof module !== 'undefined') module.exports = LEVELS;
