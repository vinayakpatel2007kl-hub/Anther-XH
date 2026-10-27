import React from 'react';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/admin/access-denied';
import { AdminShell } from '@/components/admin/admin-shell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session || !session.user) {
    const headerList = await headers();
    const currentPath = headerList.get('x-pathname') || '/admin';
    redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
  }

  // Role Protection: Only ADMIN and CURATOR are allowed
  const role = session.user.role;
  const isAuthorized = role === 'ADMIN' || role === 'CURATOR';

  if (!isAuthorized) {
    return <AccessDenied user={session.user} />;
  }

  return <AdminShell user={session.user}>{children}</AdminShell>;
}
