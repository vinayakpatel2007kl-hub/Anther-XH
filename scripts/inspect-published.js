const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const published = await prisma.dataset.findMany({
    where: { status: 'PUBLISHED' },
    include: {
      resourceChunks: true,
      boreholeProfile: true,
      station: true,
      expedition: true
    }
  });

  console.log(`Found ${published.length} published resources:`);
  for (const item of published) {
    console.log(`- [${item.slug}] ${item.title}`);
    console.log(`  Existing chunks: ${item.resourceChunks.length}`);
    console.log(`  technicalAbstract (${item.technicalAbstract?.length || 0} chars): ${item.technicalAbstract?.slice(0, 100)}...`);
    console.log(`  publicSummary (${item.publicSummary?.length || 0} chars): ${item.publicSummary?.slice(0, 100)}...`);
    console.log(`  hindiSummary: ${item.hindiSummary?.slice(0, 80)}...`);
    console.log(`  doi: ${item.doi}, category: ${item.category}, region: ${item.region}`);
    console.log('----------------------------------------------------');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
