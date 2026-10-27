import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';
import { SamplingType, IcsacStatus, AliquotStatus } from '@prisma/client';

const AliquotRequestSchema = z.object({
  aliquotId: z.string().min(1, 'aliquotId is required'),
  projectTitle: z.string().optional().default('Cryosphere Stratigraphy Analysis'),
  grantRef: z.string().optional().default('MoES/NCPOR/ICSAC/2024'),
  samplingType: z.enum(['DESTRUCTIVE', 'NON_DESTRUCTIVE']).optional().default('NON_DESTRUCTIVE'),
  rationale: z.string().optional().default('High-precision laser spectroscopy'),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const rawBody = await req.json();

    const parseResult = AliquotRequestSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.issues[0]?.message || 'Invalid aliquot request payload' },
        { status: 400 }
      );
    }

    const { aliquotId, projectTitle, grantRef, samplingType, rationale } = parseResult.data;

    // Use logged in user, or find demo researcher user
    let userId = session?.user?.id;
    if (!userId) {
      const demoResearcher = await prisma.user.findUnique({
        where: { email: 'researcher@antherxh.demo' },
      });
      userId = demoResearcher?.id;
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'Authenticated user or active researcher profile required' },
        { status: 401 }
      );
    }

    const request = await prisma.aliquotRequest.create({
      data: {
        userId,
        aliquotId,
        researchProjectTitle: projectTitle || 'Cryosphere Stratigraphy Analysis',
        moesGrantRef: grantRef || 'MoES/NCPOR/ICSAC/2024',
        samplingType:
          samplingType === 'DESTRUCTIVE'
            ? SamplingType.DESTRUCTIVE
            : SamplingType.NON_DESTRUCTIVE,
        requestedVolumeCm3: 15.0,
        scientificRationale: rationale || 'High-precision laser spectroscopy',
        status: IcsacStatus.UNDER_ICSAC_REVIEW,
      },
    });

    // Update aliquot status to requested
    await prisma.specimenAliquot.update({
      where: { id: aliquotId },
      data: { status: AliquotStatus.REQUESTED },
    });

    return NextResponse.json({
      success: true,
      requestId: request.id,
      trackingNumber: `ICSAC-${request.id.slice(0, 8).toUpperCase()}`,
    });
  } catch (error) {
    console.error('Aliquot request error:', error);
    return NextResponse.json(
      { error: 'Failed to submit aliquot request' },
      { status: 500 }
    );
  }
}
