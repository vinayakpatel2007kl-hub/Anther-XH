// scripts/test-e2e-endpoints.js
const http = require('http');

async function testEndpoint(path, options = {}) {
  return new Promise((resolve) => {
    const req = http.request(
      {
        host: 'localhost',
        port: 3000,
        path,
        method: options.method || 'GET',
        headers: options.headers || {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          });
        });
      }
    );
    req.on('error', (err) => {
      resolve({ error: err.message });
    });
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function run() {
  console.log('--- Verifying Stage 4B Endpoints ---');

  // 1. Education Hub
  const eduRes = await testEndpoint('/education');
  console.log('/education status:', eduRes.statusCode);
  const hasGlossary = eduRes.body.includes('Polar Glossary') || eduRes.body.includes('firn');
  const hasTeacherResources = eduRes.body.includes('Teacher Resources') || eduRes.body.includes('Curriculum');
  console.log('  -> Polar Glossary present:', hasGlossary);
  console.log('  -> Teacher Resources present:', hasTeacherResources);

  // 2. Lesson Detail with slider
  const lessonRes = await testEndpoint('/education/lessons/ice-core-paleoclimatology-trapped-atmosphere');
  console.log('/education/lessons/[slug] status:', lessonRes.statusCode);
  const hasSlider = lessonRes.body.includes('Interactive Paleoclimate Simulation Laboratory') || lessonRes.body.includes('Dansgaard');
  console.log('  -> Paleoclimate simulation lab present:', hasSlider);

  // 3. Quiz Page
  const quizRes = await testEndpoint('/education/quiz');
  console.log('/education/quiz status:', quizRes.statusCode);
  const hasQuiz = quizRes.body.includes('Cryosphere Science & Ice Core Analysis') || quizRes.body.includes('Question 1');
  console.log('  -> Quiz content present:', hasQuiz);

  // 4. Expeditions
  const expRes = await testEndpoint('/expeditions');
  console.log('/expeditions status:', expRes.statusCode);
  const hasExpeditions = expRes.body.includes('43-ISEA') || expRes.body.includes('Indian Polar & Southern Ocean Field Campaigns');
  console.log('  -> Expeditions content present:', hasExpeditions);

  // 5. Stations
  const stationRes = await testEndpoint('/stations');
  console.log('/stations status:', stationRes.statusCode);
  const hasStationBadge = stationRes.body.includes('Simulated demo data');
  const hasBharati = stationRes.body.includes('Bharati Station') || stationRes.body.includes('Maitri');
  console.log('  -> Simulated demo data badge present:', hasStationBadge);
  console.log('  -> Stations present:', hasBharati);

  // 6. Individual Station
  const singleStationRes = await testEndpoint('/stations/bharati-station');
  console.log('/stations/bharati-station status:', singleStationRes.statusCode);

  // 7. Auth callback redirect check on /admin/ingest
  const adminRes = await testEndpoint('/admin/ingest');
  console.log('/admin/ingest unauthenticated status:', adminRes.statusCode);
  console.log('  -> Location header:', adminRes.headers.location);
  const redirectsToLogin = adminRes.headers.location && adminRes.headers.location.includes('/login') && adminRes.headers.location.includes('callbackUrl');
  console.log('  -> Redirects to login with callbackUrl:', Boolean(redirectsToLogin));

  console.log('--- Verification Complete ---');
}

run();
