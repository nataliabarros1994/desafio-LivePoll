# LivePoll

> Plataforma de **enquetes em tempo real**. Crie uma enquete, compartilhe o link, e veja os votos chegarem ao vivo.

LivePoll é o desafio de frontend da **Union Developers** implementado com qualidade enterprise: Next.js 15 (App Router), TypeScript estrito, Supabase com Realtime, TanStack Query, React Hook Form + Zod, Tailwind/shadcn, Framer Motion, Storybook e Vitest.

> **Stack:** Next.js 15 · React 19 · TypeScript · TailwindCSS · shadcn/ui · Supabase (Postgres + Realtime) · TanStack Query · React Hook Form · Zod · Framer Motion · Lucide · Storybook · Vitest · React Testing Library.

---

## ✨ Funcionalidades

- **Home** com listagem de enquetes em cards modernos, filtros por status (Todas · Não iniciadas · Em andamento · Finalizadas), ordenação (recentes, mais antigas, mais votadas, encerram em breve), busca por título, skeletons elegantes, empty/error states e atualização em **tempo real**.
- **Criação de enquetes** com formulário tipado (RHF + Zod), `useFieldArray` para opções dinâmicas (mín. 3, máx. 10), validação progressiva, mensagens de erro localizadas, animações de entrada/saída para opções, toast de feedback e redirect automático.
- **Página de detalhes** com header da enquete, badges de status, contadores ao vivo, votação (com optimistic update) e barras de progresso animadas. **Voto único por navegador** via localStorage (UX), **revalidação atômica** server-side via RPC `register_vote`.
- **Realtime** via Supabase Realtime: novas enquetes aparecem na grade automaticamente; votos atualizam a página de detalhes sem reload.
- **Dark mode** persistente via `next-themes`, tema sincronizado com o sistema operacional.
- **Acessibilidade**: focus rings, `aria-*` em badges/progress bars, navegação por teclado, animações respeitam `prefers-reduced-motion`.
- **Storybook** com stories para todos os componentes do domínio + matriz de variantes.
- **Vitest + React Testing Library** com testes para schemas, utils (status, percentages, slugify) e componentes (StatusBadge, PollProgressBar, PollCard).

---

## 🚀 Setup local

```bash
# Pré-requisitos: Node 20+, npm 10+ (ou pnpm/yarn equivalentes)

git clone <repo> livepoll && cd livepoll
npm install

# 1) Variáveis de ambiente
cp .env.example .env.local
# preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
# (SUPABASE_SERVICE_ROLE_KEY é opcional — usado apenas em jobs server-side)

# 2) Banco de dados
# - crie um projeto em https://supabase.com
# - aplique a migration:
#     supabase link --project-ref <ref>
#     supabase db push
# - (opcional) carregue dados de exemplo:
#     psql "$DATABASE_URL" -f supabase/seed.sql
# - (opcional) regenere os tipos:
#     npm run supabase:types

# 3) Dev server
npm run dev   # http://localhost:3000
```

### Variáveis de ambiente

Veja [`.env.example`](./.env.example). Mínimo para rodar:

| Variável                          | Onde usar   | Descrição                                            |
| --------------------------------- | ----------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`             | cliente     | URL pública (afeta OG + links de "Compartilhar")      |
| `NEXT_PUBLIC_APP_NAME`            | cliente     | Nome do app (default `LivePoll`)                      |
| `NEXT_PUBLIC_SUPABASE_URL`        | cliente     | URL do projeto Supabase                               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | cliente     | Chave anon do projeto Supabase                        |
| `SUPABASE_SERVICE_ROLE_KEY`       | server-only | (Opcional) Necessário só para jobs admin futuros      |

---

## 📜 Scripts

| Comando                    | O que faz                                              |
| -------------------------- | ------------------------------------------------------ |
| `npm run dev`              | Next.js dev server com Turbopack                       |
| `npm run build`            | Build de produção                                      |
| `npm run start`            | Roda o build de produção                               |
| `npm run lint`             | ESLint (next/core-web-vitals + storybook + prettier)   |
| `npm run typecheck`        | `tsc --noEmit`                                         |
| `npm run format`           | Prettier (write)                                       |
| `npm run test`             | Vitest, single run                                     |
| `npm run test:watch`       | Vitest em watch                                        |
| `npm run test:coverage`    | Vitest com V8 coverage                                 |
| `npm run storybook`        | Storybook em `http://localhost:6006`                   |
| `npm run storybook:build`  | Storybook estático (publica em CDN)                    |
| `npm run supabase:types`   | Regenera `src/types/database.types.ts`                 |

