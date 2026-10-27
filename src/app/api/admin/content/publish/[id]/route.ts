import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getPlatformAdapter } from '@/lib/content-engine/adapters';
import { ContentStatus } from '@prisma/client';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized: Only administrators with ADMIN clearance can publish content drafts to live platform adapters.' },
        { status: 403 }
      );
    }

    const draft = await prisma.contentDraft.findUnique({
      where: { id: params.id },
    });

    if (!draft) {
      return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
    }

    // Call platform adapter
    const adapter = getPlatformAdapter(draft.platform);
    const publishResult = await adapter.publish({
      id: draft.id,
      title: draft.title,
      content: draft.content,
      platform: draft.platform,
      sourceResourceId: draft.sourceResourceId,
      authorId: draft.authorId,
      comments: draft.comments,
    });

    // Update status to PUBLISHED
    const updatedDraft = await prisma.contentDraft.update({
      where: { id: draft.id },
      data: {
        status: ContentStatus.PUBLISHED,
      },
      include: {
        sourceResource: true,
      },
    });

    return NextResponse.json({
      success: true,
      publishResult,
      draft: updatedDraft,
    });
  } catch (error: any) {
    console.error('Error publishing draft:', error);
    return NextResponse.json({ error: error?.message || 'Publishing adapter failed' }, { status: 500 });
  }
}
