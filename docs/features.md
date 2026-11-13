# ⚡ Features von Honyaku.com

Eine detaillierte Übersicht über alle implementierten Funktionalitäten und Benutzerabläufe der Plattform.

---

## 🗺️ Feature-Übersicht

```mermaid
mindmap
  root((Honyaku.com))
    Authentifizierung
      Registrierung mit Zod-Prüfung
      Argon2id Password Hashing
      Login via Username oder E-Mail
      Stateless JWT Session Cookies
      Sicherer Logout
    Projektverwaltung
      Neues Projekt anlegen
      Cover-Bild Upload & Aktualisierung
      Sichtbarkeit: Privat vs. Öffentlich
      Filter: Eigene vs. Öffentliche Projekte
      Projekt umbenennen & löschen
    Manga & Seiten Editor
      Bilder Upload bis 6 MB
      Originaltext & Übersetzung erfassen
      Mehrsprachigkeit EN / JA / DE
      Seiten-Reihenfolge verschieben
      Seiten löschen mit Bereinigung
    Interaktiver Reader
      Großflächige Bildanzeige
      Side-by-Side Textfenster
      Sprachwechsler Original / EN / JA / DE
      Vor- und Zurück-Paginierung
    Social & Community
      Kommentare auf öffentlichen Projekten
      Ungelesene Benachrichtigungen für Autoren
      Roter Notification-Badge im Header
      Status "Gelesen" mit Projektweiterleitung
    Benutzerprofil
      Benutzername & E-Mail ändern
      Profilbild hochladen & austauschen
      Avatar-Anzeige in der Navigation
    Sicherheit & Datenschutz
      Private Vercel Blob Speicherung
      Authentifizierter Image-Proxy /api/page-image
      Zugriffsschutz für private Projekte
```

---

## 🔑 1. Authentifizierung & Benutzersitzungen

