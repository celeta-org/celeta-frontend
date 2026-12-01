# Celeta — PRD do Frontend (Requisitos e Arquitetura)

**Versão:** 1.1 — Escopo inicial do MVP (Frontend); contrato de API alinhado ao backend v2.2
**Documento de origem:** Celeta — Definição de Escopo do Produto v1.0
**Prazo de desenvolvimento:** 3 semanas
**Contexto:** Projeto acadêmico
**Orçamento:** Preferencialmente zero, utilizando serviços gratuitos
**Responsável:** Frontend
**Status:** Planejamento

> **Como ler este documento.** As seções 1 a 4 e 7 a 13 seguem a estrutura do documento de escopo do produto, detalhadas sob a ótica do frontend. A seção 5 concentra a arquitetura (stack, MVVM, páginas, renderização, indexação e comunicação). A seção 6 traz os requisitos não funcionais. Itens marcados com **(novo)** foram adicionados por este documento e não constam no escopo original.

---

## 1. Visão geral

### 1.1. Descrição

A **Celeta** é uma plataforma de recrutamento que conecta candidatos a vagas por meio de recomendações personalizadas, pesquisa semântica e análise assistida por IA. A triagem ocorre em duas fases: primeira fase com **identidade oculta** e segunda fase com **avaliação identificada** conduzida pelo contratante.

O **frontend** é a aplicação web responsiva que materializa esses fluxos para dois perfis:

| Perfil | O que faz na plataforma |
| --- | --- |
| **Candidato** | Mantém perfil e currículos, descobre vagas (mural e busca), candidata-se e acompanha o status. |
| **Contratante** | Cria vagas, revisa critérios propostos pela IA, analisa candidatos anonimizados (fase 1), avança candidatos e gerencia status (fase 2). |
| **Visitante (novo)** | Usuário não autenticado. Acessa páginas públicas (landing, vagas públicas, páginas institucionais) e é o público-alvo da indexação em buscadores. |

### 1.2. Objetivo deste documento

Orientar a implementação do frontend, definindo:

- requisitos funcionais e não funcionais da camada de interface;
- arquitetura (Next.js + TypeScript + TailwindCSS, padrão MVVM com React Hooks);
- mapa de páginas, estratégia de renderização e política de indexação;
- tecnologias de comunicação por funcionalidade (HTTP, upload, polling, SSE, WebSockets);
- contrato de API compartilhado com o backend, para alinhamento entre as partes da equipe.

### 1.3. Proposta de valor sob a ótica do frontend

A interface deve tornar **visível e confiável** o diferencial da Celeta: a IA propõe, o humano decide. Isso se traduz em três princípios de UX:

1. **A IA nunca decide silenciosamente.** Todo resultado de IA (critérios da vaga, classificação de candidato) é apresentado como sugestão revisável, com justificativa.
2. **O anonimato da fase 1 é garantido por construção**, não por esconder elementos visuais (ver seção 5.11).
3. **A IA pode falhar, e a interface continua útil.** Todo fluxo dependente de IA possui estado de degradação (ver seção 5.13).

### 1.4. Limites do escopo do frontend — In/Out

**Dentro do escopo (In):**

- Aplicação web responsiva (mobile-first), em pt-BR.
- Cadastro, login e áreas separadas por perfil (candidato e contratante).
- Formulários de perfil do candidato e do contratante.
- Criação de vaga com descrição livre, estruturação por IA, revisão e confirmação de critérios, publicação e listagem.
- Mural personalizado, pesquisa por linguagem natural e detalhe de vaga.
- Upload de currículo em PDF e fluxo de candidatura.
- Painel de triagem: lista anonimizada, ranking, justificativas, contestação de classificação.
- Segunda fase (dados identificados), atualização de status e acompanhamento do status pelo candidato.
- Páginas públicas com SEO (landing, vagas públicas, institucionais, legais).
- Testes automatizados dos fluxos principais.

**Fora do escopo inicial (Out):**

- Aplicativo mobile nativo.
- Chat ou qualquer comunicação em tempo real entre candidato e contratante (**portanto, sem WebSockets no MVP**).
- Notificações por e-mail ou push.
- Integrações externas (LinkedIn, portais, ATS).
- Painéis analíticos e exportação de relatórios.
- Internacionalização (somente pt-BR) e tema escuro.
- Implementação de qualquer lógica de IA, regra de elegibilidade ou anonimização no cliente (responsabilidade do backend).

### 1.5. Premissas e restrições

| ID | Premissa / restrição |
| --- | --- |
| PR-01 | Existe **um único backend** expondo API REST/JSON; o frontend não acessa o banco, o armazenamento nem provedores de IA diretamente. |
| PR-02 | A autenticação é baseada em **cookie de sessão `httpOnly`** emitido pelo backend. Tokens não ficam em `localStorage`. |
| PR-03 | O backend é responsável por **anonimizar** os dados da fase 1 e por **autorizar** cada requisição. O frontend aplica guardas apenas para UX. |
| PR-04 | Chamadas de IA podem ser lentas e sujeitas a limites de provedores. No MVP elas são **síncronas com timeout**; o andamento da triagem é acompanhado por polling (ver seção 5.7). |
| PR-05 | Currículos são PDF de até **5 MB** (limite confirmado no backend). |
| PR-06 | Hospedagem do frontend em plano gratuito (sugestão: Vercel Hobby, adequado a uso acadêmico não comercial). |
| PR-07 | Enquanto o backend não estiver pronto, o frontend trabalha contra **mocks (MSW)** gerados a partir do contrato da seção 5.8. |

---

## 2. Objetivos de negócio e indicadores de sucesso

O sucesso do frontend é medido pela conclusão dos fluxos, pela clareza com que a IA e o anonimato são apresentados e pela estabilidade durante a demonstração.

| Indicador | Critério inicial de sucesso (frontend) |
| --- | --- |
| Fluxo completo | Percorrer, pela interface, da publicação da vaga à revisão dos candidatos, sem intervenção técnica. |
| Publicação de vagas | Uma vaga pode ser criada, salva como rascunho, publicada e consultada. |
| Revisão de critérios | O contratante visualiza a proposta da IA, edita e confirma antes de publicar. |
| Personalização | O mural exibe vagas compatíveis com o perfil e indica quando o perfil está incompleto. |
| Pesquisa semântica | A busca por linguagem natural exibe resultados pertinentes e estados de vazio/erro tratados. |
| Triagem explicável | Cada candidato exibe critérios atendidos, não atendidos e evidências. |
| Anonimato | Nenhum identificador direto aparece na interface, no DOM, na URL ou no título da página na fase 1. |
| Estabilidade | Os fluxos principais funcionam sem erros bloqueantes em Chrome, Firefox e Safari recentes, em desktop e mobile. |
| Qualidade técnica **(novo)** | Páginas públicas atingem os limiares de Core Web Vitals da seção 6; telas principais passam em verificação de acessibilidade automatizada. |
| Custo operacional | Nenhum serviço pago é necessário para executar o frontend. |

### Metas de validação sugeridas

- Executar pelo menos **cinco cenários E2E completos** (Playwright), cobrindo: (1) contratante cria e publica vaga com IA; (2) candidato cria perfil e acha vaga pelo mural; (3) candidato encontra vaga por busca não literal; (4) candidato candidata-se com currículo específico; (5) contratante revisa fase 1, avança candidato e altera status.
- Testar a busca com consultas literais e por significado.
- Testar currículos compatíveis, parcialmente compatíveis e incompatíveis (via mocks e, quando disponível, backend real).
- Verificar se toda justificativa de IA exibida está vinculada a um critério da vaga.
- Verificar que um candidato não consegue acessar telas ou dados de outras candidaturas (teste de permissão na interface e no backend).

Essas metas são critérios de validação do protótipo, não compromissos de desempenho de produção.

---

## 3. Histórias de usuário principais

As histórias **US-01 a US-13** são herdadas do documento de escopo. As histórias **US-14 a US-17** foram adicionadas por este documento por serem necessárias à implementação do frontend.

### 3.1. Candidato

