import { z } from 'zod';
import { perfilCandidatoSchema, perfilContratanteSchema } from '@/features/perfil/models/perfil';

export const papelSchema = z.enum(['CANDIDATE', 'EMPLOYER']);
export type Papel = z.infer<typeof papelSchema>;

export const sessaoSchema = z.object({
  usuario: z.object({ id: z.string(), email: z.string(), papel: papelSchema }),
  perfil: z.union([perfilCandidatoSchema, perfilContratanteSchema]).nullable(),
});
export type Sessao = z.infer<typeof sessaoSchema>;

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('E-mail inválido.'),
  senha: z.string().min(1, 'Informe sua senha.'),
});
export type LoginForm = z.infer<typeof loginFormSchema>;

export const cadastroFormSchema = z
  .object({
    papel: papelSchema,
    email: z.string().trim().min(1, 'Informe seu e-mail.').email('E-mail inválido.'),
    senha: z.string().min(8, 'Use pelo menos 8 caracteres.'),
    nomeCompleto: z.string().trim().optional(),
    nomeContato: z.string().trim().optional(),
    nomeEmpresa: z.string().trim().optional(),
    aceiteTermos: z.boolean().refine((v) => v, 'É preciso aceitar os termos e a política de privacidade.'),
  })
  .superRefine((v, ctx) => {
    const req = (campo: 'nomeCompleto' | 'nomeContato' | 'nomeEmpresa', msg: string) => {
      if (!v[campo] || v[campo]!.length < 2) ctx.addIssue({ code: 'custom', path: [campo], message: msg });
    };
    if (v.papel === 'CANDIDATE') req('nomeCompleto', 'Informe seu nome completo.');
    else {
      req('nomeContato', 'Informe seu nome.');
      req('nomeEmpresa', 'Informe o nome da empresa.');
    }
  });
export type CadastroForm = z.infer<typeof cadastroFormSchema>;

/** Área de destino após entrar. Só aceita `next` interno e da área do próprio papel. */
export function destinoAposEntrar(papel: Papel, next?: string | null): string {
  const area = papel === 'CANDIDATE' ? '/candidato' : '/contratante';
  if (next && next.startsWith(`${area}/`) && !next.startsWith('//')) return next;
  return papel === 'CANDIDATE' ? '/candidato/perfil' : '/contratante/vagas';
}
