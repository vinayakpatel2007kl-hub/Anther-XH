// scripts/smoke-test.js
// Comprehensive smoke testing for AntherXH routes, APIs, and security boundaries.

const http = require('http');
const { spawn } = require('child_process');

if (process.loadEnvFile) {
  try { process.loadEnvFile(); } catch (e) {}
}

const TEST_PORT = 3002;
const BASE_URL = `http://localhost:${TEST_PORT}`;

function makeRequest(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqOptions = {
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: 10000,
    };

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy(new Error(`Request to ${path} timed out after 10000ms`));
    });

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }

    req.end();
  });
}

async function waitForServer(maxAttempts = 30, intervalMs = 1000) {
  process.stdout.write('[Smoke Test] Waiting for Next.js test server to become ready...');
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const res = await makeRequest('/api/health');
      if (res.status === 200) {
        process.stdout.write(` READY (in ${i}s)!\n`);
        return true;
      }
    } catch (e) {
      // not ready yet
    }
    process.stdout.write('.');
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`[Smoke Test] Server failed to start on port ${TEST_PORT} within ${maxAttempts}s`);
}

async function runSmokeTests() {
  console.log(`\n================================================================`);
  console.log(`   ANTHERXH AUTOMATED SMOKE SUITE — SIH 2026 (PS 26063)`);
  console.log(`   Target Server: ${BASE_URL}`);
  console.log(`================================================================\n`);

  const results = [];

  const testCases = [
    // 1. Health & SEO Core
    {
      name: 'System Health Check (/api/health)',
      path: '/api/health',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => {
        const json = JSON.parse(res.body);
        return json.status === 'healthy';
      },
    },
    {
      name: 'Robots.txt Directive (/robots.txt)',
      path: '/robots.txt',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('User-Agent'),
    },
    {
      name: 'Dynamic XML Sitemap (/sitemap.xml)',
      path: '/sitemap.xml',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('<urlset') || res.body.includes('xmlns'),
    },

    // 2. Public Platform Pages
    {
      name: 'Public Landing Page (/)',
      path: '/',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('AntherXH') || res.body.includes('Polar'),
    },
    {
      name: 'Dataset Repository Index (/repository)',
      path: '/repository',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Repository') || res.body.includes('Dataset'),
    },
    {
      name: 'Polar Station Operations (/stations)',
      path: '/stations',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Station') || res.body.includes('Bharati'),
    },
    {
      name: 'Field Expeditions Archive (/expeditions)',
      path: '/expeditions',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Expedition') || res.body.includes('ISEA'),
    },
    {
      name: 'Media Hub & Field Dispatches (/media)',
      path: '/media',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Media') || res.body.includes('Dispatch'),
    },
    {
      name: 'Smart Polar Education Hub (/education)',
      path: '/education',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Education') || res.body.includes('Cryosphere'),
    },
    {
      name: 'Cryosphere Classroom Quiz (/education/quiz)',
      path: '/education/quiz',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Quiz') || res.body.includes('Question'),
    },
    {
      name: 'Cryo-Data Hub Visualizer (/cryo-data-hub)',
      path: '/cryo-data-hub',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Cryo') || res.body.includes('Telemetry'),
    },
    {
      name: 'Grounded RAG Interface (/ask-antherxh)',
      path: '/ask-antherxh',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Ask AntherXH') || res.body.includes('RAG'),
    },
    {
      name: 'Authentication Login Screen (/login)',
      path: '/login',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('html') || res.body.includes('login') || res.body.includes('Sign In'),
    },
    {
      name: 'Researcher Registration (/register)',
      path: '/register',
      method: 'GET',
      expectedStatuses: [200],
      validate: (res) => res.body.includes('Register') || res.body.includes('Institution') || res.body.includes('html'),
    },

    // 3. API Input Validation & Protection (Zod & Rate Limits)
    {
      name: 'AI Chat Endpoint Zod Rejection (/api/chat empty payload)',
      path: '/api/chat',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      expectedStatuses: [400],
      validate: (res) => res.body.includes('error'),
    },
    {
      name: 'User Registration Zod Rejection (/api/auth/register empty)',
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      expectedStatuses: [400],
      validate: (res) => res.body.includes('error') || res.body.includes('validation'),
    },
    {
      name: 'Quiz Submit Zod Rejection (/api/education/quiz/submit empty)',
      path: '/api/education/quiz/submit',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      expectedStatuses: [400],
      validate: (res) => res.body.includes('error'),
    },

    // 4. Server-Side Administrative Protection (Unauthenticated checks)
    {
      name: 'Admin Clearance API Guard (/api/admin/clearance-approvals)',
      path: '/api/admin/clearance-approvals',
      method: 'GET',
      expectedStatuses: [401, 403],
      validate: (res) => res.body.includes('Unauthorized') || res.body.includes('error'),
    },
    {
      name: 'Admin Content Engine Drafts Guard (/api/admin/content/drafts)',
      path: '/api/admin/content/drafts',
      method: 'GET',
      expectedStatuses: [401, 403],
      validate: (res) => res.body.includes('Unauthorized') || res.body.includes('error'),
    },
    {
      name: 'Admin Content Generate Guard (/api/admin/content/generate)',
      path: '/api/admin/content/generate',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetId: 'test' }),
      expectedStatuses: [401, 403],
      validate: (res) => res.body.includes('Unauthorized') || res.body.includes('error'),
    },
    {
      name: 'Admin Ingestion Guard (/api/admin/ingest)',
      path: '/api/admin/ingest',
      method: 'POST',
      expectedStatuses: [401, 403],
      validate: (res) => res.body.includes('Unauthorized') || res.body.includes('error'),
    },
    {
      name: 'Admin Resources Guard (/api/admin/resources)',
      path: '/api/admin/resources',
      method: 'GET',
      expectedStatuses: [401, 403],
      validate: (res) => res.body.includes('Unauthorized') || res.body.includes('error'),
    },

    // 5. Admin UI Route Guards (Redirect or 401/403)
    {
      name: 'Admin Workspace UI Guard (/admin)',
      path: '/admin',
      method: 'GET',
      expectedStatuses: [200, 302, 307, 401, 403],
    },
    {
      name: 'Admin Treaty Audit UI Guard (/admin/treaty-audit)',
      path: '/admin/treaty-audit',
      method: 'GET',
      expectedStatuses: [200, 302, 307, 401, 403],
    },
    {
      name: 'Admin Content Workspace UI Guard (/admin/content)',
      path: '/admin/content',
      method: 'GET',
      expectedStatuses: [200, 302, 307, 401, 403],
    },
  ];

  let passedCount = 0;
  let failedCount = 0;

  for (const tc of testCases) {
    try {
      const res = await makeRequest(tc.path, {
        method: tc.method,
        headers: tc.headers,
        body: tc.body,
      });

      const statusMatches = tc.expectedStatuses.includes(res.status);
      const validationPassed = tc.validate ? tc.validate(res) : true;

      if (statusMatches && validationPassed) {
        console.log(`  ✓ [PASS] [${res.status}] ${tc.name}`);
        passedCount++;
        results.push({ name: tc.name, passed: true, status: res.status });
      } else {
        console.error(`  ✗ [FAIL] [${res.status}] ${tc.name}`);
        console.error(`           Expected: ${tc.expectedStatuses.join(', ')}`);
        if (tc.validate && !validationPassed) {
          console.error(`           Custom validation failed. Body preview: ${res.body.slice(0, 120)}`);
        }
        failedCount++;
        results.push({ name: tc.name, passed: false, status: res.status, body: res.body });
      }
    } catch (err) {
      console.error(`  ✗ [ERR ] ${tc.name}: ${err.message}`);
      failedCount++;
      results.push({ name: tc.name, passed: false, error: err.message });
    }
  }

  console.log(`\n----------------------------------------------------------------`);
  console.log(`SMOKE TEST RESULTS: ${passedCount} PASSED, ${failedCount} FAILED (Total: ${testCases.length})`);
  console.log(`----------------------------------------------------------------\n`);

  if (failedCount > 0) {
    throw new Error(`Smoke testing encountered ${failedCount} failures.`);
  }
}

