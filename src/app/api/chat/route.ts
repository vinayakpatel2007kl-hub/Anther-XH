import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { streamRagChat, executeRagChat } from '@/lib/rag/chat-engine';
import { checkRateLimit, validateChatInput } from '@/lib/rag/rate-limiter';
import { sanitizePlainText } from '@/lib/sanitize';
import { AiChatMode, MessageRole } from '@prisma/client';

export const runtime = 'nodejs';

const ChatRequestSchema = z.object({
  prompt: z.string().min(1, 'Question cannot be empty.').max(1000, 'Input exceeds maximum allowed length of 1000 characters.'),
  sessionId: z.string().optional().nullable(),
  guestToken: z.string().optional(),
  mode: z.enum(['TECHNICAL_RIGOR', 'SIMPLE_PUBLIC']).optional(),
  resourceSlug: z.string().optional().nullable(),
  stream: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const rawBody = await req.json();

    const parseResult = ChatRequestSchema.safeParse(rawBody);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || 'Invalid chat payload.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const {
      prompt: rawPrompt,
      sessionId,
      guestToken = 'guest-session',
      mode = 'TECHNICAL_RIGOR',
      resourceSlug,
      stream = true,
    } = parseResult.data;

    const prompt = sanitizePlainText(rawPrompt);

    // 1. Rate Limiting Check
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
    const clientId = session?.user?.id || `guest-${guestToken || ip}`;
    const rateLimit = checkRateLimit(clientId);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: rateLimit.error },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.resetSeconds) },
        }
      );
    }

    // 2. Input Length & Safety Check
    const validation = validateChatInput(prompt);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const chatMode = mode === 'SIMPLE_PUBLIC' ? AiChatMode.SIMPLE_PUBLIC : AiChatMode.TECHNICAL_RIGOR;

    // 3. Resolve or create chat session
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const titleSummary = prompt.length > 55 ? prompt.slice(0, 52) + '...' : prompt;
      const createdSession = await prisma.aiChatSession.create({
        data: {
          userId: session?.user?.id || null,
          guestToken: session?.user?.id ? null : guestToken,
          title: titleSummary,
          mode: chatMode,
        },
      });
      activeSessionId = createdSession.id;
    }

    // 4. Record User Message
    const userMessage = await prisma.aiChatMessage.create({
      data: {
        sessionId: activeSessionId,
        role: MessageRole.USER,
        content: prompt.trim(),
      },
    });

    // Retrieve conversation history for context
    const previousMessages = await prisma.aiChatMessage.findMany({
      where: { sessionId: activeSessionId },
      orderBy: { createdAt: 'asc' },
      take: 6,
    });

    const historyContext = previousMessages.map((m) => ({
      role: m.role as any,
      content: m.content,
    }));

    // 5. If streaming requested:
    if (stream) {
      const encoder = new TextEncoder();
      const customReadable = new ReadableStream({
        async start(controller) {
          let accumulatedAnswer = '';
          let finalMeta: any = null;

          try {
            for await (const chunk of streamRagChat(
              prompt.trim(),
              historyContext,
              chatMode,
              resourceSlug || undefined
            )) {
              if (chunk.type === 'token') {
                accumulatedAnswer += chunk.data;
                const payload = `data: ${JSON.stringify({ type: 'token', text: chunk.data })}\n\n`;
                controller.enqueue(encoder.encode(payload));
              } else if (chunk.type === 'meta') {
                finalMeta = chunk.data;
              }
            }

            // Save assistant message to database
            const assistantMessage = await prisma.aiChatMessage.create({
              data: {
                sessionId: activeSessionId,
                role: MessageRole.ASSISTANT,
                content: accumulatedAnswer,
                citationsJson: (finalMeta?.citations || []) as any,
                confidenceScore: finalMeta?.confidenceScore || 0.94,
              },
            });

            // Send done event with final metadata and message ID
            const endPayload = `data: ${JSON.stringify({
              type: 'done',
              sessionId: activeSessionId,
              messageId: assistantMessage.id,
              citations: finalMeta?.citations || [],
              model: finalMeta?.model || 'Gemini-3.8-Flash',
              isFallback: finalMeta?.isFallback || false,
              confidenceScore: finalMeta?.confidenceScore || 0.94,
            })}\n\n`;
            controller.enqueue(encoder.encode(endPayload));
            controller.close();
          } catch (streamErr: any) {
            console.error('Error in streaming pipeline:', streamErr);
            const errPayload = `data: ${JSON.stringify({
              type: 'error',
              error: streamErr?.message || 'Streaming interrupted',
            })}\n\n`;
            controller.enqueue(encoder.encode(errPayload));
            controller.close();
          }
        },
      });

      return new Response(customReadable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }

    // 6. Non-streaming fallback
    const result = await executeRagChat(
      prompt.trim(),
      historyContext,
      chatMode,
      resourceSlug || undefined
    );

    const assistantMessage = await prisma.aiChatMessage.create({
      data: {
        sessionId: activeSessionId,
        role: MessageRole.ASSISTANT,
        content: result.answer,
        citationsJson: result.citations as any,
        confidenceScore: result.confidenceScore,
      },
    });

    return NextResponse.json({
      success: true,
      sessionId: activeSessionId,
      messageId: assistantMessage.id,
      answer: result.answer,
      citations: result.citations,
      model: result.model,
      isFallback: result.isFallback,
      confidenceScore: result.confidenceScore,
    });
  } catch (error: any) {
    console.error('API /api/chat error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal AI service error' },
      { status: 500 }
    );
  }
}
