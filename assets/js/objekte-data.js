/* ==========================================================================
   MALA Immobilien · Objektdaten
   --------------------------------------------------------------------------
   Hier werden veröffentlichte Objekte eingetragen. Solange die Liste leer ist,
   zeigt die Objektübersicht einen Hinweis und das Musterblatt.

   Nur freigegebene, geprüfte Angaben eintragen. Keine Schätzwerte.

   Felder:
     id           eindeutige Kennung, z. B. "2026-01"
     vermarktung  "kaufen" oder "mieten"
     art          z. B. "Wohnung", "Haus", "Grundstück"
     titel        kurzer Objekttitel
     ort          Stadt oder Stadtteil, z. B. "München-Giesing"
     zimmer       Zahl (optional)
     flaeche      Wohn- bzw. Grundstücksfläche in m² (optional)
     preis        Text, wie er erscheinen soll, z. B. "649.000 €" oder "auf Anfrage"
     bild         Pfad zum Foto, z. B. "assets/img/objekte/2026-01.jpg" (Querformat 4:3)
     bildAlt      Bildbeschreibung für Screenreader
     status       optional: "reserviert" oder "vermittelt"

   Englische Seite (optional – fehlt ein Feld, wird der deutsche Text gezeigt):
     titel_en     englischer Objekttitel
     preis_en     z. B. "on request" statt "auf Anfrage"
     bildAlt_en   englische Bildbeschreibung
   Die Objektart (Wohnung, Haus, Mehrfamilienhaus, Grundstück …) wird automatisch übersetzt.

   Beispiel (nicht aktiv):
   {
     id: "2026-01",
     vermarktung: "kaufen",
     art: "Wohnung",
     titel: "…",
     ort: "…",
     zimmer: 3,
     flaeche: 82,
     preis: "…",
     bild: "assets/img/objekte/2026-01.jpg",
     bildAlt: "…"
   }
   ========================================================================== */

window.MALA_OBJEKTE = [];
