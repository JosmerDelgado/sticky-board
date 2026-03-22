/**
 * Pure filter functions for sticky notes.
 * No side effects — safe to use in useMemo or unit tests.
 */
import { FilterState, StickyNote } from '@/services/types';

/**
 * Returns the subset of notes that match all active filters.
 * When a filter array is empty it is treated as "no filter" (all values pass).
 *
 * @param notes - Full list of sticky notes.
 * @param filters - Current filter state from filterStore.
 * @returns Filtered notes array (does not mutate the input).
 */
export function filterNotes(
  notes: StickyNote[],
  filters: Pick<FilterState, 'colors' | 'authorIds'>
): StickyNote[] {
  return notes.filter((note) => {
    const passesColor = filters.colors.length === 0 || filters.colors.includes(note.color);
    const passesAuthor = filters.authorIds.length === 0 || filters.authorIds.includes(note.author);
    return passesColor && passesAuthor;
  });
}
