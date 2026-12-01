import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type Tom = 'info' | 'erro' | 'sucesso' | 'aviso';
const tons: Record<Tom, string> = {
  info: 'border-azul/30 bg-azul-claro',
  erro: 'border-falta/30 bg-falta-claro',
  sucesso: 'border-atende/30 bg-atende-claro',
  aviso: 'border-duvida/30 bg-duvida-claro',
};

export function Alert({ tom = 'info', titulo, children, acao }: { tom?: Tom; titulo?: string; children?: ReactNode; acao?: ReactNode }) {
  return (
    <div role={tom === 'erro' ? 'alert' : 'status'} className={cn('rounded-bloco border px-4 py-3', tons[tom])}>
      {titulo && <p className="font-semibold">{titulo}</p>}
      {children && <div className="text-[0.95rem]">{children}</div>}
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-campo bg-linha/70', className)} />;
}

export function Carregando({ rotulo = 'Carregando…', linhas = 3 }: { rotulo?: string; linhas?: number }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">{rotulo}</span>
      {Array.from({ length: linhas }, (_, i) => (
        <Skeleton key={i} className={i === 0 ? 'h-7 w-1/2' : 'h-5 w-full'} />
      ))}
    </div>
  );
}

export function Vazio({ titulo, children, acao }: { titulo: string; children?: ReactNode; acao?: ReactNode }) {
  return (
    <div className="rounded-bloco border border-dashed border-linha bg-branco px-6 py-10">
      <h2 className="text-xl font-bold">{titulo}</h2>
      {children && <p className="mt-2 max-w-prose text-suave">{children}</p>}
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}
