export type ScrapeJobData = {
  sourceId: string;
  url: string;
  tags: string[];
};

export type SummarizeJobData = {
  batchId: string;
};

export type DeliveryJobData = {
  batchId: string;
};

export type JobNames = 'scrape-source' | 'generate-summaries' | 'deliver-summaries';
