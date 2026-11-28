import { http } from '@/shared/lib/http';
import { listaVagasSchema, type NovaVagaForm, novaVagaParaApi, type StatusVaga, vagaContratanteSchema } from '../models/vaga';

export const vagaKeys = {
  lista: (status?: StatusVaga) => ['vagas', 'contratante', status ?? 'todas'] as const,
  detalhe: (id: string) => ['vagas', 'contratante', 'detalhe', id] as const,
};

export const vagasService = {
  listar: (status?: StatusVaga, cursor?: string) => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    if (cursor) q.set('cursor', cursor);
    const qs = q.toString();
    return http(`/contratante/vagas${qs ? `?${qs}` : ''}`, listaVagasSchema);
  },
  criar: (f: NovaVagaForm) => http('/contratante/vagas', vagaContratanteSchema, { method: 'POST', body: novaVagaParaApi(f) }),
};
