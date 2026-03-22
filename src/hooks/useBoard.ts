/**
 * Custom hook that exposes board store selectors as a stable, typed API.
 * Components import this hook instead of accessing the store directly,
 * so selector logic is centralized and changes don't ripple through the codebase.
 */
import { useBoardStore } from '@/store/boardStore';
import { CreateNotePayload, UpdateNotePayload } from '@/services/types';

/** Returns all board state and actions needed by board-level components. */
export function useBoard() {
  const notes = useBoardStore((s) => s.notes);
  const users = useBoardStore((s) => s.users);
  const activity = useBoardStore((s) => s.activity);
  const isLoading = useBoardStore((s) => s.isLoading);
  const error = useBoardStore((s) => s.error);

  const fetchNotes = useBoardStore((s) => s.fetchNotes);
  const fetchUsers = useBoardStore((s) => s.fetchUsers);
  const fetchActivity = useBoardStore((s) => s.fetchActivity);
  const addNote = useBoardStore((s) => s.addNote);
  const updateNote = useBoardStore((s) => s.updateNote);
  const deleteNote = useBoardStore((s) => s.deleteNote);
  const clearError = useBoardStore((s) => s.clearError);

  return {
    notes,
    users,
    activity,
    isLoading,
    error,
    fetchNotes,
    fetchUsers,
    fetchActivity,
    addNote: (payload: CreateNotePayload) => addNote(payload),
    updateNote: (id: string, payload: UpdateNotePayload) => updateNote(id, payload),
    deleteNote: (id: string) => deleteNote(id),
    clearError,
  };
}
