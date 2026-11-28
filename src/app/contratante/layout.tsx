import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { exigirPapel } from '@/features/auth/services/area.server';
import { AreaHeader } from '@/features/auth/views/AreaHeader';

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function ContratanteLayout({ children }: { children: ReactNode }) {
  await exigirPapel('EMPLOYER');
  return (
    <>
      <AreaHeader
        inicio="/contratante/vagas"
        itens={[
          { href: '/contratante/vagas', rotulo: 'Vagas' },
          { href: '/contratante/perfil', rotulo: 'Perfil da empresa' },
        ]}
      />
      <main id="conteudo" className="mx-auto max-w-6xl px-5 py-10">
        {children}
      </main>
    </>
  );
}
