'use client';

import { Controller } from 'react-hook-form';
import { Button } from '@/shared/ui/button';
import { Field, Input, Select, Textarea } from '@/shared/ui/field';
import { Alert, Carregando } from '@/shared/ui/feedback';
import { TagInput } from '@/shared/ui/tag-input';
import { MOMENTOS } from '../models/perfil';
import { usePerfilCandidatoViewModel } from '../viewmodels/usePerfilViewModels';

export function PerfilCandidatoView() {
  const vm = usePerfilCandidatoViewModel();
  const { register, control } = vm.form;

  if (vm.carregando) return <Carregando rotulo="Carregando seu perfil" linhas={6} />;
  if (vm.erroCarregamento)
    return (
      <Alert tom="erro" titulo="Não foi possível carregar seu perfil." acao={<Button variante="secundario" onClick={vm.recarregar}>Tentar novamente</Button>}>
        {vm.erroCarregamento}
      </Alert>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,40rem)_1fr]">
      <form onSubmit={vm.onSubmit} noValidate className="flex flex-col gap-6">
        <div>
          <h1 className="text-4xl font-extrabold">Seu perfil profissional</h1>
          <p className="mt-2 max-w-prose text-suave">
            É daqui que saem as vagas recomendadas para você. Quem contrata não vê seu nome nem seu contato na primeira fase.
          </p>
        </div>

        {!vm.completo && vm.faltando.length > 0 && (
          <Alert tom="aviso" titulo="Complete o perfil para melhorar suas recomendações">
            Falta preencher: {vm.faltando.join(', ')}.
          </Alert>
        )}
        {vm.erroSalvar && <Alert tom="erro">{vm.erroSalvar}</Alert>}

        <Field label="Nome completo" erro={vm.erros.nomeCompleto?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeCompleto')} />}
        </Field>
        <Field label="Telefone (opcional)" erro={vm.erros.telefone?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} type="tel" autoComplete="tel" aria-describedby={describedBy} aria-invalid={invalid} {...register('telefone')} />}
        </Field>
        <Field label="Área profissional" erro={vm.erros.areaProfissional?.message} ajuda="Por exemplo: Tecnologia, Finanças, Atendimento.">
          {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('areaProfissional')} />}
        </Field>
        <Field label="Competências" erro={vm.erros.competencias?.message} ajuda="Digite e pressione Enter para adicionar cada uma.">
          {({ id, describedBy, invalid }) => (
            <Controller
              control={control}
              name="competencias"
              render={({ field }) => (
                <TagInput id={id} value={field.value ?? []} onChange={field.onChange} describedBy={describedBy} invalid={invalid} placeholder="React, Excel, atendimento ao cliente…" />
              )}
            />
          )}
        </Field>
        <Field label="Momento de carreira" erro={vm.erros.momentoCarreira?.message}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('momentoCarreira')}>
              <option value="">Selecione</option>
              {Object.entries(MOMENTOS).map(([v, rotulo]) => (
                <option key={v} value={v}>{rotulo}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Objetivos" erro={vm.erros.objetivos?.message} ajuda="Que tipo de trabalho você procura agora?">
          {({ id, describedBy, invalid }) => <Textarea id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('objetivos')} />}
        </Field>

        <div className="flex items-center gap-4">
          <Button type="submit" carregando={vm.salvando}>Salvar perfil</Button>
          <p aria-live="polite" className="font-semibold text-atende">{vm.salvo ? 'Perfil salvo.' : ''}</p>
        </div>
      </form>

      <aside className="h-fit rounded-bloco border border-linha bg-branco p-5 lg:sticky lg:top-6">
        <h2 className="text-lg font-bold">O que quem contrata vê primeiro</h2>
        <p className="mt-2 text-[0.95rem] text-suave">
          Na primeira fase, sua candidatura aparece com um código, sem nome, foto ou contato. A análise compara suas competências com os
          critérios da vaga. Sua identidade só é liberada se você avançar.
        </p>
      </aside>
    </div>
  );
}
