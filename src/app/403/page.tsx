import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/shared/ui/logo';

export const metadata: Metadata = { title: 'Acesso não permitido', robots: { index: false } };

export default function Proibido() {
  return (
    <main id="conteudo" className="mx-auto max-w-xl px-5 py-16">
      <Logo />
      <h1 className="mt-12 text-4xl font-extrabold">Esta área não é do seu perfil</h1>
      <p className="mt-4 text-suave">Sua conta não tem acesso a esta página. Volte para a sua área ou entre com outra conta.</p>
      <div className="mt-8 flex gap-6 font-semibold">
        <Link href="/login" className="text-azul underline underline-offset-4">Ir para a minha área</Link>
        <Link href="/" className="text-azul underline underline-offset-4">Página inicial</Link>
      </div>
    </main>
  );
}
