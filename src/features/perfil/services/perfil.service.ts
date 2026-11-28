import { http } from '@/shared/lib/http';
import {
  candidatoParaApi,
  contratanteParaApi,
  type PerfilCandidatoForm,
  type PerfilContratanteForm,
  perfilCandidatoSchema,
  perfilContratanteSchema,
} from '../models/perfil';

export const perfilService = {
  candidato: () => http('/candidato/perfil', perfilCandidatoSchema),
  salvarCandidato: (f: PerfilCandidatoForm) =>
    http('/candidato/perfil', perfilCandidatoSchema, { method: 'PATCH', body: candidatoParaApi(f) }),
  contratante: () => http('/contratante/perfil', perfilContratanteSchema),
  salvarContratante: (f: PerfilContratanteForm) =>
    http('/contratante/perfil', perfilContratanteSchema, { method: 'PATCH', body: contratanteParaApi(f) }),
};

export const perfilKeys = {
  candidato: ['perfil', 'candidato'] as const,
  contratante: ['perfil', 'contratante'] as const,
};
