'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/shared/models/api';
import { authService } from '../services/auth.service';

export const sessaoKey = ['sessao'] as const;

/** Sessão atual (null quando não autenticado). Usada por ilhas cliente e cabeçalhos. */
export function useSessao() {
  return useQuery({
    queryKey: sessaoKey,
    queryFn: async () => {
      try {
        return await authService.sessao();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 60_000,
  });
}

/** Sair: revoga a sessão, limpa todo o cache (evita vazamento entre contas) e volta ao login. */
export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      qc.clear();
      router.replace('/login');
      router.refresh();
    },
  });
}
