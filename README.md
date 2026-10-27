# AntherXH — Polar Science Knowledge Portal

> **Smart India Hackathon 2026 (Problem Statement 26063)**  
> *Prototype Demonstration Platform — Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.*

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B%20pgvector-336791?logo=postgresql)](https://github.com/pgvector/pgvector)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

---

## 1. What is AntherXH?

**AntherXH** is an integrated scientific knowledge repository, public outreach portal, and autonomous content dissemination platform developed for Indian polar research expeditions across Antarctica, the Arctic, the Southern Ocean, and the Himalayas. 

Built to address **SIH 2026 PS 26063**, AntherXH bridges the gap between deep polar research (ice core stratigraphy, glaciology, AWS telemetry, physical specimen vault sampling) and global stakeholders (international research peers, educators, students, and citizens) while upholding the open-data mandate of **Article III.1.c of the Antarctic Treaty**.

---

## 2. Core Pillars & Architecture

```
                       ┌──────────────────────────────────────────────┐
                       │           ANTHERXH PORTAL PLATFORM           │
                       └──────────────────────┬───────────────────────┘
                                              │
         ┌────────────────────────────────────┼────────────────────────────────────┐
         ▼                                    ▼                                    ▼
┌──────────────────┐               ┌───────────────────────┐             ┌────────────────────┐
│ 1. POLAR DATA    │               │ 2. SMART OUTREACH     │             │ 3. CONTENT ENGINE  │
│    REPOSITORY    │               │    & CRYOSPHERE HUB   │             │    & DISSEMINATION │
├──────────────────┤               ├───────────────────────┤             ├────────────────────┤
│ • Open Meta(SCAR)│               │ • Polar Stations      │             │ • Multi-format gen │
│ • Stratigraphy   │               │   (Bharati, Maitri,   │             │   (Social, Press,  │
│ • Ice Core Vault │               │    Himadri, IndARC)   │             │    Blogs, Reports) │
│ • Aliquot Access │               │ • Telemetry Streams   │             │ • Editorial Review │
│ • NetCDF & Rasters│              │ • K-12 & UG Lessons   │             │ • Human Clearance  │
│ • Treaty Audit   │               │ • Interactive Quizzes │             │ • One-click Publish│
└────────┬─────────┘               └───────────┬───────────┘             └─────────┬──────────┘
         │                                     │                                   │
         └─────────────────────────────────────┼───────────────────────────────────┘
                                               │
                                               ▼
                              ┌───────────────────────────────────┐
                              │ GROUNDED RAG AI ("Ask AntherXH")  │
                              │ • Vector Search (pgvector cosine) │
                              │ • Confidence & Direct Citations   │
                              │ • Dual Public / Technical Modes   │
                              └───────────────────────────────────┘
```

1. **Polar Data & Specimen Repository**
   - Granular search across Antarctic ice core datasets, Southern Ocean CTD profiles, glaciological radar transects, and Arctic permafrost cores.
   - Interactive ice core stratigraphy visualizer (depth, dust concentration, $\delta^{18}\text{O}$, electrical conductivity, simulated CO₂ PPM).
   - Physical Ice Core Aliquot Request Workflow inspired by Indian Cryosphere Specimen Access (ICSAC) guidelines (Demo workflow).
   - **Tamper-Evident Demo Audit Log**: Cryptographically chained SHA-256 ledger recording all tier accesses and sample allocations.

2. **Outreach & Cryosphere Education**
   - Live telemetry station cards for Bharati Station (Larsemann Hills), Maitri Station (Schirmacher Oasis), Himadri Station (Ny-Ålesund, Svalbard), and IndARC (Kongsfjorden).
   - Structured educational tracks for Secondary (K-12), Undergraduate, and Public learners with interactive cryosphere quizzes.
   - Field dispatches and expedition journals covering 43-ISEA and IndARC seasonal operations.

3. **Autonomous Content Engine & Editorial Clearance**
   - Converts published polar datasets into tailored communication formats (Instagram visual carousels, Twitter/X science threads, Ministry Press Releases, Educational Explainer blogs).
   - Human-in-the-loop review board enforcing curator approval prior to public release.

4. **Grounded Polar RAG ("Ask AntherXH")**
   - High-precision domain retrieval using 768-dimensional embeddings in PostgreSQL `pgvector`.
   - Dual persona toggle: **Simple Public** (intuitive metaphors) vs. **Technical Rigor** (methodological precision with exact depth and parameter citations).
   - Offline-capable deterministic fallback when an external LLM key is absent.

---

## 3. Technology Stack

- **Frontend & Framework**: Next.js 14.2 (App Router, Server Actions, React 18, Standalone output)
- **Styling**: Tailwind CSS, Material Symbols Outlined, Google Newsreader & Inter typography
- **Database & Storage**: PostgreSQL 16+ with `pgvector` extension for semantic vector search
- **ORM & Data Modeling**: Prisma ORM 5.22
- **Authentication**: Auth.js / NextAuth.js v5 (JWT sessions, credential provider, password hashing via bcryptjs)
- **AI & Embeddings**: Google Gemini API (`gemini-1.5-flash` / `gemini-1.5-pro`) with embedded cosine similarity fallback
- **Security & Headers**: Strict CSP, HSTS, X-Content-Type-Options, X-Frame-Options: DENY, sliding-window rate limiters, magic-bytes file validation, Zod request schemas
- **Containerization**: Docker multi-stage build & Docker Compose

---

## 4. Demo Accounts & Role Permissions

The database seed guarantees all five role personas with the password **`Password123!`**:

| Account Email | Role | Clearance Tier | Intended Responsibilities |
|:---|:---|:---|:---|
| `admin@antherxh.demo` | **ADMIN** | Tier 4 (Specimen Access) | System administration, ICSAC physical aliquot review, full audit ledger inspection |
| `curator@antherxh.demo` | **CURATOR** | Tier 3 (PI Raw Streams) | Ingestion review, dataset publishing, Content Engine editorial clearance & broadcast |
| `researcher@antherxh.demo` | **RESEARCHER** | Tier 3 (PI Raw Streams) | Advanced repository queries, stratigraphy data export, physical ice core sampling requests |
| `educator@antherxh.demo` | **EDUCATOR** | Tier 2 (Academic Access) | Educational module navigation, classroom quiz generation, simplified polar media access |
| `citizen@antherxh.demo` | **PUBLIC** | Tier 1 (Open Access / SCAR Principles) | General public exploration, Bharati/Maitri weather observation, Ask AntherXH chatbot |

---

## 5. Quick Start Guide

### Prerequisites
- Node.js 18.18+ (tested on Node 20 and Node 24)
- PostgreSQL 16+ with `pgvector` extension (or Docker)

### Option A: Local Development Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/antherxh.git
   cd antherxh
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the example environment template:
   ```bash
   cp .env.example .env
   ```
   Generate random secure keys for `AUTH_SECRET` and `NEXTAUTH_SECRET` (see instructions below).

4. **Initialize Database & Seed Data**:
   Ensure PostgreSQL is running locally, then push the schema and seed all demo data:
   ```bash
   npx prisma db push
   npm run seed:demo
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

### Option B: One-Command Docker Setup

Run the full platform (Next.js app + PostgreSQL with `pgvector`):

```bash
docker compose up --build
```

The container automatically:
- Waits for PostgreSQL to be healthy
- Applies Prisma schema migrations (`prisma db push`)
- Seeds all 5 demo accounts, polar stations, expeditions, and datasets (`npm run seed:demo`)
- Launches the Next.js production server on [http://localhost:3000](http://localhost:3000)

Health check endpoint: [http://localhost:3000/api/health](http://localhost:3000/api/health).

---

## 6. Security & Key Generation

### Generating `AUTH_SECRET` and `NEXTAUTH_SECRET`

Never use default or hardcoded secrets. Generate a cryptographically secure 32-byte hexadecimal secret:

**Using Node.js (cross-platform):**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Using OpenSSL (Linux / macOS / Git Bash):**
```bash
openssl rand -hex 32
```

Add the generated key to your `.env` file:
```env
AUTH_SECRET="<generated-32-byte-hex-string>"
NEXTAUTH_SECRET="<generated-32-byte-hex-string>"
```

### Security Hardening Measures
- **Magic Bytes Validation**: File uploads check true binary headers (PDF, NetCDF, GeoTIFF, PNG, JPEG, CSV) before ingestion, rejecting spoofed MIME types.
- **Sliding-Window Rate Limiting**: Enforced on authentication (`/api/auth/*`), chatbot (`/api/chat`), uploads (`/api/admin/ingest`), and form submissions.
- **Strict Content Security Policy (CSP)**: Disallows unauthorized external script injection and frame clickjacking (`X-Frame-Options: DENY`).
- **Server-Side Role Verification**: Every administrative API route (`/api/admin/*`) independently checks session role authorizations via server-side session tokens.
- **XSS Sanitization**: Markdown outputs and AI-generated text are sanitized through a strict whitelist sanitizer.

---

## 7. Verification & Smoke Testing

To test the entire application suite without requiring manual navigation:

```bash
# 1. Verify code hygiene and ESLint rules
npm run lint

# 2. Verify TypeScript type safety and compile standalone production build
npm run build

# 3. Execute comprehensive route and API smoke tests
npm run smoke
```

---

## 8. SIH 2026 Prototype Notice

> **Disclaimer**: This prototype was engineered specifically for evaluation in **Smart India Hackathon 2026 (Problem Statement 26063)**. It is not affiliated with the National Centre for Polar and Ocean Research (NCPOR) or the Ministry of Earth Sciences (MoES), Government of India. All station telemetry, expedition logs, dataset DOIs, and personnel names are simulated for demonstration purposes.
