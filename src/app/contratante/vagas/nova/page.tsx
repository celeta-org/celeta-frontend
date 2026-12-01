import type { Metadata } from 'next';
import { NovaVagaView } from '@/features/vagas/views/NovaVagaView';

export const metadata: Metadata = { title: 'Nova vaga' };

export default function Page() {
  return <NovaVagaView />;
}
