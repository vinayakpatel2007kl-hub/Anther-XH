import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateEmbeddingVector } from '@/lib/ai';
import { ClearanceTier, DatasetCategory, DatasetStatus, PolarRegion, ResourceType } from '@prisma/client';

const CreateResourceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  publicSummary: z.string().min(1, 'Public summary is required'),
  technicalAbstract: z.string().optional().default(''),
  hindiSummary: z.string().optional().nullable(),
  resourceType: z.nativeEnum(ResourceType).optional().default(ResourceType.DATASET),
  category: z.nativeEnum(DatasetCategory).optional().default(DatasetCategory.ICE_CORES),
  region: z.nativeEnum(PolarRegion).optional().default(PolarRegion.ANTARCTICA),
  clearanceTier: z.nativeEnum(ClearanceTier).optional().default(ClearanceTier.TIER_1),
  status: z.nativeEnum(DatasetStatus).optional().default(DatasetStatus.PUBLISHED),
  fileFormat: z.string().optional().default('NetCDF-4'),
  fileSizeMb: z.number().optional().default(12.5),
  downloadUrl: z.string().optional().default('/downloads/sample-dataset.nc'),
  tags: z.array(z.string()).optional().default(['Polar Science', 'NCPOR']),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const rawBody = await request.json();
    const parseResult = CreateResourceSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid resource payload' }, { status: 400 });
    }

    const {
      title,
      publicSummary,
      technicalAbstract,
      hindiSummary,
      resourceType,
      category,
      region,
      clearanceTier,
      status,
      fileFormat,
      fileSizeMb,
      downloadUrl,
      tags,
    } = parseResult.data;

    const uniqueId = Math.random().toString(36).slice(2, 7);
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)}-${uniqueId}`;
    const archivalCode = `NCPOR-${resourceType.slice(0, 3)}-${new Date().getFullYear()}/${uniqueId.toUpperCase()}`;
    const doi = `10.5065/ncpor.${uniqueId}.${new Date().getFullYear()}`;

    // Create dataset
    const created = await prisma.dataset.create({
      data: {
        title,
        slug,
        doi,
        archivalCode,
        resourceType,
        category,
        region,
        clearanceTier,
        status,
        fileFormat,
        fileSizeMb,
        downloadUrl,
        technicalAbstract: technicalAbstract || publicSummary,
        publicSummary,
        hindiSummary,
        latitude: -69.4,
        longitude: 76.18,
        elevationDepth: 120.0,
        dateCollected: new Date(),
        cfConvention: 'CF-1.8',
        fairCompliant: true,
        scarCompliant: true,
        tags,
      },
    });

    // Generate semantic chunk and vector embedding for hybrid search
    const vectorString = await generateEmbeddingVector(`${title} ${publicSummary} ${technicalAbstract || ''}`);
    await prisma.$executeRawUnsafe(
      `INSERT INTO "ResourceChunk" ("id", "resourceId", "chunkIndex", "content", "embedding", "createdAt")
       VALUES ($1, $2, $3, $4, $5::vector, NOW())
       ON CONFLICT ("id") DO UPDATE SET "content" = EXCLUDED."content", "embedding" = EXCLUDED."embedding"`,
      `chunk-${created.id.slice(0, 8)}-0`,
      created.id,
      0,
      `${title}. ${publicSummary}`,
      vectorString
    );

    return NextResponse.json({ success: true, dataset: created }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating dataset resource:', error);
    return NextResponse.json({ error: error?.message || 'Failed to create resource' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const datasets = await prisma.dataset.findMany({
      take: 50,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        doi: true,
        archivalCode: true,
        clearanceTier: true,
        status: true,
        category: true,
        region: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ datasets });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to fetch resources' }, { status: 500 });
  }
}
