import type { Metadata } from 'next';
import { Prose } from '@/shared/ui/prose';

export const metadata: Metadata = { title: 'Termos de uso', alternates: { canonical: '/termos' } };

export default function Termos() {
  return (
    <Prose titulo="Termos de uso" atualizado="28 de novembro de 2026">
      <p>Ao criar uma conta na Celeta, você concorda com estes termos. A plataforma é um protótipo acadêmico, sem garantia de disponibilidade.</p>
      <h2>Contas</h2>
      <ul>
        <li>Cada pessoa usa a própria conta e é responsável pela senha.</li>
        <li>As informações do perfil e dos currículos devem ser verdadeiras.</li>
      </ul>
      <h2>Vagas e critérios</h2>
      <ul>
        <li>Vagas devem descrever oportunidades reais.</li>
        <li>Critérios de seleção tratam de competências pertinentes à vaga. É proibido usar idade, gênero, origem, estado civil, religião ou outros atributos protegidos.</li>
      </ul>
      <h2>Triagem com IA</h2>
      <p>
        A análise automática é um apoio à decisão. O contratante é responsável por revisar os resultados, contestar classificações quando
        necessário e tomar a decisão final.
      </p>
      <h2>Uso indevido</h2>
      <p>Contas que tentem acessar dados de terceiros, burlar a ocultação da primeira fase ou sobrecarregar o serviço podem ser desativadas.</p>
    </Prose>
  );
}
