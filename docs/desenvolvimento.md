# Guia de desenvolvimento

## Requisitos

- Node.js 22.12 ou mais novo (npm já vem junto).
- O backend rodando em `http://localhost:3333`. Veja o [README do backend](https://github.com/celeta-org/celeta-backend#como-rodar).

O frontend não usa Docker nem banco: ele só conversa com o backend.

## Rodar

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `API_URL` | `http://localhost:3333` | Endereço do backend. Usado pelos `rewrites` e pelos Server Components. |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL pública do site (metadados e sitemap). |

Nenhum segredo vai no frontend. Variáveis `NEXT_PUBLIC_*` ficam visíveis no navegador.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento. |
| `npm run build` / `npm start` | Build e execução de produção. |
| `npm run lint` | Verifica as fronteiras MVVM (`scripts/check-mvvm.mjs`). |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Testes unitários (Vitest). |

O CI roda `lint` → `typecheck` → `test` → `build` em todo PR e em push na `main`.

## Erros comuns

| Sintoma | Causa | O que fazer |
| --- | --- | --- |
| Login/cadastro mostra "Não foi possível conectar" | Backend desligado ou `API_URL` errado | Suba o backend (`npm run dev` no celeta-backend) e confira o `.env.local`. |
| Terminal do Next mostra `ECONNREFUSED 127.0.0.1:3333` | Mesmo caso acima | Idem. |
| Erro 403 em toda ação | Requisição sem `X-Requested-With` | Use sempre o cliente `shared/lib/http`, nunca `fetch` direto. |
| `npm install` falha com `ENOENT package.json` | Você não está na pasta do frontend | `cd celeta-frontend` e confira com `git remote -v`. |
| Mudou o `.env.local` e nada mudou | O Next lê o arquivo só ao iniciar | Pare e rode `npm run dev` de novo. |
| `npm run lint` falha | Violação de MVVM | A mensagem diz o arquivo e a regra. Mova a chamada para o ViewModel/service. |

## Criando uma tela nova

1. **Model** (`features/<x>/models/`): schema Zod da resposta, com os nomes de campo do contrato (português, `camelCase`).
2. **Service** (`features/<x>/services/`): função que chama `http('/rota', schema, {...})`.
3. **ViewModel** (`features/<x>/viewmodels/`): hook com `useQuery`/`useMutation`, formulário e ações. Devolve só dados prontos e funções.
4. **View** (`features/<x>/views/`): componente `"use client"` que recebe tudo do ViewModel.
5. **Página** (`app/.../page.tsx`): compõe a View. Em área privada, o layout já exige o papel.
6. **Teste** (`tests/unit/`): ViewModel com `renderHook` e handler MSW em `/api/v1/...`.

Regras: nada de `dangerouslySetInnerHTML` com texto da IA ou de vaga; nenhum dado pessoal em URL, `<title>`, logs ou `localStorage`; na fase 1 da triagem, só tipos anônimos.

## Fluxo de trabalho

- Branches `feat/*`, `fix/*`, `chore/*` a partir da `main`; PR com CI verde antes do merge.
- Commits em [Conventional Commits](https://www.conventionalcommits.org/pt-br/).
