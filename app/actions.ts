'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { enqueueScrapeJob } from '../tasks/services/enqueue';

const ensureDatabase = () => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
};

const sourceSchema = z.object({
  name: z.string().min(3),
  url: z.string().url(),
  description: z.string().optional(),
  tags: z.string().optional()
});

export const createSource = async (formData: FormData) => {
  ensureDatabase();
  const result = sourceSchema.safeParse({
    name: formData.get('name'),
    url: formData.get('url'),
    description: formData.get('description'),
    tags: formData.get('tags')
  });

  if (!result.success) {
    throw new Error(result.error.errors.map((error) => error.message).join(', '));
  }

  const { name, url, description, tags } = result.data;
  await prisma.source.upsert({
    where: { url },
    create: {
      name,
      url,
      description,
      tags: tags ? tags.split(',').map((tag) => tag.trim()) : []
    },
    update: {
      name,
      description,
      tags: tags ? tags.split(',').map((tag) => tag.trim()) : []
    }
  });

  revalidatePath('/');
};

export const toggleSource = async (sourceId: string) => {
  ensureDatabase();
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source) {
    throw new Error('Source not found');
  }
  await prisma.source.update({
    where: { id: sourceId },
    data: {
      enabled: !source.enabled
    }
  });
  revalidatePath('/');
};

export const triggerScrape = async (sourceId: string) => {
  ensureDatabase();
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source) {
    throw new Error('Source missing');
  }

  await enqueueScrapeJob({
    sourceId: source.id,
    url: source.url,
    tags: source.tags
  });

  revalidatePath('/');
};

const preferenceSchema = z.object({
  name: z.string().min(3),
  type: z.enum(['EMAIL', 'TELEGRAM']),
  target: z.string().min(3),
  scheduleCron: z.string().min(4),
  timezone: z.string().min(2)
});

export const createPreference = async (formData: FormData) => {
  ensureDatabase();
  const result = preferenceSchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    target: formData.get('target'),
    scheduleCron: formData.get('scheduleCron'),
    timezone: formData.get('timezone')
  });

  if (!result.success) {
    throw new Error(result.error.errors.map((error) => error.message).join(', '));
  }

  await prisma.deliveryPreference.upsert({
    where: {
      name: result.data.name
    },
    create: result.data,
    update: {
      target: result.data.target,
      scheduleCron: result.data.scheduleCron,
      timezone: result.data.timezone,
      type: result.data.type
    }
  });

  revalidatePath('/');
};

export const togglePreference = async (preferenceId: string) => {
  ensureDatabase();
  const preference = await prisma.deliveryPreference.findUnique({ where: { id: preferenceId } });
  if (!preference) {
    throw new Error('Preference not found');
  }
  await prisma.deliveryPreference.update({
    where: { id: preferenceId },
    data: {
      enabled: !preference.enabled
    }
  });
  revalidatePath('/');
};
