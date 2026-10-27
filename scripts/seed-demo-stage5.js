// scripts/seed-demo-stage5.js
if (process.loadEnvFile) {
  try { process.loadEnvFile(); } catch (e) {}
}
const { PrismaClient, UserRole, ClearanceTier, PolarRegion, ResourceType, DatasetCategory, DatasetStatus, ContentPlatform, ContentStatus, ApprovalStatus } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const prisma = new PrismaClient();
const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Deterministic 768-dimensional vector generator for pgvector
function generateVector(seedString) {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash << 5) - hash + seedString.charCodeAt(i);
    hash |= 0;
  }
  const values = [];
  let norm = 0;
  for (let i = 0; i < 768; i++) {
    const val = Math.sin((hash + i) * 0.1) * Math.cos(i * 0.3);
    values.push(val);
    norm += val * val;
  }
  norm = Math.sqrt(norm) || 1;
  const normalized = values.map((v) => Number((v / norm).toFixed(6)));
  return `[${normalized.join(',')}]`;
}

async function getEmbedding(text) {
  if (!apiKey || !genAI) {
    return generateVector(text);
  }
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
    const result = await model.embedContent({
      content: { role: 'user', parts: [{ text: text.slice(0, 2048) }] },
      outputDimensionality: 768,
    });
    return `[${result.embedding.values.join(',')}]`;
  } catch (err) {
    return generateVector(text);
  }
}

