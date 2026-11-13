# 🚀 Nächste Aufgaben & Produkt-Roadmap (Next Tasks)

Dieses Dokument skizziert die strategische Weiterentwicklung von **Honyaku.com** – aufgeteilt in drei iterative Entwicklungsphasen sowie konkrete Feature-Konzepte.

---

## 🗺️ Entwicklungs-Roadmap

```mermaid
flowchart LR
    subgraph Phase1["Phase 1: Polish & Bugfixes (Q1)"]
        direction TB
        P1A["Language Library Links & Stubs reparieren"]
        P1B["Community-Route aktivieren (_community -> community)"]
        P1C["Tastatur-Navigation im Manga-Reader (Pfeiltasten)"]
        P1D["Toast-Notification System integrieren (z.B. Sonner)"]
    end

    subgraph Phase2["Phase 2: Workflow & Usability (Q2)"]
        direction TB
        P2A["Batch-Upload für ganze Kapitel (Drag & Drop)"]
        P2B["Clientseitige Bildoptimierung (WebP Kompression)"]
        P2C["Datenbankschema bereinigen (originalText auf Page)"]
        P2D["Lesezeichen & Lesefortschritt speichern"]
    end

    subgraph Phase3["Phase 3: AI & Kollaboration (Q3)"]
        direction TB
        P3A["Manga-OCR & Furigana-Erkennung"]
        P3B["KI-Übersetzungsassistent (Gemini API)"]
        P3C["Visuelles Sprechblasen-Overlay (Canvas)"]
        P3D["Team-Kollaboration (Translator / Proofreader)"]
    end

    Phase1 --> Phase2
    Phase2 --> Phase3
```

---

## 📋 Phase 1: Sofortige Fehlerbehebung & UX-Verbesserung

### 1. Language-Library Navigation reparieren
- [ ] Verlinkungen in [app/language-libraries/page.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/language-libraries/page.tsx) von `/library/*` auf `/language-libraries/*` anpassen.
- [ ] Inhalte für die Unterseiten einfügen (z. B. japanische Grammatikregeln, Partikel-Übersichten wie *wa* vs. *ga*, Vokabellisten für Manga-SFX wie *Doki Doki*, *Gogogo*).

### 2. Community-Bereich live schalten
- [ ] Verzeichnis `app/_community` umbenennen in `app/community`.
- [ ] Das bestehende Prisma-Modell `CommunityPost` mit echten Server Actions für Thread-Erstellung und Antworten verknüpfen.
- [ ] Navigationslink für "Community" in den Haupt-Header einbinden.

### 3. Reader-Ergonomie steigern
- [ ] Globalen Event-Listener für `ArrowLeft` und `ArrowRight` im [ProjectViewer.tsx](file:///Users/floriandieker/Documents/Developer/Syntax/SyntaxProjekte/AbschlussProjektFullStack/abschlussprojekt-module4-florian-dieker/app/projects/[slug]/ProjectViewer.tsx) implementieren.
- [ ] Optional: Unterstützung für Manga-Leserichtung (Rechts-nach-Links / RTL Toggle).

---

## ⚡ Phase 2: Produktivität & Workflow-Erweiterungen

### 1. Batch-Upload ganzer Manga-Kapitel
Übersetzer erhalten Scans typischerweise als ZIP-Archiv oder Ordner mit 20–40 Bildern.
- **Konzept**: Eine Dropzone-Komponente, die mehrere Dateien gleichzeitig entgegennimmt, automatisch nach Dateiname (z. B. `01.jpg`, `02.jpg`) sortiert und parallel in Vercel Blob hochlädt.

```mermaid
flowchart TD
    Dropzone["Kapitel-Upload Dropzone (z.B. 25 Bilder)"]
    Sort["Client-Sortierung nach Dateinamen"]
    Compress["Clientseitige Vor-Kompression (Canvas -> WebP)"]
    Upload["Parallele Server Actions (Chunks à 5 Bilder)"]
    DBInsert["Transaktionaler DB-Insert aller Pages"]

    Dropzone --> Sort --> Compress --> Upload --> DBInsert
```

### 2. Clientseitige Bildkompression
- Reduzierung großer 300 DPI Scans im Browser auf max. 1920px Kantenlänge im WebP-Format.
- Verhindert das Überschreiten des 2-MB-Limits und spart Übertragungsbandbreite.

---

## 🤖 Phase 3: KI-Integration & Visuelles Overlay

### 1. Integriertes Manga-OCR & KI-Übersetzung

```mermaid
sequenceDiagram
    autonumber
    actor Translator as Übersetzer
    participant Editor as ProjectEditor (Client)
    participant AIAction as Server Action (aiTranslate)
    participant VisionAI as Manga-OCR / Vision API
    participant LLM as Gemini 2.0 Flash

    Translator->>Editor: Wählt Bereich oder gesamte Seite
    Editor->>AIAction: Sende Bildausschnitt
    AIAction->>VisionAI: Japanische Schriftzeichen erkennen (Vertikaler Text)
    VisionAI-->>AIAction: Extrahierter Originaltext (Kanji / Kana)
    AIAction->>LLM: Übersetzungs-Prompt mit Kontext ("Translate Manga dialog into natural English/German")
    LLM-->>AIAction: Übersetzungsvorschlag inkl. Worterklärungen
    AIAction-->>Editor: Automatische Befüllung der Textfelder
    Translator->>Editor: Prüft & verfeinert das Ergebnis
```

### 2. Visuelles Sprechblasen-Overlay (Manga Inpainting / Typesetting)
Statt den Text nur in einer separaten Textbox neben dem Bild anzuzeigen, können Übersetzer Textblasen direkt auf der Seite platzieren:
- Klick auf das Bild setzt eine Textbox.
- Weißer Hintergrund blendet das japanische Original aus (*Cleaning*).
- Die Übersetzung wird direkt passend formatiert im Panel angezeigt (*Typesetting*).

### 3. Scanlation-Team Kollaborationsmodus
Erweiterung des Datenmodells um Rollen für Multi-User-Projekte:
- **Admin / Projektleiter**: Erstellt das Projekt und lädt Teammitglieder ein.
- **Translator**: Erfasst Rohübersetzungen.
- **Proofreader (Korrektor)**: Überprüft Grammatik, Tonfall und Konsistenz.
- **Reader / Gast**: Nur Leserechte.

### 4. Export- und Download-Funktionen
- Export fertiger Projekte als **CBZ-Datei** (Comic Book ZIP) oder gebündeltes PDF.
- Download gerenderter Seiten mit eingebrannten Übersetzungen.
