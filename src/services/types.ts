export type NoteColor = 'yellow' | 'blue' | 'green' | 'pink' | 'orange' | 'purple';

/**
 * Core sticky note — matches the API/mock JSON contract exactly.
 * Example: { id: "note_123", text: "Login flow is confusing",
 *            x: 412, y: 891, author: "user_7", color: "yellow",
 *            createdAt: "2024-01-15T10:30:00Z", updatedAt: "2024-01-15T10:30:00Z" }
 */
export interface StickyNote {
  id: string; // e.g. "note_123"
  text: string; // note content, max 280 chars
  x: number; // board position (pixels from left)
  y: number; // board position (pixels from top)
  author: string; // user ID reference, e.g. "user_7" — resolve via UsersMap
  color: NoteColor;
  createdAt: string; // ISO 8601 — set by mock service on create
  updatedAt: string; // ISO 8601 — set by mock service on create/edit
}

// Payloads — what the UI sends to the service layer

export type CreateNotePayload = Omit<StickyNote, 'id' | 'createdAt' | 'updatedAt'>;

export type UpdateNotePayload = Partial<Pick<StickyNote, 'text' | 'color' | 'x' | 'y'>>;

// Users — resolved separately, never embedded inside StickyNote

export interface User {
  id: string; // e.g. "user_7"
  name: string;
  avatarUrl?: string;
}

/** Lookup map used by components to resolve author IDs to display info */
export type UsersMap = Record<string, User>;

// Activity log

export interface ActivityEvent {
  id: string;
  type: 'created' | 'edited' | 'deleted';
  noteId: string;
  noteSnapshot: StickyNote; // state of the note at the time of the event
  timestamp: string; // ISO 8601
  actor: string; // user ID
}

// Filter & sort

export type SortField = 'position' | 'createdAt' | 'updatedAt' | 'author' | 'color';
export type SortDirection = 'asc' | 'desc';

export interface FilterState {
  colors: NoteColor[];
  authorIds: string[];
  sortField: SortField;
  sortDirection: SortDirection;
}
