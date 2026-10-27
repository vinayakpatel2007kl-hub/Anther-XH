# AntherXH — Product Requirements Document (PRD) & Comprehensive Project Brief

**Project Name:** AntherXH (Polar Science Knowledge Portal & Archival Operating System)  
**Client / Sponsoring Agency:** National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences (MoES), Government of India  
**Document Status:** Complete & Approved Specification  
**Design System:** Glacial Archival (Light theme, Newsreader serif display / Inter sans, arctic ice `#4fb3d9` palette)  
**Target Devices:** Desktop Web (1440px baseline) & Responsive Mobile (390px iOS/Android Web App)  

---

## 1. Executive Summary & Vision

**AntherXH** is a prototype digital scientific repository, public outreach portal, and administrative ingestion engine designed for Smart India Hackathon 2026 (PS 26063) to showcase knowledge dissemination for India's polar research initiatives across Antarctica (Bharati and Maitri stations), the Arctic (Himadri station, Ny-Ålesund, Svalbard), and the Southern Ocean / Himalayas (IndARC mooring, cryosphere traverses).

Governed under **Antarctic Treaty Article III §1(b–c)** open-data principles (demonstrating open international exchange of scientific observations and data) and the **SCAR (Scientific Committee on Antarctic Research)** data framework, AntherXH bridges two distinct user domains:
1. **The Global Scientific & Institutional Community:** High-throughput access to raw continuous-flow isotopic spectroscopy (CRDS), physical ice core stratigraphy, NetCDF/HDF5 sensor arrays, genomic extremophile sequences, and specimen aliquot requests.
2. **Educators, Students, and the Public:** Accessible cryospheric narratives, interactive paleoclimate lessons, expedition timelines, polar field dispatches, and an AI-powered conversational inquiry engine ("Ask AntherXH").

---

## 2. Target Personas & User Journeys

| Persona | Role / Affiliation | Core Objectives | Primary Interfaces |
| :--- | :--- | :--- | :--- |
| **Dr. Rajeshwari Sengupta** | Lead Paleoclimatologist & Chief Curator (Simulated Persona) | Ingest large batch files (NetCDF/HDF5), verify AI-extracted metadata, manage Antarctic Treaty Art. III demo audit entries, audit cryo-vault inventory. | Admin Operations Dashboard, Batch Ingestion Pipeline, AI Metadata Review. |
| **Dr. Elena V. Rostova** | Visiting Principal Investigator (AWI / SCAR Fellow) | Explore high-resolution $\delta^{18}\text{O}$ and $\text{CH}_4$ records, apply for institutional Tier 3/4 specimen aliquot clearance, query data via Python/API. | Researcher Portal Login, Credential Registration, Dataset Detail, AI Assistant. |
| **Arjun M.** | High School Earth Science Educator | Access validated polar curriculum, assign ice core paleoclimatology lessons, evaluate student comprehension through cryosphere quizzes. | Smart Education Hub, Interactive Lesson Page, Cryosphere Quiz & Assessment. |
| **Kavita Nair** | Science Journalist / Public Citizen | Follow live station telemetry, read field dispatches from Southern Ocean voyages, ask plain-language questions to the AI assistant. | Public Homepage, Media Hub & Article Detail, Floating "Ask AntherXH" Widget. |

---

## 3. Product Architecture & Information Hierarchy

AntherXH is partitioned into three interconnected tiers:

### 3.1 Public Outreach & Education Layer
- **Homepage (Desktop & Mobile):** Live polar station weather ticker (Bharati, Maitri, Himadri), interactive polar stereographic map, featured core archive showcases, and newsletter subscription.
- **Media Hub & Dispatches:** Curated editorial storytelling on polar expeditions, crystalline ice core photography, field logbooks, and researcher commentary.
- **Smart Education Hub:** Learning tracks for secondary and university students, downloadable classroom kits, and automated cryosphere assessment modules.

