import type { Metadata } from 'next';
import { Prose } from '@/shared/ui/prose';

export const metadata: Metadata = {
  title: 'Como funciona a triagem',
  description: 'Triagem em duas fases: primeiro competências, sem identidade; depois avaliação humana com dados completos.',
  alternates: { canonical: '/como-funciona' },
};

const etapas = [
  {
    titulo: 'Quem contrata define os critérios',
    texto:
      'A descrição da vaga vira uma lista de critérios sugerida pela IA. Cada critério é obrigatório ou desejável e tem um peso. Nada vale até que quem contrata revise e confirme.',
  },
  {
    titulo: 'O currículo é analisado sem identidade',
    texto:
      'Antes da análise, removemos nome, e-mail, telefone, documentos, endereço e links. A IA indica, para cada critério, se o currículo atende, não atende ou não traz evidência suficiente, citando o trecho.',
  },
  {
    titulo: 'O backend calcula o resultado',
    texto:
      'A pontuação considera só os critérios com resposta conclusiva. Se falta evidência em um critério obrigatório, ou se a análise falha, o candidato vai para revisão necessária, nunca para reprovação automática.',
  },
  {
    titulo: 'Uma pessoa decide quem avança',
    texto:
      'Quem contrata revisa a lista, pode contestar a classificação com justificativa e escolhe quem avança. Só então nome, contato e currículo original são liberados para a segunda fase.',
  },
];

export default function ComoFunciona() {
  return (
    <Prose titulo="Como a triagem funciona">
      <p className="text-xl text-suave">
        A Celeta separa duas perguntas que costumam se misturar: a pessoa tem as competências da vaga? E, depois, quem é ela?
      </p>
      <ol className="mt-4 flex flex-col gap-8">
        {etapas.map((e, i) => (
          <li key={e.titulo} className="grid grid-cols-[3rem_1fr] gap-x-4">
            <span aria-hidden className="font-display text-4xl font-extrabold text-azul">{i + 1}</span>
            <div>
              <h2 className="!mt-0 text-2xl font-bold">{e.titulo}</h2>
              <p className="mt-2 text-suave">{e.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2>Limites que você deve conhecer</h2>
      <ul>
        <li>O anonimato é parcial: o texto do currículo pode conter pistas indiretas sobre a identidade.</li>
        <li>A análise da IA é um apoio à decisão, não uma decisão de contratação.</li>
        <li>Os critérios devem tratar de competências pertinentes à vaga; atributos pessoais não entram na triagem.</li>
      </ul>
    </Prose>
  );
}
