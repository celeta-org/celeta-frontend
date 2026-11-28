import { cadastroFormSchema, destinoAposEntrar } from '@/features/auth/models/sessao';
import { candidatoParaApi, perfilContratanteFormSchema } from '@/features/perfil/models/perfil';
import { novaVagaParaApi } from '@/features/vagas/models/vaga';

describe('regras de modelo', () => {
  it('destino após entrar respeita o papel e ignora next externo ou de outra área', () => {
    expect(destinoAposEntrar('CANDIDATE')).toBe('/candidato/perfil');
    expect(destinoAposEntrar('EMPLOYER')).toBe('/contratante/vagas');
    expect(destinoAposEntrar('CANDIDATE', '/candidato/perfil?x=1')).toBe('/candidato/perfil?x=1');
    expect(destinoAposEntrar('CANDIDATE', '/contratante/vagas')).toBe('/candidato/perfil');
    expect(destinoAposEntrar('EMPLOYER', '//malicioso.com/contratante/')).toBe('/contratante/vagas');
    expect(destinoAposEntrar('EMPLOYER', 'https://malicioso.com')).toBe('/contratante/vagas');
  });

  it('cadastro exige campos do papel escolhido e aceite dos termos', () => {
    const base = { email: 'a@b.com', senha: '12345678', aceiteTermos: true };
    expect(cadastroFormSchema.safeParse({ ...base, papel: 'CANDIDATE', nomeCompleto: 'Ana Souza' }).success).toBe(true);
    const semEmpresa = cadastroFormSchema.safeParse({ ...base, papel: 'EMPLOYER', nomeContato: 'Carlos' });
    expect(semEmpresa.success).toBe(false);
    expect(semEmpresa.error?.issues.map((i) => i.path.join('.'))).toContain('nomeEmpresa');
    expect(cadastroFormSchema.safeParse({ ...base, aceiteTermos: false, papel: 'CANDIDATE', nomeCompleto: 'Ana' }).success).toBe(false);
  });

  it('campos vazios viram null ao enviar para a API', () => {
    expect(
      candidatoParaApi({ nomeCompleto: 'Ana', telefone: ' ', areaProfissional: '', competencias: ['React'], objetivos: '', momentoCarreira: '' }),
    ).toEqual({ nomeCompleto: 'Ana', telefone: null, areaProfissional: null, competencias: ['React'], objetivos: null, momentoCarreira: null });
    expect(novaVagaParaApi({ titulo: 'T', descricao: 'D', areaProfissional: '', senioridade: '', modalidade: 'REMOTE', localizacao: '' })).toMatchObject({
      senioridade: null,
      modalidade: 'REMOTE',
    });
  });

  it('CNPJ do formulário aceita máscara ou vazio', () => {
    const ok = (cnpj: string) => perfilContratanteFormSchema.safeParse({ nomeContato: 'Ca', nomeEmpresa: 'Em', cnpj, descricao: '' }).success;
    expect(ok('')).toBe(true);
    expect(ok('12.345.678/0001-90')).toBe(true);
    expect(ok('123')).toBe(false);
  });
});
