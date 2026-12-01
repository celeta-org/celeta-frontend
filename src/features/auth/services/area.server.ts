import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Papel, Sessao } from '../models/sessao';
import { sessaoAtual } from './sessao.server';

/** Guarda de área (RF-A04): sem sessão → login; papel errado → 403. */
export async function exigirPapel(papel: Papel): Promise<Sessao> {
  const sessao = await sessaoAtual();
  if (!sessao) {
    const destino = (await headers()).get('x-pathname') ?? '';
    redirect(`/login?expirou=1${destino ? `&next=${encodeURIComponent(destino)}` : ''}`);
  }
  if (sessao.usuario.papel !== papel) redirect('/403');
  return sessao;
}
