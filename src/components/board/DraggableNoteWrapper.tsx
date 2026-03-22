'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { StickyNote, UsersMap } from '@/services/types';
import { NoteCard } from './NoteCard';

const NOTE_CARD_WIDTH = 240;
const DRAG_Z_INDEX = 50;

export interface DraggableWrapperProps {
  note: StickyNote;
  users: UsersMap;
  isHighlighted: boolean;
  onEdit: (note: StickyNote) => void;
  onDelete: (note: StickyNote) => void;
}

/**
 * @param note - The sticky note to render and position on the canvas.
 * @param users - UsersMap passed through to NoteCard for author resolution.
 * @param isHighlighted - When true, renders an indigo ring to indicate the note is hovered in the activity timeline.
 * @param onEdit - Called with the note when the card is clicked.
 * @param onDelete - Called with the note when the delete action is triggered.
 */
export function DraggableNoteWrapper({
  note,
  users,
  isHighlighted,
  onEdit,
  onDelete,
}: DraggableWrapperProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: note.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        position: 'absolute',
        left: note.x,
        top: note.y,
        width: NOTE_CARD_WIDTH,
        transform: CSS.Translate.toString(transform),
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging ? DRAG_Z_INDEX : isHighlighted ? 10 : 1,
        userSelect: 'none',
        touchAction: 'none',
        transition: 'box-shadow 150ms ease, z-index 0ms',
        borderRadius: 12,
        boxShadow: isHighlighted
          ? '0 0 0 3px #6366f1, 0 8px 24px rgba(99,102,241,0.25)'
          : undefined,
      }}
      {...attributes}
      {...listeners}
      onClick={(e) => e.stopPropagation()}
    >
      <NoteCard note={note} users={users} onEdit={onEdit} onDelete={onDelete} isDraggable />
    </div>
  );
}
