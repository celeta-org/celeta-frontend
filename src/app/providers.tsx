'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { ApiError } from '@/shared/models/api';

/** RF-A03: 401 numa área autenticada → login, preservando o destino. */
function redirecionarSeSessaoExpirou(err: unknown) {
  if (!(err instanceof ApiError) || err.status !== 401 || typeof window === 'undefined') return;
  const { pathname, search } = window.location;
  if (!pathname.startsWith('/candidato') && !pathname.startsWith('/contratante')) return;
  window.location.assign(`/login?expirou=1&next=${encodeURIComponent(pathname + search)}`);
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: redirecionarSeSessaoExpirou }),
        mutationCache: new MutationCache({ onError: redirecionarSeSessaoExpirou }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
          },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