**US-01 — Cadastro contextualizado**
Como candidato, quero informar minha área profissional, competências, objetivos e momento de carreira para receber oportunidades compatíveis.

**US-02 — Cadastro de currículo**
Como candidato, quero cadastrar um currículo no meu perfil para reutilizá-lo nas candidaturas.

**US-03 — Currículo específico**
Como candidato, quero enviar um currículo diferente ao me candidatar a uma vaga para apresentar minha experiência de forma direcionada.

**US-04 — Mural personalizado**
Como candidato, quero visualizar vagas recomendadas com base no meu perfil para encontrar oportunidades relevantes com menos esforço.

**US-05 — Pesquisa flexível**
Como candidato, quero pesquisar oportunidades em linguagem natural para encontrar vagas mesmo quando não uso os mesmos termos da descrição original.

**US-06 — Candidatura**
Como candidato, quero me candidatar a uma vaga e acompanhar o status da candidatura para saber em que etapa estou.

**US-15 (novo) — Detalhe da vaga**
Como candidato, quero ver os requisitos e a descrição completa de uma vaga antes de me candidatar para decidir se vale a pena.

**US-17 (novo) — Transparência sobre dados e IA**
Como candidato, quero saber como meus dados serão usados e que a triagem tem apoio de IA e revisão humana para me candidatar com confiança.

### 3.2. Contratante

**US-07 — Publicação de vaga**
Como contratante, quero preencher um formulário e fornecer uma descrição livre para publicar uma oportunidade com requisitos estruturados.

**US-08 — Estruturação por IA**
Como contratante, quero que a IA extraia competências, requisitos e critérios da descrição para facilitar a organização da vaga.

**US-09 — Definição de critérios**
Como contratante, quero revisar e confirmar os critérios de seleção para que a triagem siga os requisitos que defini.

**US-10 — Triagem inicial**
Como contratante, quero visualizar os resultados da primeira fase sem identificação dos candidatos para reduzir a influência de informações pessoais irrelevantes.

**US-11 — Ranking explicável**
Como contratante, quero comparar candidatos com base nos critérios da vaga e ver as justificativas da IA para priorizar a revisão.

**US-12 — Avaliação humana**
Como contratante, quero acessar as informações dos candidatos aprovados na primeira fase para realizar minha própria avaliação assistida por IA.

**US-13 — Gestão de candidaturas**
Como contratante, quero atualizar o status dos candidatos para organizar o andamento do processo seletivo.

**US-16 (novo) — Contestação de classificação**
Como contratante, quero alterar a classificação sugerida pela IA, registrando uma justificativa, para corrigir casos duvidosos ou equivocados.

### 3.3. Todos os perfis

**US-14 (novo) — Sessão e acesso**
Como usuário, quero entrar, sair e ter minha sessão tratada de forma previsível (expiração, redirecionamento) para usar a plataforma com segurança e sem ver telas que não são do meu perfil.

---

## 4. MVP — Requisitos funcionais por módulo

**Legenda de prioridade (MoSCoW):** **M** = Must (obrigatório no MVP), **S** = Should (desejável, entra se o prazo permitir), **C** = Could (opcional).

### Módulo A — Autenticação e perfis

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-A01 | Tela de cadastro com escolha do tipo de usuário (candidato ou contratante), validação de formulário e aceite dos termos e da política de privacidade. | M | US-01, US-17 |
| RF-A02 | Tela de login e ação de logout. Após o login, redirecionar para a área do perfil (`/candidato/mural` ou `/contratante/vagas`). | M | US-14 |
| RF-A03 | Tratar sessão expirada (HTTP 401): limpar o estado local e redirecionar para o login preservando o destino (`?next=`). | M | US-14 |
| RF-A04 | Guardas de rota por perfil: usuário não autenticado vai para o login; perfil errado vai para a própria área ou para a página 403. | M | US-14 |
| RF-A05 | Formulário de perfil do candidato: área profissional, competências (entrada em tags), objetivos e momento de carreira. | M | US-01 |
| RF-A06 | Formulário de perfil do contratante: nome, empresa e descrição breve. | M | — |
| RF-A07 | Indicador de completude do perfil e chamada para completar o perfil quando o mural depender dele. | S | US-04 |
| RF-A08 | Solicitação de exclusão de conta e dados. **Fora do MVP até a decisão Q-09**; não há rota no contrato. | C | LGPD |

### Módulo B — Criação e publicação de vagas

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-B01 | Formulário de vaga com campos estruturados (título, área, senioridade, modalidade, localização) e **descrição livre**. | M | US-07 |
| RF-B02 | Ação **"Estruturar com IA"**: envia a descrição, mostra estado de carregamento e apresenta a proposta (competências, requisitos e critérios de avaliação). | M | US-08 |
| RF-B03 | Tela de **revisão de critérios**: editar, remover, adicionar e reordenar critérios; marcar como obrigatório ou desejável; identificar visualmente a origem de cada item ("sugerido pela IA", "editado por você", "adicionado por você"). | M | US-09 |
| RF-B04 | A publicação só é permitida após **confirmação explícita** dos critérios pelo contratante. O botão de publicar permanece desabilitado até lá. | M | US-09 |
| RF-B05 | Salvar vaga como **rascunho** e retomá-la depois. | M | US-07 |
| RF-B06 | Listagem das vagas do contratante com status (rascunho, publicada, encerrada) e contagem de candidaturas. | M | US-07 |
| RF-B07 | Editar e encerrar vaga. Ao editar critérios de uma vaga com candidaturas, avisar que a triagem precisará ser reexecutada. | S | — |
| RF-B08 | **Fallback sem IA**: se a estruturação falhar ou estiver indisponível, permitir o preenchimento manual dos critérios. | M | Riscos 6.1 |

### Módulo C — Descoberta de oportunidades

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-C01 | Mural com cartões de vagas recomendadas e carregamento incremental ("carregar mais"). | M | US-04 |
| RF-C02 | Cada cartão pode exibir "por que foi recomendada", quando o backend fornecer os motivos. | S | US-04 |
| RF-C03 | Campo de pesquisa em linguagem natural, com envio explícito (Enter ou botão) para economizar a cota de IA, estados de carregamento, vazio e erro. | M | US-05 |
| RF-C04 | Exibir a **interpretação da consulta** (ex.: filtros inferidos como chips removíveis) quando o backend a retornar. | S | US-05 |
| RF-C05 | Filtros estruturados combináveis com a busca (modalidade, localização, senioridade). | S | US-05 |
| RF-C06 | Persistir consulta e filtros na URL (`?q=`), permitindo compartilhar e usar o botão voltar. | S | US-05 |
| RF-C07 | Tela de **detalhe da vaga** com requisitos, descrição e botão "Candidatar-se". | M | US-15 |
| RF-C08 | Se a busca semântica falhar, executar **busca textual simples** e avisar o usuário da limitação. | M | Riscos 6.1 |

### Módulo D — Candidatura e currículo

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-D01 | Upload de currículo em PDF no perfil, com arrastar-e-soltar, validação de tipo e tamanho no cliente e indicador de progresso. | M | US-02 |
| RF-D02 | Fluxo de candidatura com escolha entre **currículo cadastrado** ou **envio de versão específica** para a vaga. | M | US-03 |
| RF-D03 | Resumo antes de confirmar a candidatura (vaga, currículo escolhido, finalidade do tratamento de dados). Impedir candidatura duplicada à mesma vaga. | M | US-06, US-17 |
| RF-D04 | Visualização e download de currículo por **URL assinada de curta duração**, obtida sob demanda; nunca armazenar ou expor URL permanente. | M | Riscos 6.1 |
| RF-D05 | Lista **"Minhas candidaturas"** com vaga, data e status. | M | US-06 |

