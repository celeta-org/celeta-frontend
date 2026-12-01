import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/candidato', '/contratante', '/login', '/cadastro', '/api', '/403'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
