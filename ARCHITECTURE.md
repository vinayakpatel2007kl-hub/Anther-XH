# System Architecture — AntherXH Polar Science Knowledge Portal

> **Smart India Hackathon 2026 (Problem Statement 26063)**  
> Technical Architecture, Domain Pipelines, and Data Integrity Model

---

## 1. High-Level System Architecture

AntherXH is built as a unified Next.js 14 full-stack platform leveraging server-side rendering, streaming edge/server APIs, PostgreSQL with the `pgvector` extension, and Auth.js session security.

```mermaid
graph TD
    Client[Web Client Browser]
    
    subgraph Edge_and_NextServer["Next.js 14 Application Server (App Router)"]
        Middleware["Security & Auth Middleware<br/>(CSP, Rate Limiting, Route Guard)"]
        
        subgraph PublicRoutes["Public & Educational Modules"]
            Home["/ (Landing & Telemetry Preview)"]
            Repo["/repository & /repository/[slug]"]
            Stations["/stations & /stations/[slug]"]
            Cryo["/cryo-data-hub"]
            Edu["/education & /education/quiz"]
            Ask["/ask-antherxh (RAG Chatbot)"]
        end
        
        subgraph AdminRoutes["Protected Administrative Modules"]
            AdminIngest["/admin/ingest (Batch Datasets)"]
            AdminContent["/admin/content (Content Engine)"]
            AdminClearance["/admin/clearance-approvals"]
            AdminAudit["/admin/treaty-audit (Tamper-Evident Log)"]
        end
        
        subgraph CoreServices["Domain Service Layer"]
            RAG["Grounded Polar RAG Engine<br/>(Hybrid Semantic & Keyword)"]
            ContentEngine["Autonomous Content Dissemination Engine"]
            AuditLogger["SHA-256 Tamper-Evident Chaining Logger"]
            FileValidator["Magic Bytes & Safe Storage Manager"]
        end
    end

    subgraph DatabaseLayer["Data Persistence Layer"]
        Postgres[("PostgreSQL 16 + pgvector")]
        VectorStore["Embedding Chunks (768-dim vector)"]
        RelationalTables["Users, Datasets, Stations, Quizzes, Drafts"]
        AuditLedger["TreatyAuditEntry Chained Table"]
    end

    subgraph ExternalServices["External Providers (Optional / Fallback)"]
        GeminiAPI["Google Gemini 1.5/3.8 API"]
    end

    Client -->|HTTP/HTTPS Request| Middleware
    Middleware --> PublicRoutes
    Middleware --> AdminRoutes
    
    PublicRoutes --> CoreServices
    AdminRoutes --> CoreServices
    
    RAG -->|Semantic Query <=>| VectorStore
    RAG -->|Prompt Context| GeminiAPI
    RAG -.->|Offline Deterministic Fallback| RAG
    
    CoreServices --> Postgres
    AuditLogger --> AuditLedger
```

---

## 2. The Three Core Pillars

### Pillar 1: Polar Scientific Data & Specimen Repository
- **SCAR & Treaty Principles Alignment (Design Goal)**: Datasets follow SCAR (Scientific Committee on Antarctic Research) metadata conventions with simulated DataCite DOIs, polar bounding coordinates, and Antarctic Treaty Article III.1.c open exchange directives.
- **Stratigraphic Visualization**: High-resolution ice core records represent micro-stratigraphy ($\delta^{18}\text{O}$, dust ppb, electrical conductivity ECM, and trapped gas $\text{CO}_2$ ppm).
- **Physical Aliquot Request Pipeline**: Researchers apply for physical ice core samples from $-20^\circ\text{C}$ vault storage. Requests demonstrate simulated Indian Cryosphere Specimen Access (ICSAC) approval workflows and destructive sampling justification.
- **Tamper-Evident Demo Audit Log**: Every research query, download, and specimen request is cryptographically appended with `prevHash`, `currentHash = SHA256(prevHash + action + timestamp + payload)` to demonstrate audit integrity in the prototype.

### Pillar 2: Smart Outreach & Cryosphere Data Hub
- **Station Telemetry Engine**: Live simulated telemetry from Indian polar stations (Bharati, Maitri, Himadri, IndARC Mooring) capturing temperature, wind speed/direction, atmospheric pressure, and satellite uplink telemetry (INSAT-4CR, Iridium Certus).
- **Interactive Multi-Level Education**: Curricula tailored for Secondary (K-12), Undergraduate, and Public tiers. Includes interactive cryosphere assessments with instant feedback.
- **Field Dispatches & Expeditions**: Authentic expedition journals from Indian Antarctic Expeditions (42-ISEA, 43-ISEA) and Arctic IndARC operations.

