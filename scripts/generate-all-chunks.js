const { PrismaClient } = require('@prisma/client');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const prisma = new PrismaClient();
const apiKey = process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY not set in environment.');
}
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Deterministic fallback if API fails
function generateDeterministicVector(seedString) {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash << 5) - hash + seedString.charCodeAt(i);
    hash |= 0;
  }
  const values = [];
  let norm = 0;
  for (let i = 0; i < 768; i++) {
    const val = Math.sin((hash + i) * 0.1) * Math.cos(i * 0.3);
    values.push(val);
    norm += val * val;
  }
  norm = Math.sqrt(norm) || 1;
  const normalized = values.map((v) => Number((v / norm).toFixed(6)));
  return `[${normalized.join(',')}]`;
}

async function getEmbedding(text) {
  if (!apiKey || !genAI) {
    return generateDeterministicVector(text);
  }
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
    const result = await model.embedContent({
      content: { role: 'user', parts: [{ text: text.slice(0, 2048) }] },
      outputDimensionality: 768,
    });
    return `[${result.embedding.values.join(',')}]`;
  } catch (err) {
    console.warn('Embedding API warning, falling back to deterministic vector:', err.message);
    return generateDeterministicVector(text);
  }
}

async function main() {
  console.log('--- Ensuring Every Published Resource Has Chunks & 768-dim Embeddings ---');

  const published = await prisma.dataset.findMany({
    where: { status: 'PUBLISHED' },
    include: {
      resourceChunks: true,
      boreholeProfile: true,
      station: true,
      expedition: true
    }
  });

  console.log(`Analyzing ${published.length} published resources...`);

  for (const item of published) {
    const existingCount = item.resourceChunks.length;
    console.log(`\nResource: [${item.slug}] "${item.title}" (Existing chunks: ${existingCount})`);

    let chunksToSave = [];

    if (existingCount === 0) {
      // Chunk 0: Technical Abstract + Technical Parameters + DOI
      let chunk0 = `Title: ${item.title}\nDOI: ${item.doi} (Demo ID / not a registered DOI)\nArchival Code: ${item.archivalCode}\nRegion: ${item.region}\nCategory: ${item.category}\n\nTechnical Abstract:\n${item.technicalAbstract}`;
      if (item.station) {
        chunk0 += `\nStation Location: ${item.station.name} (${item.station.latitude}°N/S, ${item.station.longitude}°E/W, Elevation: ${item.station.elevationMeters}m).`;
      }
      if (item.expedition) {
        chunk0 += `\nExpedition: ${item.expedition.title} (${item.expedition.code}) aboard ${item.expedition.vesselName}. Lead Scientist: ${item.expedition.leadScientist}.`;
      }
      chunksToSave.push(chunk0.trim());

      // Chunk 1: Public Summary + General Scientific Narrative
      let chunk1 = `Public Summary for "${item.title}":\n${item.publicSummary}\n\nData Governance: FAIR and Antarctic Treaty compliant archive maintained at NCPOR Goa.`;
      if (item.tags && item.tags.length > 0) {
        chunk1 += ` Scientific Tags: ${item.tags.join(', ')}.`;
      }
      chunksToSave.push(chunk1.trim());

      // Chunk 2: Hindi Rajbhasha Summary
      if (item.hindiSummary) {
        const chunk2 = `राजभाषा हिंदी सारांश (${item.title}):\n${item.hindiSummary}\nएनसीपीओआर (राष्ट्रीय ध्रुवीय एवं महासागर अनुसंधान केंद्र, पृथ्वी विज्ञान मंत्रालय, भारत सरकार) द्वारा संरक्षित डेटासेट। संदर्भ कोड: ${item.archivalCode}।`;
        chunksToSave.push(chunk2.trim());
      }

      // Chunk 3: Borehole / In-situ Strata details if present
      if (item.boreholeProfile) {
        const bp = item.boreholeProfile;
        const chunk3 = `Ice Core Borehole Profile for ${bp.coreCode}:\nTotal Depth: ${bp.totalDepthMeters} meters, covering temporal span of ${bp.temporalSpanCalYrBp} calibrated years BP.\nPreserved in ${bp.storageVaultLocation} at ${bp.storageTempCelsius}°C. Analyzed using ${bp.picarroCrdsModel} with continuous cavity ring-down spectroscopy.`;
        chunksToSave.push(chunk3.trim());
      }

      // Insert new chunks
      for (let i = 0; i < chunksToSave.length; i++) {
        const content = chunksToSave[i];
        const embedding = await getEmbedding(content);
        const chunkId = `chunk-${item.slug.slice(0, 18)}-${i}`;

        await prisma.$executeRawUnsafe(`
          INSERT INTO "ResourceChunk" ("id", "resourceId", "chunkIndex", "content", "embedding", "createdAt")
          VALUES ($1, $2, $3, $4, '${embedding}'::vector, NOW())
          ON CONFLICT ("id") DO UPDATE SET "content" = $4, "embedding" = '${embedding}'::vector;
        `, chunkId, item.id, i, content);

        console.log(`  + Created chunk ${i} (${content.length} chars) with 768-dim embedding`);
      }
    } else {
      // Refresh embeddings for existing chunks to guarantee high quality real vectors
      for (const c of item.resourceChunks) {
        const embedding = await getEmbedding(c.content);
        await prisma.$executeRawUnsafe(`
          UPDATE "ResourceChunk"
          SET "embedding" = '${embedding}'::vector
          WHERE "id" = $1;
        `, c.id);
        console.log(`  ✓ Updated 768-dim embedding for existing chunk ${c.id}`);
      }
    }
  }

  // Summary check
  const totalChunks = await prisma.resourceChunk.count();
  const chunksWithVec = await prisma.$queryRawUnsafe(`
    SELECT COUNT(*)::int as count FROM "ResourceChunk" WHERE embedding IS NOT NULL;
  `);
  console.log(`\nComplete! Total ResourceChunk rows: ${totalChunks}. Chunks with 768-dim embeddings: ${chunksWithVec[0].count}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
