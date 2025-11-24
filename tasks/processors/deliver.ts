import axios from 'axios';
import nodemailer from 'nodemailer';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { DeliveryJobData } from '../types';

const sendEmail = async (to: string, subject: string, html: string, text: string) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        : undefined
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? 'no-reply@agentic-news.dev',
    to,
    subject,
    html,
    text
  });
};

const sendTelegram = async (chatId: string, text: string) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error('Missing TELEGRAM_BOT_TOKEN');
  }

  await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
    chat_id: chatId,
    text,
    parse_mode: 'Markdown'
  });
};

export const handleDeliveryJob = async (data: DeliveryJobData) => {
  const batch = await prisma.summaryBatch.findUnique({
    where: { id: data.batchId },
    include: {
      preference: true
    }
  });

  if (!batch) {
    return { skipped: true, reason: 'missing-batch' };
  }

  if (!batch.deliveryReport) {
    return { skipped: true, reason: 'missing-digest' };
  }

  const report = (batch.deliveryReport as Record<string, any> | null) ?? {};

  const subject = `Tech Insight Digest — ${new Date(batch.scheduledFor).toLocaleString('en-US', {
    timeZone: batch.preference.timezone
  })}`;
  const html = `<article>${report?.digestHtml ?? ''}</article>`;
  const text = report?.digestText ?? '';

  try {
    if (batch.preference.type === 'EMAIL') {
      await sendEmail(batch.preference.target, subject, html, text);
    } else if (batch.preference.type === 'TELEGRAM') {
      await sendTelegram(batch.preference.target, `*${subject}*\n\n${text}`);
    }

    await prisma.summaryBatch.update({
      where: { id: batch.id },
      data: {
        status: 'SENT',
        deliveredAt: new Date(),
        deliveryReport: {
          ...report,
          deliveredAt: new Date().toISOString()
        } as Prisma.InputJsonValue
      }
    });
    return { delivered: true };
  } catch (error) {
    await prisma.summaryBatch.update({
      where: { id: batch.id },
      data: {
        status: 'FAILED',
        deliveryReport: {
          ...report,
          error: (error as Error).message
        } as Prisma.InputJsonValue
      }
    });
    throw error;
  }
};
