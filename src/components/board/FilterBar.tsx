'use client';

/**
 * Filter and sort control bar.
 * Provides color swatch toggles, author multi-select dropdown, sort controls,
 * active filter chips, and a live result count announced to screen readers.
 */
import { useRef, useState } from 'react';
import { NoteColor, SortField, SortDirection, UsersMap } from '@/services/types';
import { useFilters } from '@/hooks/useFilters';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

interface FilterBarProps {
  users: UsersMap;
  totalNotes: number;
  filteredCount: number;
}

const NOTE_COLORS: NoteColor[] = ['yellow', 'blue', 'green', 'pink', 'orange', 'purple'];

const colorSwatchClasses: Record<NoteColor, string> = {
  yellow: 'bg-yellow-300',
  blue: 'bg-sky-300',
  green: 'bg-emerald-300',
  pink: 'bg-pink-300',
  orange: 'bg-orange-300',
  purple: 'bg-violet-300',
};

const colorLabels: Record<NoteColor, string> = {
  yellow: 'Yellow',
  blue: 'Blue',
  green: 'Green',
  pink: 'Pink',
  orange: 'Orange',
  purple: 'Purple',
};

const SORT_FIELDS: { value: SortField; label: string }[] = [
  { value: 'position', label: 'Position' },
  { value: 'createdAt', label: 'Date created' },
  { value: 'updatedAt', label: 'Last updated' },
  { value: 'author', label: 'Author' },
  { value: 'color', label: 'Color' },
];

/**
 * @param users - UsersMap for populating the author dropdown.
 * @param totalNotes - Total notes before filtering.
 * @param filteredCount - Notes matching current filters.
 */
