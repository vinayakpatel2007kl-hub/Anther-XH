import React from 'react';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ContentEngineWorkspace } from './content-engine-workspace';

export const metadata = {
  title: 'Content Engine & Multi-Platform Dissemination | AntherXH Admin',
  description: 'Autonomous multi-platform scientific communication with Gemini and fact-checking clearance',
};

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login?callbackUrl=/admin/content');
  }

  return <ContentEngineWorkspace user={session.user} />;
}
