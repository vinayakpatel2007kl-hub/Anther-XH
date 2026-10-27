// scripts/probe-pages.js
const http = require('http');

const endpoints = [
  { path: '/expeditions', label: 'Expeditions Map Page' },
  { path: '/register', label: 'Researcher Registration Portal' },
  { path: '/admin/clearance-approvals', label: 'Clearance Approvals (Auth guarded)' },
  { path: '/admin/treaty-audit', label: 'Treaty Audit Ledger (Auth guarded)' },
  { path: '/cryo-data-hub', label: 'Cryosphere Data Hub' },
  { path: '/repository/continuous-flow-analysis-queen-maud-land', label: 'Tier 3 Resource Page' },
  { path: '/repository/himadri-permafrost-active-layer-borehole', label: 'Tier 1 Public Resource Page' },
  { path: '/api/admin/clearance-approvals', label: 'Clearance Approvals API' },
];

async function probeUrl(item) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:3000${item.path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          path: item.path,
          label: item.label,
          statusCode: res.statusCode,
          length: data.length,
          redirect: res.headers.location || null
        });
      });
    });
    req.on('error', (e) => {
      resolve({ path: item.path, label: item.label, error: e.message });
    });
  });
}

async function main() {
  console.log('Probing running dev server endpoints at http://localhost:3000...\n');
  for (const ep of endpoints) {
    const result = await probeUrl(ep);
    if (result.error) {
      console.error(`  ✗ ${ep.label} (${ep.path}): Error - ${result.error}`);
    } else if (result.statusCode === 200) {
      console.log(`  ✓ ${ep.label} (${ep.path}): HTTP 200 OK (${result.length} bytes)`);
    } else if (result.statusCode === 307 || result.statusCode === 302) {
      console.log(`  ✓ ${ep.label} (${ep.path}): HTTP ${result.statusCode} Redirect -> ${result.redirect} (Guarded)`);
    } else {
      console.log(`  ? ${ep.label} (${ep.path}): HTTP ${result.statusCode}`);
    }
  }
}

main();
