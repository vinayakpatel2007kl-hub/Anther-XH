const { PrismaClient, UserRole, ClearanceTier } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@antherxh.demo' },
    update: {
      passwordHash,
      role: UserRole.ADMIN,
      clearanceTier: ClearanceTier.TIER_4,
      name: 'Dr. Vikramaditya Rawat',
      approvalStatus: 'APPROVED'
    },
    create: {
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
      approvalStatus: 'APPROVED'
    }
  });
  console.log('Admin account created / verified:', admin.email, admin.role);
}

main().catch(console.error).finally(() => prisma.$disconnect());
