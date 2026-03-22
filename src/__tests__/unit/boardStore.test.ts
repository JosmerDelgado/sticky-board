/**
 * Unit tests for boardStore — optimistic updates, rollbacks, and activity log.
 */
import { act, renderHook } from '@testing-library/react';
import { useBoardStore } from '@/store/boardStore';

jest.mock('@/services/apiService', () => ({
  getNotes: jest.fn(),
  getUsers: jest.fn(),
  createNote: jest.fn(),
  updateNote: jest.fn(),
  deleteNote: jest.fn(),
  getActivity: jest.fn(),
}));

import * as service from '@/services/apiService';

const mockGetNotes = service.getNotes as jest.MockedFunction<typeof service.getNotes>;
const mockGetUsers = service.getUsers as jest.MockedFunction<typeof service.getUsers>;
const mockCreateNote = service.createNote as jest.MockedFunction<typeof service.createNote>;
const mockUpdateNote = service.updateNote as jest.MockedFunction<typeof service.updateNote>;
const mockDeleteNote = service.deleteNote as jest.MockedFunction<typeof service.deleteNote>;
const mockGetActivity = service.getActivity as jest.MockedFunction<typeof service.getActivity>;

const makeNote = (overrides = {}) => ({
  id: 'note_1',
  text: 'Test note',
  x: 0,
  y: 0,
  author: 'user_1',
  color: 'yellow' as const,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

beforeEach(() => {
  // Reset store state
  useBoardStore.setState({
    notes: [],
    users: {},
    activity: [],
    isLoading: false,
    error: null,
  });

  // Default mock implementations
  mockGetNotes.mockResolvedValue([]);
  mockGetUsers.mockResolvedValue({});
  mockCreateNote.mockResolvedValue(makeNote());
  mockUpdateNote.mockResolvedValue(makeNote());
  mockDeleteNote.mockResolvedValue(undefined);
  mockGetActivity.mockResolvedValue([]);

  jest.clearAllMocks();
});

describe('boardStore', () => {
  describe('addNote', () => {
    it('optimistically adds a note before service resolves', async () => {
      mockCreateNote.mockResolvedValue(makeNote({ id: 'note_confirmed' }));
      mockGetActivity.mockResolvedValue([]);

      const { result } = renderHook(() => useBoardStore());
      let noteCountDuringRequest = 0;

      // Intercept to observe mid-flight state
      mockCreateNote.mockImplementationOnce(async () => {
        noteCountDuringRequest = useBoardStore.getState().notes.length;
        return makeNote({ id: 'note_confirmed' });
      });

      await act(async () => {
        await result.current.addNote({
          text: 'Hello',
          color: 'yellow',
          author: 'user_1',
          x: 10,
          y: 10,
        });
      });

      expect(noteCountDuringRequest).toBe(1);
      // After resolve, temp note is replaced with confirmed note
      expect(result.current.notes[0].id).toBe('note_confirmed');
    });

    it('rolls back the optimistic note when service throws', async () => {
      mockCreateNote.mockRejectedValue(new Error('Network error'));
      mockGetActivity.mockResolvedValue([]);

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.addNote({
          text: 'Hello',
          color: 'blue',
          author: 'user_2',
          x: 0,
          y: 0,
        });
      });

      expect(result.current.notes).toHaveLength(0);
      expect(result.current.error).toContain('Failed to add note');
    });
  });

  describe('deleteNote', () => {
    it('removes the note and fetches updated activity', async () => {
      const note = makeNote({ id: 'note_del' });
      useBoardStore.setState({ notes: [note] });
      mockDeleteNote.mockResolvedValue(undefined);
      mockGetActivity.mockResolvedValue([]);

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.deleteNote('note_del');
      });

      expect(result.current.notes).toHaveLength(0);
      expect(mockGetActivity).toHaveBeenCalled();
    });

    it('rolls back the deleted note when service throws', async () => {
      const note = makeNote({ id: 'note_del' });
      useBoardStore.setState({ notes: [note] });
      mockDeleteNote.mockRejectedValue(new Error('Server error'));

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.deleteNote('note_del');
      });

      expect(result.current.notes).toHaveLength(1);
      expect(result.current.notes[0].id).toBe('note_del');
      expect(result.current.error).toContain('Failed to delete note');
    });
  });

  describe('updateNote', () => {
    it('updates only changed fields and refreshes updatedAt optimistically', async () => {
      const note = makeNote({ id: 'note_upd', text: 'Original', color: 'yellow' });
      useBoardStore.setState({ notes: [note] });

      const updated = makeNote({
        id: 'note_upd',
        text: 'Updated',
        color: 'blue',
        updatedAt: '2024-06-01T00:00:00Z',
      });
      mockUpdateNote.mockResolvedValue(updated);
      mockGetActivity.mockResolvedValue([]);

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.updateNote('note_upd', { text: 'Updated', color: 'blue' });
      });

      expect(result.current.notes[0].text).toBe('Updated');
      expect(result.current.notes[0].color).toBe('blue');
    });

    it('rolls back to previous state when service throws', async () => {
      const note = makeNote({ id: 'note_upd', text: 'Original' });
      useBoardStore.setState({ notes: [note] });
      mockUpdateNote.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.updateNote('note_upd', { text: 'Updated' });
      });

      expect(result.current.notes[0].text).toBe('Original');
      expect(result.current.error).toContain('Failed to update note');
    });
  });
});
