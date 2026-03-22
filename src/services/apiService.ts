import { ActivityEvent, CreateNotePayload, StickyNote, UpdateNotePayload, UsersMap } from './types';

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} → ${res.status}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const getNotes = () => api<StickyNote[]>('/api/notes');
export const getUsers = () => api<UsersMap>('/api/users');
export const getActivity = () => api<ActivityEvent[]>('/api/activity');

/**
 * @param payload - Note fields required to create a new note.
 */
export const createNote = (payload: CreateNotePayload) =>
  api<StickyNote>('/api/notes', { method: 'POST', body: JSON.stringify(payload) });

/**
 * @param id - ID of the note to update.
 * @param payload - Partial note fields to apply.
 */
export const updateNote = (id: string, payload: UpdateNotePayload) =>
  api<StickyNote>(`/api/notes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

/**
 * @param id - ID of the note to delete.
 */
export const deleteNote = (id: string) => api<void>(`/api/notes/${id}`, { method: 'DELETE' });