### Módulo E — Triagem assistida por IA

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-E01 | Indicar o estado da análise de cada candidatura (pendente, processando, concluída, falhou) com atualização automática (polling). | M | US-10 |
| RF-E02 | Lista da **fase 1 anonimizada**: pseudônimo opaco (ex.: "Candidato #A7F3"), classificação (elegível, não elegível, revisão necessária), pontuação de compatibilidade, ordenada por ranking e filtrável por classificação. | M | US-10, US-11 |
| RF-E03 | **Matriz de critérios × candidatos** para comparar os elegíveis (atendido, não atendido, evidência insuficiente — `MET`, `NOT_MET`, `INSUFFICIENT_EVIDENCE`; não existe "parcial"). | M | US-11 |
| RF-E04 | Detalhe do candidato anonimizado: critérios atendidos e não atendidos, **evidências extraídas** (`evidencia`) e **justificativa da IA vinculada a cada critério** (`justificativa`, coluna `rationale`). | M | US-11 |
| RF-E05 | **Contestar/alterar a classificação**, com justificativa obrigatória; exibir que a classificação foi alterada manualmente. | M | US-16 |
| RF-E06 | Destacar candidatos em "revisão necessária" e análises que falharam. Nenhum candidato é descartado automaticamente na interface. | M | Riscos 6.1 |
| RF-E07 | Aviso persistente: "A análise é um apoio à decisão, não uma decisão de contratação" e nota de que o **anonimato é parcial**. | M | Riscos 6.2 |
| RF-E08 | Garantir, por tipos distintos e por teste, que **nenhum identificador direto** seja renderizado, incluído em URL, `<title>`, logs ou cache durante a fase 1 (ver 5.11). | M | US-10 |
| RF-E09 | Ação **"Avançar para a segunda fase"** por candidato. | M | US-12 |
| RF-E10 | Avançar vários candidatos em lote. | C | US-12 |

### Módulo F — Gestão básica do processo seletivo

| ID | Requisito | Prior. | Origem |
| --- | --- | --- | --- |
| RF-F01 | Lista de candidatos por vaga, alternando entre visões de fase 1 e fase 2. | M | US-13 |
| RF-F02 | **Fase 2**: exibir nome, contato, perfil completo, currículo original (PDF) e análise da IA dos candidatos avançados. | M | US-12 |
| RF-F03 | Atualização manual de status (em análise, aprovado para próxima fase, não selecionado), com confirmação em ações terminais. | M | US-13 |
| RF-F04 | O candidato vê o status da candidatura em uma linha do tempo simples. A **classificação da IA não é exibida ao candidato**. | M | US-06 |
| RF-F05 | Atualização do status sem recarregar a página (refetch ao focar a aba e polling leve). | S | US-06 |
| RF-F06 | Oferecer na interface apenas as **transições de status permitidas**, conforme `transicoesPermitidas` devolvido pelo backend. | S | US-13 |

### Requisitos transversais **(novo)**

| ID | Requisito | Prior. |
| --- | --- | --- |
| RF-T01 | Layouts e navegação distintos para visitante, candidato e contratante. | M |
| RF-T02 | Padrão único de estados de interface: carregando (skeleton), vazio, erro com ação de tentar novamente e sucesso (toast). | M |
| RF-T03 | Páginas 403, 404 e de erro inesperado, com caminho de volta. | M |
| RF-T04 | Páginas legais: Política de Privacidade e Termos de Uso, com texto claro sobre finalidade, retenção e uso de IA. | M |
| RF-T05 | Página "Como funciona" explicando a triagem em duas fases, o anonimato parcial e a supervisão humana. | S |
| RF-T06 | Metadados de SEO, dados estruturados e sitemap para as páginas públicas (ver 5.6). | M |

---

## 5. Arquitetura do Frontend

### 5.1. Stack tecnológica

| Camada | Tecnologia | Papel |
| --- | --- | --- |
| Framework | **Next.js** (App Router, versão estável mais recente) | Roteamento, renderização híbrida (SSG/ISR/SSR/CSR), metadados de SEO, middleware, Route Handlers. |
| Linguagem | **TypeScript** (`strict: true`) | Tipagem do domínio, DTOs e contratos entre camadas. |
| Estilos | **TailwindCSS** (v4 recomendado, tokens via `@theme`) | Estilização utilitária, design tokens, responsividade mobile-first. |
| Estado de servidor | **TanStack Query** | Cache, invalidação, polling, mutações, estados de loading/erro. |
| Formulários e validação | **React Hook Form + Zod** | Formulários performáticos; esquemas Zod também validam respostas da API (Model). |
| Componentes de UI | **shadcn/ui** (Radix) + **lucide-react** | Componentes acessíveis copiados para o projeto; sem dependência paga. |
| Utilitários | `clsx`, `tailwind-merge`, `date-fns` | Composição de classes e datas em pt-BR. |
| Testes | **Vitest + React Testing Library**, **MSW**, **Playwright**, **axe** | Unitários de ViewModels, mocks de API, E2E e acessibilidade. |
| Qualidade | ESLint (com regras de fronteira entre camadas), Prettier, `tsc --noEmit` | Aplicar MVVM por lint e padronizar o código. |
| Hospedagem | Vercel (plano gratuito) ou equivalente | Deploy contínuo e previews por branch. |

> **Estado global.** Não haverá biblioteca de estado global no MVP. O estado do servidor fica no TanStack Query; o estado de interface fica em `useState`/`useReducer`; o estado do assistente de criação de vaga usa `useReducer` em um ViewModel dedicado. Introduzir Zustand somente se surgir necessidade comprovada.

### 5.2. Padrão MVVM com React Hooks

O MVVM separa **o que os dados são** (Model), **o que a tela faz** (ViewModel) e **como a tela se parece** (View).

| Camada | Responsabilidade | Implementação | Pode importar | Não pode importar |
| --- | --- | --- | --- | --- |
| **Model** | Tipos do domínio, esquemas Zod, mapeadores DTO→domínio e **services** (clientes HTTP). Não conhece React. | `models/*.ts`, `services/*.ts` | `shared/lib` | React, componentes, hooks |
| **ViewModel** | Estado e comportamento da tela. Orquestra services, cache, validação e navegação. Expõe **dados prontos para exibição e ações**. | Custom hooks `use<Tela>ViewModel` | Model, `shared/hooks`, TanStack Query, RHF | JSX, componentes |
| **View** | Renderização e interação visual. Recebe tudo do ViewModel e só dispara ações. | Componentes React + Tailwind | ViewModel, `shared/ui` | Services, `fetch`, regras de negócio |

**Regras de ouro:**

1. A View **não** chama `fetch`, não importa services e não contém regra de negócio; só lê o que o ViewModel expõe.
2. O ViewModel **não** retorna JSX nem conhece componentes; retorna estado derivado e funções (`podePublicar`, `isLoading`, `onConfirmar`).
3. O Model **não** depende de React. Os services são funções puras de I/O, testáveis sem renderização.
4. **Server Components** atuam como "View de servidor": buscam dados iniciais via service e os entregam por props a uma View cliente, que os repassa ao ViewModel como `initialData`.
5. Cada ViewModel tem **testes unitários** com `renderHook` e MSW, sem montar a interface.
6. Para telas triviais (páginas estáticas), o ViewModel é dispensável. O padrão é obrigatório nas telas com estado ou regra de interação.

**Exemplo ilustrativo (revisão de critérios da vaga):**

```ts
// features/vagas/viewmodels/useCriteriosViewModel.ts
export function useCriteriosViewModel(vagaId: string, initialData?: Vaga) {
  const qc = useQueryClient();

  const vaga = useQuery({
    queryKey: vagaKeys.detail(vagaId),
    queryFn: () => vagasService.obter(vagaId),
    initialData,
  });

  const sugerir = useMutation({
    mutationFn: () => vagasService.sugerirCriterios(vagaId), // POST /contratante/vagas/{vagaId}/criterios/sugestoes
    onSuccess: () => qc.invalidateQueries({ queryKey: vagaKeys.detail(vagaId) }),
  });

  const [confirmado, setConfirmado] = useState(false);
  const criterios = vaga.data?.criterios ?? [];

  return {
    criterios,
    isSugerindo: sugerir.isPending,
    iaIndisponivel: sugerir.isError,               // habilita preenchimento manual (RF-B08)
    podePublicar: confirmado && criterios.length > 0, // RF-B04
    sugerir: sugerir.mutate,
    confirmar: () => setConfirmado(true),
  };
}
```

