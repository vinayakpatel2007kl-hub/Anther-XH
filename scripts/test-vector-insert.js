const { PrismaClient } = require('@prisma/client');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const prisma = new PrismaClient();
const apiKey = process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY not set in environment.');
}
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
  const result = await model.embedContent({
    content: { role: 'user', parts: [{ text: text.slice(0, 2048) }] },
    outputDimensionality: 768,
  });
  return `[${result.embedding.values.join(',')}]`;
}

async function test() {
  const vec = await getEmbedding('Polar scientific research at Bharati station');
  console.log('Got embedding, testing vector distance query...');
  
  const searchResults = await prisma.$queryRawUnsafe(`
    SELECT id, "resourceId", "chunkIndex", content,
           (1 - (embedding <=> '${vec}'::vector)) as similarity
    FROM "ResourceChunk"
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> '${vec}'::vector ASC
    LIMIT 3;
  `);
  console.log('Query succeeded! Top 3 similar chunks:');
  console.table(searchResults.map(r => ({
    id: r.id,
    similarity: Number(r.similarity).toFixed(4),
    content: r.content.slice(0, 60)
  })));
}

test().catch(console.error).finally(() => prisma.$disconnect());
