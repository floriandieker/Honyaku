# 📁 Wichtigste Dateien (Key Files)

Eine detaillierte Übersicht über die Kernkomponenten, Server Actions und Konfigurationsdateien im Repository.

---

## 🗂️ Verzeichnisstruktur (Auszug)

```text
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx              # Login-Formular mit useActionState
│   │   └── register/page.tsx           # Registrierungs-Formular mit Zod-Validierung
│   ├── _components/
│   │   ├── Header.tsx                  # Dynamischer Header inkl. Skeleton & Unread-Badge
│   │   ├── Footer.tsx                  # Anwendungsweiter Footer
│   │   └── NavItems.tsx                # Client-Navigationslink mit Active-Highlighting
│   ├── actions/
│   │   └── auth.ts                     # Auth Server Actions (signup, login, logout)
│   ├── api/
│   │   └── page-image/route.ts         # Geschützter Proxy für Vercel Blob Bilder
│   ├── notifications/
│   │   ├── actions.ts                  # markNotificationAsRead Server Action
│   │   └── page.tsx                    # Benachrichtigungszentrale für Kommentare
│   ├── profile/
│   │   ├── actions.ts                  # Server Actions für Profildaten & Avatar-Upload
│   │   ├── ProfileEditor.tsx           # Client-Editor für Profilbild, Name & E-Mail
│   │   └── page.tsx                    # Profil-Übersichtsseite
│   ├── projects/
│   │   ├── [slug]/
│   │   │   ├── edit/
│   │   │   │   ├── actions.ts          # Server Actions für Seiten-Upload, Sortierung, Löschung
│   │   │   │   ├── ProjectEditor.tsx   # Kernstück: Interaktiver Seiten- & Übersetzungseditor
│   │   │   │   └── page.tsx            # Editor-Container mit Berechtigungsprüfung
│   │   │   ├── actions.ts              # Kommentar-Erstellung mit automatischer Notification
│   │   │   ├── ProjectComments.tsx     # Kommentarbereich unter öffentlichen Projekten
│   │   │   ├── ProjectViewer.tsx       # Interaktiver Manga-Reader mit Sprachwechsler
│   │   │   └── page.tsx                # Lese-Ansicht für Einzelprojekte
│   │   ├── createproject/
│   │   │   ├── actions.ts              # createProject Server Action mit Cover-Upload
│   │   │   └── page.tsx                # Projekt-Erstellungsformular
│   │   ├── actions.ts                  # updateProjectCover, renameProject, deleteProject
│   │   ├── ProjectCardEditor.tsx       # Popover/Menü für Rename, Visibility & Delete
│   │   └── page.tsx                    # Projektliste mit Filter ("My" / "Public")
│   ├── layout.tsx                      # RootLayout mit Schriftarten und Header-Suspense
│   └── page.tsx                        # Öffentliche Landingpage
├── lib/
│   ├── definitions.ts                  # Zod-Schemas & Typdefinitionen für Formulare
│   ├── prisma.ts                       # Prisma Client Instanziierung mit Neon-Adapter
│   └── session.ts                      # JWT Token Erstellung, Signierung & Verifizierung
├── prisma/
│   └── schema.prisma                   # Datenbank-Schema & Enums
└── package.json                        # Abhängigkeiten & NPM-Skripte
```

---

## 🔐 1. Authentifizierung & Session-Management

### [session.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/lib/session.ts)
- **Funktion**: Verwaltet die kryptografische Erstellung und Verifizierung von JWT-Sitzungen mit der Bibliothek `jose`.
- **Wichtigste Funktionen**:
  - `createSession(userId: string)`: Erstellt ein signiertes JWT mit 7 Tagen Gültigkeit und setzt ein sicheres HTTP-Only Cookie.
  - `verifySession()`: Liest das Session-Cookie aus `next/headers`, validiert die HS256-Signatur mit `SESSION_SECRET` und liefert die `userId` zurück.
  - `deletSession()`: Löscht das Session-Cookie für den Logout.

