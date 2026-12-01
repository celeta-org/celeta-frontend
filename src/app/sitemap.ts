import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/lib/env';

/** Só páginas indexáveis. As vagas públicas entram no PR de descoberta. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/como-funciona', '/privacidade', '/termos'].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' }));
}
