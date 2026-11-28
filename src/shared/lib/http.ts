import type { z } from 'zod';
import { ApiError, apiErrorSchema } from '@/shared/models/api';

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  /** Base da API. No navegador é a mesma origem (/api/v1, via rewrites). */
  baseUrl?: string;
  /** Cabeçalho Cookie a encaminhar (chamadas feitas no servidor). */
  cookie?: string;
};

const BROWSER_BASE = '/api/v1';

/**
 * Cliente HTTP único do frontend (camada Model).
 * - Envia X-Requested-With em toda requisição (CSRF exigido pelo backend).
 * - Converte erros no formato { code, message, details? } em ApiError.
 * - Valida a resposta com o schema Zod informado.
 */
export async function http<T extends z.ZodTypeAny>(
  path: string,
  schema: T | null,
  opts: RequestOptions = {},
): Promise<z.infer<T>> {
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' };
  if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (opts.cookie) headers.Cookie = opts.cookie;

  let res: Response;
  try {
    res = await fetch(`${opts.baseUrl ?? BROWSER_BASE}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
      credentials: 'same-origin',
      cache: 'no-store',
      signal: opts.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK_ERROR', 'Não foi possível conectar. Verifique sua conexão e tente novamente.');
  }

  if (res.status === 204) return undefined as z.infer<T>;
  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(data);
    if (parsed.success) throw new ApiError(res.status, parsed.data.code, parsed.data.message, parsed.data.details);
    throw new ApiError(res.status, 'UNEXPECTED', 'Algo deu errado. Tente novamente em instantes.');
  }
  if (!schema) return data as z.infer<T>;
  const out = schema.safeParse(data);
  if (!out.success) throw new ApiError(res.status, 'CONTRACT_MISMATCH', 'Resposta inesperada do servidor.');
  return out.data;
}
