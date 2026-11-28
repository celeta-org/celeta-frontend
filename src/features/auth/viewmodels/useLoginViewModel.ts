'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/models/api';
import { destinoAposEntrar, type LoginForm, loginFormSchema } from '../models/sessao';
import { authService } from '../services/auth.service';
import { sessaoKey } from './useSessao';

export function useLoginViewModel(next?: string | null) {
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<LoginForm>({ resolver: zodResolver(loginFormSchema), defaultValues: { email: '', senha: '' } });

  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: (sessao) => {
      qc.setQueryData(sessaoKey, sessao);
      router.replace(destinoAposEntrar(sessao.usuario.papel, next));
      router.refresh();
    },
  });

  const erro = login.error
    ? login.error instanceof ApiError && login.error.status === 401
      ? 'E-mail ou senha incorretos.'
      : login.error.message
    : null;

  return {
    form,
    erros: form.formState.errors,
    enviando: login.isPending,
    erro,
    onSubmit: form.handleSubmit((v) => login.mutate(v)),
  };
}
