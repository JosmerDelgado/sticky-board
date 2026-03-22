/**
 * Unit tests for the FilterBar component.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { FilterBar } from '@/components/board/FilterBar';
import { useFilterStore } from '@/store/filterStore';
import { UsersMap } from '@/services/types';

const users: UsersMap = {
  user_1: { id: 'user_1', name: 'Ana Rivera' },
  user_2: { id: 'user_2', name: 'Carlos Méndez' },
};

beforeEach(() => {
  useFilterStore.setState({
    colors: [],
    authorIds: [],
    sortField: 'createdAt',
    sortDirection: 'desc',
  });
});

function renderFilterBar(props = {}) {
  return render(<FilterBar users={users} totalNotes={12} filteredCount={8} {...props} />);
}

describe('FilterBar', () => {
  it('renders the live result count', () => {
    renderFilterBar();
    expect(screen.getByText(/showing/i)).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('toggling a color swatch calls setColorFilter with that color', () => {
    renderFilterBar();
    const yellowBtn = screen.getByRole('button', { name: /yellow/i });
    fireEvent.click(yellowBtn);
    expect(useFilterStore.getState().colors).toContain('yellow');
  });

  it('toggling a color swatch twice deselects it', () => {
    useFilterStore.setState({ colors: ['yellow'] });
    renderFilterBar();
    // The swatch button has aria-label "Yellow — active filter"; the chip remove button has "Remove Yellow filter"
    // Use the aria-pressed attribute to target the swatch specifically
    const yellowSwatch = screen.getByRole('button', { name: /yellow — active filter/i });
    fireEvent.click(yellowSwatch);
    expect(useFilterStore.getState().colors).not.toContain('yellow');
  });

  it('does not render "Reset all filters" button when no filters active', () => {
    renderFilterBar();
    expect(screen.queryByRole('button', { name: /reset all/i })).not.toBeInTheDocument();
  });

  it('renders "Reset all filters" button when a filter is active', () => {
    useFilterStore.setState({ colors: ['blue'] });
    renderFilterBar();
    expect(screen.getByRole('button', { name: /reset all/i })).toBeInTheDocument();
  });

  it('active filter chip renders for color and can be dismissed', () => {
    useFilterStore.setState({ colors: ['green'] });
    renderFilterBar();
    // The chip text is "Green"
    expect(screen.getByText('Green')).toBeInTheDocument();
    const dismissBtn = screen.getByRole('button', { name: /remove green filter/i });
    fireEvent.click(dismissBtn);
    expect(useFilterStore.getState().colors).not.toContain('green');
  });

  it('clicking "Reset all filters" clears all filters', () => {
    useFilterStore.setState({ colors: ['pink'], authorIds: ['user_1'] });
    renderFilterBar();
    fireEvent.click(screen.getByRole('button', { name: /reset all/i }));
    expect(useFilterStore.getState().colors).toEqual([]);
    expect(useFilterStore.getState().authorIds).toEqual([]);
  });
});
