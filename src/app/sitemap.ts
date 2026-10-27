import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const now = new Date();

  // Static public routes
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/repository`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/stations`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/expeditions`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/media`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/education`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/education/quiz`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/cryo-data-hub`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/ask-antherxh`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  try {
    const [datasets, lessons, dispatches, stations] = await Promise.all([
      prisma.dataset.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
        take: 50,
      }),
      prisma.educationLesson.findMany({
        select: { slug: true, updatedAt: true },
        take: 50,
      }),
      prisma.mediaDispatch.findMany({
        select: { slug: true, updatedAt: true },
        take: 50,
      }),
      prisma.polarStation.findMany({
        select: { slug: true, updatedAt: true },
        take: 10,
      }),
    ]);

    const datasetEntries: MetadataRoute.Sitemap = datasets.map((d) => ({
      url: `${baseUrl}/repository/${d.slug}`,
      lastModified: d.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const lessonEntries: MetadataRoute.Sitemap = lessons.map((l) => ({
      url: `${baseUrl}/education/lessons/${l.slug}`,
      lastModified: l.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

    const dispatchEntries: MetadataRoute.Sitemap = dispatches.map((m) => ({
      url: `${baseUrl}/media/${m.slug}`,
      lastModified: m.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    const stationEntries: MetadataRoute.Sitemap = stations.map((s) => ({
      url: `${baseUrl}/stations/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

    return [...staticRoutes, ...datasetEntries, ...lessonEntries, ...dispatchEntries, ...stationEntries];
  } catch (err) {
    console.error('Failed to generate dynamic sitemap entries:', err);
    return staticRoutes;
  }
}