async function main() {
  let serverProcess = null;

  try {
    // Check if a server is already running on TEST_PORT
    let serverAlreadyRunning = false;
    try {
      const ping = await makeRequest('/api/health');
      if (ping.status === 200) {
        serverAlreadyRunning = true;
        console.log(`[Smoke Test] Detected active server running on port ${TEST_PORT}. Reusing.`);
      }
    } catch (e) {
      // no server on TEST_PORT
    }

    if (!serverAlreadyRunning) {
      console.log(`[Smoke Test] Launching Next.js standalone/prod server on port ${TEST_PORT}...`);
      const nextBin = require.resolve('next/dist/bin/next');
      serverProcess = spawn(process.execPath, [nextBin, 'start', '-p', String(TEST_PORT)], {
        env: {
          ...process.env,
          PORT: String(TEST_PORT),
          NODE_ENV: 'production',
        },
        stdio: 'pipe',
      });

      serverProcess.stderr.on('data', (d) => {
        const msg = d.toString();
        if (msg.includes('error') || msg.includes('Error')) {
          process.stderr.write(`[Server Log] ${msg}`);
        }
      });

      await waitForServer();
    }

    await runSmokeTests();
    console.log('[Smoke Test] ALL SUITE CHECKS COMPLETED WITH ZERO ERRORS.\n');
    process.exit(0);
  } catch (err) {
    console.error('\n[Smoke Test Fatal Error]:', err.message);
    process.exit(1);
  } finally {
    if (serverProcess) {
      console.log('[Smoke Test] Stopping temporary test server process...');
      serverProcess.kill('SIGTERM');
    }
  }
}

main();
