# 🏛️ Systemarchitektur

Dieses Dokument beschreibt die technische Architektur, Datenmodelle, Sicherheitsmechanismen und Interaktionsflüsse von **Honyaku.com**.

---

## 📐 Architektur-Übersicht

Honyaku basiert auf einer modernen **Next.js 16 (App Router)** Schichtenarchitektur, die Server Components, Server Actions und Client Components nahtlos miteinander verbindet.

```mermaid
flowchart TB
    subgraph Presentation["Präsentationsschicht (Next.js & React 19)"]
        RSC["React Server Components (SSR / Data Fetching)"]
        CC["Interactive Client Components ('use client')"]
        Skel["Streaming & Suspense Skeletons"]
    end

    subgraph Logic["Business- & Backend-Logik (Server-Side)"]
        SA["Server Actions ('use server')"]
        AuthService["Session & Auth Service (jose / Argon2)"]
        RouteHandler["Protected API Route Handler (/api/page-image)"]
    end

    subgraph DataAccess["Datenzugriff & ORM"]
        PrismaClient["Prisma ORM Client (v7.10)"]
        NeonAdapter["@prisma/adapter-neon (Connection Pooling)"]
    end

    subgraph ExternalServices["Externe Infrastruktur"]
        PostgresDB[("Neon Serverless PostgreSQL")]
        VercelBlob[("Vercel Blob Object Storage (Private)")]
    end

    RSC --> Skel
    CC -->|Form Data / Mutations| SA
    RSC -->|Queries| PrismaClient
    SA --> AuthService
    SA --> PrismaClient
    SA -->|Upload / Delete Blobs| VercelBlob

    CC -->|Image Request mit Pathname| RouteHandler
    RouteHandler --> AuthService
    RouteHandler --> PrismaClient
    RouteHandler -->|Stream File Data| VercelBlob

    PrismaClient --> NeonAdapter
    NeonAdapter --> PostgresDB
```

---

## 🗄️ Datenmodell & Entity-Relationship-Diagramm

Die Persistenzschicht ist in PostgreSQL modelliert und wird über Prisma verwaltet. Folgende Entitäten existieren im System:

```mermaid
erDiagram
    User ||--o{ Project : "creates (createdBy)"
    User ||--o{ CommunityPost : "authors (authorId)"
    User ||--o{ ProjectComment : "writes (authorId)"
    User ||--o{ ProjectCommentNotification : "receives (recipientId)"

    Project ||--o{ Page : "contains (projectId)"
    Project ||--o{ ProjectComment : "has (projectId)"

    Page ||--o{ Translation : "has (pageId)"

    ProjectComment ||--o| ProjectCommentNotification : "triggers (commentId)"

    User {
        String id PK "cuid()"
        String username UK "unique"
        String email UK "unique"
        String passwordHash
        String profileImageUrl "nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    Project {
        String id PK "cuid()"
        String projectName
        ProjectVisibility visibility "PUBLIC | PRIVATE"
        String coverImageUrl "nullable"
        String createdBy FK
        DateTime createdAt
        DateTime updatedAt
    }

    Page {
        String id PK "cuid()"
        Int pageNumber "unique per project"
        String imageUrl "Blob pathname"
        String projectId FK
    }

    Translation {
        String id PK "cuid()"
        String originalText
        String translatedText
        String language "EN | JA | DE"
        String pageId FK "unique per page & lang"
        DateTime createdAt
        DateTime updatedAt
    }

    ProjectComment {
        String id PK "cuid()"
        String content
        String projectId FK
        String authorId FK
        DateTime createdAt
        DateTime updatedAt
    }

    ProjectCommentNotification {
        String id PK "cuid()"
        String recipientId FK
        String commentId FK "unique"
        Boolean isRead "default: false"
        DateTime createdAt
    }

    CommunityPost {
        String id PK "cuid()"
        String title
        String content
        String authorId FK
        DateTime createdAt
        DateTime updatedAt
    }
```

### Modell-Eigenschaften & Kaskadierendes Löschen (`Cascade`)
- **`Page` zu `Project`**: Wird ein Projekt gelöscht, werden alle zugehörigen Seiten und Übersetzungen kaskadierend aus der Datenbank entfernt (`onDelete: Cascade`).
- **`Translation` zu `Page`**: Übersetzungen gehören fest zu einer Einzelseite und werden bei Seitenlöschung automatisch entfernt.
- **`ProjectComment` & `ProjectCommentNotification`**: Wird ein Kommentar oder Projekt gelöscht, wird auch die verknüpfte Benachrichtigung aufgeräumt.
- **Vercel Blob Bereinigung**: In Server Actions wie `deleteProject` und `deletePageFromDatabase` werden vor bzw. nach dem DB-Delete auch die physischen Bilddateien aus Vercel Blob gelöscht.

---

## 🔐 Authentifizierung & Sitzungsverwaltung

Honyaku nutzt eine statuslose (stateless) JWT-Authentifizierung mit kryptografischer Signierung über die Bibliothek `jose`.

