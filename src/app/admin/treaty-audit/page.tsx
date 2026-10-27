import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { TreatyAuditClient, AuditItem } from './treaty-audit-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Tamper-Evident Treaty Audit Log | NCPOR Governance',
  description: 'Tamper-evident demo audit log tracking polar metadata alterations, batch ingestions, and clearance decisions under Antarctic Treaty Article III.',
};

export default async function TreatyAuditPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login?callbackUrl=/admin/treaty-audit');
  }

  // Accessible by ADMIN and CURATOR
  if (session.user.role !== 'ADMIN' && session.user.role !== 'CURATOR') {
    redirect('/admin');
  }

  // Fetch audit records from database
  const entries = await prisma.treatyAuditEntry.findMany({
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { timestamp: 'desc' },
    take: 200,
  });

  const formattedEntries: AuditItem[] = entries.map((e) => ({
    id: e.id,
    timestamp: e.timestamp.toISOString(),
    actorId: e.actorId,
    actorName: e.actor?.name || 'System Gateway',
    actorEmail: e.actor?.email || 'automated@ncpor.gov.in',
    actorRole: e.actor?.role || 'SYSTEM',
    actionType: e.actionType,
    targetEntity: e.targetEntity,
    targetEntityId: e.targetEntityId,
    sha256Seal: e.sha256Seal,
    disclaimerNote: e.disclaimerNote,
    detailsJson: e.detailsJson,
  }));

  return <TreatyAuditClient initialEntries={formattedEntries} />;
}