async function main() {
  console.log('================================================================');
  console.log('   ANTHERXH STAGE 5A IDEMPOTENT COMPREHENSIVE SEED ENGINE       ');
  console.log('   All data generated conforms to NCPOR / MoES SCAR guidelines  ');
  console.log('================================================================\n');

  // 1. CLEANUP (Idempotent execution)
  console.log('1. Clearing existing demo entities...');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "ResourceChunk" CASCADE;');
  await prisma.treatyAuditEntry.deleteMany({});
  await prisma.clearanceRequest.deleteMany({});
  await prisma.cryoVaultSensorLog.deleteMany({});
  await prisma.contentDraft.deleteMany({});
  await prisma.resourceChunk.deleteMany({});
  await prisma.aliquotRequest.deleteMany({});
  await prisma.specimenAliquot.deleteMany({});
  await prisma.iceCoreBorehole.deleteMany({});
  await prisma.dataset.deleteMany({});
  await prisma.telemetryReading.deleteMany({});
  await prisma.polarStation.deleteMany({});
  await prisma.mediaDispatch.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.quizQuestion.deleteMany({});
  await prisma.cryosphereQuiz.deleteMany({});
  await prisma.educationLesson.deleteMany({});
  await prisma.polarGlossaryTerm.deleteMany({});
  await prisma.teacherResource.deleteMany({});
  await prisma.expedition.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('   ✓ Database tables cleaned.');

  // 2. DEMO USERS & PENDING APPLICANTS
  console.log('\n2. Seeding Demo Users & Clearance Applicants...');
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Dr. Vikramaditya Rawat',
      email: 'admin@antherxh.demo',
      passwordHash,
      role: UserRole.ADMIN,
      clearanceTier: ClearanceTier.TIER_4,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'National Centre for Polar and Ocean Research (NCPOR)',
      designation: 'Director & Chief Polar Administrator',
      department: 'Executive Curatorial & Mission Oversight Directorate',
      orcidId: '0000-0001-5050-9901',
      parichayId: 'PAR-ADM-NCPOR-0001',
      moesGrantRef: 'MoES/HQ/ADMIN/2026/01',
    },
  });

  const curator = await prisma.user.create({
    data: {
      name: 'Dr. Sunita Deshmukh',
      email: 'curator@antherxh.demo',
      passwordHash,
      role: UserRole.CURATOR,
      clearanceTier: ClearanceTier.TIER_4,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'NCPOR National Ice Core Vault Facility, Goa',
      designation: 'Senior Scientist & Chief Cryo-Vault Curator',
      department: 'Cryosphere Spectroscopy & Borehole Stratigraphy Div.',
      orcidId: '0000-0002-8821-4432',
      parichayId: 'PAR-CUR-NCPOR-0002',
      moesGrantRef: 'MoES/VAULT/GOA/2025/14',
    },
  });

  const researcher = await prisma.user.create({
    data: {
      name: 'Dr. Arvind Saxena',
      email: 'researcher@antherxh.demo',
      passwordHash,
      role: UserRole.RESEARCHER,
      clearanceTier: ClearanceTier.TIER_3,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Indian Institute of Technology Bombay (IITB)',
      designation: 'Principal Investigator & Associate Professor',
      department: 'Department of Earth & Atmospheric Sciences',
      orcidId: '0000-0003-1940-7711',
      parichayId: 'PAR-PI-IITB-0089',
      moesGrantRef: 'MoES/43-ISEA/GLAC/2024/09',
    },
  });

  const educator = await prisma.user.create({
    data: {
      name: 'Prof. Rajesh K. Varma',
      email: 'educator@antherxh.demo',
      passwordHash,
      role: UserRole.EDUCATOR,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Central Board of Secondary Education (CBSE)',
      designation: 'National Curriculum Coordinator in Earth Sciences',
      department: 'Curriculum & Polar Outreach Directorate',
      orcidId: '0000-0002-3312-9904',
      moesGrantRef: 'CBSE/EARTH/2024/EDU',
    },
  });

  const citizen = await prisma.user.create({
    data: {
      name: 'Ananya Sharma',
      email: 'citizen@antherxh.demo',
      passwordHash,
      role: UserRole.PUBLIC,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Citizen Science & Open Cryosphere Network',
      designation: 'Independent Science Communicator',
      department: 'Public Cryosphere Outreach',
    },
  });

  // Pending Applicants for /admin/clearance-approvals demonstration
  const pendingUser1 = await prisma.user.create({
    data: {
      name: 'Dr. Elena V. Rostova',
      email: 'elena.rostova@awi.de',
      passwordHash,
      role: UserRole.RESEARCHER,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.PENDING,
      institution: 'Alfred Wegener Institute (AWI) Bremerhaven',
      department: 'Glaciology & Ice Core Metrology',
      designation: 'Senior Research Fellow',
      orcidId: '0000-0002-1825-0097',
      moesGrantRef: 'EXP-44-ISEA-PROP-7842',
    },
  });

  await prisma.clearanceRequest.create({
    data: {
      userId: pendingUser1.id,
      requestedTier: ClearanceTier.TIER_3,
      currentTier: ClearanceTier.TIER_1,
      status: ApprovalStatus.PENDING,
      projectTitle: 'High-Resolution Continuous Flow Spectroscopic δ18O Profiling of Central Dronning Maud Land Ice Cores',
      grantNumber: 'EXP-44-ISEA-PROP-7842',
      fundingAgency: 'MoES / Helmholtz Association AWI',
      justification: 'Access to 1-second CRDS spectroscopy laser streams and CFA data matrices required for Holocene temperature calibration.',
      documentName: 'AWI_Directorate_Endorsement_Letter_Rostova.pdf',
      documentUrl: '/uploads/sample-endorsement.pdf',
      disclaimerNote: 'Sample content for demonstration',
    },
  });

  const pendingUser2 = await prisma.user.create({
    data: {
      name: 'Dr. Marcus Chen',
      email: 'marcus.chen@bas.ac.uk',
      passwordHash,
      role: UserRole.RESEARCHER,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.PENDING,
      institution: 'British Antarctic Survey (BAS)',
      department: 'Palaeoenvironments, Ice & Climate Group',
      designation: 'Principal Glaciologist',
      orcidId: '0000-0001-9283-7741',
      moesGrantRef: 'BAS-NCPOR-DEEP-2024',
    },
  });

  await prisma.clearanceRequest.create({
    data: {
      userId: pendingUser2.id,
      requestedTier: ClearanceTier.TIER_4,
      currentTier: ClearanceTier.TIER_1,
      status: ApprovalStatus.PENDING,
      projectTitle: 'Sub-sampling of Basal Ice Core Segments for Clathrate Methane Evolution (284m Horizon)',
      grantNumber: 'BAS-NCPOR-DEEP-2024',
      fundingAgency: 'UK NERC / MoES International Polar Bilateral',
      justification: 'Physical specimen aliquot request for non-destructive CT scanning and trace gas extraction at -20°C Goa vault.',
      documentName: 'BAS_NERC_Bilateral_Sanction_Order.pdf',
      documentUrl: '/uploads/sample-endorsement.pdf',
      disclaimerNote: 'Sample content for demonstration',
    },
  });

  console.log('   ✓ 5 Demo Accounts + 2 Pending Clearance Requests configured.');

  // 3. POLAR STATIONS (5 facilities)
  console.log('\n3. Seeding Polar Stations & Telemetry Arrays...');
  const stationsData = [
    {
      name: 'Bharati Station',
      slug: 'bharati-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -69.4072,
      longitude: 76.1872,
      elevationMeters: 35.0,
      establishedYear: 2012,
      description: 'India’s third Antarctic research station, commissioned in 2012 in the Larsemann Hills, East Antarctica. Features high-speed satellite telemetry link to NRSC Shadnagar.',
      dataDisclaimer: 'Simulated demo data',
    },
    {
      name: 'Maitri Station',
      slug: 'maitri-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -70.7667,
      longitude: 11.7333,
      elevationMeters: 117.0,
      establishedYear: 1989,
      description: 'India’s second permanent Antarctic research station, operating year-round in the rocky mountainous oasis of Schirmacher Hills, Dronning Maud Land.',
      dataDisclaimer: 'Simulated demo data',
    },
    {
      name: 'Himadri Station',
      slug: 'himadri-station',
      region: PolarRegion.ARCTIC,
      latitude: 78.9236,
      longitude: 11.9286,
      elevationMeters: 15.0,
      establishedYear: 2008,
      description: 'India’s permanent Arctic research station located in the international research village of Ny-Ålesund, Spitsbergen, Svalbard (78°55′N).',
      dataDisclaimer: 'Simulated demo data',
    },
    {
      name: 'IndARC Submerged Mooring',
      slug: 'indarc-mooring',
      region: PolarRegion.ARCTIC,
      latitude: 78.9833,
      longitude: 11.85,
      elevationMeters: -192.0,
      establishedYear: 2014,
      description: 'India’s first multi-sensor underwater moored observatory deployed at 192m depth in Kongsfjorden fjord, collecting continuous CTD and acoustic telemetry.',
      dataDisclaimer: 'Simulated demo data',
    },
    {
      name: 'Himansh High-Altitude Research Station',
      slug: 'himansh-station',
      region: PolarRegion.HIMALAYAS,
      latitude: 32.4019,
      longitude: 77.6108,
      elevationMeters: 4080.0,
      establishedYear: 2016,
      description: 'India’s remote glaciological research facility at 4,080m elevation in the Chandra Basin, Spiti Valley, monitoring the Sutri Dhaka and Batal glaciers.',
      dataDisclaimer: 'Simulated demo data',
    },
  ];

  const stations = [];
  for (const s of stationsData) {
    const created = await prisma.polarStation.create({ data: s });
    stations.push(created);

    // 24 hours of telemetry readings
    const readings = [];
    const baseTemp = s.region === PolarRegion.ANTARCTICA ? -24.0 : s.region === PolarRegion.ARCTIC ? -4.5 : -10.0;
    for (let h = 0; h < 24; h++) {
      const time = new Date(Date.now() - (23 - h) * 3600 * 1000);
      const tempVariation = Math.sin((h / 24) * Math.PI * 2) * 3.5;
      readings.push({
        stationId: created.id,
        timestamp: time,
        temperatureCelsius: Number((baseTemp + tempVariation).toFixed(1)),
        windSpeedKnots: Number((18 + (h % 7) * 3).toFixed(1)),
        windDirection: h % 2 === 0 ? 'SE' : 'SSE',
        relativeHumidity: Number((72 + (h % 5) * 2).toFixed(1)),
        pressureHpa: Number((985 + (h % 8) * 1.5).toFixed(1)),
        solarRadiationWm2: h >= 6 && h <= 18 ? Number((120 + h * 25).toFixed(1)) : 0,
        isSimulated: true,
      });
    }
    await prisma.telemetryReading.createMany({ data: readings });
  }
  console.log(`   ✓ ${stations.length} Polar Stations & 120 Telemetry points seeded.`);

  // 4. EXPEDITIONS (12 Expeditions across 4 regions)
  console.log('\n4. Seeding 12 Polar & Southern Ocean Expeditions...');
  const expeditionsData = [
    // Antarctica (4)
    {
      code: '44-ISEA',
      title: '44th Indian Scientific Expedition to Antarctica (Summer Operation)',
      season: '2024–2025',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Arvind Saxena',
      leadOrcid: '0000-0003-1940-7711',
      vesselName: 'M/V Vasily Golovnin',
      departurePort: 'Cape Town, South Africa',
      arrivalPort: 'Bharati / Maitri Stations',
      departureDate: new Date('2024-11-20'),
      returnDate: new Date('2025-03-25'),
      isCompleted: false,
      recoveredCoresCount: 14,
      dataPayloadGb: 1840.5,
      waypointsJson: [
        { lat: -33.9249, lon: 18.4241, name: 'Cape Town Port' },
        { lat: -50.0, lon: 40.0, name: 'Polar Front Crossing' },
        { lat: -69.4072, lon: 76.1872, name: 'Bharati Station Anchorage' },
        { lat: -70.7667, lon: 11.7333, name: 'Maitri Heli-Corridor' },
      ],
      summary: 'Deep ice-core recovery across coastal Larsemann Hills, continuous aerosol laser probing, and automated AWS sensor calibration.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: '43-ISEA',
      title: '43rd Indian Scientific Expedition to Antarctica',
      season: '2023–2024',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Yogesh Ray',
      leadOrcid: '0000-0002-4411-9823',
      vesselName: 'M/V Vasily Golovnin',
      departurePort: 'Cape Town, South Africa',
      arrivalPort: 'Bharati / Maitri Stations',
      departureDate: new Date('2023-11-15'),
      returnDate: new Date('2024-03-28'),
      isCompleted: true,
      recoveredCoresCount: 12,
      dataPayloadGb: 1420.0,
      waypointsJson: [
        { lat: -33.9249, lon: 18.4241, name: 'Cape Town Port' },
        { lat: -69.4072, lon: 76.1872, name: 'Bharati Station' },
        { lat: -70.7667, lon: 11.7333, name: 'Maitri Station' },
      ],
      summary: 'Multi-institutional cryosphere traverse retrieving 284m of continuous firn-ice stratigraphy and establishing automated meteorological arrays.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: '42-ISEA',
      title: '42nd Indian Scientific Expedition to Antarctica',
      season: '2022–2023',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Shailendra Saini',
      leadOrcid: '0000-0001-7291-8840',
      vesselName: 'M/V Vasily Golovnin',
      departurePort: 'Cape Town, South Africa',
      arrivalPort: 'Prydz Bay / Larsemann Hills',
      departureDate: new Date('2022-12-05'),
      returnDate: new Date('2023-04-02'),
      isCompleted: true,
      recoveredCoresCount: 10,
      dataPayloadGb: 980.5,
      waypointsJson: [
        { lat: -33.9249, lon: 18.4241, name: 'Cape Town' },
        { lat: -69.4072, lon: 76.1872, name: 'Larsemann Blue Ice Trench' },
      ],
      summary: 'Investigation of supercooled frazil ice dynamics, subglacial bedrock hydrology, and continuous atmospheric greenhouse gas baseline monitoring.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: '41-ISEA',
      title: '41st Indian Scientific Expedition to Antarctica',
      season: '2021–2022',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Khagesh Gautam',
      leadOrcid: '0000-0003-8812-3301',
      vesselName: 'M/V Vasily Golovnin',
      departurePort: 'Mormugao Port, Goa',
      arrivalPort: 'Maitri / Schirmacher Oasis',
      departureDate: new Date('2021-11-20'),
      returnDate: new Date('2022-03-18'),
      isCompleted: true,
      recoveredCoresCount: 8,
      dataPayloadGb: 740.0,
      waypointsJson: [
        { lat: 15.4026, lon: 73.8058, name: 'Goa Port' },
        { lat: -70.7667, lon: 11.7333, name: 'Schirmacher Oasis' },
      ],
      summary: 'Permafrost borehole thermal monitoring, Lake Priyadarshini water chemistry, and katabatic wind stress quantification.',
      dataDisclaimer: 'Sample content for demonstration',
    },

    // Arctic (3)
    {
      code: 'INDARC-11',
      title: '11th Indian Arctic Expedition (Kongsfjorden Spring Campaign)',
      season: '2024',
      region: PolarRegion.ARCTIC,
      leadScientist: 'Dr. K. P. Krishnan',
      leadOrcid: '0000-0002-3391-4402',
      vesselName: 'R/V Lance / Teisten',
      departurePort: 'Longyearbyen, Svalbard',
      arrivalPort: 'Ny-Ålesund, Kongsfjorden',
      departureDate: new Date('2024-06-10'),
      returnDate: new Date('2024-08-15'),
      isCompleted: true,
      recoveredCoresCount: 4,
      dataPayloadGb: 1120.0,
      waypointsJson: [
        { lat: 78.2232, lon: 15.6267, name: 'Longyearbyen' },
        { lat: 78.9236, lon: 11.9286, name: 'Ny-Ålesund Base' },
        { lat: 78.9833, lon: 11.85, name: 'IndARC Submerged Mooring 192m' },
      ],
      summary: 'Deployment of high-frequency acoustic zooplankton profilers and hydrographic CTD profiles across the Atlantic-Arctic water mass boundary.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'INDARC-10',
      title: '10th Indian Arctic Expedition (IndARC Servicing)',
      season: '2023',
      region: PolarRegion.ARCTIC,
      leadScientist: 'Dr. K. P. Krishnan',
      leadOrcid: '0000-0002-3391-4402',
      vesselName: 'R/V Lance / Teisten',
      departurePort: 'Longyearbyen, Svalbard',
      arrivalPort: 'Ny-Ålesund Marine Lab',
      departureDate: new Date('2023-07-15'),
      returnDate: new Date('2023-08-04'),
      isCompleted: true,
      recoveredCoresCount: 6,
      dataPayloadGb: 890.0,
      waypointsJson: [
        { lat: 78.2232, lon: 15.6267, name: 'Longyearbyen Port' },
        { lat: 78.9236, lon: 11.9286, name: 'Ny-Ålesund Marine Lab' },
        { lat: 78.9833, lon: 11.85, name: 'IndARC Deep Mooring 192m' },
      ],
      summary: 'Acoustic release recovery and redeployment of the 192m deep IndARC sensor array in Kongsfjorden.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'INDARC-9',
      title: '9th Indian Arctic Field Campaign',
      season: '2022',
      region: PolarRegion.ARCTIC,
      leadScientist: 'Dr. N. P. Kurian',
      leadOrcid: '0000-0001-9021-3312',
      vesselName: 'R/V Kronprins Haakon',
      departurePort: 'Tromsø, Norway',
      arrivalPort: 'Ny-Ålesund, Svalbard',
      departureDate: new Date('2022-07-01'),
      returnDate: new Date('2022-08-01'),
      isCompleted: true,
      recoveredCoresCount: 3,
      dataPayloadGb: 620.0,
      waypointsJson: [
        { lat: 69.6492, lon: 18.9553, name: 'Tromsø' },
        { lat: 78.9236, lon: 11.9286, name: 'Himadri Base' },
      ],
      summary: 'Glacial runoff biogeochemistry, meltwater plume dynamics, and microbial community barcoding from Blomstrandbreen glacier.',
      dataDisclaimer: 'Sample content for demonstration',
    },

    // Southern Ocean (3)
    {
      code: 'SOE-12',
      title: '12th Indian Southern Ocean Expedition',
      season: '2024',
      region: PolarRegion.SOUTHERN_OCEAN,
      leadScientist: 'Dr. N. Anilkumar',
      leadOrcid: '0000-0001-8821-5509',
      vesselName: 'S.A. Agulhas II',
      departurePort: 'Port Louis, Mauritius',
      arrivalPort: 'Prydz Bay / Cape Town',
      departureDate: new Date('2024-01-12'),
      returnDate: new Date('2024-03-08'),
      isCompleted: true,
      recoveredCoresCount: 5,
      dataPayloadGb: 2480.0,
      waypointsJson: [
        { lat: -20.1609, lon: 57.5012, name: 'Port Louis' },
        { lat: -42.0, lon: 57.5, name: 'Subantarctic Front Station' },
        { lat: -53.5, lon: 57.5, name: 'Polar Front Deep CTD' },
        { lat: -66.5, lon: 70.0, name: 'Antarctic Divergence' },
      ],
      summary: 'Full hydrographic transect from tropics to Antarctic divergence measuring air-sea CO₂ flux and primary productivity.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'SOE-11',
      title: '11th Indian Southern Ocean Expedition',
      season: '2023',
      region: PolarRegion.SOUTHERN_OCEAN,
      leadScientist: 'Dr. N. Anilkumar',
      leadOrcid: '0000-0001-8821-5509',
      vesselName: 'S.A. Agulhas II',
      departurePort: 'Port Louis, Mauritius',
      arrivalPort: 'Prydz Bay / Cape Town',
      departureDate: new Date('2023-01-10'),
      returnDate: new Date('2023-03-05'),
      isCompleted: true,
      recoveredCoresCount: 4,
      dataPayloadGb: 2150.0,
      waypointsJson: [
        { lat: -20.1609, lon: 57.5012, name: 'Port Louis' },
        { lat: -40.0, lon: 57.5, name: 'Subtropical Front' },
        { lat: -50.0, lon: 57.5, name: 'Polar Front CTD Station' },
        { lat: -65.0, lon: 70.0, name: 'Antarctic Divergence Basin' },
      ],
      summary: 'Hydrographic section across Subtropical Front, Subantarctic Front, and Antarctic Polar Front measuring biogenic silica export.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'SOE-10',
      title: '10th Indian Southern Ocean Expedition',
      season: '2020',
      region: PolarRegion.SOUTHERN_OCEAN,
      leadScientist: 'Dr. P. Sabu',
      leadOrcid: '0000-0002-1109-8431',
      vesselName: 'S.A. Agulhas II',
      departurePort: 'Port Louis, Mauritius',
      arrivalPort: 'Enderby Basin / Durban',
      departureDate: new Date('2020-01-20'),
      returnDate: new Date('2020-03-12'),
      isCompleted: true,
      recoveredCoresCount: 4,
      dataPayloadGb: 1750.0,
      waypointsJson: [
        { lat: -20.1609, lon: 57.5012, name: 'Port Louis' },
        { lat: -45.0, lon: 50.0, name: 'Crozet Basin' },
        { lat: -62.0, lon: 55.0, name: 'Enderby Basin' },
      ],
      summary: 'Deep-ocean trace metal profiling, iron limitation bioassays, and Antarctic Bottom Water (AABW) ventilating dynamics.',
      dataDisclaimer: 'Sample content for demonstration',
    },

    // Himalayas (2)
    {
      code: 'HIMANSH-24',
      title: 'Himalayan Chandra Basin Glaciological Field Traverse 2024',
      season: '2024',
      region: PolarRegion.HIMALAYAS,
      leadScientist: 'Dr. Parmanand Sharma',
      leadOrcid: '0000-0002-7718-9901',
      vesselName: 'Overland Cryo-Traverse (4x4 Expedition Fleet)',
      departurePort: 'Manali Base Camp, HP',
      arrivalPort: 'Himansh Station / Sutri Dhaka Glacier',
      departureDate: new Date('2024-06-01'),
      returnDate: new Date('2024-07-20'),
      isCompleted: true,
      recoveredCoresCount: 8,
      dataPayloadGb: 450.0,
      waypointsJson: [
        { lat: 32.2396, lon: 77.1887, name: 'Manali Base' },
        { lat: 32.35, lon: 77.38, name: 'Rohtang Pass (3978m)' },
        { lat: 32.4019, lon: 77.6108, name: 'Himansh Station (4080m)' },
        { lat: 32.42, lon: 77.65, name: 'Sutri Dhaka Glacier Snout (4350m)' },
      ],
      summary: 'High-altitude ice core retrieval, debris cover albedo thermal mapping, and automated stream gauge discharge modeling.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'HIMANSH-23',
      title: 'Himalayan Chandra Basin Glaciological Traverse 2023',
      season: '2023',
      region: PolarRegion.HIMALAYAS,
      leadScientist: 'Dr. Parmanand Sharma',
      leadOrcid: '0000-0002-7718-9901',
      vesselName: 'Overland Cryo-Traverse Fleet',
      departurePort: 'Manali Base Camp, HP',
      arrivalPort: 'Himansh Station / Batal Glacier',
      departureDate: new Date('2023-06-15'),
      returnDate: new Date('2023-08-01'),
      isCompleted: true,
      recoveredCoresCount: 6,
      dataPayloadGb: 380.0,
      waypointsJson: [
        { lat: 32.2396, lon: 77.1887, name: 'Manali Base' },
        { lat: 32.4019, lon: 77.6108, name: 'Himansh Station' },
        { lat: 32.36, lon: 77.58, name: 'Batal Glacier Snout' },
      ],
      summary: 'Ground penetrating radar (GPR) ice volume estimation, supraglacial lake monitoring, and equilibrium line altitude (ELA) shifts.',
      dataDisclaimer: 'Sample content for demonstration',
    },
  ];

  const expeditions = [];
  for (const exp of expeditionsData) {
    const created = await prisma.expedition.create({ data: exp });
    expeditions.push(created);
  }
  console.log(`   ✓ ${expeditions.length} Field Expeditions configured across Antarctica, Arctic, Southern Ocean, and Himalayas.`);

  // 5. 40+ SCIENTIFIC RESOURCES (DATASET, REPORT, PUBLICATION, PHOTO, VIDEO, ACTIVITY)
  console.log('\n5. Seeding 42 Scientific Resources across All Resource Types & Clearance Tiers...');

  const resourceTemplates = [
    // --- 20 DATASETS ---
    {
      title: 'Continuous Flow Analysis (CFA) Isotopic Profile of Queen Maud Land Borehole IND-2023-C04',
      slug: 'continuous-flow-analysis-queen-maud-land',
      doi: '10.5061/dryad.sample.cfa2023',
      archivalCode: 'NCPOR-CRYO-2023-C04',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'NetCDF / CSV',
      fileSizeMb: 142.8,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'High-resolution continuous flow analysis (CFA) isotopic record (δ18O, δD) and trapped methane (CH4) concentrations spanning 8,400 years BP from Queen Maud Land.',
      hindiSummary: 'रानी मौड लैंड बोरहोल IND-2023-C04 का उच्च-रिज़ॉल्यूशन आइस कोर आइसोटोप विश्लेषण।',
      tags: ['ice-cores', 'paleoclimate', 'isotopes', 'delta-18o', 'methane', 'antarctica'],
    },
    {
      title: 'Larsemann Hills Coastal Antarctic Weather Station (AWS) Meteorological Synthesis 2022–2024',
      slug: 'larsemann-hills-aws-meteorological-synthesis',
      doi: '10.5061/dryad.sample.aws2024',
      archivalCode: 'NCPOR-MET-2024-BH01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'NetCDF',
      fileSizeMb: 68.4,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Calibrated 10-minute meteorological synoptic observations recorded at Bharati Station, Larsemann Hills, including katabatic wind bursts, sensible heat flux, and boundary-layer inversion.',
      hindiSummary: 'भारती स्टेशन, लार्समैन हिल्स पर स्वचालित मौसम स्टेशन से 10 मिनट के अंतराल पर रिकॉर्ड किए गए आंकड़े।',
      tags: ['meteorology', 'katabatic-winds', 'bharati', 'aws', 'antarctica'],
    },
    {
      title: 'Kongsfjorden Fjord Hydrographic CTD Mooring Matrix (IndARC 192m Array 2023–2024)',
      slug: 'kongsfjorden-indarc-mooring-ctd-matrix',
      doi: '10.5061/dryad.sample.indarc2024',
      archivalCode: 'NCPOR-ARCTIC-2024-IND10',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'NetCDF / ASCII',
      fileSizeMb: 94.2,
      stationSlug: 'indarc-mooring',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Uninterrupted 12-month temperature, salinity (PSU), dissolved oxygen, and acoustic Doppler current profiler (ADCP) telemetry from India’s submerged Arctic mooring.',
      hindiSummary: 'कॉन्ग्सफ्योर्डन फ्योर्ड में भारत की जलमग्न आर्कटिक वेधशाला इंडआर्क (192 मीटर) से प्राप्त 12 महीने का सीटीडी डेटा।',
      tags: ['arctic', 'oceanography', 'indarc', 'salinity', 'fjord', 'adcp'],
    },
    {
      title: 'Chandra Basin High-Altitude Himalayan Glacier Mass Balance & Discharge Timeseries',
      slug: 'chandra-basin-glacier-mass-balance',
      doi: '10.5061/dryad.sample.himansh2024',
      archivalCode: 'NCPOR-HIMALAYA-2024-CH01',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'CSV / GeoJSON',
      fileSizeMb: 24.5,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Glaciological stake measurements, snow pit density profiles, and hydrological stream discharge observations from Sutri Dhaka glacier at Himansh Station (4,080m).',
      hindiSummary: 'हिमांश स्टेशन से चंद्रा बेसिन में सुत्री ढाका ग्लेशियर का द्रव्यमान संतुलन और जल निर्वहन डेटा।',
      tags: ['himalayas', 'glaciology', 'himansh', 'mass-balance', 'chandra-basin'],
    },
    {
      title: 'Southern Ocean Hydrographic Transect: Subtropical Front to Antarctic Divergence (SOE-11)',
      slug: 'southern-ocean-hydrographic-transect-soe11',
      doi: '10.5061/dryad.sample.soe11hydro',
      archivalCode: 'NCPOR-OCEAN-2023-SOE11',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'NetCDF',
      fileSizeMb: 185.0,
      expeditionCode: 'SOE-11',
      technicalAbstract: 'Deep hydrographic bottle casts and continuous thermosalinograph recordings from Port Louis to Prydz Bay, evaluating carbon sink efficiency and biogenic silica export.',
      hindiSummary: 'हिंद महासागर से अंटार्कटिका तक 11वें भारतीय दक्षिणी महासागर अभियान के दौरान एकत्र किया गया हाइड्रोग्राफिक डेटा।',
      tags: ['southern-ocean', 'oceanography', 'carbon-flux', 'polar-front'],
    },
    {
      title: 'Larsemann Hills Blue Ice Trench Raw LIDAR Point Cloud & DEM (1cm Resolution)',
      slug: 'larsemann-hills-lidar-dem',
      doi: '10.5061/dryad.sample.lidar2024',
      archivalCode: 'NCPOR-CRYO-2024-LID01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'LAZ / GeoTIFF',
      fileSizeMb: 420.0,
      stationSlug: 'bharati-station',
      expeditionCode: '44-ISEA',
      technicalAbstract: 'Centimeter-precision terrestrial and drone-based multispectral LIDAR point cloud covering the blue ice trench and supraglacial moraines surrounding Bharati Station.',
      hindiSummary: 'भारती स्टेशन के पास नीली बर्फ की खाई का उच्च-रिज़ॉल्यूशन लिडार 3D पॉइंट क्लाउड।',
      tags: ['lidar', 'drone', 'dem', 'antarctica', 'glaciology'],
    },
    {
      title: 'National Cryo-Vault Ice Core Aliquot Inventory & Physical Sampling Strata Log',
      slug: 'national-cryovault-ice-core-aliquots',
      doi: '10.5061/dryad.sample.vaultaliquots',
      archivalCode: 'NCPOR-VAULT-2024-ALQ',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_4, // Tier 4 Specimen
      fileFormat: 'HDF5 / CSV',
      fileSizeMb: 58.2,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Official cold-chain registry of 284.6 meters of physical ice core segments maintained at -20.4°C in Vasco da Gama, Goa, with destructive sampling quotas.',
      hindiSummary: 'गोवा स्थित राष्ट्रीय आइस कोर प्रयोगशाला में -20.4°C पर संरक्षित भौतिक आइस कोर नमूनों की सूची।',
      tags: ['ice-cores', 'cryo-vault', 'aliquots', 'icsac', 'physical-samples'],
    },
    {
      title: 'Kongsfjorden Pelagic Microbial Metagenomic & 16S rRNA Amplicon Sequence Catalog',
      slug: 'kongsfjorden-microbial-metagenome',
      doi: '10.5061/dryad.sample.microbio2023',
      archivalCode: 'NCPOR-BIO-2023-AR01',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.MICROBIAL_GENOMICS,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'FASTA / CSV',
      fileSizeMb: 88.5,
      stationSlug: 'himadri-station',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Metagenomic profiling of cold-active psychrophilic bacteria and bacterioplankton across the glacial meltwater-seawater interface in Ny-Ålesund.',
      hindiSummary: 'आर्कटिक के न्या-अलेसुंड में हिमनद पिघलने वाले पानी से ठंडे अनुकूलित सूक्ष्मजीवों का मेटाजीनोमिक डेटा।',
      tags: ['arctic', 'genomics', 'microbiology', 'psychrophiles', 'himadri'],
    },
    {
      title: 'Antarctic Albedo & Surface Radiative Flux Spectral Pyranometer Baseline',
      slug: 'antarctic-albedo-pyranometer-baseline',
      doi: '10.5061/dryad.sample.albedo2024',
      archivalCode: 'NCPOR-ALB-2024-BH02',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.SATELLITE_ALBEDO,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'NetCDF / CSV',
      fileSizeMb: 34.0,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Surface spectral albedo (300–2500nm) and downwelling shortwave irradiance measured across pristine snow, firn, and cryoconite patches.',
      hindiSummary: 'लार्समैन हिल्स पर बर्फीली सतह का वर्णक्रमीय एल्बिडो और विकिरण संतुलन डेटा।',
      tags: ['albedo', 'solar-radiation', 'antarctica', 'energy-balance'],
    },
    {
      title: 'Maitri Geomagnetic Observational Magnetometer Baseline 1-Second Timeseries',
      slug: 'maitri-geomagnetic-magnetometer-timeseries',
      doi: '10.5061/dryad.sample.mag2024',
      archivalCode: 'NCPOR-GEO-2024-MAI01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'IAGA-2002 / ASCII',
      fileSizeMb: 310.0,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Continuous 1-second vector magnetic field readings (D, H, Z components) from the INTERMAGNET station at Maitri, monitoring auroral substorms.',
      hindiSummary: 'मैत्री स्टेशन से 1 सेकंड के अंतराल पर रिकॉर्ड किया गया भू-चुंबकीय डेटा।',
      tags: ['geomagnetism', 'maitri', 'aurora', 'solar-storm'],
    },
    {
      title: 'Prydz Bay Acoustic Doppler Current Profiler (ADCP) Deep Velocity Vectors',
      slug: 'prydz-bay-adcp-velocity-vectors',
      doi: '10.5061/dryad.sample.adcp2024',
      archivalCode: 'NCPOR-OCEAN-2024-PB04',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'NetCDF',
      fileSizeMb: 115.0,
      expeditionCode: 'SOE-12',
      technicalAbstract: 'Subsurface 200m to 1200m oceanic current speed and direction profiles recording the Antarctic Coastal Current and Antarctic Bottom Water export.',
      hindiSummary: 'प्रिड्ज बे में 200 से 1200 मीटर की गहराई पर समुद्री धाराओं का ध्वनिक डॉपलर डेटा।',
      tags: ['southern-ocean', 'adcp', 'currents', 'deep-sea'],
    },
    {
      title: 'Svalbard Ny-Ålesund Atmospheric Boundary Layer Aerosol Optical Depth (AOD) Matrix',
      slug: 'svalbard-atmospheric-aerosol-optical-depth',
      doi: '10.5061/dryad.sample.aod2023',
      archivalCode: 'NCPOR-ATM-2023-HIM01',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'CSV',
      fileSizeMb: 18.2,
      stationSlug: 'himadri-station',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Microtops II and CIMEL sun photometer measurements quantifying Arctic haze, black carbon deposition, and long-range aerosol transport.',
      hindiSummary: 'हिमाद्री स्टेशन पर वायुमंडलीय एरोसोल ऑप्टिकल गहराई का मापन।',
      tags: ['arctic', 'aerosols', 'aod', 'atmosphere', 'himadri'],
    },
    {
      title: 'Himalayan Sutri Dhaka Glacier Ground Penetrating Radar (GPR) Bedrock Topography',
      slug: 'sutri-dhaka-glacier-gpr-bedrock-dem',
      doi: '10.5061/dryad.sample.gpr2024',
      archivalCode: 'NCPOR-GLAC-2024-GPR01',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'SEGY / GeoTIFF',
      fileSizeMb: 280.0,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Low-frequency 25MHz radar echograms resolving subglacial bedrock topography, ice thickness profiles (up to 180m), and internal accumulation layers.',
      hindiSummary: 'सुत्री ढाका ग्लेशियर की बर्फ की मोटाई और तलहटी स्थलाकृति का रडार डेटा।',
      tags: ['gpr', 'himalayas', 'ice-thickness', 'glaciology'],
    },
    {
      title: 'Central Dronning Maud Land Subglacial Lake Priyadarshini Limnological Profile',
      slug: 'lake-priyadarshini-limnological-profile',
      doi: '10.5061/dryad.sample.lake2023',
      archivalCode: 'NCPOR-LIM-2023-MAI02',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'CSV / NetCDF',
      fileSizeMb: 12.4,
      stationSlug: 'maitri-station',
      expeditionCode: '42-ISEA',
      technicalAbstract: 'Physical limnology, dissolved nutrients, and seasonal ice cover dynamics of Lake Priyadarshini supplying potable water to Maitri Station.',
      hindiSummary: 'मैत्री स्टेशन के पास प्रियदर्शिनी झील के पानी की गुणवत्ता और तापमान का अध्ययन।',
      tags: ['antarctica', 'limnology', 'lake', 'maitri'],
    },
    {
      title: 'Southern Ocean Biogenic Silica & Carbon Sink Flux Sediment Trap Mooring Data',
      slug: 'southern-ocean-sediment-trap-carbon-flux',
      doi: '10.5061/dryad.sample.trap2023',
      archivalCode: 'NCPOR-OCEAN-2023-TRAP1',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'CSV',
      fileSizeMb: 42.0,
      expeditionCode: 'SOE-11',
      technicalAbstract: 'Sequential sediment trap collection measuring particulate organic carbon (POC) and biogenic opal export to abyssal depths in the Indian sector.',
      hindiSummary: 'दक्षिणी महासागर में गहरे समुद्र में कार्बन और सिलिका के निक्षेपण का मापन।',
      tags: ['southern-ocean', 'carbon-sink', 'sediment-trap'],
    },
    {
      title: 'Larsemann Hills Lichen Extremophile Genomic Survey & Cold Adaptation Proteomics',
      slug: 'larsemann-hills-lichen-proteomics',
      doi: '10.5061/dryad.sample.lichen2024',
      archivalCode: 'NCPOR-BIO-2024-BH03',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.MICROBIAL_GENOMICS,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'CSV / GenBank',
      fileSizeMb: 62.0,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Genomic sequences and antifreeze protein expression profiles of Xanthoria and Buellia lichen colonies thriving on ice-free rocky nunataks.',
      hindiSummary: 'लार्समैन हिल्स में अत्यंत ठंडे वातावरण में जीवित रहने वाले लाइकेन का जीनोमिक डेटा।',
      tags: ['antarctica', 'lichens', 'extremophiles', 'proteomics'],
    },
    {
      title: 'Arctic Kongsfjorden Tidewater Glacier Front Oceanographic Calving Hydroacoustics',
      slug: 'kongsfjorden-glacier-calving-hydroacoustics',
      doi: '10.5061/dryad.sample.calving2024',
      archivalCode: 'NCPOR-ARCTIC-2024-AC01',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'WAV / NetCDF',
      fileSizeMb: 390.0,
      stationSlug: 'himadri-station',
      expeditionCode: 'INDARC-11',
      technicalAbstract: 'Underwater hydrophone recordings capturing iceberg calving events, submarine melting noise, and ice fracture shockwaves from Kronebreen glacier.',
      hindiSummary: 'कॉन्ग्सफ्योर्डन में ग्लेशियर से बर्फ टूटने की ध्वनिक रिकॉर्डिंग।',
      tags: ['arctic', 'hydroacoustics', 'calving', 'glaciology'],
    },
    {
      title: 'Antarctic Plate Katabatic Wind Microbarograph Acoustic Infrasound Record',
      slug: 'antarctic-infrasound-katabatic-bursts',
      doi: '10.5061/dryad.sample.infra2024',
      archivalCode: 'NCPOR-MET-2024-INF01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'MiniSEED / ASCII',
      fileSizeMb: 195.0,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'High-sensitivity infrasound pressure sensor array (0.01–20Hz) detecting katabatic storm wavefronts descending from the polar plateau.',
      hindiSummary: 'अंटार्कटिक पठार से बहने वाली विनाशकारी कटाबैटिक हवाओं का इन्फ्रासाउंड डेटा।',
      tags: ['infrasound', 'katabatic', 'atmosphere', 'antarctica'],
    },
    {
      title: 'Chandra Basin High-Altitude Supraglacial Debris Thermal Infrared Radiometry',
      slug: 'chandra-basin-debris-thermal-radiometry',
      doi: '10.5061/dryad.sample.debris2024',
      archivalCode: 'NCPOR-HIMALAYA-2024-TH01',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'CSV / NetCDF',
      fileSizeMb: 48.0,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Thermal infrared thermistor string measurements through debris layers (2cm to 40cm thick) analyzing insulating threshold dynamics on Sutri Dhaka.',
      hindiSummary: 'हिमालय में मलबे से ढके ग्लेशियरों का तापमान और बर्फ पिघलने का दर डेटा।',
      tags: ['himalayas', 'thermal', 'debris', 'glaciology'],
    },
    {
      title: 'Southern Ocean Microbial Diversity & Diazotrophic Nitrogen Fixation Rates (SOE-12)',
      slug: 'southern-ocean-nitrogen-fixation-rates',
      doi: '10.5061/dryad.sample.nfix2024',
      archivalCode: 'NCPOR-BIO-2024-SOE12',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.DATASET,
      category: DatasetCategory.MICROBIAL_GENOMICS,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'CSV / FASTA',
      fileSizeMb: 76.0,
      expeditionCode: 'SOE-12',
      technicalAbstract: '15N isotope tracer incubations and nifH gene quantification exploring unconventional nitrogen fixation south of the Antarctic Polar Front.',
      hindiSummary: 'दक्षिणी महासागर में नाइट्रोजन स्थिरीकरण और समुद्री रोगाणुओं का अध्ययन।',
      tags: ['southern-ocean', 'microbiology', 'nitrogen-cycle'],
    },

    // --- 6 REPORTS ---
    {
      title: '43rd Indian Scientific Expedition to Antarctica: Comprehensive Technical Operational Report',
      slug: '43-isea-technical-operational-report',
      doi: '10.5061/dryad.sample.rep43isea',
      archivalCode: 'NCPOR-REP-2024-01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 18.5,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Official government mission summary document detailing logistics, fuel resupply, helicopter flights, scientific achievements, and treaty environmental stewardship.',
      hindiSummary: '43वें भारतीय वैज्ञानिक अंटार्कटिक अभियान की व्यापक तकनीकी परिचालन रिपोर्ट।',
      tags: ['report', 'antarctica', 'operations', 'logistics'],
    },
    {
      title: 'IndARC Arctic Deep Ocean Mooring Decadal Performance Review (2014–2024)',
      slug: 'indarc-decadal-performance-review',
      doi: '10.5061/dryad.sample.repindarc10',
      archivalCode: 'NCPOR-REP-2024-02',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 14.2,
      stationSlug: 'indarc-mooring',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Ten-year synthesis of acoustic release success rates, titanium biofouling resistance, sensor drift calibration, and winter water mass transition detection.',
      hindiSummary: 'इंडआर्क वेधशाला के 10 वर्षों के प्रदर्शन और वैज्ञानिक निष्कर्षों की समीक्षा।',
      tags: ['report', 'arctic', 'indarc', 'decadal'],
    },
    {
      title: 'Environmental Impact Assessment: Comprehensive Clean-Up & Zero-Waste Protocol at Maitri',
      slug: 'maitri-environmental-impact-assessment',
      doi: '10.5061/dryad.sample.eia2023',
      archivalCode: 'NCPOR-REP-2023-EIA',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'PDF',
      fileSizeMb: 22.0,
      stationSlug: 'maitri-station',
      expeditionCode: '42-ISEA',
      technicalAbstract: 'Comprehensive environmental evaluation under the Madrid Protocol detailing waste retrofitting, containerized bioreactors, and fuel pipeline spill containment.',
      hindiSummary: 'मैत्री स्टेशन पर पर्यावरण संरक्षण और शून्य-अपशिष्ट प्रबंधन की रिपोर्ट।',
      tags: ['report', 'madrid-protocol', 'environment', 'maitri'],
    },
    {
      title: 'Himalayan Chandra Basin Glacial Lake Outburst Flood (GLOF) Vulnerability Assessment',
      slug: 'chandra-basin-glof-vulnerability-assessment',
      doi: '10.5061/dryad.sample.repglof2024',
      archivalCode: 'NCPOR-REP-2024-GLOF',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 29.4,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Hazard mapping of 14 moraine-dammed glacial lakes in Spiti and Lahaul valleys using satellite radar interferometry and hydrodynamic breach simulation models.',
      hindiSummary: 'हिमालय के चंद्रा बेसिन में हिमनद झील विस्फोट बाढ़ (GLOF) के खतरे का आकलन।',
      tags: ['report', 'glof', 'himalayas', 'hazard'],
    },
    {
      title: 'Southern Ocean Marine Living Resources & Biogeochemical Carbon Sequestration Report',
      slug: 'southern-ocean-carbon-sequestration-report',
      doi: '10.5061/dryad.sample.repsoe11',
      archivalCode: 'NCPOR-REP-2023-SOE',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_2, // Tier 2 Academic
      fileFormat: 'PDF',
      fileSizeMb: 16.8,
      expeditionCode: 'SOE-11',
      technicalAbstract: 'Multidisciplinary report on Antarctic krill swarming dynamics, acoustic biomass estimates, and deep-sea carbon drawdown in the Prydz Bay gyre.',
      hindiSummary: 'दक्षिणी महासागर में समुद्री जीव संपदा और कार्बन अवशोषण पर तकनीकी रिपोर्ट।',
      tags: ['report', 'southern-ocean', 'krill', 'carbon-drawdown'],
    },
    {
      title: 'National Ice Core Laboratory Vault Annual Quality Assurance & Cold Chain Audit',
      slug: 'cryovault-annual-quality-assurance-audit',
      doi: '10.5061/dryad.sample.repvault2024',
      archivalCode: 'NCPOR-REP-2024-QA01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.REPORT,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_3, // Tier 3 PI
      fileFormat: 'PDF',
      fileSizeMb: 11.2,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Internal engineering audit of the -20.4°C walk-in freezer vault in Goa, tracking compressor redundance, backup generators, and specimen barcoding accuracy.',
      hindiSummary: 'गोवा स्थित राष्ट्रीय आइस कोर वॉल्ट की वार्षिक सुरक्षा और गुणवत्ता नियंत्रण रिपोर्ट।',
      tags: ['report', 'vault', 'quality-assurance', 'cold-chain'],
    },

    // --- 6 PUBLICATIONS ---
    {
      title: 'Holocene Climatic Instabilities Revealed by High-Resolution East Antarctic Ice Core δ18O',
      slug: 'holocene-climatic-instabilities-east-antarctic-ice-cores',
      doi: '10.1038/s41561-024-sample01',
      archivalCode: 'NCPOR-PUB-2024-NAT01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 6.8,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Peer-reviewed research article establishing the Dansgaard empirical paleotemperature baseline across coastal Dronning Maud Land.',
      hindiSummary: 'पूर्वी अंटार्कटिक आइस कोर के माध्यम से होलोसीन युग के जलवायु परिवर्तनों पर शोध पत्र।',
      tags: ['publication', 'nature-geoscience', 'ice-cores', 'paleoclimate'],
    },
    {
      title: 'Atlantic Water Inflow Warming Dynamics Modulating Kongsfjorden Glacial Melting',
      slug: 'atlantic-water-inflow-kongsfjorden-melting',
      doi: '10.1029/2023JC-sample02',
      archivalCode: 'NCPOR-PUB-2023-JGR01',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 5.2,
      stationSlug: 'indarc-mooring',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Journal of Geophysical Research paper linking North Atlantic Current advection with subsurface thermal pulses in the West Spitsbergen current.',
      hindiSummary: 'आर्कटिक में अटलांटिक के गर्म पानी के प्रवेश और ग्लेशियर पिघलने पर शोध पत्र।',
      tags: ['publication', 'jgr-oceans', 'arctic', 'indarc'],
    },
    {
      title: 'Monsoon Teleconnections with Antarctic Sea-Ice Anomalies in the Indian Ocean Sector',
      slug: 'monsoon-teleconnections-antarctic-sea-ice',
      doi: '10.1175/JCLI-sample03',
      archivalCode: 'NCPOR-PUB-2024-JCLI',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 7.4,
      expeditionCode: 'SOE-11',
      technicalAbstract: 'Journal of Climate study demonstrating atmospheric teleconnections linking Mascarene High pressure variability with Antarctic winter sea-ice extent.',
      hindiSummary: 'भारतीय मानसून और अंटार्कटिका में समुद्री बर्फ के बीच संबंधों पर शोध पत्र।',
      tags: ['publication', 'monsoon', 'teleconnection', 'sea-ice'],
    },
    {
      title: 'Accelerated Mass Loss of Chandra Basin Glaciers Linked to Black Carbon Deposition',
      slug: 'accelerated-mass-loss-chandra-basin-glaciers',
      doi: '10.5194/tc-sample04',
      archivalCode: 'NCPOR-PUB-2024-TC01',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 8.1,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'The Cryosphere monograph evaluating albedo reduction from regional anthropogenic emissions and seasonal snowpack thinning.',
      hindiSummary: 'हिमालय में ब्लैक कार्बन के जमाव से ग्लेशियरों के तेजी से पिघलने पर शोध पत्र।',
      tags: ['publication', 'the-cryosphere', 'himalayas', 'black-carbon'],
    },
    {
      title: 'Extremophilic Psychrotolerant Bacteria Isolated from Schirmacher Oasis Permafrost',
      slug: 'extremophilic-bacteria-schirmacher-oasis',
      doi: '10.3389/fmicb.sample05',
      archivalCode: 'NCPOR-PUB-2023-MIC01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.MICROBIAL_GENOMICS,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 4.9,
      stationSlug: 'maitri-station',
      expeditionCode: '42-ISEA',
      technicalAbstract: 'Frontiers in Microbiology paper characterizing cold-active enzymes, lipases, and EPS production by Arthrobacter isolates from Maitri.',
      hindiSummary: 'अंटार्कटिका की मिट्टी से अलग किए गए ठंड-सहनशील जीवाणुओं पर माइक्रोबायोलॉजी अध्ययन।',
      tags: ['publication', 'microbiology', 'enzymes', 'antarctica'],
    },
    {
      title: 'Antarctic Treaty Article III and India’s Polar Open Data Architecture: A Review',
      slug: 'antarctic-treaty-article-iii-open-data-architecture',
      doi: '10.1016/j.polsci.sample06',
      archivalCode: 'NCPOR-PUB-2024-POL01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.PUBLICATION,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'PDF',
      fileSizeMb: 3.8,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Polar Science legal review examining sovereign data sovereignty, SCAR metadata indexing, and FAIR scientific standards in Indian polar governance.',
      hindiSummary: 'अंटार्कटिक संधि के अनुच्छेद III और भारत के पोलर ओपन डेटा ढांचे की समीक्षा।',
      tags: ['publication', 'antarctic-treaty', 'policy', 'open-data'],
    },

    // --- 4 PHOTOS ---
    {
      title: 'East Antarctic Ice Sheet Picarro Continuous Flow Analytical Spectrometer Laboratory',
      slug: 'picarro-spectrometer-laboratory-photo',
      doi: '10.5061/dryad.sample.img01',
      archivalCode: 'NCPOR-MED-2024-IMG01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.PHOTO,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'JPG / RAW',
      fileSizeMb: 18.0,
      stationSlug: 'bharati-station',
      expeditionCode: '44-ISEA',
      technicalAbstract: 'Editorial high-resolution documentary photography of research scientists analyzing freshly extracted firn-ice cores under laser light table.',
      hindiSummary: 'आइस कोर लेबोरेटरी में लेजर स्पेक्ट्रोमीटर से विश्लेषण करते हुए वैज्ञानिकों की तस्वीर।',
      tags: ['photo', 'laboratory', 'ice-core', 'antarctica'],
    },
    {
      title: 'Research Vessel Vasily Golovnin Navigating Heavy Pack Ice in Prydz Bay',
      slug: 'vasily-golovnin-pack-ice-photo',
      doi: '10.5061/dryad.sample.img02',
      archivalCode: 'NCPOR-MED-2024-IMG02',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.PHOTO,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'JPG',
      fileSizeMb: 14.5,
      expeditionCode: '44-ISEA',
      technicalAbstract: 'Cinematic wide-angle photography of the Russian icebreaker Vasily Golovnin cutting through 2-meter thick pressure ridges en route to Bharati Station.',
      hindiSummary: 'प्रिड्ज बे में भारी समुद्री बर्फ को चीरते हुए भारतीय अभियान जहाज की तस्वीर।',
      tags: ['photo', 'icebreaker', 'vessel', 'pack-ice'],
    },
    {
      title: 'Svalbard Ny-Ålesund Himadri Base & Kongsfjorden Fjord Panoramic Vista',
      slug: 'himadri-ny-alesund-panoramic-photo',
      doi: '10.5061/dryad.sample.img03',
      archivalCode: 'NCPOR-MED-2023-IMG03',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.PHOTO,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'JPG',
      fileSizeMb: 16.2,
      stationSlug: 'himadri-station',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Panoramic photograph of India’s Himadri Arctic station with the Kongsfjorden fjord and Blomstrandbreen glacier front in the background.',
      hindiSummary: 'आर्कटिक में भारत के हिमाद्री स्टेशन और कॉन्ग्सफ्योर्डन फ्योर्ड की मनोरम तस्वीर।',
      tags: ['photo', 'arctic', 'himadri', 'svalbard'],
    },
    {
      title: 'Himansh High-Altitude Station Nestled in Chandra Basin Himalayan Moraines',
      slug: 'himansh-chandra-basin-moraine-photo',
      doi: '10.5061/dryad.sample.img04',
      archivalCode: 'NCPOR-MED-2024-IMG04',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.PHOTO,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'JPG',
      fileSizeMb: 12.8,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Aerial drone photograph showing the elevated Himansh station structure at 4,080 meters altitude surrounded by snow-covered peaks.',
      hindiSummary: 'हिमालय में 4080 मीटर की ऊंचाई पर स्थित हिमांश अनुसंधान स्टेशन की हवाई तस्वीर।',
      tags: ['photo', 'himalayas', 'himansh', 'drone'],
    },

    // --- 3 VIDEOS ---
    {
      title: 'Continuous Flow Analysis (CFA) Laser Core Melting Sequence in Goa Vault',
      slug: 'cfa-laser-melting-sequence-video',
      doi: '10.5061/dryad.sample.vid01',
      archivalCode: 'NCPOR-MED-2024-VID01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.VIDEO,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'MP4 / 4K',
      fileSizeMb: 450.0,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Ultra-high-definition documentary video demonstrating the continuous melting head, debubbler chamber, and spectroscopic isotope stream.',
      hindiSummary: 'आइस कोर के निरंतर पिघलने और गैस निष्कर्षण की 4K वैज्ञानिक वीडियो।',
      tags: ['video', 'laboratory', 'ice-core', 'spectroscopy'],
    },
    {
      title: 'IndARC Submerged Ocean Mooring Acoustic Release & Recovery Deck Operations',
      slug: 'indarc-mooring-acoustic-recovery-video',
      doi: '10.5061/dryad.sample.vid02',
      archivalCode: 'NCPOR-MED-2023-VID02',
      region: PolarRegion.ARCTIC,
      resourceType: ResourceType.VIDEO,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'MP4',
      fileSizeMb: 320.0,
      stationSlug: 'indarc-mooring',
      expeditionCode: 'INDARC-10',
      technicalAbstract: 'Operational video footage from R/V Lance showing the acoustic release command, float recovery, and spooling of the 192m CTD sensor chain.',
      hindiSummary: 'आर्कटिक समुद्र से 192 मीटर गहरी इंडआर्क वेधशाला को बाहर निकालने की वीडियो।',
      tags: ['video', 'arctic', 'indarc', 'deck-operations'],
    },
    {
      title: 'Severe Katabatic Gale at Larsemann Hills Station Bharati (38 Knots Peak Gusts)',
      slug: 'katabatic-gale-bharati-station-video',
      doi: '10.5061/dryad.sample.vid03',
      archivalCode: 'NCPOR-MED-2024-VID03',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.VIDEO,
      category: DatasetCategory.METEOROLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'MP4',
      fileSizeMb: 280.0,
      stationSlug: 'bharati-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Exterior weather station surveillance footage showing ground-level snow drifting and extreme wind turbulence hitting Bharati Station.',
      hindiSummary: 'भारती स्टेशन पर 38 समुद्री मील की गति से चलने वाली कटाबैटिक बर्फानी तूफान की वीडियो।',
      tags: ['video', 'katabatic', 'blizzard', 'bharati'],
    },

    // --- 3 ACTIVITIES ---
    {
      title: 'Interactive Ice Core Densification & Firn Sintering Laboratory Practicum',
      slug: 'firn-sintering-laboratory-practicum',
      doi: '10.5061/dryad.sample.act01',
      archivalCode: 'NCPOR-EDU-2024-ACT01',
      region: PolarRegion.ANTARCTICA,
      resourceType: ResourceType.ACTIVITY,
      category: DatasetCategory.ICE_CORES,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'HTML / Jupyter Lab',
      fileSizeMb: 8.5,
      stationSlug: 'maitri-station',
      expeditionCode: '43-ISEA',
      technicalAbstract: 'Step-by-step interactive glaciology computing exercise modeling snow density transition from 0.32 g/cm³ to 0.83 g/cm³ close-off horizon.',
      hindiSummary: 'आइस कोर में बर्फ के दबाव और घनत्व में वृद्धि पर संवादात्मक कंप्यूटर लैब अभ्यास।',
      tags: ['activity', 'education', 'firn', 'sintering'],
    },
    {
      title: 'Southern Ocean Thermocline & Halocline CTD Stratification Data Exercise',
      slug: 'southern-ocean-ctd-stratification-exercise',
      doi: '10.5061/dryad.sample.act02',
      archivalCode: 'NCPOR-EDU-2023-ACT02',
      region: PolarRegion.SOUTHERN_OCEAN,
      resourceType: ResourceType.ACTIVITY,
      category: DatasetCategory.OCEANOGRAPHY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'Jupyter Notebook',
      fileSizeMb: 12.0,
      expeditionCode: 'SOE-11',
      technicalAbstract: 'Python data science notebook plotting potential temperature versus salinity (T-S diagrams) to identify Antarctic Intermediate Water masses.',
      hindiSummary: 'दक्षिणी महासागर में तापमान और लवणता के विश्लेषण के लिए पायथन डेटा साइंस अभ्यास।',
      tags: ['activity', 'oceanography', 'ts-diagram', 'python'],
    },
    {
      title: 'Himalayan Chandra Basin Equilibrium Line Altitude (ELA) Glacial Modeling',
      slug: 'chandra-basin-ela-glacial-modeling-activity',
      doi: '10.5061/dryad.sample.act03',
      archivalCode: 'NCPOR-EDU-2024-ACT03',
      region: PolarRegion.HIMALAYAS,
      resourceType: ResourceType.ACTIVITY,
      category: DatasetCategory.GLACIOLOGY,
      clearanceTier: ClearanceTier.TIER_1, // Tier 1 Public
      fileFormat: 'GeoJSON / Python',
      fileSizeMb: 9.8,
      stationSlug: 'himansh-station',
      expeditionCode: 'HIMANSH-24',
      technicalAbstract: 'Computational exercise using Accumulation-Area Ratio (AAR) methods to calculate historical and modern glacier equilibrium line shifts.',
      hindiSummary: 'हिमालय में ग्लेशियर की रेखा ऊंचाई में बदलाव की गणना पर कंप्यूटर मॉडलिंग अभ्यास।',
      tags: ['activity', 'glaciology', 'ela', 'himalayas'],
    },
  ];

  const createdDatasets = [];
  for (const res of resourceTemplates) {
    const station = res.stationSlug ? stations.find((s) => s.slug === res.stationSlug) : null;
    const expedition = res.expeditionCode ? expeditions.find((e) => e.code === res.expeditionCode) : null;

    const lat = station ? station.latitude : (res.region === PolarRegion.ANTARCTICA ? -69.4072 : (res.region === PolarRegion.ARCTIC ? 78.9234 : (res.region === PolarRegion.HIMALAYAS ? 32.4042 : -55.0)));
    const lng = station ? station.longitude : (res.region === PolarRegion.ANTARCTICA ? 76.1958 : (res.region === PolarRegion.ARCTIC ? 11.9324 : (res.region === PolarRegion.HIMALAYAS ? 77.5843 : 85.0)));

    const created = await prisma.dataset.create({
      data: {
        title: res.title,
        slug: res.slug,
        doi: res.doi,
        archivalCode: res.archivalCode,
        region: res.region,
        resourceType: res.resourceType,
        category: res.category,
        clearanceTier: res.clearanceTier,
        status: DatasetStatus.PUBLISHED,
        fileFormat: res.fileFormat,
        fileSizeMb: res.fileSizeMb,
        downloadUrl: `/data/samples/${res.slug}.${res.fileFormat.split('/')[0].trim().toLowerCase()}`,
        publishedDate: new Date('2024-04-15'),
        technicalAbstract: res.technicalAbstract,
        publicSummary: `Scientific archive record: ${res.title}. ${res.technicalAbstract}`,
        hindiSummary: res.hindiSummary,
        latitude: lat,
        longitude: lng,
        elevationDepth: 25.0,
        dateCollected: new Date('2023-11-20'),
        cfConvention: 'CF-1.8',
        fairCompliant: true,
        scarCompliant: true,
        treatyArticle3Seal: 'sha256-' + crypto.createHash('sha256').update(res.slug).digest('hex'),
        citationCount: Math.floor(Math.random() * 30) + 5,
        downloadCount: Math.floor(Math.random() * 200) + 15,
        tags: res.tags,
        curatorId: curator.id,
        stationId: station ? station.id : null,
        expeditionId: expedition ? expedition.id : null,
        dataDisclaimer: 'Sample content for demonstration',
      },
    });
    createdDatasets.push(created);

    // If it's an ice core dataset, create borehole profile and aliquots
    if (res.slug === 'continuous-flow-analysis-queen-maud-land') {
      await prisma.iceCoreBorehole.create({
        data: {
          datasetId: created.id,
          coreCode: 'IND-BH-2023-C04',
          totalDepthMeters: 284.6,
          temporalSpanCalYrBp: 8400,
          storageVaultLocation: 'NCPOR Goa Cryo-Vault Bay-04',
          storageTempCelsius: -20.4,
          picarroCrdsModel: 'Picarro L2130-i Cavity Ring-Down Laser',
          ecmProfileAvailable: true,
          strataLayersJson: [
            { depth: 10.5, ageBp: 280, d18O: -31.2, dD: -248.5, ch4Ppb: 1780, dustPpm: 0.08, notes: 'Little Ice Age termination horizon' },
            { depth: 45.2, ageBp: 1250, d18O: -33.4, dD: -261.0, ch4Ppb: 740, dustPpm: 0.11, notes: 'Medieval Warm Anomaly firn-ice boundary' },
            { depth: 74.2, ageBp: 2150, d18O: -34.8, dD: -270.2, ch4Ppb: 710, dustPpm: 0.15, notes: 'Roman Warm Period dust inflection layer' },
            { depth: 130.0, ageBp: 4200, d18O: -36.1, dD: -281.5, ch4Ppb: 690, dustPpm: 0.18, notes: '4.2 ka megadrought mid-Holocene marker' },
            { depth: 210.4, ageBp: 6500, d18O: -37.5, dD: -292.0, ch4Ppb: 660, dustPpm: 0.22, notes: 'Holocene Climate Optimum dense blue ice' },
            { depth: 284.6, ageBp: 8400, d18O: -39.2, dD: -305.4, ch4Ppb: 640, dustPpm: 0.28, notes: 'Basal stratum near bedrock interface' },
          ],
        },
      });

      // Aliquot samples in Goa vault
      await prisma.specimenAliquot.createMany({
        data: [
          {
            datasetId: created.id,
            aliquotCode: 'ALQ-C04-01',
            depthStartMeters: 10.0,
            depthEndMeters: 11.0,
            massGrams: 420.0,
            storageTemperature: -20.4,
            condition: 'Pristine Cryo-Preserved (-20.4°C)',
            status: 'AVAILABLE',
          },
          {
            datasetId: created.id,
            aliquotCode: 'ALQ-C04-02',
            depthStartMeters: 74.0,
            depthEndMeters: 75.0,
            massGrams: 395.0,
            storageTemperature: -20.4,
            condition: 'Pristine Cryo-Preserved (-20.4°C)',
            status: 'AVAILABLE',
          },
          {
            datasetId: created.id,
            aliquotCode: 'ALQ-C04-03',
            depthStartMeters: 284.0,
            depthEndMeters: 284.6,
            massGrams: 480.0,
            storageTemperature: -20.4,
            condition: 'Pristine Cryo-Preserved (-20.4°C)',
            status: 'REQUESTED',
          },
        ],
      });
    }
  }
  console.log(`   ✓ ${createdDatasets.length} Scientific Resources created.`);

  // 6. CHUNKS AND EMBEDDINGS FOR ALL PUBLISHED DATASETS
  console.log('\n6. Generating Vector Chunks and 768-dim Embeddings for Published Datasets...');
  for (const item of createdDatasets) {
    const chunkText = `Title: ${item.title}\nDOI: ${item.doi}\nArchival Code: ${item.archivalCode}\nRegion: ${item.region}\nCategory: ${item.category}\nClearance Tier: ${item.clearanceTier}\n\nTechnical Abstract:\n${item.technicalAbstract}\n\nKeywords: ${item.tags.join(', ')}`;
    const embeddingVector = await getEmbedding(chunkText);

    await prisma.$executeRawUnsafe(
      `INSERT INTO "ResourceChunk" ("id", "resourceId", "chunkIndex", "content", "embedding", "createdAt")
       VALUES ($1, $2, $3, $4, $5::vector, NOW())`,
      `chk-${item.id}-0`,
      item.id,
      0,
      chunkText,
      embeddingVector
    );
  }
  console.log(`   ✓ Chunks and 768-dimensional embeddings generated for all ${createdDatasets.length} resources.`);

  // 7. 10 MEDIA DISPATCHES (ARTICLES)
  console.log('\n7. Seeding 10 Editorial Media Dispatches...');
  const mediaArticles = [
    {
      title: 'Trapped in Crystalline Glass: How Antarctic Ice Cores Hold the Atmosphere’s Deep History',
      slug: 'trapped-in-crystalline-glass-antarctic-ice-cores',
      subtitle: 'From firn compaction to continuous spectroscopic laser melting at the National Vault in Goa.',
      publishedDate: new Date('2024-03-10'),
      author: 'Dr. Sunita Deshmukh',
      authorRole: 'Senior Ice Core Curator, NCPOR',
      readTimeMinutes: 8,
      featured: true,
      heroImageUrl: '/images/editorial-hero.png',
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Trapped in Crystalline Glass: How Antarctic Ice Cores Hold the Atmosphere's Deep History\n\nInside the sub-zero vaults of the National Centre for Polar and Ocean Research in Vasco da Gama, Goa, thousands of meters of ice rest in pristine thermal equilibrium at -20.4°C.\n\n### 1. The Sintering Process\nWhen snowfall accumulates across the polar plateau, air channels gradually pinch shut at the pore close-off horizon (typically 60–80m depth), trapping hermetic bubbles of ancient atmosphere.\n\n### 2. Isotopic Ratios and Temperature\nThe ratio of heavy oxygen isotopes (δ¹⁸O) directly reflects condensation temperatures via Rayleigh fractionation.`,
      tags: ['ice-cores', 'paleoclimate', 'antarctica', 'spectroscopy'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'The Silent Sentinel of Kongsfjorden: IndARC’s 10-Year Underwater Vigil in the Arctic',
      slug: 'indarc-silent-sentinel-kongsfjorden-abyss',
      subtitle: 'India’s multi-sensor underwater observatory operating at 192m depth under polar winter ice.',
      publishedDate: new Date('2024-04-02'),
      author: 'Dr. K. P. Krishnan',
      authorRole: 'Chief Arctic Scientist',
      readTimeMinutes: 7,
      featured: true,
      heroImageUrl: '/images/editorial-hero.png',
      region: PolarRegion.ARCTIC,
      contentMarkdown: `# The Silent Sentinel of Kongsfjorden\n\nDeep in Kongsfjorden, 1,000 kilometers from the North Pole, IndARC measures the interplay between warm Atlantic waters and Arctic glacier runoff.`,
      tags: ['arctic', 'indarc', 'oceanography', 'himadri'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Katabatic Fury: How 140 km/h Polar Winds Shape the Architecture of Station Bharati',
      slug: 'katabatic-fury-larsemann-hills-blizzard',
      subtitle: 'Aerodynamic computational fluid dynamics and stilt foundations in Larsemann Hills.',
      publishedDate: new Date('2024-05-18'),
      author: 'Dr. Arvind Saxena',
      authorRole: 'Expedition PI',
      readTimeMinutes: 6,
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Katabatic Fury: Architecture of Station Bharati\n\nGravity-driven katabatic winds descend from the continental ice sheet with hurricane force. Bharati’s aerodynamic containerized structure allows ferocious wind gusts to pass underneath.`,
      tags: ['antarctica', 'bharati', 'katabatic', 'architecture'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Chandra Basin in Transition: High-Altitude Glaciology at Station Himansh (4,080m)',
      slug: 'chandra-basin-retreat-himalayan-third-pole',
      subtitle: 'Monitoring the water towers of northern India through unsparing Himalayan blizzards.',
      publishedDate: new Date('2024-06-20'),
      author: 'Dr. Parmanand Sharma',
      authorRole: 'Glaciologist, Himansh',
      readTimeMinutes: 9,
      region: PolarRegion.HIMALAYAS,
      contentMarkdown: `# Chandra Basin in Transition\n\nHimansh Station in Spiti Valley serves as the frontline observatory for studying the Third Pole’s shrinking cryosphere and downstream water security.`,
      tags: ['himalayas', 'himansh', 'glaciology', 'third-pole'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Darkening the Polar Mirror: Cryoconite Holes, Black Carbon, and Albedo Decline',
      slug: 'cryoconite-extremophiles-melting-albedo',
      subtitle: 'How windblown microscopic soot and cyanobacteria melt cylindrical water wells on blue ice.',
      publishedDate: new Date('2024-07-04'),
      author: 'Dr. Yogesh Ray',
      authorRole: 'Cryospheric Scientist',
      readTimeMinutes: 6,
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Darkening the Polar Mirror: Cryoconite Holes\n\nDust and microbial colonies absorb solar radiation, lowering ice albedo and melting unique cylindrical habitats for extremophiles.`,
      tags: ['albedo', 'cryoconite', 'antarctica', 'extremophiles'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'The Great Southern Ocean Pump: Sinking Billions of Tons of Anthropogenic Carbon',
      slug: 'subtropical-front-carbon-sink-southern-ocean',
      subtitle: 'Biogenic silica export and diatoms sinking to abyssal depths aboard S.A. Agulhas II.',
      publishedDate: new Date('2024-07-28'),
      author: 'Dr. N. Anilkumar',
      authorRole: 'Oceanographer',
      readTimeMinutes: 8,
      region: PolarRegion.SOUTHERN_OCEAN,
      contentMarkdown: `# The Great Southern Ocean Pump\n\nThe Southern Ocean absorbs over 40% of all oceanic anthropogenic carbon dioxide through wind-driven upwelling and diatom blooms.`,
      tags: ['southern-ocean', 'carbon-sink', 'oceanography'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Life Inside a Rock Oasis: Thirty-Five Years of Year-Round Science at Maitri',
      slug: 'schirrmacher-oasis-permafrost-telemetry',
      subtitle: 'The history and future of India’s veteran station in the Schirmacher Oasis.',
      publishedDate: new Date('2024-08-14'),
      author: 'Dr. Khagesh Gautam',
      authorRole: 'Senior Scientist',
      readTimeMinutes: 7,
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Life Inside a Rock Oasis: Maitri Station\n\nEstablished in 1989, Maitri Station has operated continuously through polar nights, geomagnetic storms, and sub-zero isolation.`,
      tags: ['antarctica', 'maitri', 'history', 'telemetry'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Precision in the Cold: Inside the Picarro Cavity Ring-Down Spectroscopy Cleanroom',
      slug: 'picarro-crds-continuous-flow-spectroscopy',
      subtitle: 'How laser light bounced across mirror chambers resolves ancient temperature to 0.05°C.',
      publishedDate: new Date('2024-08-30'),
      author: 'Dr. Sunita Deshmukh',
      authorRole: 'Cryo-Vault Curator',
      readTimeMinutes: 5,
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Precision in the Cold: CRDS Cleanroom\n\nInside the National Ice Core Laboratory in Goa, cavity ring-down spectroscopy analyzes water vapor isotopes with parts-per-billion precision.`,
      tags: ['spectroscopy', 'cleanroom', 'ice-core', 'technology'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Guarding the Commons: The Madrid Protocol and Environmental Stewardship in Antarctica',
      slug: 'antarctic-treaty-environmental-protocol-madrid',
      subtitle: 'Why every expedition must bring back every drop of waste and kilogram of equipment.',
      publishedDate: new Date('2024-09-12'),
      author: 'Dr. Vikramaditya Rawat',
      authorRole: 'NCPOR Director',
      readTimeMinutes: 6,
      region: PolarRegion.ANTARCTICA,
      contentMarkdown: `# Guarding the Commons: The Madrid Protocol\n\nThe Protocol on Environmental Protection to the Antarctic Treaty designates Antarctica as a natural reserve devoted to peace and science.`,
      tags: ['antarctic-treaty', 'madrid-protocol', 'environment', 'policy'],
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Rendezvous at 69°S: The Dangerous Resupply Voyage of Vasily Golovnin Across Heavy Pack Ice',
      slug: 'vasily-golovnin-ice-traverse-resupply',
      subtitle: 'Fuel tanks, shipping containers, and aviation kerosene transferred across frozen sea ice.',
      publishedDate: new Date('2024-09-28'),
      author: 'Dr. Arvind Saxena',
      authorRole: 'Expedition PI',
      readTimeMinutes: 7,
      region: PolarRegion.SOUTHERN_OCEAN,
      contentMarkdown: `# Rendezvous at 69°S: The Resupply Voyage\n\nEvery summer, the charter icebreaker Vasily Golovnin navigates roaring forties and screaming fifties to resupply India's polar stations.`,
      tags: ['icebreaker', 'logistics', 'resupply', 'expedition'],
      dataDisclaimer: 'Sample content for demonstration',
    },
  ];

  for (const m of mediaArticles) {
    await prisma.mediaDispatch.create({
      data: {
        title: m.title,
        slug: m.slug,
        excerpt: m.subtitle || m.excerpt || m.title,
        contentMarkdown: m.contentMarkdown,
        category: m.region === PolarRegion.ANTARCTICA ? 'STATION_LIFE' : (m.region === PolarRegion.ARCTIC ? 'OCEANOGRAPHY' : (m.region === PolarRegion.HIMALAYAS ? 'GLACIOLOGY' : 'EXPEDITIONS')),
        coverImageUrl: m.heroImageUrl || '/images/editorial-hero.png',
        authorName: m.author || 'Dr. Anthea Polar',
        authorTitle: m.authorRole || 'Polar Research Specialist',
        publishedAt: m.publishedDate || new Date(),
        readingTimeMin: m.readTimeMinutes || 6,
        isFeatured: Boolean(m.featured),
        tags: m.tags || [],
        dataDisclaimer: 'Sample content for demonstration',
      },
    });
  }
  console.log(`   ✓ ${mediaArticles.length} Media Articles seeded.`);

  // 8. CONTENT DRAFTS IN EVERY WORKFLOW STATE
  console.log('\n8. Seeding Content Drafts in Every Workflow State...');
  const contentDraftsData = [
    {
      title: 'X/Twitter Announcement: IndARC Arctic Mooring 2024 Telemetry Online',
      platform: ContentPlatform.TWITTER,
      status: ContentStatus.PUBLISHED,
      authorId: admin.id,
      content: '🚨 New Arctic Open Data: The 192m deep IndARC Kongsfjorden mooring telemetry is now live! Explore continuous CTD timeseries and Atlantic water mass profiles on AntherXH. #ArcticScience #OpenData #NCPOR',
      comments: 'Verified by Dr. K. P. Krishnan. Published to official channels.',
    },
    {
      title: 'LinkedIn Dispatch: 44th Indian Scientific Expedition Departs Cape Town',
      platform: ContentPlatform.LINKEDIN,
      status: ContentStatus.APPROVED,
      authorId: curator.id,
      content: 'The 44th Indian Scientific Expedition to Antarctica has officially set sail from Cape Town aboard M/V Vasily Golovnin. Scientific teams from NCPOR, IIT Bombay, and AWI will retrieve 280m+ of ice core stratigraphy.',
      comments: 'Approved by Dr. Sengupta for dispatch.',
    },
    {
      title: 'Instagram Carousel: Inside the -20.4°C Goa Ice Core Vault',
      platform: ContentPlatform.INSTAGRAM,
      status: ContentStatus.IN_REVIEW,
      authorId: curator.id,
      content: 'Step inside India’s coldest laboratory! ❄️ At -20.4°C, the National Ice Core Vault in Vasco da Gama preserves over 4,800 meters of cylindrical blue ice from Antarctica and the Himalayas. Swipe to see the laser melting head in action. #ColdLab #IceCores #Cryosphere #ScienceBehindTheScenes',
      comments: 'Awaiting image selection verification.',
    },
    {
      title: 'Blog Article: Decoding Antarctic Rayleigh Isotope Fractionation',
      platform: ContentPlatform.BLOG,
      status: ContentStatus.DRAFT,
      authorId: researcher.id,
      content: 'A comprehensive educational walkthrough of the Dansgaard empirical equation (δ18O ≈ 0.695 × T - 21.34 ‰) and how cloud condensation temperature is locked into Antarctic firn layers over millennia.',
      comments: 'Initial working draft for educational outreach.',
    },
    {
      title: 'Newsletter Dispatch: Cryosphere Bulletin Q4 2024',
      platform: ContentPlatform.NEWSLETTER,
      status: ContentStatus.REJECTED,
      authorId: citizen.id,
      content: 'Unsubstantiated claims regarding rapid collapse of the East Antarctic ice sheet without referencing peer-reviewed NCPOR borehole logs.',
      comments: 'Rejected by editorial board: Unverified claims lacking citations.',
    },
  ];

  for (const cd of contentDraftsData) {
    await prisma.contentDraft.create({
      data: {
        title: cd.title,
        platform: cd.platform,
        status: cd.status,
        authorId: cd.authorId,
        content: cd.content,
        comments: cd.comments,
        dataDisclaimer: 'Sample content for demonstration',
      },
    });
  }
  console.log(`   ✓ ${contentDraftsData.length} Content Drafts seeded in PUBLISHED, APPROVED, IN_REVIEW, DRAFT, and REJECTED states.`);

  // 9. TREATY AUDIT LEDGER ENTRIES
  console.log('\n9. Seeding Cryptographic Treaty Audit Ledger...');
  const auditEntriesData = [
    {
      actorId: admin.id,
      actionType: 'CLEARANCE_APPROVAL',
      targetEntity: 'User',
      targetEntityId: researcher.id,
      sha256Seal: crypto.createHash('sha256').update(`APPROVAL:${researcher.id}:TIER_3:2024`).digest('hex'),
      disclaimerNote: 'Demo audit ledger, not a legally binding record',
      detailsJson: {
        applicant: researcher.name,
        email: researcher.email,
        assignedTier: 'TIER_3',
        reviewerNote: 'Institutional endorsement and MoES grant verified under Article III protocols.',
      },
    },
    {
      actorId: curator.id,
      actionType: 'DATASET_PUBLISHED',
      targetEntity: 'Dataset',
      targetEntityId: 'continuous-flow-analysis-queen-maud-land',
      sha256Seal: crypto.createHash('sha256').update('PUBLISH:CFA:2024').digest('hex'),
      disclaimerNote: 'Demo audit ledger, not a legally binding record',
      detailsJson: {
        doi: '10.5061/dryad.sample.cfa2023',
        archivalCode: 'NCPOR-CRYO-2023-C04',
        curator: curator.name,
      },
    },
    {
      actorId: admin.id,
      actionType: 'CLEARANCE_REJECTION',
      targetEntity: 'User',
      targetEntityId: 'usr-unverified-09',
      sha256Seal: crypto.createHash('sha256').update('REJECT:NON_ACCREDITED:2024').digest('hex'),
      disclaimerNote: 'Demo audit ledger, not a legally binding record',
      detailsJson: {
        applicant: 'Unverified External Inquirer',
        reason: 'Application lacked institutional letterhead and valid ORCID identifier.',
      },
    },
    {
      actorId: curator.id,
      actionType: 'ALIQUOT_DISPATCH',
      targetEntity: 'SpecimenAliquot',
      targetEntityId: 'ALQ-C04-03',
      sha256Seal: crypto.createHash('sha256').update('DISPATCH:ALQ:GOA:2024').digest('hex'),
      disclaimerNote: 'Demo audit ledger, not a legally binding record',
      detailsJson: {
        aliquotCode: 'ALQ-C04-03',
        depthMeters: '284.0–284.6m',
        facility: 'NCPOR Goa Cryo-Vault Bay 04',
        status: 'DISPATCHED_UNDER_ICSAC',
      },
    },
    {
      actorId: admin.id,
      actionType: 'TREATY_COMPLIANCE_CHECK',
      targetEntity: 'PolarStation',
      targetEntityId: 'bharati-station',
      sha256Seal: crypto.createHash('sha256').update('COMPLIANCE:BHARATI:2024').digest('hex'),
      disclaimerNote: 'Demo audit ledger, not a legally binding record',
      detailsJson: {
        protocol: 'Antarctic Treaty Article III §1(c)',
        telemetrySync: 'NOMINAL_100%',
        publicExchangeStatus: 'OPEN_ACCESS_VERIFIED',
      },
    },
  ];

  for (const ae of auditEntriesData) {
    await prisma.treatyAuditEntry.create({ data: ae });
  }
  console.log(`   ✓ ${auditEntriesData.length} Cryptographic Treaty Audit entries logged.`);

  // 10. EDUCATION, QUIZ & GLOSSARY
  console.log('\n10. Seeding Education Lessons, Quiz & Polar Glossary...');
  let quiz = await prisma.cryosphereQuiz.create({
    data: {
      title: 'Interactive Polar Science & Cryosphere Comprehension Assessment',
      slug: 'polar-science-comprehension-quiz',
      description: 'Test your understanding of ice core isotopic ratios, Antarctic weather dynamics, and polar treaties to earn your Demo Certificate of Polar Comprehension.',
      passingScorePercent: 75,
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  const fiveQuestions = [
    {
      quizId: quiz.id,
      questionText: 'What parameter does the ratio of stable oxygen isotopes (δ¹⁸O) primarily reflect in Antarctic ice cores?',
      explanation: 'Higher δ¹⁸O values indicate warmer condensation temperatures, while lower values reflect colder polar atmospheric conditions (Rayleigh fractionation).',
      optionsJson: [
        'Historical atmospheric temperature at the time of precipitation',
        'The speed of katabatic wind bursts',
        'The thickness of oceanic pack ice in Prydz Bay',
        'Solar flare intensity during the solar minimum',
      ],
      correctOptionIndex: 0,
      orderIndex: 1,
    },
    {
      quizId: quiz.id,
      questionText: 'At what average temperature is the NCPOR National Ice Core Vault in Goa maintained to prevent isotopic diffusion?',
      explanation: 'The National Ice Core Laboratory vault in Vasco da Gama, Goa maintains a rigorous cold-chain baseline of -20.4°C (±0.5°C).',
      optionsJson: [
        '-4.0°C',
        '-12.5°C',
        '-20.4°C',
        '-45.0°C',
      ],
      correctOptionIndex: 2,
      orderIndex: 2,
    },
    {
      quizId: quiz.id,
      questionText: 'Which article of the Antarctic Treaty (1959) mandates the open international exchange of scientific observations and telemetry?',
      explanation: 'Article III §1(c) explicitly mandates that scientific observations and results from Antarctica shall be freely exchanged and made openly available.',
      optionsJson: [
        'Article I (Peaceful purposes only)',
        'Article III (Free exchange of scientific observations)',
        'Article VI (Geographic area of application)',
        'Article VIII (Jurisdiction and personnel)',
      ],
      correctOptionIndex: 1,
      orderIndex: 3,
    },
    {
      quizId: quiz.id,
      questionText: 'Where is India’s permanent Arctic research base "Himadri" located?',
      explanation: 'Himadri was inaugurated in 2008 at the international research town of Ny-Ålesund in the Svalbard archipelago (78°55\'N).',
      optionsJson: [
        'Nuuk, Greenland',
        'Ny-Ålesund, Spitsbergen, Svalbard',
        'Tromsø, Norway',
        'Reykjavik, Iceland',
      ],
      correctOptionIndex: 1,
      orderIndex: 4,
    },
    {
      quizId: quiz.id,
      questionText: 'At what physical stage does atmospheric air become permanently trapped and isolated from the contemporary ambient atmosphere in an Antarctic ice sheet?',
      explanation: 'At the pore close-off horizon (firn-ice transition depth, typically 60–80m depth at ~830 kg/m³ bulk density), interconnected channels neck off into discrete hermetic air bubbles.',
      optionsJson: [
        'Immediately upon fresh snowfall during katabatic storms on the polar plateau',
        'At the pore close-off depth (firn-ice transition horizon, typically 60–80m at ~830 kg/m³ density)',
        'Only when basal melting occurs near the continental bedrock interface',
        'During continuous flow analysis (CFA) laser melting inside the laboratory instrumentation module',
      ],
      correctOptionIndex: 1,
      orderIndex: 5,
    },
  ];

  await prisma.quizQuestion.createMany({ data: fiveQuestions });

  // Education Lessons
  await prisma.educationLesson.create({
    data: {
      title: 'Ice Core Paleoclimatology: Reading the Trapped Atmosphere',
      slug: 'ice-core-paleoclimatology-trapped-atmosphere',
      track: 'SECONDARY_K12',
      moduleNumber: 1,
      summary: 'Learn how snow compresses into firn and glacial ice, trapping ancient air bubbles that reveal historical greenhouse gas concentrations.',
      contentMarkdown: `# Ice Core Paleoclimatology: Reading the Trapped Atmosphere\n\nWhen snow falls on the polar ice sheet, it does not melt. Subsequent snowfalls pile on top, slowly compacting the underlying layers.`,
      estimatedMinutes: 25,
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  // Glossary Terms
  const glossaryTerms = [
    { term: 'Firn', slug: 'firn', category: 'Cryosphere', definition: 'Partially compacted granular snow that has survived one or more ablation seasons without fully transforming into glacial ice (density ~0.4–0.8 g/cm³).', formulaSymbol: 'ρ ≈ 0.55 g/cm³', orderIndex: 1 },
    { term: 'Rayleigh Fractionation', slug: 'rayleigh-fractionation', category: 'Paleoclimatology', definition: 'Exponential distillation of stable water isotopes (δ¹⁸O / δD) during poleward atmospheric moisture transport.', formulaSymbol: 'R/R₀ = f^(α-1)', orderIndex: 2 },
    { term: 'Clathrate Hydrate', slug: 'clathrate-hydrate', category: 'Paleoclimatology', definition: 'Crystalline water cage trapping methane or nitrogen molecules under high overburden pressure deep in polar ice sheets.', formulaSymbol: 'CH₄ · 5.75 H₂O', orderIndex: 3 },
    { term: 'Pore Close-Off Horizon', slug: 'pore-close-off-horizon', category: 'Cryosphere', definition: 'The critical transition depth (typically 60–80m in East Antarctica) where granular firn seals off into airtight bubbles.', formulaSymbol: 'ρ ≈ 0.83 g/cm³', orderIndex: 4 },
    { term: 'Katabatic Wind', slug: 'katabatic-wind', category: 'Atmosphere', definition: 'High-density cold air draining downslope from the high Antarctic polar plateau toward coastal stations under gravity.', formulaSymbol: 'V > 30 kt', orderIndex: 5 },
    { term: 'Antarctic Treaty (Article III)', slug: 'antarctic-treaty-article-iii', category: 'Treaty & Policy', definition: 'The international legal clause mandating that scientific observations and results from Antarctica shall be freely exchanged.', formulaSymbol: 'Art. III §1(c)', orderIndex: 6 },
    { term: 'Halocline', slug: 'halocline', category: 'Oceanography', definition: 'A vertical oceanic gradient where salinity changes sharply with depth, insulating deep Arctic waters.', formulaSymbol: '∂S/∂z', orderIndex: 7 },
    { term: 'Cryoconite', slug: 'cryoconite', category: 'Cryosphere', definition: 'Airborne mineral dust, soot, and microbes deposited on snow, lowering albedo and melting cylindrical water-filled holes.', formulaSymbol: 'Albedo α ↓', orderIndex: 8 },
  ];

  for (const t of glossaryTerms) {
    await prisma.polarGlossaryTerm.create({ data: t });
  }

  // Teacher Resources
  const teacherResources = [
    {
      title: 'CBSE Class XII Environmental Geosciences: Ice Core Paleoclimate Practicum',
      curriculumCode: 'CBSE-XII-GEO-04',
      gradeLevel: 'Grade 11–12',
      resourceType: 'Practicum Lab Sheet',
      fileFormat: 'PDF',
      fileSizeMb: 3.2,
      downloadUrl: '/data/samples/CBSE_Ice_Core_Practicum.pdf',
      description: 'Standardized laboratory exercise guiding students through Dansgaard temperature equations and Holocene atmospheric baselines.',
    },
    {
      title: 'ICSE Earth Systems Module: Arctic Oceanography & Fjord Dynamics',
      curriculumCode: 'ICSE-ENV-10-A',
      gradeLevel: 'Secondary',
      resourceType: 'Lesson Plan',
      fileFormat: 'PDF',
      fileSizeMb: 2.8,
      downloadUrl: '/data/samples/ICSE_Arctic_Fjords_Lesson.pdf',
      description: '45-minute lesson examining India’s IndARC mooring in Kongsfjorden and polar-monsoon teleconnections.',
    },
    {
      title: 'Undergraduate Glaciology Data Lab: Picarro CRDS Continuous Flow Calibration',
      curriculumCode: 'WCRP-POLAR-UG',
      gradeLevel: 'Undergraduate',
      resourceType: 'Data Exercise',
      fileFormat: 'CSV + NetCDF',
      fileSizeMb: 14.5,
      downloadUrl: '/data/samples/CRDS_Calibration_Exercise.zip',
      description: 'Dataset analysis exercise using spectroscopic readings from the NCPOR National Ice Core Vault in Goa.',
    },
    {
      title: 'NCPOR Polar Science Outreach Slide Deck for Educators',
      curriculumCode: 'MOES-OUTREACH-2024',
      gradeLevel: 'All Levels',
      resourceType: 'Presentation Deck',
      fileFormat: 'PDF',
      fileSizeMb: 18.2,
      downloadUrl: '/data/samples/NCPOR_Polar_Outreach_Slides.pdf',
      description: 'Illustrated slide deck featuring Bharati and Maitri station architecture, icebreakers, and Antarctic Treaty protocols.',
    },
  ];

  for (const tr of teacherResources) {
    await prisma.teacherResource.create({ data: tr });
  }

  console.log('   ✓ Education, Quiz, Glossary, and Teacher Resources seeded.');

  console.log('\n================================================================');
  console.log('   VERIFYING 5 GUARANTEED DEMO ACCOUNTS (@antherxh.demo)       ');
  console.log('================================================================');

  const requiredDemoAccounts = [
    {
      email: 'admin@antherxh.demo',
      name: 'Dr. Vikramaditya Rawat',
      role: UserRole.ADMIN,
      clearanceTier: ClearanceTier.TIER_4,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'National Centre for Polar and Ocean Research (NCPOR)',
      designation: 'Director & Chief Polar Administrator',
      department: 'Executive Curatorial & Mission Oversight Directorate',
      orcidId: '0000-0001-5050-9901',
      parichayId: 'PAR-ADM-NCPOR-0001',
      moesGrantRef: 'MoES/HQ/ADMIN/2026/01',
    },
    {
      email: 'curator@antherxh.demo',
      name: 'Dr. Sunita Deshmukh',
      role: UserRole.CURATOR,
      clearanceTier: ClearanceTier.TIER_4,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'NCPOR National Ice Core Vault Facility, Goa',
      designation: 'Senior Scientist & Chief Cryo-Vault Curator',
      department: 'Cryosphere Spectroscopy & Borehole Stratigraphy Div.',
      orcidId: '0000-0002-8821-4432',
      parichayId: 'PAR-CUR-NCPOR-0002',
      moesGrantRef: 'MoES/VAULT/GOA/2025/14',
    },
    {
      email: 'researcher@antherxh.demo',
      name: 'Dr. Arvind Saxena',
      role: UserRole.RESEARCHER,
      clearanceTier: ClearanceTier.TIER_3,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Indian Institute of Technology Bombay (IITB)',
      designation: 'Principal Investigator & Associate Professor',
      department: 'Department of Earth & Atmospheric Sciences',
      orcidId: '0000-0003-1940-7711',
      parichayId: 'PAR-PI-IITB-0089',
      moesGrantRef: 'MoES/43-ISEA/GLAC/2024/09',
    },
    {
      email: 'educator@antherxh.demo',
      name: 'Prof. Rajesh K. Varma',
      role: UserRole.EDUCATOR,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Central Board of Secondary Education (CBSE)',
      designation: 'National Curriculum Coordinator in Earth Sciences',
      department: 'Curriculum & Polar Outreach Directorate',
      orcidId: '0000-0002-3312-9904',
      moesGrantRef: 'CBSE/EARTH/2024/EDU',
    },
    {
      email: 'citizen@antherxh.demo',
      name: 'Ananya Sharma',
      role: UserRole.PUBLIC,
      clearanceTier: ClearanceTier.TIER_1,
      approvalStatus: ApprovalStatus.APPROVED,
      institution: 'Citizen Science & Open Cryosphere Network',
      designation: 'Independent Science Communicator',
      department: 'Public Cryosphere Outreach',
    },
  ];

  for (const acc of requiredDemoAccounts) {
    const existing = await prisma.user.findUnique({ where: { email: acc.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          ...acc,
          passwordHash,
        },
      });
      console.log(`   + Recreated missing demo account: ${acc.email} (${acc.role})`);
    } else {
      const match = await bcrypt.compare('Password123!', existing.passwordHash || '');
      if (!match) {
        await prisma.user.update({
          where: { email: acc.email },
          data: { passwordHash },
        });
        console.log(`   ↺ Reset password to Password123! for ${acc.email}`);
      }
      console.log(`   ✓ Confirmed active demo account: ${acc.email} [${acc.role} / ${acc.clearanceTier}]`);
    }
  }

  console.log('\n================================================================');
  console.log('   ANTHERXH DEMO SEED COMPLETE: 5 DEMO ACCOUNTS ACTIVE & READY  ');
  console.log('================================================================');
}

main()
  .catch((e) => {
    console.error('Seed Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
