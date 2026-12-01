import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginView } from '@/features/auth/views/LoginView';
import { sessaoAtual } from '@/features/auth/services/sessao.server';
import { destinoAposEntrar } from '@/features/auth/models/sessao';

export const metadata: Metadata = { title: 'Entrar', robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; expirou?: string }> }) {
  const { next, expirou } = await searchParams;
  const sessao = await sessaoAtual();
  if (sessao) redirect(destinoAposEntrar(sessao.usuario.papel, next));
  return <LoginView next={next} expirou={expirou === '1'} />;
}
