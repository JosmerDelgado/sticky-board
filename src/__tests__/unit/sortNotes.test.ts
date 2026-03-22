import { sortNotes } from '@/utils/sortNotes';
import { StickyNote, UsersMap } from '@/services/types';

const makeNote = (overrides: Partial<StickyNote>): StickyNote => ({
  id: 'note_x',
  text: 'Test',
  x: 0,
  y: 0,
  author: 'user_1',
  color: 'yellow',
  createdAt: '2024-01-01T10:00:00Z',
  updatedAt: '2024-01-01T10:00:00Z',
  ...overrides,
});

const users: UsersMap = {
  user_1: { id: 'user_1', name: 'Ana Rivera' },
  user_2: { id: 'user_2', name: 'Carlos Méndez' },
  user_3: { id: 'user_3', name: 'Maria Chen' },
};

const notes: StickyNote[] = [
  makeNote({
    id: 'n1',
    author: 'user_2',
    color: 'green',
    createdAt: '2024-01-01T08:00:00Z',
    updatedAt: '2024-01-01T12:00:00Z',
  }),
  makeNote({
    id: 'n2',
    author: 'user_3',
    color: 'blue',
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T09:00:00Z',
  }),
  makeNote({
    id: 'n3',
    author: 'user_1',
    color: 'yellow',
    createdAt: '2024-01-01T06:00:00Z',
    updatedAt: '2024-01-01T11:00:00Z',
  }),
];

describe('sortNotes', () => {
  it('sorts by createdAt ascending', () => {
    const result = sortNotes(notes, 'createdAt', 'asc');
    expect(result.map((n) => n.id)).toEqual(['n3', 'n1', 'n2']);
  });

  it('sorts by createdAt descending', () => {
    const result = sortNotes(notes, 'createdAt', 'desc');
    expect(result.map((n) => n.id)).toEqual(['n2', 'n1', 'n3']);
  });

  it('sorts by updatedAt descending', () => {
    const result = sortNotes(notes, 'updatedAt', 'desc');
    expect(result.map((n) => n.id)).toEqual(['n1', 'n3', 'n2']);
  });

  it('sorts by author name ascending using UsersMap', () => {
    const result = sortNotes(notes, 'author', 'asc', users);
    // Ana < Carlos < Maria
    expect(result.map((n) => n.id)).toEqual(['n3', 'n1', 'n2']);
  });

  it('sorts by color alphabetically ascending', () => {
    const result = sortNotes(notes, 'color', 'asc');
    // blue < green < yellow
    expect(result.map((n) => n.id)).toEqual(['n2', 'n1', 'n3']);
  });

  it('does not mutate the input array', () => {
    const input = [...notes];
    sortNotes(notes, 'createdAt', 'asc');
    expect(notes).toEqual(input);
  });

  it('falls back to raw author ID when user not in map', () => {
    const noUsers: UsersMap = {};
    // Should not throw — just use IDs as sort keys
    expect(() => sortNotes(notes, 'author', 'asc', noUsers)).not.toThrow();
  });
});
