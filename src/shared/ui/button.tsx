import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

type Variant = 'primario' | 'secundario' | 'discreto' | 'perigo';

const styles: Record<Variant, string> = {
  primario: 'bg-azul text-branco hover:bg-azul-escuro disabled:bg-azul/50',
  secundario: 'border border-tinta/25 bg-branco text-tinta hover:border-tinta/60 disabled:text-suave',
  discreto: 'text-azul underline-offset-4 hover:underline disabled:text-suave',
  perigo: 'bg-falta text-branco hover:bg-falta/90 disabled:bg-falta/50',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variant; carregando?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variante = 'primario', carregando = false, className, disabled, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-campo px-5 font-semibold transition-colors disabled:cursor-not-allowed',
        variante === 'discreto' && 'min-h-0 px-0',
        styles[variante],
        className,
      )}
      {...rest}
    >
      {carregando && (
        <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
      )}
      {children}
    </button>
  );
});
