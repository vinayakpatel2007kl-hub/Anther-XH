import React from 'react';
import { prisma } from '@/lib/db';
import { MediaHubView } from './media-hub-view';

export const metadata = {
  title: 'Media Hub & Field Dispatches from the Cryosphere | AntherXH NCPOR',
  description:
    'In-depth reporting, longform expedition chronicles, photojournalism, and peer-reviewed multimedia essays from India’s polar research frontiers across Antarctica and the Arctic.',
};

export const dynamic = 'force-dynamic';

export default async function MediaHubPage() {
  const dispatches = await prisma.mediaDispatch.findMany({
    orderBy: {
      publishedAt: 'desc',
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      category: true,
      coverImageUrl: true,
      authorName: true,
      authorTitle: true,
      authorOrcid: true,
      publishedAt: true,
      readingTimeMin: true,
      isFeatured: true,
      viewsCount: true,
      tags: true,
    },
  });

  return (
    <MediaHubView
      dispatches={dispatches.map((d) => ({
        ...d,
        publishedAt: d.publishedAt.toISOString(),
      }))}
    />
  );
}
