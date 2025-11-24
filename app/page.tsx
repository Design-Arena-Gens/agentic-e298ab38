import type { DeliveryPreference, SummaryBatch, Source, Summary } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { SourceForm } from '../components/SourceForm';
import { PreferenceForm } from '../components/PreferenceForm';
import { SourceList } from '../components/SourceList';
import { PreferenceList } from '../components/PreferenceList';
import { SummaryFeed } from '../components/SummaryFeed';

export default async function Home() {
  const hasDatabase = Boolean(process.env.DATABASE_URL);
  let sources: Source[] = [];
  let preferences: (DeliveryPreference & { summaryBatches: SummaryBatch[] })[] = [];
  let summaries: Summary[] = [];
  let batches: (SummaryBatch & { preference: { name: string; type: string } })[] = [];

  if (hasDatabase) {
    try {
      const results = (await Promise.all([
        prisma.source.findMany({
          orderBy: { createdAt: 'desc' }
        }),
        prisma.deliveryPreference.findMany({
          include: {
            summaryBatches: {
              orderBy: { scheduledFor: 'desc' },
              take: 1
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.summary.findMany({
          orderBy: { createdAt: 'desc' },
          take: 12
        }),
        prisma.summaryBatch.findMany({
          include: {
            preference: {
              select: {
                name: true,
                type: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        })
      ])) as [
        Source[],
        (DeliveryPreference & { summaryBatches: SummaryBatch[] })[],
        Summary[],
        (SummaryBatch & { preference: { name: string; type: string } })[]
      ];
      [sources, preferences, summaries, batches] = results;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to load data; falling back to empty state', error);
    }
  }

  return (
    <main className="grid" style={{ gap: '2rem' }}>
      <section className="grid grid-2">
        <SourceForm />
        <PreferenceForm />
      </section>
      <section>
        <h2 style={{ marginBottom: '1rem' }}>Configured sources</h2>
        <SourceList sources={sources} />
      </section>
      <section>
        <h2 style={{ marginBottom: '1rem' }}>Delivery schedules</h2>
        <PreferenceList preferences={preferences} />
      </section>
      <SummaryFeed summaries={summaries} batches={batches} />
    </main>
  );
}
