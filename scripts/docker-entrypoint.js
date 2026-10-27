// scripts/docker-entrypoint.js
// Automatic database readiness, schema application, demo seed, and server launch
const { execSync, spawn } = require('child_process');
const net = require('net');

function parseDatabaseHostPort(url) {
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname || 'localhost',
      port: parseInt(parsed.port || '5432', 10),
    };
  } catch (e) {
    return { host: 'localhost', port: 5432 };
  }
}

async function waitForPostgres(host, port, maxRetries = 30, delayMs = 1500) {
  console.log(`[Docker Entrypoint] Waiting for PostgreSQL at ${host}:${port}...`);
  for (let i = 1; i <= maxRetries; i++) {
    const isReady = await new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(2000);
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => {
        socket.destroy();
        resolve(false);
      });
      socket.once('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.connect(port, host);
    });

    if (isReady) {
      console.log(`[Docker Entrypoint] PostgreSQL is accepting connections at ${host}:${port}.`);
      return true;
    }
    console.log(`[Docker Entrypoint] DB not ready yet (attempt ${i}/${maxRetries}). Retrying in ${delayMs}ms...`);
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Failed to connect to PostgreSQL at ${host}:${port} after ${maxRetries} attempts.`);
}

async function main() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@db:5432/antherxh?schema=public';
  const { host, port } = parseDatabaseHostPort(dbUrl);

  try {
    await waitForPostgres(host, port);

    console.log('[Docker Entrypoint] Applying Prisma schema (prisma db push)...');
    execSync('npx prisma db push --skip-generate --accept-data-loss', {
      stdio: 'inherit',
      env: process.env,
    });

    console.log('[Docker Entrypoint] Seeding demo database (scripts/seed-demo-stage5.js)...');
    execSync('node scripts/seed-demo-stage5.js', {
      stdio: 'inherit',
      env: process.env,
    });

    console.log('[Docker Entrypoint] Starting Next.js server...');
    const server = spawn('node', ['server.js'], {
      stdio: 'inherit',
      env: process.env,
    });

    server.on('exit', (code, signal) => {
      console.log(`[Docker Entrypoint] Next.js exited with code ${code} (${signal})`);
      process.exit(code || 0);
    });

    process.on('SIGTERM', () => server.kill('SIGTERM'));
    process.on('SIGINT', () => server.kill('SIGINT'));
  } catch (err) {
    console.error('[Docker Entrypoint] Startup error:', err);
    process.exit(1);
  }
}

main();
