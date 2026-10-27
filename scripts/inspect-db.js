const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  const datasetCount = await prisma.dataset.count();
  const chunkCount = await prisma.resourceChunk.count();
  console.log({ userCount, datasetCount, chunkCount });

  const users = await prisma.user.findMany({
    select: { email: true, role: true, approvalStatus: true, name: true }
  });
  console.log('Users in DB:');
  console.table(users);

  const datasets = await prisma.dataset.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      _count: { select: { resourceChunks: true } }
    }
  });
  console.log('Datasets & chunk counts:');
  console.table(datasets.map(d => ({
    title: d.title.slice(0, 40),
    slug: d.slug,
    status: d.status,
    chunks: d._count.resourceChunks
  })));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
