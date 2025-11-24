import { Queue } from 'bullmq';
import IORedis, { type Redis } from 'ioredis';

let connection: Redis | null = null;
let queue: Queue | null = null;

export const getRedisConnection = () => {
  if (connection) {
    return connection;
  }
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    throw new Error('REDIS_URL is not configured');
  }
  connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null
  });
  return connection;
};

export const getJobQueue = () => {
  if (queue) {
    return queue;
  }
  queue = new Queue('agentic-jobs', {
    connection: getRedisConnection()
  });
  return queue;
};
