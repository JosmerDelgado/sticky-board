'use client';

/**
 * Delete confirmation popover/dialog.
 * Keyboard-navigable; after confirm or cancel, focus is returned by the parent.
 */
import { useRef } from 'react';
import { StickyNote, UsersMap } from '@/services/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface DeleteConfirmProps {
  note: StickyNote;
  users: UsersMap;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * @param note - The note to be deleted (shown as a preview).
 * @param onConfirm - Called when the user confirms deletion.
 * @param onCancel - Called when the user cancels.
 */
export function DeleteConfirm({ note, users, onConfirm, onCancel }: DeleteConfirmProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const authorName = users[note.author]?.name ?? note.author;
  const preview = note.text.length > 80 ? `${note.text.slice(0, 80)}…` : note.text;

  return (
    <Modal isOpen onClose={onCancel} title="Delete note">
      <p className="mb-2 text-sm text-gray-600">
        Are you sure you want to delete this note by <strong>{authorName}</strong>?
      </p>
      <blockquote className="mb-6 rounded-lg border-l-4 border-gray-300 bg-gray-50 px-4 py-2 text-sm italic text-gray-700">
        "{preview}"
      </blockquote>
      <div className="flex justify-end gap-3">
        <Button ref={cancelRef} type="button" variant="secondary" onClick={onCancel} autoFocus>
          Cancel
        </Button>
        <Button data-testid="delete-confirm-btn" type="button" variant="danger" onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </Modal>
  );
}
