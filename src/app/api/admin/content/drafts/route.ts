import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ContentPlatform, ContentStatus } from '@prisma/client';

const CreateDraftSchema = z.object({
  platform: z.nativeEnum(ContentPlatform),
  title: z.string().min(1, 'title is required'),
  content: z.string().min(1, 'content is required'),
  language: z.string().optional().default('en'),
  tone: z.string().optional().default('inspiring'),
  targetAudience: z.string().optional().default('public'),
  scheduledAt: z.string().optional().nullable(),
  sourceResourceId: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const platform = searchParams.get('platform') as ContentPlatform | null;
    const status = searchParams.get('status') as ContentStatus | null;
    const query = searchParams.get('q');

    const where: any = {};
    if (platform && Object.values(ContentPlatform).includes(platform)) {
      where.platform = platform;
    }
    if (status && Object.values(ContentStatus).includes(status)) {
      where.status = status;
    }
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ];
    }

    const drafts = await prisma.contentDraft.findMany({
      where,
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        sourceResource: {
          select: {
            id: true,
            title: true,
            slug: true,
            archivalCode: true,
            category: true,
            region: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json({ drafts });
  } catch (error: any) {
    console.error('Error fetching content drafts:', error);
    return NextResponse.json({ error: error?.message || 'Failed to fetch drafts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const rawBody = await req.json();
    const parseResult = CreateDraftSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid draft payload' }, { status: 400 });
    }

    const {
      platform,
      title,
      content,
      language,
      tone,
      targetAudience,
      scheduledAt,
      sourceResourceId,
      comments,
    } = parseResult.data;

    const draft = await prisma.contentDraft.create({
      data: {
        platform,
        status: ContentStatus.DRAFT,
        title,
        content,
        language,
        tone,
        targetAudience,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        comments,
        sourceResourceId: sourceResourceId || null,
        authorId: session.user.id,
      },
    });

    return NextResponse.json({ success: true, draft });
  } catch (error: any) {
    console.error('Error creating content draft:', error);
    return NextResponse.json({ error: error?.message || 'Failed to create draft' }, { status: 500 });
  }
}
