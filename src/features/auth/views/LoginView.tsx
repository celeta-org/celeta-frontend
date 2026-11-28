'use client';

import Link from 'next/link';
import { Button } from '@/shared/ui/button';
import { Field, Input } from '@/shared/ui/field';
import { Alert } from '@/shared/ui/feedback';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';

export function LoginView({ next, expirou }: { next?: string; expirou?: boolean }) {
  const vm = useLoginViewModel(next);
  const { register } = vm.form;

  return (
    <form onSubmit={vm.onSubmit} noValidate className="flex flex-col gap-5">
      <h1 className="text-4xl font-extrabold">Entrar</h1>
      {expirou && <Alert tom="aviso">Sua sessão terminou. Entre de novo para continuar de onde parou.</Alert>}
      {vm.erro && <Alert tom="erro">{vm.erro}</Alert>}
      <Field label="E-mail" erro={vm.erros.email?.message}>
        {({ id, describedBy, invalid }) => (
          <Input id={id} type="email" autoComplete="email" aria-describedby={describedBy} aria-invalid={invalid} {...register('email')} />
        )}
      </Field>
      <Field label="Senha" erro={vm.erros.senha?.message}>
        {({ id, describedBy, invalid }) => (
          <Input id={id} type="password" autoComplete="current-password" aria-describedby={describedBy} aria-invalid={invalid} {...register('senha')} />
        )}
      </Field>
      <Button type="submit" carregando={vm.enviando}>
        Entrar
      </Button>
      <p className="text-suave">
        Ainda não tem conta?{' '}
        <Link href="/cadastro" className="font-semibold text-azul underline underline-offset-4">
          Criar conta
        </Link>
      </p>
    </form>
  );
}
