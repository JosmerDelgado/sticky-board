/**
 * boardStore — owns all server-derived state: notes, users, and activity log.
 * Uses optimistic updates so the UI responds instantly and rolls back on error.
 */
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import * as service from '@/services/apiService';
import {
  ActivityEvent,
  CreateNotePayload,
  StickyNote,
  UpdateNotePayload,
  UsersMap,
} from '@/services/types';

interface BoardState {
  notes: StickyNote[];
  users: UsersMap;
  activity: ActivityEvent[];
  isLoading: boolean;
  error: string | null;

  /**
   * Loads all notes from the service. Called once on board mount.
   * Lives here because notes are the primary domain entity of this store.
   */
  fetchNotes: () => Promise<void>;

  /**
   * Loads the users map from the service. Called once on board mount.
   * Lives here (not a separate store) because users are tightly coupled to notes
   * for author name resolution and avatar display.
   */
  fetchUsers: () => Promise<void>;

  /**
   * Optimistically adds a note to local state, then confirms with the service.
   * Rolls back the temporary note and sets an error message if the service call fails.
   */
  addNote: (payload: CreateNotePayload) => Promise<void>;

  /**
   * Optimistically applies the update to local state, then confirms with the service.
   * Rolls back to the previous note state and sets an error message on failure.
   */
  updateNote: (id: string, payload: UpdateNotePayload) => Promise<void>;

  /**
   * Optimistically removes the note from local state, then confirms with the service.
   * Re-inserts the note at its original position and sets an error message on failure.
   */
  deleteNote: (id: string) => Promise<void>;

  /**
   * Fetches the activity log from the service and replaces the local copy.
   * Called after board data is loaded and after mutations to keep the timeline current.
   */
  fetchActivity: () => Promise<void>;

  /** Clears any displayed error message. */
  clearError: () => void;
}

export const useBoardStore = create<BoardState>()(
  devtools(
    (set, get) => ({
      notes: [],
      users: {},
      activity: [],
      isLoading: false,
      error: null,

      fetchNotes: async () => {
        set({ isLoading: true, error: null }, false, 'fetchNotes/pending');
        try {
          const notes = await service.getNotes();
          set({ notes, isLoading: false }, false, 'fetchNotes/fulfilled');
        } catch (err) {
          set(
            { isLoading: false, error: 'Failed to load notes. Please refresh.' },
            false,
            'fetchNotes/rejected'
          );
        }
      },

      fetchUsers: async () => {
        try {
          const users = await service.getUsers();
          set({ users }, false, 'fetchUsers/fulfilled');
        } catch {
          // Users are non-critical — board still renders without resolved names
          set({ error: 'Failed to load user data.' }, false, 'fetchUsers/rejected');
        }
      },

      addNote: async (payload) => {
        // Optimistic: create a temporary note with a placeholder id
        const tempId = `temp_${Date.now()}`;
        const tempNote: StickyNote = {
          ...payload,
          id: tempId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ notes: [...s.notes, tempNote] }), false, 'addNote/optimistic');

        try {
          const confirmed = await service.createNote(payload);
          // Replace temp note with confirmed note from service
          set(
            (s) => ({
              notes: s.notes.map((n) => (n.id === tempId ? confirmed : n)),
            }),
            false,
            'addNote/fulfilled'
          );
          await get().fetchActivity();
        } catch (err) {
          // Rollback
          set(
            (s) => ({
              notes: s.notes.filter((n) => n.id !== tempId),
              error: 'Failed to add note. Please try again.',
            }),
            false,
            'addNote/rejected'
          );
        }
      },

      updateNote: async (id, payload) => {
        const previous = get().notes.find((n) => n.id === id);
        if (!previous) return;

        // Optimistic update
        set(
          (s) => ({
            notes: s.notes.map((n) =>
              n.id === id ? { ...n, ...payload, updatedAt: new Date().toISOString() } : n
            ),
          }),
          false,
          'updateNote/optimistic'
        );

        try {
          const confirmed = await service.updateNote(id, payload);
          set(
            (s) => ({
              notes: s.notes.map((n) => (n.id === id ? confirmed : n)),
            }),
            false,
            'updateNote/fulfilled'
          );
          await get().fetchActivity();
        } catch {
          // Rollback to previous state
          set(
            (s) => ({
              notes: s.notes.map((n) => (n.id === id ? previous : n)),
              error: 'Failed to update note. Please try again.',
            }),
            false,
            'updateNote/rejected'
          );
        }
      },

      deleteNote: async (id) => {
        const previous = get().notes.find((n) => n.id === id);
        if (!previous) return;

        // Optimistic removal
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }), false, 'deleteNote/optimistic');

        try {
          await service.deleteNote(id);
          await get().fetchActivity();
        } catch {
          // Rollback — re-insert at original position
          set(
            (s) => ({
              notes: [...s.notes, previous],
              error: 'Failed to delete note. Please try again.',
            }),
            false,
            'deleteNote/rejected'
          );
        }
      },

      fetchActivity: async () => {
        try {
          const activity = await service.getActivity();
          set({ activity }, false, 'fetchActivity/fulfilled');
        } catch {
          // Activity is non-critical — silently fail
        }
      },

      clearError: () => set({ error: null }, false, 'clearError'),
    }),
    { name: 'BoardStore' }
  )
);
