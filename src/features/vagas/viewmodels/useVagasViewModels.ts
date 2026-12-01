'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { fieldErrors } from '@/shared/models/api';
import { type NovaVagaForm, novaVagaFormSchema, type StatusVaga } from '../models/vaga';
import { vagaKeys, vagasService } from '../services/vagas.service';

export function useMinhasVagasViewModel() {
  const [filtro, setFiltro] = useState<StatusVaga | undefined>(undefined);
  const q = useInfiniteQuery({
    queryKey: vagaKeys.lista(filtro),
    queryFn: ({ pageParam }) => vagasService.listar(filtro, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const vagas = q.data?.pages.flatMap((p) => p.items) ?? [];
  return {
    filtro,
    filtrar: setFiltro,
    vagas,
    carregando: q.isPending,
    erro: q.error?.message ?? null,
    recarregar: () => q.refetch(),
    temMais: q.hasNextPage,
    carregandoMais: q.isFetchingNextPage,
    carregarMais: () => q.fetchNextPage(),
    vazio: !q.isPending && !q.error && vagas.length === 0,
  };
}

export function useNovaVagaViewModel() {
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<NovaVagaForm>({
    resolver: zodResolver(novaVagaFormSchema),
    defaultValues: { titulo: '', descricao: '', areaProfissional: '', senioridade: '', modalidade: '', localizacao: '' },
  });
  const criar = useMutation({
    mutationFn: vagasService.criar,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vagas', 'contratante'] });
      router.push('/contratante/vagas?criada=1');
    },
    onError: (err) => {
      for (const [campo, mensagem] of Object.entries(fieldErrors(err))) form.setError(campo as Path<NovaVagaForm>, { message: mensagem });
    },
  });
  return {
    form,
    erros: form.formState.errors,
    salvando: criar.isPending,
    erro: criar.error && !Object.keys(fieldErrors(criar.error)).length ? criar.error.message : null,
    onSubmit: form.handleSubmit((v) => criar.mutate(v)),
  };
}
