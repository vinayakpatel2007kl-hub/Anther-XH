# 5-Minute SIH Evaluation Demo Script — AntherXH

> **Smart India Hackathon 2026 (Problem Statement 26063)**  
> *Objective: Provide evaluators and judges with a seamless 5-minute walkthrough demonstrating the three core pillars, AI chatbot, human approval workflow, multi-tier access control, and the tamper-evident audit ledger.*

---

## Demo Summary & Quick Credentials Table

| Segment | Role | Login Email | Password | Primary Feature Highlight |
|:---|:---|:---|:---|:---|
| **Min 0:00–0:45** | Public / Citizen | *(Unauthenticated / Citizen)* | `Password123!` | Public Landing, Bharati/Maitri Telemetry, Cryo-Data Hub |
| **Min 0:45–1:45** | Public / Citizen | `citizen@antherxh.demo` | `Password123!` | Grounded Polar RAG ("Ask AntherXH"), Dual Tone Modes |
| **Min 1:45–2:45** | Researcher | `researcher@antherxh.demo` | `Password123!` | Ice Core Stratigraphy, Tier 3 Access, Aliquot Request |
| **Min 2:45–3:45** | Curator | `curator@antherxh.demo` | `Password123!` | Content Engine: Multi-format generation & Editorial Approval |
| **Min 3:45–4:30** | Admin | `admin@antherxh.demo` | `Password123!` | ICSAC Specimen Approval, Tamper-Evident Demo Audit Log |
| **Min 4:30–5:00** | Any / Summary | — | — | Wrap-up, Architecture, Antarctic Treaty Principles |

---

## Detailed Step-by-Step Walkthrough

### Act I: Public Outreach & Cryosphere Data Hub (0:00 – 0:45)
*Persona: Unauthenticated Citizen / School Student*

1. **Navigate to Home**: Open `http://localhost:3000/`.
   - **Point out to Judges**: Modern polar aesthetic, responsive station telemetry ticker (Bharati Station Larsemann Hills, Maitri Station Schirmacher Oasis, Himadri Svalbard, IndARC).
   - **Show Disclaimer Banner**: Visible prototype disclosure at the bottom of the page noting this is an SIH 2026 prototype.
2. **Click on "Cryo-Data Hub"** in the top navigation bar (`/cryo-data-hub`):
   - Highlight live parameter filters: surface air temperature, wind gusts, ice core retrieval depths.
   - Click on **"Bharati Station"** to view simulated AWS telemetry and satellite uplink status (INSAT-4CR).
3. **Click on "Education"** (`/education`):
   - Briefly showcase the interactive curriculum tracks (K-12 Polar Exploration and Undergraduate Glaciology).
   - Point out the interactive quiz modules designed for classrooms.

---

### Act II: Grounded Polar RAG Chatbot ("Ask AntherXH") (0:45 – 1:45)
*Persona: citizen@antherxh.demo (or use directly from floating widget)*

1. **Navigate to "Ask AntherXH"** (`/ask-antherxh`) or open the floating chat widget on the bottom right.
2. **Demonstrate Query 1: Simple Public Mode**:
   - Ensure the mode toggle is set to **"Simple Public"**.
   - Click one of the quick prompt chips or type:  
     `"Why are ice cores from Antarctica important for studying climate change?"`
   - **Observe**: Real-time streaming response using accessible analogies suitable for students and citizens.
3. **Demonstrate Query 2: Technical Rigor Mode & Citations**:
   - Switch the toggle to **"Technical Rigor"**.
   - Submit prompt:  
     `"What proxy indicators are analyzed in the Bharati ice core record at 180 meters depth?"`
   - **Highlight to Judges**:
     - The answer cites exact chemical proxies: $\delta^{18}\text{O}$, electrical conductivity (ECM), and dust concentration (ppb).
     - Notice the **Verifiable Citations** box displaying the underlying chunk similarity score ($\ge 0.75$) and archival code (`NCPOR-ICR-2023/C04`).
     - Point out that hallucinations are eliminated because responses are strictly constrained to indexed polar science chunks.

---

### Act III: Scientific Data Repository & Physical Specimen Aliquots (1:45 – 2:45)
*Persona: researcher@antherxh.demo / Password123!*

1. **Login as Researcher**:
   - Click **"Sign In"** (`/login`).
   - Enter `researcher@antherxh.demo` and `Password123!`.
   - Click **"Sign In to Polar Portal"**.
