import { z } from 'zod';

/** Variáveis de ambiente validadas. API_URL só existe no servidor. */
const serverSchema = z.object({
  API_URL: z.string().url().default('http://localhost:3333'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
});

export const serverEnv = () => serverSchema.parse({
  API_URL: process.env.API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
