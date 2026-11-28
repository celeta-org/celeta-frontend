import { cookies } from 'next/headers';
import { serverHttp } from '@/shared/lib/server-http';
import { ApiError } from '@/shared/models/api';
import { type Sessao, sessaoSchema } from '../models/sessao';

/** Sessão lida no servidor (layouts e páginas). Null se não autenticado ou backend indisponível para auth. */
export const SESSION_COOKIE = 'celeta_sessao';

export async function sessaoAtual(): Promise<Sessao | null> {
  if (!(await cookies()).has(SESSION_COOKIE)) return null;
  try {
    return await serverHttp('/auth/sessao', sessaoSchema);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 0)) return null;
    throw err;
  }
}