```tsx
// features/vagas/views/CriteriosReviewView.tsx
"use client";
export function CriteriosReviewView({ vagaId, initialData }: Props) {
  const vm = useCriteriosViewModel(vagaId, initialData);
  return (
    <section className="space-y-4">
      {vm.iaIndisponivel && <Alert>IA indisponível. Preencha os critérios manualmente.</Alert>}
      <CriteriosList items={vm.criterios} />
      <Button disabled={!vm.podePublicar}>Publicar vaga</Button>
    </section>
  );
}
```

### 5.3. Estrutura de pastas

Organização **por funcionalidade (feature)**, com as três camadas MVVM dentro de cada uma. O diretório `app/` contém apenas roteamento e composição.

```
src/
├─ app/                               # Roteamento e composição (Server Components)
│  ├─ (publico)/                      # Landing, vagas públicas, institucionais, legais
│  ├─ (auth)/                         # login, cadastro
│  ├─ candidato/                      # Área autenticada do candidato
│  ├─ contratante/                    # Área autenticada do contratante
│  ├─ api/                            # Route Handlers pontuais (ex.: health)
│  ├─ layout.tsx · not-found.tsx · error.tsx · forbidden/
│  ├─ robots.ts · sitemap.ts
│  └─ globals.css                     # Tailwind + design tokens (@theme)
├─ features/
│  ├─ auth/            { models/ · services/ · viewmodels/ · views/ }
│  ├─ perfil/          { models/ · services/ · viewmodels/ · views/ }
│  ├─ vagas/           { models/ · services/ · viewmodels/ · views/ }
│  ├─ descoberta/      { ... }        # mural e busca
│  ├─ candidaturas/    { ... }        # currículo, candidatura, status
│  └─ triagem/         { ... }        # fase 1, fase 2, ranking, contestação
├─ shared/
│  ├─ ui/              # Componentes de apresentação genéricos (Button, Input, Skeleton...)
│  ├─ hooks/           # useDebounce, usePolling, useToast...
│  ├─ lib/             # http client, erros, formatadores, config (env)
│  └─ models/          # Tipos compartilhados (Paginacao, ErroApi)
├─ mocks/              # Handlers MSW alinhados ao contrato da API
├─ middleware.ts       # Guardas de rota (ou proxy.ts em versões recentes do Next.js)
└─ tests/              # E2E (Playwright)
```

### 5.4. Estratégias de renderização

| Estratégia | Quando usar na Celeta | Motivo |
| --- | --- | --- |
| **SSG** | Landing, "Como funciona", Privacidade, Termos. | Conteúdo estático, máxima velocidade e SEO. |
| **ISR** (revalidação periódica ou sob demanda) | Listagem pública de vagas e detalhe público de vaga. | Boa performance com conteúdo que muda ao publicar ou encerrar vagas. |
| **SSR dinâmico** (`no-store`) | Login/cadastro (redirecionar quem já tem sessão) e carga inicial das telas autenticadas. | Dependem de cookie/sessão, que não pode ser cacheado entre usuários. |
| **CSR** (`"use client"` + TanStack Query) | Interações ricas: mural, busca, formulários, assistente de vaga, painel de triagem. | Estado local, polling, mutações e feedback imediato. |

> **Conteúdo público x sessão.** Páginas ISR/SSG **não leem cookies** no servidor, pois isso as tornaria dinâmicas. Elementos que dependem da sessão (ex.: botão "Candidatar-se" ou avatar no cabeçalho) são **ilhas cliente** que consultam `GET /auth/sessao`.

### 5.5. Mapa de páginas

**Legenda de indexação:** **Indexar** = permitida a indexação por buscadores e incluída no `sitemap.xml`. **noindex** = `robots: { index: false }` nos metadados e cabeçalho `X-Robots-Tag`.

> As rotas abaixo são **páginas do frontend**. As rotas da API ficam sob `/api/v1` (seção 5.8) e propositalmente espelham os mesmos nomes.

#### 5.5.1. Páginas do servidor (renderizadas no servidor: SSG, ISR ou SSR)

| Rota | Acesso | Renderização | Indexação | Observações |
| --- | --- | --- | --- | --- |
| `/` | Público | SSG | **Indexar** | Landing: proposta de valor, como funciona, chamadas para cadastro. |
| `/vagas` | Público | ISR (revalida em ~60 s) | **Indexar** (página 1 e paginação com `canonical` próprio) | Listagem pública (`GET /vagas`). Variações com `?q=`/filtros: `noindex` e `canonical` para `/vagas`. |
| `/vagas/[slug]` | Público | ISR + `generateMetadata` + JSON-LD `JobPosting` | **Indexar** (vagas publicadas) | `GET /vagas/{slug}`. Vagas encerradas passam a `noindex`. Nunca expõe critérios internos nem dados de candidatos. Botão de candidatura é ilha cliente. |
| `/como-funciona` | Público | SSG | **Indexar** | Explica triagem em duas fases, anonimato parcial e supervisão humana. |
| `/privacidade` | Público | SSG | **Indexar** | Política de Privacidade (LGPD). |
| `/termos` | Público | SSG | **Indexar** | Termos de Uso. |
| `/login` | Visitante | SSR (redireciona se logado) | **noindex** | Sem valor de busca. |
| `/cadastro` | Visitante | SSR (redireciona se logado) | **noindex** | Sem valor de busca; a landing é a porta de entrada orgânica. |
| `/sitemap.xml`, `/robots.txt` | Público | Gerados no servidor (`sitemap.ts`, `robots.ts`) | n/a | Sitemap lista apenas as páginas marcadas como **Indexar**. |
| `/403`, `/404`, `/erro` | Todos | SSR/estático | **noindex** | Páginas de erro. |

#### 5.5.2. Páginas do cliente (casca no servidor + dados e interação no navegador)

Todas as rotas abaixo exigem autenticação, são **`noindex`**, e usam um layout de servidor que valida a sessão e o perfil. A carga inicial pode vir do servidor (`initialData`), mas a interação ocorre no cliente.

**Área do candidato (`/candidato/...`)**

| Rota | Descrição | API |
| --- | --- | --- |
| `/candidato/mural` | Vagas recomendadas, com carregamento incremental. | `GET /candidato/mural` |
| `/candidato/busca` | Pesquisa em linguagem natural (`?q=`), filtros e interpretação da consulta. | `GET /vagas/busca?q=` (com cancelamento) |
| `/candidato/perfil` | Formulário de perfil profissional. | `GET/PATCH /candidato/perfil` |
| `/candidato/curriculos` | Gerenciar currículos cadastrados (upload PDF, listar, arquivar, visualizar). | `GET/POST/DELETE /candidato/curriculos` + `.../url` |
| `/candidato/candidatar/[vagaId]` | Fluxo de candidatura (escolha de currículo, confirmação). | `POST /candidato/candidaturas` (multipart opcional) |
| `/candidato/candidaturas` | Lista das candidaturas e status. | `GET /candidato/candidaturas` + polling leve |
| `/candidato/candidaturas/[id]` | Detalhe e linha do tempo do status. | `GET /candidato/candidaturas/{candidaturaId}` |

**Área do contratante (`/contratante/...`)**

| Rota | Descrição | API |
| --- | --- | --- |
| `/contratante/vagas` | Listagem das vagas do contratante, com status e contagem de candidaturas. | `GET /contratante/vagas` |
| `/contratante/vagas/nova` | Assistente: dados e descrição → sugestão por IA → revisão de critérios → confirmação → publicação. | `POST /contratante/vagas`, `.../criterios/sugestoes`, `PUT .../criterios`, `.../criterios/confirmar`, `.../publicar` |
| `/contratante/vagas/[id]` | Detalhe da vaga e ações (editar, encerrar). | `GET /contratante/vagas/{vagaId}`, `.../encerrar` |
| `/contratante/vagas/[id]/editar` | Edição e reconfirmação de critérios. | `PATCH /contratante/vagas/{vagaId}`, `PUT .../criterios` |
| `/contratante/vagas/[id]/candidatos` | **Fase 1:** ranking anonimizado, matriz de critérios, filtros e estado das análises. | `GET .../candidaturas` + polling |
| `/contratante/vagas/[id]/candidatos/[candidaturaId]` | Detalhe do candidato: anonimizado na fase 1; identificado após avançar. Contestação e status. | `GET .../candidaturas/{candidaturaId}`, `.../classificacao`, `.../avancar`, `.../status`, `.../curriculo/url` |
| `/contratante/perfil` | Perfil do contratante. | `GET/PATCH /contratante/perfil` |

