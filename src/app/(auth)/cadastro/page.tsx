import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { destinoAposEntrar } from '@/features/auth/models/sessao';
import { sessaoAtual } from '@/features/auth/services/sessao.server';
import { CadastroView } from '@/features/auth/views/CadastroView';

export const metadata: Metadata = { title: 'Criar conta', robots: { index: false, follow: false } };

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ perfil?: string }> }) {
  const { perfil } = await searchParams;
  const sessao = await sessaoAtual();
  if (sessao) redirect(destinoAposEntrar(sessao.usuario.papel));
  return <CadastroView papelInicial={perfil === 'contratante' ? 'EMPLOYER' : 'CANDIDATE'} />;
}
