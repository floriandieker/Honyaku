# 🎌 Honyaku.com – Manga & Comic Translation Platform

> **Honyaku** (日本語: 翻訳 = *Übersetzung*) ist eine Full-Stack-Webanwendung zur Organisation, Übersetzung und Präsentation von Manga- und Comic-Projekten. Entwickelt mit Next.js 16, React 19, Tailwind CSS v4, Prisma ORM und PostgreSQL.

---

## 📚 Projektdokumentation

Die vollständige Dokumentation befindet sich im Ordner [`docs/`](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/):

1. 📖 [Projekt-Überblick (project-overview.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/project-overview.md) – Vision, Zielgruppe, Tech-Stack und Setup.
2. 🏛️ [Systemarchitektur (architecture.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/architecture.md) – Architekturübersicht, ER-Diagramm, Authentifizierungs- & Protected-Image-Flow.
3. 📁 [Wichtigste Dateien (key-files.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/key-files.md) – Verzeichnisbaum und detaillierte Erläuterung aller Kernmodule.
4. ⚡ [Features (features.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/features.md) – Funktionsübersicht (Auth, Editor, Reader, Kommentare, Benachrichtigungen).
5. ⚠️ [Bekannte Probleme (known-issues.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/known-issues.md) – Dokumentierte Problemfelder, Routing-Themen und UX-Schulden.
6. 🚀 [Nächste Ideen & Roadmap (next-tasks.md)](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/docs/next-tasks.md) – Zukünftige Erweiterungen (Batch-Upload, Manga-OCR, KI-Übersetzung).

---

## 🚀 Schnellstart

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Prisma Client & Datenbank vorbereiten
npx prisma generate
npx prisma db push

# 3. Entwicklungsserver starten
npm run dev
```

Die Anwendung läuft standardmäßig unter [http://localhost:3000](http://localhost:3000).
