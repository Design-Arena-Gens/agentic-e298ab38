import { Worker } from 'bullmq';
import { getJobQueue, getRedisConnection } from './queue';
import { handleScrapeJob } from './processors/scrape';
import { handleSummarizeJob } from './processors/summarize';
import { handleDeliveryJob } from './processors/deliver';
import { prisma } from '../lib/prisma';
import type { DeliveryJobData, ScrapeJobData, SummarizeJobData } from './types';

const jobQueue = getJobQueue();
const worker = new Worker(
  jobQueue.name,
  async (job) => {
    if (job.name === 'scrape-source') {
      const result = await handleScrapeJob(job.data as ScrapeJobData);
      await prisma.jobLog.create({
        data: {
          jobType: job.name,
          status: 'completed',
          payload: job.data,
          result
        }
      });
      return result;
    }

    if (job.name === 'generate-summaries') {
      const result = await handleSummarizeJob(job.data as SummarizeJobData);
      await prisma.jobLog.create({
        data: {
          jobType: job.name,
          status: 'completed',
          payload: job.data,
          result
        }
      });
      return result;
    }

    if (job.name === 'deliver-summaries') {
      const result = await handleDeliveryJob(job.data as DeliveryJobData);
      await prisma.jobLog.create({
        data: {
          jobType: job.name,
          status: 'completed',
          payload: job.data,
          result
        }
      });
      return result;
    }

    throw new Error(`Unsupported job: ${job.name}`);
  },
  {
    connection: getRedisConnection(),
    concurrency: 5
  }
);

worker.on('failed', async (job, error) => {
  if (!job) return;
  await prisma.jobLog.create({
    data: {
      jobType: job.name,
      status: 'failed',
      payload: job.data,
      result: {
        message: error.message,
        stack: error.stack
      }
    }
  });
  // eslint-disable-next-line no-console
  console.error(`Job ${job.id} failed`, error);
});

worker.on('completed', (job) => {
  // eslint-disable-next-line no-console
  console.log(`Job ${job.id} (${job.name}) completed`);
});

// Keep worker running
// eslint-disable-next-line no-constant-condition
if (import.meta.url === `file://${process.argv[1]}`) {
  // eslint-disable-next-line no-console
  console.log('Agentic worker listening for jobs...');
}
