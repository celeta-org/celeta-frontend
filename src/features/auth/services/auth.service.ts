import { http } from '@/shared/lib/http';
import { type CadastroForm, type LoginForm, sessaoSchema } from '../models/sessao';

export const authService = {
  login: (body: LoginForm) => http('/auth/login', sessaoSchema, { method: 'POST', body }),

  cadastrar: (f: CadastroForm) =>
    http('/auth/cadastro', sessaoSchema, {
      method: 'POST',
      body:
        f.papel === 'CANDIDATE'
          ? { papel: f.papel, email: f.email, senha: f.senha, aceiteTermos: f.aceiteTermos, nomeCompleto: f.nomeCompleto }
          : {
              papel: f.papel,
              email: f.email,
              senha: f.senha,
              aceiteTermos: f.aceiteTermos,
              nomeContato: f.nomeContato,
              nomeEmpresa: f.nomeEmpresa,
            },
    }),

  logout: () => http('/auth/logout', null, { method: 'POST' }),

  sessao: () => http('/auth/sessao', sessaoSchema),
};
