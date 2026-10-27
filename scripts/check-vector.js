const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const chunks = await prisma.$queryRaw`
    SELECT id, "resourceId", "chunkIndex", content, (embedding IS NOT NULL) as has_embedding
    FROM "ResourceChunk"
  `;
  console.log('Existing chunks in DB:');
  console.table(chunks);
}

main().catch(console.error).finally(() => prisma.$disconnect());
