'use client';

import { Button } from '@/shared/ui/button';

/** Erro inesperado: mostra caminho de volta, sem detalhes técnicos nem dados pessoais. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="conteudo" className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-4xl font-extrabold">Algo deu errado</h1>
      <p className="mt-4 text-suave">Não conseguimos carregar esta página. Tente de novo; se continuar, volte mais tarde.</p>
      <div className="mt-8 flex items-center gap-6">
        <Button onClick={reset}>Tentar novamente</Button>
        <a href="/" className="font-semibold text-azul underline underline-offset-4">Voltar ao início</a>
      </div>
    </main>
  );
}
