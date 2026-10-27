import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Fetch published datasets
    const datasets = await prisma.dataset.findMany({
      where: {
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        title: true,
        slug: true,
        doi: true,
        archivalCode: true,
        category: true,
        region: true,
        publishedDate: true,
        technicalAbstract: true,
        publicSummary: true,
      },
      orderBy: {
        publishedDate: 'desc',
      },
      take: 50,
    });

    // Fetch polar expeditions
    const expeditions = await prisma.expedition.findMany({
      select: {
        id: true,
        code: true,
        title: true,
        season: true,
        region: true,
        summary: true,
        vesselName: true,
        leadScientist: true,
      },
      orderBy: {
        departureDate: 'desc',
      },
      take: 20,
    });

    return NextResponse.json({
      sources: [
        ...datasets.map((d) => ({
          id: d.id,
          type: 'DATASET' as const,
          code: d.archivalCode,
          title: d.title,
          category: d.category,
          region: d.region,
          abstract: d.publicSummary || d.technicalAbstract,
          doi: d.doi,
        })),
        ...expeditions.map((e) => ({
          id: e.id,
          type: 'EXPEDITION' as const,
          code: e.code,
          title: `${e.code}: ${e.title}`,
          category: 'FIELD_EXPEDITION',
          region: e.region,
          abstract: e.summary,
          leader: e.leadScientist,
          vessel: e.vesselName,
        })),
      ],
    });
  } catch (error: any) {
    console.error('Failed to fetch content sources:', error);
    return NextResponse.json({ error: error?.message || 'Failed to fetch sources' }, { status: 500 });
  }
}
