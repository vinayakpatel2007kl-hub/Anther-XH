import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

const FeedbackSchema = z.object({
  messageId: z.string().min(1, 'messageId is required'),
  feedback: z.enum(['UP', 'DOWN']).nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const parseResult = FeedbackSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid feedback payload' }, { status: 400 });
    }

    const { messageId, feedback } = parseResult.data;

    const updated = await prisma.aiChatMessage.update({
      where: { id: messageId },
      data: { feedback },
    });

    return NextResponse.json({
      success: true,
      messageId: updated.id,
      feedback: updated.feedback,
    });
  } catch (error: any) {
    console.error('Feedback error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to record feedback' },
      { status: 500 }
    );
  }
}
