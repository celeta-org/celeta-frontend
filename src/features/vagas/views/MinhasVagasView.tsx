'use client';

import Link from 'next/link';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';
import { Alert, Carregando, Vazio } from '@/shared/ui/feedback';
import { MODALIDADES, STATUS_VAGA, type StatusVaga } from '../models/vaga';
import { useMinhasVagasViewModel } from '../viewmodels/useVagasViewModels';

const filtros: { valor?: StatusVaga; rotulo: string }[] = [
  { rotulo: 'Todas' },
  { valor: 'DRAFT', rotulo: 'Rascunhos' },
  { valor: 'PUBLISHED', rotulo: 'Publicadas' },
  { valor: 'CLOSED', rotulo: 'Encerradas' },
];

const corStatus: Record<StatusVaga, string> = {
  DRAFT: 'bg-duvida-claro text-duvida',
  PUBLISHED: 'bg-atende-claro text-atende',
  CLOSED: 'bg-linha text-suave',
};

const dataCurta = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

export function MinhasVagasView({ criada }: { criada?: boolean }) {
  const vm = useMinhasVagasViewModel();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold">Vagas</h1>
        <Link href="/contratante/vagas/nova" className="inline-flex min-h-11 items-center rounded-campo bg-azul px-5 font-semibold text-branco hover:bg-azul-escuro">
          Criar vaga
        </Link>
      </div>
      {criada && <Alert tom="sucesso">Rascunho criado. O próximo passo é definir os critérios de seleção.</Alert>}

      <div role="group" aria-label="Filtrar por situação" className="flex flex-wrap gap-2">
        {filtros.map((f) => (
          <button
            key={f.rotulo}
            type="button"
            aria-pressed={vm.filtro === f.valor}
            onClick={() => vm.filtrar(f.valor)}
            className={cn(
              'rounded-full border px-4 py-1.5 font-semibold',
              vm.filtro === f.valor ? 'border-tinta bg-tinta text-branco' : 'border-linha bg-branco text-suave hover:text-tinta',
            )}
          >
            {f.rotulo}
          </button>
        ))}
      </div>

      {vm.carregando && <Carregando rotulo="Carregando vagas" />}
      {vm.erro && (
        <Alert tom="erro" titulo="Não foi possível carregar as vagas." acao={<Button variante="secundario" onClick={vm.recarregar}>Tentar novamente</Button>}>
          {vm.erro}
        </Alert>
      )}
      {vm.vazio && (
        <Vazio
          titulo={vm.filtro ? 'Nenhuma vaga nesta situação' : 'Você ainda não criou vagas'}
          acao={!vm.filtro && <Link href="/contratante/vagas/nova" className="font-semibold text-azul underline underline-offset-4">Criar a primeira vaga</Link>}
        >
          {!vm.filtro && 'Comece pela descrição da vaga. Os critérios de seleção vêm depois, com sugestões da IA para você revisar.'}
        </Vazio>
      )}

      {vm.vagas.length > 0 && (
        <ul className="divide-y divide-linha rounded-bloco border border-linha bg-branco">
          {vm.vagas.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold">{v.titulo}</p>
                <p className="text-sm text-suave">
                  {[v.modalidade && MODALIDADES[v.modalidade], v.localizacao, `criada em ${dataCurta(v.criadaEm)}`].filter(Boolean).join(', ')}
                </p>
              </div>
              <p className="text-sm text-suave">
                <span className="font-semibold text-tinta">{v.totalCandidaturas ?? 0}</span> candidaturas
              </p>
              <span className={cn('rounded-full px-3 py-1 text-sm font-semibold', corStatus[v.status])}>{STATUS_VAGA[v.status]}</span>
            </li>
          ))}
        </ul>
      )}
      {vm.temMais && (
        <Button variante="secundario" onClick={vm.carregarMais} carregando={vm.carregandoMais} className="self-start">
          Carregar mais
        </Button>
      )}
    </section>
  );
}
