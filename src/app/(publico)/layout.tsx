import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '@/shared/ui/site-chrome';

export default function PublicoLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="conteudo">{children}</main>
      <SiteFooter />
    </>
  );
}
