# 🎌 Honyaku.com – Projekt-Überblick

> **Honyaku** (日本語: 翻訳 = *Übersetzung*) ist eine moderne Full-Stack-Webanwendung zur Organisation, Übersetzung und Präsentation von Bild- und Manga-basierten Übersetzungsprojekten.

---

## 🎯 Zweck und Zielsetzung

Das Übersetzen von Mangas, Comics und japanischen Texten erfordert oft das Jonglieren mit Grafikprogrammen, separaten Textdokumenten und Notizen. **Honyaku.com** löst dieses Problem durch eine einheitliche, cloudbasierte Plattform.

Nutzer können:
- Eigene Übersetzungsprojekte erstellen und strukturieren.
- Seiten hochladen, sortieren und Bildmaterial mit Originaltexten und Übersetzungen in verschiedenen Zielsprachen verknüpfen.
- Im interaktiven Reader-Modus Seiten Bild für Bild durchblättern und Übersetzungen parallel lesen.
- Projekte als **Privat** (nur für den Autor sichtbar) oder **Öffentlich** (für die gesamte Community lesbar) freigeben.
- Sich über Kommentare und projektbezogene Benachrichtigungen mit anderen Sprachbegeisterten austauschen.

---

## 👥 Zielgruppe

1. **Manga- & Comic-Übersetzer (Scanlation-Teams & Solo-Übersetzer):** Schnelleres Arbeiten ohne manuelle Bildbearbeitung für reine Skriptfassungen.
2. **Japanisch- und Sprachenlernende:** Praktische Übung anhand authentischer Materialien, Vergleichen von Originaltexten mit Übersetzungen (Englisch / Deutsch).
3. **Leser & Community-Mitglieder:** Entdecken neuer Projekte, Feedback über Kommentare und Austausch im Forum.

---

## 🚀 Technologie-Stack

| Schicht | Technologie | Details & Zweck |
| :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) (v16.4.3) | App Router, React Server Components (RSC), Server Actions |
| **UI-Bibliothek** | [React](https://react.dev/) (v19.3.0) | Moderne Concurrent-Features, Hooks, Client Components |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) (v4) | Utility-First Responsive Styling |
| **Icons** | [Lucide React](https://lucide.dev/) (v1.64.0) | Leichtgewichtige SVG-Icons |
| **Datenbank** | PostgreSQL (Neon Serverless) | Relationale Datenbank mit `@prisma/adapter-neon` |
| **ORM** | [Prisma](https://www.prisma.io/) (v7.10.1) | Typisierter Datenzugriff, Migrationsmanagement |
| **Authentifizierung** | [jose](https://github.com/panva/jose) & [Argon2](https://github.com/ranisalt/node-argon2) | Stateless JWT Sessions in HTTP-Only Cookies, Argon2id Password Hashing |
| **Validierung** | [Zod](https://zod.dev/) | Typsichere Schema-Validierung für Login/Signup |
| **Dateispeicher** | [@vercel/blob](https://vercel.com/docs/storage/vercel-blob) | Privater Cloud-Objektspeicher für Manga-Seiten und Profilbilder |
| **Sprache** | [TypeScript](https://www.typescriptlang.org/) (v5) | Durchgängige Typsicherheit über Client und Server |

---

## 🏗️ System-Architektur im Überblick

```mermaid
flowchart TD
    subgraph Client["Web Browser / Client"]
        UI["Next.js App Interface (React 19)"]
        State["Client State & Forms (useActionState)"]
    end

    subgraph AppServer["Next.js Server (App Router)"]
        RSC["Server Components (SSR / RSC)"]
        SA["Server Actions (Mutations & Auth)"]
        Proxy["API Route Handler (/api/page-image)"]
        AuthMiddleware["Session Management (jose / JWT)"]
    end

    subgraph Storage["Persistenz & Cloud Storage"]
        DB[("PostgreSQL / Neon Database")]
        PrismaORM["Prisma Client ORM"]
        VercelBlob[("Vercel Blob (Private Storage)")]
    end

    UI -->|Interaktion / Navigation| RSC
    UI -->|Form Submissions / Mutationen| SA
    UI -->|Bilder-Abruf| Proxy

    RSC --> AuthMiddleware
    SA --> AuthMiddleware
    AuthMiddleware --> PrismaORM
    SA --> PrismaORM
    SA -->|Bilder hochladen / löschen| VercelBlob

    Proxy --> AuthMiddleware
    Proxy -->|Zugriffskontrolle prüfen| PrismaORM
    Proxy -->|Private Stream abrufen| VercelBlob

    PrismaORM --> DB
```

---

## 🛠️ Schnellstart & Lokale Installation

### Voraussetzungen
- **Node.js** (v20 oder höher empfohlen)
- **npm** (v10 oder höher)
- PostgreSQL-Instanz (z. B. bei [Neon.tech](https://neon.tech))
- Vercel Blob Read/Write Token

### 1. Repository klonen & Abhängigkeiten installieren
```bash
git clone <repository-url>
cd abschlussprojekt-module4-florian-dieker
npm install
```

### 2. Umgebungsvariablen einrichten (`.env.local`)
Erstelle eine Datei `.env.local` im Stammverzeichnis:

```env
# PostgreSQL Verbindung (Neon Serverless)
DATABASE_URL="postgresql://user:password@ep-sample-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# Vercel Blob Storage Token
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."

# JWT Session-Geheimnis (mindestens 32 Zeichen)
SESSION_SECRET="dein-super-sicherer-session-secret-schluessel-12345"
```

### 3. Prisma Client generieren & Datenbank synchronisieren
```bash
npx prisma generate
npx prisma db push
```

### 4. Entwicklungsserver starten
```bash
npm run dev
```
Die Anwendung ist anschließend unter [http://localhost:3000](http://localhost:3000) erreichbar.

---

## 📑 Navigations-Leitfaden zu weiteren Dokumenten

- 🏛️ [Systemarchitektur (architecture.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/architecture.md) – Detaillierte Schichtenarchitektur, ER-Diagramm und Security-Modell.
- 📁 [Wichtigste Dateien (key-files.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/key-files.md) – Codebase-Struktur und Beschreibungen der Kernmodule.
- ⚡ [Features (features.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/features.md) – Detaillierte Aufstellung aller implementierten Anwendungsfunktionen.
- ⚠️ [Bekannte Probleme (known-issues.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/known-issues.md) – Bekannte Bugs, unfertige Routen und technische Hürden.
- 🚀 [Nächste Aufgaben & Ideen (next-tasks.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/next-tasks.md) – Roadmap für zukünftige Erweiterungen (AI-Übersetzung, OCR, Sprechblasen-Overlay).
