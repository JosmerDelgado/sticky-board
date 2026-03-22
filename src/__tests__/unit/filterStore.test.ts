/**
 * Unit tests for filterStore — synchronous UI state only.
 */
import { act, renderHook } from '@testing-library/react';
import { useFilterStore } from '@/store/filterStore';

// Reset store between tests
beforeEach(() => {
  useFilterStore.setState({
    colors: [],
    authorIds: [],
    sortField: 'position',
    sortDirection: 'desc',
  });
});

describe('filterStore', () => {
  it('has correct default state', () => {
    const { result } = renderHook(() => useFilterStore());
    expect(result.current.colors).toEqual([]);
    expect(result.current.authorIds).toEqual([]);
    expect(result.current.sortField).toBe('position');
    expect(result.current.sortDirection).toBe('desc');
  });

  it('setColorFilter replaces the color array', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => result.current.setColorFilter(['yellow', 'blue']));
    expect(result.current.colors).toEqual(['yellow', 'blue']);
  });

  it('setAuthorFilter replaces the author array', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => result.current.setAuthorFilter(['user_1', 'user_2']));
    expect(result.current.authorIds).toEqual(['user_1', 'user_2']);
  });

  it('setSortField updates the sort field', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => result.current.setSortField('updatedAt'));
    expect(result.current.sortField).toBe('updatedAt');
  });

  it('setSortDirection updates the sort direction', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => result.current.setSortDirection('asc'));
    expect(result.current.sortDirection).toBe('asc');
  });

  it('resetFilters restores all defaults', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => {
      result.current.setColorFilter(['green']);
      result.current.setAuthorFilter(['user_3']);
      result.current.setSortField('color');
      result.current.setSortDirection('asc');
    });
    act(() => result.current.resetFilters());
    expect(result.current.colors).toEqual([]);
    expect(result.current.authorIds).toEqual([]);
    expect(result.current.sortField).toBe('position');
    expect(result.current.sortDirection).toBe('desc');
  });

  it('combined color + author filters apply independently', () => {
    const { result } = renderHook(() => useFilterStore());
    act(() => {
      result.current.setColorFilter(['pink']);
      result.current.setAuthorFilter(['user_4']);
    });
    expect(result.current.colors).toEqual(['pink']);
    expect(result.current.authorIds).toEqual(['user_4']);
  });
});