#### 5.5.3. Resumo: páginas SSR que **devem** ser indexadas

`/`, `/vagas`, `/vagas/[slug]`, `/como-funciona`, `/privacidade`, `/termos`.

Todas as demais (autenticação, áreas do candidato e do contratante, erros) são `noindex`.

### 5.6. SEO e indexação

- **Metadados** via `generateMetadata`: `title`, `description`, `canonical`, Open Graph e Twitter Card; títulos de vaga no formato `"{Título} — {Empresa} | Celeta"`.
- **Dados estruturados:** JSON-LD `JobPosting` em `/vagas/[slug]`, preenchido apenas com dados públicos da vaga.
- **`robots.ts`:** permitir as rotas públicas e desabilitar `/candidato`, `/contratante`, `/login`, `/cadastro` e `/api`.
- **`noindex` explícito** nas áreas privadas (metadados e `X-Robots-Tag` configurado em `next.config`), como segunda camada de proteção.
- **`sitemap.ts`:** gerado a partir das vagas publicadas, com `lastModified`; vagas encerradas saem do sitemap.
- **Paginação e filtros:** `canonical` evita conteúdo duplicado entre `/vagas?...` e `/vagas`.
- **Privacidade primeiro:** páginas privadas nunca incluem dados pessoais em `<title>`, descrição ou parâmetros de URL.

### 5.7. Tecnologias de comunicação por funcionalidade

| Funcionalidade | Tecnologia | Justificativa |
| --- | --- | --- |
| Autenticação, perfis, vagas, candidaturas, status (CRUD) | **HTTP REST + JSON** (`fetch` via cliente `shared/lib/http`, com TanStack Query) | Padrão, simples, cacheável, funciona em hospedagem gratuita. |
| Carga inicial de páginas autenticadas e públicas | **HTTP servidor→servidor** (Server Components chamam o backend, encaminhando o cookie quando necessário) | Evita *waterfall* no cliente e melhora o tempo de primeira renderização. |
| Upload de currículo | **HTTP `multipart/form-data`** com validação prévia (PDF, tamanho) e progresso | Upload único de arquivo pequeno; o backend valida e armazena com segurança. |
| Visualização/download de currículo | **HTTP GET em `.../url`** que devolve URL assinada de curta duração | Atende ao requisito de não expor URLs públicas permanentes. |
| Sugestão de critérios por IA | **HTTP requisição-resposta síncrona** com *timeout* e estado de carregamento; `503` habilita o preenchimento manual | Contrato simples no MVP; não há recurso de operação assíncrona. |
| Pesquisa semântica | **HTTP GET** com `AbortController` (cancela a busca anterior) e envio explícito | Economiza a cota de IA e evita chamadas a cada tecla. |
| Análise/triagem por IA (estado e resultados) | **HTTP polling** da lista de candidaturas, lendo `statusTriagem` (`refetchInterval` de 3 a 5 s, com *backoff*, pausa em aba oculta e parada em estado final) | Funciona sem conexões persistentes, compatível com hospedagem gratuita e serverless. |
| Status da candidatura para o candidato | **HTTP** com *refetch on focus* e polling leve | Atualização suficiente para o MVP, sem canal em tempo real. |
| Streaming da proposta de critérios (opcional) | **SSE (Server-Sent Events)** | Possível melhoria de UX unidirecional, sem custo de WebSocket. Fora do caminho crítico. |
| Chat, notificações em tempo real | **WebSockets — não utilizados no MVP** | Chat e notificações estão fora do escopo. Candidatos a WebSocket/SSE na Fase 2. |
| Fontes e assets | **`next/font` e assets próprios** (sem CDN de terceiros) | Menor risco de privacidade e melhor desempenho. |

**Topologia de rede recomendada:**

```
Navegador ──► Next.js (mesma origem) ──rewrites /api/v1/*──► Backend único
              │                                               │
              └── Server Components ── fetch (server) ────────┘
```

- Usar `rewrites` do Next.js para encaminhar `/api/v1/*` ao backend. Assim, o cookie de sessão é **de mesma origem**, sem CORS e sem configuração de `SameSite=None`.
- O backend continua sendo a única fonte de autorização.

### 5.8. Contrato de API (compartilhado com o backend)

> Contrato único da Celeta, idêntico ao da especificação do backend (seção 7). Mudanças devem ser feitas nos dois documentos e refletidas nos mocks MSW.

**Padrões do contrato** (válidos para backend e frontend):

- Prefixo `/api/v1`. Rotas e recursos em português; `{vagaId}`, `{candidaturaId}`, `{curriculoId}` são UUID; `{slug}` é texto.
- Corpo JSON em `camelCase` com nomes em português (ex.: `vagaId`, `curriculoId`, `justificativa`). Valores de estado continuam os do banco, em inglês e `UPPER_SNAKE_CASE` (`DRAFT`, `BLIND`, `ELIGIBLE`…); a interface traduz.
- Rotas `/candidato/*` e `/contratante/*` agem sempre sobre o usuário da sessão; nunca recebem `userId`.
- Paginação: `{ items, nextCursor }` com `?cursor=&limite=`.
- Erro: `{ code, message, details? }`. HTTP: 400/422 validação, 401 sessão, 403 permissão, 404, 409 duplicidade ou estado inválido, 429 limite de IA, 503 IA indisponível.
- IA síncrona no MVP, com timeout. Não existe recurso de operação assíncrona (`/jobs/{id}`); o andamento da triagem é lido em `statusTriagem` da candidatura (polling na lista).
- Arquivos: o PDF nunca é servido direto; as rotas `.../url` devolvem URL assinada de curta duração, entregue por `GET /arquivos/{token}`.
- CSRF: toda requisição que altera estado (POST, PUT, PATCH, DELETE) exige o cabeçalho `X-Requested-With`; sem ele, `403`.
- Triagem: disparada pelo contratante (`POST .../triagem`), não automaticamente na candidatura (Q-04 em aberto).
- `PATCH .../status` e o detalhe da candidatura devolvem `transicoesPermitidas`.

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `POST /auth/cadastro` | Público | Criar usuário e perfil do papel |
| `POST /auth/login` | Público | Iniciar sessão (cookie HttpOnly) |
| `POST /auth/logout` | Autenticado | Revogar sessão |
| `GET /auth/sessao` | Autenticado | Usuário, papel e perfil atual |
| `GET/PATCH /candidato/perfil` | Candidato | Consultar/editar próprio perfil |
| `GET/POST /candidato/curriculos` | Candidato | Listar/enviar currículos (multipart) |
| `DELETE /candidato/curriculos/{curriculoId}` | Candidato | Arquivar currículo (exclusão lógica) |
| `GET /candidato/curriculos/{curriculoId}/url` | Candidato | URL assinada de curta duração |
| `GET /candidato/mural` | Candidato | Vagas recomendadas (paginado, motivos opcionais) |
| `GET /candidato/candidaturas` | Candidato | Minhas candidaturas |
| `GET /candidato/candidaturas/{candidaturaId}` | Candidato | Detalhe e linha do tempo do status |
| `POST /candidato/candidaturas` | Candidato | Candidatar-se: vagaId + curriculoId ou arquivo |
| `GET /vagas` | Público | Listar vagas publicadas (filtros, q textual) |
| `GET /vagas/busca?q=` | Público | Busca em linguagem natural; retorna interpretação |
| `GET /vagas/{slug}` | Público | Detalhe público da vaga |
| `GET/PATCH /contratante/perfil` | Contratante | Consultar/editar próprio perfil |
| `GET/POST /contratante/vagas` | Contratante | Listar próprias vagas / criar rascunho |
| `GET/PATCH /contratante/vagas/{vagaId}` | Dono | Obter/editar vaga |
| `POST /contratante/vagas/{vagaId}/criterios/sugestoes` | Dono | Sugestões da IA (síncrono, com timeout) |
| `PUT /contratante/vagas/{vagaId}/criterios` | Dono | Salvar lista revisada (limpa confirmação) |
| `POST /contratante/vagas/{vagaId}/criterios/confirmar` | Dono | Confirmar critérios |
| `POST /contratante/vagas/{vagaId}/publicar` | Dono | Publicar |
| `POST /contratante/vagas/{vagaId}/encerrar` | Dono | Encerrar |
| `GET /contratante/vagas/{vagaId}/candidaturas` | Dono | Lista com ranking; anônima na fase BLIND |
| `GET /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}` | Dono | Detalhe (anônimo ou identificado) |
| `GET /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}/curriculo/url` | Dono (fase IDENTIFIED) | URL assinada do PDF |
| `POST /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}/triagem` | Dono | Executar/reexecutar triagem |
| `PATCH /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}/classificacao` | Dono | Contestar classificação (justificativa obrigatória) |
| `POST /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}/avancar` | Dono | Avançar para a fase 2 (ADVANCED + IDENTIFIED) |
| `PATCH /contratante/vagas/{vagaId}/candidaturas/{candidaturaId}/status` | Dono | Não selecionar; devolve transicoesPermitidas |
| `GET /arquivos/{token}` | Quem tem a URL assinada | Entrega o PDF gerado pelas rotas `.../url` (expira em minutos; `Cache-Control: no-store`) |