### 3.2 Open Scientific Knowledge Repository
- **Discovery Engine:** Multi-facet filtered search by polar region, date range/calibrated BP age, expedition number (e.g., 42-ISEA, 43-ISEA), data type (NetCDF, FASTA, CTD), and clearance tier.
- **Resource Detail Pages:** In-situ continuous flow analysis (CFA) interactive charts, geodetic coordinates (WGS84 EPSG:3031), physical borehole parameters, sub-sample aliquot segments, and DataCite DOI citation generators.
- **Expeditions Portal:** Historical and active voyage logs, interactive map waypoints, icebreaker tracking (e.g., R/V Vasily Golovnin), and recovered core metrics.
- **"Ask AntherXH" AI Assistant:**
  - *Full-page Workspace:* Chronological research session history, dual-mode ("Technical Rigor" vs. "Simple / Public"), citation chips, and live model governance notices.
  - *Contextual Floating Widget:* Docked non-intrusively across repository datasets for instantaneous data exploration.

### 3.3 Institutional & Administrative Operations Layer
- **Authentication & Clearance Portal:** Multi-step credentialing linking ORCID iDs, government SSO (Parichay), and clearance tier allocation (Tier 1 Open SCAR through Tier 4 Physical Specimen Aliquots).
- **Curatorial Dashboard:** Real-time ingestion volumetrics, satellite uplink pipes (INSAT-4CR / Inmarsat), cold-chain vault monitoring (-20.4°C baseline in Goa), and treaty compliance auditing.
- **Batch Ingestion & AI Metadata Curation Flow:** Multi-file drag-and-drop supporting up to 8.5 GB per stream, automated CF-1.8 schema linting, and a dual-column editorial review environment for AI-generated summaries and taxonomy.

---

## 4. Key Functional Requirements & Specifications

### FR-01: Multi-Tier Institutional Clearance Matrix
- **Tier 1 (Open Public SCAR Access):** Instantaneous download of peer-reviewed monographs, public summaries, and seasonal bulletins.
- **Tier 2 (Academic & Research):** Domain-verified access to continuous flow analysis (CFA) summaries and AWS meteorological timeseries.
- **Tier 3 (Principal Investigator / Co-PI):** Raw 1-second instrumentation sensor streams, high-resolution GIS boundary shapefiles, and drone multispectral LIDAR rasters. Requires ORCID verification and MoES project endorsement.
- **Tier 4 (Physical Specimen Aliquots):** Destructive/non-destructive physical sampling of ice cores (-20°C vault storage) and benthic sediments. Requires formal Indian Cryosphere Specimen Advisory Committee (ICSAC) board approval.

### FR-02: AI Ingestion & Metadata Review Pipeline
- Automated header extraction from NetCDF-4, HDF5, GeoTIFF, and FASTA files.
- Synthesis of dual summaries: LaTeX-supported technical abstracts ($\delta^{18}\text{O}$, $\delta\text{D}$, $\text{CH}_4$) and plain-language cryosphere narratives with readability scores and Hindi (*Rajbhasha*) translation.
- Interactive SCAR keyword tagging with predictive suggestions and human-in-the-loop validation prior to DataCite DOI minting.

### FR-03: Real-Time Field Station Telemetry Integration
- Ingestion of live weather and operational telemetry via INSAT-4CR and Iridium Certus networks.
- Real-time station ticker displaying temperature, wind velocity, and satellite uplink integrity for:
  - *Bharati Station (Larsemann Hills, 69°24'S, 76°11'E)*
  - *Maitri Station (Schirmacher Oasis, 70°46'S, 11°44'E)*
  - *Himadri Station (Ny-Ålesund, Svalbard, 78°55'N, 11°56'E)*
  - *IndARC Submerged Fjord Mooring (Kongsfjorden, 192m depth)*

### FR-04: High-Performance Paleoclimate Data Visualization
- Interactive depth-to-age stratigraphy profiles linking physical borehole depths (meters) to calibrated calendar ages (cal yr BP).
- Synchronized dual-parameter graphs (e.g., continuous water isotopes vs. trapped greenhouse gas concentrations).

