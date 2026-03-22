/**
 * Custom hook that exposes filter store selectors as a stable, typed API.
 * Centralizes all filter state access so components stay decoupled from the store shape.
 */
import { useFilterStore, ViewMode } from '@/store/filterStore';
import { NoteColor, SortDirection, SortField } from '@/services/types';

/** Returns filter state and actions for filter/sort UI components. */
export function useFilters() {
  const colors = useFilterStore((s) => s.colors);
  const authorIds = useFilterStore((s) => s.authorIds);
  const sortField = useFilterStore((s) => s.sortField);
  const sortDirection = useFilterStore((s) => s.sortDirection);
  const viewMode = useFilterStore((s) => s.viewMode);

  const setColorFilter = useFilterStore((s) => s.setColorFilter);
  const setAuthorFilter = useFilterStore((s) => s.setAuthorFilter);
  const setSortField = useFilterStore((s) => s.setSortField);
  const setSortDirection = useFilterStore((s) => s.setSortDirection);
  const setViewMode = useFilterStore((s) => s.setViewMode);
  const resetFilters = useFilterStore((s) => s.resetFilters);

  const hasActiveFilters = colors.length > 0 || authorIds.length > 0;

  return {
    colors,
    authorIds,
    sortField,
    sortDirection,
    viewMode,
    hasActiveFilters,
    setColorFilter: (c: NoteColor[]) => setColorFilter(c),
    setAuthorFilter: (ids: string[]) => setAuthorFilter(ids),
    setSortField: (f: SortField) => setSortField(f),
    setSortDirection: (d: SortDirection) => setSortDirection(d),
    setViewMode: (m: ViewMode) => setViewMode(m),
    resetFilters,
  };
}
