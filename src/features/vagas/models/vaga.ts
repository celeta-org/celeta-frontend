import { z } from 'zod';
import { paginated } from '@/shared/models/api';

export const senioridadeSchema = z.enum(['INTERN', 'JUNIOR', 'MID', 'SENIOR', 'LEAD']);
export const modalidadeSchema = z.enum(['ONSITE', 'HYBRID', 'REMOTE']);
export const statusVagaSchema = z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']);
export type StatusVaga = z.infer<typeof statusVagaSchema>;

export const SENIORIDADES: Record<z.infer<typeof senioridadeSchema>, string> = {
  INTERN: 'Estágio',
  JUNIOR: 'Júnior',
  MID: 'Pleno',
  SENIOR: 'Sênior',
  LEAD: 'Liderança',
};
export const MODALIDADES: Record<z.infer<typeof modalidadeSchema>, string> = {
  ONSITE: 'Presencial',
  HYBRID: 'Híbrido',
  REMOTE: 'Remoto',
};
export const STATUS_VAGA: Record<StatusVaga, string> = { DRAFT: 'Rascunho', PUBLISHED: 'Publicada', CLOSED: 'Encerrada' };

export const vagaContratanteSchema = z.object({
  id: z.string(),
  slug: z.string(),
  titulo: z.string(),
  descricao: z.string(),
  areaProfissional: z.string().nullable(),
  senioridade: senioridadeSchema.nullable(),
  modalidade: modalidadeSchema.nullable(),
  localizacao: z.string().nullable(),
  status: statusVagaSchema,
  criteriosConfirmadosEm: z.string().nullable(),
  publicadaEm: z.string().nullable(),
  encerradaEm: z.string().nullable(),
  criadaEm: z.string(),
  totalCandidaturas: z.number().optional(),
});
export type VagaContratante = z.infer<typeof vagaContratanteSchema>;
export const listaVagasSchema = paginated(vagaContratanteSchema);

export const novaVagaFormSchema = z.object({
  titulo: z.string().trim().min(3, 'Use pelo menos 3 caracteres.').max(150),
  descricao: z.string().trim().min(20, 'Descreva a vaga com pelo menos 20 caracteres.').max(20000),
  areaProfissional: z.string().trim().max(120),
  senioridade: z.union([senioridadeSchema, z.literal('')]),
  modalidade: z.union([modalidadeSchema, z.literal('')]),
  localizacao: z.string().trim().max(120),
});
export type NovaVagaForm = z.infer<typeof novaVagaFormSchema>;

export const novaVagaParaApi = (f: NovaVagaForm) => ({
  titulo: f.titulo,
  descricao: f.descricao,
  areaProfissional: f.areaProfissional || null,
  senioridade: f.senioridade || null,
  modalidade: f.modalidade || null,
  localizacao: f.localizacao || null,
});

/** Vaga publicada, como aparece para qualquer visitante (sem critérios internos nem candidatos). */
export const vagaPublicaSchema = z.object({
  id: z.string(),
  slug: z.string(),
  titulo: z.string(),
  descricao: z.string(),
  areaProfissional: z.string().nullable(),
  senioridade: senioridadeSchema.nullable(),
  modalidade: modalidadeSchema.nullable(),
  localizacao: z.string().nullable(),
  requisitos: z.unknown().nullable(),
  status: statusVagaSchema,
  empresa: z.object({ nome: z.string() }),
  publicadaEm: z.string().nullable(),
  encerradaEm: z.string().nullable(),
});
export type VagaPublica = z.infer<typeof vagaPublicaSchema>;
export const listaVagasPublicasSchema = paginated(vagaPublicaSchema);
export type Senioridade = z.infer<typeof senioridadeSchema>;
export type Modalidade = z.infer<typeof modalidadeSchema>;
