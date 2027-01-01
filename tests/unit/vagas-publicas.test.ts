import { listaVagasPublicasSchema, vagaPublicaSchema } from '@/features/vagas/models/vaga';

const vaga = {
  id: '7c1e2d3a-0000-4000-8000-000000000001',
  slug: 'dev-frontend-junior',
  titulo: 'Desenvolvedor Frontend',
  descricao: 'Vaga para quem gosta de React.',
  areaProfissional: 'Tecnologia',
  senioridade: 'JUNIOR',
  modalidade: 'REMOTE',
  localizacao: null,
  requisitos: null,
  status: 'PUBLISHED',
  empresa: { nome: 'Empresa X' },
  publicadaEm: '2026-12-01T12:00:00.000Z',
  encerradaEm: null,
};

describe('vagas públicas (contrato GET /vagas)', () => {
  it('aceita a resposta paginada do backend', () => {
    const r = listaVagasPublicasSchema.safeParse({ items: [vaga], nextCursor: null });
    expect(r.success).toBe(true);
  });

  it('recusa vaga sem empresa ou com senioridade fora do contrato', () => {
    expect(vagaPublicaSchema.safeParse({ ...vaga, empresa: undefined }).success).toBe(false);
    expect(vagaPublicaSchema.safeParse({ ...vaga, senioridade: 'STAFF' }).success).toBe(false);
  });
});
