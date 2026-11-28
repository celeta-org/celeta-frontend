# Celeta — Frontend

Aplicação web da **Celeta**, plataforma de recrutamento que conecta candidatos a vagas com recomendações personalizadas, pesquisa semântica e triagem assistida por IA em duas fases (fase 1 com identidade oculta, fase 2 identificada).

> Princípio central: **a IA propõe, o humano decide.**

Backend: [celeta-org/celeta-backend](https://github.com/celeta-org/celeta-backend)

---

## Perfis

| Perfil | O que faz |
| --- | --- |
| **Visitante** | Landing, vagas públicas, páginas institucionais e legais. |
| **Candidato** | Perfil e currículos, mural personalizado, busca em linguagem natural, candidatura e acompanhamento de status. |
| **Contratante** | Cria vagas, revisa critérios propostos pela IA, analisa candidatos anonimizados (fase 1), avança e gerencia status (fase 2). |

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript (`strict`) |
| Estilos | TailwindCSS v4 (tokens via `@theme`) |
| Estado de servidor | TanStack Query |
| Formulários | React Hook Form + Zod |
| UI | shadcn/ui (Radix) + lucide-react |
| Testes | Vitest, React Testing Library, MSW, Playwright, axe |
| Qualidade | ESLint (fronteiras MVVM), Prettier, `tsc --noEmit` |
| Deploy | Vercel (plano gratuito) |

## Arquitetura — MVVM com React Hooks

| Camada | Responsabilidade | Onde |
| --- | --- | --- |
| **Model** | Tipos, esquemas Zod, mapeadores DTO→domínio, services HTTP. Sem React. | `features/*/models`, `features/*/services` |
| **ViewModel** | Estado e comportamento da tela. Hooks `use<Tela>ViewModel`. Sem JSX. | `features/*/viewmodels` |
| **View** | Renderização. Só lê o ViewModel e dispara ações. Sem `fetch`. | `features/*/views` |

```
src/
├─ app/            # Rotas: (publico), (auth), candidato/, contratante/
├─ features/       # auth, perfil, vagas, descoberta, candidaturas, triagem
│  └─ <feature>/ { models/ services/ viewmodels/ views/ }
├─ shared/         # ui/, hooks/, lib/, models/
├─ mocks/          # Handlers MSW (contrato da API)
├─ proxy.ts        # Guardas de rota (antigo middleware.ts)
└─ tests/          # E2E (Playwright)
```

## Renderização e SEO

| Rotas | Estratégia | Indexação |
| --- | --- | --- |
| `/`, `/como-funciona`, `/privacidade`, `/termos` | SSG | Indexar |
| `/vagas`, `/vagas/[slug]` | ISR + JSON-LD `JobPosting` | Indexar |
| `/login`, `/cadastro` | SSR | noindex |
| `/candidato/*`, `/contratante/*` | Casca SSR + CSR | noindex |

## Comunicação com o backend

- HTTP REST/JSON via `rewrites` do Next.js (`/api/v1/*` → backend), mantendo cookie de sessão `httpOnly` na mesma origem.
- **Contrato da API em português**, igual às rotas de página (`/auth`, `/vagas`, `/candidato/*`, `/contratante/*`), campos JSON em português (`vagaId`, `statusTriagem`, `justificativa`) e valores de estado em inglês, como no banco. Contrato completo no [README do backend](https://github.com/celeta-org/celeta-backend#api); os mocks MSW seguem esse contrato.
- Upload de currículo em `multipart/form-data` (PDF até 5 MB); visualização por URL assinada de curta duração (rotas `.../url`).
- IA síncrona com timeout (`503` → preenchimento manual / busca textual). O andamento da triagem é acompanhado por **polling** de `statusTriagem` (3–5 s, backoff, pausa em aba oculta).
- Sem WebSockets no MVP.

## Regras inegociáveis

- **Anonimato da fase 1 por construção:** DTOs e tipos distintos (`CandidatoAnonimo` × `CandidatoIdentificado`), nunca por CSS. Nenhum identificador em DOM, URL, `<title>`, logs ou storage.
- **IA sempre como sugestão revisável**, com fallback manual quando indisponível.
- Conteúdo gerado por IA é dado não confiável: nada de `dangerouslySetInnerHTML`.
- Sem tokens em `localStorage`, sem analytics de terceiros.

## Como rodar

Requisitos: Node.js LTS e pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev            # http://localhost:3000
```

Variáveis de ambiente:

| Variável | Descrição |
| --- | --- |
| `API_URL` | URL do backend (usada no servidor e nos rewrites). |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site (metadados, sitemap). |
| `NEXT_PUBLIC_API_MOCKING` | `enabled` para usar mocks MSW sem backend. |

## Scripts

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento. |
| `pnpm build` / `pnpm start` | Build e execução de produção. |
| `pnpm lint` | ESLint. |
| `pnpm typecheck` | `tsc --noEmit`. |
| `pnpm test` | Testes unitários (Vitest). |
| `pnpm test:e2e` | E2E (Playwright). |

## Fluxo de trabalho

- Branch principal: `main`. Trabalho em `feat/*`, `fix/*`, `chore/*`.
- Commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/).
- Todo PR passa no CI: lint → typecheck → testes → build → E2E dos fluxos críticos.

**Definição de pronto:** estados de carregamento/vazio/erro, ViewModel testado, sem violação MVVM nem erro de TS, responsivo, acessível (WCAG 2.1 AA) e sem dado pessoal em URL, título, logs ou storage.

## Cronograma (3 semanas)

1. **Fundação:** setup, CI/deploy, design tokens, autenticação, perfis, criação de vaga sem IA, páginas estáticas.
2. **IA e candidaturas:** estruturação por IA, mural, busca, vagas públicas com SEO, upload e candidatura, triagem fase 1 inicial.
3. **Seleção e validação:** ranking, matriz de critérios, contestação, fase 2, status, testes E2E/anonimato/acessibilidade.

## Contribuidores

| Nome | GitHub |
| --- | --- |
| Marcos Danilo | [@MDanilo0610](https://github.com/MDanilo0610) |
| Rafael Araujo | [@R0f0el](https://github.com/R0f0el) |
| Renan Almeida de Araujo | [@renn1805](https://github.com/renn1805) |

---

Projeto acadêmico.
