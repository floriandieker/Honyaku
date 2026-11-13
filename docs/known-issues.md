# ⚠️ Bekannte Probleme & Technische Schulden (Known Issues)

Dieses Dokument fasst bekannte Mängel, funktionale Lücken und architektonische Verbesserungspotenziale zusammen, die während der Entwicklung des Abschlussprojekts identifiziert wurden.

---

## 🧭 1. Routing- & Verlinkungsfehler

### Diskrepanz in den Language-Library Pfaden
- **Beschreibung**: Auf der Übersichtsseite [app/language-libraries/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/language-libraries/page.tsx#L10-L23) sind die Verlinkungen wie folgt definiert:
  ```ts
  href: "/library/japanese",
  href: "/library/german",
  href: "/library/english",
  ```
- **Problem**: Die eigentlichen Ordner im Next.js App Router liegen jedoch unter `app/language-libraries/japanese/`, `app/language-libraries/german/` usw. Ein Klick auf die Links löst einen **HTTP 404 (Not Found)** Fehler aus.
- **Zustand der Unterseiten**: Die Zielseiten (z. B. [app/language-libraries/japanese/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/language-libraries/japanese/page.tsx#L1-L6)) sind derzeit leere Komponenten-Stubs (`<main className="flex-1"></main>`) ohne Inhalt.
- **Lösung**: Pfade auf `/language-libraries/...` korrigieren und die Grammatik-/Vokabelressourcen implementieren.

### Private Folder Prefix bei Community-Seiten (`_community`)
- **Beschreibung**: Die Community-Ansicht befindet sich im Verzeichnis `app/_community/`.
- **Problem**: In Next.js 14+ / 16 signalisiert ein vorangestellter Unterstrich `_name` einen **Private Folder**, der vom Routing ausgeschlossen wird. Die Route `/community` ist dadurch im Browser nicht aufrufbar.
- **Lösung**: Umbenennung des Verzeichnisses von `_community` zu `community` (bzw. `(community)` als Route Group).

---

## 🗄️ 2. Datenmodell-Anomalien

```mermaid
flowchart TD
    subgraph CurrentModel["Aktuelles Schema (Redundant)"]
        Page1["Page (id, pageNumber, imageUrl)"]
        Trans1["Translation 1 (lang: EN, originalText: '...', translatedText: '...')"]
        Trans2["Translation 2 (lang: DE, originalText: '...', translatedText: '...')"]
        Page1 --> Trans1
        Page1 --> Trans2
    end

    subgraph RecommendedModel["Empfohlenes Schema (Sauber)"]
        Page2["Page (id, pageNumber, imageUrl, originalText)"]
        TransClean1["Translation 1 (lang: EN, translatedText: '...')"]
        TransClean2["Translation 2 (lang: DE, translatedText: '...')"]
        Page2 --> TransClean1
        Page2 --> TransClean2
    end
```

### Platzierung von `originalText` in `Translation`
- **Beschreibung**: In `prisma/schema.prisma` ist `originalText` als Attribut der Entität `Translation` modelliert statt direkt an `Page`.
- **Konsequenz**: Wenn eine Seite mehrere Übersetzungen (z. B. Englisch und Deutsch) besitzt, wird der japanische Originaltext redundant in jedem `Translation`-Datensatz gespeichert. In [app/projects/[slug]/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/page.tsx#L78) muss der Code auf `page.translations[0]?.originalText` zugreifen – ist keine Übersetzung vorhanden, fehlt auch der Originaltext in der Anzeige.
- **Lösung**: `originalText` direkt als Eigenschaft in das `Page`-Model migrieren.

---

## 📤 3. Datei-Upload & Bildoptimierung

| Limitation | Auswirkung | Lösungsvorschlag |
| :--- | :--- | :--- |
| **2 MB Dateigrößen-Limit** | Hochauflösende Scans (z. B. Doppelseiten oder 300 DPI Scans) scheitern beim Upload. | Anheben des Limits auf 5–10 MB und Hinzufügen von clientseitiger Vorab-Kompression (WebP Canvas / Browser-Image-Compression). |
| **Kein Batch-Upload** | Übersetzer müssen jede Seite eines Manga-Kapitels (oft 20–40 Seiten) einzeln hochladen. | Multi-File-Dropzone für den parallelen Upload ganzer Kapitel. |
| **Keine Caching-Header bei privaten Bildern** | `/api/page-image` liefert `Cache-Control: private, no-cache`, wodurch Bilder bei jedem Seitenwechsel neu über das Backend gestreamt werden. | ETag- oder conditional HTTP 304 Not Modified Caching basierend auf `updatedAt`. |

---

## 💻 4. Benutzeroberfläche & UX

### Verwendung nativer Browser-Dialoge
- An mehreren Stellen (z. B. `alert("Please select an image.")` in `ProjectEditor.tsx`) werden synchrone native Browser-Alerts verwendet.
- **Empfehlung**: Ersetzen durch moderne, barrierefreie Toast-Meldungen (z. B. mit `sonner` oder `@shadcn/ui toast`).

### Fehlende Tastatursteuerung im Reader
- Im Reader ([ProjectViewer.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/ProjectViewer.tsx)) kann aktuell nur per Mausklick auf die Buttons umgeblättert werden.
- **Empfehlung**: Listener für `ArrowLeft` und `ArrowRight` ergänzen, um flüssiges Lesen wie bei MangaDex oder Kindle zu ermöglichen.

---

## ⚙️ 5. Next.js 16 / Turbopack Besonderheiten

### Nicht-standardisierte Exporte
- In Dateien wie `app/page.tsx`, `app/projects/[slug]/page.tsx` und `app/notifications/page.tsx` findet sich die Zeile:
  ```ts
  export const instant = false;
  ```
- Dieser Export ist keine Standard-Segment-Config-Option von Next.js (im Gegensatz zu `dynamic`, `revalidate`, `fetchCache`) und wird vom Compiler ignoriert bzw. kann Lint-Warnungen auslösen.
