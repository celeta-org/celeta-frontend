import type { ReactNode } from 'react';

/** Página de texto longo (institucional e legal). */
export function Prose({ titulo, atualizado, children }: { titulo: string; atualizado?: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-8">
      <h1 className="text-[clamp(2.2rem,5vw,3.4rem)] font-extrabold">{titulo}</h1>
      {atualizado && <p className="mt-3 text-sm text-suave">Atualizado em {atualizado}</p>}
      <div className="mt-8 flex flex-col gap-5 text-[1.0625rem] leading-relaxed [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
        {children}
      </div>
    </article>
  );
}
