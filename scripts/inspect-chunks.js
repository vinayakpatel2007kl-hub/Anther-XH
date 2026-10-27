const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const chunks = await prisma.resourceChunk.findMany({
    take: 3,
    include: { resource: { select: { slug: true, title: true } } }
  });
  console.log(JSON.stringify(chunks, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
