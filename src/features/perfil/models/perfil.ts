import { z } from 'zod';

export const momentoCarreiraSchema = z.enum(['STUDENT', 'ENTRY_LEVEL', 'EXPERIENCED', 'CAREER_CHANGE']);
export type MomentoCarreira = z.infer<typeof momentoCarreiraSchema>;

export const MOMENTOS: Record<MomentoCarreira, string> = {
  STUDENT: 'Estudante',
  ENTRY_LEVEL: 'Primeiro emprego ou início de carreira',
  EXPERIENCED: 'Profissional com experiência',
  CAREER_CHANGE: 'Em transição de carreira',
};

export const perfilCandidatoSchema = z.object({
  id: z.string(),
  nomeCompleto: z.string(),
  telefone: z.string().nullable(),
  areaProfissional: z.string().nullable(),
  competencias: z.array(z.string()),
  objetivos: z.string().nullable(),
  momentoCarreira: momentoCarreiraSchema.nullable(),
  perfilCompleto: z.boolean(),
});
export type PerfilCandidato = z.infer<typeof perfilCandidatoSchema>;

export const perfilContratanteSchema = z.object({
  id: z.string(),
  nomeContato: z.string(),
  nomeEmpresa: z.string(),
  cnpj: z.string().nullable(),
  descricao: z.string().nullable(),
});
export type PerfilContratante = z.infer<typeof perfilContratanteSchema>;

const opcional = (max: number, msg: string) => z.string().trim().max(max, msg);

export const perfilCandidatoFormSchema = z.object({
  nomeCompleto: z.string().trim().min(2, 'Informe seu nome completo.').max(150),
  telefone: opcional(30, 'Telefone muito longo.'),
  areaProfissional: opcional(120, 'Use até 120 caracteres.'),
  competencias: z.array(z.string()).max(50, 'Use até 50 competências.'),
  objetivos: opcional(5000, 'Use até 5000 caracteres.'),
  momentoCarreira: z.union([momentoCarreiraSchema, z.literal('')]),
});
export type PerfilCandidatoForm = z.infer<typeof perfilCandidatoFormSchema>;

export const perfilContratanteFormSchema = z.object({
  nomeContato: z.string().trim().min(2, 'Informe seu nome.').max(150),
  nomeEmpresa: z.string().trim().min(2, 'Informe o nome da empresa.').max(150),
  cnpj: z
    .string()
    .trim()
    .refine((v) => v === '' || v.replace(/\D/g, '').length === 14, 'O CNPJ tem 14 dígitos.'),
  descricao: opcional(5000, 'Use até 5000 caracteres.'),
});
export type PerfilContratanteForm = z.infer<typeof perfilContratanteFormSchema>;

const vazioParaNull = (v: string) => (v.trim() === '' ? null : v.trim());

export const candidatoParaForm = (p: PerfilCandidato): PerfilCandidatoForm => ({
  nomeCompleto: p.nomeCompleto,
  telefone: p.telefone ?? '',
  areaProfissional: p.areaProfissional ?? '',
  competencias: p.competencias,
  objetivos: p.objetivos ?? '',
  momentoCarreira: p.momentoCarreira ?? '',
});

export const candidatoParaApi = (f: PerfilCandidatoForm) => ({
  nomeCompleto: f.nomeCompleto,
  telefone: vazioParaNull(f.telefone),
  areaProfissional: vazioParaNull(f.areaProfissional),
  competencias: f.competencias,
  objetivos: vazioParaNull(f.objetivos),
  momentoCarreira: f.momentoCarreira === '' ? null : f.momentoCarreira,
});

export const contratanteParaForm = (p: PerfilContratante): PerfilContratanteForm => ({
  nomeContato: p.nomeContato,
  nomeEmpresa: p.nomeEmpresa,
  cnpj: p.cnpj ?? '',
  descricao: p.descricao ?? '',
});

export const contratanteParaApi = (f: PerfilContratanteForm) => ({
  nomeContato: f.nomeContato,
  nomeEmpresa: f.nomeEmpresa,
  cnpj: vazioParaNull(f.cnpj),
  descricao: vazioParaNull(f.descricao),
});
