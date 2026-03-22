/**
 * Pure sort functions for sticky notes.
 * No side effects — safe to use in useMemo or unit tests.
 */
import { FilterState, StickyNote, UsersMap } from '@/services/types';

/**
 * Compares two string values for ascending sort.
 * Returns negative, 0, or positive per Array.prototype.sort convention.
 */
function compareStrings(a: string, b: string): number {
  return a.localeCompare(b);
}

/**
 * Returns a new sorted array of notes. Does not mutate the input.
 * When sorting by 'author', the users map is used to resolve display names;
 * unknown authors fall back to their raw ID.
 *
 * @param notes - Notes to sort (already filtered).
 * @param sortField - Field to sort by.
 * @param sortDirection - 'asc' or 'desc'.
 * @param users - UsersMap for resolving author IDs to names.
 * @returns New sorted array.
 */
export function sortNotes(
  notes: StickyNote[],
  sortField: FilterState['sortField'],
  sortDirection: FilterState['sortDirection'],
  users: UsersMap = {}
): StickyNote[] {
  const sorted = [...notes].sort((a, b) => {
    let result = 0;

    switch (sortField) {
      case 'position':
        // Left-to-right (x), then top-to-bottom (y) as tiebreaker
        result = a.x !== b.x ? a.x - b.x : a.y - b.y;
        break;
      case 'createdAt':
        result = compareStrings(a.createdAt, b.createdAt);
        break;
      case 'updatedAt':
        result = compareStrings(a.updatedAt, b.updatedAt);
        break;
      case 'author': {
        const nameA = users[a.author]?.name ?? a.author;
        const nameB = users[b.author]?.name ?? b.author;
        result = compareStrings(nameA, nameB);
        break;
      }
      case 'color':
        result = compareStrings(a.color, b.color);
        break;
    }

    return sortDirection === 'asc' ? result : -result;
  });

  return sorted;
}
