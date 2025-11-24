import type { Summary } from '@prisma/client';

export type CategorizedSummaries = Record<string, Summary[]>;

const CATEGORY_RULES: Record<string, RegExp[]> = {
  'AI advancements': [/\b(ai|artificial intelligence|machine learning|ml|deep learning|llm|model)\b/i],
  'Computer science research': [/\b(algorithm|theory|comput(er|ing)|programming|research)\b/i],
  'UI/UX best practices': [/\b(ui|ux|design|interface|accessibility|product)\b/i],
  'Emerging technologies': [/\b(blockchain|quantum|robotic|ar\b|vr\b|metaverse|edge computing)\b/i],
  'Cybersecurity threats': [/\b(cyber|security|breach|vulnerability|malware|attack)\b/i]
};

const extractText = (summary: Summary) =>
  `${summary.topic} ${summary.summaryText} ${(summary.keywords ?? []).join(' ')}`.toLowerCase();

export const categorizeSummaries = (summaries: Summary[]): CategorizedSummaries => {
  const buckets: CategorizedSummaries = {};
  for (const summary of summaries) {
    const text = extractText(summary);
    let matched = false;
    for (const [category, patterns] of Object.entries(CATEGORY_RULES)) {
      if (patterns.some((pattern) => pattern.test(text))) {
        buckets[category] = buckets[category] ?? [];
        buckets[category].push(summary);
        matched = true;
      }
    }
    if (!matched) {
      buckets.Other = buckets.Other ?? [];
      buckets.Other.push(summary);
    }
  }
  return buckets;
};