### Registrierung
- Validierung aller Eingabefelder über ein Zod-Schema ([SignupFormSchema](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/lib/definitions.ts#L15-L36)).
- Passwortanforderungen:
  - Mindestens 8 Zeichen.
  - Mindestens ein Buchstabe, eine Zahl und ein Sonderzeichen.
  - Übereinstimmungsprüfung mit dem Bestätigungsfeld.
- Passwort-Hashing mit dem modernen Algorithmus **Argon2id** (`memoryCost: 64 MB`, `timeCost: 3`).
- Eindeutigkeitsprüfung für `username` und `email` mit sprechender Rückmeldung bei Prisma-Unique-Constraint-Fehlern (`P2002`).

### Login & Sitzungsdauer
- Flexibler Login über **Benutzername ODER E-Mail-Adresse**.
- Verifikation des Passwort-Hashes via `argon2.verify()`.
- Ausstellung eines signierten JWT (JSON Web Token) mit 7 Tagen Gültigkeitsdauer.
- Speicherung in einem **HTTP-Only Cookie** (`sameSite: 'lax'`, `secure: production`).

---

## 📚 2. Projektverwaltung & Organisation

```mermaid
flowchart LR
    A[Dashboard /projects/my-projects] -->|Klick 'New Project'| B[Projekt anlegen]
    B -->|Name, Sichtbarkeit & Cover| C[Projekt erstellt]
    A -->|Filter: 'My projects'| D[Eigene Projekte verwalten]
    A -->|Filter: 'Public projects'| E[Öffentliche Projekte durchstöbern]
    D -->|Kartenmenü| F[Umbenennen / Sichtbarkeit ändern / Cover tauschen / Löschen]
```

### Projekt-Metadaten & Sichtbarkeit
- **Öffentlich (`PUBLIC`)**: Erscheint unter "Public projects", ist für alle angemeldeten Nutzer lesbar und kommentierbar.
- **Privat (`PRIVATE`)**: Erscheint ausschließlich unter "My projects" für den Ersteller. Fremdzugriffe (auch auf Bild-URLs) werden mit HTTP 403 / 404 abgewiesen.
- **Projekt-Cover**: Upload von Bildern im Format JPG, PNG oder WebP (bis 6 MB). Bei Aktualisierung wird das vorherige Coverbild in Vercel Blob automatisch gelöscht, um Speicherleichen zu verhindern.
- **Projekt löschen**: Vollständige kaskadierende Bereinigung der Datenbank sowie physische Löschung aller hochgeladenen Seiten und des Covers aus Vercel Blob.

---

## 🎨 3. Manga- & Seiten-Editor (`/projects/[slug]/edit`)

Der Editor ist das Herzstück für Übersetzer:

| Feature | Beschreibung |
| :--- | :--- |
| **Bilder-Upload** | Upload einzelner Seiten per Dateidialog mit sofortiger Client-Vorschau vor dem Speichern. |
| **Text-Erfassung** | Zwei synchronisierte Textfelder: Eines für den japanischen Originaltext (oder Transkription) und eines für die Übersetzung. |
| **Sprachauswahl** | Auswahl der Zielsprache (`EN`, `JA`, `DE`). |
| **Seiten-Auswahl & Bearbeitung** | Klick auf eine gespeicherte Seite lädt Bild und Texte zurück in die Eingabemaske, um Korrekturen vorzunehmen. |
| **Seitennummern anpassen** | Inline-Änderung der Seitennummer: Das System passt kollidierende Seitennummern automatisch an. |
| **Seiten löschen** | Klick auf das Mülleimer-Symbol entfernt die Seite aus der Datenbank und löscht die Grafik aus dem Objektspeicher. Nachfolgende Seiten rücken auf. |
| **Projektname & Status inline editieren** | Projektname und Sichtbarkeit können direkt im Editor ohne Verlassen der Seite umgestellt werden. |

---

## 📖 4. Interaktiver Reader (`/projects/[slug]`)

Der Reader bietet ein sauberes Lese- und Vergleichserlebnis:

```mermaid
sequenceDiagram
    actor Reader as Leser
    participant Viewer as ProjectViewer (Client)

    Reader->>Viewer: Öffnet Projekt
    Viewer->>Viewer: Initialisiert auf Seite 1 & Standardsprache 'EN'
    Reader->>Viewer: Klick auf Zielsprache 'DE'
    Viewer->>Viewer: Zeigt deutsche Übersetzung neben dem Bild
    Reader->>Viewer: Klick auf 'Original'
    Viewer->>Viewer: Zeigt japanischen Originaltext neben dem Bild
    Reader->>Viewer: Klick auf 'Next'
    Viewer->>Viewer: Blättert auf Seite 2 um
```

### Reader-Eigenschaften:
- **Zweispaltiges Layout**: Links das hochauflösende Manga-Panel (`h-[600px]`, `object-contain`), rechts die Textübersetzung.
- **Dynamische Sprachleiste**: Zeigt Buttons für alle in diesem Projekt vorhandenen Sprachen sowie den Originaltext.
- **Flüssige Paginierung**: Schnelles Blättern mit Buttons und Anzeige ("Page X of Y"), deaktiviert bei Start-/Endseite.

---

## 💬 5. Feedback, Kommentare & Benachrichtigungen

### Kommentarfunktion
- Unter jedem öffentlichen Projekt können angemeldete Benutzer Kommentare bis maximal 2000 Zeichen verfassen.
- Kommentare werden chronologisch sortiert mit Benutzername und Zeitstempel dargestellt.

### Benachrichtigungen für Projekt-Ersteller
- Kommentiert ein anderer Benutzer ein Projekt, wird automatisch ein `ProjectCommentNotification`-Eintrag für den Projektersteller generiert (Kommentare des Autors auf eigene Projekte lösen keine Benachrichtigung aus).
- Im Header erscheint ein **roter Indikator** am Nachrichtensymbol.
- Unter `/notifications` kann der Autor:
  - Sehen, wer welches Projekt kommentiert hat.
  - Den Kommentartext als Vorschau lesen.
  - Per Klick auf "Read notification" den Status auf gelesen setzen und direkt zum betroffenen Projekt springen.

---

## 👤 6. Benutzerprofil & Avatar-Verwaltung

- **Benutzername & E-Mail ändern**: Validierung auf minimale Länge, E-Mail-Format und automatische Prüfung gegen Duplikate in der Datenbank.
- **Avatar-Upload**:
  - Unterstützt JPG, PNG und WebP bis 6 MB.
  - Bild wird in einem privaten Pfad (`avatars/{userId}/{uuid}`) in Vercel Blob gespeichert.
  - Das alte Profilbild wird gelöscht.
  - Sofortige Anzeige des Profilbilds in der Navigationsleiste des Headers.

---

## 🛡️ 7. Sicherheitsarchitektur & Asset-Protection

- **Private Blobs**: Seiten und Cover liegen nicht in einem öffentlichen S3/Blob-Verzeichnis.
- **Authentifizierter Image-Proxy (`/api/page-image`)**:
  - Verifiziert bei jedem Bildabruf die Session des Nutzers.
  - Prüft, ob das angeforderte Bild zu einem öffentlichen Projekt gehört oder ob der Aufrufer der Besitzer ist.
  - Unterbindet unbefugtes Herunterladen oder Teilen von privaten Entwürfen.
