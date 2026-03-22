'use client';

/**
 * Individual sticky note card. Memoized to prevent re-renders when sibling notes change.
 * Displays text, author name, color background, relative time, and a recent-activity ring.
 */
import React, { memo } from 'react';
import { StickyNote, UsersMap } from '@/services/types';
import { isRecentNote, relativeTime } from '@/utils/activityHelpers';
import { Avatar } from '@/components/ui/Avatar';

interface NoteCardProps {
  note: StickyNote;
  users: UsersMap;
  onEdit: (note: StickyNote) => void;
  onDelete: (note: StickyNote) => void;
  /** Disables the hover-scale transform when the card is inside a draggable wrapper. */
  isDraggable?: boolean;
}

const colorStyles: Record<string, string> = {
  yellow: 'bg-yellow-200 border-yellow-300',
  blue: 'bg-sky-200 border-sky-300',
  green: 'bg-emerald-200 border-emerald-300',
  pink: 'bg-pink-200 border-pink-300',
  orange: 'bg-orange-200 border-orange-300',
  purple: 'bg-violet-200 border-violet-300',
};

const ringStyles: Record<string, string> = {
  yellow: 'ring-yellow-400',
  blue: 'ring-sky-400',
  green: 'ring-emerald-400',
  pink: 'ring-pink-400',
  orange: 'ring-orange-400',
  purple: 'ring-violet-400',
};

/**
 * @param note - The sticky note data to display.
 * @param users - UsersMap for resolving author ID to display name.
 * @param onEdit - Called with the note when the card is activated for editing.
 * @param onDelete - Called with the note when the delete action is confirmed.
 */
export const NoteCard = memo(function NoteCard({
  note,
  users,
  onEdit,
  onDelete,
  isDraggable = false,
}: NoteCardProps) {
  const author = users[note.author];
  const authorName = author?.name ?? note.author;
  const recent = isRecentNote(note);
  const colorClass = colorStyles[note.color] ?? 'bg-gray-200 border-gray-300';
  const ringClass = ringStyles[note.color] ?? 'ring-gray-400';

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onEdit(note);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(note);
  };

  const handleDeleteKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onDelete(note);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      data-testid="note-card"
      aria-label={`Sticky note by ${authorName}: ${note.text}`}
      onClick={() => onEdit(note)}
      onKeyDown={handleKeyDown}
      className={[
        'group relative cursor-pointer select-none rounded-xl border p-4',
        isDraggable
          ? 'transition-shadow duration-150 ease-out hover:shadow-lg'
          : 'transition-all duration-150 ease-out hover:scale-[1.02] hover:shadow-lg',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
        colorClass,
        recent ? `ring-2 ring-offset-2 ${ringClass} animate-pulse-ring` : '',
      ].join(' ')}
    >
      {/* Delete button */}
      <button
        data-testid="note-delete-btn"
        aria-label={`Delete note by ${authorName}`}
        onClick={handleDeleteClick}
        onKeyDown={handleDeleteKeyDown}
        className="absolute right-2 top-2 rounded p-1 opacity-0 transition-opacity duration-150 hover:bg-black/10 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-600 group-focus-within:opacity-100 group-hover:opacity-100"
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4 text-gray-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Note content */}
      <p className="mb-4 min-h-[60px] break-words text-base leading-relaxed text-gray-800">
        {note.text}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2">
        <Avatar name={authorName} avatarUrl={author?.avatarUrl} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-gray-700">{authorName}</p>
          <p className="text-xs text-gray-500">{relativeTime(note.updatedAt)}</p>
        </div>
        {recent && (
          <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-xs font-medium text-indigo-700">
            New
          </span>
        )}
      </div>
    </article>
  );
});
