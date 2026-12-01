import { cookies } from 'next/headers';
import type { z } from 'zod';
import { serverEnv } from '@/shared/lib/env';
import { http, type RequestOptions } from '@/shared/lib/http';

/**
 * Chamada servidor→servidor (Server Components e layouts): encaminha o cookie
 * de sessão ao backend. Nunca importar em componentes cliente.
 */
export async function serverHttp<T extends z.ZodTypeAny>(path: string, schema: T | null, opts: RequestOptions = {}) {
  const jar = await cookies();
  const cookie = jar.toString();
  return http(path, schema, { ...opts, baseUrl: `${serverEnv().API_URL}/api/v1`, cookie: cookie || undefined });
}