**Mural:** `GET /candidato/mural` ordena vagas publicadas por relevância entre o texto da vaga e a área/competências do perfil; `motivos` é opcional.

### 5.9. Autenticação e autorização no frontend

- **Sessão:** cookie `httpOnly`, `Secure`, `SameSite=Lax`, emitido pelo backend. O JavaScript do cliente nunca lê o token.
- **Middleware** (`middleware.ts`): verificação barata de presença da sessão e do perfil para redirecionar (`/candidato/*`, `/contratante/*`). A verificação **autoritativa** é do backend.
- **Layouts de servidor** por área validam a sessão e o perfil e chamam `redirect()`/`forbidden()` quando necessário.
- **Erros 401/403 do backend** são tratados globalmente no cliente HTTP (redirecionar ao login ou exibir 403).
- **CSRF:** `SameSite=Lax` mais o cabeçalho `X-Requested-With: XMLHttpRequest`, **obrigatório** em toda requisição que altera estado (o backend responde `403` sem ele). O cliente `shared/lib/http` envia o cabeçalho sempre.
- **Princípio:** esconder um botão **não é** controle de acesso. Toda permissão é reforçada no backend.

### 5.10. Gerenciamento de estado e dados

| Tipo de estado | Onde vive | Exemplo |
| --- | --- | --- |
| Estado de servidor (dados remotos) | TanStack Query (chaves por feature: `vagaKeys`, `candidaturaKeys`) | Vagas, mural, ranking, status. |
| Estado de formulário | React Hook Form + Zod | Perfil, vaga, candidatura. |
| Estado de URL | `searchParams` / `useSearchParams` | Consulta e filtros da busca, página da lista. |
| Estado de UI local | `useState` / `useReducer` no ViewModel | Passos do assistente, modais, confirmação de critérios. |
| Sessão | Query `["sessao"]` sobre `GET /auth/sessao` | Perfil de acesso e nome para o cabeçalho. |

- **Chaves de cache por perfil e usuário** e limpeza total do cache no logout, evitando vazamento de dados entre sessões.
- **Dados da fase 1 nunca são persistidos** em `localStorage`, `sessionStorage` ou IndexedDB.

### 5.11. Anonimização na fase 1 (requisito crítico de arquitetura)

A ocultação de identidade **não pode depender de CSS ou de condicionais na View**. A estratégia é:

1. **Backend entrega DTOs distintos.** A fase 1 retorna `CandidatoAnonimo`, sem nome, foto, contato, e-mail, links pessoais ou outros identificadores diretos.
2. **Tipos distintos no frontend.** `CandidatoAnonimo` e `CandidatoIdentificado` são tipos separados (união discriminada por `fase`). Componentes da fase 1 **não aceitam** `CandidatoIdentificado` por tipagem.
3. **Currículo na fase 1:** exibir a **análise estruturada** e o **extrato sanitizado** (`extratoSanitizado`, gerado pelo backend em `resumes.sanitized_text`). **Não** exibir o PDF original, pois ele contém identificadores; a rota `.../curriculo/url` só responde na fase `IDENTIFIED`.
4. **Identificador opaco** na URL e na tela (ex.: `candidaturaId` e rótulo "Candidato #A7F3"); nada derivado de nome ou e-mail.
5. **Sem vazamento lateral:** `<title>`, logs, mensagens de erro, nomes de arquivos de download e eventos de análise não contêm dados pessoais.
6. **Testes:** teste automatizado que percorre as telas da fase 1 com dados de teste e falha se qualquer identificador conhecido aparecer no DOM.
7. **Transparência:** aviso fixo de que o anonimato é **parcial** (o texto do currículo pode revelar identidade indiretamente).

### 5.12. Design system e TailwindCSS

- **Design tokens** (cores, tipografia, espaçamento, raios, sombras) definidos como variáveis CSS no tema do Tailwind; nenhuma cor "solta" nos componentes.
- **Mobile-first:** estilos base para telas pequenas; breakpoints `sm`, `md`, `lg` para ampliar.
- **Componentes base** em `shared/ui`: Button, Input, Textarea, Select, TagInput, Dialog, Toast, Skeleton, Badge, Table, Tabs, Alert, EmptyState, FileDropzone.
- **Componentes de domínio** em cada `features/*/views`: ex.: `CriterioItem`, `CandidatoRankingRow`, `StatusTimeline`.
- **Acessibilidade por padrão:** foco visível, rótulos associados, contraste mínimo AA, navegação por teclado, `aria-live` em estados assíncronos.
- Ordem de classes e merge com `clsx` + `tailwind-merge`; extrair componente quando o mesmo conjunto de classes se repete.
- **Tema escuro e i18n:** fora do MVP, mas tokens e textos centralizados facilitam a evolução.

### 5.13. Tratamento de erros e degradação da IA

| Situação | Comportamento da interface |
| --- | --- |
| IA indisponível ao sugerir critérios (`503`) | Alerta claro e formulário manual de critérios (RF-B08). |
| IA indisponível na busca | Busca textual simples com aviso de resultados menos flexíveis (RF-C08). |
| Limite de requisições (`429`) | Mensagem amigável, bloqueio temporário do botão, sem repetição automática agressiva. |
| Análise de candidatura falhou | Candidato aparece como **"revisão necessária"** para o contratante; nunca descartado automaticamente (RF-E06). |
| Operação demorada | Indicador de progresso, polling com *backoff* e possibilidade de sair e voltar à tela. |
| Erro de rede ou 5xx | Estado de erro com "Tentar novamente"; formulários preservam o que o usuário digitou. |
| Sessão expirada (`401`) | Redirecionar ao login e retornar ao ponto de origem (`?next=`). |

**Segurança de conteúdo gerado:** textos de IA e descrições de vaga são **dados não confiáveis**. Renderizar como texto (ou markdown sanitizado). Nunca usar `dangerouslySetInnerHTML` com esses conteúdos.

### 5.14. Estratégia de testes

