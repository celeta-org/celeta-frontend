import { http } from '@/shared/lib/http';
import { listaVagasPublicasSchema, type Senioridade, type Modalidade } from '../models/vaga';

export type FiltrosVagasPublicas = {
  senioridade?: Senioridade;
  modalidade?: Modalidade;
  localizacao?: string;
  area?: string;
};

export const vagasPublicasKeys = {
  lista: (filtros: FiltrosVagasPublicas) => ['vagas', 'publicas', filtros] as const,
};

/** GET /api/v1/vagas: listagem pública, paginada por cursor. */
export const vagasPublicasService = {
  listar: (filtros: FiltrosVagasPublicas, cursor?: string) => {
    const q = new URLSearchParams();
    if (filtros.senioridade) q.set('senioridade', filtros.senioridade);
    if (filtros.modalidade) q.set('modalidade', filtros.modalidade);
    if (filtros.localizacao) q.set('localizacao', filtros.localizacao);
    if (filtros.area) q.set('area', filtros.area);
    if (cursor) q.set('cursor', cursor);
    const qs = q.toString();
    return http(`/vagas${qs ? `?${qs}` : ''}`, listaVagasPublicasSchema);
  },
};
