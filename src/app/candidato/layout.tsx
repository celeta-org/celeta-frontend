import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { exigirPapel } from '@/features/auth/services/area.server';
import { AreaHeader } from '@/features/auth/views/AreaHeader';

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function CandidatoLayout({ children }: { children: ReactNode }) {
  await exigirPapel('CANDIDATE');
  return (
    <>
      <AreaHeader inicio="/candidato/perfil" itens={[{ href: '/candidato/perfil', rotulo: 'Meu perfil' }]} />
      <main id="conteudo" className="mx-auto max-w-6xl px-5 py-10">
        {children}
      </main>
    </>
  );
}
