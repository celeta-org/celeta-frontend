import { z } from 'zod';

/** Erro padrão da API: { code, message, details? }. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export const paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });

export type Paginated<T> = { items: T[]; nextCursor: string | null };

/** Mensagens de campo vindas de 422 (details: [{ campo, mensagem }]). */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || !Array.isArray(err.details)) return {};
  const out: Record<string, string> = {};
  for (const d of err.details as Array<{ campo?: string; mensagem?: string }>) {
    if (d.campo && d.mensagem) out[d.campo] = d.mensagem;
  }
  return out;
}
