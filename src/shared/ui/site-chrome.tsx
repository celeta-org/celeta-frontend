import Link from 'next/link';
import { Logo } from './logo';

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-5">
      <Logo />
      <nav aria-label="Principal" className="flex flex-1 flex-wrap gap-5 font-semibold text-suave">
        <Link href="/como-funciona" className="hover:text-tinta">Como funciona</Link>
      </nav>
      <div className="flex items-center gap-4">
        <Link href="/login" className="font-semibold text-tinta hover:text-azul">Entrar</Link>
        <Link href="/cadastro" className="inline-flex min-h-11 items-center rounded-campo bg-azul px-5 font-semibold text-branco hover:bg-azul-escuro">
          Criar conta
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-linha">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-8 text-sm text-suave">
        <p>Celeta, projeto acadêmico.</p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-5">
          <Link href="/como-funciona" className="hover:text-tinta">Como funciona</Link>
          <Link href="/privacidade" className="hover:text-tinta">Privacidade</Link>
          <Link href="/termos" className="hover:text-tinta">Termos de uso</Link>
        </nav>
      </div>
    </footer>
  );
}
