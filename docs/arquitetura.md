# Arquitetura do frontend (como está implementado)

Este documento descreve o código que existe hoje na `main`. Os requisitos completos e o que ainda vai ser feito estão no [PRD](prd-frontend.md).

## Visão geral

```
Navegador ──► Next.js (localhost:3000) ──rewrites /api/v1/*──► Backend (localhost:3333)
              │                                                   │
              └── Server Components ── server-http (com cookie) ──┘
```

- O navegador só fala com o Next.js. Toda chamada para `/api/v1/*` é repassada ao backend pelos `rewrites` do `next.config.ts`.
- Por isso o cookie de sessão (`celeta_sessao`, `httpOnly`) é de mesma origem: sem CORS e sem `SameSite=None`.
- Server Components chamam o backend direto pelo `API_URL`, encaminhando o cookie da requisição (`shared/lib/server-http.ts`).

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19.2, Tailwind CSS v4 (tokens em `@theme`), lucide-react |
| Linguagem | TypeScript `strict` |
| Estado de servidor | TanStack Query |
| Formulários | React Hook Form + Zod 4 + `@hookform/resolvers` |
| Testes | Vitest 5, Testing Library, MSW |
| Qualidade | `scripts/check-mvvm.mjs` (fronteiras MVVM), `tsc --noEmit` |
| CI | GitHub Actions: MVVM → tipos → testes → build |

## MVVM por feature

Cada funcionalidade fica em `src/features/<feature>/` com quatro pastas:

| Pasta | Camada | Regra |
| --- | --- | --- |
| `models/` | Model | Tipos e schemas Zod das respostas da API. Sem React. |
| `services/` | Model | Funções que chamam a API pelo cliente `http`. Sem React. |
| `viewmodels/` | ViewModel | Hooks `use…ViewModel`: estado, queries, mutações, ações. Sem JSX. |
| `views/` | View | Componentes. Só leem o ViewModel. Sem `fetch`, sem services. |

O `npm run lint` roda `scripts/check-mvvm.mjs`, que falha se uma View importar service ou chamar `fetch`, se um ViewModel importar View ou tiver JSX, ou se um Model depender de React/Next.

## Estrutura

```
src/
├─ app/                     # Só rotas e composição
│  ├─ (publico)/            # /, /como-funciona, /privacidade, /termos
│  ├─ (auth)/               # /login, /cadastro
│  ├─ candidato/            # /candidato/perfil (layout exige papel CANDIDATE)
│  ├─ contratante/          # /contratante/perfil, /vagas, /vagas/nova (papel EMPLOYER)
│  ├─ 403/ · not-found.tsx · error.tsx
│  ├─ robots.ts · sitemap.ts
│  ├─ providers.tsx         # QueryClient
│  └─ globals.css           # Tokens do design
├─ features/
│  ├─ auth/                 # sessão, login, cadastro, logout, guarda de papel
│  ├─ perfil/               # perfil do candidato e do contratante
│  └─ vagas/                # minhas vagas e criação de rascunho
├─ shared/
│  ├─ lib/                  # http, server-http, env, cn
│  ├─ models/api.ts         # ApiError e schema de erro { code, message, details? }
│  └─ ui/                   # Button, Field/Input/Textarea/Select, TagInput, feedback, FichaCega, Logo…
└─ proxy.ts                 # Guarda de rota barata (antigo middleware.ts)
```

## Cliente HTTP (`shared/lib/http.ts`)

Todo acesso à API passa por ele:

- Base `/api/v1` no navegador (mesma origem).
- Envia `X-Requested-With: XMLHttpRequest` sempre. O backend recusa com 403 qualquer POST/PUT/PATCH/DELETE sem esse cabeçalho (CSRF).
- Converte erros `{ code, message, details? }` em `ApiError`, com `fieldErrors` para marcar campos do formulário.
- Falha de rede vira `ApiError` com código `NETWORK_ERROR` e mensagem em português.
- Valida a resposta com o schema Zod passado. Se o backend mudar o contrato, o erro aparece aqui.

## Autenticação e acesso

Três camadas, da mais barata para a autoritativa:

1. **`src/proxy.ts`**: em `/candidato/*` e `/contratante/*`, sem o cookie `celeta_sessao` → redireciona para `/login?next=<destino>`.
2. **Layouts de servidor** (`features/auth/services/area.server.ts`, `exigirPapel`): consultam `GET /auth/sessao`; sessão inválida → login; papel errado → `/403`.
3. **Backend**: valida sessão e papel em toda requisição. Esconder botão não é controle de acesso.

Depois do login, `destinoAposEntrar` respeita o `?next=` (só caminhos internos) ou manda para a área do papel. No logout o cache do TanStack Query é limpo inteiro.

## Renderização e SEO

| Rotas | Como renderiza | Indexação |
| --- | --- | --- |
| `/`, `/como-funciona`, `/privacidade`, `/termos` | Estático | Indexar (estão no `sitemap.ts`) |
| `/login`, `/cadastro` | Servidor | `noindex` |
| `/candidato/*`, `/contratante/*` | Casca no servidor + dados no cliente | `noindex` (metadados e `X-Robots-Tag`) |

O `next.config.ts` também define cabeçalhos de segurança: CSP restritiva (`connect-src 'self'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`.

## Design

A identidade visual usa a "tarja" de redação como motivo: a fase cega da triagem é mostrada como uma ficha com dados tarjados (`shared/ui/ficha-cega.tsx`).

| Token | Cor | Uso |
| --- | --- | --- |
| `papel` | `#F5F6F8` | Fundo |
| `tinta` | `#161B33` | Texto e tarjas |
| `azul` | `#2F3FD0` | Ações e links |
| `atende` | `#0F7B5F` | Critério atendido |
| `falta` | `#B3261E` | Critério não atendido / erro |
| `duvida` | `#8A5A00` | Evidência insuficiente |

Fontes: Bricolage Grotesque (títulos) e Source Sans 3 (texto), carregadas por `next/font`, sem CDN externa.

## Testes

- `tests/unit/http.test.ts`: cliente HTTP (cabeçalho CSRF, conversão de erro, falha de rede).
- `tests/unit/models.test.ts`: schemas e `destinoAposEntrar`.
- `tests/unit/login-viewmodel.test.tsx`: ViewModel de login com MSW.
- `tests/setup/`: MSW (handlers no caminho relativo `/api/v1`), mock do router e `render` com QueryClient.
