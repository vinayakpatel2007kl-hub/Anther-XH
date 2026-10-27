import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { ArticleDetailView } from './article-view';
import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dispatch = await prisma.mediaDispatch.findUnique({
    where: { slug: params.slug },
    select: { title: true, excerpt: true },
  });

  if (!dispatch) {
    return {
      title: 'Dispatch Not Found | AntherXH Media Hub',
    };
  }

  return {
    title: `${dispatch.title} | AntherXH Polar Media Hub`,
    description: dispatch.excerpt,
  };
}

export default async function MediaArticlePage({ params }: Props) {
  const dispatch = await prisma.mediaDispatch.findUnique({
    where: { slug: params.slug },
    include: {
      expedition: {
        select: {
          id: true,
          code: true,
          title: true,
          season: true,
          region: true,
          vesselName: true,
          leadScientist: true,
        },
      },
    },
  });

  if (!dispatch) {
    notFound();
  }

  return (
    <ArticleDetailView
      dispatch={{
        ...dispatch,
        publishedAt: dispatch.publishedAt.toISOString(),
      }}
    />
  );
}
