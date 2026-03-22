# Agent Guide — Sticky Board

## Commands

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run lint         # ESLint
npx tsc --noEmit     # Type-check without building
npm test             # Jest unit tests
npm run test:e2e     # Playwright integration tests (starts dev server automatically)
```

Always run `npx tsc --noEmit` after making changes to verify there are no type errors.

## Architecture

**Two rendering contexts — keep them separate:**

- **Server** (`src/lib/`, `app/api/`, `app/board/page.tsx`) — can import from `src/lib/serverStore.ts` directly. Never import server modules from client components.
- **Client** (`src/components/`, `src/store/`, `src/hooks/`) — all files start with `'use client'`. Communicates with the server via `src/services/apiService.ts` (fetch wrapper).

**Data flow:**

```
serverStore.ts (in-memory state)
  ├── boardData.ts → app/board/page.tsx (SSR, passes initialData prop to Board)
  └── app/api/notes|users|activity (REST API)
        ↑
        apiService.ts (fetch)
        ↑
        boardStore.ts (Zustand, optimistic updates)
        ↑
        useBoard.ts → Board.tsx
```

**The `getBoardData()` function** in `src/lib/boardData.ts` is the single reusable entry point for reading all board state on the server. Use it from both SSR pages and API routes instead of calling `serverStore` functions individually.

## Key Conventions

**Path alias:** `@/` maps to `src/`. Use it for all imports within `src/`.

**State management:**

- `boardStore` owns server-derived state (notes, users, activity). Uses optimistic updates — apply locally first, confirm with API, rollback on error.
- `filterStore` owns UI-only filter/sort state. Never put filter state in `boardStore`.
- Components access stores through `useBoard` and `useFilters` hooks, not directly.

**SSR hydration:** `Board` receives `initialData` from the server page and hydrates the Zustand store synchronously via a `useState` initializer. This avoids the loading skeleton on first paint. Do not add client-side fetches that duplicate what SSR already provides.

**API routes** live in `app/api/` and follow REST conventions: `GET`/`POST` on collections, `PATCH`/`DELETE` on `[id]`. They call `serverStore` functions directly — no HTTP round-trips between route handlers.

**Server state persistence:** `serverStore.ts` uses `global.__notes` etc. so state survives Next.js hot reloads in development. This is intentional — do not change it to module-level `let` variables.

**Drag and drop:** Implemented with `@dnd-kit/core`. The `PointerSensor` uses `activationConstraint: { distance: 5 }` — without this, dnd-kit calls `preventDefault` on `pointerdown` and blocks click events on child elements. Do not remove this constraint.

**Comments:** Only write comments that explain _why_, not _what_. Code that describes its own behavior does not need a comment.

## File Responsibilities

| File                                            | Responsibility                                          |
| ----------------------------------------------- | ------------------------------------------------------- |
| `src/lib/serverStore.ts`                        | In-memory state + all mutation logic (server-only)      |
| `src/lib/boardData.ts`                          | `getBoardData()` — single read function for SSR and API |
| `src/services/apiService.ts`                    | `fetch` wrapper — one function per API endpoint         |
| `src/services/types.ts`                         | All shared TypeScript types. Add new types here.        |
| `src/store/boardStore.ts`                       | Zustand store with optimistic update logic              |
| `src/store/filterStore.ts`                      | Zustand store for filter/sort UI state                  |
| `src/components/board/DraggableNoteWrapper.tsx` | dnd-kit drag logic, isolated from Board                 |

## Adding a New API Endpoint

1. Add the mutation function to `src/lib/serverStore.ts`
2. Add the route handler in `app/api/`
3. Add the `fetch` call to `src/services/apiService.ts`
4. Call it from `boardStore.ts` with optimistic update + rollback pattern

## TypeScript

Strict mode is enabled. Do not use `any` — use `unknown` and narrow it, or define a proper type in `src/services/types.ts`. The `@/*` path alias must be used for cross-directory imports within `src/`.