### [definitions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/lib/definitions.ts)
- **Funktion**: Zentrale Validierungsregeln mit [Zod](https://zod.dev/).
- **Schemas**:
  - `SignupFormSchema`: Prüft Benutzername (mind. 2 Zeichen), E-Mail-Format, Passwortstärke (mind. 8 Zeichen, mind. ein Buchstabe, eine Zahl und ein Sonderzeichen) sowie Passwort-Bestätigung.
  - `LoginFormSchema`: Validiert Eingaben für Benutzername/E-Mail und Passwort.

### [auth.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/actions/auth.ts)
- **Funktion**: Server Actions für Authentifizierungsvorgänge.
- **Wichtigste Funktionen**:
  - `signup(state, formData)`: Hash-Erstellung mit `argon2id`, Benutzeranlage in PostgreSQL und Fehlerabfang bei Duplikaten (Prisma Error `P2002`).
  - `login(state, formData)`: Benutzerabfrage über Username oder E-Mail, Hash-Abgleich via `argon2.verify`, Session-Erstellung und Weiterleitung auf `/projects/my-projects`.
  - `logout()`: Löschen des Session-Cookies und Weiterleitung zur Startseite.

---

## 🗄️ 2. Datenbankschicht & Persistenz

### [schema.prisma](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/prisma/schema.prisma)
- **Funktion**: Definiert alle Tabellen, Relationen, Indizes und Enums (`User`, `Project`, `Page`, `Translation`, `ProjectComment`, `ProjectCommentNotification`, `CommunityPost`).
- Konfiguriert den PostgreSQL-Provider sowie die Generierung des typisierten Prisma-Clients in `app/generated/prisma`.

### [prisma.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/lib/prisma.ts)
- **Funktion**: Singleton-Muster für den Prisma Client zur Vermeidung von Verbindungserweiterungen während Next.js Fast-Refresh in der Entwicklung.
- Nutzt `@prisma/adapter-neon` mit der Verbindungsumgebungsvariable `DATABASE_URL`.

---

## 🖼️ 3. Medien- & Asset-Sicherheit

### [route.ts (page-image)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/api/page-image/route.ts)
- **Funktion**: Authentifizierter Proxy-Endpunkt für private Vercel Blob Dateien.
- **Workflow**:
  1. Extrahiert den Dateipfad (`pathname`) aus den Query-Parametern.
  2. Ermittelt in der Datenbank, ob das Bild zu einer Seite (`Page`), einem Projekt-Cover (`Project`) oder einem Nutzer-Avatar (`User`) gehört.
  3. Prüft Zugriffsberechtigungen:
     - Öffentliche Projekte sind lesbar für alle berechtigten Anfragen.
     - Private Projekte sind ausschließlich für ihren Ersteller (`session.userId === project.createdBy`) einsehbar.
     - Profilbilder dürfen nur vom jeweiligen Nutzer abgerufen werden.
  4. Streamt bei Erfolg die Rohdaten aus `get(pathname, { access: 'private' })` mit strikten Sicherheitsheadern (`X-Content-Type-Options: nosniff`).

---

## 📚 4. Projektverwaltung & Lese-Ansicht

### [projects/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/page.tsx)
- **Funktion**: Haupt-Dashboard nach dem Login mit Tab-Filterung ("My projects" vs. "Public projects").
- Nutzt React Suspense mit `ProjectsSkeleton` für flüssiges Laden.

### [projects/actions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/actions.ts)
- **Wichtigste Funktionen**:
  - `updateProjectCover(projectId, file)`: Validiert MIME-Type (JPG, PNG, WebP) und max. 6 MB, lädt Bild in Vercel Blob hoch und löscht das alte Cover.
  - `renameProject(projectId, name)`: Prüft Besitz und benennt Projekt um.
  - `updateProjectVisibility(projectId, visibility)`: Schaltet zwischen `PUBLIC` und `PRIVATE` um.
  - `deleteProject(projectId)`: Löscht Projekt in der DB kaskadierend und entfernt Cover sowie alle zugehörigen Seitengrafiken aus Vercel Blob.

### [ProjectViewer.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/ProjectViewer.tsx)
- **Funktion**: Interaktiver Client-Manga-Reader.
- **Features**:
  - Großflächige Bildanzeige mit `object-contain`.
  - Dynamische Sprach-Buttons (Original, EN, JA, DE).
  - Seitenwechsler (Vorherige / Nächste Seite mit Tastatursupport oder Buttons).

### [ProjectComments.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/ProjectComments.tsx) & [slug/actions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/actions.ts)
- **Funktion**: Ermöglicht Feedback unter öffentlichen Projekten.
- Die Server Action `createProjectComment` erstellt via `$transaction` den Kommentar und benachrichtigt bei Fremdkommentaren den Projektbesitzer via `ProjectCommentNotification`.

---

## ✏️ 5. Editor für Seiten & Übersetzungen

### [ProjectEditor.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/edit/ProjectEditor.tsx)
- **Funktion**: Komplexeste Client-Komponente der Anwendung.
- **Features**:
  - Upload neuer Comic-/Manga-Seiten mit Client-Preview (`URL.createObjectURL`).
  - Bearbeiten existierender Seiten: Austausch von Bild oder Text.
  - Textarea für japanischen/originalen Text und Übersetzung.
  - Sprachauswahl für die Übersetzung.
  - Umbenennung des Projektnamens und Wechsel des Sichtbarkeitsstatus direkt im Editor.
  - Inline-Reihenfolgeänderung von Seitennummern mit automatischer Verschiebung.

### [slug/edit/actions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/edit/actions.ts)
- **Wichtigste Funktionen**:
  - `uploadPageImage(...)`: Speichert Datei in Vercel Blob und legt `Page` und `Translation` Records an.
  - `updatePage(...)`: Erlaubt simultanes oder partielles Aktualisieren von Bild und Text.
  - `deletePageFromDatabase(pageId)`: Löscht Seite aus DB und Vercel Blob und passt Seitennummern nachfolgender Seiten an.
  - `updatePageNumber(pageId, newNumber)`: Reorganisiert Seitennummern ohne Kollisionen.

---

## 🔔 6. Profil & Benachrichtigungen

### [notifications/actions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/notifications/actions.ts) & [notifications/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/notifications/page.tsx)
- Zeigt alle eingegangenen Benachrichtigungen über Kommentare an.
- `markNotificationAsRead`: Setzt `isRead = true` und leitet direkt zum kommentierten Projekt weiter.

### [profile/actions.ts](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/profile/actions.ts) & [ProfileEditor.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/profile/ProfileEditor.tsx)
- Erlaubt Änderung von Benutzername und E-Mail mit Validierung und Duplikatsprüfung.
- `updateProfileImage`: Ersetzt das Profilbild in Vercel Blob und pflegt den DB-Eintrag.
