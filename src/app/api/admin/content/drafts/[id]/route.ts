import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ContentStatus } from '@prisma/client';

const UpdateDraftSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  status: z.nativeEnum(ContentStatus).optional(),
  language: z.string().optional(),
  tone: z.string().optional(),
  targetAudience: z.string().optional(),
  scheduledAt: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const draft = await prisma.contentDraft.findUnique({
      where: { id: params.id },
      include: {
        sourceResource: true,
        author: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    if (!draft) {
      return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
    }

    return NextResponse.json({ draft });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Error fetching draft' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const existing = await prisma.contentDraft.findUnique({
      where: { id: params.id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
    }

    const rawBody = await req.json();
    const parseResult = UpdateDraftSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid draft update payload' }, { status: 400 });
    }

    const {
      title,
      content,
      status,
      language,
      tone,
      targetAudience,
      scheduledAt,
      comments,
    } = parseResult.data;

    // Strict Role Enforcement:
    // Curators can only set status to DRAFT or IN_REVIEW.
    // ONLY ADMIN can transition to APPROVED, PUBLISHED, or REJECTED.
    if (status && status !== existing.status) {
      const privilegedStatuses: ContentStatus[] = [
        ContentStatus.APPROVED,
        ContentStatus.PUBLISHED,
        ContentStatus.REJECTED,
      ];

      if (privilegedStatuses.includes(status) && session.user.role !== 'ADMIN') {
        return NextResponse.json(
          {
            error: `Permission Denied: Transitioning draft to ${status} requires ADMIN clearance. Curators may set status to DRAFT or IN_REVIEW.`,
          },
          { status: 403 }
        );
      }
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (status !== undefined) updateData.status = status;
    if (language !== undefined) updateData.language = language;
    if (tone !== undefined) updateData.tone = tone;
    if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
    if (scheduledAt !== undefined) {
      updateData.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;
    }
    if (comments !== undefined) {
      const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const userTag = `[${session.user.name || session.user.email} · ${timestamp}]`;
      updateData.comments = existing.comments
        ? `${existing.comments}\n${userTag}: ${comments}`
        : `${userTag}: ${comments}`;
    }

    const updated = await prisma.contentDraft.update({
      where: { id: params.id },
      data: updateData,
      include: {
        sourceResource: true,
        author: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    return NextResponse.json({ success: true, draft: updated });
  } catch (error: any) {
    console.error('Error updating content draft:', error);
    return NextResponse.json({ error: error?.message || 'Failed to update draft' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.contentDraft.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to delete draft' }, { status: 500 });
  }
}
