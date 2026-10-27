import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

const CreateSessionSchema = z.object({
  title: z.string().optional().default('New Polar Inquiry'),
  mode: z.enum(['TECHNICAL_RIGOR', 'SIMPLE_PUBLIC']).optional().default('TECHNICAL_RIGOR'),
  guestToken: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const { searchParams } = new URL(req.url);
    const guestToken = searchParams.get('guestToken') || undefined;
    const sessionId = searchParams.get('sessionId') || undefined;

    if (sessionId) {
      // Get single session with messages
      const chatSession = await prisma.aiChatSession.findUnique({
        where: { id: sessionId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      if (!chatSession) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      return NextResponse.json({ session: chatSession });
    }

    // List sessions
    const whereClause: any = {};
    if (session?.user?.id) {
      whereClause.userId = session.user.id;
    } else if (guestToken) {
      whereClause.guestToken = guestToken;
    } else {
      return NextResponse.json({ sessions: [] });
    }

    const sessions = await prisma.aiChatSession.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' },
      take: 20,
      include: {
        _count: { select: { messages: true } },
      },
    });

    return NextResponse.json({ sessions });
  } catch (error: any) {
    console.error('Sessions API error:', error);
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const rawBody = await req.json().catch(() => ({}));
    const parseResult = CreateSessionSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid session payload' }, { status: 400 });
    }

    const { title, mode, guestToken } = parseResult.data;

    const created = await prisma.aiChatSession.create({
      data: {
        userId: session?.user?.id || null,
        guestToken: session?.user?.id ? null : guestToken || 'guest-session',
        title,
        mode: mode === 'SIMPLE_PUBLIC' ? 'SIMPLE_PUBLIC' : 'TECHNICAL_RIGOR',
      },
    });

    return NextResponse.json({ session: created });
  } catch (error: any) {
    console.error('Create session error:', error);
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    await prisma.aiChatSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error('Delete session error:', error);
    return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 });
  }
}
