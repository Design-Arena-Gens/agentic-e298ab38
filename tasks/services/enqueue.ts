import { getJobQueue } from '../queue';
import type { DeliveryJobData, ScrapeJobData, SummarizeJobData } from '../types';

const removeConfig = {
  removeOnComplete: {
    age: 3600,
    count: 1000
  },
  removeOnFail: {
    age: 24 * 3600,
    count: 500
  }
} as const;

export const enqueueScrapeJob = async (data: ScrapeJobData) => {
  const jobQueue = getJobQueue();
  return jobQueue.add('scrape-source', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000 * 10
    },
    ...removeConfig
  });
};

export const enqueueSummarizeJob = async (data: SummarizeJobData) => {
  const jobQueue = getJobQueue();
  return jobQueue.add('generate-summaries', data, {
    attempts: 2,
    backoff: {
      type: 'fixed',
      delay: 1000 * 5
    },
    ...removeConfig
  });
};

export const enqueueDeliveryJob = async (data: DeliveryJobData) => {
  const jobQueue = getJobQueue();
  return jobQueue.add('deliver-summaries', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000 * 30
    },
    ...removeConfig
  });
};
