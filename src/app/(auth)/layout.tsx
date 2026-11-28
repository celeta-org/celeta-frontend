import type { ReactNode } from 'react';
import { Logo } from '@/shared/ui/logo';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto max-w-6xl px-5 py-5">
        <Logo />
      </header>
      <main id="conteudo" className="mx-auto max-w-lg px-5 pb-16 pt-6">
        {children}
      </main>
    </div>
  );
}
