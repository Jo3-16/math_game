// Level-Liste. Reihenfolge = Reihenfolge im Spiel. Nach Änderungen: node pruefe.js (bei Joker- und Farb-Leveln zusätzlich node noetig.js <Nr>)
//
// gruppe:  Überschrift in der Level-Auswahl, steht am ersten Level einer Gruppe
// karte:   je Zeile die Felder, durch Leerzeichen getrennt: Zahl = Höhe, * dahinter = Schalter, . = kein Feld,
//          g oder p ganz hinten = grünes oder lila Feld (blendet die Pinsel ein)
// start:   [Spalte, Zeile, Blickrichtung N/O/S/W] – gezählt ab 0, oben links
// plaetze: [Hauptprogramm, P1, P2] – 0 blendet das Unterprogramm aus
// loesung: [Haupt, P1, P2] – Pflicht bei Leveln mit Unterprogramm (V vor, L/R drehen, S Sprung, A Schalter, 1/2 = P1/P2)
// name:    eindeutig und fest – der Spielstand hängt daran
const LEVELS = [
  // ── 1: Reihenfolge ──
  { gruppe: 'Grundlagen', name: 'Erster Schritt', hinweis: 'Mission: Schalte alle Schildgeneratoren ab, dann explodiert der Todesstern! Fahre mit ↑ zum Generator und schalte ihn mit ⚡ ab. Dann drücke ▶.',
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
  { gruppe: 'Springen', name: 'Die Stufe', hinweis: 'Mit ▲ springt der Droide eine Stufe hoch – normal fahren geht nur auf gleicher Höhe.',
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
  { gruppe: 'Mit Funktionen', name: 'Der Helfer', hinweis: 'Zu wenig Plätze! Lege in P1 ab, was sich wiederholt (erst auf das P1-Feld klicken). Im Hauptprogramm ruft der Befehl P1 es auf.',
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
  { gruppe: 'Mit Schleifen', name: 'Die Endlos-Straße', hinweis: 'Nur 1 Platz im Hauptprogramm! Trick: P1 darf sich am Ende selbst aufrufen – dann läuft es immer weiter.',
    karte: ['1 1* 1* 1* 1* 1* 1* 1* 1*'], start: [0, 0, 'O'], plaetze: [1, 3, 0], loesung: ['1', 'VA1', ''] },
  { name: 'Die lange Treppe', hinweis: 'Dieselbe Schleife wie eben – nur geht es jetzt Stufe für Stufe hinauf.',
    karte: ['1 2* 3* 4* 5* 6* 7* 8* 9*'], start: [0, 0, 'O'], plaetze: [1, 3, 0], loesung: ['1', 'SA1', ''] },
  { name: 'Die Runde', hinweis: 'Einmal rundherum – mit einer einzigen Schleife.',
    karte: ['1* 1 1 1*', '1 . . 1', '1 . . 1', '1* 1 1 1*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'AVVVR1', ''] },
  { name: 'Die Burgmauer', hinweis: 'An jeder Ecke steht ein Turm.',
    karte: ['2* 1 2*', '1 . 1', '2* 1 2*'], start: [0, 0, 'O'], plaetze: [1, 5, 0], loesung: ['1', 'ASSR1', ''] },
  { name: 'Schräg hinunter', hinweis: 'Das Muster: ein Schritt, Generator, um die Ecke …',
    karte: ['1 1* . . .', '. 1 1* . .', '. . 1 1* .', '. . . 1 1*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'VARVL1', ''] },
  { name: 'Der Turm-Aufstieg', hinweis: 'Über den Turm und wieder hinunter – Generatoren in den Ecken.',
    karte: ['3* 4 5*', '2 . 4', '1 . 3*'], start: [0, 2, 'N'], plaetze: [1, 5, 0], loesung: ['1', 'SSAR1', ''] },
  { name: 'Die Bergstraße', hinweis: 'Schräg nach oben – auf jedem Absatz steht ein Generator.',
    karte: ['1 2 . .', '. 3* 4 .', '. . 5* 6', '. . . 7*'], start: [0, 0, 'O'], plaetze: [1, 6, 0], loesung: ['1', 'SRSLA1', ''] },
  { name: 'Der lange Kamm', hinweis: 'Eine Schleife in P1, die für jeden Abstecher P2 ruft.',
    karte: ['1* . 1* . 1* . 1* . 1*', '1 1 1 1 1 1 1 1 1'], start: [0, 1, 'O'], plaetze: [1, 4, 7], loesung: ['1', '2VV1', 'LVARRVL'] },
  { name: 'Die Zinnen', hinweis: 'Oben auf jeder Zinne ein Generator – und dazwischen geht es tief hinunter.',
    karte: ['3* 1 3* 1 3* 1 3* 1 3*', '2 1 2 1 2 1 2 1 2'], start: [0, 1, 'O'], plaetze: [1, 4, 8], loesung: ['1', '2S1', 'LSARRSLS'] },
  { name: 'Das große Finale', hinweis: 'Alles zusammen: Schleife, Helfer, Sprünge. Du schaffst das!',
    karte: ['4* 5 6 7*', '3 . . 6', '2 . . 5', '1 . . 4*'], start: [0, 3, 'N'], plaetze: [1, 4, 3], loesung: ['1', '2AR1', 'SSS'] },

  // ── 5: Joker – Helfer mit Argument (joker: true). In loesung steht das Argument klein hinter dem Aufruf: 1v = P1 mit ↑ ──
  { gruppe: 'Mit Joker', name: 'Der Joker', joker: true, hinweis: 'Neu: Hinter P1 hängt ein Extra-Feld. Ziehe einen Befehl hinein – das x in P1 führt genau diesen Befehl aus. Probiere P1 mit ↑ und P1 mit ▲.',
    karte: ['1 1 1* 2 3*'], start: [0, 0, 'O'], plaetze: [2, 3, 0], loesung: ['1v1s', 'XXA', ''] },
  { name: 'Links, rechts', joker: true, hinweis: 'Immer vor und abschalten – nur die Drehung wechselt. Gib sie als x mit.',
    karte: ['1 1* .', '. 1* 1*', '. . 1*'], start: [0, 0, 'O'], plaetze: [4, 3, 0], loesung: ['1r1l1r1l', 'VAX', ''] },
  { name: 'Der Ringweg', joker: true, hinweis: 'Zwei Seiten sind eben, zwei sind Treppen. Der Rest ist immer gleich.',
    karte: ['3* 3 3*', '2 . 2', '1* 1 1*'], start: [0, 0, 'O'], plaetze: [4, 4, 0], loesung: ['1v1s1v1s', 'XXAR', ''] },
  { name: 'Die Kurvenbahn', joker: true, hinweis: 'Zweimal rechts herum, dann zweimal links herum.',
    karte: ['1 1 1*', '. . 1', '1* 1 1*', '1 . .', '1* 1 1*'], start: [0, 0, 'O'], plaetze: [5, 4, 0], loesung: ['1r1r1l1l1', 'VVAX', ''] },
  { name: 'Weitergereicht', joker: true, hinweis: 'P1 darf sein x an P2 weitergeben: Lege das x in das Extra-Feld hinter P2.',
    karte: ['5 5 5* . .', '. . 5 . .', '. . 5* 4 3*', '. . . . 2', '. . . . 1*'], start: [0, 0, 'O'], plaetze: [2, 4, 3], loesung: ['1v1s', '2xR2xL', 'XXA'] },
  { name: 'Das Joker-Finale', joker: true, hinweis: 'Zwei Joker auf einmal: P2 bekommt die Bewegung, P1 die Drehung.',
    karte: ['7 7 7 7*', '. . . 6', '. . . 5', '4* 4 4 4*', '3 . . .', '2 . . .', '1* . . .'], start: [0, 0, 'O'], plaetze: [2, 4, 4], loesung: ['1r1l', '2vX2sX', 'XXXA'] },

  // ── 6: Farben – ein gefärbter Befehl läuft nur auf einem Feld dieser Farbe. In loesung steht die Farbe klein ganz hinten: Rg, 2rg ──
  { gruppe: 'Mit Farben', name: 'Grünes Licht', hinweis: 'Neu: Wähle unter den Befehlen den grünen Pinsel und setze dann einen Befehl – er wird grün. Ein grüner Befehl läuft nur, wenn der Droide auf einem grünen Feld steht. Sonst wird er übersprungen.',
    karte: ['1 1 1 1*g', '. . . 1', '. . . 1', '. . . 1*g'], start: [0, 0, 'O'], plaetze: [1, 4, 0], loesung: ['1', 'VAgRg1', ''] },
  { name: 'Zwei Farben', hinweis: 'Grün heißt hier: abbiegen. Lila heißt: abschalten.',
    karte: ['1 1 1 1 1g', '. . . . 1', '1g 1 1*p . 1', '1 . . . 1', '1g 1 1 1 1g'], start: [0, 0, 'O'], plaetze: [1, 4, 0], loesung: ['1', 'VRgAp1', ''] },
  { name: 'Der Slalom', hinweis: 'Auf Grün rechts herum, auf Lila links herum.',
    karte: ['1 1 1*g . . . .', '. . 1 . . . .', '. . 1p 1 1*g . .', '. . . . 1 . .', '. . . . 1p 1 1*g'], start: [0, 0, 'O'], plaetze: [1, 5, 0], loesung: ['1', 'VAgRgLp1', ''] },
  { name: 'Die Farbtreppe', hinweis: 'Auf Grün sind zwei Schritte nötig: springen und drehen. Nach dem Sprung steht der Droide aber nicht mehr auf Grün – färbe deshalb den Aufruf von P2.',
    karte: ['4 4g 3', '. . 3g', '2*p 2 2'], start: [0, 0, 'O'], plaetze: [1, 4, 2], loesung: ['1', 'V2gAp1', 'SR'] },

  // ── 7: Farben und Joker zusammen ──
  { gruppe: 'Farben und Joker', name: 'Die Schlangenlinie', joker: true, hinweis: 'Farben und Joker zusammen: Auf Grün wendet der Droide rechts herum, auf Lila links herum. P2 bekommt die Drehung als x.',
    karte: ['1 1 1 1*g .', '. 1*p 1 1 .', '. 1 1 1 1*g', '1*p 1 1 1 1'], start: [0, 0, 'O'], plaetze: [1, 4, 4], loesung: ['1', 'V2rg2lp1', 'AXVX'] },
  { name: 'Der Treppen-Slalom', joker: true, hinweis: 'Auf den farbigen Feldern: abschalten, hinunterspringen und drehen – auf Grün nach rechts, auf Lila nach links.',
    karte: ['4 4*g 3 . . .', '. . 3*p . . .', '. . 2 2 2*g 1', '. . . . . 1*p'], start: [0, 0, 'O'], plaetze: [1, 4, 3], loesung: ['1', 'V2rg2lp1', 'ASX'] },
  { name: 'Solange lila', joker: true, hinweis: 'Ein gefärbter Aufruf kann eine Schleife beenden: Ruft P1 sich nur auf Lila selbst auf, läuft der Droide genau so weit, wie die Straße lila ist. Das x sagt, ob er fährt oder springt.',
    karte: ['4 4p 4p 4 . .', '. . . 3p . .', '. . . 2p . .', '. . . 1 1p 1*'], start: [0, 0, 'O'], plaetze: [6, 2, 0], loesung: ['1vR1sL1vA', 'X1xp', ''] },
  { name: 'Die lange Reise', joker: true, hinweis: 'Lila heißt: weiter. Grün heißt: abbiegen. Wie sich der Droide bewegt, bestimmt das x.',
    karte: ['3 3p 3p 3g', '. . . 2p', '. 1* 1p 1g'], start: [0, 0, 'O'], plaetze: [4, 3, 0], loesung: ['1v1s1vA', 'XRg1xp', ''] },
];
if (typeof module !== 'undefined') module.exports = LEVELS;