| Nível | Ferramenta | O que cobre |
| --- | --- | --- |
| Unitário de ViewModel | Vitest + `renderHook` + MSW | Estados, ações e regras de cada hook (ex.: `podePublicar`, polling terminal). |
| Componente (View) | React Testing Library | Renderização, acessibilidade básica e interações sem rede. |
| Contrato | Zod sobre respostas + MSW | Detecta divergência entre backend e frontend. |
| E2E | Playwright | Os cinco cenários da seção 2 e os testes de permissão. |
| Acessibilidade | axe (em E2E e componentes) | Violações em telas principais. |
| Anonimato | Teste dedicado (seção 5.11) | Ausência de identificadores na fase 1. |

### 5.15. Build, deploy e CI

- **CI** (GitHub Actions, plano gratuito): `lint` → `tsc --noEmit` → testes unitários → build → E2E nos fluxos críticos.
- **Previews por pull request** na hospedagem do frontend.
- **Variáveis de ambiente** tipadas e validadas na inicialização (Zod): `API_URL` (servidor) e `NEXT_PUBLIC_SITE_URL`. Nenhum segredo em variáveis `NEXT_PUBLIC_*`.
- **Deploy validado já na semana 1**, conforme a mitigação de riscos do documento de escopo.
- **Cabeçalhos de segurança** em `next.config`: CSP restritiva, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e `X-Frame-Options` (ou `frame-ancestors`).

---

## 6. Requisitos não funcionais

| ID | Categoria | Requisito |
| --- | --- | --- |
| RNF-01 | Desempenho | Páginas públicas: **LCP ≤ 2,5 s**, **INP ≤ 200 ms**, **CLS ≤ 0,1** (limiares "bom" do Core Web Vitals) em conexão móvel simulada. |
| RNF-02 | Desempenho | Uso de `next/image`, `next/font`, divisão automática de código e carregamento tardio (*lazy*) de componentes pesados (visualizador de PDF, matriz de triagem). |
| RNF-03 | Responsividade | Todas as telas utilizáveis de 360 px a desktop; sem rolagem horizontal indesejada. |
| RNF-04 | Acessibilidade | Conformidade-alvo **WCAG 2.1 AA** nas telas principais: contraste, foco visível, teclado, rótulos e mensagens de erro associadas. |
| RNF-05 | Compatibilidade | Versões recentes de Chrome, Firefox, Safari e Edge (desktop e mobile). |
| RNF-06 | Segurança | Cookies `httpOnly`; sem tokens em `localStorage`; CSP; sanitização de conteúdo gerado; proteção CSRF; validação de arquivo no cliente (somente UX; validação real no backend). |
| RNF-07 | Privacidade/LGPD | Coletar apenas o necessário; aviso de finalidade nos pontos de coleta; **sem analytics de terceiros** e sem dados pessoais em logs, URLs ou `<title>`; páginas legais publicadas. |
| RNF-08 | Confiabilidade | Todo fluxo assíncrono possui estados de carregamento, erro e nova tentativa; nenhum erro não tratado derruba a tela (uso de `error.tsx`). |
| RNF-09 | Manutenibilidade | TypeScript estrito; fronteiras MVVM aplicadas por lint; sem `any` sem justificativa; nomes de domínio consistentes com a API. |
| RNF-10 | Testabilidade | ViewModels testáveis sem DOM; backend simulável com MSW; ambiente de demonstração reprodutível. |
| RNF-11 | Observabilidade | Registro mínimo de erros no cliente (console estruturado, opcionalmente Sentry gratuito), **sem dados pessoais**. |
| RNF-12 | Idioma | Interface em **pt-BR**; textos centralizados para facilitar futura internacionalização. |
| RNF-13 | Custo | Somente serviços e bibliotecas gratuitos. |
| RNF-14 | Resiliência de integração | Camada de services isolada; trocar contrato, provedor ou endpoint exige alteração apenas no Model. |

---

## 7. Roadmap — Fase 2

Funcionalidades registradas para evolução, sem fazer parte do MVP (alinhadas ao roadmap do documento de escopo):

| Funcionalidade | Impacto no frontend |
| --- | --- |
| Mensagens entre candidato e contratante | Tela de conversas e **WebSockets** (ou SSE) para tempo real. |
| Notificações por e-mail e in-app | Central de notificações e preferências; canal em tempo real. |
| Busca vetorial avançada | Refinamento da experiência de busca; sem mudança estrutural no cliente. |
| Recomendações com feedback | Controles de "relevante / não relevante" nos cartões do mural. |
| Painéis analíticos | Gráficos do funil de recrutamento; biblioteca de gráficos. |
| Comparação avançada de candidatos | Visão lado a lado com múltiplos critérios. |
| Histórico e auditoria | Linha do tempo de decisões e alterações. |
| Exportação de relatórios | Geração/baixa de PDF/CSV. |
| Integrações externas | Telas de conexão e importação de perfis. |
| Testes técnicos e avaliações | Novas etapas no processo seletivo e no acompanhamento do candidato. |
| Tema escuro e internacionalização **(novo)** | Aproveita tokens e textos centralizados. |
| Currículo estruturado editável e visualizador de PDF próprio **(novo)** | Melhora a experiência da fase 1 e 2. |

A prioridade da Fase 2 dependerá dos resultados dos testes do MVP e das limitações identificadas na demonstração.

---

## 8. Riscos e dependências

### 8.1. Dependências técnicas

**Contrato de API e disponibilidade do backend**
O frontend depende de endpoints ainda não implementados.
**Mitigação:** contrato único da seção 5.8 (já alinhado com o backend), formalizar em OpenAPI, validar respostas com Zod e desenvolver contra mocks MSW.

**Serviços de IA (latência e limites)**
Respostas lentas, limites de cota e indisponibilidade afetam estruturação, busca e triagem.
**Mitigação:** timeout, polling do estado da triagem, envio explícito da busca (sem chamadas por tecla), estados de degradação (seção 5.13) e fallbacks manuais.

**Cookies e hospedagem em origens diferentes**
Frontend e backend em domínios distintos complicam cookies de sessão e CORS.
**Mitigação:** `rewrites` do Next.js para manter a mesma origem; validar a autenticação ponta a ponta já na primeira semana.

**Limites da hospedagem gratuita do frontend**
Limites de execução e de uso podem afetar SSR e operações longas.
**Mitigação:** manter operações longas fora do SSR, usar ISR/SSG sempre que possível e validar o deploy cedo.

**Armazenamento e exibição de currículos**
**Mitigação:** URLs assinadas de curta duração, nenhum link permanente e nenhuma cópia do arquivo em armazenamento do navegador.

### 8.2. Riscos de produto e de interface

**Complexidade excessiva para o prazo**
MVVM, SSR e múltiplos fluxos podem consumir tempo.
**Mitigação:** priorizar os requisitos **M**; usar ViewModel apenas onde há estado ou regra; reaproveitar componentes de `shared/ui`; adiar itens **S** e **C**.

**Vazamento de identidade na fase 1**
Um erro de DTO ou de renderização expõe dados que deveriam estar ocultos.
**Mitigação:** DTOs e tipos distintos, teste de anonimato automatizado, sem PDF original na fase 1 e revisão manual antes da demonstração.

**Interpretação da IA como decisão final**
A interface pode induzir o contratante a confiar cegamente na classificação.
**Mitigação:** avisos persistentes, justificativas vinculadas a critérios, destaque para "revisão necessária" e possibilidade clara de contestar.

**Critérios de seleção injustos**
**Mitigação:** a interface não exibe nem solicita atributos protegidos na triagem; o contratante revisa critérios antes de publicar.

**Limites da seleção cega**
**Mitigação:** aviso visível de que o anonimato é parcial e documentação na página "Como funciona".

**Proteção de dados e LGPD**
**Mitigação:** consentimento e finalidade nos formulários, páginas legais, ausência de analytics de terceiros e de dados pessoais em URLs e logs.

**Desempenho percebido em polling**
Polling excessivo gera carga e consome a cota.
**Mitigação:** intervalos de 3 a 5 s com *backoff*, pausa em aba oculta e parada em estados finais.

---

## 9. Cronograma de execução (Frontend)

Alinhado ao cronograma do documento de escopo.

### Semana 1 — Fundação e fluxo principal

