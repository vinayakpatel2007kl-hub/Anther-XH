import { prisma } from '@/lib/db';
import { generateEmbedding } from '@/lib/gemini';
import {
  ResourceType,
  PolarRegion,
  DatasetCategory,
  ClearanceTier,
  DatasetStatus,
  Prisma,
} from '@prisma/client';

export interface SearchParams {
  query?: string;
  resourceType?: string;
  region?: string;
  category?: string;
  clearanceTier?: string;
  fileFormat?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export async function searchResources(params: SearchParams) {
  const {
    query = '',
    resourceType,
    region,
    category,
    clearanceTier,
    fileFormat,
    sort = 'relevance',
    page = 1,
    pageSize = 10,
  } = params;

  // Build base Prisma filter conditions
  const where: Prisma.DatasetWhereInput = {
    status: DatasetStatus.PUBLISHED,
  };

  if (resourceType && resourceType !== 'ALL') {
    where.resourceType = resourceType as ResourceType;
  }
  if (region && region !== 'ALL') {
    where.region = region as PolarRegion;
  }
  if (category && category !== 'ALL') {
    where.category = category as DatasetCategory;
  }
  if (clearanceTier && clearanceTier !== 'ALL') {
    where.clearanceTier = clearanceTier as ClearanceTier;
  }
  if (fileFormat && fileFormat !== 'ALL') {
    where.fileFormat = {
      equals: fileFormat,
      mode: 'insensitive',
    };
  }

  // 1. Keyword search condition
  const trimmedQuery = query.trim();
  if (trimmedQuery) {
    where.OR = [
      { title: { contains: trimmedQuery, mode: 'insensitive' } },
      { publicSummary: { contains: trimmedQuery, mode: 'insensitive' } },
      { technicalAbstract: { contains: trimmedQuery, mode: 'insensitive' } },
      { archivalCode: { contains: trimmedQuery, mode: 'insensitive' } },
      { doi: { contains: trimmedQuery, mode: 'insensitive' } },
      { tags: { has: trimmedQuery } },
    ];
  }

  // 2. Determine ordering
  let orderBy: Prisma.DatasetOrderByWithRelationInput[] | Prisma.DatasetOrderByWithRelationInput = [
    { publishedDate: 'desc' },
    { createdAt: 'desc' },
  ];
  if (sort === 'date_asc') {
    orderBy = { publishedDate: 'asc' };
  } else if (sort === 'citations_desc') {
    orderBy = { citationCount: 'desc' };
  } else if (sort === 'downloads_desc') {
    orderBy = { downloadCount: 'desc' };
  } else if (sort === 'depth_desc') {
    orderBy = { elevationDepth: 'desc' };
  }

  // 3. Optional Semantic Search with pgvector
  let semanticResourceIds: string[] = [];
  if (trimmedQuery) {
    const embedding = await generateEmbedding(trimmedQuery);
    if (embedding && embedding.length > 0) {
      try {
        const vectorString = `[${embedding.join(',')}]`;
        const semanticHits = await prisma.$queryRawUnsafe<
          { resourceId: string; similarity: number }[]
        >(
          `SELECT "resourceId", 1 - (embedding <=> $1::vector) as similarity
           FROM "ResourceChunk"
           WHERE embedding IS NOT NULL
           ORDER BY embedding <=> $1::vector ASC
           LIMIT 20`,
          vectorString
        );

        semanticResourceIds = semanticHits.map((h) => h.resourceId);
      } catch (err) {
        console.warn('pgvector semantic query error (fallback to keyword search):', err);
      }
    }
  }

  // If semantic hits exist and user searched without specific strict keyword match, blend results
  if (semanticResourceIds.length > 0 && trimmedQuery) {
    // Expand OR filter to include semantically matched IDs
    if (where.OR) {
      where.OR.push({ id: { in: semanticResourceIds } });
    }
  }

  const skip = (page - 1) * pageSize;

  const [totalCount, items, aggregations] = await Promise.all([
    prisma.dataset.count({ where }),
    prisma.dataset.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: {
        station: {
          select: { name: true, region: true },
        },
        expedition: {
          select: { code: true, title: true, vesselName: true },
        },
        boreholeProfile: {
          select: { coreCode: true, totalDepthMeters: true, temporalSpanCalYrBp: true },
        },
        aliquots: {
          select: { id: true, aliquotCode: true, status: true },
        },
      },
    }),
    prisma.dataset.groupBy({
      by: ['resourceType', 'region', 'clearanceTier', 'category'],
      where: { status: DatasetStatus.PUBLISHED },
      _count: true,
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages: Math.ceil(totalCount / pageSize) || 1,
    hasSemanticBoost: semanticResourceIds.length > 0,
    aggregations,
  };
}
