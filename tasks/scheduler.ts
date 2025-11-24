import cronParser from 'cron-parser';
import dayjs from 'dayjs';
import { prisma } from '../lib/prisma';
import { enqueueSummarizeJob } from './services/enqueue';

const windowMinutes = Number(process.env.SCHEDULER_WINDOW_MIN ?? '5');

const run = async () => {
  const now = dayjs();
  const preferences = await prisma.deliveryPreference.findMany({
    where: {
      enabled: true
    }
  });

  for (const preference of preferences) {
    try {
      const interval = cronParser.parseExpression(preference.scheduleCron, {
        currentDate: preference.lastRunAt ?? preference.createdAt,
        tz: preference.timezone
      });

      const nextDate = dayjs(interval.next().toDate());
      if (nextDate.isAfter(now.add(windowMinutes, 'minute'))) {
        continue;
      }

      const existing = await prisma.summaryBatch.findFirst({
        where: {
          preferenceId: preference.id,
          scheduledFor: {
            gte: nextDate.subtract(1, 'minute').toDate(),
            lte: nextDate.add(1, 'minute').toDate()
          }
        }
      });

      if (existing) {
        continue;
      }

      const batch = await prisma.summaryBatch.create({
        data: {
          preferenceId: preference.id,
          scheduledFor: nextDate.toDate(),
          status: 'PENDING'
        }
      });

      await prisma.deliveryPreference.update({
        where: { id: preference.id },
        data: {
          lastRunAt: now.toDate()
        }
      });

      await enqueueSummarizeJob({ batchId: batch.id });
    } catch (error) {
      await prisma.jobLog.create({
        data: {
          jobType: 'scheduler',
          status: 'failed',
          payload: {
            preferenceId: preference.id
          },
          result: {
            message: (error as Error).message
          }
        }
      });
      // eslint-disable-next-line no-console
      console.error('Scheduler failed for preference', preference.id, error);
    }
  }
};

run()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('Scheduler run complete');
    process.exit(0);
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Scheduler run error', error);
    process.exit(1);
  });
