'use client';

/**
 * Create / Edit note form.
 * Contains: text textarea with live character countdown, color radio group, author select.
 * All fields have explicit labels for WCAG 2.1 AA compliance.
 */
import { useRef, useState } from 'react';
import {
  CreateNotePayload,
  NoteColor,
  StickyNote,
  UpdateNotePayload,
  UsersMap,
} from '@/services/types';
import { Button } from '@/components/ui/Button';

interface NoteFormProps {
  note?: StickyNote;
  users: UsersMap;
  onSubmit: (payload: CreateNotePayload | UpdateNotePayload) => void;
  onCancel: () => void;
  initialFocusRef?: React.RefObject<HTMLTextAreaElement>;
  initialPosition?: { x: number; y: number };
}

const NOTE_COLORS: NoteColor[] = ['yellow', 'blue', 'green', 'pink', 'orange', 'purple'];

const colorSwatchClasses: Record<NoteColor, string> = {
  yellow: 'bg-yellow-300 border-yellow-400',
  blue: 'bg-sky-300 border-sky-400',
  green: 'bg-emerald-300 border-emerald-400',
  pink: 'bg-pink-300 border-pink-400',
  orange: 'bg-orange-300 border-orange-400',
  purple: 'bg-violet-300 border-violet-400',
};

const colorLabels: Record<NoteColor, string> = {
  yellow: 'Yellow',
  blue: 'Blue',
  green: 'Green',
  pink: 'Pink',
  orange: 'Orange',
  purple: 'Purple',
};

const MAX_TEXT = 280;

/** Fallback random placement used when no canvas click position is provided. */
const FALLBACK_X_MIN = 40;
const FALLBACK_X_RANGE = 600;
const FALLBACK_Y_MIN = 60;
const FALLBACK_Y_RANGE = 300;

/**
 * @param note - If provided, the form is in edit mode and pre-populates fields.
 * @param users - UsersMap for populating the author dropdown.
 * @param onSubmit - Called with the payload when the user submits the form.
 * @param onCancel - Called when the user cancels.
 * @param initialFocusRef - Ref to the textarea; used by the parent Modal to set initial focus.
 * @param initialPosition - Pre-set position from a canvas click. Ignored in edit mode.
 */
export function NoteForm({
  note,
  users,
  onSubmit,
  onCancel,
  initialFocusRef,
  initialPosition,
}: NoteFormProps) {
  const isEdit = !!note;
  const userList = Object.values(users);

  const [text, setText] = useState(note?.text ?? '');
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'yellow');
  const [authorId, setAuthorId] = useState(note?.author ?? userList[0]?.id ?? '');
  const [error, setError] = useState('');

  const internalRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = initialFocusRef ?? internalRef;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Note text is required.');
      textareaRef.current?.focus();
      return;
    }
    if (!authorId) {
      setError('Please select an author.');
      return;
    }
    setError('');

    if (isEdit) {
      const payload: UpdateNotePayload = {};
      if (trimmed !== note.text) payload.text = trimmed;
      if (color !== note.color) payload.color = color;
      onSubmit(payload);
    } else {
      const pos = initialPosition ?? {
        x: Math.floor(Math.random() * FALLBACK_X_RANGE) + FALLBACK_X_MIN,
        y: Math.floor(Math.random() * FALLBACK_Y_RANGE) + FALLBACK_Y_MIN,
      };
      const payload: CreateNotePayload = {
        text: trimmed,
        color,
        author: authorId,
        x: pos.x,
        y: pos.y,
      };
      onSubmit(payload);
    }
  };

  return (
    <form data-testid="note-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!isEdit && initialPosition && (
        <p className="mb-4 flex items-center gap-1.5 text-xs text-gray-400">
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          Will be placed at ({initialPosition.x}, {initialPosition.y}) on the board
        </p>
      )}

      {/* Text */}
      <div className="mb-5">
        <div className="mb-1 flex items-baseline justify-between">
          <label htmlFor="note-text" className="block text-sm font-medium text-gray-700">
            Note text
          </label>
          <span
            aria-live="polite"
            aria-atomic="true"
            className={`text-xs tabular-nums ${text.length > MAX_TEXT * 0.9 ? 'font-semibold text-red-600' : 'text-gray-400'}`}
          >
            {text.length} / {MAX_TEXT}
          </span>
        </div>
        <textarea
          id="note-text"
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_TEXT}
          rows={4}
          placeholder="Write your idea here…"
          required
          aria-required="true"
          aria-describedby={error ? 'note-error' : undefined}
          className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-base text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {/* Color */}
      <fieldset className="mb-5">
        <legend className="mb-2 block text-sm font-medium text-gray-700">Color</legend>
        <div role="radiogroup" className="flex flex-wrap gap-3">
          {NOTE_COLORS.map((c) => (
            <label key={c} className="flex cursor-pointer flex-col items-center gap-1">
              <input
                type="radio"
                name="note-color"
                value={c}
                checked={color === c}
                onChange={() => setColor(c)}
                aria-label={colorLabels[c]}
                data-testid={`color-radio-${c}`}
                className="sr-only"
              />
              <span
                className={[
                  'h-8 w-8 rounded-full border-2 transition-transform duration-100',
                  colorSwatchClasses[c],
                  color === c
                    ? 'scale-110 ring-2 ring-indigo-500 ring-offset-2'
                    : 'hover:scale-105',
                ].join(' ')}
              />
              <span className="text-xs text-gray-600">{colorLabels[c]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Author — only shown in create mode */}
      {!isEdit && (
        <div className="mb-6">
          <label htmlFor="note-author" className="mb-1 block text-sm font-medium text-gray-700">
            Author
          </label>
          <select
            id="note-author"
            value={authorId}
            onChange={(e) => setAuthorId(e.target.value)}
            required
            aria-required="true"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            {userList.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEdit ? 'Save changes' : 'Add note'}
        </Button>
      </div>
    </form>
  );
}
