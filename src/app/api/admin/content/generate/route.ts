import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateMultiPlatformContent, SourceContext } from '@/lib/content-engine/generator';
import { ContentTone, TargetAudience, TargetLanguage, ContentLength } from '@/lib/content-engine/types';
import { ContentPlatform, ContentStatus } from '@prisma/client';

const ContentGenerateSchema = z.object({
  sourceId: z.string().min(1, 'sourceId is required'),
  sourceType: z.enum(['DATASET', 'EXPEDITION']).optional().default('DATASET'),
  tone: z.enum(['inspiring', 'educational', 'news-style']).optional().default('inspiring'),
  audience: z.enum(['students', 'public', 'researchers']).optional().default('public'),
  language: z.enum(['en', 'hi']).optional().default('en'),
  length: z.enum(['short', 'standard', 'comprehensive']).optional().default('standard'),
  autoSave: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Curator clearance required' }, { status: 403 });
    }

    const rawBody = await req.json();
    const parseResult = ContentGenerateSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid generate payload' }, { status: 400 });
    }

    const {
      sourceId,
      sourceType,
      tone,
      audience,
      language,
      length,
      autoSave,
    } = parseResult.data;

    let sourceContext: SourceContext | null = null;

    if (sourceType === 'DATASET') {
      const dataset = await prisma.dataset.findUnique({
        where: { id: sourceId },
      });
      if (!dataset) {
        return NextResponse.json({ error: `Dataset ${sourceId} not found` }, { status: 404 });
      }

      sourceContext = {
        id: dataset.id,
        type: 'DATASET',
        title: dataset.title,
        summary: dataset.publicSummary,
        technicalDetails: dataset.technicalAbstract,
        region: dataset.region,
        category: dataset.category,
        doi: dataset.doi,
        date: dataset.publishedDate.toISOString().slice(0, 10),
        tags: dataset.tags,
      };
    } else {
      const expedition = await prisma.expedition.findUnique({
        where: { id: sourceId },
      });
      if (!expedition) {
        return NextResponse.json({ error: `Expedition ${sourceId} not found` }, { status: 404 });
      }

      sourceContext = {
        id: expedition.id,
        type: 'EXPEDITION',
        title: expedition.title,
        summary: expedition.summary,
        technicalDetails: `Vessel: ${expedition.vesselName}. Season: ${expedition.season}. Cores Recovered: ${expedition.recoveredCoresCount}. Ports: ${expedition.departurePort} to ${expedition.arrivalPort}.`,
        region: expedition.region,
        category: 'Field Expeditions',
        authorOrCurator: expedition.leadScientist,
        date: expedition.departureDate.toISOString().slice(0, 10),
        tags: [expedition.code, expedition.season, 'Expedition'],
      };
    }

    // Call Generator
    const result = await generateMultiPlatformContent(
      sourceContext,
      tone,
      audience,
      language,
      length
    );

    const savedDrafts: any[] = [];

    if (autoSave) {
      const platforms: ContentPlatform[] = [
        ContentPlatform.TWITTER,
        ContentPlatform.INSTAGRAM,
        ContentPlatform.LINKEDIN,
        ContentPlatform.FACEBOOK,
        ContentPlatform.BLOG,
        ContentPlatform.NEWSLETTER,
      ];

      for (const platform of platforms) {
        const draftPayload = result.drafts[platform];
        if (draftPayload) {
          const draft = await prisma.contentDraft.create({
            data: {
              platform,
              status: ContentStatus.DRAFT,
              title: draftPayload.title,
              content:
                platform === ContentPlatform.TWITTER && draftPayload.thread && draftPayload.thread.length > 0
                  ? `${draftPayload.content}\n\n--- THREAD ---\n${draftPayload.thread.join('\n\n')}`
                  : draftPayload.content,
              language,
              tone,
              targetAudience: audience,
              comments: `Generated via ${result.usedAiModel}. Fact checks: ${draftPayload.factChecks.length} verified claims.`,
              sourceResourceId: sourceType === 'DATASET' ? sourceId : null,
              authorId: session.user.id,
              dataDisclaimer: result.isFallback
                ? 'AI unavailable - rule-based neutral polar draft'
                : `AI content generated via ${result.usedAiModel}`,
            },
          });
          savedDrafts.push(draft);
        }
      }
    }

    return NextResponse.json({
      success: true,
      result,
      savedDrafts,
      drafts: savedDrafts,
      generatedCount: savedDrafts.length,
      sourceTitle: result.sourceTitle,
    });
  } catch (error: any) {
    console.error('Error in content generation endpoint:', error);
    return NextResponse.json({ error: error?.message || 'Content generation failed' }, { status: 500 });
  }
}
