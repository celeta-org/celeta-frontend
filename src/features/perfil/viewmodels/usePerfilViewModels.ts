'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { type FieldValues, type Path, useForm, type UseFormSetError } from 'react-hook-form';
import { ApiError, fieldErrors } from '@/shared/models/api';
import {
  candidatoParaForm,
  contratanteParaForm,
  type PerfilCandidatoForm,
  perfilCandidatoFormSchema,
  type PerfilContratanteForm,
  perfilContratanteFormSchema,
} from '../models/perfil';
import { perfilKeys, perfilService } from '../services/perfil.service';

/** Mapeia erros de campo do backend (nomes da API) para o formulário. */
function aplicarErros<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>) {
  for (const [campo, mensagem] of Object.entries(fieldErrors(err))) setError(campo as Path<T>, { message: mensagem });
}

export function usePerfilCandidatoViewModel() {
  const qc = useQueryClient();
  const perfil = useQuery({ queryKey: perfilKeys.candidato, queryFn: perfilService.candidato });
  const form = useForm<PerfilCandidatoForm>({ resolver: zodResolver(perfilCandidatoFormSchema) });

  useEffect(() => {
    if (perfil.data) form.reset(candidatoParaForm(perfil.data));
  }, [perfil.data, form]);

  const salvar = useMutation({
    mutationFn: perfilService.salvarCandidato,
    onSuccess: (data) => {
      qc.setQueryData(perfilKeys.candidato, data);
      qc.invalidateQueries({ queryKey: ['sessao'] });
    },
    onError: (err) => aplicarErros<PerfilCandidatoForm>(err, form.setError),
  });

  const faltando = useMemo(() => {
    const p = perfil.data;
    if (!p) return [];
    const f: string[] = [];
    if (!p.areaProfissional) f.push('área profissional');
    if (!p.competencias.length) f.push('competências');
    if (!p.objetivos) f.push('objetivos');
    if (!p.momentoCarreira) f.push('momento de carreira');
    return f;
  }, [perfil.data]);

  return {
    form,
    erros: form.formState.errors,
    carregando: perfil.isPending,
    erroCarregamento: perfil.error?.message ?? null,
    recarregar: () => perfil.refetch(),
    completo: perfil.data?.perfilCompleto ?? false,
    faltando,
    salvando: salvar.isPending,
    salvo: salvar.isSuccess && !form.formState.isDirty,
    erroSalvar: salvar.error && !Object.keys(fieldErrors(salvar.error)).length ? salvar.error.message : null,
    onSubmit: form.handleSubmit((v) => salvar.mutate(v)),
  };
}

export function usePerfilContratanteViewModel() {
  const qc = useQueryClient();
  const perfil = useQuery({ queryKey: perfilKeys.contratante, queryFn: perfilService.contratante });
  const form = useForm<PerfilContratanteForm>({ resolver: zodResolver(perfilContratanteFormSchema) });

  useEffect(() => {
    if (perfil.data) form.reset(contratanteParaForm(perfil.data));
  }, [perfil.data, form]);

  const salvar = useMutation({
    mutationFn: perfilService.salvarContratante,
    onSuccess: (data) => qc.setQueryData(perfilKeys.contratante, data),
    onError: (err) => aplicarErros<PerfilContratanteForm>(err, form.setError),
  });

  return {
    form,
    erros: form.formState.errors,
    carregando: perfil.isPending,
    erroCarregamento: perfil.error?.message ?? null,
    recarregar: () => perfil.refetch(),
    salvando: salvar.isPending,
    salvo: salvar.isSuccess && !form.formState.isDirty,
    erroSalvar:
      salvar.error instanceof ApiError && salvar.error.code === 'CNPJ_IN_USE'
        ? 'Este CNPJ já está cadastrado em outra conta.'
        : salvar.error && !Object.keys(fieldErrors(salvar.error)).length
          ? salvar.error.message
          : null,
    onSubmit: form.handleSubmit((v) => salvar.mutate(v)),
  };
}
