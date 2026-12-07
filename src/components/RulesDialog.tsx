import type { ReactNode } from 'react';
import { DOUBLE_WIN_THRESHOLD, TARGET_SCORE } from '../domain/game';
import { MATCH_POINTS, ROUND_TOTAL } from '../domain/scoring';
import { Dialog } from './Dialog';

interface Props {
  onClose: () => void;
}

function Section({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="rules__section" open={open}>
      <summary>{title}</summary>
      <div className="rules__body">{children}</div>
    </details>
  );
}

/** Complete rules (house rules for the Schieber) and how to use the Jass Tafel – in German. */
export function RulesDialog({ onClose }: Props) {
  return (
    <Dialog title="Regeln & Anleitung" onClose={onClose}>
      <div className="rules">
        <Section title="1. Überblick" open>
          <p>
            Gespielt wird der Schieber: 4 Spieler in 2 Teams zu je 2 Personen. Die Partner sitzen
            sich gegenüber. Jedes Team zählt seine Punkte auf seiner Hälfte der Tafel.
          </p>
          <p>
            Ziel: Das Team, das zuerst {TARGET_SCORE} Punkte erreicht, gewinnt das Spiel. Über einen
            ganzen Jass-Abend werden die gewonnenen Spiele als Siege gezählt.
          </p>
        </Section>

        <Section title="2. Karten">
          <p>
            Wir spielen mit dem Skat-Blatt: 32 Karten, von der 7 bis zum Ass, ohne Joker. Die Farben
            sind Kreuz ♣, Pik ♠, Herz ♥ und Karo ♦. Jeder Spieler erhält 8 Karten.
          </p>
          <p>Rangfolge der Karten (hoch → tief):</p>
          <ul>
            <li>
              Trumpf: Bauer, 9 (Nell), Ass, König, Dame, 10, 8, 7
            </li>
            <li>
              Andere Farben: Ass, König, Dame, Bauer, 10, 9, 8, 7
            </li>
          </ul>
          <p>Für Folgen beim Melden gilt die natürliche Reihenfolge: 7, 8, 9, 10, Bauer, Dame, König, Ass.</p>
        </Section>

        <Section title="3. Trumpf">
          <p>
            In jeder Runde bestimmt ein Team den Trumpf. Das wechselt nach jeder Runde zum anderen Team. Nach einem
            Spielende hat im nächsten Spiel zuerst das Verlierer-Team den Trumpf. Wer am Zug ist, darf den Trumpf selbst wählen oder zum
            Partner schieben, der dann wählen muss. Beim Schieben dürfen keine Absprachen
            stattfinden – weder Worte noch Zeichen über die eigenen Karten.
          </p>
          <p>
            Auf der Tafel zeigt das gelbe Feld «Trumpf», welches Team diese Runde den Trumpf hat.
            Stimmt es nicht, tippt man beim richtigen Team auf «Trumpf?».
          </p>
        </Section>

        <Section title="4. Spielablauf">
          <p>
            Es wird reihum je eine Karte ausgespielt; die höchste Karte gewinnt den Stich (ein Trumpf schlägt jede
            Karte einer anderen Farbe). Wer den Stich gewinnt, spielt die nächste Karte aus. Nach 8 Stichen ist die
            Runde vorbei.
          </p>
          <p>
            Farbe angeben: Man muss immer die ausgespielte Farbe angeben. Ausnahmen: Man hat diese
            Farbe nicht – dann darf man eine beliebige Karte spielen – oder man spielt einen Trumpf. Ein Trumpf darf
            also jederzeit gespielt werden.
          </p>
        </Section>

        <Section title="5. Kartenpunkte">
          <table className="rules__table">
            <thead>
              <tr>
                <th>Karte</th>
                <th>Normal</th>
                <th>Trumpf</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>7, 8</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>9 (Nell)</td>
                <td>0</td>
                <td>14</td>
              </tr>
              <tr>
                <td>10</td>
                <td>10</td>
                <td>10</td>
              </tr>
              <tr>
                <td>Bauer</td>
                <td>2</td>
                <td>20</td>
              </tr>
              <tr>
                <td>Dame</td>
                <td>3</td>
                <td>3</td>
              </tr>
              <tr>
                <td>König</td>
                <td>4</td>
                <td>4</td>
              </tr>
              <tr>
                <td>Ass</td>
                <td>11</td>
                <td>11</td>
              </tr>
            </tbody>
          </table>
          <p>
            Zusammen sind das 152 Punkte, dazu kommen 5 Punkte für den letzten Stich – eine Runde
            ist also {ROUND_TOTAL} Punkte wert.
          </p>
          <p>
            Match: Macht ein Team alle Stiche, erhält es {MATCH_POINTS}{' '}
            Punkte, das andere Team 0. Hat ein Team zwar {ROUND_TOTAL} Punkte, das andere aber einen Stich ohne Punkte
            gemacht (z. B. nur 7er und 8er), ist es kein Match: dann zählt es {ROUND_TOTAL} : 0.
          </p>
        </Section>

        <Section title="6. Melden">
          <table className="rules__table">
            <thead>
              <tr>
                <th>Meldung</th>
                <th>Punkte</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dreiblatt – 3 Karten in Folge, gleiche Farbe</td>
                <td>20</td>
              </tr>
              <tr>
                <td>Vierblatt – 4 Karten in Folge</td>
                <td>50</td>
              </tr>
              <tr>
                <td>Fünfblatt – 5 Karten in Folge</td>
                <td>100</td>
              </tr>
              <tr>
                <td>Vierling – vier 10er, Damen, Könige oder Asse</td>
                <td>100</td>
              </tr>
              <tr>
                <td>Vier Nell – alle vier 9er</td>
                <td>150</td>
              </tr>
              <tr>
                <td>Vier Buur – alle vier Bauern</td>
                <td>200</td>
              </tr>
              <tr>
                <td>Steck – Dame und König im Trumpf</td>
                <td>20</td>
              </tr>
            </tbody>
          </table>
          <p>
            Welches Team bekommt die Meldepunkte? Nur das Team mit der{' '}
            höchsten einzelnen Meldung erhält Meldepunkte – dann aber für alle seine
            Meldungen. Das andere Team erhält für seine Meldungen nichts.
          </p>
          <p>
            <strong>Was ist höher?</strong>
          </p>
          <ol>
            <li>Zuerst zählen die Punkte (z. B. Vierblatt 50 schlägt Dreiblatt 20).</li>
            <li>Bei gleichen Punkten schlägt das Fünfblatt den Vierling.</li>
            <li>
              Bei gleicher Art (z. B. beide ein Dreiblatt) gewinnt die höhere Karte – bei Folgen die
              höchste Karte der Folge, beim Vierling die Karte selbst. Die Farbe spielt keine Rolle.
            </li>
            <li>
              Sind beide Meldungen genau gleich hoch, gewinnt das Team, das den Trumpf hat.
            </li>
          </ol>
          <p>
            Mindestens ein Stich: Meldepunkte zählen nur, wenn das Team in dieser Runde mindestens einen Stich
            gemacht hat – auch ein Stich ohne Punkte genügt. Keine Meldepunkte gibt es also nur, wenn das andere
            Team einen Match macht. Hat das Team mit der höchsten Meldung keinen Stich gemacht, erhält stattdessen
            das andere Team seine Meldepunkte.
          </p>
          <p>
            Steck zählt immer – unabhängig von der höchsten Meldung und auch dann, wenn das Team keinen Punkt
            gemacht hat.
          </p>
        </Section>

        <Section title="7. Spielende & Siege">
          <p>
            Das Spiel endet, sobald ein Team {TARGET_SCORE} Punkte erreicht. Erreichen beide Teams in
            derselben Runde {TARGET_SCORE} Punkte, gewinnt das Team mit mehr Punkten; bei Gleichstand das Team, das in
            dieser Runde den Trumpf hatte.
          </p>
          <p>
            Das Gewinner-Team erhält 1 Sieg – oder 2 Siege, wenn das andere Team
            weniger als {DOUBLE_WIN_THRESHOLD} Punkte hat.
          </p>
        </Section>

        <Section title="8. So bedient ihr die Tafel">
          <ul>
            <li>
              Melden: Während der Runde tippt jedes Team auf seiner Hälfte auf «Melden» und wählt die
              Meldung – ein Tipp genügt. Falsch gemeldet? Mit dem ✕ an der Meldung wieder entfernen.
            </li>
            <li>
              Höchste Karte: Haben beide Teams als höchste Meldung die gleiche Art (z. B. beide ein
              Dreiblatt), erscheint ein geteilter Bildschirm: Jedes Team wählt auf seiner Seite seine höchste Karte. Mit
              «Später» kann man das verschieben, vor dem Eintragen der Punkte muss es aber gewählt sein.
            </li>
            <li>
              Punkte: Nach der Runde zählt ein Team seine Kartenpunkte und tippt sie unter «Punkte»
              ein. Die Punkte des anderen Teams ({ROUND_TOTAL} minus eure Punkte) und die Meldepunkte werden
              automatisch berechnet und angezeigt. Bei allen Stichen: «Match» ({MATCH_POINTS}). Mit «Bestätigen» wird
              alles eingetragen und die nächste Runde beginnt.
            </li>
            <li>
              Trumpf: Das Feld «Trumpf» wandert nach jeder Runde automatisch zum anderen Team.
            </li>
            <li>
              Siege: Neben der Runden-Anzeige sieht jedes Team seine Siege des Abends.
            </li>
            <li>
              Spielende: «Nächstes Spiel» startet das nächste Spiel, die Siege bleiben und das Verlierer-Team hat zuerst den Trumpf. Im Menü
              startet «Neuer Jass-Abend» ganz von vorne – Punkte und Siege werden gelöscht.
            </li>
            <li>
              Fehler korrigieren: Im Menü «Letzte Runde rückgängig». Dort seht ihr auch den Verlauf
              aller Runden.
            </li>
            <li>
              Teamnamen: Auf den Namen tippen, um ihn zu ändern.
            </li>
            <li>
              Bildschirm: Die Tafel bleibt eingeschaltet, solange sie offen ist. Nach 30 Sekunden
              ohne Berührung wechselt sie in eine schwarze Ansicht mit weissen Linien (schont OLED-Bildschirme) –
              alles bleibt bedienbar, ein Tipp bringt die Farben zurück.
            </li>
            <li>
              Speichern: Der Spielstand bleibt im Browser gespeichert, auch nach dem Neuladen der
              Seite.
            </li>
          </ul>
        </Section>
      </div>
    </Dialog>
  );
}