```mermaid
sequenceDiagram
    autonumber
    actor User as Benutzer
    participant Browser as Browser (Client)
    participant AuthAction as Server Action (login)
    participant DB as PostgreSQL (Prisma)
    participant Cookie as Cookie Storage (HTTP-Only)

    User->>Browser: Eingabe von Login-ID & Passwort
    Browser->>AuthAction: Aufruf via Server Action
    AuthAction->>AuthAction: Validierung via Zod (LoginFormSchema)
    AuthAction->>DB: Suche Benutzer nach Username oder Email
    DB-->>AuthAction: Benutzer-Datensatz inkl. Password-Hash
    AuthAction->>AuthAction: Passwort-Prüfung via argon2.verify()
    alt Passwort gültig
        AuthAction->>AuthAction: SignJWT (HS256, 7 Tage Laufzeit, sub: userId)
        AuthAction->>Cookie: Setze Cookie 'session' (httpOnly, sameSite: lax, secure)
        AuthAction-->>Browser: Redirect auf /projects
    else Ungültig
        AuthAction-->>Browser: Fehlermeldung ("Invalid username or password.")
    end
```

### Sicherheitsmerkmale der Authentifizierung:
1. **Passwort-Hashing**: Verwendung von `argon2id` mit hohem Kostenfaktor (`memoryCost: 65536 KB`, `timeCost: 3`, `parallelism: 1`), um Brute-Force- und ASIC-Angriffe abzuwehren.
2. **HTTP-Only Cookies**: Das Sitzungstoken kann nicht per JavaScript (`document.cookie`) ausgelesen werden (XSS-Schutz).
3. **Stateless Verification**: Bei jeder Server-Komponente oder Server Action verifiziert `verifySession()` das Token mithilfe des `SESSION_SECRET` ohne zusätzliche DB-Abfrage für Basisfunktionen.

---

## 🖼️ Geschützte Medien-Auslieferung (`/api/page-image`)

Ein wesentliches architektonisches Highlight ist die **Zugriffskontrolle für Bilder**. Manga-Seiten und private Coverbilder liegen nicht öffentlich frei im Netz, sondern sind in Vercel Blob als `access: 'private'` gespeichert.

```mermaid
sequenceDiagram
    autonumber
    actor Reader as Betrachter (Browser)
    participant RouteHandler as GET /api/page-image
    participant Session as verifySession()
    participant DB as PostgreSQL (Prisma)
    participant VercelBlob as Vercel Blob API

    Reader->>RouteHandler: Anfrage mit ?pathname=projects/.../uuid.png
    RouteHandler->>Session: Prüfe aktuellen Benutzer
    Session-->>RouteHandler: session (userId) oder null

    RouteHandler->>DB: Prüfe Bildzugehörigkeit (Page, Project oder User)
    DB-->>RouteHandler: Projekt- & Sichtbarkeits-Daten

    alt Bild gehört zu privatem Projekt & User != Owner
        RouteHandler-->>Reader: HTTP 403 Forbidden ("Access denied.")
    else Zugriff erlaubt (Owner, öffentliches Projekt oder Profilbild)
        RouteHandler->>VercelBlob: get(pathname, access: 'private')
        VercelBlob-->>RouteHandler: Stream mit Bild-Bytes & ContentType
        RouteHandler-->>Reader: HTTP 200 Stream (Cache-Control: private, nosniff)
    end
```

### Vorteile dieses Proxy-Modells:
- **Schutz von privaten Projekten**: Unbefugte können keine Bild-URLs erraten oder teilen, wenn ein Projekt auf `PRIVATE` steht.
- **Keine direkten Secret-Leaks**: Der Vercel Blob Read-Write-Token verbleibt ausschließlich serverseitig.
- **Konsistente Header**: `X-Content-Type-Options: nosniff` und dedizierte `Cache-Control` Direktiven.

---

## 🔄 Lebenszyklus: Seite bearbeiten & übersetzen

```mermaid
sequenceDiagram
    autonumber
    actor Author as Übersetzer / Autor
    participant EditorUI as ProjectEditor.tsx
    participant EditAction as updatePage() / uploadPageImage()
    participant Blob as Vercel Blob
    participant DB as PostgreSQL

    Author->>EditorUI: Wählt Bild aus / tippt Originaltext & Übersetzung
    Author->>EditorUI: Klick auf "Save page"
    EditorUI->>EditAction: Server Action Aufruf mit Daten & Bild
    EditAction->>EditAction: Berechtigungsprüfung (Ist Session.userId der Owner?)

    alt Neues Bild hochgeladen
        EditAction->>Blob: put(neues Bild) -> neuer pathname
        EditAction->>Blob: del(altes Bild)
    end

    EditAction->>DB: Upsert / Update Page & Translation Record
    DB-->>EditAction: Aktualisierte Datensätze
    EditAction-->>EditorUI: Erfolg & neue Daten
    EditorUI->>Author: Aktualisierte Vorschau & Seitenliste
```
