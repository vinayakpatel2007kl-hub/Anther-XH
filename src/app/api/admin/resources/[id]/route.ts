import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ClearanceTier, DatasetStatus, PolarRegion, ResourceType } from '@prisma/client';

const UpdateResourceSchema = z.object({
  title: z.string().optional(),
  publicSummary: z.string().optional(),
  technicalAbstract: z.string().optional(),
  hindiSummary: z.string().optional().nullable(),
  status: z.nativeEnum(DatasetStatus).optional(),
  clearanceTier: z.nativeEnum(ClearanceTier).optional(),
  resourceType: z.nativeEnum(ResourceType).optional(),
  region: z.nativeEnum(PolarRegion).optional(),
  tags: z.array(z.string()).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const { id } = params;
    const rawBody = await request.json();
    const parseResult = UpdateResourceSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid resource update payload' }, { status: 400 });
    }

    const {
      title,
      publicSummary,
      technicalAbstract,
      hindiSummary,
      status,
      clearanceTier,
      resourceType,
      region,
      tags,
    } = parseResult.data;

    const updated = await prisma.dataset.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(publicSummary ? { publicSummary } : {}),
        ...(technicalAbstract ? { technicalAbstract } : {}),
        ...(hindiSummary !== undefined ? { hindiSummary } : {}),
        ...(status && status in DatasetStatus ? { status: status as DatasetStatus } : {}),
        ...(clearanceTier && clearanceTier in ClearanceTier ? { clearanceTier: clearanceTier as ClearanceTier } : {}),
        ...(resourceType && resourceType in ResourceType ? { resourceType: resourceType as ResourceType } : {}),
        ...(region && region in PolarRegion ? { region: region as PolarRegion } : {}),
        ...(Array.isArray(tags) ? { tags } : {}),
      },
    });

    return NextResponse.json({ success: true, dataset: updated });
  } catch (error: any) {
    console.error('Error updating dataset resource:', error);
    return NextResponse.json({ error: error?.message || 'Failed to update resource' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const { id } = params;

    // Delete cascading references
    await prisma.resourceChunk.deleteMany({ where: { resourceId: id } });
    await prisma.specimenAliquot.deleteMany({ where: { datasetId: id } });
    await prisma.iceCoreBorehole.deleteMany({ where: { datasetId: id } });
    await prisma.contentDraft.deleteMany({ where: { sourceResourceId: id } });
    await prisma.treatyAuditEntry.deleteMany({ where: { targetEntityId: id } });

    await prisma.dataset.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error('Error deleting dataset resource:', error);
    return NextResponse.json({ error: error?.message || 'Failed to delete resource' }, { status: 500 });
  }
}
