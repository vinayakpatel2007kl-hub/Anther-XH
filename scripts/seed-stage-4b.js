const { PrismaClient, PolarRegion, SatelliteUplinkType, UplinkHealth } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedStage4B() {
  console.log('--- Seeding Stage 4B Data: Education, Expeditions, Stations & Telemetry ---');

  // 1. STATIONS
  console.log('Upserting Polar Stations...');
  const stationsData = [
    {
      name: 'Bharati Station',
      slug: 'bharati-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -69.4072,
      longitude: 76.1958,
      elevationMeters: 35.0,
      establishedYear: 2012,
      description: 'India’s third permanent Antarctic research facility located on promontory #3 of the Larsemann Hills, East Antarctica. Features state-of-the-art atmospheric, glaciological, and clean-air research laboratories.',
      dataDisclaimer: 'Simulated demo data',
      isOperational: true,
    },
    {
      name: 'Maitri Station',
      slug: 'maitri-station',
      region: PolarRegion.ANTARCTICA,
      latitude: -70.7667,
      longitude: 11.7333,
      elevationMeters: 117.0,
      establishedYear: 1989,
      description: 'India’s second permanent inland station situated on the rocky permafrost oasis of Schirmacher, Queen Maud Land. Houses geomagnetic pulsation sensors, permafrost boreholes, and biological laboratories.',
      dataDisclaimer: 'Simulated demo data',
      isOperational: true,
    },
    {
      name: 'Himadri Station',
      slug: 'himadri-station',
      region: PolarRegion.ARCTIC,
      latitude: 78.9236,
      longitude: 11.9286,
      elevationMeters: 20.0,
      establishedYear: 2008,
      description: 'India’s permanent Arctic research base located at the international Arctic research village of Ny-Ålesund, Spitsbergen, Svalbard. Coordinates atmospheric aerosol, glacier mass balance, and fjord ecology studies.',
      dataDisclaimer: 'Simulated demo data',
      isOperational: true,
    },
    {
      name: 'IndARC Submerged Mooring',
      slug: 'indarc-mooring',
      region: PolarRegion.ARCTIC,
      latitude: 78.9833,
      longitude: 11.85,
      elevationMeters: -192.0,
      establishedYear: 2014,
      description: 'India’s multi-sensor underwater observatory moored at 192m depth in Kongsfjorden fjord to capture Atlantic water inflow, halocline shifts, and Arctic sea-ice interactions.',
      dataDisclaimer: 'Simulated demo data',
      isOperational: true,
    },
    {
      name: 'Himansh High-Altitude Research Station',
      slug: 'himansh-station',
      region: PolarRegion.HIMALAYAS,
      latitude: 32.4042,
      longitude: 77.6111,
      elevationMeters: 4050.0,
      establishedYear: 2016,
      description: 'India’s high-altitude glaciological station in the Chandra Basin (Spiti, Himachal Pradesh) studying Himalayan glacier velocity, cryoconite microbial ecology, and seasonal snow melt hydrology.',
      dataDisclaimer: 'Simulated demo data',
      isOperational: true,
    },
  ];

  const stations = {};
  for (const st of stationsData) {
    const record = await prisma.polarStation.upsert({
      where: { slug: st.slug },
      update: st,
      create: st,
    });
    stations[st.slug] = record;
  }
  console.log(`✓ 5 Polar Stations configured.`);

  // 2. TELEMETRY READINGS (Hourly timeseries with Sea-Ice and Temperature)
  console.log('Generating Telemetry Readings with historical timeseries...');
  // Clear old telemetry to avoid duplicates
  await prisma.telemetryReading.deleteMany({});

  const now = Date.now();
  const telemetryInserts = [];

  // For each station, generate 8 timeseries readings over the last 24 hours
  for (const [slug, st] of Object.entries(stations)) {
    const baseTemp =
      slug === 'bharati-station' ? -28.4 :
      slug === 'maitri-station' ? -19.2 :
      slug === 'himadri-station' ? -4.2 :
      slug === 'indarc-mooring' ? -1.8 : -8.5; // Himansh

    const baseSeaIce =
      slug === 'bharati-station' ? 18.4 :
      slug === 'maitri-station' ? 19.1 :
      slug === 'himadri-station' ? 4.8 :
      slug === 'indarc-mooring' ? 3.9 : null;

    for (let i = 0; i < 8; i++) {
      const timeOffsetHours = (7 - i) * 3; // 21h ago, 18h ago, ..., now
      const readingTime = new Date(now - timeOffsetHours * 3600 * 1000);
      const tempVariance = Math.sin(i * 0.8) * 1.8;
      const windVariance = Math.cos(i * 0.9) * 4.0;

      telemetryInserts.push({
        stationId: st.id,
        timestamp: readingTime,
        temperatureCelsius: Number((baseTemp + tempVariance).toFixed(1)),
        windSpeedKnots: Math.max(0, Number((24.0 + windVariance).toFixed(1))),
        windDirection: slug === 'indarc-mooring' ? 'Submerged' : 'SE',
        relativeHumidity: Number((65.0 + Math.sin(i) * 8).toFixed(1)),
        pressureHpa: Number((984.0 + Math.cos(i) * 3).toFixed(1)),
        solarRadiationWm2: slug === 'indarc-mooring' ? 0 : Math.max(0, Number((120 + Math.sin(i * 0.7) * 45).toFixed(1))),
        uplinkPipe: slug === 'himadri-station' ? SatelliteUplinkType.INMARSAT_FLEET : SatelliteUplinkType.INSAT_4CR,
        uplinkHealth: UplinkHealth.NOMINAL,
        isSimulated: true,
        disclaimerNote: 'Simulated demo data',
        rawTelemetryJson: {
          sensorNode: `NCPOR-${slug.toUpperCase()}-NODE01`,
          seaIceExtentKm2: baseSeaIce ? Number((baseSeaIce + Math.sin(i * 0.5) * 0.6).toFixed(2)) : null,
          frequencyMhz: 433.92,
          batteryVoltageV: 14.2,
          sensorHealth: 'OPTIMAL_CALIBRATED',
        },
      });
    }
  }

  await prisma.telemetryReading.createMany({ data: telemetryInserts });
  console.log(`✓ ${telemetryInserts.length} Telemetry Readings inserted with timeseries.`);

  // 3. EXPEDITIONS
  console.log('Upserting Expeditions across all 4 regions...');
  const expeditionsData = [
    {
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
        { lat: -55.0, lon: 50.0, name: 'Furious Fifties CTD-04' },
        { lat: -65.5, lon: 68.0, name: 'Prydz Bay Pack Ice Entry' },
        { lat: -69.4072, lon: 76.1958, name: 'Bharati Station Anchorage' },
      ],
      summary: 'Completed deep drilling at Larsemann Hills promontory C04 (284.6m continuous core) and deployed atmospheric aerosol spectrometer array.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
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
    {
      code: 'INDARC-10',
      title: '10th Arctic Kongsfjorden Mooring Servicing Expedition',
      season: '2023–2024',
      region: PolarRegion.ARCTIC,
      leadScientist: 'Dr. K. P. Krishnan',
      leadOrcid: '0000-0002-3391-4402',
      vesselName: 'R/V Lance / Teisten',
      departurePort: 'Longyearbyen, Svalbard',
      arrivalPort: 'Ny-Ålesund, Kongsfjorden',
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
      summary: 'Acoustic release recovery and redeployment of the 192m deep IndARC sensor array, retrieving 12 months of uninterrupted high-latitude CTD telemetry.',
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
      summary: 'Hydrographic section across Subtropical Front, Subantarctic Front, and Antarctic Polar Front measuring biogenic silica export and carbon sink flux.',
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      code: 'HIMANSH-24',
      title: 'Himalayan Chandra Basin Glaciological Field Traverse',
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
        { lat: 32.2396, lon: 77.1887, name: 'Manali Staging' },
        { lat: 32.3667, lon: 77.2333, name: 'Atal Tunnel North Portal' },
        { lat: 32.4042, lon: 77.6111, name: 'Himansh Station (4,050m)' },
        { lat: 32.4250, lon: 77.6400, name: 'Sutri Dhaka Glacier Accumulation Zone' },
      ],
      summary: 'Comprehensive seasonal mass balance assessment, DGPS ice velocity profiling, and supraglacial stream discharge monitoring in the Western Himalaya.',
      dataDisclaimer: 'Sample content for demonstration',
    },
  ];

  for (const exp of expeditionsData) {
    await prisma.expedition.upsert({
      where: { code: exp.code },
      update: exp,
      create: exp,
    });
  }
  console.log(`✓ 5 Expeditions configured.`);

  // 4. QUIZ & 5 QUESTIONS
  console.log('Ensuring 5-question Polar Quiz...');
  let quiz = await prisma.cryosphereQuiz.findUnique({
    where: { slug: 'polar-science-comprehension-quiz' },
  });

  if (!quiz) {
    quiz = await prisma.cryosphereQuiz.create({
      data: {
        title: 'Interactive Polar Science & Cryosphere Comprehension Assessment',
        slug: 'polar-science-comprehension-quiz',
        description: 'Test your understanding of ice core isotopic ratios, Antarctic weather dynamics, and polar treaties to earn your official NCPOR Certificate of Polar Comprehension.',
        passingScorePercent: 75,
        dataDisclaimer: 'Sample content for demonstration',
      },
    });
  }

  // Clear existing questions and insert all 5 cleanly
  await prisma.quizQuestion.deleteMany({ where: { quizId: quiz.id } });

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
  console.log(`✓ 5 Quiz Questions configured.`);

  // 5. EDUCATION LESSONS
  console.log('Upserting Education Lessons...');
  const lessonsData = [
    {
      title: 'Ice Core Paleoclimatology: Reading the Trapped Atmosphere',
      slug: 'ice-core-paleoclimatology-trapped-atmosphere',
      track: 'SECONDARY_K12',
      moduleNumber: 1,
      summary: 'Learn how snow compresses into firn and glacial ice, trapping ancient air bubbles that reveal historical greenhouse gas concentrations.',
      contentMarkdown: `# Ice Core Paleoclimatology: Reading the Trapped Atmosphere

### 1. The Sintering Process & Pore Close-Off
When snow falls on the polar ice sheet, it does not melt. Subsequent snowfalls pile on top, slowly compacting the underlying layers:
- **Fresh Snow:** Density ~0.1 g/cm³
- **Firn Stage:** Density ~0.55 g/cm³ (granular snow)
- **Glacial Ice:** Density ~0.83–0.91 g/cm³ (pores pinch off, trapping atmospheric bubbles)

### 2. Isotopic Thermometry (δ¹⁸O)
Water molecules containing lighter oxygen (¹⁶O) evaporate more easily and travel further toward the poles than heavier (¹⁸O). By measuring the ratio δ¹⁸O, scientists directly reconstruct historical temperatures.`,
      simulationType: 'ice_core_co2_slider',
      estimatedMinutes: 15,
      orderIndex: 1,
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Arctic Fjord Oceanography: IndARC & Atlantic Water Influx',
      slug: 'arctic-kongsfjorden-marine-dynamics',
      track: 'UNDERGRADUATE',
      moduleNumber: 2,
      summary: 'Investigate how warm Atlantic water pulses enter high-Arctic fjords and govern rapid glacier retreat using 10 years of IndARC underwater mooring telemetry.',
      contentMarkdown: `# Arctic Fjord Oceanography: IndARC & Atlantic Water Influx

### 1. The Kongsfjorden Natural Laboratory
Kongsfjorden in Spitsbergen serves as a border zone between cold Arctic waters and warm North Atlantic currents. India's IndARC mooring at 192m depth continuously records temperature, salinity, and current velocities.

### 2. Halocline Stratification & Heat Flux
The interplay between low-salinity glacial meltwater at the surface and dense saline Atlantic water below dictates seasonal sea ice formation and glacier calving rates.`,
      simulationType: 'salinity_thermocline_profiler',
      estimatedMinutes: 20,
      orderIndex: 2,
      dataDisclaimer: 'Sample content for demonstration',
    },
    {
      title: 'Himalayan Cryosphere: Glacial Mass Balance in the Chandra Basin',
      slug: 'himalayan-glacier-mass-balance',
      track: 'PUBLIC',
      moduleNumber: 3,
      summary: 'Discover how Indian scientists at Himansh Station measure the third pole: tracking glacier velocity, ablation stakes, and snowmelt hydrology in the Spiti valley.',
      contentMarkdown: `# Himalayan Cryosphere: Glacial Mass Balance

### 1. The Third Pole Water Tower
The glaciers of the Hindu Kush-Himalaya feed major river systems supporting over 1.3 billion people. Seasonal equilibrium line altitude (ELA) shifts reflect regional warming.

### 2. DGPS Surface Ice Velocity
Using differential GPS and automatic weather stations, glaciologists measure centimeter-scale glacier movements across the Sutri Dhaka and Batal ice bodies.`,
      simulationType: 'glacier_melt_calculator',
      estimatedMinutes: 12,
      orderIndex: 3,
      dataDisclaimer: 'Sample content for demonstration',
    },
  ];

  for (const l of lessonsData) {
    await prisma.educationLesson.upsert({
      where: { slug: l.slug },
      update: l,
      create: l,
    });
  }
  console.log(`✓ 3 Educational Lessons configured.`);

  // 6. POLAR GLOSSARY TERMS
  console.log('Seeding Polar Glossary Terms...');
  const glossaryTerms = [
    {
      term: 'δ¹⁸O (Delta-18 Oxygen)',
      slug: 'delta-18-oxygen',
      category: 'Paleoclimatology',
      definition: 'A measure of the ratio of stable isotopes oxygen-18 (¹⁸O) and oxygen-16 (¹⁶O) in water and ice, expressed in parts per thousand (‰) relative to Vienna Standard Mean Ocean Water (VSMOW). Serves as a primary proxy for historical atmospheric temperature.',
      formulaSymbol: 'δ¹⁸O',
      datasetSlug: 'larsemann-hills-ind-bh-2023-c04',
      orderIndex: 1,
    },
    {
      term: 'Pore Close-Off (Lock-In Horizon)',
      slug: 'pore-close-off-horizon',
      category: 'Cryosphere',
      definition: 'The depth within an ice sheet (typically 60–80 m) where firn reaches a critical density of ~830 kg/m³, causing open interstitial air channels to seal off into isolated hermetic bubbles.',
      formulaSymbol: 'ρ ≈ 830 kg/m³',
      datasetSlug: 'larsemann-hills-ind-bh-2023-c04',
      orderIndex: 2,
    },
    {
      term: 'Cavity Ring-Down Spectroscopy (CRDS)',
      slug: 'cavity-ring-down-spectroscopy',
      category: 'Paleoclimatology',
      definition: 'A highly sensitive optical absorption spectroscopy technique measuring the decay rate of light trapped in an optical cavity, used to determine trace gas and isotopic ratios with parts-per-billion precision.',
      formulaSymbol: 'Picarro CRDS',
      datasetSlug: 'larsemann-hills-ind-bh-2023-c04',
      orderIndex: 3,
    },
    {
      term: 'Katabatic Winds',
      slug: 'katabatic-winds',
      category: 'Atmosphere',
      definition: 'Gravity-driven drainage winds that carry high-density cold air downslope from the high Antarctic ice sheet interior toward coastal stations like Bharati and Maitri, often exceeding storm velocities (>50 knots).',
      formulaSymbol: 'v > 30 kts',
      datasetSlug: 'bharati-aerosol-meteorology-report-2024',
      orderIndex: 4,
    },
    {
      term: 'Halocline',
      slug: 'halocline',
      category: 'Oceanography',
      definition: 'A vertical zone in the oceanic water column in which salinity changes rapidly with depth, separating fresher polar surface water from denser underlying saline Atlantic currents.',
      formulaSymbol: 'ΔS/Δz',
      datasetSlug: 'indarc-kongsfjorden-ctd-time-series',
      orderIndex: 5,
    },
    {
      term: 'Antarctic Treaty Article III',
      slug: 'antarctic-treaty-article-iii',
      category: 'Treaty & Policy',
      definition: 'The fundamental international treaty article signed in 1959 requiring that scientific observations and results from Antarctica shall be freely exchanged and made openly available to the global scientific community.',
      formulaSymbol: 'Art. III §1(c)',
      datasetSlug: 'larsemann-hills-ind-bh-2023-c04',
      orderIndex: 6,
    },
    {
      term: 'Tephra Horizon',
      slug: 'tephra-horizon',
      category: 'Paleoclimatology',
      definition: 'A distinct volcanic ash or sulfate aerosol layer preserved within ice core stratigraphy that serves as an absolute chronological tie-point across hemispheric ice cores (e.g., Kuwae 1453 CE, Samalas 1257 CE).',
      formulaSymbol: 'SO₄²⁻ Peak',
      datasetSlug: 'larsemann-hills-ind-bh-2023-c04',
      orderIndex: 7,
    },
    {
      term: 'Cryoconite',
      slug: 'cryoconite',
      category: 'Cryosphere',
      definition: 'Airborne dust composed of rock particles, soot, and microbes deposited on snow or ice, which lowers albedo and melts cylindrical water-filled holes harboring unique extremophilic communities.',
      formulaSymbol: 'Albedo α ↓',
      datasetSlug: 'continuous-flow-analysis-queen-maud-land',
      orderIndex: 8,
    },
  ];

  for (const t of glossaryTerms) {
    await prisma.polarGlossaryTerm.upsert({
      where: { slug: t.slug },
      update: t,
      create: t,
    });
  }
  console.log(`✓ ${glossaryTerms.length} Polar Glossary Terms configured.`);

  // 7. TEACHER RESOURCES
  console.log('Seeding Teacher Resources...');
  const teacherResources = [
    {
      title: 'CBSE Class XII Environmental Geosciences: Ice Core Paleoclimate Practicum',
      curriculumCode: 'CBSE-XII-GEO-04',
      gradeLevel: 'Grade 11–12',
      resourceType: 'Practicum Lab Sheet',
      fileFormat: 'PDF',
      fileSizeMb: 3.2,
      downloadUrl: '/data/samples/CBSE_Ice_Core_Practicum.pdf',
      description: 'Standardized laboratory exercise guiding students through Dansgaard temperature equations, calculating historical δ¹⁸O isotopic shifts, and plotting Holocene atmospheric CO₂ baselines.',
    },
    {
      title: 'ICSE Earth Systems Module: Arctic Oceanography & Fjord Dynamics',
      curriculumCode: 'ICSE-ENV-10-A',
      gradeLevel: 'Secondary',
      resourceType: 'Lesson Plan',
      fileFormat: 'PDF',
      fileSizeMb: 2.8,
      downloadUrl: '/data/samples/ICSE_Arctic_Fjords_Lesson.pdf',
      description: 'Comprehensive 45-minute lesson structure examining India’s IndARC mooring in Kongsfjorden, halocline stratification, and polar-monsoon atmospheric teleconnections.',
    },
    {
      title: 'Undergraduate Glaciology Data Lab: Picarro CRDS Continuous Flow Calibration',
      curriculumCode: 'WCRP-POLAR-UG',
      gradeLevel: 'Undergraduate',
      resourceType: 'Data Exercise',
      fileFormat: 'CSV + NetCDF',
      fileSizeMb: 14.5,
      downloadUrl: '/data/samples/CRDS_Calibration_Exercise.zip',
      description: 'Hands-on dataset analysis exercise using raw spectroscopic readings from the NCPOR National Ice Core Vault in Goa, comparing VSMOW-SLAP standards against borehole strata.',
    },
    {
      title: 'NCPOR Polar Science Outreach Slide Deck for Educators',
      curriculumCode: 'MOES-OUTREACH-2024',
      gradeLevel: 'All Levels',
      resourceType: 'Presentation Deck',
      fileFormat: 'PDF',
      fileSizeMb: 18.2,
      downloadUrl: '/data/samples/NCPOR_Polar_Outreach_Slides.pdf',
      description: 'High-resolution illustrated slide deck featuring Bharati and Maitri station architecture, polar logistics aboard icebreakers, and Antarctic Treaty environmental protocols.',
    },
  ];

  await prisma.teacherResource.deleteMany({});
  await prisma.teacherResource.createMany({ data: teacherResources });
  console.log(`✓ ${teacherResources.length} Teacher Resources configured.`);

  console.log('--- Stage 4B Database Seeding Complete! ---');
}

seedStage4B()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
