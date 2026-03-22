import { filterNotes } from '@/utils/filterNotes';
import { StickyNote } from '@/services/types';

const makeNote = (overrides: Partial<StickyNote>): StickyNote => ({
  id: 'note_1',
  text: 'Test note',
  x: 0,
  y: 0,
  author: 'user_1',
  color: 'yellow',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

const notes: StickyNote[] = [
  makeNote({ id: 'n1', color: 'yellow', author: 'user_1' }),
  makeNote({ id: 'n2', color: 'blue', author: 'user_2' }),
  makeNote({ id: 'n3', color: 'green', author: 'user_1' }),
  makeNote({ id: 'n4', color: 'yellow', author: 'user_3' }),
  makeNote({ id: 'n5', color: 'pink', author: 'user_2' }),
];

describe('filterNotes', () => {
  it('returns all notes when no filters are active', () => {
    const result = filterNotes(notes, { colors: [], authorIds: [] });
    expect(result).toHaveLength(5);
  });

  it('filters by a single color', () => {
    const result = filterNotes(notes, { colors: ['yellow'], authorIds: [] });
    expect(result).toHaveLength(2);
    expect(result.every((n) => n.color === 'yellow')).toBe(true);
  });

  it('filters by multiple colors', () => {
    const result = filterNotes(notes, { colors: ['yellow', 'green'], authorIds: [] });
    expect(result).toHaveLength(3);
    expect(result.map((n) => n.id)).toEqual(expect.arrayContaining(['n1', 'n3', 'n4']));
  });

  it('filters by author ID', () => {
    const result = filterNotes(notes, { colors: [], authorIds: ['user_1'] });
    expect(result).toHaveLength(2);
    expect(result.every((n) => n.author === 'user_1')).toBe(true);
  });

  it('applies color + author filters as intersection', () => {
    const result = filterNotes(notes, { colors: ['yellow'], authorIds: ['user_1'] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('n1');
  });

  it('returns empty array when no notes match', () => {
    const result = filterNotes(notes, { colors: ['purple'], authorIds: ['user_99'] });
    expect(result).toHaveLength(0);
  });

  it('does not mutate the input array', () => {
    const input = [...notes];
    filterNotes(notes, { colors: ['yellow'], authorIds: [] });
    expect(notes).toEqual(input);
  });
});
