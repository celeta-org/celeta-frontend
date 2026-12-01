import type { Metadata } from 'next';
import { Prose } from '@/shared/ui/prose';

export const metadata: Metadata = { title: 'Política de privacidade', alternates: { canonical: '/privacidade' } };

export default function Privacidade() {
  return (
    <Prose titulo="Política de privacidade" atualizado="28 de novembro de 2026">
      <p>
        A Celeta é um projeto acadêmico. Esta política explica quais dados coletamos, para quê e por quanto tempo, de acordo com a Lei Geral
        de Proteção de Dados (LGPD).
      </p>
      <h2>Dados que coletamos</h2>
      <ul>
        <li>Conta: e-mail e senha (guardada apenas como hash, nunca em texto).</li>
        <li>Candidatos: nome, telefone opcional, área, competências, objetivos, momento de carreira e currículos em PDF.</li>
        <li>Contratantes: nome, empresa, CNPJ opcional, descrição e vagas publicadas.</li>
      </ul>
      <h2>Para que usamos</h2>
      <ul>
        <li>Recomendar vagas compatíveis com o perfil e permitir a busca.</li>
        <li>Analisar a compatibilidade do currículo com os critérios da vaga, com apoio de IA.</li>
        <li>Permitir que o contratante conduza o processo seletivo.</li>
      </ul>
      <h2>Uso de inteligência artificial</h2>
      <p>
        Para a triagem, enviamos ao provedor de IA apenas o texto do currículo sem identificadores diretos (nome, contatos, documentos,
        endereço e links) e os critérios da vaga. A IA não decide contratações nem altera o status de candidaturas.
      </p>
      <h2>Quem vê seus dados</h2>
      <p>
        Na primeira fase, o contratante vê um código no lugar da sua identidade. Nome, contato e currículo original só ficam visíveis se a
        candidatura avançar. Currículos são guardados em área privada e só podem ser abertos por links temporários.
      </p>
      <h2>Retenção e exclusão</h2>
      <p>
        Mantemos os dados enquanto a conta estiver ativa ou enquanto houver processo seletivo em andamento. Para pedir acesso, correção ou
        exclusão, fale com a equipe do projeto.
      </p>
      <h2>O que não fazemos</h2>
      <ul>
        <li>Não usamos ferramentas de análise ou publicidade de terceiros.</li>
        <li>Não vendemos nem compartilhamos dados para outros fins.</li>
      </ul>
    </Prose>
  );
}
