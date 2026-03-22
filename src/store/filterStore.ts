/**
 * filterStore — owns all client-side filter and sort UI state.
 * Purely synchronous; no async actions. Kept separate from boardStore to avoid
 * mixing server-derived state with ephemeral UI state.
 */
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { FilterState, NoteColor, SortDirection, SortField } from '@/services/types';

export type ViewMode = 'sorted' | 'position';

const DEFAULT_FILTER_STATE: FilterState = {
  colors: [],
  authorIds: [],
  sortField: 'position',
  sortDirection: 'desc',
};

interface FilterStoreState extends FilterState {
  viewMode: ViewMode;
  /** Replaces the active color filter array. Pass [] to clear. */
  setColorFilter: (colors: NoteColor[]) => void;
  /** Replaces the active author filter array. Pass [] to clear. */
  setAuthorFilter: (authorIds: string[]) => void;
  /** Changes the field used for sorting. */
  setSortField: (field: SortField) => void;
  /** Toggles or sets the sort direction. */
  setSortDirection: (dir: SortDirection) => void;
  /** Switches between sorted grid and freeform position canvas. */
  setViewMode: (mode: ViewMode) => void;
  /** Resets all filters and sort to their defaults. */
  resetFilters: () => void;
}

export const useFilterStore = create<FilterStoreState>()(
  devtools(
    (set) => ({
      ...DEFAULT_FILTER_STATE,
      viewMode: 'position',

      setColorFilter: (colors) => set({ colors }, false, 'setColorFilter'),

      setAuthorFilter: (authorIds) => set({ authorIds }, false, 'setAuthorFilter'),

      setSortField: (sortField) => set({ sortField }, false, 'setSortField'),

      setSortDirection: (sortDirection) => set({ sortDirection }, false, 'setSortDirection'),

      setViewMode: (viewMode) => set({ viewMode }, false, 'setViewMode'),

      resetFilters: () =>
        set({ ...DEFAULT_FILTER_STATE, viewMode: 'sorted' }, false, 'resetFilters'),
    }),
    { name: 'FilterStore' }
  )
);