2. **Navigate to Repository** (`/repository`):
   - Notice the badge showing **"Clearance: Tier 3 (Principal Investigator)"**.
   - Filter or click on dataset:  
     **"High-Resolution Holocene Ice Core Stratigraphy - Larsemann Hills (C04)"** (`/repository/ncpor-icr-2023-c04`).
3. **Explore Scientific Features**:
   - Scroll down to the **Interactive Stratigraphy Visualizer**: Show the interactive depth profile charting oxygen isotopes and atmospheric dust.
   - Point out the SCAR-aligned bounding coordinates and simulated DataCite DOI.
4. **Trigger Physical Specimen Aliquot Workflow**:
   - Click **"Request Physical Specimen Aliquot (-20°C Vault)"**.
   - Select Sample Segment: `C04-DEPTH-182.4M` (Volume: 25 ml).
   - Sampling Type: Select **"Destructive Analysis (Continuous Flow Analysis)"**.
   - Purpose / Justification: Type `"High-precision trace metal and isotope ratio analysis for SIH 2026 comparative study"`.
   - Click **"Submit ICSAC Sampling Request"**.
   - Notice confirmation: Request submitted with status `UNDER_ICSAC_REVIEW`.

---

### Act IV: Autonomous Content Engine & Editorial Clearance (2:45 – 3:45)
*Persona: curator@antherxh.demo / Password123!*

1. **Switch Account to Curator**:
   - Click user profile on top right, then **"Sign Out"**.
   - Sign in as `curator@antherxh.demo` / `Password123!`.
2. **Access Content Engine Workspace** (`/admin/content`):
   - **Explain to Judges**: Polar researchers generate breakthrough data, but translating discoveries to the public, press, and social platforms often takes weeks. The Content Engine automates this while keeping a scientist in the loop.
3. **Generate Multi-Platform Drafts**:
   - Select Source Dataset: `"High-Resolution Holocene Ice Core Stratigraphy - Larsemann Hills (C04)"`.
   - Select Target Platform: **"Instagram Carousel"** (or **"Ministry Press Release"**).
   - Click **"Generate Content Draft"**.
   - Watch the AI produce structured slides with image prompt suggestions and accessible science captions.
4. **Human-in-the-Loop Editorial Approval**:
   - Click on the generated draft in the **"Drafts Awaiting Editorial Review"** table.
   - Edit the headline or text in the rich editor.
   - Click **"Approve & Broadcast"**.
   - Notice the status immediately updates to `PUBLISHED`, and the dispatch is rendered in the public `/media` hub.

---

### Act V: Administrative Governance & Tamper-Evident Audit Log (3:45 – 4:30)
*Persona: admin@antherxh.demo / Password123!*

1. **Sign in as Admin**:
   - Sign out and log in as `admin@antherxh.demo` / `Password123!`.
2. **Approve Specimen Clearance Request** (`/admin/clearance-approvals`):
   - View the pending aliquot request submitted by `researcher@antherxh.demo` in Act III.
   - Review the destructive sampling justification.
   - Click **"Approve ICSAC Allocation"**.
   - The status updates to `APPROVED` and generates an allocation authorization code.
3. **Inspect the Tamper-Evident Demo Audit Log** (`/admin/treaty-audit`):
   - **Highlight to Judges**: Antarctic Treaty Article III.1.c mandates transparent, verifiable international scientific data exchange.
   - Show the chained cryptographic ledger: Each row displays the timestamp, user, action (`ICSAC_ALIQUOT_APPROVED`), resource, and SHA-256 hash.
   - Click **"Verify Entire Audit Chain"**.
   - Observe the green confirmation banner: **"All 12 cryptographic blocks intact. SHA-256 parent-child hash integrity verified."**

---

### Conclusion & Judging Wrap-Up (4:30 – 5:00)

**Closing Pitch to Judges:**
> *"Judges, AntherXH demonstrates a complete end-to-end realization of SIH 2026 PS 26063. We bridge deep polar science with public engagement through our three pillars: a scientific repository designed around SCAR data-sharing principles with physical ice core aliquot governance, a live-telemetry outreach hub with multi-level education, and an autonomous content dissemination engine with human-in-the-loop review. Powered by grounded RAG AI and a tamper-evident audit ledger, AntherXH ensures Indian polar research remains globally accessible, scientifically rigorous, and fully transparent."*
