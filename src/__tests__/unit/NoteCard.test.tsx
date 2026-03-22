/**
 * Unit tests for the NoteCard component.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NoteCard } from '@/components/board/NoteCard';
import { StickyNote, UsersMap } from '@/services/types';

const makeNote = (overrides: Partial<StickyNote> = {}): StickyNote => ({
  id: 'note_1',
  text: 'Test note content',
  x: 0,
  y: 0,
  author: 'user_1',
  color: 'yellow',
  createdAt: new Date(Date.now() - 10 * 60_000).toISOString(), // 10 min ago
  updatedAt: new Date(Date.now() - 10 * 60_000).toISOString(),
  ...overrides,
});

const users: UsersMap = {
  user_1: { id: 'user_1', name: 'Ana Rivera' },
};

describe('NoteCard', () => {
  it('renders note text', () => {
    render(<NoteCard note={makeNote()} users={users} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('Test note content')).toBeInTheDocument();
  });

  it('renders author name resolved from UsersMap', () => {
    render(<NoteCard note={makeNote()} users={users} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('Ana Rivera')).toBeInTheDocument();
  });

  it('shows "New" badge when createdAt is within last 5 minutes', () => {
    const recentNote = makeNote({
      createdAt: new Date(Date.now() - 2 * 60_000).toISOString(), // 2 min ago
      updatedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
    });
    render(<NoteCard note={recentNote} users={users} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('does not show "New" badge when createdAt is older than 5 minutes', () => {
    render(
      <NoteCard
        note={makeNote()} // 10 min ago
        users={users}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );
    expect(screen.queryByText('New')).not.toBeInTheDocument();
  });

  it('calls onEdit when the card is clicked', () => {
    const onEdit = jest.fn();
    render(<NoteCard note={makeNote()} users={users} onEdit={onEdit} onDelete={jest.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /sticky note by ana rivera/i }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('calls onDelete when the delete button is clicked', () => {
    const onDelete = jest.fn();
    render(<NoteCard note={makeNote()} users={users} onEdit={jest.fn()} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole('button', { name: /delete note by ana rivera/i }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('calls onEdit on Enter key', () => {
    const onEdit = jest.fn();
    render(<NoteCard note={makeNote()} users={users} onEdit={onEdit} onDelete={jest.fn()} />);
    const card = screen.getByRole('button', { name: /sticky note by ana rivera/i });
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
