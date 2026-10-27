const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function check() {
  const accounts = [
    { email: 'admin@antherxh.demo', expectedRole: 'ADMIN', label: 'Admin' },
    { email: 'curator@antherxh.demo', expectedRole: 'CURATOR', label: 'Curator' },
    { email: 'researcher@antherxh.demo', expectedRole: 'RESEARCHER', label: 'PI / Researcher' },
    { email: 'educator@antherxh.demo', expectedRole: 'EDUCATOR', label: 'Educator' },
    { email: 'citizen@antherxh.demo', expectedRole: 'PUBLIC', label: 'Public / Citizen' },
  ];

  console.log('--- Checking Demo Accounts in Database ---');
  for (const acc of accounts) {
    const user = await prisma.user.findUnique({ where: { email: acc.email } });
    if (!user) {
      console.log(`❌ FAIL: User not found: ${acc.email}`);
      continue;
    }
    const match = await bcrypt.compare('Password123!', user.passwordHash || '');
    if (match) {
      console.log(`✅ PASS: ${acc.label} (${acc.email}) | Role: ${user.role} | Tier: ${user.clearanceTier}`);
    } else {
      console.log(`❌ FAIL: Password mismatch for ${acc.email}`);
    }
  }
}

check()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
