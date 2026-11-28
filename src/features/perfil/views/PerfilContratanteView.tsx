'use client';

import { Button } from '@/shared/ui/button';
import { Field, Input, Textarea } from '@/shared/ui/field';
import { Alert, Carregando } from '@/shared/ui/feedback';
import { usePerfilContratanteViewModel } from '../viewmodels/usePerfilViewModels';

export function PerfilContratanteView() {
  const vm = usePerfilContratanteViewModel();
  const { register } = vm.form;

  if (vm.carregando) return <Carregando rotulo="Carregando o perfil da empresa" linhas={5} />;
  if (vm.erroCarregamento)
    return (
      <Alert tom="erro" titulo="Não foi possível carregar o perfil." acao={<Button variante="secundario" onClick={vm.recarregar}>Tentar novamente</Button>}>
        {vm.erroCarregamento}
      </Alert>
    );

  return (
    <form onSubmit={vm.onSubmit} noValidate className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-4xl font-extrabold">Perfil da empresa</h1>
        <p className="mt-2 text-suave">O nome da empresa aparece nas vagas publicadas.</p>
      </div>
      {vm.erroSalvar && <Alert tom="erro">{vm.erroSalvar}</Alert>}
      <Field label="Seu nome" erro={vm.erros.nomeContato?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeContato')} />}
      </Field>
      <Field label="Empresa" erro={vm.erros.nomeEmpresa?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} autoComplete="organization" aria-describedby={describedBy} aria-invalid={invalid} {...register('nomeEmpresa')} />}
      </Field>
      <Field label="CNPJ (opcional)" erro={vm.erros.cnpj?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} inputMode="numeric" aria-describedby={describedBy} aria-invalid={invalid} {...register('cnpj')} />}
      </Field>
      <Field label="Sobre a empresa" erro={vm.erros.descricao?.message}>
        {({ id, describedBy, invalid }) => <Textarea id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register('descricao')} />}
      </Field>
      <div className="flex items-center gap-4">
        <Button type="submit" carregando={vm.salvando}>Salvar perfil</Button>
        <p aria-live="polite" className="font-semibold text-atende">{vm.salvo ? 'Perfil salvo.' : ''}</p>
      </div>
    </form>
  );
}
