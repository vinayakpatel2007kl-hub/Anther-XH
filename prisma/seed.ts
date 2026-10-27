import { PrismaClient, UserRole, ClearanceTier, PolarRegion, ResourceType, DatasetCategory, DatasetStatus, AliquotStatus, SamplingType, IcsacStatus, SatelliteUplinkType, UplinkHealth, ContentPlatform, ContentStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Helper to generate a dummy 768-dimensional normalized embedding vector for pgvector
function generateDummyVector(seed: number): string {
  const values: number[] = [];
  let norm = 0;
  for (let i = 0; i < 768; i++) {
    const val = Math.sin(seed * (i + 1)) * Math.cos(i);
    values.push(val);
    norm += val * val;
  }
  norm = Math.sqrt(norm) || 1;
  const normalized = values.map((v) => Number((v / norm).toFixed(6)));
  return `[${normalized.join(',')}]`;
}

async function main() {
  console.log('--- Seeding AntherXH Database with Realistic NCPOR Scientific Data ---');

  // 1. CLEANUP EXISTING DATA
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "ResourceChunk" CASCADE;');
  await prisma.treatyAuditEntry.deleteMany();
  await prisma.cryoVaultSensorLog.deleteMany();
  await prisma.contentDraft.deleteMany();
  await prisma.resourceChunk.deleteMany();
  await prisma.aliquotRequest.deleteMany();
  await prisma.specimenAliquot.deleteMany();
  await prisma.iceCoreBorehole.deleteMany();
  await prisma.dataset.deleteMany();
  await prisma.telemetryReading.deleteMany();
  await prisma.polarStation.deleteMany();
  await prisma.mediaDispatch.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.cryosphereQuiz.deleteMany();
  await prisma.educationLesson.deleteMany();
  await prisma.expedition.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // 2. DEMO USERS (Emails ending in @antherxh.demo)
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'Dr. Vikramaditya Rawat',
      email: 'admin@antherxh.demo',
      passwordHash,
      role: UserRole.ADMIN,
      clearanceTier: ClearanceTier.TIER_4,
      institution: 'National Centre for Polar and Ocean Research (NCPOR)',
      designation: 'Director & Chief Polar Administrator',
      department: 'Executive Curatorial & Mission Oversight Directorate',
      orcidId: '0000-0001-5050-9901',
      parichayId: 'PAR-ADM-NCPOR-0001',
      moesGrantRef: 'MoES/HQ/ADMIN/2026/01',
    },
  });

  const curatorUser = await prisma.user.create({
    data: {
      name: 'Dr. Rajeshwari Sengupta',
      email: 'curator@antherxh.demo',
      passwordHash,
      role: UserRole.CURATOR,
      clearanceTier: ClearanceTier.TIER_4,
      institution: 'National Centre for Polar and Ocean Research (NCPOR)',
      designation: 'Chief Scientific Data Curator & Lead Paleoclimatologist',
      department: 'Polar Science & Cryosphere Operations Division',
      orcidId: '0000-0002-1825-0097',
      parichayId: 'PAR-GOV-NCPOR-8841',
      moesGrantRef: 'MoES/NCPOR/ANT/2024/09',
    },
  });

  const researcherUser = await prisma.user.create({
    data: {
      name: 'Dr. Elena V. Rostova',
      email: 'researcher@antherxh.demo',
      passwordHash,
      role: UserRole.RESEARCHER,
      clearanceTier: ClearanceTier.TIER_3,
      institution: 'Alfred Wegener Institute (AWI) / SCAR Visiting Fellow',
      designation: 'Senior Cryosphere Physicist',
      department: 'Glaciology & Ice Core Dynamics Group',
      orcidId: '0000-0001-9234-7711',
      parichayId: 'PAR-VIS-AWI-3312',
      moesGrantRef: 'SCAR-IND-BILATERAL-2023',
    },
  });

  const educatorUser = await prisma.user.create({
    data: {
      name: 'Arjun M.',
      email: 'educator@antherxh.demo',
      passwordHash,
      role: UserRole.EDUCATOR,
      clearanceTier: ClearanceTier.TIER_1,
      institution: 'Kendriya Vidyalaya Sangathan (Goa Division)',
      designation: 'Senior Earth Science Educator',
      department: 'Secondary Sciences Curriculum Wing',
      orcidId: '0000-0003-4412-9901',
      parichayId: 'PAR-EDU-KVS-5521',
      moesGrantRef: 'MoES-OUTREACH-2024',
    },
  });

  const citizenUser = await prisma.user.create({
    data: {
      name: 'Kavita Nair',
      email: 'citizen@antherxh.demo',
      passwordHash,
      role: UserRole.PUBLIC,
      clearanceTier: ClearanceTier.TIER_1,
      institution: 'Indian Environmental Journalism Guild',
      designation: 'Science Correspondent',
      department: 'Public Outreach & Climate Reporting',
      orcidId: '0000-0002-8877-1234',
    },
  });

  console.log('✓ Demo users created (@antherxh.demo):');
  console.log('   - curator@antherxh.demo (Tier 4 Curator)');
  console.log('   - researcher@antherxh.demo (Tier 3 PI Researcher)');
  console.log('   - educator@antherxh.demo (Tier 1 Educator)');
  console.log('   - citizen@antherxh.demo (Tier 1 Public)');

  // 3. POLAR RESEARCH STATIONS
  const bharati = await prisma.polarStation.create({
    data: {
      name: 'Bharati Station',
      slug: 'bharati-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -69.4072,
      longitude: 76.1958,
      elevationMeters: 35.0,
      establishedYear: 2012,
      description: 'India’s third permanent Antarctic research facility located on promontory #3 of the Larsemann Hills, East Antarctica.',
      dataDisclaimer: 'Simulated demo data',
    },
  });

  const maitri = await prisma.polarStation.create({
    data: {
      name: 'Maitri Station',
      slug: 'maitri-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -70.7667,
      longitude: 11.7333,
      elevationMeters: 117.0,
      establishedYear: 1989,
      description: 'India’s second permanent inland station situated on the rocky permafrost oasis of Schirmacher, Queen Maud Land.',
      dataDisclaimer: 'Simulated demo data',
    },
  });

  const himadri = await prisma.polarStation.create({
    data: {
      name: 'Himadri Station',
      slug: 'himadri-station',
      region: PolarRegion.ARCTIC,
      latitude: 78.9236,
      longitude: 11.9286,
      elevationMeters: 20.0,
      establishedYear: 2008,
      description: 'India’s permanent Arctic research base located at the international Arctic research village of Ny-Ålesund, Spitsbergen, Svalbard.',
      dataDisclaimer: 'Simulated demo data',
    },
  });

  const indarc = await prisma.polarStation.create({
    data: {
      name: 'IndARC Submerged Mooring',
      slug: 'indarc-mooring',
      region: PolarRegion.ARCTIC,
      latitude: 78.9833,
      longitude: 11.85,
      elevationMeters: -192.0,
      establishedYear: 2014,
      description: 'India’s multi-sensor underwater observatory moored at 192m depth in Kongsfjorden fjord to capture Atlantic water inflow.',
      dataDisclaimer: 'Simulated demo data',
    },
  });

  // 4. STATION TELEMETRY READINGS (Labeled: Simulated demo data)
  await prisma.telemetryReading.createMany({
    data: [
      {
        stationId: bharati.id,
        temperatureCelsius: -28.4,
        windSpeedKnots: 34.0,
        windDirection: 'SE',
        relativeHumidity: 68.0,
        pressureHpa: 982.4,
        solarRadiationWm2: 145.0,
        uplinkPipe: SatelliteUplinkType.INSAT_4CR,
        uplinkHealth: UplinkHealth.NOMINAL,
        isSimulated: true,
        disclaimerNote: 'Simulated demo data',
      },
      {
        stationId: maitri.id,
        temperatureCelsius: -19.1,
        windSpeedKnots: 18.0,
        windDirection: 'E',
        relativeHumidity: 55.0,
        pressureHpa: 974.1,
        solarRadiationWm2: 180.0,
        uplinkPipe: SatelliteUplinkType.IRIDIUM_CERTUS,
        uplinkHealth: UplinkHealth.NOMINAL,
        isSimulated: true,
        disclaimerNote: 'Simulated demo data',
      },
      {
        stationId: himadri.id,
        temperatureCelsius: -4.2,
        windSpeedKnots: 6.0,
        windDirection: 'Calm',
        relativeHumidity: 84.0,
        pressureHpa: 1008.2,
        solarRadiationWm2: 45.0,
        uplinkPipe: SatelliteUplinkType.INMARSAT_FLEET,
        uplinkHealth: UplinkHealth.NOMINAL,
        isSimulated: true,
        disclaimerNote: 'Simulated demo data',
      },
      {
        stationId: indarc.id,
        temperatureCelsius: -1.8,
        windSpeedKnots: 0.0,
        windDirection: 'Submerged',
        relativeHumidity: 100.0,
        pressureHpa: 19.2,
        solarRadiationWm2: 0.0,
        uplinkPipe: SatelliteUplinkType.INSAT_4CR,
        uplinkHealth: UplinkHealth.NOMINAL,
        isSimulated: true,
        disclaimerNote: 'Simulated demo data',
      },
    ],
  });

  // 5. EXPEDITIONS
  const exp43 = await prisma.expedition.create({
    data: {
      code: '43-ISEA',
      title: '43rd Indian Scientific Expedition to Antarctica',
      season: '2023–2024',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Arvind Saxena',
      leadOrcid: '0000-0002-1825-0097',
      vesselName: 'R/V Vasily Golovnin',
      departurePort: 'Cape Town, South Africa',
      arrivalPort: 'Bharati Station, Larsemann Hills',
      departureDate: new Date('2023-11-20'),
      returnDate: new Date('2024-03-28'),
      isCompleted: true,
      recoveredCoresCount: 14,
      dataPayloadGb: 1840.5,
      waypointsJson: [
        { lat: -33.9249, lon: 18.4241, name: 'Cape Town Berth 2' },
        { lat: -45.0, lon: 35.0, name: 'Roaring Forties Waypoint' },
        { lat: -55.0, lon: 50.0, name: 'Furious Fifties Oceanographic CTD-04' },
        { lat: -65.5, lon: 68.0, name: 'Prydz Bay Pack Ice Entry' },
        { lat: -69.4072, lon: 76.1958, name: 'Bharati Station Anchorage' },
      ],
      summary: 'Completed deep drilling at Larsemann Hills promontory C04 (284.6m continuous core) and deployed atmospheric aerosol spectrometer array.',
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  const exp42 = await prisma.expedition.create({
    data: {
      code: '42-ISEA',
      title: '42nd Indian Scientific Expedition to Antarctica',
      season: '2022–2023',
      region: PolarRegion.ANTARCTICA,
      leadScientist: 'Dr. Shailendra Saini',
      leadOrcid: '0000-0003-4412-9901',
      vesselName: 'R/V Vasily Golovnin',
      departurePort: 'Cape Town, South Africa',
      arrivalPort: 'Maitri Station, Schirmacher Oasis',
      departureDate: new Date('2022-12-05'),
      returnDate: new Date('2023-04-02'),
      isCompleted: true,
      recoveredCoresCount: 9,
      dataPayloadGb: 1220.0,
      waypointsJson: [
        { lat: -33.9249, lon: 18.4241, name: 'Cape Town Berth' },
        { lat: -70.7667, lon: 11.7333, name: 'India Bay Ice Shelf Staging' },
      ],
      summary: 'Maintenance of coastal logistics route, automatic weather station servicing, and permafrost core sampling.',
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  // 6. DATASETS & RESOURCES (Generic Resource model: DATASET, REPORT, PUBLICATION, PHOTO, VIDEO, ACTIVITY)

  // 6.1 Flagship Ice Core Dataset
  const iceCoreDataset = await prisma.dataset.create({
    data: {
      resourceType: ResourceType.DATASET,
      title: 'Larsemann Hills IND-BH-2023-C04 Holocene Stratigraphy, Continuous Flow CFA, and Stable Isotope (δ18O, δD) Records',
      slug: 'larsemann-hills-ind-bh-2023-c04',
      doi: '10.5065/ncpor.c04.2023',
      archivalCode: 'NCPOR-ICR-2023/C04',
      category: DatasetCategory.ICE_CORES,
      region: PolarRegion.ANTARCTICA,
      clearanceTier: ClearanceTier.TIER_2,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: bharati.id,
      expeditionId: exp43.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'High-resolution 284.6-meter continuous ice core retrieved during 43-ISEA at Larsemann Hills (69°24\'S, 76°11\'E). Measures continuous-flow cavity ring-down laser spectroscopy (CRDS) for delta-18O, delta-D, and methane (CH4) concentrations spanning 8,400 cal yr BP to present day.',
      publicSummary: 'Ice cores act as frozen time capsules. This 284-meter ice core drilled near India\'s Bharati Station contains ancient air bubbles and atmospheric dust revealing 8,400 years of Earth’s climate history.',
      hindiSummary: 'लार्समैन हिल्स इंड-बीएच-२०२३-सी०४ हिम कोर ८,४०० वर्षों के प्राचीन वायुमंडलीय घटकों और जलवायु इतिहास को रिकॉर्ड करता है।',
      latitude: -69.4072,
      longitude: 76.1958,
      elevationDepth: 284.6,
      temporalStartBp: 8400,
      temporalEndBp: 0,
      dateCollected: new Date('2023-12-14'),
      publishedDate: new Date('2024-01-15'),
      cfConvention: 'CF-1.8',
      fileFormat: 'NetCDF-4',
      fileSizeMb: 142.8,
      downloadUrl: '/data/samples/IND-BH-2023-C04_isotopes.nc',
      fairCompliant: true,
      scarCompliant: true,
      treatyArticle3Seal: 'sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      citationCount: 42,
      downloadCount: 318,
      tags: ['Larsemann Hills', 'delta-18O', 'CRDS', 'Holocene', 'Ice Core', 'Methane'],
    },
  });

  // Borehole Stratigraphy Profile
  await prisma.iceCoreBorehole.create({
    data: {
      datasetId: iceCoreDataset.id,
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

  // Specimen Aliquots (for ICSAC Tier 4 sample requests)
  const aliquots = [
    { code: 'IND-BH-2023-C04-S14', start: 74.0, end: 74.5, mass: 320.0, status: AliquotStatus.AVAILABLE },
    { code: 'IND-BH-2023-C04-S15', start: 74.5, end: 75.0, mass: 310.0, status: AliquotStatus.AVAILABLE },
    { code: 'IND-BH-2023-C04-S22', start: 130.0, end: 130.5, mass: 295.0, status: AliquotStatus.REQUESTED },
    { code: 'IND-BH-2023-C04-S38', start: 210.0, end: 210.5, mass: 340.0, status: AliquotStatus.AVAILABLE },
  ];

  for (const a of aliquots) {
    await prisma.specimenAliquot.create({
      data: {
        datasetId: iceCoreDataset.id,
        aliquotCode: a.code,
        depthStartMeters: a.start,
        depthEndMeters: a.end,
        massGrams: a.mass,
        condition: 'Pristine Cryo-Preserved (-20.4°C)',
        status: a.status,
      },
    });
  }

  // 6.2 Oceanographic CTD Mooring Dataset
  const ctdDataset = await prisma.dataset.create({
    data: {
      resourceType: ResourceType.DATASET,
      title: 'IndARC Fjord Mooring Multi-Depth Conductivity-Temperature-Depth (CTD) and Acoustic Oceanography',
      slug: 'indarc-kongsfjorden-ctd-time-series',
      doi: '10.5065/ncpor.indarc.2024',
      archivalCode: 'NCPOR-OCN-2024/ARC02',
      category: DatasetCategory.OCEANOGRAPHY,
      region: PolarRegion.ARCTIC,
      clearanceTier: ClearanceTier.TIER_2,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: indarc.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'Continuous year-round in-situ time series from Sea-Bird SBE 37-SM MicroCAT sensors moored at 45m, 105m, and 192m in Kongsfjorden, Spitsbergen. Captures warm Atlantic water (AW) pulses vs Arctic water (ArW) seasonal stratifications.',
      publicSummary: 'Submerged deep in an Arctic fjord, India’s IndARC observatory monitors warming ocean currents and melting tidewater glaciers in real time.',
      hindiSummary: 'आर्कटिक महासागर के कोंग्सफ्योर्डन में स्थित भारत की इंडआर्क वेधशाला समुद्री तापमान और ग्लेशियर पिघलने की निगरानी करती है।',
      latitude: 78.9833,
      longitude: 11.85,
      elevationDepth: -192.0,
      dateCollected: new Date('2024-02-10'),
      publishedDate: new Date('2024-03-01'),
      cfConvention: 'CF-1.8',
      fileFormat: 'NetCDF-4',
      fileSizeMb: 88.4,
      downloadUrl: '/data/samples/INDARC_CTD_2024.nc',
      fairCompliant: true,
      scarCompliant: true,
      citationCount: 28,
      downloadCount: 195,
      tags: ['IndARC', 'Kongsfjorden', 'CTD', 'Svalbard', 'Arctic Ocean', 'Halocline'],
    },
  });

  // 6.3 Scientific Report
  await prisma.dataset.create({
    data: {
      resourceType: ResourceType.REPORT,
      title: 'Annual Meteorological and Micro-pulse Lidar Aerosol Synthesis at Bharati Station (2023–2024)',
      slug: 'bharati-aerosol-meteorology-report-2024',
      doi: '10.5065/ncpor.rep.2024.01',
      archivalCode: 'NCPOR-REP-2024/001',
      category: DatasetCategory.METEOROLOGY,
      region: PolarRegion.ANTARCTICA,
      clearanceTier: ClearanceTier.TIER_1,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: bharati.id,
      expeditionId: exp43.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'Comprehensive meteorological monograph reporting boundary layer wind velocity, black carbon mass concentration via Aethalometer AE33, and tropospheric cloud phase profiling using dual-wavelength depolarization Lidar at Bharati Station.',
      publicSummary: 'Official annual report detailing clean polar air, seasonal katabatic storm events, and aerosol transport over Antarctica.',
      hindiSummary: 'भारती स्टेशन पर २०२३-२४ के दौरान मौसम और वायुमंडलीय कणों की स्थिति पर वार्षिक वैज्ञानिक रिपोर्ट।',
      latitude: -69.4072,
      longitude: 76.1958,
      elevationDepth: 35.0,
      dateCollected: new Date('2024-03-15'),
      publishedDate: new Date('2024-04-10'),
      fileFormat: 'PDF',
      fileSizeMb: 24.5,
      downloadUrl: '/data/samples/Bharati_Aerosols_2024.pdf',
      fairCompliant: true,
      scarCompliant: true,
      citationCount: 15,
      downloadCount: 512,
      tags: ['Meteorology', 'Bharati', 'Aerosols', 'Katabatic Winds', 'Antarctica'],
    },
  });

  // 6.4 Peer-Reviewed Publication
  await prisma.dataset.create({
    data: {
      resourceType: ResourceType.PUBLICATION,
      title: 'Continuous Flow Analysis of Cryospheric Water Isotopes (δ18O) in Queen Maud Land Firn Profiles',
      slug: 'continuous-flow-analysis-queen-maud-land',
      doi: '10.5065/ncpor.pub.2023.08',
      archivalCode: 'NCPOR-PUB-2023/QML',
      category: DatasetCategory.GLACIOLOGY,
      region: PolarRegion.ANTARCTICA,
      clearanceTier: ClearanceTier.TIER_1,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: maitri.id,
      expeditionId: exp42.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'Peer-reviewed research study on sub-millimeter laser cavity isotopic continuous flow analysis across shallow 50-meter firn cores in Central Dronning Maud Land, demonstrating teleconnections between Southern Annular Mode (SAM) and surface snow accumulation.',
      publicSummary: 'Scientific publication explaining how snowfall patterns in Antarctica correlate with global climate cycles over centuries.',
      hindiSummary: 'क्वीन मौड लैंड के हिम आवरण में समस्थानिक विश्लेषण पर समीक्षात्मक शोध पत्र।',
      latitude: -70.7667,
      longitude: 11.7333,
      elevationDepth: 50.0,
      dateCollected: new Date('2023-01-22'),
      publishedDate: new Date('2023-09-18'),
      fileFormat: 'PDF',
      fileSizeMb: 12.1,
      downloadUrl: '/data/samples/QML_Isotopes_Paper.pdf',
      fairCompliant: true,
      scarCompliant: true,
      citationCount: 64,
      downloadCount: 820,
      tags: ['Publication', 'Maitri', 'Firn', 'Southern Annular Mode', 'Glaciology'],
    },
  });

  // 6.5 Expedition Photography
  await prisma.dataset.create({
    data: {
      resourceType: ResourceType.PHOTO,
      title: 'Icebreaker R/V Vasily Golovnin Navigating Heavy Pack Ice in Prydz Bay (43-ISEA)',
      slug: 'rv-vasily-golovnin-pack-ice-photo',
      doi: '10.5065/ncpor.med.photo.2024.01',
      archivalCode: 'NCPOR-MED-2024/P01',
      category: DatasetCategory.OCEANOGRAPHY,
      region: PolarRegion.SOUTHERN_OCEAN,
      clearanceTier: ClearanceTier.TIER_1,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      expeditionId: exp43.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'High-resolution photographic documentation of Russian-built polar class cargo icebreaker R/V Vasily Golovnin breaking 1.8-meter multi-year sea ice during logistic resupply to Bharati Station.',
      publicSummary: 'Dramatic photograph of the polar expedition ship R/V Vasily Golovnin carving a navigational path through pristine Antarctic pack ice.',
      hindiSummary: 'प्राइड्ज खाड़ी में भारी समुद्री बर्फ को चीरते हुए अनुसंधान पोत आर/वी वासिली गोलोवनिन की तस्वीर।',
      latitude: -65.5,
      longitude: 68.0,
      elevationDepth: 0.0,
      dateCollected: new Date('2023-12-08'),
      publishedDate: new Date('2024-01-02'),
      fileFormat: 'JPEG',
      fileSizeMb: 18.4,
      downloadUrl: '/images/vasily-golovnin.jpg',
      fairCompliant: true,
      citationCount: 8,
      downloadCount: 1420,
      tags: ['Vasily Golovnin', 'Icebreaker', 'Prydz Bay', 'Pack Ice', 'Photography'],
    },
  });

  // 6.6 Expedition Video
  await prisma.dataset.create({
    data: {
      resourceType: ResourceType.VIDEO,
      title: 'Sub-Zero Drilling: Core Extraction Sequence at Larsemann Hills Ice Vault',
      slug: 'drilling-core-extraction-video',
      doi: '10.5065/ncpor.med.vid.2024.04',
      archivalCode: 'NCPOR-MED-2024/V04',
      category: DatasetCategory.ICE_CORES,
      region: PolarRegion.ANTARCTICA,
      clearanceTier: ClearanceTier.TIER_1,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: bharati.id,
      expeditionId: exp43.id,
      curatorId: curatorUser.id,
      technicalAbstract: '4K archival video sequence capturing thermal electro-mechanical drill barrel retrieval, optical core inspection, and cold-chain logging at -25°C field ambient temperature.',
      publicSummary: 'Live video footage of glaciologists bringing 2,000-year-old ice up from deep within the Antarctic plateau.',
      hindiSummary: 'लार्समैन हिल्स में हिम कोर निकालने की वैज्ञानिक ड्रिलिंग प्रक्रिया का वीडियो।',
      latitude: -69.4072,
      longitude: 76.1958,
      elevationDepth: 74.2,
      dateCollected: new Date('2024-01-04'),
      publishedDate: new Date('2024-02-14'),
      fileFormat: 'MP4',
      fileSizeMb: 450.0,
      downloadUrl: '/media/drilling-sequence.mp4',
      fairCompliant: true,
      citationCount: 12,
      downloadCount: 2240,
      tags: ['Video', 'Drilling', 'Bharati', 'Glaciology', 'Field Operations'],
    },
  });

  // 6.7 Scientific Field Activity
  await prisma.dataset.create({
    data: {
      resourceType: ResourceType.ACTIVITY,
      title: 'Ny-Ålesund Kongsfjorden Tidewater Glacial Runoff Sampling Campaign',
      slug: 'kongsfjorden-glacial-runoff-activity',
      doi: '10.5065/ncpor.act.2024.03',
      archivalCode: 'NCPOR-ACT-2024/003',
      category: DatasetCategory.GLACIOLOGY,
      region: PolarRegion.ARCTIC,
      clearanceTier: ClearanceTier.TIER_2,
      status: DatasetStatus.PUBLISHED,
      dataDisclaimer: 'Sample content for demonstration',
      stationId: himadri.id,
      curatorId: curatorUser.id,
      technicalAbstract: 'Field hydrology campaign tracking Kronebreen and Kongsvegen glacier meltwater discharge plumes into Kongsfjorden using Zodiac boat transects, turbidity sensors, and isotope grab sampling.',
      publicSummary: 'Active scientific field operation monitoring seasonal freshwater runoff from retreating Arctic glaciers.',
      hindiSummary: 'कोंग्सफ्योर्डन में हिमनद पिघलने और मीठे पानी के बहाव का क्षेत्रीय अध्ययन।',
      latitude: 78.9236,
      longitude: 11.9286,
      elevationDepth: 0.0,
      dateCollected: new Date('2024-06-20'),
      publishedDate: new Date('2024-07-05'),
      fileFormat: 'CSV',
      fileSizeMb: 8.2,
      downloadUrl: '/data/samples/Kongsfjorden_Plumes.csv',
      fairCompliant: true,
      citationCount: 9,
      downloadCount: 164,
      tags: ['Field Activity', 'Himadri', 'Svalbard', 'Glacial Melt', 'Runoff'],
    },
  });

  // 7. RESOURCE CHUNKS FOR HYBRID SEARCH & ASK ANTHERXH (with pgvector embeddings)
  const chunks = [
    {
      resourceId: iceCoreDataset.id,
      index: 0,
      content: 'Larsemann Hills ice core IND-BH-2023-C04 was drilled during 43-ISEA to a total depth of 284.6 meters. It covers 8,400 cal yr BP with high-resolution continuous-flow isotope records (delta-18O and delta-D). Storage vault is located in NCPOR Goa at -20.4°C.',
      vector: generateDummyVector(101),
    },
    {
      resourceId: iceCoreDataset.id,
      index: 1,
      content: 'At horizon depth 74.2 meters (calibrated age 2,150 BP), an isotopic excursion of delta-18O reaches -34.8 per mil, accompanied by elevated methane (CH4) concentrations of 710 ppb, reflecting late Holocene climate variability.',
      vector: generateDummyVector(102),
    },
    {
      resourceId: iceCoreDataset.id,
      index: 2,
      content: 'Continuous flow cavity ring-down spectroscopy was performed on a Picarro L2130-i analyzer at the National Ice Core Laboratory in Goa, maintaining continuous calibration against VSMOW-SLAP standards.',
      vector: generateDummyVector(103),
    },
    {
      resourceId: ctdDataset.id,
      index: 0,
      content: 'IndARC is India\'s multi-sensor underwater observatory moored at 192 meters depth in Kongsfjorden, Svalbard. It records continuous ocean temperature, salinity, and current velocities to detect Atlantic water intrusions into the Arctic.',
      vector: generateDummyVector(201),
    },
  ];

  for (const c of chunks) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO "ResourceChunk" ("id", "resourceId", "chunkIndex", "content", "embedding", "createdAt")
       VALUES ($1, $2, $3, $4, $5::vector, NOW())
       ON CONFLICT ("id") DO UPDATE SET "content" = EXCLUDED."content", "embedding" = EXCLUDED."embedding"`,
      `chunk-${c.resourceId.slice(0, 8)}-${c.index}`,
      c.resourceId,
      c.index,
      c.content,
      c.vector
    );
  }
  console.log('✓ ResourceChunks with pgvector embeddings inserted');

  // 8. CONTENT ENGINE DRAFTS (Multi-platform AI Dissemination)
  await prisma.contentDraft.createMany({
    data: [
      {
        platform: ContentPlatform.TWITTER,
        status: ContentStatus.APPROVED,
        title: 'Larsemann Hills C04 Ice Core Milestone Tweet',
        content: '🧊 8,400 years of Earth’s climate sealed in ice! Indian scientists at #Bharati station recovered the 284.6m IND-BH-2023-C04 core. Continuous-flow isotopic records are now live on #AntherXH under Antarctic Treaty Art. III open access. Explore: ncpor.res.in/c04',
        language: 'en',
        tone: 'Excited & Authoritative',
        targetAudience: 'Science Enthusiasts & Twitter/X Public',
        sourceResourceId: iceCoreDataset.id,
        authorId: curatorUser.id,
        scheduledAt: new Date(Date.now() + 86400000), // Tomorrow
        comments: 'Approved by Dr. Sengupta for immediate dispatch on MoES official handle.',
        dataDisclaimer: 'Sample content for demonstration',
      },
      {
        platform: ContentPlatform.LINKEDIN,
        status: ContentStatus.IN_REVIEW,
        title: 'IndARC Fjord Mooring Decade of Arctic Science Article',
        content: 'Celebrating 10 years of India’s Arctic mooring IndARC in Kongsfjorden (78°59\'N). Operating uninterrupted at 192m depth, IndARC measures Atlantic water heat fluxes critical for predicting monsoonal teleconnections.\n\nDiscover open NetCDF-4 time series on the newly deployed AntherXH portal.',
        language: 'en',
        tone: 'Scholarly & Professional',
        targetAudience: 'Researchers, Policy Makers & Oceanographers',
        sourceResourceId: ctdDataset.id,
        authorId: curatorUser.id,
        comments: 'Pending review by Arctic Oceanography Lead before MoES LinkedIn publication.',
        dataDisclaimer: 'Sample content for demonstration',
      },
      {
        platform: ContentPlatform.INSTAGRAM,
        status: ContentStatus.DRAFT,
        title: 'R/V Vasily Golovnin Pack Ice Carousel Reel',
        content: 'Navigating through 1.8-meter pack ice in Prydz Bay aboard R/V Vasily Golovnin 🚢❄️. Slide through for raw field soundscapes and glaciologists prepping the Picarro CRDS laser lab.\n\n#Antarctica #NCPOR #PolarScience #Glaciology #43ISEA',
        language: 'en',
        tone: 'Cinematic & Immersive',
        targetAudience: 'Students & Visual Storytellers',
        sourceResourceId: iceCoreDataset.id,
        authorId: citizenUser.id,
        comments: 'Draft prepared with 4 photos from 43-ISEA archive.',
        dataDisclaimer: 'Sample content for demonstration',
      },
      {
        platform: ContentPlatform.BLOG,
        status: ContentStatus.PUBLISHED,
        title: 'Trapped in Crystalline Glass: 40,000 Years of Atmospheric Memory',
        content: 'Full long-form editorial covering the journey of Indian glaciologists deep into the Antarctic ice plateau, explaining how atmospheric bubbles become frozen clocks of past greenhouse atmospheres.',
        language: 'en',
        tone: 'Literary Editorial',
        targetAudience: 'General Public & Educators',
        sourceResourceId: iceCoreDataset.id,
        authorId: curatorUser.id,
        publishedSlug: 'trapped-in-crystalline-glass',
        comments: 'Published live to /media/trapped-in-crystalline-glass.',
        dataDisclaimer: 'Sample content for demonstration',
      },
      {
        platform: ContentPlatform.NEWSLETTER,
        status: ContentStatus.DRAFT,
        title: 'Polar Dispatch: Winter Freeze-Up across Maitri and Bharati',
        content: 'Dear Polar Community, As sunlight fades over the Larsemann Hills, telemetry from Bharati indicates temperatures touching -28.4°C with 34-knot southeasterlies...',
        language: 'en',
        tone: 'Warm & Informative',
        targetAudience: 'Subscribers & Global Cryosphere Network',
        authorId: curatorUser.id,
        comments: 'Bi-monthly institutional newsletter draft.',
        dataDisclaimer: 'Sample content for demonstration',
      },
    ],
  });

  // 9. MEDIA HUB DISPATCHES
  await prisma.mediaDispatch.create({
    data: {
      title: 'Trapped in Crystalline Glass: 40,000 Years of Atmospheric Memory',
      slug: 'trapped-in-crystalline-glass',
      excerpt: 'Glaciologists at India’s Bharati Station unlock millennia of greenhouse gases and cosmic dust trapped in East Antarctic ice cores.',
      contentMarkdown: `# Trapped in Crystalline Glass

In the blinding expanses of the **Larsemann Hills**, where temperatures plunge past -30°C and katabatic winds roar off the polar cap, an extraordinary archive lies beneath the surface.

> "Every meter of ice core we retrieve is a chapter of Earth's autobiography that hasn't been read for millennia."  
> — *Dr. Arvind Saxena, Lead Glaciologist (43-ISEA)*

### Continuous Flow Spectroscopy
Using state-of-the-art **Cavity Ring-Down Laser Spectroscopy (CRDS)**, researchers analyze continuous melt streams for stable oxygen isotopes ($\delta^{18}\text{O}$) and trace methane concentrations down to parts-per-billion precision.

These findings comply directly with **Article III of the Antarctic Treaty**, ensuring open international sharing of scientific discoveries.`,
      category: 'GLACIOLOGY',
      coverImageUrl: '/images/hero-expedition.jpg',
      authorName: 'Dr. Arvind Saxena & Kavita Nair',
      authorTitle: 'Chief Glaciologist & Science Correspondent',
      authorOrcid: '0000-0002-1825-0097',
      publishedAt: new Date('2024-02-18'),
      readingTimeMin: 7,
      isFeatured: true,
      viewsCount: 3840,
      tags: ['Ice Cores', 'Atmosphere', '43-ISEA', 'Bharati', 'Paleoclimate'],
      dataDisclaimer: 'Sample content for demonstration',
      expeditionId: exp43.id,
    },
  });

  // 10. SMART POLAR EDUCATION & CRYOSPHERE QUIZ
  const lesson = await prisma.educationLesson.create({
    data: {
      title: 'Ice Core Paleoclimatology: Reading the Trapped Atmosphere',
      slug: 'ice-core-paleoclimatology-trapped-atmosphere',
      track: 'SECONDARY_K12',
      moduleNumber: 1,
      summary: 'Learn how snow compresses into firn and glacial ice, trapping ancient air bubbles that reveal historical greenhouse gas concentrations.',
      contentMarkdown: `# Ice Core Paleoclimatology: Reading the Trapped Atmosphere

### 1. From Snowflake to Glacial Archive
When snow falls on the polar ice sheet, it does not melt. Subsequent snowfalls pile on top, slowly compacting the underlying layers:
- **Fresh Snow:** Density ~0.1 g/cm³
- **Firn Stage:** Density ~0.55 g/cm³ (granular snow)
- **Glacial Ice:** Density ~0.83–0.91 g/cm³ (pores pinch off, trapping atmospheric bubbles)

### 2. Isotopic Thermometry ($\delta^{18}\text{O}$)
Water molecules containing lighter oxygen ($^{16}\text{O}$) evaporate more easily and travel further toward the poles than heavier ($^{18}\text{O}$). By measuring the ratio $\delta^{18}\text{O}$, scientists directly reconstruct historical temperatures.`,
      simulationType: 'ice_core_co2_slider',
      estimatedMinutes: 15,
      orderIndex: 1,
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  const quiz = await prisma.cryosphereQuiz.create({
    data: {
      title: 'Interactive Polar Science & Cryosphere Comprehension Assessment',
      slug: 'polar-science-comprehension-quiz',
      description: 'Test your understanding of ice core isotopic ratios, Antarctic weather dynamics, and polar treaties to earn your official NCPOR Certificate of Polar Comprehension.',
      passingScorePercent: 75,
      dataDisclaimer: 'Sample content for demonstration',
    },
  });

  await prisma.quizQuestion.createMany({
    data: [
      {
        quizId: quiz.id,
        questionText: 'What parameter does the ratio of stable oxygen isotopes (δ18O) primarily reflect in Antarctic ice cores?',
        explanation: 'Higher δ18O values indicate warmer condensation temperatures, while lower values reflect colder polar atmospheric conditions.',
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
        explanation: 'The National Ice Core Laboratory vault in Vasco da Gama, Goa maintains a rigorous cold-chain baseline of -20°C (±0.5°C).',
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
        explanation: 'At the pore close-off depth (firn-ice transition horizon, typically 60–80m at ~830 kg/m³ bulk density), interconnected interstitial channels neck off into discrete hermetic air bubbles.',
        optionsJson: [
          'Immediately upon fresh snowfall during katabatic storms on the polar plateau',
          'At the pore close-off depth (firn-ice transition horizon, typically 60–80m at ~830 kg/m³ density)',
          'Only when basal melting occurs near the continental bedrock interface',
          'During continuous flow analysis (CFA) laser melting inside the laboratory instrumentation module',
        ],
        correctOptionIndex: 1,
        orderIndex: 5,
      },
    ],
  });

  // 11. GOA CRYO-VAULT SENSOR LOG
  await prisma.cryoVaultSensorLog.create({
    data: {
      vaultBay: 'Bay-04 Goa Cold Storage Facility',
      temperatureCelsius: -20.4,
      humidityPercent: 32.1,
      compressorStatus: 'ONLINE_100%',
      powerSource: 'Grid + Solar Hybrid Backup',
      intactCoreMeters: 4821.9,
      isSimulated: true,
      disclaimerNote: 'Simulated demo data',
    },
  });

  // 12. TREATY AUDIT ENTRY
  await prisma.treatyAuditEntry.create({
    data: {
      actorId: curatorUser.id,
      actionType: 'DATASET_PUBLISHED',
      targetEntity: 'Dataset',
      targetEntityId: iceCoreDataset.id,
      sha256Seal: 'sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      disclaimerNote: 'Sample content for demonstration',
      detailsJson: {
        treatyMandate: 'Antarctic Treaty 1959 Art. III §1(c)',
        datasetTitle: iceCoreDataset.title,
        doi: iceCoreDataset.doi,
        curator: curatorUser.name,
      },
    },
  });

  console.log('--- Database Seeding Completed Successfully! ---');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
