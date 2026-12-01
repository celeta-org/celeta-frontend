import { Check, CircleHelp, X } from 'lucide-react';
import type { CSSProperties } from 'react';

type Resultado = 'atende' | 'falta' | 'duvida';
const criterios: { nome: string; tipo: string; resultado: Resultado; evidencia: string }[] = [
  { nome: 'Atendimento ao cliente', tipo: 'Obrigatório', resultado: 'atende', evidencia: '“4 anos no suporte de uma operadora”' },
  { nome: 'Excel intermediário', tipo: 'Obrigatório', resultado: 'atende', evidencia: '“relatórios mensais com tabelas dinâmicas”' },
  { nome: 'Inglês para leitura', tipo: 'Desejável', resultado: 'duvida', evidencia: 'O currículo não menciona.' },
];
const icone = {
  atende: <Check aria-hidden className="size-4" />,
  falta: <X aria-hidden className="size-4" />,
  duvida: <CircleHelp aria-hidden className="size-4" />,
};
const cor = { atende: 'text-atende bg-atende-claro', falta: 'text-falta bg-falta-claro', duvida: 'text-duvida bg-duvida-claro' };
const rotulo = { atende: 'Atende', falta: 'Não atende', duvida: 'Evidência insuficiente' };

/** Ficha de candidatura como o contratante a vê na primeira fase: identidade tarjada, critérios à vista. */
export function FichaCega() {
  const tarja = (w: string, i: number): CSSProperties => ({ width: w, animationDelay: `${300 + i * 140}ms` });
  return (
    <figure className="rounded-bloco border border-linha bg-branco p-6 shadow-[0_1px_0_var(--color-linha),0_18px_40px_-24px_rgb(22_27_51/0.35)]">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-display text-xl font-bold">Candidato #A7F3</p>
        <p className="text-sm text-suave">Fase 1, identidade oculta</p>
      </div>
      <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-2 text-[0.95rem]">
        <dt className="text-suave">Nome</dt>
        <dd><span className="tarja tarja-anima" style={tarja('11rem', 0)} /><span className="sr-only">oculto</span></dd>
        <dt className="text-suave">E-mail</dt>
        <dd><span className="tarja tarja-anima" style={tarja('13rem', 1)} /><span className="sr-only">oculto</span></dd>
        <dt className="text-suave">Telefone</dt>
        <dd><span className="tarja tarja-anima" style={tarja('7rem', 2)} /><span className="sr-only">oculto</span></dd>
      </dl>
      <ul className="mt-6 flex flex-col gap-3 border-t border-linha pt-5">
        {criterios.map((c) => (
          <li key={c.nome} className="grid grid-cols-[auto_1fr] gap-x-3">
            <span className={`mt-0.5 inline-flex size-6 items-center justify-center rounded-full ${cor[c.resultado]}`}>{icone[c.resultado]}</span>
            <div>
              <p className="font-semibold">
                {c.nome} <span className="font-normal text-suave">({c.tipo.toLowerCase()})</span>
              </p>
              <p className="text-sm text-suave">
                <span className="sr-only">{rotulo[c.resultado]}: </span>
                {c.evidencia}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-5 text-sm text-suave">Sugestão da IA: elegível. Quem decide é você.</figcaption>
    </figure>
  );
}