- Criar o projeto (Next.js, TypeScript estrito, Tailwind, ESLint com fronteiras MVVM, Prettier).
- Configurar CI, deploy inicial, variáveis de ambiente e `rewrites` para o backend.
- Preparar mocks MSW a partir do contrato da seção 5.8.
- Criar design tokens e componentes base de `shared/ui`; cliente HTTP e tratamento global de erros.
- Implementar autenticação (cadastro, login, logout, middleware e guardas) e perfis.
- Implementar listagem de vagas do contratante e formulário de criação de vaga (sem IA).
- Páginas estáticas: landing, privacidade, termos.

**Entrega:** candidatos e contratantes acessam áreas distintas, preenchem perfil e o contratante cria e salva uma vaga.

### Semana 2 — IA e candidaturas

- Assistente de vaga: sugestão por IA, revisão e confirmação de critérios, publicação e fallback manual.
- Mural personalizado, pesquisa flexível e detalhe de vaga.
- Páginas públicas `/vagas` e `/vagas/[slug]` com ISR, metadados, JSON-LD, `robots` e `sitemap`.
- Upload de currículo, fluxo de candidatura, "Minhas candidaturas" e estado da análise (polling).
- Primeira versão da tela de triagem da fase 1.

**Entrega:** o candidato encontra vagas, candidata-se e acompanha o status; a vaga é publicada com critérios revisados.

### Semana 3 — Seleção e validação

- Ranking, matriz de critérios, justificativas e evidências na fase 1.
- Contestação de classificação, avanço para fase 2 e visão identificada.
- Atualização de status e linha do tempo do candidato.
- Testes de permissão, teste de anonimato, E2E dos cinco cenários e verificação de acessibilidade.
- Revisão de desempenho das páginas públicas, correções e preparação da demonstração.

**Entrega:** fluxo completo demonstrável, da publicação da vaga à revisão dos candidatos, sem erros bloqueantes.

---

## 10. Critérios de aceite do MVP (Frontend)

A versão será considerada concluída quando:

- Um contratante criar uma vaga, acionar a IA, revisar/editar os critérios e publicá-la somente após confirmação explícita.
- Um candidato criar seu perfil e visualizar vagas recomendadas no mural.
- A pesquisa por linguagem natural exibir resultados pertinentes para consultas não literais e tratar estados de vazio, erro e indisponibilidade da IA.
- O candidato puder enviar um currículo (cadastrado ou específico) e concluir a candidatura, sem duplicidade.
- O contratante visualizar o ranking da fase 1 **sem nenhum identificador direto**, com critérios, evidências e justificativas da IA.
- O contratante puder contestar uma classificação (com justificativa), avançar candidatos para a fase 2 e visualizar seus dados identificados.
- O contratante puder atualizar o status e o candidato visualizar o status na plataforma.
- Candidatos e contratantes não acessarem telas ou dados fora do seu perfil e das suas candidaturas.
- As páginas públicas listadas como **Indexar** possuírem metadados corretos, estiverem no `sitemap.xml` e atenderem aos limiares da seção 6; as áreas privadas estiverem como `noindex`.
- Os cinco cenários E2E passarem e não houver erros bloqueantes no ambiente de demonstração.

### Definição de pronto (DoD) por funcionalidade **(novo)**

- Requisito atendido na interface, com estados de carregamento, vazio e erro.
- ViewModel com testes unitários; fluxo crítico coberto por E2E.
- Sem violação de fronteiras MVVM (lint) e sem erros de TypeScript.
- Responsivo (mobile e desktop) e sem violações críticas de acessibilidade.
- Nenhum dado pessoal em URL, `<title>`, logs ou armazenamento do navegador.

---

## 11. Decisões de escopo e arquitetura recomendadas

| ID | Decisão | Justificativa |
| --- | --- | --- |
| D-01 | **Uma aplicação Next.js** (App Router), responsiva, sem app nativo. | Alinha-se ao escopo e simplifica o deploy. |
| D-02 | **MVVM por feature** com hooks como ViewModels e fronteiras aplicadas por lint. | Separa interface de lógica, favorece testes e trabalho em paralelo. |
| D-03 | **Renderização híbrida**: SSG/ISR para páginas públicas; CSR com carga inicial no servidor para áreas autenticadas. | SEO onde importa; interatividade onde é necessária. |
| D-04 | **TanStack Query** como única fonte de estado de servidor; sem estado global adicional. | Reduz código e erros de sincronização. |
| D-05 | **HTTP + polling no MVP; sem WebSockets.** SSE opcional; WebSockets reservados à Fase 2. | Chat e tempo real estão fora do escopo; polling funciona em hospedagem gratuita. |
| D-06 | **Proxy de mesma origem** (`rewrites`) entre frontend e backend. | Simplifica cookies, evita CORS e reduz risco de autenticação. |
| D-07 | **Anonimato por DTOs e tipos distintos**, nunca por ocultação visual. | Garante a fase 1 por construção. |
| D-08 | **IA sempre como sugestão** revisável, com fallback manual. | Cumpre o princípio de supervisão humana e a resiliência exigida. |
| D-09 | **Contrato primeiro:** contrato único (seção 5.8) + OpenAPI + Zod + MSW. | Permite que frontend e backend avancem em paralelo. |
| D-10 | **Áreas privadas `noindex`; apenas páginas públicas indexadas.** | Protege dados e foca o SEO em conteúdo público. |
| D-11 | **API em português**, espelhando as rotas de página (`/vagas`, `/candidato/*`, `/contratante/*`); valores de estado em inglês, iguais ao banco. | Um só vocabulário entre frontend, backend e documentação. |

---

## 12. Questões em aberto

| ID | Questão | Impacto | Responsável sugerido |
| --- | --- | --- | --- |
| Q-01 | ~~As vagas publicadas serão públicas e terão `slug`?~~ **Resolvido:** sim; `jobs.slug` único e `GET /vagas/{slug}`. | SEO, rotas, endpoints | — |
| Q-02 | ~~As operações de IA serão síncronas ou `202` + `jobId`?~~ **Resolvido:** síncronas com timeout no MVP; triagem acompanhada por `statusTriagem`. | Modelo de comunicação e UX de espera | — |
| Q-03 | ~~O backend fornecerá um extrato sanitizado na fase 1?~~ **Resolvido:** sim, `extratoSanitizado` no detalhe da candidatura; o PDF original só na fase 2. | Anonimato e interface da triagem | — |
| Q-04 | A triagem é disparada **automaticamente** ao candidatar-se ou manualmente pelo contratante? *Hoje (PR #3): manual, por `POST .../triagem`.* | Estados exibidos e botões | Equipe |
| Q-05 | ~~Os critérios têm pesos?~~ **Resolvido:** tipo (`REQUIRED`/`DESIRABLE`) e peso (0 < peso ≤ 10) separados. | Matriz de critérios e ranking | — |
| Q-06 | ~~O que ocorre ao editar critérios com candidaturas?~~ **Resolvido:** a confirmação é limpa e as triagens da vaga precisam ser reexecutadas. | UX de edição e reprocessamento | — |
| Q-07 | Tamanho máximo **resolvido: 5 MB**. Ainda aberto: número máximo de currículos por candidato. | Validação no cliente | Backend |
| Q-08 | Provedor de hospedagem do frontend definido? (Vercel Hobby sugerido; verificar adequação ao uso acadêmico.) | Deploy, SSR, limites | Equipe |
| Q-09 | Haverá exclusão de conta/dados no MVP (LGPD)? | Escopo de RF-A08 | Equipe |

---

## 13. Definição de sucesso do frontend

O principal resultado esperado é demonstrar, por uma interface clara e confiável, que a Celeta transforma uma descrição de vaga em critérios estruturados revisáveis, ajuda candidatos a encontrar oportunidades compatíveis e permite ao contratante conduzir uma triagem organizada, explicável e com identidade oculta na primeira fase.

A prioridade não é a quantidade de telas nem sofisticação visual, mas um **fluxo funcional e acessível**, arquiteturalmente limpo (MVVM), seguro o suficiente para a demonstração e concluído dentro do prazo acadêmico.
