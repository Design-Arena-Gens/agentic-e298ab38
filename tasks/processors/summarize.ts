import dayjs from 'dayjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { enqueueDeliveryJob } from '../services/enqueue';
import type { SummarizeJobData } from '../types';
import { categorizeSummaries } from '../utils/categorize';

const LOOKBACK_HOURS = Number(process.env.SUMMARY_LOOKBACK_HOURS ?? '24');

const renderDigestText = (grouped: ReturnType<typeof categorizeSummaries>) => {
  const sections: string[] = [];
  for (const [category, items] of Object.entries(grouped)) {
    if (items.length === 0) continue;
    const lines = items.slice(0, 5).map((item) => {
      const sentiment = item.sentiment ? ` (${item.sentiment})` : '';
      return `- ${item.topic}${sentiment}: ${item.summaryText} [source](${item.sourceUrl})`;
    });
    sections.push(`### ${category}\n${lines.join('\n')}`);
  }
  return sections.join('\n\n');
};

const renderDigestHtml = (grouped: ReturnType<typeof categorizeSummaries>) => {
  const sections: string[] = [];
  for (const [category, items] of Object.entries(grouped)) {
    if (items.length === 0) continue;
    const list = items.slice(0, 5).map((item) => {
      const sentiment = item.sentiment ? `<span>(${item.sentiment})</span>` : '';
      return `<li><strong>${item.topic}</strong> ${sentiment} — ${item.summaryText} <a href="${item.sourceUrl}">source</a></li>`;
    });
    sections.push(`<section><h3>${category}</h3><ul>${list.join('')}</ul></section>`);
  }
  return sections.join('');
};

export const handleSummarizeJob = async (data: SummarizeJobData) => {
  const batch = await prisma.summaryBatch.findUnique({
    where: { id: data.batchId },
    include: {
      preference: true,
      items: {
        include: { summary: true }
      }
    }
  });

  if (!batch) {
    return { skipped: true, reason: 'missing-batch' };
  }

  await prisma.summaryBatch.update({
    where: { id: batch.id },
    data: { status: 'PROCESSING' }
  });

  const since = dayjs(batch.createdAt).subtract(LOOKBACK_HOURS, 'hour').toDate();
  const summaries = await prisma.summary.findMany({
    where: {
      createdAt: {
        gte: since
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 50
  });

  const grouped = categorizeSummaries(summaries);
  const digestText = renderDigestText(grouped);
  const digestHtml = renderDigestHtml(grouped);

  const summaryItemsPayload = summaries.map((summary) => ({
    batchId: batch.id,
    summaryId: summary.id
  }));

  if (summaryItemsPayload.length > 0) {
    await prisma.summaryBatchItem.createMany({
      data: summaryItemsPayload,
      skipDuplicates: true
    });
  }

  await prisma.summaryBatch.update({
    where: { id: batch.id },
    data: {
      deliveryReport: {
        digestHtml,
        digestText,
        generatedAt: new Date().toISOString(),
        totalSummaries: summaries.length
      } as Prisma.InputJsonValue
    }
  });

  await enqueueDeliveryJob({ batchId: batch.id });

  return { totalSummaries: summaries.length };
};
