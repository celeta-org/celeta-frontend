import type { Metadata } from 'next';
import { MinhasVagasView } from '@/features/vagas/views/MinhasVagasView';

export const metadata: Metadata = { title: 'Vagas' };

export default async function Page({ searchParams }: { searchParams: Promise<{ criada?: string }> }) {
  const { criada } = await searchParams;
  return <MinhasVagasView criada={criada === '1'} />;
}
