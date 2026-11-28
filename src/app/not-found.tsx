import Link from 'next/link';
import { Logo } from '@/shared/ui/logo';

export const metadata = { title: 'Página não encontrada', robots: { index: false } };

export default function NotFound() {
  return (
    <main id="conteudo" className="mx-auto max-w-xl px-5 py-16">
      <Logo />
      <h1 className="mt-12 text-4xl font-extrabold">Página não encontrada</h1>
      <p className="mt-4 text-suave">O endereço pode estar errado ou a página foi removida, como uma vaga encerrada.</p>
      <Link href="/" className="mt-8 inline-block font-semibold text-azul underline underline-offset-4">Voltar ao início</Link>
    </main>
  );
}
