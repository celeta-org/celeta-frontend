import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'celeta_sessao';

/**
 * Verificação barata: sem cookie de sessão, áreas privadas vão para o login
 * preservando o destino. A verificação de papel e validade fica nos layouts
 * de servidor e, de forma autoritativa, no backend.
 */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!req.cookies.has(SESSION_COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  const headers = new Headers(req.headers);
  headers.set('x-pathname', pathname + search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ['/candidato/:path*', '/contratante/:path*'] };
