import type { Metadata } from 'next';
import { PerfilContratanteView } from '@/features/perfil/views/PerfilContratanteView';

export const metadata: Metadata = { title: 'Perfil da empresa' };

export default function Page() {
  return <PerfilContratanteView />;
}
