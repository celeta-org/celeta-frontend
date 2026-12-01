import type { Metadata } from 'next';
import { Bricolage_Grotesque, Source_Sans_3 } from 'next/font/google';
import type { ReactNode } from 'react';
import { SITE_URL } from '@/shared/lib/env';
import { Providers } from './providers';
import './globals.css';

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' });
const source = Source_Sans_3({ subsets: ['latin'], variable: '--font-source', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Celeta — triagem justa, decisão humana', template: '%s | Celeta' },
  description:
    'Plataforma de recrutamento em que a primeira triagem olha só para competências. A IA sugere, quem contrata decide.',
  openGraph: { siteName: 'Celeta', locale: 'pt_BR', type: 'website' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${source.variable}`}>
      <body className="min-h-dvh bg-papel">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-branco focus:p-3">
          Pular para o conteúdo
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