---

## 🧱 Arquitetura

> Documentação completa em [`ARCHITECTURE.md`](./ARCHITECTURE.md). Resumo:

```
src/
├── app/                    # App Router (Home, Nova enquete, Detalhes, API health)
│   ├── page.tsx
│   ├── polls/new/page.tsx
│   ├── polls/[id]/page.tsx  + poll-detail.tsx (client island)
│   └── api/health/route.ts
├── components/
│   ├── ui/         # shadcn primitives + Segmented + Spinner + Select + Dialog
│   ├── layout/     # Header, Footer, Container, PageHeader, ThemeToggle
│   ├── feedback/   # EmptyState, ErrorState, LoadingSpinner
│   ├── poll/       # PollCard, PollGrid, PollFilters, PollHeader, PollStats,
│   │              # VoteOption, PollResults, PollProgressBar, StatusBadge,
│   │              # PollCardSkeleton, CopyLinkButton, EmptyPollState
│   └── forms/      # CreatePollForm (RHF + useFieldArray + Zod), FormField
├── hooks/          # usePollsQuery, usePollQuery, useCreatePollMutation,
│                  # useVoteMutation (optimistic), useRealtimePolls,
│                  # useRealtimeVotes, useVotedPolls, useCurrentTime, …
├── services/       # polls.service, votes.service (RPC), realtime.service
├── lib/            # supabase clients (browser/server), env (Zod), query-client,
│                  # logger, utils (cn)
├── schemas/        # Zod: createPollSchema, voteSchema, filtersSchema
├── types/          # database.types (Supabase), poll.types, vote.types, api.types
├── constants/      # config (limites, status meta, sort), routes, messages
├── utils/          # poll-status, format-date, calculate-percentage, slugify, …
├── providers/      # AppProviders (Theme → Query → Supabase → Toast)
├── stories/        # Storybook
├── tests/          # test-utils, fixtures
└── styles/         # themes.css (overlays opcionais)
supabase/
├── migrations/0001_init.sql    # tables, indexes, RLS, register_vote() RPC, realtime
└── seed.sql
```

### Decisões técnicas

- **Server-first, hidratado no cliente.** Cada página de detalhes prefetcha o dado no Server Component e injeta no cache via `setQueryData` — primeira pintura sem skeleton, depois o cliente assume o realtime.
- **Voto atômico via RPC.** `register_vote(p_option_id uuid)` é `SECURITY DEFINER`, trava a linha (`SELECT … FOR UPDATE`) e re-valida `start_date ≤ now() < end_date` antes de incrementar. Evita race conditions de votos simultâneos sem precisar de auth.
- **Status derivado.** A função pura `getPollStatus(poll, now)` calcula `not_started` / `in_progress` / `finished` a partir das datas. UI atualiza a cada 30 s via `useCurrentTime`, garantindo a transição sem refresh.
- **Optimistic updates seguros.** `useVoteMutation` bumpa o counter localmente, faz snapshot do estado anterior e reverte em caso de erro. Supabase Realtime entrega a mesma mudança de outros dispositivos — a atualização do cache é idempotente.
- **Realtime sem singleton global.** Cada hook (`useRealtimePolls`, `useRealtimeVotes`) abre um canal próprio com cleanup determinístico (`useEffect` return). Filtros server-side garantem que a página de detalhes só receba eventos do poll certo.
- **Tipos como contrato.** `database.types.ts` é gerado pelo Supabase CLI; o domínio (`Poll`, `PollOption`) é uma extensão tipada que adiciona `percentage`, `totalVotes` e `status`. UI nunca toca a row crua.
- **`Result<T>` em vez de exceções.** Services retornam `Result<T>`. Hooks unwrap e lançam dentro do `mutationFn` para casar com os estados do React Query.
- **Tailwind + tokens HSL.** Tema light/dark via CSS variables (`--primary`, `--success`, `--chart-1..5`). Tailwind config consome os tokens, então cores no JSX nunca são raw hex.

