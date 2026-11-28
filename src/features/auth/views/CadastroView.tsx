'use client';

import Link from 'next/link';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';
import { Field, Input } from '@/shared/ui/field';
import { Alert } from '@/shared/ui/feedback';
import type { Papel } from '../models/sessao';
import { useCadastroViewModel } from '../viewmodels/useCadastroViewModel';

const opcoes: { papel: Papel; titulo: string; texto: string }[] = [
  { papel: 'CANDIDATE', titulo: 'Procuro uma vaga', texto: 'Monte seu perfil, envie currículos e acompanhe suas candidaturas.' },
  { papel: 'EMPLOYER', titulo: 'Quero contratar', texto: 'Publique vagas e revise candidatos começando pelas competências.' },
];

export function CadastroView({ papelInicial }: { papelInicial?: Papel }) {
  const vm = useCadastroViewModel(papelInicial);
  const { register } = vm.form;

  return (
    <form onSubmit={vm.onSubmit} noValidate className="flex flex-col gap-5">
      <h1 className="text-4xl font-extrabold">Criar conta</h1>
      {vm.erro && <Alert tom="erro">{vm.erro}</Alert>}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold">Como você vai usar a Celeta?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {opcoes.map((o) => (
            <label
              key={o.papel}
              className={cn(
                'cursor-pointer rounded-bloco border-2 bg-branco p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-azul',
                vm.papel === o.papel ? 'border-azul' : 'border-linha hover:border-tinta/40',
              )}
            >
              <input type="radio" value={o.papel} className="sr-only" {...register('papel')} />
              <span className="block font-display text-lg font-bold">{o.titulo}</span>
              <span className="mt-1 block text-sm text-suave">{o.texto}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {vm.papel === 'CANDIDATE' ? (
        <Field label="Nome completo" erro={vm.erros.nomeCompleto?.message} ajuda="Fica oculto para quem contrata na primeira fase da triagem.">
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeCompleto')} />}
        </Field>
      ) : (
        <>
          <Field label="Seu nome" erro={vm.erros.nomeContato?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeContato')} />}
          </Field>
          <Field label="Empresa" erro={vm.erros.nomeEmpresa?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} autoComplete="organization" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeEmpresa')} />}
          </Field>
        </>
      )}

      <Field label="E-mail" erro={vm.erros.email?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="email" autoComplete="email" aria-describedby={describedBy} aria-invalid={invalid} {...register('email')} />}
      </Field>
      <Field label="Senha" erro={vm.erros.senha?.message} ajuda="Pelo menos 8 caracteres.">
        {({ id, describedBy, invalid }) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={describedBy} aria-invalid={invalid} {...register('senha')} />}
      </Field>

      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-5 accent-azul" aria-invalid={Boolean(vm.erros.aceiteTermos)} {...register('aceiteTermos')} />
          <span>
            Li e aceito os{' '}
            <Link href="/termos" className="font-semibold text-azul underline underline-offset-4">termos de uso</Link> e a{' '}
            <Link href="/privacidade" className="font-semibold text-azul underline underline-offset-4">política de privacidade</Link>, incluindo o uso de IA como apoio
            à triagem, sempre com revisão humana.
          </span>
        </label>
        {vm.erros.aceiteTermos && <p className="mt-1 text-sm font-semibold text-falta">{vm.erros.aceiteTermos.message}</p>}
      </div>

      <Button type="submit" carregando={vm.enviando}>
        Criar conta
      </Button>
      <p className="text-suave">
        Já tem conta?{' '}
        <Link href="/login" className="font-semibold text-azul underline underline-offset-4">Entrar</Link>
      </p>
    </form>
  );
}
