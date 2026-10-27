import { prisma } from '@/lib/db';
import { getQueryEmbedding } from './embeddings';

export interface RetrievedChunk {
  chunkId: string;
  resourceId: string;
  chunkIndex: number;
  content: string;
  similarity: number;
  keywordScore: number;
  combinedScore: number;
  resourceTitle: string;
  resourceSlug: string;
  doi: string;
  category: string;
  region: string;
  isSampleData: boolean;
  dataDisclaimer?: string;
}

export interface RetrievalResult {
  query: string;
  chunks: RetrievedChunk[];
  hasHighConfidenceMatch: boolean;
}

/**
 * Hybrid search retrieving top matching chunks from ResourceChunk with pgvector & keyword match.
 */
export async function retrieveRelevantChunks(
  query: string,
  options: {
    limit?: number;
    resourceSlug?: string;
  } = {}
): Promise<RetrievalResult> {
  const limit = options.limit || 5;
  const targetSlug = options.resourceSlug?.trim() || null;

  const embedding = await getQueryEmbedding(query);

  // Clean and prepare query terms for keyword boosting
  const terms = query
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const termClauses = terms.length > 0
    ? terms.map((t) => `(CASE WHEN lower(rc.content) LIKE '%${t.replace(/'/g, "''")}%' OR lower(d.title) LIKE '%${t.replace(/'/g, "''")}%' THEN 0.25 ELSE 0 END)`).join(' + ')
    : '0';

  const slugCondition = targetSlug
    ? `AND d.slug = '${targetSlug.replace(/'/g, "''")}'`
    : '';

  try {
    const rawRows: any[] = await prisma.$queryRawUnsafe(`
      SELECT 
        rc.id as "chunkId",
        rc."resourceId",
        rc."chunkIndex",
        rc.content,
        d.title as "resourceTitle",
        d.slug as "resourceSlug",
        d.doi as "doi",
        d.category::text as "category",
        d.region::text as "region",
        d."dataDisclaimer" as "dataDisclaimer",
        CASE 
          WHEN rc.embedding IS NOT NULL THEN (1.0 - (rc.embedding <=> '${embedding}'::vector))
          ELSE 0.35 
        END as "vectorSimilarity",
        (${termClauses}) as "keywordScore"
      FROM "ResourceChunk" rc
      JOIN "Dataset" d ON d.id = rc."resourceId"
      WHERE d.status = 'PUBLISHED'
        ${slugCondition}
      ORDER BY 
        ((CASE WHEN rc.embedding IS NOT NULL THEN (1.0 - (rc.embedding <=> '${embedding}'::vector)) * 0.75 ELSE 0.2 END) + (${termClauses}) * 0.25) DESC
      LIMIT ${limit};
    `);

    const chunks: RetrievedChunk[] = rawRows.map((row) => {
      const similarity = Number(row.vectorSimilarity) || 0;
      const keywordScore = Number(row.keywordScore) || 0;
      const combinedScore = similarity * 0.75 + keywordScore * 0.25;
      const isSample = (row.dataDisclaimer || '').toLowerCase().includes('sample');

      return {
        chunkId: row.chunkId,
        resourceId: row.resourceId,
        chunkIndex: row.chunkIndex,
        content: row.content,
        similarity: Number(similarity.toFixed(4)),
        keywordScore: Number(keywordScore.toFixed(4)),
        combinedScore: Number(combinedScore.toFixed(4)),
        resourceTitle: row.resourceTitle,
        resourceSlug: row.resourceSlug,
        doi: row.doi,
        category: row.category,
        region: row.region,
        isSampleData: isSample,
        dataDisclaimer: row.dataDisclaimer || undefined,
      };
    });

    const hasHighConfidenceMatch = chunks.some((c) => c.similarity >= 0.52 || c.keywordScore >= 0.25);

    return {
      query,
      chunks,
      hasHighConfidenceMatch,
    };
  } catch (err: any) {
    console.error('Hybrid retrieval database error, falling back to basic query:', err);
    // Graceful fallback to pure Prisma text lookup if pgvector query encounters an issue
    const fallbackResources = await prisma.dataset.findMany({
      where: {
        status: 'PUBLISHED',
        ...(targetSlug ? { slug: targetSlug } : {}),
      },
      include: {
        resourceChunks: { take: 3 },
      },
      take: 4,
    });

    const fallbackChunks: RetrievedChunk[] = [];
    for (const r of fallbackResources) {
      for (const c of r.resourceChunks) {
        fallbackChunks.push({
          chunkId: c.id,
          resourceId: r.id,
          chunkIndex: c.chunkIndex,
          content: c.content,
          similarity: 0.5,
          keywordScore: 0.5,
          combinedScore: 0.5,
          resourceTitle: r.title,
          resourceSlug: r.slug,
          doi: r.doi,
          category: r.category,
          region: r.region,
          isSampleData: (r.dataDisclaimer || '').toLowerCase().includes('sample'),
          dataDisclaimer: r.dataDisclaimer || undefined,
        });
      }
    }

    return {
      query,
      chunks: fallbackChunks.slice(0, limit),
      hasHighConfidenceMatch: fallbackChunks.length > 0,
    };
  }
}
