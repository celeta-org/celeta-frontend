import type { Metadata } from 'next';
import { PerfilCandidatoView } from '@/features/perfil/views/PerfilCandidatoView';

export const metadata: Metadata = { title: 'Meu perfil' };

export default function Page() {
  return <PerfilCandidatoView />;
}