---

## 🔁 Como o realtime funciona

```
            ┌─────────────────────────┐
Vote click  │ useVoteMutation         │ (optimistic) → UI atualiza imediato
            └────────────┬────────────┘
                         ▼
         votesService.submit() ──► RPC register_vote(p_option_id)
                         │              ▲
                         │              │ trava linha, re-checa janela, votes++
                         ▼              │
                   Postgres ────────────┘
                         │
                         │  emite UPDATE em poll_options (publication: supabase_realtime)
                         ▼
            ┌────────────────────────┐
Outras abas │ useRealtimeVotes       │ ── recebe payload e faz setQueryData
            └────────────────────────┘    no cache local — barras animam.
```

Na Home (`useRealtimePolls`) o mesmo princípio captura `INSERT` em `polls`, `UPDATE` em `polls` e `UPDATE` em `poll_options` — toda enquete e voto novo se materializa na grade sem refresh.

---

## 🧪 Testes

```bash
npm run test            # one shot
npm run test:watch      # watch mode
npm run test:coverage   # V8 coverage report em ./coverage/
```

Cobertura priorizada em camadas de regra de negócio (schemas, status, percentages) + componentes-chave (StatusBadge, PollCard, PollProgressBar). UI puramente visual é validada via Storybook + revisão visual.

Helpers em `src/tests/test-utils.tsx`:

```tsx
import { renderWithProviders, screen, userEvent } from '@/tests/test-utils';
```

Embrulham a UI em ThemeProvider + QueryClientProvider para que componentes que usam React Query renderizem sem mock manual.

---

## 📚 Storybook

```bash
npm run storybook
```

Toolbar superior alterna `light` / `dark`. Stories cobrem:

- **UI**: Button (variants), Input, Card
- **Poll**: StatusBadge, PollCard (Live / NotStarted / Finished / NoVotes), PollGrid, PollFilters, PollProgressBar, PollResults (InProgress / Finished), EmptyPollState

---

## 🚢 Deploy (Vercel)

1. Push do repositório no GitHub.
2. Em [vercel.com](https://vercel.com), **Import Project** → selecione o repo.
3. Configure as env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`).
4. Build command: `npm run build` · Output: `.next` (default).
5. Após o primeiro deploy, ajuste `NEXT_PUBLIC_APP_URL` para o domínio real e habilite o realtime no projeto Supabase (já configurado pela migration via `alter publication`).

Storybook pode ir para [Chromatic](https://www.chromatic.com) ou Vercel separadamente — `npm run storybook:build` gera o estático em `storybook-static/`.

---

## 🗺️ Roadmap

- [ ] Autenticação opcional (magic link Supabase) + dashboard de "minhas enquetes"
- [ ] Voto múltiplo (`allow_multiple`) e ranqueamento ponderado
- [ ] Anti-fraude server-side com rate limiting por IP / fingerprint hash
- [ ] Internacionalização (en-US além de pt-BR)
- [ ] Embed widget (`<iframe>` para apresentações)
- [ ] Métricas em tempo real (votos/min) e timeline
- [ ] PWA + push notifications de fim de enquete

---

## 📝 Licença

Projeto desenvolvido como **desafio técnico**. Código sem licença pública — uso interno.
