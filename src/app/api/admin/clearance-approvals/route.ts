import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ClearanceTier } from '@prisma/client';

export const dynamic = 'force-dynamic';

const ClearanceDecisionSchema = z.object({
  requestId: z.string().min(1, 'requestId is required.'),
  action: z.enum(['APPROVE', 'REJECT']),
  reviewerNote: z.string().optional(),
  assignedTier: z.nativeEnum(ClearanceTier).optional(),
});

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access restricted to administrators.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ALL';
    const query = searchParams.get('q') || '';

    const where: any = {};
    if (status !== 'ALL') {
      where.status = status;
    }

    if (query.trim()) {
      where.OR = [
        { projectTitle: { contains: query.trim(), mode: 'insensitive' } },
        { grantNumber: { contains: query.trim(), mode: 'insensitive' } },
        { user: { name: { contains: query.trim(), mode: 'insensitive' } } },
        { user: { email: { contains: query.trim(), mode: 'insensitive' } } },
        { user: { institution: { contains: query.trim(), mode: 'insensitive' } } },
        { user: { orcidId: { contains: query.trim(), mode: 'insensitive' } } },
      ];
    }

    const requests = await prisma.clearanceRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            institution: true,
            department: true,
            designation: true,
            orcidId: true,
            clearanceTier: true,
            approvalStatus: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ requests });
  } catch (err: any) {
    console.error('Clearance approvals fetch error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access restricted to administrators.' }, { status: 403 });
    }

    const rawBody = await req.json();
    const parseResult = ClearanceDecisionSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid clearance decision payload.' }, { status: 400 });
    }

    const { requestId, action, reviewerNote, assignedTier } = parseResult.data;

    const existingRequest = await prisma.clearanceRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });

    if (!existingRequest) {
      return NextResponse.json({ error: 'Clearance request record not found.' }, { status: 404 });
    }

    const isApprove = action === 'APPROVE';
    const finalTier = isApprove
      ? (assignedTier as ClearanceTier) || existingRequest.requestedTier
      : existingRequest.currentTier;

    // 1. Update ClearanceRequest
    const updatedRequest = await prisma.clearanceRequest.update({
      where: { id: requestId },
      data: {
        status: isApprove ? 'APPROVED' : 'REJECTED',
        reviewerNote: reviewerNote || (isApprove ? 'Approved by NCPOR Administration.' : 'Application rejected.'),
        reviewedAt: new Date(),
        reviewedByUserId: session.user.id || 'admin-id',
      },
    });

    // 2. Update User approvalStatus & clearanceTier
    const updatedUser = await prisma.user.update({
      where: { id: existingRequest.userId },
      data: {
        approvalStatus: isApprove ? 'APPROVED' : 'REJECTED',
        clearanceTier: isApprove ? finalTier : ClearanceTier.TIER_1,
      },
    });

    // 3. Create TreatyAuditEntry for cryptographic traceability
    const sealData = `${session.user.id}:${action}:${existingRequest.userId}:${finalTier}:${Date.now()}`;
    const sha256Seal = crypto.createHash('sha256').update(sealData).digest('hex');

    await prisma.treatyAuditEntry.create({
      data: {
        actorId: session.user.id || null,
        actionType: isApprove ? 'CLEARANCE_APPROVAL' : 'CLEARANCE_REJECTION',
        targetEntity: 'User',
        targetEntityId: existingRequest.userId,
        sha256Seal,
        disclaimerNote: 'Demo audit ledger, not a legally binding record',
        detailsJson: {
          requestId: existingRequest.id,
          researcherName: existingRequest.user.name,
          email: existingRequest.user.email,
          institution: existingRequest.user.institution,
          grantNumber: existingRequest.grantNumber,
          previousTier: existingRequest.currentTier,
          newTier: isApprove ? finalTier : existingRequest.currentTier,
          status: isApprove ? 'APPROVED' : 'REJECTED',
          reviewerNote: reviewerNote || '',
          reviewedBy: session.user.name || session.user.email,
        },
      },
    });

    return NextResponse.json({
      success: true,
      request: updatedRequest,
      user: {
        id: updatedUser.id,
        approvalStatus: updatedUser.approvalStatus,
        clearanceTier: updatedUser.clearanceTier,
      },
      message: isApprove
        ? `Researcher clearance successfully approved at ${finalTier}.`
        : 'Researcher clearance request rejected.',
    });
  } catch (err: any) {
    console.error('Clearance approval decision error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
