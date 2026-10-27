import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { storage } from '@/lib/storage';
import { extractMetadataFromFile } from '@/lib/ai';
import { validateFileSignature } from '@/lib/file-validator';
import { uploadLimiter, getClientIp } from '@/lib/rate-limiter';
import { ClearanceTier, DatasetStatus } from '@prisma/client';

const ALLOWED_EXTENSIONS = [
  'pdf',
  'csv',
  'docx',
  'doc',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'tiff',
  'mp4',
  'mov',
  'webm',
  'nc',
  'nc4',
  'txt',
];

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    // Rate Limiting
    const rateKey = session.user.id || getClientIp(request);
    const limitCheck = uploadLimiter.check(rateKey);
    if (!limitCheck.allowed) {
      return NextResponse.json({ error: limitCheck.error }, { status: 429 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided in form data' }, { status: 400 });
    }

    const originalFilename = file.name;
    const extension = originalFilename.split('.').pop()?.toLowerCase() || '';

    // File extension validation
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return NextResponse.json(
        { error: `Unsupported file format (.${extension}). Allowed: PDF, CSV, DOCX, images, video, NetCDF.` },
        { status: 400 }
      );
    }

    // File size limit
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `File size exceeds 50MB limit (${(file.size / 1024 / 1024).toFixed(1)}MB).` },
        { status: 400 }
      );
    }

    // Read buffer and validate signature (magic bytes)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const signatureCheck = validateFileSignature(buffer, extension);
    if (!signatureCheck.valid) {
      return NextResponse.json(
        { error: `Security check failed: ${signatureCheck.error}` },
        { status: 400 }
      );
    }

    // 1. Save to Storage Provider
    const uploadResult = await storage.saveFile(buffer, originalFilename, file.type || 'application/octet-stream');

    // 2. Execute AI Ingestion Pipeline
    const extracted = await extractMetadataFromFile(buffer, originalFilename, file.type || 'application/octet-stream');

    // 3. Create Dataset Draft with status IN_REVIEW
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const slug = `${extracted.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)}-${uniqueSuffix}`;
    const archivalCode = `NCPOR-${extracted.resourceType.slice(0, 3)}-${extracted.collectionYear}/${uniqueSuffix.toUpperCase()}`;
    const doi = `10.5065/ncpor.${uniqueSuffix}.${extracted.collectionYear}`;

    const dataset = await prisma.dataset.create({
      data: {
        title: extracted.title,
        slug,
        doi,
        archivalCode,
        resourceType: extracted.resourceType,
        category: extracted.category,
        region: extracted.region,
        clearanceTier: ClearanceTier.TIER_2, // Default academic clearance
        status: DatasetStatus.IN_REVIEW,
        fileFormat: extension.toUpperCase(),
        fileSizeMb: Number((file.size / (1024 * 1024)).toFixed(4)),
        downloadUrl: uploadResult.url,
        dataDisclaimer: extracted.aiNotice,
        technicalAbstract: extracted.technicalAbstract,
        publicSummary: extracted.publicSummary,
        hindiSummary: extracted.hindiSummary,
        latitude: extracted.region === 'ARCTIC' ? 78.92 : -69.4,
        longitude: extracted.region === 'ARCTIC' ? 11.93 : 76.18,
        elevationDepth: 150.0,
        dateCollected: new Date(`${extracted.collectionYear}-01-15`),
        cfConvention: 'CF-1.8',
        fairCompliant: true,
        scarCompliant: true,
        tags: extracted.keywords,
        curatorId: session.user.id,
      },
    });

    // 4. Save extracted chunks with vector embeddings
    for (const chunk of extracted.chunks) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "ResourceChunk" ("id", "resourceId", "chunkIndex", "content", "embedding", "createdAt")
         VALUES ($1, $2, $3, $4, $5::vector, NOW())
         ON CONFLICT ("id") DO UPDATE SET "content" = EXCLUDED."content", "embedding" = EXCLUDED."embedding"`,
        `chunk-${dataset.id.slice(0, 8)}-${chunk.chunkIndex}`,
        dataset.id,
        chunk.chunkIndex,
        chunk.content,
        chunk.embedding
      );
    }

    return NextResponse.json({
      success: true,
      datasetId: dataset.id,
      status: 'READY',
      extracted,
      dataset,
    });
  } catch (error: any) {
    console.error('Error in batch ingest endpoint:', error);
    return NextResponse.json({ error: error?.message || 'AI ingestion pipeline failed' }, { status: 500 });
  }
}
