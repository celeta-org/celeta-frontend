'use client';

import { Button } from '@/shared/ui/button';
import { Field, Input, Select, Textarea } from '@/shared/ui/field';
import { Alert } from '@/shared/ui/feedback';
import { MODALIDADES, SENIORIDADES } from '../models/vaga';
import { useNovaVagaViewModel } from '../viewmodels/useVagasViewModels';

export function NovaVagaView() {
  const vm = useNovaVagaViewModel();
  const { register } = vm.form;
  return (
    <form onSubmit={vm.onSubmit} noValidate className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-4xl font-extrabold">Nova vaga</h1>
        <p className="mt-2 text-suave">
          A vaga fica como rascunho. Ela só pode ser publicada depois que você revisar e confirmar os critérios de seleção.
        </p>
      </div>
      {vm.erro && <Alert tom="erro">{vm.erro}</Alert>}
      <Field label="Título" erro={vm.erros.titulo?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('titulo')} />}
      </Field>
      <Field
        label="Descrição"
        erro={vm.erros.descricao?.message}
        ajuda="Escreva livremente: atividades, contexto do time e o que é essencial. A IA usa este texto para sugerir critérios."
      >
        {({ id, describedBy, invalid }) => <Textarea id={id} rows={10} aria-describedby={describedBy} aria-invalid={invalid} {...register('descricao')} />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Área (opcional)" erro={vm.erros.areaProfissional?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('areaProfissional')} />}
        </Field>
        <Field label="Localização (opcional)" erro={vm.erros.localizacao?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} placeholder="Cidade, UF" aria-describedby={describedBy} aria-invalid={invalid} {...register('localizacao')} />}
        </Field>
        <Field label="Senioridade" erro={vm.erros.senioridade?.message}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('senioridade')}>
              <option value="">Não informar</option>
              {Object.entries(SENIORIDADES).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Modalidade" erro={vm.erros.modalidade?.message}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('modalidade')}>
              <option value="">Não informar</option>
              {Object.entries(MODALIDADES).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Button type="submit" carregando={vm.salvando} className="self-start">Salvar rascunho</Button>
    </form>
  );
}