### Pillar 3: Autonomous Content Engine & Editorial Clearance
```mermaid
sequenceDiagram
    autonumber
    actor Curator as Curator / Admin
    participant CE as Content Engine
    participant LLM as Google Gemini (or Deterministic Synthesizer)
    participant DB as PostgreSQL
    participant Public as Public Portal / Social Feeds

    Curator->>CE: Select published dataset & trigger "Generate Drafts"
    CE->>LLM: Pass dataset metadata, abstract, and stratigraphy
    LLM-->>CE: Return structured drafts (Instagram, Twitter/X, Press Release, Blog)
    CE->>DB: Store drafts with status: PENDING_REVIEW
    Curator->>CE: Review and edit draft copy
    Curator->>CE: Click "Approve & Publish"
    CE->>DB: Update draft status to PUBLISHED & append Audit Entry
    CE->>Public: Render in /media field dispatches or broadcast mock social payloads
```

---

## 3. Grounded Polar RAG Architecture ("Ask AntherXH")

The retrieval-augmented generation pipeline is engineered specifically to eliminate LLM hallucinations by restricting answers to indexed domain knowledge:

```mermaid
flowchart LR
    Query[User Polar Query] --> Sanitizer[Input Sanitizer & Rate Limiter]
    Sanitizer --> ModeSelector{Mode Toggle}
    
    ModeSelector -->|Technical Rigor| TechPrompt[Include depth citations & methodology]
    ModeSelector -->|Simple Public| PubPrompt[Use accessible metaphors & key facts]
    
    TechPrompt --> Embedder[Vector Generator 768-dim]
    PubPrompt --> Embedder
    
    Embedder --> VectorSearch[pgvector Cosine Search<br/>1 - embedding <=> query_vector]
    VectorSearch --> Chunks[Top 4 Curated Chunks]
    
    Chunks --> LLMCall{API Key Available?}
    LLMCall -->|Yes| Gemini[Gemini-3.8-Flash Stream]
    LLMCall -->|No / Offline| Fallback[Deterministic Domain Synthesizer]
    
    Gemini --> StreamResp[SSE Stream with Token & Direct Citation Payload]
    Fallback --> StreamResp
```

1. **Chunk Ingestion**: NetCDF descriptions, ice core summaries, station manuals, and expedition logs are broken into 400-word chunks and embedded as 768-dimensional vectors.
2. **Retrieval**: Uses PostgreSQL `pgvector` with cosine distance operator `<=>` filtered by similarity threshold ($\ge 0.72$).
3. **Dual Personas**:
   - *Technical Rigor*: Cites exact archival codes, ice core depths, and chemical analytical methods.
   - *Simple Public*: Simplifies glaciological concepts for high school students and interested citizens.
4. **Resilient Fallback**: If `GEMINI_API_KEY` is not configured or exceeds quota, the system uses an algorithmic domain synthesizer to guarantee zero downtime during demonstrations.

---

## 4. Security & Role-Based Clearance Matrix

```mermaid
graph TD
    User([User Request]) --> NextAuth[Auth.js Session Evaluation]
    NextAuth --> RoleCheck{Role Check}
    
    RoleCheck -->|PUBLIC| Tier1[Tier 1: Open Public (SCAR-Aligned)]
    RoleCheck -->|EDUCATOR| Tier2[Tier 2: Academic & Educational Hubs]
    RoleCheck -->|RESEARCHER| Tier3[Tier 3: PI Sensor Streams & Raw Rasters]
    RoleCheck -->|CURATOR| Tier3Plus[Tier 3 + Editorial Publishing Clearance]
    RoleCheck -->|ADMIN| Tier4[Tier 4: Vault Specimen Aliquots & Full System]
```

- **Tier 1 (Public)**: Station telemetry summaries, educational modules, public field dispatches, Ask AntherXH.
- **Tier 2 (Academic)**: Lesson plans, educator quiz evaluations, regional expedition summaries.
- **Tier 3 (Principal Investigator)**: High-resolution stratigraphy datasets, raw NetCDF streams, aliquot request submissions.
- **Tier 4 (Executive & ICSAC Review)**: Physical ice core sampling approvals, raw cryptographic audit ledger, system ingestion.

---

## 5. Tamper-Evident Demo Audit Log

To mirror the transparency obligations of the Antarctic Treaty System, AntherXH records sensitive actions in a cryptographic audit chain:

$$\text{Hash}_n = \text{SHA-256}\left(\text{Hash}_{n-1} + \text{Action} + \text{UserId} + \text{ResourceSlug} + \text{Timestamp}\right)$$

If any record in the database is modified retroactively, the chain verification tool (`/admin/treaty-audit`) identifies the exact block index where the hash chain broke, providing provable tamper evidence.
