import { prisma } from '../../lib/prisma';
import { runPythonPipeline } from '../services/python-runner';
import type { ScrapeJobData } from '../types';

export const handleScrapeJob = async (data: ScrapeJobData) => {
  const source = await prisma.source.findUnique({
    where: { id: data.sourceId }
  });

  if (!source || !source.enabled) {
    return { skipped: true, reason: 'source-disabled-or-missing' };
  }

  const payload = await runPythonPipeline({
    url: data.url,
    tags: data.tags ?? [],
    limit: 10
  });

  const summaries = [];
  for (const item of payload.items) {
    const keywords: string[] = item.keywords ?? [];
    const summary = await prisma.summary.upsert({
      where: { sourceUrl: item.url },
      create: {
        topic: item.topic ?? source.name,
        sentiment: item.sentiment,
        summaryText: item.summary,
        sourceUrl: item.url,
        keywords,
        media: item.media ?? null,
        publishedAt: item.published_at ? new Date(item.published_at) : null,
        sourceId: source.id
      },
      update: {
        topic: item.topic ?? source.name,
        sentiment: item.sentiment,
        summaryText: item.summary,
        keywords,
        media: item.media ?? null,
        publishedAt: item.published_at ? new Date(item.published_at) : null
      }
    });
    summaries.push(summary);
  }

  // Trigger summarization pipeline if we ingested new items
  return { ingested: summaries.length };
};
