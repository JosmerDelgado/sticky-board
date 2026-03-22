# Sticky Board — Collaborative Brainstorming

A fully-functional collaborative sticky notes board built with Next.js 14, Zustand, and Tailwind CSS.

---

## Features

- **Board Canvas** — freeform drag-and-drop canvas (powered by dnd-kit) and a sorted masonry grid view
- **Add / Edit / Delete Notes** — optimistic UI with rollback; focus-trapped modals; delete confirmation
- **Filter Bar** — filter by color (multi-select swatches) + author (multi-select dropdown) with dismissible chips and live result count
- **Sort Controls** — sort by Date created, Last updated, Author, or Color; ascending/descending toggle
- **Activity Timeline** — collapsible sidebar showing the full event log; hovering an item highlights the related note on the canvas
- **Server-Side Rendering** — initial board data is fetched server-side and hydrated into the client store, eliminating the first-load fetch
- **REST API** — Next.js Route Handlers back the board (`/api/notes`, `/api/users`, `/api/activity`); all mutations go through `fetch`
- **Accessibility** — keyboard navigation, focus traps, `aria-live` regions, semantic HTML throughout

---

## Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Navigate to `/board` for the full app.

### Build for production

```bash
npm run build
npm start
```

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph App["Next.js App Router"]
        Landing["/ (Landing page)"]
        BoardPage["/board (Server Component)"]
        API["/api/notes\n/api/users\n/api/activity"]
    end

    subgraph ServerLib["Server"]
        BoardData["boardData.ts\n(getBoardData)"]
        ServerStore["serverStore.ts\n(in-memory state)"]
    end

    subgraph ClientComponents["Client Components"]
        Board["Board.tsx\n(orchestrator)"]
        FilterBar["FilterBar.tsx"]
        NoteCard["NoteCard.tsx (memo)"]
        DraggableWrapper["DraggableNoteWrapper.tsx\n(dnd-kit)"]
        NoteForm["NoteForm.tsx"]
        ActivityTimeline["ActivityTimeline.tsx"]
        DeleteConfirm["DeleteConfirm.tsx"]
    end

    subgraph Stores["Zustand Stores"]
        BoardStore["boardStore\n(notes, users, activity)"]
        FilterStore["filterStore\n(colors, authors, sort)"]
    end

    subgraph Service["Client Service"]
        ApiService["apiService.ts\n(fetch wrapper)"]
    end

    BoardPage -->|"getBoardData()"| BoardData
    BoardData --> ServerStore
    API --> ServerStore
    BoardPage -->|initialData prop| Board

    Board --> FilterBar
    Board --> NoteCard
    Board --> DraggableWrapper
    Board --> NoteForm
    Board --> ActivityTimeline
    Board --> DeleteConfirm

    Board --> BoardStore
    FilterBar --> FilterStore
    BoardStore -->|fetch| ApiService
    ApiService --> API
```

---

## Project Structure

```
app/
  layout.tsx              — Root layout
  page.tsx                — Landing page
  board/
    page.tsx              — Board page (Server Component, SSR data)
  api/
    notes/route.ts        — GET /api/notes, POST /api/notes
    notes/[id]/route.ts   — PATCH /api/notes/:id, DELETE /api/notes/:id
    users/route.ts        — GET /api/users
    activity/route.ts     — GET /api/activity

src/
  lib/
    boardData.ts          — getBoardData(): reusable server function (SSR + API)
    serverStore.ts        — In-memory server state (seed data, mutations)
  services/
    types.ts              — All shared TypeScript interfaces
    apiService.ts         — fetch-based client for the REST API
  store/
    boardStore.ts         — Zustand: notes, users, activity (optimistic updates)
    filterStore.ts        — Zustand: filter/sort UI state
  hooks/
    useBoard.ts           — Selector wrapper for boardStore
    useFilters.ts         — Selector wrapper for filterStore
  utils/
    filterNotes.ts        — Pure filter function
    sortNotes.ts          — Pure sort functions
    activityHelpers.ts    — relativeTime, isRecentNote, buildActionText
  components/
    ui/
      Button.tsx          — Generic button (primary/secondary/danger/ghost)
      Modal.tsx           — Focus-trapped dialog portal
      Toast.tsx           — Non-blocking notification (aria-live)
      Avatar.tsx          — Initials avatar with deterministic color
      SkeletonCard.tsx    — Loading placeholder
    board/
      Board.tsx           — Main orchestrator component
      DraggableNoteWrapper.tsx — dnd-kit draggable wrapper
      NoteCard.tsx        — Individual note card (React.memo)
      NoteForm.tsx        — Create/edit form
      DeleteConfirm.tsx   — Delete confirmation modal
      FilterBar.tsx       — Filter + sort controls
      ActivityTimeline.tsx — Collapsible event sidebar
  __tests__/
    unit/                 — Jest + RTL unit tests
    integration/          — Playwright e2e tests
```

---

## Testing

### Unit tests (Jest + React Testing Library)

```bash
npm test                # Run all unit tests
npm run test:coverage   # Run with coverage report
```

Tests cover:

- `filterNotes.ts` — all filter combinations
- `sortNotes.ts` — all sort fields and directions
- `boardStore` — optimistic add/update/delete + rollback
- `filterStore` — setters and resetFilters
- `NoteCard` — rendering, recent badge, click/keyboard handlers
- `FilterBar` — color toggles, chips, reset button

### Integration tests (Playwright)

```bash
npm run test:e2e
```

Playwright starts the dev server automatically via `webServer` config.

Flows covered:

- Add a note → appears on board
- Edit a note → updated text reflected
- Delete a note with confirmation → removed
- Filter by color and author
- Sort by Last updated
- Activity timeline updates on add
- Keyboard-only flow (no mouse)

---

## Known Limitations

- **No real persistence** — server state lives in memory and resets on process restart. A real backend would use a database.
- **No real-time collaboration** — multiple browser tabs see independent state. WebSocket/SSE would be needed.
- **No authentication** — author selection is a dropdown from the seed user list.