export function FilterBar({ users, totalNotes, filteredCount }: FilterBarProps) {
  const {
    colors,
    authorIds,
    sortField,
    sortDirection,
    viewMode,
    hasActiveFilters,
    setColorFilter,
    setAuthorFilter,
    setSortField,
    setSortDirection,
    setViewMode,
    resetFilters,
  } = useFilters();

  const [authorDropdownOpen, setAuthorDropdownOpen] = useState(false);
  const authorBtnRef = useRef<HTMLButtonElement>(null);
  const userList = Object.values(users);

  const toggleColor = (color: NoteColor) => {
    if (colors.includes(color)) {
      setColorFilter(colors.filter((c) => c !== color));
    } else {
      setColorFilter([...colors, color]);
    }
  };

  const toggleAuthor = (id: string) => {
    if (authorIds.includes(id)) {
      setAuthorFilter(authorIds.filter((a) => a !== id));
    } else {
      setAuthorFilter([...authorIds, id]);
    }
  };

  const removeColorChip = (color: NoteColor) => setColorFilter(colors.filter((c) => c !== color));
  const removeAuthorChip = (id: string) => setAuthorFilter(authorIds.filter((a) => a !== id));

  const toggleSortDir = () => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');

  return (
    <div className="space-y-3">
      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Color filters */}
        <fieldset>
          <legend className="sr-only">Filter by color</legend>
          <div role="group" aria-label="Color filter swatches" className="flex items-center gap-2">
            {NOTE_COLORS.map((color) => {
              const active = colors.includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  data-testid={`color-filter-${color}`}
                  aria-pressed={active}
                  aria-label={`${colorLabels[color]}${active ? ' — active filter' : ''}`}
                  onClick={() => toggleColor(color)}
                  className={[
                    'h-7 w-7 rounded-full border-2 transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
                    colorSwatchClasses[color],
                    active
                      ? 'scale-110 border-indigo-500 ring-2 ring-indigo-500 ring-offset-2'
                      : 'border-transparent hover:scale-105',
                  ].join(' ')}
                />
              );
            })}
          </div>
        </fieldset>

        {/* Author dropdown */}
        {userList.length > 0 && (
          <div className="relative">
            <Button
              ref={authorBtnRef}
              type="button"
              data-testid="author-dropdown-btn"
              variant="secondary"
              size="sm"
              aria-expanded={authorDropdownOpen}
              aria-haspopup="listbox"
              onClick={() => setAuthorDropdownOpen((o) => !o)}
            >
              Author
              {authorIds.length > 0 && (
                <span className="ml-1.5 rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs text-white">
                  {authorIds.length}
                </span>
              )}
              <svg
                aria-hidden="true"
                className="ml-1 h-4 w-4 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Button>

            {authorDropdownOpen && (
              <>
                <div
                  data-testid="author-dropdown-backdrop"
                  className="fixed inset-0 z-10"
                  onClick={() => setAuthorDropdownOpen(false)}
                  aria-hidden="true"
                />
                <ul
                  role="listbox"
                  aria-multiselectable="true"
                  aria-label="Select authors"
                  className="absolute left-0 top-full z-20 mt-1 min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                >
                  {userList.map((user) => {
                    const selected = authorIds.includes(user.id);
                    return (
                      <li
                        key={user.id}
                        role="option"
                        aria-selected={selected}
                        onClick={() => toggleAuthor(user.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleAuthor(user.id);
                          }
                        }}
                        tabIndex={0}
                        className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none"
                      >
                        <Avatar name={user.name} avatarUrl={user.avatarUrl} size="sm" />
                        <span className="flex-1 text-gray-700">{user.name}</span>
                        {selected && (
                          <svg
                            aria-hidden="true"
                            className="h-4 w-4 text-indigo-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}

        {/* Sort field — hidden in position mode since layout is determined by x/y */}
        {viewMode !== 'position' && (
          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="sort-field" className="whitespace-nowrap text-sm text-gray-600">
              Sort by
            </label>
            <select
              id="sort-field"
              data-testid="sort-field-select"
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              {SORT_FIELDS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Sort direction toggle */}
            <button
              type="button"
              onClick={toggleSortDir}
              aria-label={`Sort direction: ${sortDirection === 'asc' ? 'ascending — click to sort descending' : 'descending — click to sort ascending'}`}
              className="rounded-lg border border-gray-300 bg-white p-1.5 text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {sortDirection === 'asc' ? (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                  />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4"
                  />
                </svg>
              )}
            </button>
          </div>
        )}

        {/* View mode toggle */}
        <div
          className="flex items-center overflow-hidden rounded-lg border border-gray-300 bg-white"
          role="group"
          aria-label="View mode"
        >
          <button
            type="button"
            data-testid="view-sorted"
            aria-pressed={viewMode === 'sorted'}
            aria-label="Sorted grid view"
            onClick={() => setViewMode('sorted')}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500',
              viewMode === 'sorted' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50',
            ].join(' ')}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 10h16M4 14h16M4 18h16"
              />
            </svg>
            Sorted
          </button>
          <button
            type="button"
            data-testid="view-position"
            aria-pressed={viewMode === 'position'}
            aria-label="Freeform position view"
            onClick={() => setViewMode('position')}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500',
              viewMode === 'position'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-600 hover:bg-gray-50',
            ].join(' ')}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-2a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
              />
            </svg>
            Position
          </button>
        </div>

        {/* Reset button */}
        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
            Reset all filters
          </Button>
        )}
      </div>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {colors.map((color) => (
            <span
              key={color}
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
            >
              <span
                className={`h-3 w-3 rounded-full ${colorSwatchClasses[color]}`}
                aria-hidden="true"
              />
              {colorLabels[color]}
              <button
                type="button"
                aria-label={`Remove ${colorLabels[color]} filter`}
                onClick={() => removeColorChip(color)}
                className="ml-0.5 rounded-full p-0.5 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <svg
                  aria-hidden="true"
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          ))}
          {authorIds.map((id) => {
            const name = users[id]?.name ?? id;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
              >
                <Avatar name={name} size="sm" />
                {name}
                <button
                  type="button"
                  aria-label={`Remove ${name} filter`}
                  onClick={() => removeAuthorChip(id)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <svg
                    aria-hidden="true"
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Live result count */}
      <p
        data-testid="result-count"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-gray-500"
      >
        Showing <strong className="text-gray-700">{filteredCount}</strong> of{' '}
        <strong className="text-gray-700">{totalNotes}</strong> note{totalNotes !== 1 ? 's' : ''}
      </p>
    </div>
  );
}
