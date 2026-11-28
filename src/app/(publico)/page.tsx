import type { Metadata } from 'next';
import Link from 'next/link';
import { FichaCega } from '@/shared/ui/ficha-cega';

export const metadata: Metadata = {
  title: { absolute: 'Celeta — triagem justa, decisão humana' },
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <h1 className="text-[clamp(2.6rem,6vw,4.6rem)] font-extrabold">Primeiro, o que a pessoa sabe fazer.</h1>
          <p className="mt-6 max-w-[34rem] text-xl text-suave">
            Na Celeta, a primeira triagem compara currículos com os critérios da vaga sem mostrar nome, foto ou contato. A IA aponta onde
            cada critério aparece no currículo; quem contrata revisa e decide.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/cadastro" className="inline-flex min-h-12 items-center rounded-campo bg-azul px-6 text-lg font-semibold text-branco hover:bg-azul-escuro">
              Procurar vagas
            </Link>
            <Link
              href="/cadastro?perfil=contratante"
              className="inline-flex min-h-12 items-center rounded-campo border border-tinta/25 bg-branco px-6 text-lg font-semibold hover:border-tinta/60"
            >
              Publicar uma vaga
            </Link>
          </div>
        </div>
        <FichaCega />
      </section>

      <section className="border-y border-linha bg-branco">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-bold">Para quem procura</h2>
            <p className="mt-3 text-suave">
              Conte sua área, competências e momento de carreira. O mural mostra vagas parecidas com o seu perfil, e a busca entende frases
              como “trabalho remoto com atendimento”.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">Para quem contrata</h2>
            <p className="mt-3 text-suave">
              Escreva a vaga do seu jeito. A IA sugere critérios, você ajusta pesos e obrigatoriedade e só então publica. Cada candidato chega
              com evidências por critério.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">O que a IA não faz</h2>
            <p className="mt-3 text-suave">
              Não reprova ninguém sozinha e não muda o status de candidaturas. Quando falta evidência ou a análise falha, o candidato vai para
              revisão humana.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="max-w-2xl text-3xl font-bold">O anonimato é parcial, e a gente diz isso.</h2>
        <p className="mt-4 max-w-prose text-suave">
          Removemos nome, contatos, documentos e links do currículo antes da análise. Ainda assim, o texto pode trazer pistas indiretas. Por
          isso a ocultação vale para a primeira fase, e a decisão final é sempre de uma pessoa.{' '}
          <Link href="/como-funciona" className="font-semibold text-azul underline underline-offset-4">Veja como funciona</Link>.
        </p>
      </section>
    </>
  );
}
