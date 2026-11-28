'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';
import { Logo } from '@/shared/ui/logo';
import { useLogout } from '../viewmodels/useSessao';

type Item = { href: string; rotulo: string };

/** Cabeçalho das áreas autenticadas. Sem dados pessoais no título da página. */
export function AreaHeader({ itens, inicio }: { itens: Item[]; inicio: string }) {
  const pathname = usePathname();
  const logout = useLogout();
  return (
    <header className="border-b border-linha bg-branco">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
        <Logo href={inicio} />
        <nav aria-label="Principal" className="flex flex-1 flex-wrap gap-5">
          {itens.map((i) => {
            const ativo = pathname === i.href || pathname.startsWith(`${i.href}/`);
            return (
              <Link
                key={i.href}
                href={i.href}
                aria-current={ativo ? 'page' : undefined}
                className={cn('py-1 font-semibold', ativo ? 'border-b-2 border-azul text-tinta' : 'text-suave hover:text-tinta')}
              >
                {i.rotulo}
              </Link>
            );
          })}
        </nav>
        <Button variante="discreto" onClick={() => logout.mutate()} carregando={logout.isPending}>
          Sair
        </Button>
      </div>
    </header>
  );
}
