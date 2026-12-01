import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

const control =
  'w-full rounded-campo border border-linha bg-branco px-3 py-2.5 text-tinta placeholder:text-suave/70 ' +
  'aria-[invalid=true]:border-falta focus-visible:border-azul disabled:bg-papel';

type FieldProps = { label: string; erro?: string; ajuda?: ReactNode; children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode };

/** Rótulo, ajuda e erro associados ao controle (acessibilidade por padrão). */
export function Field({ label, erro, ajuda, children }: FieldProps) {
  const id = useId();
  const ajudaId = ajuda ? `${id}-ajuda` : undefined;
  const erroId = erro ? `${id}-erro` : undefined;
  const describedBy = [ajudaId, erroId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {ajuda && (
        <p id={ajudaId} className="text-sm text-suave">
          {ajuda}
        </p>
      )}
      {children({ id, describedBy, invalid: Boolean(erro) })}
      {erro && (
        <p id={erroId} className="text-sm font-semibold text-falta">
          {erro}
        </p>
      )}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn(control, className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...p },
  ref,
) {
  return <textarea ref={ref} className={cn(control, 'min-h-32 leading-relaxed', className)} {...p} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, ...p }, ref) {
  return <select ref={ref} className={cn(control, 'appearance-auto', className)} {...p} />;
});
