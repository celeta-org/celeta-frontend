'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ApiError, fieldErrors } from '@/shared/models/api';
import { type CadastroForm, cadastroFormSchema, destinoAposEntrar, type Papel } from '../models/sessao';
import { authService } from '../services/auth.service';
import { sessaoKey } from './useSessao';

export function useCadastroViewModel(papelInicial: Papel = 'CANDIDATE') {
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<CadastroForm>({
    resolver: zodResolver(cadastroFormSchema),
    defaultValues: { papel: papelInicial, email: '', senha: '', nomeCompleto: '', nomeContato: '', nomeEmpresa: '', aceiteTermos: false },
  });
  const papel = form.watch('papel');

  const cadastro = useMutation({
    mutationFn: authService.cadastrar,
    onSuccess: (sessao) => {
      qc.setQueryData(sessaoKey, sessao);
      router.replace(destinoAposEntrar(sessao.usuario.papel));
      router.refresh();
    },
    onError: (err) => {
      for (const [campo, mensagem] of Object.entries(fieldErrors(err))) {
        form.setError(campo as keyof CadastroForm, { message: mensagem });
      }
    },
  });

  const erro =
    cadastro.error instanceof ApiError && cadastro.error.code === 'EMAIL_IN_USE'
      ? 'Este e-mail já tem conta. Entre com ele ou use outro.'
      : (cadastro.error?.message ?? null);

  return {
    form,
    papel,
    escolherPapel: (p: Papel) => form.setValue('papel', p),
    erros: form.formState.errors,
    enviando: cadastro.isPending,
    erro,
    onSubmit: form.handleSubmit((v) => cadastro.mutate(v)),
  };
}
