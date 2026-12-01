# Estado atual e próximos passos

Atualizado em 01/12/2026.

## Pronto (PR #1, na `main`)

| Área | O que tem |
| --- | --- |
| Fundação | Next.js 16, Tailwind v4 com tokens, cliente HTTP com CSRF e erros tipados, `rewrites` para o backend, cabeçalhos de segurança, CI. |
| Páginas públicas | Landing, Como funciona, Privacidade, Termos, `robots.txt`, `sitemap.xml`, 403, 404 e erro. |
| Autenticação | Cadastro (candidato ou contratante), login com `?next=`, logout limpando cache, guarda no `proxy.ts` e nos layouts por papel. |
| Perfis | Formulário do candidato (área, competências em tags, objetivos, momento de carreira) e do contratante. |
| Vagas | Lista das vagas do contratante com status e criação de rascunho. |
| Testes | Cliente HTTP, models e ViewModel de login. |

## Próximos PRs

**PR 2 — vagas com IA e lado do candidato**
- Assistente de vaga: sugestão de critérios pela IA, revisão, confirmação, publicação, encerramento e preenchimento manual quando a IA falha (503).
- Páginas públicas `/vagas` e `/vagas/[slug]` com ISR, metadados e JSON-LD `JobPosting`.
- Mural, busca em linguagem natural (com aviso de busca textual quando a IA falha) e detalhe da vaga.
- Currículos (upload PDF até 5 MB, listar, arquivar, ver por URL assinada), candidatura e "Minhas candidaturas".

**PR 3 — triagem e fase 2**
- Fase 1 anônima: ranking, matriz de critérios, justificativas, evidências, polling de `statusTriagem`.
- Contestação de classificação, avanço para a fase 2, visão identificada e PDF original.
- Status com `transicoesPermitidas` e linha do tempo do candidato.
- Teste de anonimato, E2E dos cinco cenários e verificação de acessibilidade.

## Questões em aberto

| ID | Questão |
| --- | --- |
| Q-04 | Triagem automática ao candidatar-se ou manual pelo contratante? Hoje é manual. |
| Q-07 | Número máximo de currículos por candidato. |
| Q-08 | Hospedagem (Vercel Hobby sugerido; backend precisa de servidor com Node e MySQL). |
| Q-09 | Exclusão de conta e dados no MVP (LGPD). |
| — | Valores fechados para senioridade, modalidade e momento de carreira (hoje texto livre). |
