'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useVirtualizer } from '@tanstack/react-virtual';
import { CreateNotePayload, StickyNote, UpdateNotePayload, UsersMap } from '@/services/types';
import { useBoard } from '@/hooks/useBoard';
import { useBoardStore } from '@/store/boardStore';
import { BoardData } from '@/lib/boardData';
import { useFilters } from '@/hooks/useFilters';
import { filterNotes } from '@/utils/filterNotes';
import { sortNotes } from '@/utils/sortNotes';
import { NoteCard } from './NoteCard';
import { DraggableNoteWrapper } from './DraggableNoteWrapper';
import { NoteForm } from './NoteForm';
import { DeleteConfirm } from './DeleteConfirm';
import { FilterBar } from './FilterBar';
import { ActivityTimeline } from './ActivityTimeline';
import { Modal } from '@/components/ui/Modal';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { Toast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

const NOTE_CARD_WIDTH = 240;
/** Subtract half the card width/height so the placed note is centered on the cursor, not offset to its corner. */
const NOTE_CLICK_OFFSET_X = NOTE_CARD_WIDTH / 2;
const NOTE_CLICK_OFFSET_Y = 60;

const CANVAS_PAD_X = NOTE_CARD_WIDTH + 40;
const CANVAS_PAD_Y = 220;
/** Without a minimum, an empty board feels like a broken layout rather than an empty canvas. */
const CANVAS_MIN_WIDTH = 1400;
const CANVAS_MIN_HEIGHT = 900;
const CANVAS_BG_COLOR = '#f9fafb';
const CANVAS_DOT_COLOR = '#d1d5db';
const CANVAS_DOT_SPACING = 24;

const VIRTUALIZE_THRESHOLD = 50;
const VIRTUAL_ITEM_HEIGHT_PX = 200;
const VIRTUAL_OVERSCAN = 5;

const SKELETON_COUNT = 8;
const FOCUS_RETURN_DELAY_MS = 50;

export function Board({ initialData }: { initialData?: BoardData }) {
  // Hydrate the store synchronously from SSR data so the first render is never empty.
  // useState initializer runs once before effects, avoiding the loading flash.
  useState(() => {
    if (initialData) {
      useBoardStore.setState({ ...initialData, isLoading: false });
    }
  });

  const {
    notes,
    users,
    activity,
    isLoading,
    error,
    fetchNotes,
    fetchUsers,
    fetchActivity,
    addNote,
    updateNote,
    deleteNote,
    clearError,
  } = useBoard();

  const { colors, authorIds, sortField, sortDirection, viewMode, hasActiveFilters } = useFilters();

  // Without the distance constraint, dnd-kit calls preventDefault on pointerdown, which blocks click events on child elements.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const [hoveredNoteId, setHoveredNoteId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editNote, setEditNote] = useState<StickyNote | null>(null);
  const [deleteNote_, setDeleteNote] = useState<StickyNote | null>(null);
  const [pendingCreatePos, setPendingCreatePos] = useState<{ x: number; y: number } | null>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const formTextRef = useRef<HTMLTextAreaElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Skip the initial fetch when the store was already hydrated from SSR data.
    if (initialData) return;
    fetchNotes();
    fetchUsers();
    fetchActivity();
  }, []);

  const filteredSorted = useMemo(() => {
    const filtered = filterNotes(notes, { colors, authorIds });
    return sortNotes(filtered, sortField, sortDirection, users);
  }, [notes, users, colors, authorIds, sortField, sortDirection]);

  const handleEdit = useCallback((note: StickyNote) => {
    setEditNote(note);
  }, []);

  const handleDeleteRequest = useCallback((note: StickyNote) => {
    setDeleteNote(note);
  }, []);

  const handleCreateSubmit = async (payload: CreateNotePayload | UpdateNotePayload) => {
    setCreateOpen(false);
    setPendingCreatePos(null);
    await addNote(payload as CreateNotePayload);
  };

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, delta } = event;
      if (delta.x === 0 && delta.y === 0) return;
      const note = notes.find((n) => n.id === active.id);
      if (!note) return;
      updateNote(active.id as string, {
        x: Math.max(0, note.x + delta.x),
        y: Math.max(0, note.y + delta.y),
      });
    },
    [notes, updateNote]
  );

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    // Note wrappers stop propagation, so this only fires on empty canvas space.
    // getBoundingClientRect accounts for scroll, so we don't need to add scrollLeft/Top.
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.round(e.clientX - rect.left - NOTE_CLICK_OFFSET_X));
    const y = Math.max(0, Math.round(e.clientY - rect.top - NOTE_CLICK_OFFSET_Y));
    setPendingCreatePos({ x, y });
    setCreateOpen(true);
  }, []);

  const canvasDimensions = useMemo(() => {
    if (filteredSorted.length === 0) return { width: CANVAS_MIN_WIDTH, height: CANVAS_MIN_HEIGHT };
    const maxX = Math.max(...filteredSorted.map((n) => n.x)) + CANVAS_PAD_X;
    const maxY = Math.max(...filteredSorted.map((n) => n.y)) + CANVAS_PAD_Y;
    return { width: Math.max(maxX, CANVAS_MIN_WIDTH), height: Math.max(maxY, CANVAS_MIN_HEIGHT) };
  }, [filteredSorted]);

  const handleEditSubmit = async (payload: CreateNotePayload | UpdateNotePayload) => {
    if (!editNote) return;
    setEditNote(null);
    await updateNote(editNote.id, payload as UpdateNotePayload);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteNote_) return;
    const id = deleteNote_.id;
    setDeleteNote(null);
    await deleteNote(id);
    setTimeout(() => {
      (document.querySelector('[data-board-canvas]') as HTMLElement)?.focus();
    }, FOCUS_RETURN_DELAY_MS);
  };

  const parentRef = useRef<HTMLDivElement>(null);
  const useVirtual = filteredSorted.length > VIRTUALIZE_THRESHOLD;

  const virtualizer = useVirtualizer({
    count: filteredSorted.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => VIRTUAL_ITEM_HEIGHT_PX,
    overscan: VIRTUAL_OVERSCAN,
    enabled: useVirtual,
  });

  const renderPositionCanvas = () => (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        aria-label="Note canvas — click empty space to add a note, drag notes to reposition them"
        style={{
          position: 'relative',
          width: canvasDimensions.width,
          height: canvasDimensions.height,
          backgroundImage: `radial-gradient(circle, ${CANVAS_DOT_COLOR} 1px, transparent 1px)`,
          backgroundSize: `${CANVAS_DOT_SPACING}px ${CANVAS_DOT_SPACING}px`,
          backgroundColor: CANVAS_BG_COLOR,
          cursor: 'crosshair',
        }}
      >
        {filteredSorted.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
            <svg
              aria-hidden="true"
              className="h-12 w-12 text-gray-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {hasActiveFilters ? (
              <p className="font-medium text-gray-400">No notes match your filters</p>
            ) : (
              <>
                <p className="font-medium text-gray-400">Click anywhere to place a note</p>
                <p className="text-sm text-gray-300">Drag notes to rearrange them</p>
              </>
            )}
          </div>
        )}

        {filteredSorted.map((note) => (
          <DraggableNoteWrapper
            key={note.id}
            note={note}
            users={users}
            isHighlighted={hoveredNoteId === note.id}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
          />
        ))}
      </div>
    </DndContext>
  );

  const renderNoteGrid = () => {
    if (filteredSorted.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <svg
            aria-hidden="true"
            className="mb-4 h-16 w-16 text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          {hasActiveFilters ? (
            <>
              <p className="text-lg font-medium text-gray-500">No notes match your filters</p>
              <p className="mt-1 text-sm text-gray-400">Try adjusting or clearing your filters</p>
            </>
          ) : (
            <>
              <p className="text-lg font-medium text-gray-500">No notes yet</p>
              <p className="mt-1 text-sm text-gray-400">Add your first note to get started</p>
              <Button
                variant="primary"
                size="md"
                className="mt-4"
                onClick={() => setCreateOpen(true)}
              >
                Add your first note
              </Button>
            </>
          )}
        </div>
      );
    }

    if (useVirtual) {
      return (
        <div ref={parentRef} className="overflow-auto" style={{ height: '70vh' }}>
          <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
            {virtualizer.getVirtualItems().map((vItem) => {
              const note = filteredSorted[vItem.index];
              return (
                <div
                  key={note.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${vItem.start}px)`,
                  }}
                >
                  <NoteCard
                    note={note}
                    users={users}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                  />
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="grid auto-rows-max grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredSorted.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            users={users}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex h-full w-full overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-gray-200 bg-white px-6 py-4">
          <FilterBar
            users={users}
            totalNotes={notes.length}
            filteredCount={filteredSorted.length}
          />
        </div>

        <main
          data-board-canvas
          tabIndex={-1}
          aria-label="Notes board"
          className={[
            'flex-1 overflow-auto focus-visible:outline-none',
            viewMode === 'position' ? '' : 'px-6 py-6',
          ].join(' ')}
        >
          {isLoading ? (
            <div
              className="grid auto-rows-max grid-cols-1 gap-4 px-6 py-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              aria-label="Loading notes"
            >
              {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : viewMode === 'position' ? (
            renderPositionCanvas()
          ) : (
            renderNoteGrid()
          )}
        </main>
      </div>

      <ActivityTimeline
        activity={activity}
        users={users}
        onNoteHover={setHoveredNoteId}
        onNoteLeave={() => setHoveredNoteId(null)}
      />

      <button
        ref={addBtnRef}
        type="button"
        data-testid="add-note-btn"
        aria-label="Add new note"
        onClick={() => setCreateOpen(true)}
        className="fixed bottom-8 right-8 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition-all duration-150 hover:scale-105 hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        <svg
          aria-hidden="true"
          className="h-7 w-7"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <Modal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setPendingCreatePos(null);
        }}
        title="Add new note"
        initialFocusRef={formTextRef}
      >
        <NoteForm
          users={users}
          onSubmit={handleCreateSubmit}
          onCancel={() => {
            setCreateOpen(false);
            setPendingCreatePos(null);
          }}
          initialFocusRef={formTextRef}
          initialPosition={pendingCreatePos ?? undefined}
        />
      </Modal>

      {editNote && (
        <Modal
          isOpen={!!editNote}
          onClose={() => setEditNote(null)}
          title="Edit note"
          initialFocusRef={formTextRef}
        >
          <NoteForm
            note={editNote}
            users={users}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditNote(null)}
            initialFocusRef={formTextRef}
          />
        </Modal>
      )}

      {deleteNote_ && (
        <DeleteConfirm
          note={deleteNote_}
          users={users}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteNote(null)}
        />
      )}

      {error && <Toast message={error} type="error" onDismiss={clearError} />}
    </div>
  );
}
