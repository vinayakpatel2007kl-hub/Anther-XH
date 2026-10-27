import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ClearanceApprovalsClient, ClearanceItem } from './clearance-approvals-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Clearance Approvals | NCPOR Administration',
  description: 'Manage and authenticate institutional researcher clearance credentials and grant permissions.',
};

export default async function ClearanceApprovalsPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login?callbackUrl=/admin/clearance-approvals');
  }

  // Strictly ADMIN only
  if (session.user.role !== 'ADMIN') {
    redirect('/admin');
  }

  // Fetch initial clearance requests from database
  const requests = await prisma.clearanceRequest.findMany({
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
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const formattedRequests: ClearanceItem[] = requests.map((r) => ({
    id: r.id,
    userId: r.userId,
    requestedTier: r.requestedTier,
    currentTier: r.currentTier,
    status: r.status as 'PENDING' | 'APPROVED' | 'REJECTED',
    projectTitle: r.projectTitle,
    grantNumber: r.grantNumber,
    fundingAgency: r.fundingAgency,
    justification: r.justification,
    documentName: r.documentName,
    documentUrl: r.documentUrl,
    reviewerNote: r.reviewerNote,
    reviewedAt: r.reviewedAt?.toISOString() || null,
    createdAt: r.createdAt.toISOString(),
    user: {
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      institution: r.user.institution,
      department: r.user.department,
      designation: r.user.designation,
      orcidId: r.user.orcidId,
      clearanceTier: r.user.clearanceTier,
      approvalStatus: r.user.approvalStatus,
    },
  }));

  return (
    <ClearanceApprovalsClient
      initialRequests={formattedRequests}
      adminUser={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
    />
  );
}
