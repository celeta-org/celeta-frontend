import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:3333';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // As fronteiras MVVM são verificadas por `npm run lint` (scripts/check-mvvm.mjs).
  eslint: { ignoreDuringBuilds: true },
  // Mesma origem para o cookie de sessão: /api/v1/* é encaminhado ao backend.
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API_URL}/api/v1/:path*` }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/candidato/:path*', headers: noindex },
      { source: '/contratante/:path*', headers: noindex },
      { source: '/login', headers: noindex },
      { source: '/cadastro', headers: noindex },
    ];
  },
};

export default nextConfig;
