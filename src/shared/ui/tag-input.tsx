'use client';

import { X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

type Props = {
  id: string;
  value: string[];
  onChange: (v: string[]) => void;
  describedBy?: string;
  invalid?: boolean;
  max?: number;
  placeholder?: string;
};

/** Competências como etiquetas: Enter ou vírgula adiciona; Backspace remove a última. */
export function TagInput({ id, value, onChange, describedBy, invalid, max = 50, placeholder }: Props) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const v = draft.trim().replace(/,$/, '');
    if (v && !value.some((x) => x.toLowerCase() === v.toLowerCase()) && value.length < max) onChange([...value, v]);
    setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-campo border border-linha bg-branco p-2 focus-within:border-azul">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-azul-claro px-3 py-1 text-sm font-semibold text-azul-escuro">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remover ${tag}`} className="rounded-full p-0.5 hover:bg-azul/15">
            <X aria-hidden className="size-3.5" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        onBlur={add}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        placeholder={value.length ? '' : placeholder}
        className="min-w-40 flex-1 border-0 bg-transparent px-1 py-1 outline-none"
      />
    </div>
  );
}
