import { prisma } from '../lib/prisma';

const sources = [
  {
    name: 'OpenAI Research Blog',
    url: 'https://openai.com/blog',
    description: 'Updates and research advancements from OpenAI',
    tags: ['ai', 'research']
  },
  {
    name: 'Smashing Magazine UX',
    url: 'https://www.smashingmagazine.com/category/uxdesign/',
    description: 'UI/UX insights and best practices',
    tags: ['ui', 'ux', 'design']
  },
  {
    name: 'Reddit r/MachineLearning',
    url: 'https://www.reddit.com/r/MachineLearning/',
    description: 'Community discussions on machine learning',
    tags: ['ai', 'ml', 'reddit']
  }
];

const preferences = [
  {
    name: 'Daily Email Digest',
    type: 'EMAIL' as const,
    target: 'tech@example.com',
    scheduleCron: '0 8 * * *',
    timezone: 'America/New_York'
  },
  {
    name: 'Telegram Alerts',
    type: 'TELEGRAM' as const,
    target: '123456789',
    scheduleCron: '0 */6 * * *',
    timezone: 'UTC'
  }
];

const run = async () => {
  for (const source of sources) {
    await prisma.source.upsert({
      where: { url: source.url },
      create: source,
      update: {
        name: source.name,
        description: source.description,
        tags: source.tags
      }
    });
  }

  for (const preference of preferences) {
    await prisma.deliveryPreference.upsert({
      where: {
        name: preference.name
      },
      create: preference,
      update: {
        target: preference.target,
        scheduleCron: preference.scheduleCron,
        timezone: preference.timezone
      }
    });
  }
};

run()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('Seed data applied');
    process.exit(0);
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Seed failed', error);
    process.exit(1);
  });