---

## 5. Screen Inventory & Asset Traceability

The project currently contains **21 high-fidelity screens** covering every workflow:

1. `{{DATA:SCREEN:SCREEN_36}}` — Polar Science Knowledge Portal (Desktop Homepage)
2. `{{DATA:SCREEN:SCREEN_34}}` — Polar Science Knowledge Portal (Mobile Homepage)
3. `{{DATA:SCREEN:SCREEN_32}}` — Open Polar Scientific Knowledge Repository (Desktop)
4. `{{DATA:SCREEN:SCREEN_30}}` — Larsemann Hills Ice Core Stratigraphy Resource Detail (Desktop)
5. `{{DATA:SCREEN:SCREEN_28}}` — Polar Expeditions Directory & Interactive Field Operations (Desktop)
6. `{{DATA:SCREEN:SCREEN_26}}` — Smart Polar Education & Educator Resource Hub (Desktop)
7. `{{DATA:SCREEN:SCREEN_24}}` — Ice Core Paleoclimatology Lesson: Trapped Atmosphere (Desktop)
8. `{{DATA:SCREEN:SCREEN_22}}` — Interactive Cryosphere Quiz & Assessment Results (Desktop)
9. `{{DATA:SCREEN:SCREEN_18}}` — Polar Media Hub & Dispatches from the Cryosphere (Desktop)
10. `{{DATA:SCREEN:SCREEN_16}}` — Media Hub: Trapped in Crystalline Glass Article Detail (Desktop)
11. `{{DATA:SCREEN:SCREEN_14}}` — Scientific Repository with Ask AntherXH Floating AI Widget (Desktop)
12. `{{DATA:SCREEN:SCREEN_12}}` — Ask AntherXH AI Scientific Research Assistant (Full Desktop Workspace)
13. `{{DATA:SCREEN:SCREEN_10}}` — Institutional Researcher Portal Login (Desktop)
14. `{{DATA:SCREEN:SCREEN_8}}` — Researcher Registration & Clearance Portal (Desktop)
15. `{{DATA:SCREEN:SCREEN_6}}` — Admin & Curatorial Operations Dashboard (Desktop)
16. `{{DATA:SCREEN:SCREEN_4}}` — Admin Batch Ingestion & Dataset Upload (Desktop)
17. `{{DATA:SCREEN:SCREEN_2}}` — Admin AI Metadata Review & Clearance (Desktop)
18. `{{DATA:SCREEN:SCREEN_40}}` — Ice Core Stratigraphy Archive (Mobile App)
19. `{{DATA:SCREEN:SCREEN_42}}` — Cryosphere Data Hub (Mobile App)
20. `{{DATA:SCREEN:SCREEN_44}}` — Polar Expeditions Directory (Mobile App)
21. `{{DATA:SCREEN:SCREEN_46}}` — Field Dispatch & Telemetry (Mobile App)

---

## 6. Technical Stack & Governance Standards

- **Design System Tokens:** `Glacial Archival` (`#4fb3d9` Arctic Cyan accent, deep marine `#0c1e28` surfaces, Newsreader display typography, Inter interface type).
- **Design Goals & Regulatory Principles Alignment:**
  - *Antarctic Treaty (1959, Art. III §1c)*: Open exchange of scientific findings and telemetry.
  - *Madrid Protocol (1991)*: Environmental protection, fauna conservation, and waste management audit trails.
  - *FAIR Data Principles*: Designed around Findable, Accessible, Interoperable, and Reusable scientific payloads (Prototype Goal).
  - *MeitY Cyber Security Guidelines*: Designed around Government of India cyber security best practices, password entropy, and simulated Parichay SSO federation (Prototype).
- **Data Schemas:** DataCite v4.4 metadata kernel, CF-1.8 (Climate and Forecast) NetCDF conventions, ISO-19115 geographic metadata, and WGS84 Antarctic Polar Stereographic projection (EPSG:3031).
